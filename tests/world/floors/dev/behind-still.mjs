// The stills of A BODY STRAIGHT BEHIND A SMALL STONE (the scene's builder's row O1264 of work/OWED.md, "a head
// shows over a small stone", made on loan to him by the lead's fb17 of Dec 10, 2026, 4:10 AM MT; his word of
// 4:12 AM MT: "Make the still of that case ... and say in one line whether the head still lies over the stone").
// The build's own scene on the dev page block.ts, shown a run of the REAL RULES at the first level of land 1, the
// knight ridden by inputs alone and then standing until a body of the plan's health class Fodder lives. THE
// GAME'S OWN PAINTERS: the page names none. STAND-INS OF THE PAGE (block.ts, behind), read back from the drawn
// pictures by the script that makes the sheet or the count, never from the state: ONE Small stone of the land's
// own class, of the rules' radius, laid `WAY.stone` from the knight in a COPY of the state, and the run's own
// nearest living Fodder body MOVED to stand straight behind it (up the screen), the two rounds touching, every
// other body left out of the copy.
//   node tests/world/floors/dev/behind-still.mjs --tag <name> [--windows wide,phoneUpright] [--packed] [--pack dir]
//   --tag    the name of the folder under out/work/floors/behind/ (the tree the stills are of, by the caller's word)
//   --gap L  the gap between the two rounds, in L (default 0: they touch)     --class small|medium
//   --pictures N  how many of the land's pictures of the class are walked (default 3: the solid's id picks one)
// Stills a window: `bare` (neither), `body` (the body alone, where it stands behind the stone's place), and
// for each picture k `stone-k` (the solid alone) and `both-k`. EVERY PICTURE IS DRAWN AT THE WHOLE TICK (alpha 1) by the page's own scene,
// after the scene was ticked with that state: not by window.game.draw(). With no --packed it packs assets-src/
// into the pack's folder; never public/assets/. No number of the game is typed: what is typed here is the
// rider's way and where the stand-in lies from him.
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
const TAG = typeof a.tag === 'string' ? a.tag : 'tree';
const PACK_OUT = typeof a.pack === 'string' ? a.pack : 'out/work/floors/assets';
const OUT = `out/work/floors/behind/${TAG}`;
const PAGE = '/tests/world/floors/dev/block.html';
const CLASS = a.class === 'medium' ? 'medium' : 'small';
const GAP = typeof a.gap === 'string' ? Number(a.gap) : 0;
const PICTURES = typeof a.pictures === 'string' ? Number(a.pictures) : 3;
/** The plan's health class of the body (src/sim/contract/types.ts, Enemy.hpClass). */
const HP_CLASS = 'Fodder';
/** The files that decide the picture, as this tree's working files hold them (FACTS says which the stills were served). */
const SERVED = Object.fromEntries(['src/scenes/level/model.ts', 'src/scenes/level/give-way.ts', 'src/world/floors/solids.ts', 'tests/world/floors/dev/block.ts'].map((f) => [f, createHash('sha256').update(readFileSync(at(f))).digest('hex')]));
/** The first level of the first land. */
const LEVEL = 1;
/**
 * The script's own way: the ticks the knight rides to the right and then stands; the most ticks waited for a
 * living Fodder body and for a picture under no shake; where the stone lies from the knight, in L (to his right
 * and up the screen, clear of his own picture).
 */
const WAY = { rideTicks: 40, standTicks: 80, waitTicks: 1200, stone: { x: 2.2, y: -0.6 } };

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
    if (!door.stood) throw new Error(`the pack did not stand: ${JSON.stringify(door)}`);
    await page.evaluate(([n]) => window.blockDev.ticks(n, 1, 0), [WAY.rideTicks]);
    let rider = await page.evaluate(([n]) => window.blockDev.ticks(n), [WAY.standTicks]);
    // Until a Fodder body lives, the picture is under no shake and no solid of the level's own stands near the stone's place.
    let waited = -1;
    let laid = null;
    for (let i = 0; i < WAY.waitTicks; i++) {
      const place = { x: rider.x + WAY.stone.x, y: rider.y + WAY.stone.y };
      laid = await page.evaluate(([p, c, h, g]) => { try { return window.blockDev.behind(p, c, h, g, false, false); } catch { return null; } }, [place, CLASS, HP_CLASS, GAP]);
      const s = (await page.evaluate(() => window.blockDev.show(1))).shake;
      if (laid !== null && s.x === 0 && s.y === 0 && s.roll === 0) { waited = i; break; }
      await page.evaluate(() => window.blockDev.blocks(false));
      rider = await page.evaluate(() => window.blockDev.ticks(1));
    }
    if (waited < 0 || laid === null) throw new Error(`no living ${HP_CLASS} body under no shake within ${WAY.waitTicks} ticks`);
    const place = { x: rider.x + WAY.stone.x, y: rider.y + WAY.stone.y };
    const near = await page.evaluate(() => window.blockDev.solidsNear(6));
    const more = { window: name, width, height, seed, level: started.level, keptAlive: started.keptAlive, rider, door, waitedTicks: waited, place, class: CLASS, hpClass: HP_CLASS, gapL: GAP, near };
    const still = async (state, stone, body, plus = 0) => {
      const shown = await page.evaluate(([p, c, h, g, s, b, k]) => window.blockDev.behind(p, c, h, g, s, b, k), [place, CLASS, HP_CLASS, GAP, stone, body, plus]);
      const view = await page.evaluate(() => window.blockDev.viewNow());
      const url = await page.evaluate(() => window.blockDev.png(1));
      const counts = await page.evaluate(() => window.blockDev.show(1));
      const file = `${OUT}/${name}-${state}.png`;
      const bytes = pngBytes(url);
      writeFileSync(at(file), bytes);
      facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), state, stone, body, plus, view, counts, shown, ...more });
      console.log(`behind still: ${TAG} ${name}-${state}  tick ${shown.tick}, the body ${shown.body.body} (${shown.body.hpClass}, radius ${shown.body.radius}), stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}`);
    };
    await still('bare', false, false);
    await still('body', false, true);
    for (let k = 0; k < PICTURES; k++) {
      await still(`stone-${k}`, true, false, k);
      await still(`both-${k}`, true, true, k);
    }
    await page.evaluate(() => window.blockDev.blocks(false));
    if (errors.length) { failed = true; console.error(`behind still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const dirty = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim().split('\n').filter(Boolean);
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ made: `node tests/world/floors/dev/behind-still.mjs ${process.argv.slice(2).join(' ')}`, tag: TAG, tree, notAsCommitted: dirty, served: SERVED, pack: PACK_OUT, browser: version, drawing, alpha: 1, seed, stills: facts }, null, 1) + '\n');
  console.log(`behind still: ${version}, ${drawing}; the tree ${tree}; model.ts ${SERVED['src/scenes/level/model.ts'].slice(0, 12)}`);
} catch (e) {
  failed = true;
  console.error(`behind still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
