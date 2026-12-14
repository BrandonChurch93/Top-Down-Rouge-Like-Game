// The stills of THE BATTLEMENT GARGOYLE'S FALLEN BLOCK, a working look (the dev page block.ts; the lead's mail
// of Dec 5, 2026, 3:59 AM MT). A run of the real rules by the page's own rider (no committed replay), at the
// gargoyle's level of the first land, its first ticks: the knight rides a little to the right and stands.
//   node tests/world/floors/dev/block-still.mjs --windows wide,phoneUpright     --packed  the packs under out/ are kept
//   --src <folder under out/> --block-out <folder under out/> --out <folder under out/>: ANOTHER CUT of the block's
//   five pictures (a part `block-la1` as block.py's), its pack and its stills, each in a folder of its own, so that
//   two cuts are set side by side (the thirty-sixth sheet, assets-src/walls-la1/proof36.py); --floor-packed keeps
//   the floor's packs under out/ and packs the cut alone.
// EVERY PICTURE IS DRAWN AT THE WHOLE TICK (alpha 1) by the page's own scene, after the scene was ticked with
// that state: not by window.game.draw(). It packs assets-src/ into out/work/floors/assets/ and the working cut
// (assets-src/walls-la1/block.py, under out/) into out/work/floors/assets-block/; never public/assets/.
// The stills go to out/work/floors/block/ (git ignores it), with FACTS.json. No number of the game is typed:
// the level and the block's radius are the plan's, read by the rules and the page; what is typed here is the
// rider's way and where the sheet's blocks lie about the knight.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const PACK_OUT = 'out/work/floors/assets';
const under = (v, d) => { const f = typeof v === 'string' ? v : d; if (!f.startsWith('out/')) { console.error(`block still: ${f} is not under out/`); process.exit(1); } return f; };
const BLOCK_SRC = under(a.src, 'out/work/floors/block-src');
const BLOCK_OUT = under(a['block-out'], 'out/work/floors/assets-block');
const OUT = under(a.out, 'out/work/floors/block');
const PAGE = '/tests/world/floors/dev/block.html';
/** The gargoyle's level of the first land (game-plan: LA1.4, the Battlement Gargoyle). */
const LEVEL = 4;
/**
 * The sheet's own way: the ticks the knight rides to the right and then stands; where the one block lies from
 * the knight (to his right, in L); how far apart the pieces of the row lie and how far under the knight; how
 * many of them a row holds in each window; the way from the knight to a block he stands beside (a unit), and
 * the gap left between his round and the block's.
 */
const WAY = { rideTicks: 40, standTicks: 80, stillTicks: 600, oneAt: { x: 2.0, y: 0.15 }, rowStepL: 1.75, rowUnderL: 2.0, rowsApartL: 1.7, perRow: { wide: 5, phoneUpright: 3 }, beside: { x: 0.8, y: 0.6 }, gapL: 0.05, besideStepL: 1.9 };
const PIECES = ['block_whole', 'block_cracked', 'heap_chunks', 'heap_stones', 'heap_grit'];
/** ONCE, the block inside a fight's marks (stand-ins of the page): how long the lane that ends at it is, how far under it the ring band's middle lies, the ticks of the tell before and after the still. */
const MARKS = { laneL: 7, ringFromL: 3.2, tellTicks: 30 };

function pack(extra) {
  const r = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), ...extra], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout.split('\n').slice(-2).join('\n'));
  if (r.status !== 0) { process.stderr.write(r.stdout + r.stderr); process.exit(1); }
}
if (!a.packed) {
  if (!a['floor-packed']) pack(['--out', PACK_OUT]);
  if (!existsSync(at(`${BLOCK_SRC}/block-la1/part.json`))) { console.error('block still: run python3 assets-src/walls-la1/block.py out/work/floors/block-src first'); process.exit(1); }
  pack(['--src', BLOCK_SRC, '--out', BLOCK_OUT]);
}

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/floors/dev/block.html'] },
  cacheDir: at('out/work/floors/.vite-block'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];
mkdirSync(at(OUT), { recursive: true });

