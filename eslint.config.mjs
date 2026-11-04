// eslint.config.mjs
import love from 'eslint-config-love';
import react from 'eslint-plugin-react';

export default [
  {
    ignores: [
      'src/bld/**',
      'dist/**',
      'out/**',
      'types/**',
      'demos/**',
      '**/*.d.ts',
      'gulpfile.js',
      '.eslintrc.js',
      '*.mjs',
      'index.d.ts',
    ],
  },
  {
    ...love,
    files: ['src/**/*.ts'],
    plugins: { ...love.plugins, react },
    rules: {
      ...love.rules,

      // ===== 原有覆盖 =====
      '@typescript-eslint/prefer-nullish-coalescing': 0,
      '@typescript-eslint/restrict-plus-operands': 'warn',
      '@typescript-eslint/restrict-template-expressions': 'warn',
      '@typescript-eslint/strict-boolean-expressions': 0,
      'no-lone-blocks': 0,

      // ===== 依赖 strictNullChecks，本项目未开启 =====
      '@typescript-eslint/no-unnecessary-boolean-literal-compare': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/no-useless-default-assignment': 'off',

      // ===== 纯风格规则 =====
      '@typescript-eslint/prefer-destructuring': 'off',
      'grouped-accessor-pairs': 'off',
      '@typescript-eslint/no-magic-numbers': 'off',
      'no-console': 'off',
      'no-param-reassign': 'off',
      'logical-assignment-operators': 'off',
      'no-plusplus': 'off',
      'require-unicode-regexp': 'off',
      'no-negated-condition': 'off',
      'complexity': 'off',
      'max-lines': 'off',
      '@typescript-eslint/init-declarations': 'off',
      'max-nested-callbacks': 'off',
      'no-case-declarations': 'off',
      '@typescript-eslint/switch-exhaustiveness-check': 'off',
      '@typescript-eslint/prefer-for-of': 'off',
      'prefer-named-capture-group': 'off',
      '@typescript-eslint/prefer-find': 'off',
      '@typescript-eslint/max-params': 'off',
      '@eslint-community/eslint-comments/require-description': 'off',
      '@typescript-eslint/no-duplicate-enum-values': 'off', // 枚举别名是故意的

      // ===== unsafe 系列 =====
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-type-assertion': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-enum-comparison': 'off',

      // ===== Promise / 模块 =====
      'promise/avoid-new': 'off',
      '@typescript-eslint/prefer-promise-reject-errors': 'off',
      '@typescript-eslint/no-require-imports': 'off',

      // ===== 降级为 warning =====
      '@typescript-eslint/no-unnecessary-type-conversion': 'warn',
      '@typescript-eslint/strict-void-return': 'warn',
      '@typescript-eslint/prefer-optional-chain': 'warn',
      'no-useless-assignment': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-redundant-type-constituents': 'warn',
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'warn',

      // ===== 保留为 error，需手动修复 =====
      'eqeqeq': 'error',
      'no-loop-func': 'error',
      '@typescript-eslint/no-base-to-string': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      'class-methods-use-this': 'off',
    },
  },
];