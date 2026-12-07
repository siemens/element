/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

export interface EsbuildMetafileImport {
  path: string;
  kind?: string;
  original?: string;
  external?: boolean;
}

export interface EsbuildMetafileInput {
  bytes?: number;
  imports: EsbuildMetafileImport[];
}

export interface EsbuildMetafile {
  inputs: Record<string, EsbuildMetafileInput>;
}

export type E2eRunMode = 'full' | 'affected' | 'skip';

export interface AffectedE2ePlan {
  mode: E2eRunMode;
  reason: string;
  projects: string[];
  targets: string[];
  shards: number[];
  shardTotal: number;
  changedFiles: string[];
  ignoredFiles: string[];
  fullSuiteTriggers: string[];
  affectedExamples: string[];
}

export interface ResolveAffectedE2eOptions {
  rootDir: string;
  changedFiles: string[];
  metafile: EsbuildMetafile;
  /**
   * Optional set of relative POSIX paths representing files that exist on disk.
   * When omitted, checks the real filesystem under `rootDir`.
   */
  existingFiles?: ReadonlySet<string>;
}

const ELEMENT_EXAMPLES_PROJECT = 'element-examples/*';
const DASHBOARDS_DEMO_PROJECT = 'dashboards-demo/*';
const DASHBOARDS_DEMO_ESM_PROJECT = 'dashboards-demo-esm/*';

const NARROWABLE_LIB_PREFIXES = [
  'projects/element-ng/',
  'projects/charts-ng/',
  'projects/native-charts-ng/',
  'projects/maps-ng/',
  'projects/map-styles/'
];

const STATIC_SPEC_FILES = new Set([
  'playwright/e2e/element-examples/static.spec.ts',
  'playwright/e2e/element-examples/charts/static.spec.ts',
  'playwright/e2e/element-examples/maps/static.spec.ts'
]);

const PACKAGE_ROOT_MAPPINGS: readonly { prefix: string; target: string; rootEntry: string }[] = [
  {
    prefix: '@siemens/element-ng',
    target: 'projects/element-ng',
    rootEntry: 'projects/element-ng/public-api.ts'
  },
  {
    prefix: '@siemens/charts-ng',
    target: 'projects/charts-ng',
    rootEntry: 'projects/charts-ng/public-api.ts'
  },
  {
    prefix: '@siemens/native-charts-ng',
    target: 'projects/native-charts-ng',
    rootEntry: 'projects/native-charts-ng/public-api.ts'
  },
  {
    prefix: '@siemens/dashboards-ng',
    target: 'projects/dashboards-ng',
    rootEntry: 'projects/dashboards-ng/src/public-api.ts'
  },
  {
    prefix: '@siemens/maps-ng',
    target: 'projects/maps-ng',
    rootEntry: 'projects/maps-ng/src/public-api.ts'
  },
  {
    prefix: '@siemens/map-styles',
    target: 'projects/map-styles',
    rootEntry: 'projects/map-styles/public-api.ts'
  }
];

interface StaticSpecTestEntry {
  example: string;
  specFile: string;
  line: number;
  snapshotPrefix: string;
}

interface WorkspaceIndex {
  templateToComponents: Map<string, Set<string>>;
  styleToComponents: Map<string, Set<string>>;
  scssReverseDeps: Map<string, Set<string>>;
  globalStylesheets: Set<string>;
  dashboardsDependencyFiles: Set<string>;
  exampleToTargets: Map<string, Set<string>>;
  staticSpecEntries: Map<string, StaticSpecTestEntry[]>;
  dashboardsSpecFiles: string[];
  knownExamples: Set<string>;
}

/** Normalize a file path to a repo-relative POSIX path without leading `./`. */
export const normalizePath = (filePath: string): string =>
  filePath.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');

