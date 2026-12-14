// The stills of A RAISED SOLID OF LAND 1, a working look (barrier-look.ts on the dev page block.ts; the lead's
// mail of Dec 5, 2026, 6:08 AM MT: "a sheet first, from kept pieces and code, in the four windows at 100 percent
// on the palest and the darkest floor of land 1"). A run of the real rules by the page's own rider (no committed
// replay), at the Walled Courtyard (level 3 of the first land, whose whole floor ring-still.mjs --map drew): the
// knight rides to the place and stands in the gap between the two rows of a Pike Wall.
//   python3 assets-src/walls-la1/barrier_places.py                      the places, from the drawn floor
//   node tests/world/floors/dev/barrier-still.mjs --windows wide,ipad,phoneSideways,phoneUpright
//   --floors pale,dark     --packed  the packs under out/ are kept as they are
// EVERY PICTURE IS DRAWN AT THE WHOLE TICK (alpha 1) by the page's own scene, after the scene was ticked with
// that state: not by window.game.draw(). It packs assets-src/ into out/work/floors/assets/ and the block's
// working cut (assets-src/walls-la1/block.py, under out/) into out/work/floors/assets-block/; never
// public/assets/. The stills go to out/work/floors/barrier/ (git ignores it), with FACTS.json.
// No number of the game is typed: the rows' sizes are the plan's, read by the rules and the page
// (blockDev.raisedSizes); what is typed here is the rider's way and where the sheet's other shapes lie.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneSideways', 'phoneUpright'];
const floors = typeof a.floors === 'string' ? a.floors.split(',') : ['pale', 'dark'];
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const PACK_OUT = 'out/work/floors/assets';
const BLOCK_SRC = 'out/work/floors/block-src';
const BLOCK_OUT = 'out/work/floors/assets-block';
const OUT = 'out/work/floors/barrier';
const PAGE = '/tests/world/floors/dev/block.html';
/** The Walled Courtyard: the level of the first land whose floor the places were read on (barrier_places.py). */
const LEVEL = 3;
/**
 * The sheet's own way: how near his goal the knight stops, the most seconds of the rules' clock the ride may
 * take, the ticks he then stands, the most ticks waited for a picture with no shake, the ticks of a told lane
 * before and after the still, how far a solid of the level must keep from the strip; and THE OTHER SHAPES, each
 * from the knight in L: a row down the screen, a slanted row, a ridge's size, the fallen chunk (the round
 * raised solid of the land), and four short rows at the shares of their height a rising row stands at.
 */
const WAY = {
  nearL: 0.1, untilS: 60, standTicks: 60, stillTicks: 600, tellTicks: 30, clearL: 0.4,
  down: { x: -4.3, y: -0.4, hy: 1.1 }, slant: { x: -2.3, y: 2.3, hx: 1.0, hy: 0.8 }, ridge: { x: 2.6, y: 2.2 }, chunk: { x: 4.3, y: -0.2 },
  rise: { y: -2.7, xs: [-4.2, -1.4, 1.4, 4.2], hx: 0.6, shares: [0.25, 0.5, 0.75, 1] },
};

