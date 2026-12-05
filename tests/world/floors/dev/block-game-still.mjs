// The stills of THE FALLEN BLOCK LAID BY THE GAME (the lead's yes of Dec 5, 2026, 11:19 AM MT: "the sheet of the
// block laid by the game ..., the gargoyle's Block Drop"). The build's own scene on the dev page block.ts, shown
// a run of the REAL RULES started at the first level of land 1 that holds a plain Skylord's fight (the page reads
// which from the data) and ridden by the page's own rider, by inputs alone (no state set by hand, no committed
// replay; the knight kept alive by the rules' own test switch): he rides at each boss until the Battlement
// Gargoyle's Block Drop leaves a block. What stands in the picture is what the rules raised, the scene listed
// and the game's own painter laid (src/world/floors/raised.ts): the page lays nothing and names no painter.
//   node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright     --packed  the pack under out/ is kept
//   --probe    no still: the ride alone, a line whenever the Skylord's bag changes (blocks, lanes, ends)
//   --ends N   how many blocks' ends the ride waits for     --after a,b,c   which ticks after a landing are drawn
//   --away L --angle rad   the rider's way round the boss   --seconds S     the most the ride may take
//   --out dir  where the stills go
// THE RIDE IS FOLLOWED TICK BY TICK: a still is made at every tick that is a moment of some block (so many ticks
// after it was first seen, before its end, after a lane first ended at it, after it went), one still a tick
// however many blocks call for it. A still is named <window>-t<tick>.png; which moments of which block it holds
// stand in FACTS.json under its `states` (b<n>-land+k, b<n>-end-k, b<n>-laned+k, b<n>-gone+k).
// EVERY PICTURE IS DRAWN AT THE WHOLE TICK (alpha 1) by the page's own scene, after the scene was ticked with
// that state: not by window.game.draw(). It packs assets-src/ into out/work/floors/assets/; never
// public/assets/. The stills go to out/work/floors/block-game/ (git ignores it), with FACTS.json: what FACTS
// says of a still is the rules' state at it, STATED until read from the still (the sheet's own script).
// No number of the game is typed: what is typed here is the rider's way and which ticks of a block are drawn.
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
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/block-game';
const PAGE = '/tests/world/floors/dev/block.html';
/**
 * The sheet's own way, no number of the game: how far from the boss's body and at which angle round him the
 * knight rides, the most seconds of the rules' clock a ride may take, the ticks between two lines of the probe,
 * and WHICH TICKS OF A BLOCK ARE DRAWN: so many after the tick it was first seen (`after`), so many before its
 * end (`before`), so many after a lane first ended at it (`laned`), so many after the first tick the field holds it no more (`gone`), and how many blocks' ends
 * the ride waits for at most (`ends`: one of each kind where the fight gives both).
 */
