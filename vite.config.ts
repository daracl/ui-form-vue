import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./node_modules/@daracl/form/dist', import.meta.url)),
      '@t': fileURLToPath(new URL('./node_modules/@daracl/form/dist/types', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      name: 'DaraclFormVue',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'form-vue.js' : 'form-vue.cjs'),
    },
    rollupOptions: {
      external: ['vue', '@daracl/form'],
      output: {
        globals: {
          vue: 'Vue',
          '@daracl/form': 'Daracl',
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.ts'],
  },
});
