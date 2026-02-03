// eslint.config.mjs

import { FlatCompat } from '@eslint/eslintrc';
import eslint from '@eslint/js';
import globals from 'globals';

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
});

export default [
  eslint.configs.recommended,

  // ✅ Next.js rules (REQUIRED)
  ...compat.extends('next/core-web-vitals', 'next/typescript'),

  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      sourceType: 'module',
    },
  },

  {
    rules: {
      // sane defaults for frontend
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_' },
      ],
    },
  },
];
