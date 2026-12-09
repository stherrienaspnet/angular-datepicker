const path = require('node:path');
const angular = require('angular-eslint');
const tseslint = require('typescript-eslint');

module.exports = tseslint.config(
  {
    files: ['**/*.ts'],
    extends: [...angular.configs.tsRecommended],
    processor: angular.createProcessor(),
    languageOptions: {
      parserOptions: {
        project: ['tsconfig.json'],
        createDefaultProgram: true
      }
    },
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        {
          prefix: 'dp',
          style: 'kebab-case',
          type: 'element'
        }
      ],
      '@angular-eslint/directive-selector': [
        'error',
        {
          prefix: 'dp',
          style: 'camelCase',
          type: 'attribute'
        }
      ],
      '@angular-eslint/no-output-native': 'off',
      '@angular-eslint/no-output-on-prefix': 'off',
      // Keep the approved Eager compatibility strategy instead of adopting this new recommendation.
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
      '@angular-eslint/prefer-standalone': 'warn',
      'no-console': [
        'error',
        {
          allow: ['info', 'error']
        }
      ],
      'no-debugger': 'error',
      quotes: [
        'error',
        'single',
        {
          allowTemplateLiterals: true
        }
      ]
    }
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended],
    rules: {}
  },
  {
    files: ['projects/ng2-date-picker/**/*.ts'],
    languageOptions: {
      parserOptions: {
        project: ['tsconfig.lib.json', 'tsconfig.spec.json'],
        tsconfigRootDir: path.join(__dirname, 'projects/ng2-date-picker'),
        createDefaultProgram: true
      }
    },
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'dp', style: 'camelCase' }
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'dp', style: 'kebab-case' }
      ],
      '@angular-eslint/prefer-inject': 'off'
    }
  },
  {
    files: ['projects/ng2-date-picker/**/*.html'],
    rules: {}
  }
);
