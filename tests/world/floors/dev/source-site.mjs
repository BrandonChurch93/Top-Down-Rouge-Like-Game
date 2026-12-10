// THE GAME'S OWN PAGE SERVED FROM THE SOURCE, ITS PACKS FROM A FOLDER OF out/ (row O1311 of work/OWED.md, its last
// part: "the game's own page with the cut in it"; the lead, Dec 10, 2026, 1:08 AM MT).
// A still of the game's own page (game-still.mjs) needed a built site (dist/) and the pack of the day under
// public/assets/. On a seat with little room neither is made: this door serves index.html and src/ as they lie in the
// tree (Vite's own server, the repo's vite.config.ts, as the kit's stills tool does: tests/world/kit/stills.mjs,
// serveWhole) and answers the page's asking for a pack from a folder the game's own packer wrote under out/
// (`node pipeline/art/pack.mjs --out <dir>`). It writes nothing into public/ and nothing into dist/.
//   WHAT IT IS NOT: a built site. The scripts are not bundled and the boot mark's list is empty, so nothing here says
//   how the built page loads; the game's code, its interface and its pictures are the tree's own.
//   THE RULE (tests/world/floors/source-site.test.ts): a pack the folder holds is answered from it ALONE (a file it
//   lacks is missing: never mixed with an older pack under public/assets/); a pack it does not hold, and what is no
//   pack, is left to the page's own folder; nothing outside the folder is answered.
// No clock, no random number.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, normalize, sep } from 'node:path';

/** Where the page asks for its packs: `ASSETS` of src/world/sheets/load.ts, from the page's root (the test holds the two together). */
export const PACKS_AT = '/assets/';

const KINDS = { '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' };

/**
 * What answers a request of the page: `{ kind: 'file', file }` a file of the folder; `{ kind: 'missing' }` a file of
 * a pack the folder holds that the folder lacks; `{ kind: 'own' }` the page's own folder (Vite's).
 * @param {string} url the request's address from the page's root, as the page wrote it
 * @param {string} dir the folder of packs (absolute)
 */
export function packAnswer(url, dir) {
  const asked = String(url ?? '').split('?')[0].split('#')[0];
  if (!asked.startsWith(PACKS_AT)) return { kind: 'own' };
  let path;
  try { path = decodeURIComponent(asked.slice(PACKS_AT.length)); } catch { return { kind: 'own' }; }
  const parts = path.split('/');
  const pack = parts[0];
  if (parts.length < 2 || pack === '' || parts.some((p) => p === '..' || p === '.' || p.includes('\\') || p.includes('\0'))) return { kind: 'own' };
  const home = join(dir, pack);
  if (!existsSync(join(home, 'pack.json'))) return { kind: 'own' };
  const file = normalize(join(dir, ...parts));
  if (!file.startsWith(home + sep)) return { kind: 'own' };
  return existsSync(file) && statSync(file).isFile() ? { kind: 'file', file } : { kind: 'missing' };
}

/**
 * The page from the source, on this machine alone. `said` counts what the door answered, pack by pack:
 * `{ fromFolder: { la1: 3 }, missing: [...], own: { ui: 12 } }` (own: what the page asked of a pack the folder does
 * not hold; Vite answered it from public/assets/ or not at all).
 * @param {{ root: string, configFile: string, cacheDir: string, packs: string | null }} o
 */
export async function serveSource({ root, configFile, cacheDir, packs }) {
  const { createServer } = await import('vite');
  const said = { fromFolder: {}, missing: [], own: {} };
  const server = await createServer({
    configFile, root, logLevel: 'error', cacheDir,
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
    plugins: [{
      name: 'floors-source-site',
      enforce: 'pre',
      configureServer(s) {
        s.middlewares.use((req, res, next) => {
          const url = req.url ?? '';
          const asked = url.split('?')[0];
          const pack = asked.startsWith(PACKS_AT) ? asked.slice(PACKS_AT.length).split('/')[0] : null;
          const answer = packs === null ? { kind: 'own' } : packAnswer(url, packs);
          if (answer.kind === 'own') { if (pack) said.own[pack] = (said.own[pack] ?? 0) + 1; next(); return; }
          if (answer.kind === 'missing') { said.missing.push(asked); res.statusCode = 404; res.end('not in the folder of packs'); return; }
          said.fromFolder[pack] = (said.fromFolder[pack] ?? 0) + 1;
          res.setHeader('Content-Type', KINDS[answer.file.slice(answer.file.lastIndexOf('.'))] ?? 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-store');
          res.end(readFileSync(answer.file));
        });
      },
    }],
  });
  await server.listen();
  return { url: `http://127.0.0.1:${server.httpServer.address().port}/`, said, close: () => server.close() };
}