/** Returns true if a file has zero E2E impact and can be safely ignored. */
export const isIgnoredPath = (file: string): boolean => {
  if (
    file.startsWith('docs/') ||
    /^projects\/angular-api-docs-[^/]+\//.test(file) ||
    file.startsWith('projects/icon-viewer/') ||
    file.startsWith('projects/element-ng/schematics/') ||
    file.startsWith('.agents/') ||
    file.startsWith('skills/')
  ) {
    return true;
  }

  // Root-level markdown documentation (e.g. README.md, CHANGELOG.md), but NOT src/assets/**/*.md.
  if (/^[^/]+\.md$/.test(file)) {
    return true;
  }

  // Unit test files anywhere outside playwright/.
  if (!file.startsWith('playwright/') && file.endsWith('.spec.ts')) {
    return true;
  }

  // Unit-test-only style/bootstrap files under projects/.
  if (/^projects\/[^/]+\/test-(styles\.scss|main\.ts)$/.test(file)) {
    return true;
  }

  return false;
};

const isForcedFullSuitePath = (file: string): boolean => {
  // Library translation keys & providers affect all translated views.
  if (/^projects\/[^/]+\/translate\//.test(file)) {
    return true;
  }
  // Global theme service and locale initializer wired in src/app/app.config.ts for all examples.
  if (
    file.startsWith('projects/element-ng/theme/') ||
    file.startsWith('projects/element-ng/localization/')
  ) {
    return true;
  }
  return false;
};

const isNarrowableComponentFile = (file: string): boolean =>
  NARROWABLE_LIB_PREFIXES.some(prefix => file.startsWith(prefix)) &&
  (file.endsWith('.ts') || file.endsWith('.html') || file.endsWith('.scss'));

const isNarrowableExampleFile = (file: string): boolean =>
  file.startsWith('src/app/examples/') &&
  (file.endsWith('.ts') || file.endsWith('.html') || file.endsWith('.scss'));

const isShellBoundaryNode = (node: string): boolean =>
  node.startsWith('live-preview-component-loader:') ||
  node === 'src/main.ts' ||
  node.startsWith('src/app/app.') ||
  node === 'src/app/bundler-translate-loader.ts' ||
  node.startsWith('src/app/shared/') ||
  node.startsWith('projects/live-preview/');

const addToMapSet = (map: Map<string, Set<string>>, key: string, value: string): void => {
  let set = map.get(key);
  if (!set) {
    set = new Set();
    map.set(key, set);
  }
  set.add(value);
};

const walkFiles = (rootDir: string, relativeDir: string): string[] => {
  const fullDir = path.join(rootDir, relativeDir);
  if (!fs.existsSync(fullDir)) {
    return [];
  }
  const results: string[] = [];
  const stack = [relativeDir];
  while (stack.length > 0) {
    const currentRel = stack.pop()!;
    const currentFull = path.join(rootDir, currentRel);
    for (const entry of fs.readdirSync(currentFull, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist') {
        continue;
      }
      const nextRel = normalizePath(path.posix.join(currentRel, entry.name));
      if (entry.isDirectory()) {
        stack.push(nextRel);
      } else if (entry.isFile()) {
        results.push(nextRel);
      }
    }
  }
  return results.sort();
};

const resolveSassImport = (
  fromScssFile: string,
  specifier: string,
  fileExists: (relPath: string) => boolean
): string | undefined => {
  if (
    specifier.startsWith('sass:') ||
    specifier.startsWith('http://') ||
    specifier.startsWith('https://')
  ) {
    return undefined;
  }

  let basePath: string | undefined;
  if (specifier.startsWith('.')) {
    basePath = normalizePath(path.posix.join(path.posix.dirname(fromScssFile), specifier));
  } else {
    for (const mapping of PACKAGE_ROOT_MAPPINGS) {
      if (specifier.startsWith(mapping.prefix + '/')) {
        basePath = normalizePath(
          path.posix.join(mapping.target, specifier.slice(mapping.prefix.length + 1))
        );
        break;
      }
    }
    if (!basePath && specifier.startsWith('@siemens/element-theme/')) {
      basePath = normalizePath(
        path.posix.join('projects/element-theme', specifier.slice('@siemens/element-theme/'.length))
      );
    }
  }

  if (!basePath) {
    return undefined;
  }

  const candidates: string[] = [];
  if (basePath.endsWith('.scss') || basePath.endsWith('.css')) {
    candidates.push(basePath);
    const dir = path.posix.dirname(basePath);
    const base = path.posix.basename(basePath);
    if (!base.startsWith('_')) {
      candidates.push(normalizePath(path.posix.join(dir, `_${base}`)));
    }
  } else {
    const dir = path.posix.dirname(basePath);
    const name = path.posix.basename(basePath);
    candidates.push(
      `${basePath}.scss`,
      normalizePath(path.posix.join(dir, `_${name}.scss`)),
      `${basePath}/index.scss`,
      `${basePath}/_index.scss`,
      `${basePath}.css`
    );
  }

  return candidates.find(candidate => fileExists(candidate));
};

