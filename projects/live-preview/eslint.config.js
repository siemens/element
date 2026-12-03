import { tsConfig, templateConfig, strictLinterOptions } from '../../eslint.config.js';
import { defineConfig } from 'eslint/config';

export default defineConfig(
  {
    extends: [...tsConfig],
    files: ['**/*.ts', '**/*.cts', '**/*.mts'],

    languageOptions: {
      parserOptions: {
        project: [
          'projects/live-preview/tsconfig.lib.json',
          'projects/live-preview/tsconfig.scripts.json'
        ]
      }
    },
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'si',
          style: 'kebab-case'
        }
      ],
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'si',
          style: 'camelCase'
        }
      ]
    }
  },
  ...templateConfig,
  ...strictLinterOptions
);
