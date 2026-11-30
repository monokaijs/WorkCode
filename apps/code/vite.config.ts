import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  build: {
    sourcemap: true,
    rolldownOptions: { output: { sourcemapIgnoreList: /node_modules[\\/](?!workos-sdk[\\/])/ } },
    target: 'es2022', outDir: '../../dist/code', emptyOutDir: true },
});