try {
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      errors.push(`a request to another site: ${url}`);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.blockDev), null, { timeout: 90000 }).catch(() => { throw new Error(`the block page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const started = await page.evaluate(([s, n]) => window.blockDev.startRun('computer', s, n), [seed, LEVEL]);
    const door = await page.evaluate(([b, r]) => window.blockDev.world(b, r), [`/${PACK_OUT}/`, `/${BLOCK_OUT}/`]);
    if (!door.stood || !door.block || !door.frames) throw new Error(`the packs did not stand: ${JSON.stringify(door)}`);
    await page.evaluate(([n]) => window.blockDev.ticks(n, 1, 0), [WAY.rideTicks]);
    let rider = await page.evaluate(([n]) => window.blockDev.ticks(n), [WAY.standTicks]);
    let waited = -1;
    for (let i = 0; i < WAY.stillTicks; i++) {
      await page.evaluate(() => window.blockDev.blocks([]));
      const s = (await page.evaluate(() => window.blockDev.show(1))).shake;
      if (s.x === 0 && s.y === 0 && s.roll === 0) { waited = i; break; }
      rider = await page.evaluate(() => window.blockDev.ticks(1));
    }
    const near = await page.evaluate(() => window.blockDev.solidsNear(14));
    console.log(`block still: ${name}: ${started.level}, seed ${seed}, kept alive ${started.keptAlive}; the knight stands at ${rider.x.toFixed(2)}, ${rider.y.toFixed(2)} at ${rider.clockS.toFixed(2)} s (tick ${rider.tick}), waited ${waited}; a painter for (solid, barrier) before the page's: ${door.before}; the block's radius ${door.blockR}; the level's solids within 14 L: ${near.length}`);
    const more = { window: name, width, height, seed, level: started.level, keptAlive: started.keptAlive, rider, door, waitedTicks: waited, solidsNear: near };
    const still = async (state, lay, shadow = true, marks = undefined) => {
      const laid = await page.evaluate(([l, sh, m]) => window.blockDev.blocks(l, sh, m ?? undefined), [lay, shadow, marks ?? null]);
      const view = await page.evaluate(() => window.blockDev.viewNow());
      const url = await page.evaluate(() => window.blockDev.png(1));
      const counts = await page.evaluate(() => window.blockDev.show(1));
      const file = `${OUT}/${name}-${state}.png`;
      writeFileSync(at(file), pngBytes(url));
      facts.push({ file, state, view, counts, lay, shadow, laid, ...(marks ? { marks } : {}), ...more });
      console.log(`block still: ${name}-${state}  items ${counts.items}, block pictures ${counts.blockPictures}, stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}`);
    };
    const one = { x: rider.x + WAY.oneAt.x, y: rider.y + WAY.oneAt.y };
    await still('bare', []);
    for (const piece of PIECES) await still(piece, [{ ...one, show: piece }]);
    await still('block_whole-noshadow', [{ ...one, show: 'block_whole' }], false);
    // ONCE inside a fight's marks: a lane that ends at the block (so it wears its crack) and a ring band over it; and the marks alone.
    await still('marks-bare', [], true, { at: one, ...MARKS });
    await still('marks-block', [{ ...one, show: 'block_cracked' }], true, { at: one, ...MARKS });
    // The pieces in rows under the knight.
    const per = WAY.perRow[name] ?? 3;
    const row = PIECES.map((show, i) => ({ x: rider.x + ((i % per) - (per - 1) / 2) * WAY.rowStepL, y: rider.y + WAY.rowUnderL + Math.floor(i / per) * WAY.rowsApartL, show }));
    await still('row', row);
    // The knight beside a block, as near as the rules let a body of his round come: the block before him (lower on the screen) and behind him (higher).
    const reach = door.blockR + (rider.radius ?? 0) + WAY.gapL;
    await still('knight-behind', [{ x: rider.x + WAY.beside.x * reach, y: rider.y + WAY.beside.y * reach, show: 'block_whole' }]);
    await still('knight-before', [{ x: rider.x + WAY.beside.x * reach, y: rider.y - WAY.beside.y * reach, show: 'block_whole' }]);
    // The block beside the land's own solid props, for the eye: three Small solids (which of the land's three pictures each wears is by its id) and a Medium one.
    const cmp = [{ dx: -WAY.besideStepL, beside: 'small' }, { dx: 0, show: 'block_whole' }, { dx: WAY.besideStepL, beside: 'small' }, { dx: 2 * WAY.besideStepL, beside: 'small' }, ...(name === 'wide' ? [{ dx: 3.3 * WAY.besideStepL, beside: 'medium' }] : [])];
    const mid = name === 'wide' ? 0 : -0.5 * WAY.besideStepL;
    await still('beside', cmp.map((c) => ({ x: rider.x + mid + c.dx, y: rider.y + WAY.rowUnderL, show: c.show ?? 'block_whole', ...(c.beside ? { beside: c.beside } : {}) })));
    await page.evaluate(() => window.blockDev.blocks(false));
    if (errors.length) { failed = true; console.error(`block still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ made: `node tests/world/floors/dev/block-still.mjs ${process.argv.slice(2).join(' ')}`, tree, browser: version, drawing, alpha: 1, seed, level: LEVEL, way: WAY, marks: MARKS, pieces: PIECES, facts }, null, 1));
  console.log(`block still: ${version}, ${drawing}; the tree ${tree}`);
} catch (e) {
  failed = true;
  console.error(`block still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
