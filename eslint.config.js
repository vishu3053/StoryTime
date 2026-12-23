const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');
const globals = require('globals');

module.exports = defineConfig([
  globalIgnores(['dist/*', '.expo/*', 'docs/*', 'supabase/functions/*']),
  expoConfig,
  prettierConfig,
  {
    // Teaches the linter that "@/" means the src folder.
    settings: { 'import/resolver': { typescript: { project: './jsconfig.json' } } },
  },
  {
    files: ['src/__tests__/**'],
    languageOptions: { globals: globals.jest },
  },
]);
