"""Exercise the published commands with a small Angular library and docs site."""

import json
from pathlib import Path
import re
import shutil
import subprocess

import pytest


EXTRACTOR = Path(__file__).resolve().parents[2] / 'element-docs-extractor'
SITE_FIXTURE = Path(__file__).with_name('site')
WIDGET_PAGE = 'api/fixture/library/widgets'
GENERATE_PAGES = ('element-docs-zensical', 'generate-pages', '--config', 'mkdocs.yml')


def run(site, *command):
  result = subprocess.run(command, cwd=site, capture_output=True, text=True, timeout=60)
  assert result.returncode == 0, result.stdout + result.stderr


@pytest.fixture(scope='module')
def site(tmp_path_factory):
  site = tmp_path_factory.mktemp('widget-docs')
  shutil.copytree(SITE_FIXTURE, site, dirs_exist_ok=True)
  config = {
    'root': str(EXTRACTOR / 'fixtures'),
    'packages': ['library'],
    'output': {'dir': str(site / 'prepared')},
    'links': {
      'sourceBase': 'https://github.com/example/library/blob/main/',
      'figmaBase': 'https://www.figma.com/design/FILEKEY/Element-Web-Components',
    },
  }
  (site / 'api-docs.config.mjs').write_text(f'export default {json.dumps(config)};\n', encoding='utf-8')

  run(site, 'node', str(EXTRACTOR / 'bin/element-docs.ts'), 'extract')
  run(site, *GENERATE_PAGES)
  run(site, 'zensical', 'build', '--clean', '--strict')
  return site


def test_publishes_the_widget_reference_page_in_site_navigation(site):
  assert (site / f'docs/{WIDGET_PAGE}.md').is_file()
  guide = (site / 'site/guide/index.html').read_text(encoding='utf-8')
  reference = (site / f'site/{WIDGET_PAGE}/index.html').read_text(encoding='utf-8')

  assert f'href="../{WIDGET_PAGE}/"' in guide
  assert 'Displays a widget with a heading.' in reference
  assert 'Heading displayed above the widget.' in reference


def test_exports_the_widget_api_in_markdown_and_lists_it_in_llms_txt(site):
  markdown = (site / 'site/guide/index.md').read_text(encoding='utf-8')
  index = (site / 'site/llms.txt').read_text(encoding='utf-8')

  assert 'Heading displayed above the widget.' in markdown
  assert 'guide/index.md' in index
  assert f'{WIDGET_PAGE}/index.md' in index


def test_renders_linked_types_defaults_and_code_examples(site):
  reference = (site / f'site/{WIDGET_PAGE}/index.html').read_text(encoding='utf-8')
  markdown = (site / f'site/{WIDGET_PAGE}/index.md').read_text(encoding='utf-8')
  guide = (site / 'site/guide/index.html').read_text(encoding='utf-8')

  assert re.search(r'<a\b[^>]*href="?https://example\.com/widget#heading(?:"|\s|>)', reference)
  assert re.search(r'<a\b[^>]*href="?#t:DEFAULT_WIDGET_TITLE"?[^>]*>DEFAULT_WIDGET_TITLE</a>', reference)
  for symbol in ['DEFAULT_WIDGET_TITLE', 'WidgetChangeEvent', 'ExtendedWidgetMap']:
    assert re.search(rf'<h4\b[^>]*id="?t:{symbol}(?:"|\s|>)', guide)
  assert 'Example:' in reference
  assert 'widget-theme.heading' in markdown
  assert "@use 'widget-theme';" in markdown
  assert '<fixture-widget heading="Hello" />' in markdown


def test_preserves_bold_text_and_inline_code_in_api_comments(site):
  reference = (site / f'site/{WIDGET_PAGE}/index.html').read_text(encoding='utf-8')
  markdown = (site / f'site/{WIDGET_PAGE}/index.md').read_text(encoding='utf-8')

  assert '<strong>Important:</strong> Provide a <strong>short <code>heading</code></strong>.' in reference
  assert '**Important:** Provide a **short `heading`**.' in markdown


