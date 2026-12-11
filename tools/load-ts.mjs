// Loads a TypeScript module of this repo under Node, through the pinned Vite: no build step, no new
// package. For the helper commands that run the rules headless (the riders of bots/, the replay).
//
//   import { openTs } from '../tools/load-ts.mjs';
//   const ts = await openTs();
//   try { const sim = await ts.load('src/sim/index.ts'); ... } finally { await ts.close(); }
//
// MEASURED Dec 2, 2026 (Node 20.20.2, vite 8.4.1): src/sim/contract/index.ts loads in about half a second.
// The repo's own vite.config.ts is not read, so a module that imports `virtual:showcase-config` cannot be
// loaded this way: read config/showcase.json with tools/lib.mjs or node:fs instead.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { keepingNodeEnv } from './lib/build-env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Opens the loader. Call `close()` when done, or the command does not end. */
export async function openTs() {
  // Vite's createServer writes NODE_ENV=development into this process and leaves it: the word is put back as
  // it was found, so that nothing this tool starts afterwards (a build of a stale dist/) inherits it
  // (tools/lib/build-env.mjs).
  const server = await keepingNodeEnv(() => createServer({
    configFile: false,
    root: ROOT,
    logLevel: 'error',
    appType: 'custom',
    // `ws: false` beside `hmr: false` (row O3107, the sheets builder's find of Dec 11, 2026, 5:51 AM MT): in the
    // pinned Vite a server in middleware mode has no http server of its own, and with `hmr: false` alone it
    // still opens its WebSocket server on a port of its own; a second loader open at the same time, in this
    // command or in another, then writes "WebSocket server error: Port ... is already in use" on stderr.
    // Vite gives the empty one only for `server.ws === false`. The loader serves no page and needs none.
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  }));
  return {
    /** Loads a module by its path from the repo's root, for example 'src/sim/index.ts'. */
    load(file) {
      const rel = path.relative(ROOT, path.resolve(ROOT, file)).split(path.sep).join('/');
      if (rel.startsWith('..')) throw new Error(`load-ts: ${file} is outside the repo`);
      return server.ssrLoadModule(`/${rel}`);
    },
    close: () => server.close(),
  };
}
