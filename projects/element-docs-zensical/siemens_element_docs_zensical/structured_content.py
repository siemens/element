"""Export readable color swatches and strip API source links from export HTML."""

from html import escape
from html.parser import HTMLParser
import re


_VOID_ELEMENTS = frozenset({
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
  'meta', 'param', 'source', 'track', 'wbr',
})
_LITERAL_ELEMENTS = frozenset({
  'pre', 'code', 'script', 'style', 'textarea', 'title', 'xmp',
  'iframe', 'noembed', 'noframes', 'plaintext', 'template',
})


def _declarations(style: str) -> list[str]:
  # A semicolon inside a quoted string or function (e.g. a data URL) is not
  # a declaration boundary. This only tokenizes; it does not interpret CSS.
  declarations = []
  start = depth = 0
  quote = ''
  escaped = False
  for index, character in enumerate(style):
    if escaped:
      escaped = False
    elif character == '\\':
      escaped = True
    elif quote:
      if character == quote:
        quote = ''
    elif character in {'"', "'"}:
      quote = character
    elif character == '(':
      depth += 1
    elif character == ')':
      depth = max(0, depth - 1)
    elif character == ';' and not depth:
      declarations.append(style[start:index])
      start = index + 1
  declarations.append(style[start:])
  return declarations


def _background(attrs: list[tuple[str, str | None]]) -> str:
  # Read authored declarations only: no CSS resolution, URL access, or inferred
  # values from classes. Values become escaped code text, never style attributes.
  style = next((value or '' for name, value in attrs if name == 'style'), '')
  value = ''
  for declaration in _declarations(style):
    property_name, separator, authored = declaration.partition(':')
    if separator and property_name.strip().lower() in {'background', 'background-color'}:
      if authored.strip():
        value = authored.strip()
  return value


def _classes(attrs: list[tuple[str, str | None]]) -> set[str]:
  value = next((v or '' for name, v in attrs if name == 'class'), '')
  return set(value.split())


class _ContentParser(HTMLParser):
  def __init__(self, html: str):
    super().__init__(convert_charrefs=False)
    self.html = html
    self.line_offsets = [0, *(match.end() for match in re.finditer('\n', html))]
    self.stack: list[str] = []
    self.strip_start: int | None = None
    self.strip_index: int | None = None
    self.replacements: list[tuple[int, int, str]] = []

  def _offset(self) -> int:
    line, column = self.getpos()
    return self.line_offsets[line - 1] + column

  def _literal(self) -> bool:
    return any(tag in _LITERAL_ELEMENTS for tag in self.stack)

  def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
    if self.strip_start is None and not self._literal():
      if tag == 'a' and 'api-member-source' in _classes(attrs):
        self.strip_start = self._offset()
        self.strip_index = len(self.stack)
      elif tag == 'si-docs-color':
        start = self._offset()
        value = _background(attrs)
        replacement = f'<code>{escape(value, quote=False)}</code>' if value else ''
        self.replacements.append((start, start + len(self.get_starttag_text()), replacement))
    if tag not in _VOID_ELEMENTS:
      self.stack.append(tag)

  def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
    self.handle_starttag(tag, attrs)
    if tag not in _VOID_ELEMENTS:
      if self.strip_start is not None and len(self.stack) - 1 <= self.strip_index:
        self.replacements.append((self.strip_start, self.strip_start + len(self.get_starttag_text()), ''))
        self.strip_start = None
        self.strip_index = None
      self.stack.pop()

  def handle_endtag(self, tag: str) -> None:
    match_index = next((i for i in range(len(self.stack) - 1, -1, -1) if self.stack[i] == tag), None)
    if self.strip_start is not None:
      if match_index is not None and match_index <= self.strip_index:
        start = self._offset()
        self.replacements.append((self.strip_start, self.html.index('>', start) + 1, ''))
        self.strip_start = None
        self.strip_index = None
    elif tag == 'si-docs-color' and match_index is not None and not self._literal():
      start = self._offset()
      self.replacements.append((start, self.html.index('>', start) + 1, ''))
    if match_index is not None:
      del self.stack[match_index:]


def preprocess_content(html: str) -> str:
  """Export readable color swatches and strip API header source links.

  Preserve child content even without a color, and preserve all other input
  verbatim, including links, comments, and code/literal elements. Zensical's
  native llmstxt conversion handles link rewriting. CSS is not evaluated: the
  last nonempty background/background-color declaration is exported as inert
  code text. No default colors or computed styles are invented.
  """
  parser = _ContentParser(html)
  parser.feed(html)
  parser.close()
  parts = []
  offset = 0
  for start, end, replacement in parser.replacements:
    parts.extend((html[offset:start], replacement))
    offset = end
  parts.append(html[offset:])
  return ''.join(parts)