@pytest.mark.parametrize(('symbol', 'label', 'url'), [
  ('WidgetLabel', 'type alias', 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-aliases'),
  ('WidgetMap', 'interface', 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#interfaces'),
  ('DEFAULT_WIDGET_TITLE', 'constant', 'https://www.typescriptlang.org/docs/handbook/variable-declarations.html#const-declarations'),
])
def test_type_card_kinds_link_to_language_documentation(site, symbol, label, url):
  reference = (site / f'site/{WIDGET_PAGE}/index.html').read_text(encoding='utf-8')

  assert re.search(
    rf'<h3\b[^>]*id="?t:{re.escape(symbol)}(?:"|\s|>)',
    reference,
  )
  assert re.search(
    rf'<a\b[^>]*class="?api-kind"?[^>]*href="?{re.escape(url)}"?[^>]*>{label}</a\s*>',
    reference,
  )


def test_type_card_constructors_render_in_unified_table(site):
  guide = (site / 'site/guide/index.html').read_text(encoding='utf-8')
  match = re.search(
    r'<li\b[^>]*id="?t:WidgetChangeEvent\.constructor"?.*?</li>',
    guide,
    re.S,
  )
  assert match is not None
  row = match.group(0)

  assert re.search(r'data-badge="?constructor"?[^>]*>constructor<', row)
  assert '(options:' in row
  assert '=&gt;' in row or '=>' in row
  assert 'Parameters' in row
  assert 'constructor(' not in row
  assert 'Returns:' not in row


def test_markdown_export_contains_no_raw_html_tables_or_permalinks(site):
  markdown = (site / 'site/guide/index.md').read_text(encoding='utf-8')

  assert '<table' not in markdown
  assert '¶' not in markdown
  assert '[Source]' not in markdown
  assert 'https://github.com/example/library/blob/main/' not in markdown
  assert '**Selector** `fixture-widget`' in markdown
  assert '#### ExtendedWidgetMap' in markdown
  assert 'extends WidgetMap' in markdown
  assert "import type { MenuItem } from '@fixture/library';" in markdown
  assert '```ts\ntype WidgetLabel' in markdown
  assert '- `options`: `ExtendedWidgetMap`' in markdown


def test_standalone_type_page_uses_h3_and_keeps_api_links_relative(site):
  html = (site / f'site/{WIDGET_PAGE}/index.html').read_text(encoding='utf-8')
  markdown = (site / f'site/{WIDGET_PAGE}/index.md').read_text(encoding='utf-8')

  assert re.search(r'<h3\b[^>]*id="?t:ExtendedWidgetMap"?', html)
  assert '### ExtendedWidgetMap' in markdown
  assert '#### ExtendedWidgetMap' not in markdown
  assert '[Source]' not in markdown
  assert 'https://docs.example/' not in markdown


def test_symbol_card_header_renders_figma_links_next_to_source(site):
  reference = (site / f'site/{WIDGET_PAGE}/index.html').read_text(encoding='utf-8')
  match = re.search(
    r'<div\b[^>]*class="?api-symbol-actions"?[^>]*>(.*?)</div>',
    reference,
    re.S,
  )
  assert match is not None
  actions = match.group(1)

  assert re.search(
    r'<a\b[^>]*class="?api-member-source"?[^>]*href="?https://www\.figma\.com/design/FILEKEY/Element-Web-Components\?node-id=123-456"?[^>]*>Figma \(Default\)</a\s*>',
    actions,
  )
  assert re.search(
    r'<a\b[^>]*class="?api-member-source"?[^>]*href="?https://www\.figma\.com/design/FILEKEY/Element-Web-Components\?node-id=789-012"?[^>]*>Figma \(Compact\)</a\s*>',
    actions,
  )
  assert re.search(r'<a\b[^>]*class="?api-member-source"?[^>]*>Source</a\s*>', actions)


def test_symbol_card_header_renders_extends_and_implements_clauses(site):
  guide = (site / 'site/guide/index.html').read_text(encoding='utf-8')
  match = re.search(
    r'<div\b[^>]*class="?api-symbol-header"?[^>]*>.*?id="?t:ExtendedWidgetMap"?.*?<div\b[^>]*class="?api-symbol-heritage"?[^>]*>(.*?)</div>',
    guide,
    re.S,
  )
  assert match is not None
  heritage = match.group(1)

  assert 'extends ' in heritage
  assert re.search(r'<a\b[^>]*href="?#t:WidgetMap"?[^>]*>WidgetMap</a>', heritage)


def test_type_cards_on_guide_pages_render_import_statements(site):
  guide = (site / 'site/guide/index.html').read_text(encoding='utf-8')
  match = re.search(
    r'data-api-symbol="?@fixture/library#MenuItem"?[^>]*data-api-mode="?type"?.*?</section>',
    guide,
    re.S,
  )
  assert match is not None
  card_text = re.sub(r'<[^>]+>', '', match.group(0))

  assert "import type { MenuItem } from '@fixture/library';" in card_text


def test_regeneration_removes_stale_reference_pages_but_keeps_authored_docs(site, tmp_path):
  shutil.copytree(site, tmp_path, ignore=shutil.ignore_patterns('site'), dirs_exist_ok=True)
  stale = tmp_path / 'docs/api/old-widget.md'
  stale.write_text('# Old generated page\n', encoding='utf-8')

  run(tmp_path, *GENERATE_PAGES)

  assert not stale.exists()
  assert (tmp_path / f'docs/{WIDGET_PAGE}.md').is_file()
  assert (tmp_path / 'docs/guide.md').read_text(encoding='utf-8') == (
    SITE_FIXTURE / 'docs/guide.md'
  ).read_text(encoding='utf-8')
