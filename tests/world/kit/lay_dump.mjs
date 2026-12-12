// WHAT THE PAGE LAYS, ITEM BY ITEM: every item the game's own composer lays (a picture's box, a word's box, a
// well, each with all the composer says of it) on every layout of src/ui/layouts in every window the kit is
// measured in (pipeline/art/ui_kit.base_draws.mjs `windowsOf`: the judged windows, the stores' and the film's),
// with the pack and src/ui/part-edges.json AS THEY STAND IN THE TREE.
//
//   node tests/world/kit/lay_dump.mjs <out.json>                 writes it: page ("window\nlayout") to its items
//   node tests/world/kit/lay_dump.mjs --compare <a.json> <b.json>  counts the pages and items that differ, says
//                                                                 which parts they are; exit 1 when one differs
//
// WHY (KIT 167). A plate shipped with a short run is another file: the helper's table of edges
// (tests/ui/fit/part-edges.py) reads it anew, and where its reading moves the composer may lay a box or a word
// elsewhere. `node pipeline/art/ui_kit.trim.mjs --check` compares the boxes of the kit's pictures against the plan
// made with the pack in hand, so it does not see a box moved by the pack itself; this tool, run on two packs,
// does: write one file with the pack before (`git checkout <sha> -- public/assets/ui src/ui/part-edges.json`,
// then `git checkout HEAD -- public/assets/ui src/ui/part-edges.json`), one with the pack after, and compare.
// MEASURED Dec 11, 2026 with it: kit/plate.boss_name.png short moved its box in 180 places and its name in 231
// (taken out again); the six short plates of KIT 167 move nothing.
// A tool, not a test of npm test: the pack before is in no tree. Reads no clock and no random number.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { LAYOUTS } from '../../../pipeline/art/ui_kit.mjs';
import { windowsOf } from '../../../pipeline/art/ui_kit.base_draws.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const REGISTER = 'public/assets/ui/kit/register.json';
const SHOWN = 12;

async function dump() {
  const server = await createServer({ configFile: join(ROOT, 'vite.config.ts'), root: ROOT, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
  const out = {};
  try {
    const loaded = [];
    for (const m of ['compose', 'kit-register', 'window-rule', 'words', 'beside']) loaded.push(await server.ssrLoadModule(`/src/ui/${m}.ts`));
    const [C, K, W, Wd, B] = loaded;
    await (await server.ssrLoadModule('/src/ui/own-words.ts')).widths();
    const register = K.readRegister(JSON.parse(readFileSync(join(ROOT, REGISTER), 'utf8'))).register;
    const windows = windowsOf(ROOT, W);
    for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory()).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json').sort()) {
        const file = JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8'));
        const layout = `${d.name}/${f.slice(0, -'.json'.length)}`;
        for (const win of windows.filter((w) => w.family === file.shape)) {
          const options = { overScene: false, words: Wd.words, nameOf: Wd.nameOf, deviceScale: win.spec.deviceScale, cut: (p) => register.parts[p] !== undefined, well: (piece, rect) => K.wellOf(register, piece, rect), iconWidth: (piece, h) => B.iconWidth(register, piece, h) };
          out[`${win.name}\n${layout}`] = C.compose(file, win.lay, options).items.map((item) => JSON.stringify(item));
        }
      }
    }
  } finally {
    await server.close();
  }
  return out;
}

function compare(a, b) {
  const pages = new Set([...Object.keys(a), ...Object.keys(b)]);
  let differ = 0, items = 0;
  const parts = new Map();
  for (const page of pages) {
    const [x, y] = [a[page] ?? [], b[page] ?? []];
    let here = 0;
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      if (x[i] === y[i]) continue;
      here += 1;
      const item = JSON.parse(x[i] ?? y[i]);
      const name = `${item.kind}${item.piece !== undefined ? ` ${typeof item.piece === 'string' ? item.piece : item.piece.part ?? JSON.stringify(item.piece)}` : ''}`;
      const was = parts.get(name) ?? { count: 0, first: `${page.replace('\n', ', ')}: ${x[i] ?? 'nothing'} BECAME ${y[i] ?? 'nothing'}` };
      was.count += 1;
      parts.set(name, was);
    }
    if (here > 0) { differ += 1; items += here; }
  }
  console.log(`lay: ${pages.size} pages, ${Object.values(b).reduce((n, v) => n + v.length, 0)} items; ${differ} pages differ, ${items} items differ`);
  for (const [name, { count, first }] of [...parts].sort((p, q) => q[1].count - p[1].count).slice(0, SHOWN)) console.log(`  ${count} of ${name}; the first: ${first}`);
  return items === 0;
}

const argv = process.argv.slice(2);
if (argv[0] === '--compare' && argv.length === 3) {
  const [a, b] = [1, 2].map((i) => JSON.parse(readFileSync(argv[i], 'utf8')));
  process.exit(compare(a, b) ? 0 : 1);
} else if (argv.length === 1 && !argv[0].startsWith('--')) {
  const out = await dump();
  writeFileSync(argv[0], JSON.stringify(out));
  console.log(`lay: ${Object.keys(out).length} pages, ${Object.values(out).reduce((n, v) => n + v.length, 0)} items written to ${argv[0]}`);
} else {
  console.error('lay_dump: name the file to write, or --compare and two files written');
  process.exit(2);
}
