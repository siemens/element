"""Focused tests for inherited-member collapsing and deprecated headings in structured.py."""

from siemens_angular_api_docs_zensical.schema import SCHEMA_VERSION
from siemens_angular_api_docs_zensical.structured import preprocess_api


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
        'id': 'pkg#Child',
        'name': 'Child',
        'packageName': 'pkg',
        'importPath': 'pkg',
        'importStatement': "import type { Child } from 'pkg';",
        'kind': 'interface',
        'referencePath': 'api/pkg/types/Child.md',
        'sourceUrl': None,
        'metadata': [],
        'api': _empty_view(),
        'type': _empty_view(
          declaration=[_frag('interface Child extends '), _frag('Base', kind='link', target_id='pkg#Base')],
          rows=[
            {
              'id': 'pkg#Child.own',
              'name': 'own',
              'badges': ['property'],
              'type': [_frag('string')],
              'default': None,
              'documentation': [_para(_frag('Own property.'))],
              'signatures': [],
              'sourceUrl': None,
            },
            {
              'id': 'pkg#Child.fromBase',
              'name': 'fromBase',
              'badges': ['property', 'inherited'],
              'type': [_frag('boolean')],
              'default': None,
              'inheritedFrom': _frag('Base', kind='link', target_id='pkg#Base'),
              'documentation': [_para(_frag('Inherited flag.'))],
              'signatures': [],
              'sourceUrl': None,
            },
            {
              'id': 'pkg#Child.fromUnlisted',
              'name': 'fromUnlisted',
              'badges': ['property', 'inherited'],
              'type': [_frag('number')],
              'default': None,
              'inheritedFrom': _frag('External', kind='link', target_id='pkg#External'),
              'documentation': [_para(_frag('From unlisted base.'))],
              'signatures': [],
              'sourceUrl': None,
            },
          ],
        ),
      },
      {
        'id': 'pkg#Base',
        'name': 'Base',
        'packageName': 'pkg',
        'importPath': 'pkg',
        'importStatement': "import type { Base } from 'pkg';",
        'kind': 'interface',
        'referencePath': 'api/pkg/types/Base.md',
        'sourceUrl': None,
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
              'sourceUrl': None,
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
      'pkg#Child': {'symbolId': 'pkg#Child', 'anchor': 'Child'},
      'pkg#Child.own': {'symbolId': 'pkg#Child', 'anchor': 'Child.own'},
      'pkg#Child.fromBase': {'symbolId': 'pkg#Child', 'anchor': 'Child.fromBase'},
      'pkg#Child.fromUnlisted': {'symbolId': 'pkg#Child', 'anchor': 'Child.fromUnlisted'},
      'pkg#Base': {'symbolId': 'pkg#Base', 'anchor': 'Base'},
      'pkg#Base.fromBase': {'symbolId': 'pkg#Base', 'anchor': 'Base.fromBase'},
      'pkg#External': {'symbolId': 'pkg#External', 'anchor': 'External'},
    },
  }


def test_collapses_same_page_inherited_rows_and_marks_deprecated_headings():
  data = _presentation()
  data['symbols'][1]['deprecated'] = True
  html = (
    '<h3 id="types-documentation">Types Documentation</h3>'
    '<section class="si-docs-api" data-api-symbol="pkg#Child" data-api-mode="type" data-api-source="components/demo.md">'
    '<h3 id="t:Child">Child</h3>'
    '<tr id="t:Child.own"></tr>'
    '<tr id="t:Child.fromBase"></tr>'
    '<tr id="t:Child.fromUnlisted"></tr>'
    '</section>'
    '<section class="si-docs-api" data-api-symbol="pkg#Base" data-api-mode="type" data-api-source="components/demo.md">'
    '<h3 id="t:Base">Base</h3>'
    '<tr id="t:Base.fromBase"></tr>'
    '</section>'
  )

  result = preprocess_api(html, data, 'components/demo/index.md')

  child_section = result[:result.index('<section id="t:Base">')]
  assert 'id="t:Child.fromBase"' not in child_section
  assert 'id="t:Child.fromUnlisted"' in child_section
  assert 'Inherited from <a href="#t:Base">Base</a>: </strong><code>fromBase</code>' in child_section
  assert '<h4 >Base (deprecated)</h4>' in result
