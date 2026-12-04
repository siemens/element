"""Replace browser API cards with prepared semantic HTML for native llmstxt.

Only identity and existing anchors are read from browser HTML. All exported API
content, including browser-hidden declarations, comes from the prepared artifact.
Unrelated source HTML is retained byte-for-byte, not parsed and reserialized.
"""

from functools import partial
from html.parser import HTMLParser
import posixpath
import re
from urllib.parse import quote, urlsplit, urlunsplit

from .adapter import ApiRenderError, safe_url, symbol_view
from .renderer import ApiRenderer, node_anchor, reference_path, view_anchor, view_nodes


class _ApiRegions(HTMLParser):
  _void = frozenset(('area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
                     'link', 'meta', 'param', 'source', 'track', 'wbr'))
  _literal = frozenset(('pre', 'code', 'script', 'style', 'textarea'))

  def __init__(self, source):
    super().__init__(convert_charrefs=False)
    self.source = source
    self.lines = [0] + [match.end() for match in re.finditer('\n', source)]
    self.stack = []
    self.literal_depth = 0
    self.regions = []
    self.active = None
    self.in_types_section = False
    self.feed(source)
    self.close()
    if self.active is not None:
      raise ApiRenderError('Unclosed rendered API section in structured export')

  def source_offset(self):
    line, column = self.getpos()
    return self.lines[line - 1] + column

  def handle_starttag(self, tag, attrs):
    attributes = dict(attrs)
    literal = self.literal_depth > 0
    if not literal and self.active is None and tag in ('h1', 'h2', 'h3'):
      self.in_types_section = tag == 'h3' and attributes.get('id', '').startswith('types-documentation')
    region = None
    if (not literal and self.active is None and tag == 'section' and
        'si-docs-api' in attributes.get('class', '').split() and
        'data-api-symbol' in attributes):
      region = {'start': self.source_offset(), 'attrs': attributes, 'ids': [],
                'in_types_section': self.in_types_section}
      self.regions.append(region)
      self.active = region
    if self.active is not None and not literal and attributes.get('id'):
      self.active['ids'].append(attributes['id'])
    if tag not in self._void:
      self.stack.append((tag, region))
      if tag in self._literal:
        self.literal_depth += 1

  def handle_startendtag(self, tag, attrs):
    self.handle_starttag(tag, attrs)
    if tag not in self._void:
      self.handle_endtag(tag)

  def handle_endtag(self, tag):
    for index in range(len(self.stack) - 1, -1, -1):
      if self.stack[index][0] != tag:
        continue
      for popped_tag, region in self.stack[index:]:
        if popped_tag in self._literal:
          self.literal_depth -= 1
        if region is not None:
          region['end'] = self.source.index('>', self.source_offset()) + 1
          self.active = None
      del self.stack[index:]
      break


def _directory_url(path):
  """Prepared referencePath uses source identities and directory-style URLs."""
  if path == 'index.md':
    return ''
  return path[:-8] if path.endswith('/index.md') else path[:-3] + '/'


def _inherited_origin(row):
  """Return the origin link fragment for an inherited member row, if any."""
  if 'inherited' not in row.get('badges', ()):
    return None
  origin = row.get('inheritedFrom')
  if origin is not None:
    return origin if origin.get('targetId') else None
  for block in reversed(row.get('documentation', ())):
    if block.get('kind') != 'paragraph':
      continue
    parts = block.get('parts', ())
    if (len(parts) == 2 and parts[0].get('kind') == 'text' and
        parts[0].get('text') == 'Inherited from ' and parts[1].get('targetId')):
      return parts[1]
  return None


def _matches_anchor(value: str, anchor_base: str) -> bool:
  if value == anchor_base:
    return True
  prefix = anchor_base + '--'
  if not value.startswith(prefix):
    return False
  suffix = value[len(prefix):]
  return suffix.isascii() and suffix.isdigit() and not suffix.startswith('0') and int(suffix) >= 2


