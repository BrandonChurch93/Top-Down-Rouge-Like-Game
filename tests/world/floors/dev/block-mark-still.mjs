// The stills of THE LYING BLOCK'S SHADOW UNDER A MARK (the lead's order of Dec 7, 2026, 3:13 PM MT: "ONE SMALL SHEET
// NOW: the lying block with a danger mark across its shadow and a body standing on the shadow, BEFORE (8915e724)
// beside AFTER (467aee7d), on the upright phone and the computer ... by the games own painters on your dev page").
// The build's own scene on the dev page block.ts, shown a run of the REAL RULES at the gargoyle's level of land 1,
// the knight ridden by inputs alone and then standing. THE GAME'S OWN PAINTERS (block.ts, world(..., own)): the
// page names none. STAND-INS OF THE PAGE (block.ts, blocks(..., raised)), each read back from the drawn picture by
// the sheet's script: ONE block that lies, as a barrier of the field's own list, beside the knight and lower on
// the screen than he, as near as the rules let a body of his round come; and ONE mark in its tell, made by no
// rule: a lane from the left that ends under the block, so that its end lies across the block's shadow (the side
// of the shadow toward the knight under the mark, the far side on the bare ground). The copy holds no enemy.
//   node tests/world/floors/dev/block-mark-still.mjs --tag after [--windows wide,phoneUpright] [--packed]
//   --tag    the name of the folder under out/work/floors/block-mark/ (before, after); FACTS.json says which file
//            of the painter the stills were served (its sha256): the script swaps nothing.
// Three stills a window: `bare` (no stand-in), `marks` (the mark alone), `block` (the block and the mark).
// EVERY PICTURE IS DRAWN AT THE WHOLE TICK (alpha 1) by the page's own scene, after the scene was ticked with that
// state: not by window.game.draw(). It packs assets-src/ into out/work/floors/assets/; never public/assets/.
// No number of the game is typed: what is typed here is the rider's way and where the stand-ins lie from him.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const TAG = typeof a.tag === 'string' ? a.tag : 'after';
const PACK_OUT = 'out/work/floors/assets';
const OUT = `out/work/floors/block-mark/${TAG}`;
const PAGE = '/tests/world/floors/dev/block.html';
/** The painters' files as this tree's working files hold them (FACTS says which the stills were served). */
const PAINTERS = Object.fromEntries(['src/world/floors/raised.ts', 'src/world/floors/look.ts', 'src/world/floors/things.ts'].map((f) => [f, createHash('sha256').update(readFileSync(at(f))).digest('hex')]));
/** The gargoyle's level of the first land (game-plan: LA1.4, the Battlement Gargoyle). */
const LEVEL = 4;
/**
 * The sheet's own way: the ticks the knight rides to the right and then stands; the way from the knight to the
 * block (a unit: to his right and lower on the screen, so that he is listed before it) and the gap left between
 * his round and the block's; how far left of the block's middle the lane's own end is laid (its drawn end is
 * rounded and reaches farther: about the block's middle); the mark (how long the lane is, the ticks of the tell
 * before and after the still; `ringFromL` is not used: the lane alone).
 */
const WAY = { rideTicks: 40, standTicks: 80, stillTicks: 600, beside: { x: 0.995, y: 0.1 }, gapL: 0, laneBackL: 0.45 };
const MARKS = { laneL: 7, ringFromL: 3.2, tellTicks: 30, only: 'lane' };

if (!a.packed) {
  const r = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--out', PACK_OUT], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout.split('\n').slice(-2).join('\n'));
  if (r.status !== 0) { process.stderr.write(r.stdout + r.stderr); process.exit(1); }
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
    const door = await page.evaluate(([b]) => window.blockDev.world(b, '', true), [`/${PACK_OUT}/`]);
    if (!door.stood || !door.before) throw new Error(`the pack did not stand, or the game names no painter of a raised solid: ${JSON.stringify(door)}`);
    await page.evaluate(([n]) => window.blockDev.ticks(n, 1, 0), [WAY.rideTicks]);
    let rider = await page.evaluate(([n]) => window.blockDev.ticks(n), [WAY.standTicks]);
    let waited = -1;
    for (let i = 0; i < WAY.stillTicks; i++) {
      await page.evaluate(() => window.blockDev.blocks([]));
      const s = (await page.evaluate(() => window.blockDev.show(1))).shake;
      if (s.x === 0 && s.y === 0 && s.roll === 0) { waited = i; break; }
      rider = await page.evaluate(() => window.blockDev.ticks(1));
    }
    const reach = door.blockR + (rider.radius ?? 0) + WAY.gapL;
    const block = { x: rider.x + WAY.beside.x * reach, y: rider.y + WAY.beside.y * reach };
    const more = { window: name, width, height, seed, level: started.level, keptAlive: started.keptAlive, rider, door, waitedTicks: waited, block, reach };
    const still = async (state, lay, marks) => {
      const laid = await page.evaluate(([l, m]) => window.blockDev.blocks(l, true, m ?? undefined, undefined, true), [lay, marks ?? null]);
      const view = await page.evaluate(() => window.blockDev.viewNow());
      const url = await page.evaluate(() => window.blockDev.png(1));
      const counts = await page.evaluate(() => window.blockDev.show(1));
      const file = `${OUT}/${name}-${state}.png`;
      const bytes = pngBytes(url);
      writeFileSync(at(file), bytes);
      facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), state, view, counts, lay, laid, ...(marks ? { marks } : {}), ...more });
      console.log(`block mark still: ${TAG} ${name}-${state}  tick ${rider.tick}, stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}, laid ${JSON.stringify(laid)}`);
    };
    await still('bare', [], undefined);
    const laneEnd = { x: block.x - WAY.laneBackL, y: block.y };
    await still('marks', [], { at: laneEnd, ...MARKS });
    await still('block', [{ ...block, show: 'block_whole' }], { at: laneEnd, ...MARKS });
    await page.evaluate(() => window.blockDev.blocks(false));
    if (errors.length) { failed = true; console.error(`block mark still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const dirty = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim().split('\n').filter(Boolean);
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ made: `node tests/world/floors/dev/block-mark-still.mjs ${process.argv.slice(2).join(' ')}`, tag: TAG, tree, notAsCommitted: dirty, painters: PAINTERS, browser: version, drawing, alpha: 1, seed, level: LEVEL, way: WAY, marks: MARKS, facts }, null, 1));
  console.log(`block mark still: ${version}, ${drawing}; the tree ${tree}; raised.ts ${PAINTERS['src/world/floors/raised.ts']}`);
} catch (e) {
  failed = true;
  console.error(`block mark still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
