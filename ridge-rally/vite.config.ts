import { defineConfig, type Plugin } from 'vite'; import { readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
/** Some static hosts refuse or force-download .glb/.bin files. The build ships them as base64 JSON, which every host serves as plain data. */
const textAssets = (): Plugin => ({ name: 'text-assets', apply: 'build', closeBundle() { for (const d of ['models', 'world']) { const p = join('play/assets', d); for (const f of readdirSync(p)) if (/\.(glb|bin)$/.test(f)) { writeFileSync(join(p, f + '.json'), JSON.stringify([readFileSync(join(p, f)).toString('base64')])); unlinkSync(join(p, f)); } } } });
// relative base so the build runs from any sub-folder of a static host
export default defineConfig({ base: './', plugins: [textAssets()], build: { outDir: 'play', emptyOutDir: true, assetsDir: 'code', chunkSizeWarningLimit: 2000, rollupOptions: { input: 'ridge-rally.html' } }, server: { port: 5199, host: '127.0.0.1' } });
