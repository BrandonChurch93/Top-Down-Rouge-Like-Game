// The stills of THE PIKE ROW LAID BY THE GAME on the lord's ward of land 1 (the lead's order of Dec 5, 2026,
// 9:02 AM MT: "A SHEET of the row laid by the GAME on the lord's ward before the hand-in, wide and upright
// phone"). The build's own scene on the dev page block.ts, shown a run of the REAL RULES started at the lord's
// level of the first land and ridden by the page's own rider, by inputs alone (no state set by hand, no
// committed replay; the knight kept alive by the rules' own test switch): he rides at Castellan Vane until the
// rules raise the rows of a Pike Wall. What stands in the picture is what the rules raised, the scene listed
// and the game's own painter laid (src/world/floors/raised.ts): the page lays nothing and names no painter.
//   node tests/world/floors/dev/raised-still.mjs --windows wide,phoneUpright      --packed  the pack under out/ is kept
//   --probe    no still: the ride alone, a line every so many ticks (what the fight does, when the rows stand)
// EVERY PICTURE IS DRAWN AT THE WHOLE TICK (alpha 1) by the page's own scene, after the scene was ticked with
// that state: not by window.game.draw(). It packs assets-src/ into out/work/floors/assets/; never
// public/assets/. The stills go to out/work/floors/raised/ (git ignores it), with FACTS.json: what FACTS says of
// a still is the rules' state at it, STATED until read from the still (assets-src/walls-la1/proof33.py).
// No number of the game is typed: what is typed here is the rider's way and which ticks of a row are drawn.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const PACK_OUT = 'out/work/floors/assets';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/raised';
const PAGE = '/tests/world/floors/dev/block.html';
/**
 * The sheet's own way, no number of the game: how far from the lord's body and at which angle round him the
 * knight rides (below him on the screen), the most seconds of the rules' clock a ride may take, the ticks
 * between two lines of the probe, and WHICH TICKS OF A ROW ARE DRAWN: so many ticks after the tick it was first
 * seen (`after`), and so many before its end (`before`). `--inrow`: THE RIDER'S FOOTPRINT: at the tell of the
 * card `card` the knight rides to `inRow` (from the ring's middle, in L: a place on a row's spine) and stands
 * while the row rises about him; then he rides out of it, back to the lord, and the ticks `leaveTicks` after
 * the rules say he passes it no longer are drawn.
 */
const WAY = {
  awayL: typeof a.away === 'string' ? Number(a.away) : 1.6, angle: typeof a.angle === 'string' ? Number(a.angle) : Math.PI / 2, untilS: typeof a.seconds === 'string' ? Number(a.seconds) : 2400, lineTicks: 1800,
  after: [0, 1, 3, 4, 6, 7, 9, 12], before: [10, 9, 7, 6, 4, 3, 2, 1],
  card: 'V3', inRow: { x: typeof a.inx === 'string' ? Number(a.inx) : 2.6, y: 0 }, leaveTicks: [1, 2, 4, 5, 7, 8, 10, 13],
};