function pack(extra) {
  const r = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), ...extra], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout.split('\n').slice(-2).join('\n'));
  if (r.status !== 0) { process.stderr.write(r.stdout + r.stderr); process.exit(1); }
}
if (!a.packed) {
  pack(['--out', PACK_OUT]);
  if (!existsSync(at(`${BLOCK_SRC}/block-la1/part.json`))) { console.error('barrier still: run python3 assets-src/walls-la1/block.py out/work/floors/block-src first'); process.exit(1); }
  pack(['--src', BLOCK_SRC, '--out', BLOCK_OUT]);
}
const places = JSON.parse(readFileSync(at(`${OUT}/places.json`), 'utf8'));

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
  for (const name of names) for (const floor of floors) {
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
    await page.waitForFunction(() => Boolean(window.blockDev), null, { timeout: 90000 }).catch(() => { throw new Error(`the page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const started = await page.evaluate(([s, n]) => window.blockDev.startRun('computer', s, n), [seed, LEVEL]);
    if (started.level !== places.level) throw new Error(`the places were read on ${places.level}, the run is ${started.level}`);
    const door = await page.evaluate(([b, r]) => window.blockDev.world(b, r), [`/${PACK_OUT}/`, `/${BLOCK_OUT}/`]);
    if (!door.stood || !door.block || !door.frames) throw new Error(`the packs did not stand: ${JSON.stringify(door)}`);
    const sizes = await page.evaluate(() => window.blockDev.raisedSizes());
    const reach = places.strip.left_L;
    // The first place of the order at which no solid of the level stands in the strip of BOTH rows.
    const solids = await page.evaluate(() => window.blockDev.solidsAll());
    const free = (p) => solids.every((s) => s.class === 'wall' || s.class === 'gate' || Math.abs(s.x - p.x) > reach + s.reach + WAY.clearL || s.y + s.reach < p.y - places.strip.up_L - WAY.clearL || s.y - s.reach > p.y + places.strip.down_L + WAY.clearL);
    const rank = places[floor].findIndex(free);
    if (rank < 0) throw new Error(`no place of the ${floor} order is free of the level's solids`);
    const place = places[floor][rank];
    const rode = await page.evaluate(([g, n, s]) => window.blockDev.rideTo(g, n, s), [{ x: place.x, y: place.y }, WAY.nearL, WAY.untilS]);
    if (rode.end !== 'reached') throw new Error(`the knight did not reach the place: ${JSON.stringify(rode)}`);
    let rider = await page.evaluate(([n]) => window.blockDev.ticks(n), [WAY.standTicks]);
    let waited = -1;
    for (let i = 0; i < WAY.stillTicks; i++) {
      await page.evaluate(() => window.blockDev.blocks([]));
      const s = (await page.evaluate(() => window.blockDev.show(1))).shake;
      if (s.x === 0 && s.y === 0 && s.roll === 0) { waited = i; break; }
      rider = await page.evaluate(() => window.blockDev.ticks(1));
    }
    const tag = `${name}-${floor}`;
    console.log(`barrier still: ${tag}: ${started.level}, seed ${seed}, kept alive ${started.keptAlive}; the ${floor} place ${place.x}, ${place.y} (the order's place ${rank + 1}, lightness ${place.lightness}); the knight stands at ${rider.x.toFixed(2)}, ${rider.y.toFixed(2)} at ${rider.clockS.toFixed(2)} s (tick ${rider.tick}), a fight ${rode.fight ?? 'none'}, waited ${waited}; a painter for (solid, barrier) before the page's: ${door.before}`);
    const more = { window: name, floor, width, height, seed, level: started.level, keptAlive: started.keptAlive, place, rank: rank + 1, rode, rider, door, sizes, waitedTicks: waited };
    const still = async (state, lay, shadow = true, lanes = undefined) => {
      const laid = await page.evaluate(([l, sh, ln]) => window.blockDev.blocks(l, sh, undefined, ln ?? undefined), [lay, shadow, lanes ?? null]);
      const view = await page.evaluate(() => window.blockDev.viewNow());
      const url = await page.evaluate(() => window.blockDev.png(1));
      const counts = await page.evaluate(() => window.blockDev.show(1));
      const file = `${OUT}/${tag}-${state}.png`;
      writeFileSync(at(file), pngBytes(url));
      facts.push({ file, state, view, counts, lay, shadow, laid, ...(lanes ? { lanes } : {}), ...more });
      console.log(`barrier still: ${tag}-${state}  items ${counts.items}, pictures of the page's ${counts.blockPictures}, stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}`);
    };
    // THE TWO ROWS OF A PIKE WALL about the knight: each from half the gap out to where a lord's ring would end.
    const { pike, ridge } = sizes;
    const gapHalf = reach - pike.longL;
    const mid = gapHalf + pike.longL / 2;
    const rows = (tint, tall = 1) => [-1, 1].map((side) => ({ x: rider.x + side * mid, y: rider.y, show: 'block_whole', long: { hx: pike.half, hy: 0, r: pike.r, tint, tall } }));
    await still('bare', []);
    await still('wood', rows('wood'));
    await still('wood-noshade', rows('wood'), false);
    await still('iron', rows('iron'));
    await still('ruin', rows('ruin'));
    // Each row in the tell of its own lane (a stand-in of the page): the box the rules tell a row by.
    const lanes = [-1, 1].map((side) => ({ x: rider.x + side * mid, y: rider.y, hx: pike.longL / 2, hy: 0, w: pike.r, tellTicks: WAY.tellTicks }));
    await still('told-bare', [], true, lanes);
    await still('told', rows('wood'), true, lanes);
    // THE OTHER SHAPES one look must answer for.
    const w = WAY;
    await still('shapes', [
      { x: rider.x + w.down.x, y: rider.y + w.down.y, show: 'block_whole', long: { hx: 0, hy: w.down.hy, r: pike.r, tint: 'wood' } },
      { x: rider.x + w.slant.x, y: rider.y + w.slant.y, show: 'block_whole', long: { hx: w.slant.hx, hy: w.slant.hy, r: pike.r, tint: 'wood' } },
      { x: rider.x + w.ridge.x, y: rider.y + w.ridge.y, show: 'block_whole', long: { hx: ridge.half, hy: 0, r: ridge.r, tint: 'wood' } },
      { x: rider.x + w.chunk.x, y: rider.y + w.chunk.y, show: 'block_whole' },
      ...w.rise.xs.map((x, i) => ({ x: rider.x + x, y: rider.y + w.rise.y, show: 'block_whole', long: { hx: w.rise.hx, hy: 0, r: pike.r, tint: 'wood', tall: w.rise.shares[i] } })),
    ]);
    await page.evaluate(() => window.blockDev.blocks(false));
    if (errors.length) { failed = true; console.error(`barrier still: errors of the page at ${tag}: ${errors.join(' | ')}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ made: `node tests/world/floors/dev/barrier-still.mjs ${process.argv.slice(2).join(' ')}`, tree, browser: version, drawing, alpha: 1, seed, level: LEVEL, way: WAY, placesMade: places.made, mapTree: places.map_tree, strip: places.strip, facts }, null, 1));
  console.log(`barrier still: ${version}, ${drawing}; the tree ${tree}`);
} catch (e) {
  failed = true;
  console.error(`barrier still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
