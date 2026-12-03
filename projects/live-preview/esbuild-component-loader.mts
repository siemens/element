/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { globIterate } from 'glob';
import path from 'node:path';

import { collectSupportingFiles } from './supporting-files-resolver.mts';

interface LoaderPluginData {
  root: string;
  webcomponents: boolean;
  examples: string;
  rel: boolean;
}

interface EsbuildOnResolveArgs {
  path: string;
}

interface EsbuildOnResolveResult {
  namespace: string;
  path: string;
  pluginData: LoaderPluginData;
}

interface EsbuildOnLoadArgs {
  pluginData: LoaderPluginData;
}

interface EsbuildOnLoadResult {
  watchDirs: string[];
  watchFiles: string[];
  contents: string;
  resolveDir: string;
  loader: 'js';
}

interface EsbuildPluginBuild {
  onResolve(
    options: { filter: RegExp },
    callback: (args: EsbuildOnResolveArgs) => EsbuildOnResolveResult
  ): void;
  onLoad(
    options: { filter: RegExp; namespace: string },
    callback: (args: EsbuildOnLoadArgs) => Promise<EsbuildOnLoadResult>
  ): void;
}

interface EsbuildPlugin {
  name: string;
  setup(build: EsbuildPluginBuild): void;
}

const livePreviewComponentLoader: EsbuildPlugin = {
  name: 'live-preview-component-loader',
  setup: build => {
    build.onResolve({ filter: /(@siemens|@simpl)\/live-preview\/component-loader.*/ }, args => {
      const [data] = args.path.split('!');
      const url = new URL('fake:' + data);
      const root = url.searchParams.get('root');
      const examples = url.searchParams.get('examples');
      const webcomponents = url.searchParams.get('webcomponents');
      const rel = url.searchParams.get('rel');

      if (!root || !examples) {
        throw new Error('config error: need to pass "root" (path) and "examples" (glob)');
      }

      return {
        namespace: 'live-preview-component-loader',
        path: args.path,
        pluginData: { root, webcomponents: webcomponents === 'true', examples, rel: rel === 'true' }
      };
    });

    build.onLoad(
      {
        filter: /(@siemens|@simpl)\/live-preview\/component-loader.*/,
        namespace: 'live-preview-component-loader'
      },
      async ({ pluginData: { root, webcomponents, examples, rel } }) => {
        const watchDirs = [root];

        let code = 'export default { load: function (path) { switch (path) {';
        const files: string[] = [];
        const tsFiles: string[] = [];
        const webcomponentsFiles: string[] = [];
        const globPattern = path.posix.join(root, examples.replace(/\.ts$/, '.{ts,tsx,vue,js}'));
        const rootNormalized = path.normalize(root);
        // posix: true needed for windows
        for await (const file of globIterate(globPattern, { posix: true })) {
          if (file.endsWith('.ts')) {
            const fileName = file
              .replace(new RegExp('^' + rootNormalized + '/'), '')
              .replace(/\.ts$/, '');
            const importFileName = rel ? `./${fileName}` : file.replace(/\.ts$/, '');
            code += `case '${fileName}': return import('${importFileName}');`;
            files.push(fileName);
            tsFiles.push(path.resolve(file));
          } else {
            webcomponentsFiles.push(file.replace(root + '/', '').replace(/\.(tsx|vue|js)$/, ''));
          }
        }
        files.sort();
        webcomponentsFiles.sort();

        const supportingFiles = collectSupportingFiles({ root, entryFiles: tsFiles });

        code += `default: return undefined; } }, list: ${JSON.stringify(files)}, supportingFiles: ${JSON.stringify(supportingFiles)}`;
        if (webcomponents) {
          code += `, webcomponentsList: ${JSON.stringify(webcomponentsFiles)}`;
        }

        code += '};';

        return { watchDirs, watchFiles: tsFiles, contents: code, resolveDir: root, loader: 'js' };
      }
    );
  }
};

export default livePreviewComponentLoader;
