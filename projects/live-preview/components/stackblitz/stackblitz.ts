/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import sdk from '@stackblitz/sdk';

import { AssetProject, Project, ProjectTemplates } from './stackblitz.model';

export interface OpenStackblitzOptions {
  /** Framework to use for the Stackblitz project. */
  framework: string;
  /** Project templates configuration. */
  templates: ProjectTemplates;
  /** Example name to load. */
  example: string;
  /** Base URL for fetching example files. */
  baseUrl: string;
  /** Base URL for resolving relative template asset URLs. */
  assetBaseUrl?: string;
}

export const isProject = (item: AssetProject | Project): item is Project => {
  return !Array.isArray((item as Project).files);
};

export const isAssetProject = (item: AssetProject | Project): item is AssetProject => {
  return 'assetUrl' in item;
};

const folder = (path: string): string => path.substring(0, path.lastIndexOf('/') + 1);

const absolute = (base: string, relative: string): string => {
  if (relative.startsWith('./')) {
    return `${base}${relative.substring(2)}`;
  }
  while (relative.startsWith('../')) {
    base = base.split('/').slice(0, -2).join('/') + '/';
    relative = relative.substring(3);
  }
  return `${base}${relative}`;
};

const fileName = (path: string): string => path.substring(path.lastIndexOf('/') + 1);

/** Get the base folder for the example files */
const getBaseFolder = (files: Record<string, string>): string => {
  for (const path of Object.keys(files)) {
    const file = path.split('/').at(-1);
    if (file?.includes('example')) {
      return folder(path);
    }
  }
  return '';
};

const updateExampleImport = (files: Record<string, string>, example: string): string => {
  const templateExamplePath = Object.keys(files).find(path =>
    path.split('/').at(-1)?.includes('example')
  )!;

  delete files[templateExamplePath];
  const file = fileName(templateExamplePath);
  const toReplace = file.substring(0, file.length - 3);
  for (const path of Object.keys(files)) {
    files[path] = files[path].replace(toReplace, example);
  }
  return '';
};

const getRelativeImports = (ts: string): string[] => {
  const imports: string[] = [];
  // Regex to match relative import statements
  const relativeImportRegex = /^import\s+[^'"]*\s+from\s+['"](\.\/|\.\.\/)[^'"]+['"];?/gm;
  let match: RegExpExecArray | null;
  while ((match = relativeImportRegex.exec(ts)) !== null) {
    const importPath = match[0].match(/from\s+['"]([^'"]+)['"]/);
    if (importPath?.[1]) {
      imports.push(importPath[1]);
    }
  }
  return imports;
};

const getStyleUrls = (ts: string): string[] => {
  const styleUrls = [];

  const singleMatch = ts.match(/styleUrl:\s*['"]([^'"]+)['"]/);
  if (singleMatch?.[1]) {
    styleUrls.push(singleMatch[1]);
  }

  const pluralMatch = ts.match(/styleUrls:\s*\[([^\]]+)\]/);
  if (pluralMatch?.[1]) {
    const urls = pluralMatch[1].matchAll(/['"]([^'"]+)['"]/g);
    for (const url of urls) {
      if (url[1] && !styleUrls.includes(url[1])) {
        styleUrls.push(url[1]);
      }
    }
  }

  return styleUrls;
};

const resolveAssetUrl = (assetUrl: string, file: string, assetBaseUrl?: string): string => {
  const normalizedAssetUrl = assetUrl.endsWith('/') ? assetUrl : `${assetUrl}/`;
  const normalizedFile = file.replace(/^\/+/, '');
  if (assetBaseUrl) {
    return new URL(normalizedFile, new URL(normalizedAssetUrl, assetBaseUrl)).href;
  }
  return `${normalizedAssetUrl}${normalizedFile}`;
};

const addRelativeImports = async (
  files: Record<string, string>,
  baseUrl: string,
  baseFolder: string,
  path: string
): Promise<void> => {
  const ts = files[path];
  for (const item of getRelativeImports(ts)) {
    const response = await fetch(`${baseUrl}${item}.ts`);
    if (response.ok) {
      files[absolute(baseFolder, `${item}.ts`)] = await response.text();
    }
  }
};

export const openStackblitz = async (options: OpenStackblitzOptions): Promise<void> => {
  const { framework, templates, example, baseUrl, assetBaseUrl } = options;
  const template = templates.find(item => item.name === framework);
  if (!template) {
    return;
  }

  // Get template project files
  let files: Record<string, string> = {};
  if (isAssetProject(template)) {
    for (const file of template.files) {
      if (template.extraFiles && file in template.extraFiles) {
        continue;
      }
      const url = resolveAssetUrl(template.assetUrl, file, assetBaseUrl);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch StackBlitz template file "${url}" (${response.status})`);
      }
      files[file] = await response.text();
    }
    if (template.extraFiles) {
      Object.assign(files, template.extraFiles);
    }
  } else if (isProject(template)) {
    files = { ...template.files };
  }

  const baseFolder = getBaseFolder(files);
  const exampleFolder = folder(example);
  updateExampleImport(files, example);

  // Add example HTML file
  const htmlResponse = await fetch(`${baseUrl}${example}.html`);
  if (htmlResponse.ok) {
    files[`${baseFolder}${example}.html`] = await htmlResponse.text();
  }

  // Add example TS file
  const tsUrl = `${baseUrl}${example}.ts`;
  const tsResponse = await fetch(tsUrl);
  if (!tsResponse.ok) {
    throw new Error(`Failed to fetch StackBlitz example file "${tsUrl}" (${tsResponse.status})`);
  }
  const ts = await tsResponse.text();
  const tsPath = `${baseFolder}${example}.ts`;
  files[tsPath] = ts;

  // Add example style files
  for (const styleUrl of getStyleUrls(ts)) {
    const response = await fetch(absolute(`${baseUrl}${exampleFolder}`, styleUrl));
    if (response.ok) {
      const stylePath = absolute(`${baseFolder}${exampleFolder}`, styleUrl);
      files[stylePath] = await response.text();
    }
  }

  // Get relative imports files
  await addRelativeImports(
    files,
    `${baseUrl}${exampleFolder}`,
    `${baseFolder}${exampleFolder}`,
    tsPath
  );

  sdk.openProject(
    {
      title: `Element ${framework} ${example} example`,
      template: 'node',
      description: 'Blank starter project for building ES6 apps.',
      files: { ...files }
    },
    {
      openFile: tsPath
    }
  );
};
