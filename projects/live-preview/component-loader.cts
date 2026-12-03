/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
const glob = require('glob') as typeof import('glob');
const path = require('node:path') as typeof import('node:path');

const resolverExt = __filename.endsWith('.cts') ? 'mts' : 'mjs';
const { collectSupportingFiles } = require(
  `./supporting-files-resolver.${resolverExt}`
) as typeof import('./supporting-files-resolver.mts');

interface LoaderOptions {
  root?: string;
  examples?: string;
  webcomponents?: boolean;
}

interface WebpackLoaderContext {
  getOptions(): LoaderOptions;
  addDependency(file: string): void;
}

// note: this can't be an arrow function!
exports.default = function (this: WebpackLoaderContext): string {
  const args = this.getOptions();

  let root = args.root;
  const examples = args.examples;
  const webcomponents = args.webcomponents;
  if (!root || !examples) {
    throw new Error('config error: need to pass "root" (path) and "examples" (glob)');
  }

  if (!root.endsWith('/')) {
    root += '/';
  }

  const baseDir = root + examples;
  this.addDependency(path.resolve(baseDir));

  if (webcomponents) {
    this.addDependency(path.resolve(baseDir.replace('*.ts', '*.tsx')));
  }
  const files = glob.sync(baseDir, { posix: true });
  if (webcomponents) {
    files.push(...glob.sync(baseDir.replace('*.ts', '*.tsx')));
    files.push(...glob.sync(baseDir.replace('*.ts', '*.vue')));
    files.push(...glob.sync(baseDir.replace('*.ts', '*-js.html')));
  }

  const tsRegex = new RegExp(`${root}(.+)\\.(ts|vue|tsx|jsx|html)`);
  const reactVueRegex = new RegExp(`${root}(.+)-(react|vue|js)\\.(vue|tsx|jsx|html)`);
  const list: string[] = [];
  const tsFiles: string[] = [];
  const webcomponentsList: string[] = [];
  let code = 'export default { load: function (path) {';
  for (const file of files) {
    const match = tsRegex.exec(file);
    if (match) {
      if (!reactVueRegex.exec(file)) {
        this.addDependency(path.resolve(file));
        this.addDependency(path.resolve(path.dirname(file)));
        code += `if (path == '${match[1]}') return import('${file}');`;
        list.push(match[1]);
        if (file.endsWith('.ts')) {
          tsFiles.push(path.resolve(file));
        }
      } else {
        webcomponentsList.push(match[1]);
      }
    }
  }

  const supportingFiles = collectSupportingFiles({ root, entryFiles: tsFiles });

  code += `}, list: ${JSON.stringify(list)}, supportingFiles: ${JSON.stringify(supportingFiles)}, webcomponentsList: ${JSON.stringify(webcomponentsList)}}`;

  return code;
};
