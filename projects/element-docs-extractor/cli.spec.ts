/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, expect, it } from 'vitest';

import type { ApiPresentation } from './normalization/model.ts';
import type { ReferencePlan } from './normalization/reference-plan.ts';

const cli = fileURLToPath(new URL('./bin/element-docs.ts', import.meta.url));
const fixtures = fileURLToPath(new URL('./fixtures/', import.meta.url));
const extract = (config: string) =>
  spawnSync(process.execPath, [cli, 'extract', '--config', config], { encoding: 'utf8' });

let workDir: string;
let documentation: ApiPresentation;
let catalog: { referencePages: Pick<ReferencePlan, 'pages' | 'navigation'> };

const readOutput = (file: string) => readFile(path.join(workDir, 'output', file), 'utf8');

beforeAll(async () => {
  workDir = await mkdtemp(path.join(tmpdir(), 'element-docs-'));
  const config = path.join(workDir, 'api-docs.config.mjs');
  await writeFile(
    config,
    `export default ${JSON.stringify({
      root: fixtures,
      packages: ['library'],
      output: { dir: path.join(workDir, 'output') },
      reference: { dir: 'reference' },
      links: { figmaBase: 'https://www.figma.com/design/FILEKEY/Element-Web-Components' }
    })};`
  );

  const result = extract(config);
  expect(result.status, result.stderr).toBe(0);
  documentation = JSON.parse(await readOutput('api-documentation.json'));
  catalog = JSON.parse(await readOutput('api-reference-pages.json'));
});

afterAll(async () => {
  if (workDir) {
    await rm(workDir, { recursive: true, force: true });
  }
});

it('documents a required signal input by its public alias and hides internal members', () => {
  const widget = documentation.symbols.find(symbol => symbol.name === 'WidgetComponent')!;

  expect(widget.api.rows).toContainEqual(
    expect.objectContaining({
      name: 'heading',
      badges: expect.arrayContaining(['input', 'required'])
    })
  );
  expect(widget.api.rows.map(row => row.name)).not.toContain('internalState');
  expect(widget.api.rows.map(row => row.name)).not.toContain('ngOnInit');
  expect(widget.api.declaration.map(part => part.text).join('')).not.toContain('OnInit');
});

it('documents a secondary entry point and adds its page to the reference catalog', () => {
  const referencePath = 'reference/fixture/library/widgets.md';

  expect(documentation.symbols).toContainEqual(
    expect.objectContaining({
      name: 'WidgetComponent',
      importPath: '@fixture/library/widgets',
      referencePath,
      referenceMode: 'api'
    })
  );
  expect(catalog.referencePages.pages).toContainEqual(
    expect.objectContaining({
      kind: 'entrypoint',
      path: referencePath,
      title: '@fixture/library/widgets',
      sections: expect.arrayContaining([
        expect.objectContaining({
          category: 'components',
          title: 'Components',
          symbols: expect.arrayContaining(['WidgetComponent'])
        })
      ])
    })
  );
  expect(catalog.referencePages.navigation).toEqual([
    { Overview: 'reference/index.md' },
    {
      '@fixture/library': [
        { Overview: 'reference/fixture/library/index.md' },
        { menu: 'reference/fixture/library/menu.md' },
        { widgets: 'reference/fixture/library/widgets.md' }
      ]
    }
  ]);
});

it('displays public names while linking aliased types to their own declarations', () => {
  const widget = documentation.symbols.find(symbol => symbol.name === 'WidgetComponent')!;
  const input = widget.api.rows.find(row => row.name === 'menuItems')!;

  expect(input.type.filter(part => part.kind === 'link')).toEqual([
    expect.objectContaining({ text: 'MenuItem', targetId: '@fixture/library#MenuItem' }),
    expect.objectContaining({ text: 'MenuItem', targetId: '@fixture/library/menu#MenuItem' })
  ]);
  expect(widget.api.relatedTypeIds).toEqual(
    expect.arrayContaining([
      '@fixture/library#MenuItem',
      '@fixture/library/menu#MenuItem',
      '@fixture/library/widgets#DEFAULT_WIDGET_TITLE',
      '@fixture/library/widgets#WidgetChangeEvent',
      '@fixture/library/widgets#ExtendedWidgetMap'
    ])
  );

  const menu = documentation.symbols.find(symbol => symbol.id === '@fixture/library#MenuItem')!;
  const action = menu.type.rows.find(row => row.name === 'action')!;
  expect(action.type.map(part => part.text).join('')).toBe(
    'string | ((param: string) => void | undefined)'
  );
});

