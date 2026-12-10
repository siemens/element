"""Zensical Jinja macros for rendering Angular API documentation directly."""

from html import escape
from pathlib import Path, PurePosixPath
import posixpath
from urllib.parse import urlsplit

import yaml

from .adapter import ApiRenderError
from .renderer import load_renderer
from .settings import load_settings


def _require_name(macro: str, name: object) -> str:
  if not isinstance(name, str) or not name.strip():
    raise ApiRenderError(f'{macro}() requires a non-empty symbol name')
  return name


def _optional_text(param: str, value: object) -> str | None:
  if value is None:
    return None
  if not isinstance(value, str) or not value.strip():
    raise ApiRenderError(f'{param} must be a non-empty string')
  return value


def _require_bool(param: str, value: object) -> bool:
  if not isinstance(value, bool):
    raise ApiRenderError(f'{param} must be a boolean')
  return value


def _require_heading_level(param: str, value: object) -> int:
  if isinstance(value, bool) or not isinstance(value, int) or not 1 <= value <= 6:
    raise ApiRenderError(f'{param} must be an integer between 1 and 6')
  return value


def _page_has_types_section(docs_dir: Path, page_path: str) -> bool:
  if not page_path:
    return False
  candidate = docs_dir / page_path
  try:
    return 'api_types(' in candidate.read_text(encoding='utf-8')
  except OSError:
    return False


def _read_frontmatter(path: Path) -> dict[str, object]:
  text = path.read_text(encoding='utf-8')
  if not text.startswith('---\n'):
    return {}
  end = text.find('\n---\n', 4)
  if end == -1:
    return {}
  data = yaml.safe_load(text[4:end])
  return data if isinstance(data, dict) else {}


def _read_component_svg(images_dir: Path, href: str, image: str | None) -> str | None:
  if image is None:
    path = PurePosixPath(urlsplit(href).path.rstrip('/'))
    stem = path.parent.name if path.stem == 'index' and path.parent.name else path.stem
    image = f'{stem}.svg'
  svg_path = (images_dir / image).resolve()
  if not svg_path.is_relative_to(images_dir):
    raise ValueError(f'component_index image escapes images directory: {image!r}')
  if not svg_path.is_file():
    return None
  return svg_path.read_text(encoding='utf-8').strip()


def _iter_nav_leaves(entries: list[object], parent_title: str):
  for entry in entries:
    if not isinstance(entry, dict):
      continue
    title = str(entry.get('title') or '')
    url = entry.get('url')
    children = entry.get('children')
    if isinstance(url, str) and url:
      yield parent_title if title == 'Overview' else title, url
    if isinstance(children, list) and children:
      yield from _iter_nav_leaves(children, title or parent_title)


def define_env(env) -> None:
  """Register API documentation macros on Zensical's Jinja environment."""
  settings = None
  page_renderer = None

  def get_page_renderer():
    nonlocal settings, page_renderer
    if settings is None:
      settings = load_settings(env.conf)
    if not settings.enabled:
      return None
    if page_renderer is None:
      page_path = Path(env.page.path).as_posix() if env.page and env.page.path else ''
      renderer = load_renderer(settings.artifact_path)
      has_types = _page_has_types_section(settings.docs_dir, page_path)
      page_renderer = renderer.for_page(page_path, has_types_section=has_types)
    return page_renderer

  @env.macro
  def api(
    name: str,
    *,
    package: str | None = None,
    heading: str | None = None,
    no_heading: bool = False,
    hide_implicitly_public: bool = False,
  ) -> str:
    """Render API documentation for a component, directive, service, pipe, or class."""
    renderer = get_page_renderer()
    if renderer is None:
      return ''
    return renderer.render_symbol(
      _require_name('api', name),
      mode='api',
      package=_optional_text('package', package),
      heading=_optional_text('heading', heading),
      no_heading=_require_bool('no_heading', no_heading),
      hide_implicitly_public=_require_bool('hide_implicitly_public', hide_implicitly_public),
    )

  @env.macro
  def api_type(
    name: str,
    *,
    package: str | None = None,
    heading: str | None = None,
    no_heading: bool = False,
  ) -> str:
    """Render compact type documentation for a type alias, interface, enum, function, or member."""
    renderer = get_page_renderer()
    if renderer is None:
      return ''
    return renderer.render_symbol(
      _require_name('api_type', name),
      mode='type',
      package=_optional_text('package', package),
      heading=_optional_text('heading', heading),
      no_heading=_require_bool('no_heading', no_heading),
    )

  @env.macro
  def api_types(*, heading_level: int = 3) -> str:
    """Render related types referenced by API embeds on the current page."""
    renderer = get_page_renderer()
    if renderer is None:
      return ''
    return renderer.render_types(heading_level=_require_heading_level('heading_level', heading_level))

  @env.macro
  def component_index(images: str, section: str = 'Components') -> str:
    """Render grouped component cards from mkdocs.yml navigation and page frontmatter."""
    nonlocal settings
    if settings is None:
      settings = load_settings(env.conf)
    nav_section = next(
      (entry.get('children') for entry in env.conf.get('nav', []) if isinstance(entry, dict) and entry.get('title') == section),
      None,
    )
    if not isinstance(nav_section, list):
      raise ValueError(f'Navigation section {section!r} not found')

    current_path = Path(env.page.path).as_posix() if env.page and env.page.path else ''
    current_dir = posixpath.dirname(current_path) or '.'
    images_dir = (settings.root_dir / images).resolve()

    sections: list[str] = []
    for group in nav_section:
      if not isinstance(group, dict):
        continue
      group_name = str(group.get('title') or '')
      children = group.get('children')
      if not isinstance(children, list) or not children or group_name == settings.nav_title:
        continue
      cards: list[str] = []
      for label, page_path in _iter_nav_leaves(children, group_name):
        if page_path == current_path:
          continue
        meta = _read_frontmatter(settings.docs_dir / page_path)
        href = posixpath.relpath(page_path, current_dir)
        title = str(meta['title']) if isinstance(meta.get('title'), str) else label
        description = str(meta['description']).strip() if isinstance(meta.get('description'), str) else ''
        explicit_image = str(meta['image']) if isinstance(meta.get('image'), str) else None
        svg = _read_component_svg(images_dir, href, explicit_image)

        parts = ['<li class="component-card">']
        if svg:
          parts.append(svg)
        parts.append(f'<a class="component-card__title" href="{escape(href, quote=True)}">{escape(title)}</a>')
        if description:
          parts.append(f'<p class="component-card__description">{escape(description)}</p>')
        parts.append('</li>')
        cards.append('\n'.join(parts))

      if cards:
        sections.append(f'## {group_name}\n\n<ul class="component-grid">\n' + '\n'.join(cards) + '\n</ul>')

    return '\n\n'.join(sections)