const WAY = {
  awayL: typeof a.away === 'string' ? Number(a.away) : 1.6, angle: typeof a.angle === 'string' ? Number(a.angle) : Math.PI / 2, untilS: typeof a.seconds === 'string' ? Number(a.seconds) : 1200, lineTicks: 1800,
  after: typeof a.after === 'string' ? a.after.split(',').map(Number) : [0, 6, 12, 18, 36, 120], before: [2, 1], laned: [0, 1, 6, 24], gone: [0, 1, 4, 8, 12, 16, 20, 24, 28, 32, 36, 48, 60, 90], ends: typeof a.ends === 'string' ? Number(a.ends) : 4,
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
    const level = await page.evaluate(() => window.blockDev.skylordLevel());
    const started = await page.evaluate(([s, n]) => window.blockDev.startRun('computer', s, n), [seed, level]);
    const door = await page.evaluate(([b]) => window.blockDev.world(b, '', true), [`/${PACK_OUT}/`]);
    if (!door.stood) throw new Error(`the pack did not stand: ${JSON.stringify(door)}`);
    console.log(`block game still: ${name}: ${started.level}, seed ${seed}, kept alive ${started.keptAlive}; the game's own painter of a raised solid named: ${door.before}`);
    const fight = () => page.evaluate(() => window.blockDev.fight());
    const sky = () => page.evaluate(() => window.blockDev.sky());
    const ride = (stop, n) => page.evaluate(([w, an, st, k, u]) => window.blockDev.rideFight(w, an, st, k, u), [WAY.awayL, WAY.angle, stop, n, WAY.untilS]);
    const line = (f, s) => `tick ${f.tick}: ${f.stage ?? 'no fight'}${f.lord ? `, the boss ${Math.round(f.lord.hp)} of ${Math.round(f.lord.maxHp)}` : ''}, the knight ${Math.round(f.hp)}, raised ${f.barriers.map((b) => `#${b.id} until ${b.until}`).join(' ') || 'none'}${s ? `; ${s.attack || 'no attack'} ${s.air}; blocks ${s.blocks.map((b) => `${b.id}(solid ${b.solid}, until ${b.until}, laned ${b.lanedAt})`).join(' ') || 'none'}; gone ${s.gone.map((g) => `${g.id} ${g.ended} at ${g.at}`).join(' ') || 'none'}` : ''}`;
    const more = { window: name, width, height, seed, level: started.level, keptAlive: started.keptAlive, door };
    const still = async (state, states) => {
      const f = await fight();
      const s = await sky();
      const view = await page.evaluate(() => window.blockDev.viewNow());
      const url = await page.evaluate(() => window.blockDev.png(1));
      const counts = await page.evaluate(() => window.blockDev.show(1));
      const file = `${OUT}/${name}-${state}.png`;
      if (!a.probe) writeFileSync(at(file), pngBytes(url));
      facts.push({ file, state, states, view, counts, fight: f, sky: s, ...more });
      console.log(`block game still: ${name}-${state} (${states.join(', ')})  ${line(f, s)}; stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}`);
    };
    // THE RIDE: until the rules raise a solid in a Skylord's fight.
    let rode = { end: 'ticks' };
    for (;;) {
      rode = a.probe ? await ride('ticks', WAY.lineTicks) : await ride('raised', 0);
      const f = await fight();
      if (a.probe) console.log(`block game still: ${line(f, await sky())}`);
      if (rode.end !== 'ticks' && rode.end !== 'raised') break;
      if ((await sky()) !== null && f.barriers.length > 0) break;
      if (rode.end === 'raised') await ride('none', 0);
    }
    let f = await fight();
    console.log(`block game still: the ride ended (${rode.end}): ${line(f, await sky())}`);
    if (f.barriers.length === 0) throw new Error(`no block fell: ${JSON.stringify(rode)}`);
    // THE BLOCKS, tick by tick: every block the Skylord's bag holds is followed from the tick it was first seen to
    // WAY.gone's last tick after its end; a tick that is one of a block's wanted moments is drawn ONCE, and the
    // still says every moment it is (two blocks may lie at once). A line whenever the bag changes.
    const seen = new Map();
    const lastGone = Math.max(...WAY.gone);
    let said = '';
    for (;;) {
      f = await fight();
      const s = await sky();
      if (!s) break;
      const now = `${s.attack} ${s.air} ${JSON.stringify(s.blocks)} ${JSON.stringify(s.gone)} ${f.barriers.map((b) => b.id).join(',')}`;
      if (now !== said) { said = now; console.log(`block game still: ${line(f, s)}`); }
      const states = [];
      for (const b of s.blocks) {
        let m = seen.get(b.id);
        if (!m) { m = { since: f.tick, x: b.x, y: b.y, r: b.r }; seen.set(b.id, m); }
        m.until = b.until;
        if (WAY.after.includes(f.tick - m.since)) states.push(`b${b.id}-land+${f.tick - m.since}`);
        if (WAY.before.includes(b.until - f.tick)) states.push(`b${b.id}-end-${b.until - f.tick}`);
        if (b.lanedAt >= 0 && WAY.laned.includes(f.tick - b.lanedAt)) states.push(`b${b.id}-laned+${f.tick - b.lanedAt}`);
      }
      for (const g of s.gone) {
        const m = seen.get(g.id);
        if (!m) continue;
        m.goneAt = g.at; m.ended = g.ended;
        if (WAY.gone.includes(f.tick - g.at)) states.push(`b${g.id}-gone+${f.tick - g.at}`);
      }
      if (states.length) await still(`t${f.tick}`, states);
      if ([...seen.values()].filter((m) => m.goneAt !== undefined && f.tick - m.goneAt >= lastGone).length >= WAY.ends) break;
      const r = await ride('ticks', 1);
      if (r.end !== 'ticks') break;
    }
    console.log(`block game still: the blocks followed: ${[...seen].map(([id, m]) => `${id} seen ${m.since}, ${m.ended ?? 'not ended'} at ${m.goneAt ?? '-'}`).join('; ')}`);
    if (errors.length) { failed = true; console.error(`block game still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  if (!a.probe) writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ made: `node tests/world/floors/dev/block-game-still.mjs ${process.argv.slice(2).join(' ')}`, tree, browser: version, drawing, alpha: 1, seed, way: WAY, ride: 'the page\'s own rider, by inputs alone; no committed replay', stills: facts }, null, 1));
  console.log(`block game still: ${version}, ${drawing}; the tree ${tree}`);
} catch (e) {
  failed = true;
  console.error(`block game still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
