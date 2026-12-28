// @ts-check
import eslint from '@eslint/js';
import { vueTsConfigs, withVueTs } from '@vue/eslint-config-typescript';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';

export default withVueTs(
  // 从子包运行 ESLint 时，也从仓库根目录查找 Vue 文件
  { rootDir: import.meta.dirname },
  {
    // 跳过构建产物、PM2 配置和自动生成的文件
    ignores: [
      '**/dist/**',
      'apps/be/ecosystem.config.cjs',
      'apps/be/generated/**',
      'apps/fe/src/api/schema.d.ts',
      '**/{auto-imports,components,typed-router}.d.ts',
    ],
  },
  // 前后端共用 JavaScript 和 TypeScript 类型检查规则
  eslint.configs.recommended, // 检查常见的 JavaScript 错误
  vueTsConfigs.recommendedTypeChecked, // 结合 TypeScript 类型信息检查代码
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off', // 允许显式使用 any
      '@typescript-eslint/no-floating-promises': 'off', // 允许直接调用异步方法，不等待结果
      '@typescript-eslint/no-misused-promises': 'off', // 允许在要求返回 void 的地方使用异步函数
      '@typescript-eslint/no-unused-expressions': 'off', // 允许单独使用三元和短路表达式
      '@typescript-eslint/only-throw-error': 'off', // 允许直接 throw 原始错误
      '@typescript-eslint/prefer-promise-reject-errors': 'off', // 允许 reject 传入任意值
    },
  },
  {
    files: ['apps/be/**/*.ts'],
    // 识别 Node.js 全局变量，按 CommonJS 模块解析
    languageOptions: { globals: globals.node, sourceType: 'commonjs' },
  },
  {
    files: ['**/*.vue'],
    extends: [pluginVue.configs['flat/essential']], // 检查 Vue 模板和组件的常见错误

    rules: {
      'vue/multi-word-component-names': 'off', // 允许组件名只有一个单词，如 Map、Index
      'vue/no-unused-vars': 'off', // 允许模板中的循环变量和插槽参数未使用
    },
  },
);
