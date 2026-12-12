// tests/world/floors/dev/wear-parts.mjs: WHERE THE LAY LAYS THE WORN EARTH IN A STILL'S VIEW, for a proof's reading of a still
// (assets-src/floor-la1/proof_earth.py): the floor's own lay (src/world/floors/layout.ts, floor) asked for the box of
// each still's view named in a FACTS.json of tests/world/floors/dev/courtyard-still.mjs, at the data's word of the
// graphics' quality; of its pictures those of the wear's frames, in the order laid. It reads; it draws and writes nothing
// but the one file named.
//
//   node tests/world/floors/dev/wear-parts.mjs <a folder of stills under out/> [<a folder> ...]
//
// Its Vite takes no socket of hot reloads (`ws: false`): the tool uses none, and with one it wrote "Port ... is already
// in use" on stderr beside another such Vite (tests/world/floors/wear-parts-twice.test.ts; the cause of row O3107).
//
// It writes <folder>/WEAR.json: for each window of the folder's FACTS, the view and the parts (frame, x, y, sx, sy, rot, alpha).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { at, ROOT } from '../../../../tools/lib.mjs';

const folders = process.argv.slice(2);
if (folders.length === 0 || folders.some((f) => !f.startsWith('out/') || !existsSync(at(`${f}/FACTS.json`)))) { console.error('wear parts: name folders under out/ that hold a FACTS.json'); process.exit(1); }
const server = await createServer({ configFile: false, root: ROOT, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { floor } = await server.ssrLoadModule('/src/world/floors/layout.ts');
  const { settingWord } = await server.ssrLoadModule('/src/data/settings.ts');
  const quality = settingWord('graphics_quality');
  for (const folder of folders) {
    const facts = JSON.parse(readFileSync(at(`${folder}/FACTS.json`), 'utf8'));
    const windows = {};
    for (const s of facts.stills) {
      if (windows[s.window] !== undefined) continue;
      const v = s.view;
      const parts = floor(v.x, v.y, v.w, v.h, quality).filter((p) => /(^|\/)wear_[a-z]$/.test(p.frame)).map((p) => ({ frame: p.frame, x: p.x, y: p.y, sx: p.sx, sy: p.sy, rot: p.rot, alpha: p.alpha }));
      windows[s.window] = { view: v, parts };
      console.log(`wear parts: ${folder}: ${s.window}: ${parts.length} pictures of the wear in the box of the view`);
    }
    writeFileSync(at(`${folder}/WEAR.json`), JSON.stringify({ made: `node tests/world/floors/dev/wear-parts.mjs ${folder}`, quality, windows }, null, 1));
  }
} finally { await server.close(); }
