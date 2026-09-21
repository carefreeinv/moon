module.exports = {
  root: true,
  env: {
    node: true,
    browser: true,
    es2021: true,
  },
  extends: [
    'eslint:recommended',
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  rules: {
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'no-console': 'off',  // allowed in build scripts and server
    'no-empty': 'warn',
    'quotes': ['warn', 'single', { avoidEscape: true }],
    'semi': ['warn', 'always'],
    'trailing-comma': 'off',  // defer to prettier
  },
  overrides: [
    {
      files: ['site/src/**/*.{js,jsx}'],
      extends: ['eslint:recommended'],
      env: { browser: true, es2021: true },
      parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
      rules: {
        'no-unused-vars': 'off',  // JSX component detection is imperfect in base eslint
        'no-empty': 'warn',
        'react-hooks/exhaustive-deps': 'off',  // disabled: plugin not installed
      },
    },
    {
      // Vitest injects these as globals (`globals: true` in site/vitest.config.mjs).
      // Without this override `no-undef` fails CI on every test helper that uses
      // `vi`, which is what `npm run lint` did before this entry existed.
      files: ['site/src/**/__tests__/**/*.{js,jsx}'],
      env: { browser: true, es2021: true, node: true },
      globals: {
        vi: 'readonly',
        describe: 'readonly',
        it: 'readonly',
        test: 'readonly',
        expect: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
      },
      parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
      rules: { 'no-unused-vars': 'off' },
    },
  ],
};
