// @ts-check
import js from '@eslint/js';
import eslintReact from '@eslint-react/eslint-plugin';
import astro from 'eslint-plugin-astro';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist/', '.astro/', 'node_modules/', 'public/']),

  js.configs.recommended,
  tseslint.configs.recommended,

  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },

  // Astro components, including accessibility rules for their markup
  astro.configs['flat/recommended'],
  astro.configs['flat/jsx-a11y-recommended'],

  // Allow role="list" on unstyled lists: Safari drops list semantics when list-style is none
  {
    rules: {
      'astro/jsx-a11y/no-redundant-roles': ['error', { ul: ['list'], ol: ['list'] }],
    },
  },

  // React components
  {
    files: ['**/*.{jsx,tsx}'],
    extends: [
      eslintReact.configs['recommended-typescript'],
      reactHooks.configs.flat['recommended-latest'],
      // Both plugins report rules-of-hooks; this turns off react-hooks' copy so each problem is reported once
      eslintReact.configs['disable-conflict-eslint-plugin-react-hooks'],
      jsxA11y.configs.recommended,
    ],
    rules: {
      'jsx-a11y-x/no-redundant-roles': ['error', { ul: ['list'], ol: ['list'] }],
    },
  },
]);
