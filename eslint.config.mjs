// @ts-check
import eslint from '@eslint/js';
import { vueTsConfigs, withVueTs } from '@vue/eslint-config-typescript';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';

export default withVueTs(
  { rootDir: import.meta.dirname },
  {
    ignores: [
      '**/dist/**',
      'apps/be/ecosystem.config.cjs',
      'apps/be/generated/**',
      'apps/fe/src/api/schema.d.ts',
      '**/{auto-imports,components,typed-router}.d.ts',
    ],
  },
  // 前后端共用 JavaScript 和 TypeScript 类型检查规则
  eslint.configs.recommended,
  vueTsConfigs.recommendedTypeChecked,
  {
    files: ['apps/be/**/*.ts'],
    languageOptions: { globals: globals.node, sourceType: 'commonjs' },
  },
  {
    files: ['**/*.vue'],
    extends: [pluginVue.configs['flat/essential']],
    rules: { 'vue/multi-word-component-names': 'off' },
  },
);
