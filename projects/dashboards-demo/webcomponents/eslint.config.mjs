import { templateConfig, tsConfig, indexBarrelConfig } from '../../../eslint.config.js';
import { defineConfig } from 'eslint/config';

export default defineConfig(
  {
    extends: [...tsConfig],
    files: ['**/*.ts', '**/*.cts', '**/*.mts'],
    languageOptions: {
      parserOptions: {
        project: [
          'projects/dashboards-demo/webcomponents/tsconfig.app.json',
          'projects/dashboards-demo/tsconfig.scripts.json'
        ]
      }
    }
  },
  ...templateConfig,
  ...indexBarrelConfig
);