function pack(extra) {
  const r = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), ...extra], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout.split('\n').slice(-2).join('\n'));
  if (r.status !== 0) { process.stderr.write(r.stdout + r.stderr); process.exit(1); }
}
if (!a.packed) pack(['--out', PACK_OUT]);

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
    await page.waitForFunction(() => Boolean(window.blockDev), null, { timeout: 90000 }).catch(() => { throw new Error(`the page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const lordLevel = await page.evaluate(() => window.blockDev.lordLevel());
    const started = await page.evaluate(([s, n]) => window.blockDev.startRun('computer', s, n), [seed, lordLevel]);
    const door = await page.evaluate(([b]) => window.blockDev.world(b, '', true), [`/${PACK_OUT}/`]);
    if (!door.stood) throw new Error(`the pack did not stand: ${JSON.stringify(door)}`);
    console.log(`raised still: ${name}: ${started.level}, seed ${seed}, kept alive ${started.keptAlive}; the game's own painter of a raised solid named: ${door.before}`);
    const fight = () => page.evaluate(() => window.blockDev.fight());
    const ride = (stop, n, card, to) => page.evaluate(([w, an, st, k, u, c, t]) => window.blockDev.rideFight(w, an, st, k, u, c ?? undefined, t ?? undefined), [WAY.awayL, WAY.angle, stop, n, WAY.untilS, card ?? null, to ?? null]);
    const line = (f) => `tick ${f.tick}: ${f.stage ?? 'no fight'}${f.phase ? `, phase ${f.phase}, ${f.card} ${f.step}` : ''}${f.lord ? `, the lord ${Math.round(f.lord.hp)} of ${Math.round(f.lord.maxHp)}` : ''}, the knight ${Math.round(f.hp)}, raised ${f.barriers.length}`;
    // THE RIDE: until the rules raise a row.
    let rode = { end: 'ticks' };
    for (;;) {
      if (a.inrow && !a.probe) {
        // THE RIDER'S FOOTPRINT: to the tell of the Pike Wall as before, then into the place a row will rise at.
        rode = await ride('card', 0, WAY.card);
        console.log(`raised still: the card came (${rode.end}): ${line(await fight())}`);
        if (rode.end !== 'card') break;
        if (a.trace) for (let i = 0; i < 16; i++) { await ride('ticks', 10, undefined, WAY.inRow); const g = await fight(); console.log(`raised still: ${line(g)}; the knight at ${g.rider.x.toFixed(2)}, ${g.rider.y.toFixed(2)}, the ring ${JSON.stringify(g.ring)}`); if (g.barriers.length) break; }
        rode = await ride('raised', 0, undefined, WAY.inRow);
        break;
      }
      rode = a.probe ? await ride('ticks', WAY.lineTicks) : await ride('raised', 0);
      const f = await fight();
      if (a.probe) console.log(`raised still: ${line(f)}`);
      if (rode.end !== 'ticks' || (a.probe && f.barriers.length > 0 && !a.long)) break;
    }
    let f = await fight();
    console.log(`raised still: the ride ended (${rode.end}): ${line(f)}`);
    if (f.barriers.length === 0) throw new Error(`no row was raised: ${JSON.stringify(rode)}`);
    const since = f.tick;
    const until = Math.min(...f.barriers.map((b) => b.until));
    const more = { window: name, width, height, seed, level: started.level, keptAlive: started.keptAlive, door, since, until };
    const still = async (state) => {
      f = await fight();
      const view = await page.evaluate(() => window.blockDev.viewNow());
      const url = await page.evaluate(() => window.blockDev.png(1));
      const counts = await page.evaluate(() => window.blockDev.show(1));
      const file = `${OUT}/${name}-${state}.png`;
      writeFileSync(at(file), pngBytes(url));
      facts.push({ file, state, view, counts, fight: f, ...more });
      console.log(`raised still: ${name}-${state}  ${line(f)}; stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}`);
    };
    if (a.inrow) {
      // He stands in the row: the first tick, and the row grown about him.
      await still('in+0');
      await ride('ticks', 12, undefined, WAY.inRow); await still('in+12');
      // He rides out of it (at the lord again) until the rules say he passes no longer; then the clumps rise behind him.
      let out = 0;
      while ((await fight()).barriers.some((b) => b.passing.includes(0)) && out < until - since) { await ride('ticks', 1); out++; }
      console.log(`raised still: he passed it no longer after ${out} ticks: ${line(await fight())}`);
      let at_ = 0;
      for (const k of WAY.leaveTicks) { if ((await fight()).barriers.length === 0) break; await ride('ticks', k - 1 - at_); at_ = k - 1; await still(`left+${k}`); }
    } else if (!a.probe) {
      // THE RISE: the ticks after the row was first seen.
      let at_ = 0;
      for (const k of WAY.after) { if (k > at_) { await ride('ticks', k - at_); at_ = k; } await still(`rise+${k}`); }
      // IT STANDS: half way to its end.
      const mid = Math.floor((until - since) / 2);
      if (mid > at_) { await ride('ticks', mid - at_); at_ = mid; }
      await still('stands');
      // THE SINKING: the ticks before its end.
      for (const k of WAY.before) { const want = until - since - k; if (want > at_) { await ride('ticks', want - at_); at_ = want; } await still(`end-${k}`); }
      await ride('ticks', until - since - at_); await still('end');
    } else {
      // The probe: the row's life, a line a tick at its two ends.
      console.log(`raised still: the rows ${JSON.stringify(f.barriers)}; first seen ${since}, their end ${until}`);
      const after = await ride('none', 0);
      console.log(`raised still: the rows went after ${after.ran} ticks: ${line(await fight())}`);
    }
    if (errors.length) { failed = true; console.error(`raised still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  if (!a.probe) writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ made: `node tests/world/floors/dev/raised-still.mjs ${process.argv.slice(2).join(' ')}`, tree, browser: version, drawing, alpha: 1, seed, way: WAY, ride: 'the page\'s own rider, by inputs alone; no state set by hand; no committed replay', facts }, null, 1));
  console.log(`raised still: ${version}, ${drawing}; the tree ${tree}`);
} catch (e) {
  failed = true;
  console.error(`raised still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