def preprocess_api(html: str, data: dict, output: str, site_url: str | None = None, *, renderer: ApiRenderer | None = None) -> str:
  """Render prepared API export HTML before Zensical's native HTML conversion.

  ``output`` is the site-relative native Markdown destination, not a docs source
  path: ``foo/index.md`` maps to ``foo/`` and ``foo.md`` maps to ``foo.html``.
  Relative trailing-slash links are emitted so Zensical rewrites them to
  ``index.md`` during Markdown conversion.
  The artifact is read-only and no page-local state survives this call.
  A renderer constructed from ``data`` may be shared across calls to reuse the
  validated artifact and Jinja environment/template cache.
  """
  if 'data-api-symbol' not in html:
    return html
  regions = _ApiRegions(html).regions
  if not regions:
    return html
  renderer = renderer if renderer is not None else ApiRenderer(data)
  adapter = renderer.adapter
  template = renderer.structured_template
  output_dir = posixpath.dirname(output.lstrip('/')) or '.'
  page_targets = {}
  occurrences = []

  for region in regions:
    attrs = region['attrs']
    symbol_id, mode = attrs['data-api-symbol'], attrs.get('data-api-mode')
    if symbol_id not in adapter.symbols or mode not in ('api', 'type'):
      raise ApiRenderError(f'Unknown rendered API selection {symbol_id!r}/{mode!r}')
    symbol = adapter.symbols[symbol_id]
    member_id = attrs.get('data-api-member')
    if member_id is not None:
      member = data['members'].get(member_id)
      if member is None or member['symbolId'] != symbol_id:
        raise ApiRenderError(f'Unknown rendered API member {member_id!r}')
      view = member['view']
    else:
      view = symbol_view(symbol, mode, attrs.get('data-api-hide-implicitly-public') == 'true')
    node_anchors = {}
    occurrence = {'symbol': symbol, 'view': view, 'member': member_id is not None,
                  'source': reference_path(attrs.get('data-api-source')),
                  'heading': attrs.get('data-api-heading', symbol['name']),
                  'heading_level': 4 if (region['in_types_section'] and mode == 'type') else 3,
                  'no_heading': attrs.get('data-api-no-heading') == 'true', 'local': {},
                  'node_anchors': node_anchors}
    # Match the prepared traversal to IDs actually emitted in this occurrence.
    # Never assume canonical anchors survived authored collisions or repeats.
    nodes = list(view_nodes(view))
    if member_id is None:
      nodes.insert(0, {'id': symbol_id})
    position = 0
    region_ids = region['ids']
    symbol_target_anchor = adapter.targets[symbol_id]['anchor']
    for node in nodes:
      target = adapter.targets.get(node['id'])
      if target is None:
        raise ApiRenderError(f'Prepared API node {node["id"]!r} has no target registry entry')
      anchor_base = view_anchor(symbol, mode, node_anchor(node, symbol_target_anchor, target['anchor']))
      anchor = None
      for index in range(position, len(region_ids)):
        candidate = region_ids[index]
        if _matches_anchor(candidate, anchor_base):
          anchor = candidate
          position = index + 1
          break
      if anchor is None:
        raise ApiRenderError(f'Rendered API node {node["id"]!r} has no existing browser anchor on {output}')
      node_anchors[id(node)] = anchor
      occurrence['local'].setdefault(node['id'], anchor)
      page_targets.setdefault(node['id'], anchor)
    occurrence['symbol_anchor'] = node_anchors[id(nodes[0])] if member_id is None else None
    occurrences.append(occurrence)

  for occurrence in occurrences:
    own_rows = []
    inherited_by_target = {}
    for row in occurrence['view']['rows']:
      origin = _inherited_origin(row)
      origin_id = origin['targetId'] if origin is not None else None
      if origin_id and origin_id in page_targets and origin_id != occurrence['symbol']['id']:
        group = inherited_by_target.setdefault(origin_id, {'origin': origin, 'names': []})
        group['names'].append(row['name'])
      else:
        own_rows.append(row)
    occurrence['own_rows'] = own_rows
    occurrence['inherited_groups'] = list(inherited_by_target.values())

  def relative_dir(target_dir):
    rel = posixpath.relpath(target_dir.rstrip('/') or '.', output_dir)
    return '' if rel == '.' else rel + '/'

  def resolve_url(value, source):
    value = safe_url(value)
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc or not parsed.path:
      return value
    source_dir = posixpath.dirname(source)
    target = posixpath.normpath(posixpath.join(source_dir, parsed.path)) if not parsed.path.startswith('/') else parsed.path.lstrip('/')
    if target.endswith('.md'):
      path = relative_dir(_directory_url(target)) or './'
    else:
      path = posixpath.relpath(target, output_dir)
    return urlunsplit(('', '', quote(path, safe='/-_.~'), parsed.query, parsed.fragment))

  def href(fragment, local, source):
    target_id = fragment['targetId']
    if target_id is None:
      return resolve_url(fragment['href'], source)
    target = adapter.targets.get(target_id)
    if target is None:
      raise ApiRenderError(f'Unknown logical API target {target_id!r} on {output}')
    anchor = local.get(target_id) or page_targets.get(target_id)
    if anchor:
      return '#' + quote(anchor, safe='-_.~:')
    symbol = adapter.symbols[target['symbolId']]
    canonical = symbol['referencePath']
    if canonical is None:
      return None
    # Trailing-slash directory links are rewritten to index.md by Zensical.
    path = relative_dir(_directory_url(canonical))
    mode = 'type' if '/types/' in canonical else 'api'
    anchor = view_anchor(symbol, mode, target['anchor'])
    return quote(path, safe='/-_.~') + '#' + quote(anchor, safe='-_.~:')

  result = []
  position = 0
  for region, occurrence in zip(regions, occurrences):
    result.append(html[position:region['start']])
    anchors = occurrence.pop('node_anchors')
    result.append(template.render(
      **occurrence,
      anchor_of=lambda node, _anchors=anchors: _anchors[id(node)],
      href=partial(href, source=occurrence['source']),
      safe_url=partial(resolve_url, source=occurrence['source']),
    ))
    position = region['end']
  result.append(html[position:])
  return ''.join(result)
