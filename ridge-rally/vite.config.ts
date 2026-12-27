import { defineConfig } from 'vite';
// relative base so the build runs from any sub-folder of a static host
export default defineConfig({ base: './', build: { outDir: 'play', emptyOutDir: true, assetsDir: 'code', chunkSizeWarningLimit: 2000, rollupOptions: { input: 'ridge-rally.html' } }, server: { port: 5199, host: '127.0.0.1' } });