const extractComponentResources = (
  tsFile: string,
  sourceText: string
): { templateUrls: string[]; styleUrls: string[] } => {
  const templateUrls: string[] = [];
  const styleUrls: string[] = [];

  if (
    !sourceText.includes('templateUrl') &&
    !sourceText.includes('styleUrl') &&
    !sourceText.includes('styleUrls')
  ) {
    return { templateUrls, styleUrls };
  }

  const sf = ts.createSourceFile(tsFile, sourceText, ts.ScriptTarget.Latest, true);
  const dir = path.posix.dirname(tsFile);

  const visit = (node: ts.Node): void => {
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) {
      const propName = node.name.text;
      if (
        propName === 'templateUrl' &&
        (ts.isStringLiteral(node.initializer) ||
          ts.isNoSubstitutionTemplateLiteral(node.initializer))
      ) {
        templateUrls.push(normalizePath(path.posix.join(dir, node.initializer.text)));
      } else if (
        propName === 'styleUrl' &&
        (ts.isStringLiteral(node.initializer) ||
          ts.isNoSubstitutionTemplateLiteral(node.initializer))
      ) {
        styleUrls.push(normalizePath(path.posix.join(dir, node.initializer.text)));
      } else if (propName === 'styleUrls' && ts.isArrayLiteralExpression(node.initializer)) {
        for (const elem of node.initializer.elements) {
          if (ts.isStringLiteral(elem) || ts.isNoSubstitutionTemplateLiteral(elem)) {
            styleUrls.push(normalizePath(path.posix.join(dir, elem.text)));
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  return { templateUrls, styleUrls };
};

const resolvePackageImportToSource = (specifier: string): string | undefined => {
  for (const mapping of PACKAGE_ROOT_MAPPINGS) {
    if (specifier === mapping.prefix) {
      return mapping.rootEntry;
    }
    if (specifier.startsWith(mapping.prefix + '/')) {
      const subpath = specifier.slice(mapping.prefix.length + 1);
      return normalizePath(path.posix.join(mapping.target, subpath, 'index.ts'));
    }
  }
  return undefined;
};

const extractPackageImports = (tsFile: string, sourceText: string): string[] => {
  if (!sourceText.includes('@siemens/')) {
    return [];
  }
  const imports: string[] = [];
  const sf = ts.createSourceFile(tsFile, sourceText, ts.ScriptTarget.Latest, true);

  const record = (specifier: string): void => {
    const resolved = resolvePackageImportToSource(specifier);
    if (resolved) {
      imports.push(resolved);
    }
  };

  const visit = (node: ts.Node): void => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      record(node.moduleSpecifier.text);
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length > 0 &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      record(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  return imports;
};

const buildWorkspaceIndex = (
  rootDir: string,
  fileExists: (relPath: string) => boolean
): WorkspaceIndex => {
  const templateToComponents = new Map<string, Set<string>>();
  const styleToComponents = new Map<string, Set<string>>();
  const scssReverseDeps = new Map<string, Set<string>>();
  const globalStylesheets = new Set<string>();
  const dashboardsDependencyFiles = new Set<string>();
  const exampleToTargets = new Map<string, Set<string>>();
  const staticSpecEntries = new Map<string, StaticSpecTestEntry[]>();

  // 1. Scan component & example TS files for templateUrl/styleUrl/styleUrls.
  const componentRoots = [
    ...NARROWABLE_LIB_PREFIXES.map(p => p.slice(0, -1)),
    'projects/dashboards-ng',
    'src/app/examples'
  ];

  const knownExamples = new Set<string>();
  const scssFilesToScan = new Set<string>();

  for (const dir of componentRoots) {
    for (const file of walkFiles(rootDir, dir)) {
      if (file.includes('/schematics/') || file.endsWith('.spec.ts')) {
        continue;
      }
      if (file.startsWith('src/app/examples/') && file.endsWith('.ts')) {
        knownExamples.add(file.slice('src/app/examples/'.length, -'.ts'.length));
      }
      if (file.endsWith('.ts')) {
        const text = fs.readFileSync(path.join(rootDir, file), 'utf8');
        const { templateUrls, styleUrls } = extractComponentResources(file, text);
        for (const tpl of templateUrls) {
          addToMapSet(templateToComponents, tpl, file);
        }
        for (const sty of styleUrls) {
          addToMapSet(styleToComponents, sty, file);
        }
      } else if (file.endsWith('.scss')) {
        scssFilesToScan.add(file);
      }
    }
  }

  // Also scan global stylesheets so any library SCSS imported globally triggers full suite.
  for (const globalScss of [
    ...walkFiles(rootDir, 'src').filter(f => f.startsWith('src/styles') && f.endsWith('.scss')),
    ...walkFiles(rootDir, 'projects/element-theme').filter(f => f.endsWith('.scss'))
  ]) {
    globalStylesheets.add(globalScss);
    scssFilesToScan.add(globalScss);
  }

  // 2. Scan SCSS @use/@forward/@import dependencies.
  const scssDirectiveRegex = /@(?:use|forward|import)\s+['"]([^'"]+)['"]/g;
  for (const scssFile of scssFilesToScan) {
    const fullPath = path.join(rootDir, scssFile);
    if (!fs.existsSync(fullPath)) {
      continue;
    }
    const text = fs.readFileSync(fullPath, 'utf8');
    // Strip block and line comments so commented-out @use lines are ignored.
    const stripped = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const match of stripped.matchAll(scssDirectiveRegex)) {
      const target = resolveSassImport(scssFile, match[1], fileExists);
      if (target) {
        addToMapSet(scssReverseDeps, target, scssFile);
      }
    }
  }

  // 3. Scan dashboards-demo and dashboards-ng TS files for @siemens/* library imports.
  for (const dir of ['projects/dashboards-demo', 'projects/dashboards-ng']) {
    for (const file of walkFiles(rootDir, dir)) {
      if (!file.endsWith('.ts') || file.endsWith('.spec.ts') || file.includes('/test/')) {
        continue;
      }
      const text = fs.readFileSync(path.join(rootDir, file), 'utf8');
      for (const dep of extractPackageImports(file, text)) {
        if (!dep.startsWith('projects/dashboards-ng/')) {
          dashboardsDependencyFiles.add(dep);
        }
      }
    }
  }

  // 4. Scan Playwright element-examples specs to map example names to targets.
  for (const spec of walkFiles(rootDir, 'playwright/e2e/element-examples')) {
    if (!spec.endsWith('.spec.ts')) {
      continue;
    }
    const text = fs.readFileSync(path.join(rootDir, spec), 'utf8');
    const sf = ts.createSourceFile(spec, text, ts.ScriptTarget.Latest, true);

    if (STATIC_SPEC_FILES.has(spec)) {
      const entries: StaticSpecTestEntry[] = [];
      const visitStatic = (node: ts.Node): void => {
        if (ts.isCallExpression(node) && node.arguments.length >= 2) {
          const callee = node.expression.getText(sf);
          if (/^(test|testMap)(\.(skip|fixme|only))?$/.test(callee)) {
            const arg0 = node.arguments[0];
            if (ts.isStringLiteral(arg0) || ts.isNoSubstitutionTemplateLiteral(arg0)) {
              const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
              const example = arg0.text;
              entries.push({
                example,
                specFile: spec,
                line,
                snapshotPrefix: example.replace(/\//g, '--')
              });
              addToMapSet(exampleToTargets, example, `${spec}:${line}`);
            }
          }
        }
        ts.forEachChild(node, visitStatic);
      };
      visitStatic(sf);
      staticSpecEntries.set(spec, entries);
    } else {
      const visitCustom = (node: ts.Node): void => {
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
          if (knownExamples.has(node.text)) {
            addToMapSet(exampleToTargets, node.text, spec);
          }
        }
        ts.forEachChild(node, visitCustom);
      };
      visitCustom(sf);
    }
  }

  const dashboardsSpecFiles = walkFiles(rootDir, 'playwright/e2e/dashboards-demo').filter(f =>
    f.endsWith('.spec.ts')
  );

  return {
    templateToComponents,
    styleToComponents,
    scssReverseDeps,
    globalStylesheets,
    dashboardsDependencyFiles,
    exampleToTargets,
    staticSpecEntries,
    dashboardsSpecFiles,
    knownExamples
  };
};

const buildReverseGraph = (metafile: EsbuildMetafile): Map<string, Set<string>> => {
  const reverseGraph = new Map<string, Set<string>>();
  for (const [importerRaw, info] of Object.entries(metafile.inputs ?? {})) {
    const importer = normalizePath(importerRaw);
    if (importer.startsWith('live-preview-component-loader:')) {
      continue;
    }
    for (const imp of info.imports ?? []) {
      const imported = normalizePath(imp.path);
      addToMapSet(reverseGraph, imported, importer);
    }
  }
  return reverseGraph;
};

const getAppConfigDirectExampleImports = (metafile: EsbuildMetafile): Set<string> => {
  const result = new Set<string>();
  const appConfig = metafile.inputs?.['src/app/app.config.ts'];
  if (!appConfig) {
    return result;
  }
  for (const imp of appConfig.imports ?? []) {
    const normalized = normalizePath(imp.path);
    if (normalized.startsWith('src/app/examples/')) {
      result.add(normalized);
    }
  }
  return result;
};

const resolveScssToComponents = (
  startScss: string,
  index: WorkspaceIndex
): { components: string[]; hitsGlobalStylesheet: boolean } => {
  const visited = new Set<string>();
  const queue = [startScss];
  const components = new Set<string>();
  let hitsGlobalStylesheet = false;

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) {
      continue;
    }
    visited.add(current);

    if (index.globalStylesheets.has(current)) {
      hitsGlobalStylesheet = true;
    }

    const directComponents = index.styleToComponents.get(current);
    if (directComponents) {
      for (const comp of directComponents) {
        components.add(comp);
      }
    }

    const parents = index.scssReverseDeps.get(current);
    if (parents) {
      for (const parent of parents) {
        if (!visited.has(parent)) {
          queue.push(parent);
        }
      }
    }
  }

  return { components: [...components], hitsGlobalStylesheet };
};

const matchStaticSnapshotToTarget = (
  specFile: string,
  snapshotFileName: string,
  index: WorkspaceIndex
): string | undefined => {
  const entries = index.staticSpecEntries.get(specFile);
  if (!entries || entries.length === 0) {
    return undefined;
  }

  const stem = snapshotFileName
    .replace(/-element-examples-chromium-(?:light|dark)-[^.]+\.png$/, '')
    .replace(/\.yaml$/, '')
    .replace(/\.png$/, '');

  let bestMatch: StaticSpecTestEntry | undefined;
  for (const entry of entries) {
    if (stem === entry.snapshotPrefix || stem.startsWith(`${entry.snapshotPrefix}--`)) {
      if (!bestMatch || entry.snapshotPrefix.length > bestMatch.snapshotPrefix.length) {
        bestMatch = entry;
      }
    }
  }

  return bestMatch ? `${bestMatch.specFile}:${bestMatch.line}` : undefined;
};

/** Compute a valid CI shard matrix based on mode and workload size. */
export const computeShardConfig = (
  mode: E2eRunMode,
  projects: readonly string[],
  targets: readonly string[]
): { shards: number[]; shardTotal: number } => {
  if (mode === 'full') {
    return { shards: [1, 2, 3], shardTotal: 3 };
  }
  if (mode === 'skip') {
    // Keep a valid 1-element matrix so GitHub Actions never rejects an empty matrix
    // even when the e2e job is skipped via its `if:` condition.
    return { shards: [1], shardTotal: 1 };
  }

  const includesDashboards =
    projects.includes(DASHBOARDS_DEMO_PROJECT) || projects.includes(DASHBOARDS_DEMO_ESM_PROJECT);
  const elementTargets = targets.filter(t => t.startsWith('playwright/e2e/element-examples/'));

  const wholeStaticCount = elementTargets.filter(t => STATIC_SPEC_FILES.has(t)).length;
  if (
    wholeStaticCount > 0 ||
    elementTargets.length >= 12 ||
    (includesDashboards && elementTargets.length >= 6)
  ) {
    return { shards: [1, 2, 3], shardTotal: 3 };
  }
  if (includesDashboards || elementTargets.length >= 4) {
    return { shards: [1, 2], shardTotal: 2 };
  }
  return { shards: [1], shardTotal: 1 };
};

/**
 * Resolve the affected Playwright E2E plan for a set of changed files using
 * the esbuild metafile (`stats.json`) and workspace source metadata.
 */
export const resolveAffectedE2e = (options: ResolveAffectedE2eOptions): AffectedE2ePlan => {
  const { rootDir, metafile, existingFiles } = options;
  const changedFiles = [...new Set(options.changedFiles.map(normalizePath).filter(Boolean))].sort();

  const fileExists = (relPath: string): boolean =>
    existingFiles ? existingFiles.has(relPath) : fs.existsSync(path.join(rootDir, relPath));

  if (changedFiles.length === 0) {
    const { shards, shardTotal } = computeShardConfig('skip', [], []);
    return {
      mode: 'skip',
      reason: 'No changed files detected.',
      projects: [],
      targets: [],
      shards,
      shardTotal,
      changedFiles,
      ignoredFiles: [],
      fullSuiteTriggers: [],
      affectedExamples: []
    };
  }

  const index = buildWorkspaceIndex(rootDir, fileExists);
  const reverseGraph = buildReverseGraph(metafile);
  const metafileInputs = new Set(Object.keys(metafile.inputs ?? {}).map(normalizePath));
  const appConfigExampleImports = getAppConfigDirectExampleImports(metafile);

  const ignoredFiles: string[] = [];
  const fullSuiteTriggers: string[] = [];
  const seedTsFiles = new Set<string>();
  const affectedExamples = new Set<string>();
  const elementTargets = new Set<string>();
  const dashboardsTargets = new Set<string>();
  let includeAllDashboards = false;

  const traceTsSeeds = (): void => {
    const visited = new Set<string>();
    const queue = [...seedTsFiles];

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current)) {
        continue;
      }
      visited.add(current);

      if (appConfigExampleImports.has(current)) {
        fullSuiteTriggers.push(`${current} (imported directly by src/app/app.config.ts)`);
      }

      if (index.dashboardsDependencyFiles.has(current)) {
        includeAllDashboards = true;
      }

      if (current.startsWith('src/app/examples/') && current.endsWith('.ts')) {
        affectedExamples.add(current.slice('src/app/examples/'.length, -'.ts'.length));
      }

      if (isShellBoundaryNode(current)) {
        continue;
      }

      const parents = reverseGraph.get(current);
      if (parents) {
        for (const parent of parents) {
          if (!visited.has(parent)) {
            queue.push(parent);
          }
        }
      }
    }
  };

  for (const file of changedFiles) {
    if (isIgnoredPath(file)) {
      ignoredFiles.push(file);
      continue;
    }

    if (isForcedFullSuitePath(file)) {
      fullSuiteTriggers.push(file);
      continue;
    }

    // Dashboards demo changes affect dashboards-demo & dashboards-demo-esm.
    if (file.startsWith('projects/dashboards-demo/')) {
      includeAllDashboards = true;
      continue;
    }

    // Dashboards library changes affect dashboards-demo* and also check element-examples via stats.json.
    if (file.startsWith('projects/dashboards-ng/')) {
      includeAllDashboards = true;
      if (file.endsWith('.ts') && metafileInputs.has(file)) {
        seedTsFiles.add(file);
      } else if (file.endsWith('.html')) {
        for (const comp of index.templateToComponents.get(file) ?? []) {
          if (metafileInputs.has(comp)) {
            seedTsFiles.add(comp);
          }
        }
      } else if (file.endsWith('.scss')) {
        const resolved = resolveScssToComponents(file, index);
        if (resolved.hitsGlobalStylesheet) {
          fullSuiteTriggers.push(`${file} (imported by global stylesheet)`);
        }
        for (const comp of resolved.components) {
          if (metafileInputs.has(comp)) {
            seedTsFiles.add(comp);
          }
        }
      }
      continue;
    }

    // Narrowable component library files (*.ts, *.html, *.scss).
    if (isNarrowableComponentFile(file)) {
      if (file.endsWith('.ts')) {
        if (metafileInputs.has(file)) {
          seedTsFiles.add(file);
        } else if (fileExists(file) && !file.includes('/testing/')) {
          // If a file isn't in element-examples stats.json (e.g. only used by dashboards-demo),
          // check whether its entry point is imported by dashboards-demo/dashboards-ng.
          const entryPrefix = file.split('/').slice(0, 3).join('/') + '/';
          for (const dep of index.dashboardsDependencyFiles) {
            if (dep.startsWith(entryPrefix)) {
              includeAllDashboards = true;
              break;
            }
          }
        }
      } else if (file.endsWith('.html')) {
        const owners = index.templateToComponents.get(file);
        if (owners && owners.size > 0) {
          for (const comp of owners) {
            seedTsFiles.add(comp);
          }
        } else if (fileExists(file)) {
          fullSuiteTriggers.push(`${file} (unresolved component template)`);
        }
      } else if (file.endsWith('.scss')) {
        const resolved = resolveScssToComponents(file, index);
        if (resolved.hitsGlobalStylesheet) {
          fullSuiteTriggers.push(`${file} (imported by global stylesheet)`);
        } else if (resolved.components.length > 0) {
          for (const comp of resolved.components) {
            seedTsFiles.add(comp);
          }
        } else if (fileExists(file)) {
          fullSuiteTriggers.push(`${file} (unresolved stylesheet)`);
        }
      }
      continue;
    }

    // Narrowable example files (*.ts, *.html, *.scss).
    if (isNarrowableExampleFile(file)) {
      if (file.endsWith('.ts')) {
        if (appConfigExampleImports.has(file)) {
          fullSuiteTriggers.push(`${file} (imported directly by src/app/app.config.ts)`);
        } else if (metafileInputs.has(file)) {
          seedTsFiles.add(file);
        } else {
          // Deleted or unbundled example: still record its example name in case a spec references it.
          affectedExamples.add(file.slice('src/app/examples/'.length, -'.ts'.length));
        }
      } else if (file.endsWith('.html')) {
        const owners = index.templateToComponents.get(file);
        if (owners && owners.size > 0) {
          for (const comp of owners) {
            seedTsFiles.add(comp);
          }
        } else if (fileExists(file)) {
          fullSuiteTriggers.push(`${file} (unresolved example template)`);
        }
      } else if (file.endsWith('.scss')) {
        const resolved = resolveScssToComponents(file, index);
        if (resolved.hitsGlobalStylesheet) {
          fullSuiteTriggers.push(`${file} (imported by global stylesheet)`);
        } else if (resolved.components.length > 0) {
          for (const comp of resolved.components) {
            seedTsFiles.add(comp);
          }
        } else if (fileExists(file)) {
          fullSuiteTriggers.push(`${file} (unresolved example stylesheet)`);
        }
      }
      continue;
    }

    // Playwright E2E spec files.
    if (file.startsWith('playwright/e2e/')) {
      if (file.startsWith('playwright/e2e/dashboards-demo/') && file.endsWith('.spec.ts')) {
        if (fileExists(file)) {
          dashboardsTargets.add(file);
        }
      } else if (file.startsWith('playwright/e2e/element-examples/') && file.endsWith('.spec.ts')) {
        if (fileExists(file)) {
          elementTargets.add(file);
        }
      } else {
        fullSuiteTriggers.push(file);
      }
      continue;
    }

    // Playwright snapshot files.
    if (file.startsWith('playwright/snapshots/')) {
      const snapMatch = /^playwright\/snapshots\/(.+\.spec\.ts)-snapshots\/(.+)$/.exec(file);
      if (snapMatch) {
        const [, specRel, snapName] = snapMatch;
        const dashboardsSpec = `playwright/e2e/dashboards-demo/${specRel}`;
        const elementSpec = `playwright/e2e/element-examples/${specRel}`;
        if (fileExists(dashboardsSpec)) {
          dashboardsTargets.add(dashboardsSpec);
        } else if (fileExists(elementSpec)) {
          if (STATIC_SPEC_FILES.has(elementSpec)) {
            const matchedLineTarget = matchStaticSnapshotToTarget(elementSpec, snapName, index);
            elementTargets.add(matchedLineTarget ?? elementSpec);
          } else {
            elementTargets.add(elementSpec);
          }
        } else if (fileExists(file)) {
          fullSuiteTriggers.push(`${file} (snapshot has no matching spec)`);
        }
      } else if (fileExists(file)) {
        fullSuiteTriggers.push(file);
      }
      continue;
    }

    // Default safety fallback: any other path triggers full suite.
    fullSuiteTriggers.push(file);
  }

  traceTsSeeds();

  if (fullSuiteTriggers.length > 0) {
    const uniqueTriggers = [...new Set(fullSuiteTriggers)].sort();
    const { shards, shardTotal } = computeShardConfig('full', [], []);
    return {
      mode: 'full',
      reason: `Full E2E suite triggered by ${uniqueTriggers.length} global/unrecognized change(s): ${uniqueTriggers.slice(0, 5).join(', ')}${uniqueTriggers.length > 5 ? ', ...' : ''}`,
      projects: [],
      targets: [],
      shards,
      shardTotal,
      changedFiles,
      ignoredFiles: ignoredFiles.sort(),
      fullSuiteTriggers: uniqueTriggers,
      affectedExamples: [...affectedExamples].sort()
    };
  }

  for (const example of affectedExamples) {
    const targets = index.exampleToTargets.get(example);
    if (targets) {
      for (const target of targets) {
        elementTargets.add(target);
      }
    }
  }

  if (includeAllDashboards) {
    for (const spec of index.dashboardsSpecFiles) {
      dashboardsTargets.add(spec);
    }
  }

  // Deduplicate line-level targets when the whole owning file is already selected.
  const wholeFiles = new Set<string>();
  for (const target of elementTargets) {
    if (!/:\d+$/.test(target)) {
      wholeFiles.add(target);
    }
  }
  const deduplicatedElementTargets = [...elementTargets]
    .filter(target => {
      const colonIdx = target.lastIndexOf(':');
      if (colonIdx !== -1 && /^\d+$/.test(target.slice(colonIdx + 1))) {
        return !wholeFiles.has(target.slice(0, colonIdx));
      }
      return true;
    })
    .sort();

  const sortedDashboardsTargets = [...dashboardsTargets].sort();
  const projects: string[] = [];
  if (deduplicatedElementTargets.length > 0) {
    projects.push(ELEMENT_EXAMPLES_PROJECT);
  }
  if (sortedDashboardsTargets.length > 0) {
    projects.push(DASHBOARDS_DEMO_PROJECT, DASHBOARDS_DEMO_ESM_PROJECT);
  }

  const allTargets = [...deduplicatedElementTargets, ...sortedDashboardsTargets];

  if (allTargets.length === 0) {
    const { shards, shardTotal } = computeShardConfig('skip', [], []);
    return {
      mode: 'skip',
      reason: 'No Playwright E2E tests are affected by the changed files.',
      projects: [],
      targets: [],
      shards,
      shardTotal,
      changedFiles,
      ignoredFiles: ignoredFiles.sort(),
      fullSuiteTriggers: [],
      affectedExamples: [...affectedExamples].sort()
    };
  }

  const { shards, shardTotal } = computeShardConfig('affected', projects, allTargets);
  return {
    mode: 'affected',
    reason: `Selected ${allTargets.length} affected target(s) across ${projects.join(', ')} (${shardTotal} shard(s)).`,
    projects,
    targets: allTargets,
    shards,
    shardTotal,
    changedFiles,
    ignoredFiles: ignoredFiles.sort(),
    fullSuiteTriggers: [],
    affectedExamples: [...affectedExamples].sort()
  };
};
