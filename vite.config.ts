/// <reference types="vitest/config" />
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { bootList, ridePictureBytes, scripts } from './pipeline/art/boot-list.mjs';
import { layoutPacking } from './pipeline/art/layout-packing.mjs';
import { runtimeView } from './src/core/config.mjs';
import { loadConfig, printResult } from './tools/config-env.mjs';
import { at } from './tools/lib.mjs';
import { playerPlans } from './tools/local-play/player-plans.mjs';
import './tools/node20.mjs';

const VIRTUAL = 'virtual:showcase-config';

// Only inline the dedicated, small weapon sheets. A future combined atlas
// should go through the ordinary loader, not inflate the game script.
function openingShots() {
  const { sheets } = JSON.parse(readFileSync(at('public/assets/common/pack.json'), 'utf8')) as {
    sheets: { group?: string; file: string }[];
  };
  const shots = [];
  for (const [frame, limit] of [
    ['fx-longbow/arrow', 4096],
    ['fx-hatchet/flight', 5120],
    ['fx-glaive/flight', 6144],
    // The ball, its afterimages and the grip links share one dedicated sheet.
    ['fx-flail/ball', 11 * 1024],
    // A base trap must not show the Maw's evolved jaws on its first snap.
    ['fx-snare/open', 14 * 1024],
  ] as const) {
    const sheet = sheets.find(s => s.group === frame.split('/')[0]);
    if (!sheet) continue;
    // Offline ZIPs can stream images from Git outside a sparse checkout.
    const file = at('public/assets/common/' + sheet.file);
    if (!existsSync(file)) continue;
    const bytes = readFileSync(file);
    if (bytes.length > limit) continue;
    shots.push({ frame, sha256: createHash('sha256').update(bytes).digest('hex'), data: bytes.toString('base64') });
  }
  return shots;
}

// The config is validated when Vite starts (build, dev server and tests alike), and the page gets
// only the part of it that it needs. A fault stops the start with every fault listed.
function showcaseConfig(): Plugin {
  const { cfg, result } = loadConfig({ memory: 'test-run' });
  const sha = (rel: string) => createHash('sha256').update(readFileSync(at(rel))).digest('hex');
  const lock = JSON.parse(readFileSync(at('package-lock.json'), 'utf8')) as { packages: Record<string, { version?: string }> };
  const version = (name: string) => lock.packages[`node_modules/${name}`]?.version ?? null;
  const view = {
    ...runtimeView(cfg),
    ridePictureBytes: ridePictureBytes(at('public')),
    hashes: {
      config: sha('config/showcase.json'),
      planValues: sha('src/scenes/test/plan-values.json'),
      lock: sha('package-lock.json'),
    },
    versions: { 'pixi.js': version('pixi.js'), vite: version('vite'), typescript: version('typescript') },
  };
  let said = false;
  return {
    name: 'showcase-config',
    buildStart() {
      if (said || process.env.VITEST) return;
      said = true;
      printResult(result, (line: string) => console.log(line));
    },
    resolveId(id) {
      return id === VIRTUAL ? `\0${VIRTUAL}` : null;
    },
    load(id) {
      return id === `\0${VIRTUAL}` ? `export default ${JSON.stringify(view)};` : null;
    },
    // PixiJS carries its own site's address in a greeting it can print to the console. Nothing loads
    // it, but the built site names no outside address at all, so the words are cut at build time.
    transform(code, id) {
      if (!/pixi\.js[\\/]lib[\\/]utils[\\/]sayHello\.m?js/.test(id)) return null;
      return { code: code.replaceAll(' http://www.pixijs.com/', ''), map: null };
    },
    transformIndexHtml(html) {
      return html.replace('<title></title>', `<title>${view.pageTitle}</title>`);
    },
  };
}

export default defineConfig({
  // Relative paths: the built site plays from any folder (game-plan/STORES.md, section 4, the first line).
  base: './',
  define: { __OPENING_SHOTS__: JSON.stringify(openingShots()) },
  plugins: [showcaseConfig(), bootList(), layoutPacking(), {
    // The local launcher already registers this check. Keep the full
    // registry in dev and tests; only ship tables the web graph reads.
    ...playerPlans(),
    apply: (config, env) => env.command === 'build' && config.define?.['import.meta.env.LOCAL_PLAY'] !== 'true',
  }],
  resolve: { preserveSymlinks: true },
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    modulePreload: { polyfill: false },
    chunkSizeWarningLimit: 2000,
    rollupOptions: { output: scripts() },
  },
  server: { host: '127.0.0.1' },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