it.each([
  { name: 'WidgetTitleService', providedInRoot: true },
  { name: 'WidgetSettingsService', providedInRoot: false },
  { name: 'WidgetStateService', providedInRoot: true }
])('documents provider scope for $name', ({ name, providedInRoot }) => {
  const referencePath = 'reference/fixture/library/widgets.md';

  expect(documentation.symbols.find(symbol => symbol.name === name)).toMatchObject({
    referencePath,
    referenceMode: 'api',
    metadata: providedInRoot ? [{ label: 'Provided in', value: 'root' }] : []
  });
  expect(catalog.referencePages.pages).toContainEqual(
    expect.objectContaining({
      kind: 'entrypoint',
      path: referencePath,
      sections: expect.arrayContaining([
        expect.objectContaining({
          category: 'injectables',
          title: 'Services',
          symbols: expect.arrayContaining([name])
        })
      ])
    })
  );
});

it('omits inherited index signatures while keeping directly declared ones', () => {
  const label = documentation.symbols.find(symbol => symbol.name === 'WidgetLabel')!;
  const labels = documentation.symbols.find(symbol => symbol.name === 'WidgetLabels')!;
  const map = documentation.symbols.find(symbol => symbol.name === 'WidgetMap')!;
  const extended = documentation.symbols.find(symbol => symbol.name === 'ExtendedWidgetMap')!;
  const alias = documentation.symbols.find(symbol => symbol.name === 'WidgetMapAlias')!;

  expect(label.api.rows).toEqual([]);
  expect(label.type.rows).toEqual([]);
  expect(labels.api.rows).toEqual([]);
  expect(labels.type.rows).toEqual([]);
  expect(extended.api.rows.flatMap(row => row.badges)).not.toContain('index signature');
  expect(extended.type.rows.flatMap(row => row.badges)).not.toContain('index signature');
  expect(alias.api.rows.flatMap(row => row.badges)).not.toContain('index signature');
  expect(alias.type.rows.flatMap(row => row.badges)).not.toContain('index signature');
  expect(map.api.rows).toContainEqual(
    expect.objectContaining({
      name: '[key: string]',
      badges: expect.arrayContaining(['index signature'])
    })
  );
});

it('prefers host-directive binding docs and defaults over re-exposed class properties', () => {
  const widget = documentation.symbols.find(symbol => symbol.name === 'WidgetComponent')!;
  const readonlyInput = widget.api.rows.find(
    row => row.name === 'readonly' && row.badges.includes('input')
  );
  const colorInput = widget.api.rows.find(
    row => row.name === 'color' && row.badges.includes('input')
  );
  const openChangeOutput = widget.api.rows.find(
    row => row.name === 'openChange' && row.badges.includes('output')
  );
  const textOf = (row: typeof readonlyInput) =>
    row?.documentation
      .flatMap(block => ('parts' in block ? block.parts.map(p => p.text) : []))
      .join('') ?? '';

  expect(readonlyInput).toMatchObject({ name: 'readonly', default: 'false' });
  expect(textOf(readonlyInput)).toContain('Readonly state from the host directive.');
  expect(openChangeOutput).toMatchObject({ name: 'openChange' });
  expect(textOf(openChangeOutput)).toContain('Emits when the host directive toggles open state.');
  expect(colorInput).toMatchObject({ name: 'color', default: "'primary'" });
  expect(textOf(colorInput)).toContain(
    'Component-specific color input overriding the host directive docs.'
  );
});

it('extracts @figmaMainComponentId tags into symbol figmaLinks and omits them from prose', () => {
  const widget = documentation.symbols.find(symbol => symbol.name === 'WidgetComponent')!;

  expect(widget.figmaLinks).toEqual([
    {
      url: 'https://www.figma.com/design/FILEKEY/Element-Web-Components?node-id=123-456',
      label: 'Default'
    },
    {
      url: 'https://www.figma.com/design/FILEKEY/Element-Web-Components?node-id=789-012',
      label: 'Compact'
    }
  ]);
  const docText = widget.api.documentation
    .flatMap(block => block.parts.map(part => part.text))
    .join('');
  expect(docText).not.toContain('figmaMainComponentId');
  expect(docText).not.toContain('123:456');
});

it('reports a missing package without replacing either previously generated file', async () => {
  const files = ['api-documentation.json', 'api-reference-pages.json'];
  const before = await Promise.all(files.map(readOutput));
  const config = path.join(workDir, 'invalid.config.mjs');
  await writeFile(config, `export default { packages: ['missing'], output: { dir: 'output' } };`);

  const result = extract(config);

  expect(result.status).toBe(1);
  expect(result.stderr).toContain('Package tsconfig does not exist:');
  expect(result.stderr).toContain(path.join('missing', 'tsconfig.lib.json'));
  expect(await Promise.all(files.map(readOutput))).toEqual(before);
});
