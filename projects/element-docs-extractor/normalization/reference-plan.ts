/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { compareText } from '../collation.ts';
import type { ReferenceCategory as Category, ResolvedApiDocsConfig } from '../configuration.ts';
import type { ApiDocumentation, ApiEntry } from '../extraction/model.ts';

export interface ReferenceEntry {
  name: string;
  path: string;
  /** Semantic navigation label; name remains the unqualified overview text. */
  label: string;
  href: string;
}

export interface EntryPointSection {
  category: Category;
  title: string;
  /** Raw symbol names for this entry point; the renderer must escape them. */
  symbols: string[];
}

export type ReferenceMode = 'api' | 'type';

type ReferencePage =
  | {
      kind: 'entrypoint';
      path: string;
      title: string;
      sections: EntryPointSection[];
    }
  | {
      kind: 'package';
      path: string;
      title: string;
      entries: ReferenceEntry[];
      readme: string;
      sections: EntryPointSection[];
    }
  | {
      kind: 'root';
      path: string;
      title: string;
      entries: ReferenceEntry[];
      readme: string;
    };

export interface ReferencePlan {
  referencePaths: Record<string, string>;
  referenceModes: Record<string, ReferenceMode>;
  pages: ReferencePage[];
  navigation: ReferenceNavigation[];
}
interface ReferenceNavigation {
  [label: string]: string | ReferenceNavigation[];
}
const relativeHref = (page: string, target: string): string =>
  './' + path.posix.relative(path.posix.dirname(page), target);
const packageNameOf = (name: string): string =>
  name
    .split('/')
    .slice(0, name.startsWith('@') ? 2 : 1)
    .join('/');
const sectionTitle = (category: Category): string =>
  category === 'injectables' ? 'Services' : category[0].toUpperCase() + category.slice(1);
const isExportAlias = (entry: ApiEntry): boolean => entry.exportAlias === true;
const isTypeOnlyClass = (entry: ApiEntry): boolean =>
  entry.typeOnlyExport === true &&
  ['class', 'undecorated_class', 'component', 'directive', 'injectable', 'ng_module'].includes(
    entry.kind
  );

function categoryOf(entry: ApiEntry): Category | undefined {
  if (isExportAlias(entry) || isTypeOnlyClass(entry)) return 'types';
  const kind = entry.angularKind ?? entry.kind;
  if (kind === 'component' || kind === 'directive' || kind === 'injectable' || kind === 'pipe')
    return `${kind}s`;
  if (kind === 'ng_module' || kind === 'module') return 'types';
  return [
    'enum',
    'class',
    'undecorated_class',
    'interface',
    'type_alias',
    'constant',
    'function'
  ].includes(kind)
    ? 'types'
    : undefined;
}

function typeOrder(entry: ApiEntry): number {
  if (isExportAlias(entry)) return 6;
  if (isTypeOnlyClass(entry)) return 2;
  if (entry.explicitType && entry.signatures?.length) return 4;
  if (entry.kind === 'constant' && entry.signatures?.length) return 5;
  return (
    (
      {
        enum: 0,
        class: 1,
        undecorated_class: 1,
        interface: 2,
        type_alias: 3,
        constant: 4,
        function: 5
      } as Record<string, number>
    )[entry.kind] ?? 6
  );
}

