"""Focused tests for llmstxt preprocessing in structured.py and structured_content.py."""

from siemens_angular_api_docs_zensical.schema import SCHEMA_VERSION
from siemens_angular_api_docs_zensical.structured import preprocess_api
from siemens_angular_api_docs_zensical.structured_content import preprocess_content


def _frag(text, *, kind='text', target_id=None, href=None):
  return {'kind': kind, 'text': text, 'targetId': target_id, 'href': href}


def _para(*parts):
  return {'kind': 'paragraph', 'parts': list(parts)}


def _empty_view(**overrides):
  view = {
    'documentation': [],
    'declaration': [],
    'rows': [],
    'signatures': [],
    'relatedTypeIds': [],
  }
  view.update(overrides)
  return view


def _presentation():
  return {
    'schemaVersion': SCHEMA_VERSION,
    'symbols': [
      {
        'id': 'pkg#Base',
        'name': 'Base',
        'packageName': 'pkg',
        'importPath': 'pkg',
        'importStatement': "import type { Base } from 'pkg';",
        'kind': 'interface',
        'referencePath': 'api/pkg/types/Base.md',
        'sourceUrl': 'https://github.com/example/repo/blob/main/base.ts#L1-L5',
        'metadata': [],
        'api': _empty_view(),
        'type': _empty_view(
          declaration=[_frag('interface Base')],
          rows=[
            {
              'id': 'pkg#Base.fromBase',
              'name': 'fromBase',
              'badges': ['property'],
              'type': [_frag('boolean')],
              'default': None,
              'documentation': [_para(_frag('Inherited flag.'))],
              'signatures': [],
              'sourceUrl': 'https://github.com/example/repo/blob/main/base.ts#L2-L2',
            },
          ],
        ),
      },
      {
        'id': 'pkg#External',
        'name': 'External',
        'packageName': 'pkg',
        'importPath': 'pkg',
        'importStatement': "import type { External } from 'pkg';",
        'kind': 'interface',
        'referencePath': 'api/pkg/types/External.md',
        'sourceUrl': None,
        'metadata': [],
        'api': _empty_view(),
        'type': _empty_view(),
      },
    ],
    'index': {},
    'members': {},
    'memberIndex': {},
    'targets': {
      'pkg#Base': {'symbolId': 'pkg#Base', 'anchor': 'Base'},
      'pkg#Base.fromBase': {'symbolId': 'pkg#Base', 'anchor': 'Base.fromBase'},
      'pkg#External': {'symbolId': 'pkg#External', 'anchor': 'External'},
    },
  }


def test_preprocess_content_only_transforms_color_swatches_and_leaves_links_for_zensical():
  html = '<p><a href="../buttons/">Buttons</a> <si-docs-color style="background: #099">Teal</si-docs-color></p>'

  assert preprocess_content(html) == '<p><a href="../buttons/">Buttons</a> <code>#099</code>Teal</p>'


def test_resolves_relative_and_api_links_for_zensical_markdown_rewriting():
  data = _presentation()
  data['symbols'][0]['type']['documentation'] = [
    _para(
      _frag('Guide', kind='link', href='../other.md#sec'),
      _frag(', '),
      _frag('Self', kind='link', target_id='pkg#Base'),
      _frag(', '),
      _frag('External', kind='link', target_id='pkg#External'),
    ),
  ]
  html = (
    '<section class="si-docs-api" data-api-symbol="pkg#Base" data-api-mode="type" data-api-source="components/demo.md">'
    '<h3 id="t:Base">Base</h3>'
    '<tr id="t:Base.fromBase"></tr>'
    '</section>'
  )

  result = preprocess_api(html, data, 'components/demo/index.md')

  assert 'href="../../other/#sec"' in result
  assert 'href="#t:Base"' in result
  assert 'href="../../api/pkg/types/External/#t:External"' in result
  assert 'index.html' not in result


def test_nests_types_headings_and_omits_source_links():
  html = (
    '<h3 id="types-documentation">Types Documentation</h3>'
    '<section class="si-docs-api" data-api-symbol="pkg#Base" data-api-mode="type" data-api-source="components/demo.md">'
    '<h3 id="t:Base">Base</h3>'
    '<tr id="t:Base.fromBase"></tr>'
    '</section>'
  )

  result = preprocess_api(html, _presentation(), 'components/demo/index.md')

  assert '<h4 >Base</h4>' in result
  assert '<h5 >Members</h5>' in result
  assert 'https://github.com/' not in result
