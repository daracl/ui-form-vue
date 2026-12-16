// ESLint 설정: 공통 규칙은 @daracl/lint-config 에서 관리한다.
// 코드 포맷도 ESLint(@stylistic) 가 맡는다(Prettier 미사용). 값은 기존 코드에 맞췄다.
import daracl from '@daracl/lint-config/eslint';
import globals from '@daracl/lint-config/globals';

export default daracl(
  {
    html: false,
    // unplugin-auto-import 를 쓰지 않으므로 .vue 에서도 no-undef 를 검사한다
    autoImport: false,
    ignores: ['example/dist/**'],
    browser: ['src/**', 'example/src/**', 'test/**'],
    node: ['*.{js,mjs,cjs,ts,mts,cts}', 'scripts/**', 'example/vite.config.ts'],
    format: {
      quotes: 'single',
      commaDangle: 'always-multiline',
      arrowParens: true,
      quoteProps: 'as-needed',
    },
  },
  // template 의 속성값은 큰따옴표로 쓴다(script 는 작은따옴표)
  {
    files: ['**/*.vue'],
    rules: { 'vue/html-quotes': ['error', 'double'] },
  },
  // Vue 공식 shim 의 DefineComponent<{}, {}, any>
  {
    files: ['src/shims-vue.d.ts'],
    rules: { '@typescript-eslint/no-empty-object-type': 'off' },
  },
  // Vitest 전역(describe, it, expect ...): vite.config.ts 의 test.globals
  {
    files: ['test/**/*.ts'],
    languageOptions: { globals: globals.vitest },
  },
);