/** Preserve code/HTML boundaries while preparing README source links. */
function prepareReadme(
  source: string,
  directory: string,
  root: string,
  sourceBase: string | null
): string {
  const repositoryLink = (url: string): string => {
    if (!sourceBase || /^(?:[a-z][\w+.-]*:|\/\/|#)/i.test(url)) return url;
    const [file, fragment = ''] = url.split(/(?=#)/, 2);
    return (
      sourceBase +
      path.relative(root, path.resolve(directory, file)).split(path.sep).join('/') +
      (file.endsWith('/') ? '/' : '') +
      fragment
    );
  };
  const prose = (part: string): string =>
    part
      .replace(/^# /gm, '## ')
      .replace(/^ {4}/gm, '  ')
      .replace(/(?<!https?)(?<!mailto):/g, '&#58;')
      .replace(
        /(!?\[[^\]\n]*\]\()([^\s)]+)(\))/g,
        (_match, before: string, url: string, after: string) => before + repositoryLink(url) + after
      );
  const tokens = /```[^\n]*\n[\s\S]*?```|(`+)(?:(?!\1)[\s\S])*?\1|<[^>]*>/g;
  let result = '';
  let position = 0;
  for (const match of source.matchAll(tokens)) {
    const token = match[0];
    result +=
      prose(source.slice(position, match.index)) +
      (token.startsWith('`') && !token.startsWith('```')
        ? token.replace(/<(?!\u200b)/g, '<\u200b').replace(/(?<!\u200b)>/g, '\u200b>')
        : token);
    position = match.index + match[0].length;
  }
  return result + prose(source.slice(position));
}

/** Prepare routing, grouped overview inputs and nested navigation without rendering Markdown. */
export function prepareReferencePlan(
  documentation: ApiDocumentation,
  config: ResolvedApiDocsConfig
): ReferencePlan {
  const {
    root,
    packages,
    reference: { dir: relativeDir, categories },
    links: { sourceBase }
  } = config;
  if (!packages.length) throw new Error('No documentation packages configured.');
  const packageDirectories = new Map(
    packages.map(directory => {
      const manifest: unknown = JSON.parse(
        readFileSync(path.join(directory, 'package.json'), 'utf8')
      );
      if (
        !manifest ||
        typeof manifest !== 'object' ||
        !('name' in manifest) ||
        typeof manifest.name !== 'string' ||
        !manifest.name.trim()
      )
        throw new Error(`Missing package name in ${directory}/package.json`);
      return [manifest.name, directory] as const;
    })
  );
  const pages: ReferencePage[] = [];
  const referencePaths: Record<string, string> = {};
  const referenceModes: Record<string, ReferenceMode> = {};
  const packageNames = [
    ...new Set([
      ...documentation.entryPoints.map(entry => packageNameOf(entry.packageName)),
      ...documentation.entries.filter(entry => !entry.related).map(entry => entry.packageName)
    ])
  ];
  const buildSections = (
    entries: ApiEntry[],
    parentIds: Map<ApiEntry, string>,
    filePath: string
  ): EntryPointSection[] => {
    const assigned = new Set<string>();
    const sections: EntryPointSection[] = [];
    for (const category of categories) {
      const matched = entries
        .filter(entry => categoryOf(entry) === category)
        .sort(
          (a, b) =>
            (category === 'types' ? typeOrder(a) - typeOrder(b) : 0) || compareText(a.name, b.name)
        );
      const symbols: string[] = [];
      const mode: ReferenceMode = category === 'types' ? 'type' : 'api';
      for (const entry of matched) {
        const parentId = parentIds.get(entry)!;
        if (assigned.has(parentId)) continue;
        assigned.add(parentId);
        referencePaths[parentId] = filePath;
        referenceModes[parentId] = mode;
        symbols.push(entry.name);
      }
      if (symbols.length) {
        sections.push({ category, title: sectionTitle(category), symbols });
      }
    }
    return sections;
  };
  const packageLinks: ReferenceEntry[] = [];
  for (const packageName of packageNames) {
    const packageDir = packageName.replace(/^@/, '') + '/';
    const base = `${relativeDir}/${packageDir}`;
    const unique = new Map<string, ApiEntry[]>();
    for (const entry of documentation.entries) {
      if (entry.packageName !== packageName) continue;
      const variants = (entry.declarationVariants ?? [entry]).filter(variant => {
        if (variant.related) return false;
        return !variant.internal && !variant.documentationOnly;
      });
      if (variants.length) unique.set(entry.id, variants);
    }
    const packageEntries = [...unique.values()].flat();
    const parentIds = new Map(
      [...unique].flatMap(([id, variants]) => variants.map(variant => [variant, id] as const))
    );
    const byEntryPoint = Map.groupBy(packageEntries, entry => entry.importPath);
    const overviewPath = `${base}index.md`;
    const primarySections = buildSections(
      byEntryPoint.get(packageName) ?? [],
      parentIds,
      overviewPath
    );
    const secondaryImportPaths = [...byEntryPoint.keys()]
      .filter(importPath => importPath !== packageName)
      .sort(compareText);
    const entryPointLinks: ReferenceEntry[] = [];
    for (const importPath of secondaryImportPaths) {
      const suffix = importPath.slice(packageName.length).replace(/^\//, '');
      const filePath = `${base}${suffix}.md`;
      const sections = buildSections(byEntryPoint.get(importPath) ?? [], parentIds, filePath);
      if (!sections.length) continue;
      pages.push({
        kind: 'entrypoint',
        path: filePath,
        title: importPath,
        sections
      });
      entryPointLinks.push({
        name: importPath,
        path: filePath,
        label: suffix,
        href: relativeHref(overviewPath, filePath)
      });
    }
    const directory = packageDirectories.get(packageName);
    if (!directory) throw new Error(`Documentation package is not configured: ${packageName}`);
    const readme = prepareReadme(
      readFileSync(path.join(directory, 'README.md'), 'utf8').trim(),
      directory,
      root,
      sourceBase
    );
    pages.push({
      kind: 'package',
      path: overviewPath,
      title: packageName,
      entries: entryPointLinks,
      readme,
      sections: primarySections
    });
    packageLinks.push({
      name: packageName,
      path: overviewPath,
      label: packageName,
      href: relativeHref(`${relativeDir}/index.md`, overviewPath)
    });
  }
  {
    const readme = prepareReadme(
      readFileSync(path.join(root, 'README.md'), 'utf8'),
      root,
      root,
      sourceBase
    );
    pages.push({
      kind: 'root',
      path: `${relativeDir}/index.md`,
      title: 'Documented packages',
      entries: packageLinks,
      readme
    });
  }
  const byPath = new Map(pages.map(page => [page.path, page]));
  const navigationOf = (page: ReferencePage): ReferenceNavigation[] => {
    if (page.kind === 'entrypoint') throw new Error('Entry point cannot own reference navigation.');
    return [
      { Overview: page.path },
      ...page.entries.map(entry => ({
        [entry.label]: page.kind === 'package' ? entry.path : navigationOf(byPath.get(entry.path)!)
      }))
    ];
  };
  const navigation = navigationOf(byPath.get(`${relativeDir}/index.md`)!);
  return {
    pages,
    referencePaths,
    referenceModes,
    navigation
  };
}
