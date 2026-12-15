// The stills of ROW O244 of work/OWED.md: ONE LORD'S LOCKED RING DRAWN TWICE AT ONE TICK, once with the ring taken off
// the ground's item (the floor as it lies while no ring is locked) and once as the game draws it (the lead's fb78 and
// fb79 of Dec 12, 2026: "one lords ring drawn twice from the tree ..., once without the ring and once with it, on the
// pack of today, said on the leaf to be a WORKING LOOK and naming its pack").
// THE RIDE is ring-game-still.mjs's own up to the standing wall: the build's own scene on the dev page block.ts, a run
// of the REAL RULES started at the lord's level of the first land (the page's own `lordLevel`, the data's word; or
// --level N) and ridden by the page's own rider, by inputs alone (no state set by hand, no committed replay; the
// knight kept alive by the rules' own test switch). THE RING IS THE LORD'S: the lord's level holds other fights before
// his (src/data/levels.json), whose rings are a land's ring walls and carry no ring on the ground (the ruling is of a
// lord's locked ring alone); the ride goes on past them until the page says the lord's own fight is under way
// (blockDev.fight says a phase, a card or a step of a lord's own alone: the page's own isLordFight). The ring, its wall and the ground's item are what the rules locked
// and the scene listed. The page lays nothing and names no painter but for the ONE switch below.
//   node tests/world/floors/dev/lord-ring-still.mjs --tree <the full sha of the tree it rides on>
//   --windows ipad      the windows named (config/showcase.json)     --at top|bottom|middle   where in the ring the knight waits
//   --inside 3.2        how far inside the ring's edge he waits, in L (`top`, `bottom`)       --level N   another level of the first land
//   --until S           the most seconds of the rules' clock the ride may take (else: the second the data's row gives
//                       the lord's fight, and WAY.pastS more)                                   --out dir   where the stills go
// WHY pastS IS LONG: a row's second is of the WAVE clock, which stands still through every warning and fight
// (game-plan/GAME-PLAN-exact-rules.md l.81, F2, "At a boss warning stop the wave clock"; src/sim/loop/sim.ts, step 2
// and 3), while the page's rider counts the rules' ticks: the lord comes later than his row's second by as long as
// the fights before his took. pastS is the rider's patience for them, no number of the game.
// AT THE FIRST TICK at which the wall has stood for WAY.after ticks, THREE pictures of the same state at the whole tick
// (alpha 1): WITH (the game's own painter of the ground), WITHOUT (blockDev.groundRing(false): the same painter handed
// a copy of the item with `lordRing` taken off), and WITH again. The first and the third must be the same bytes, and
// the second must differ from them, or the script says so and ends with 1: then the two stills differ by the ring alone.
// THE PACK IS THE PAGE'S OWN: public/assets/ as it lies on the seat (the page asks /assets/: src/world/sheets/load.ts,
// ASSETS). Nothing is packed and nothing is written under public/. FACTS says the sha256 of that pack's record and of
// the floor's three files as the ride served them, and the tree it was told (the script types no git).
// The stills go under out/ (git ignores it). It reads no clock and no random number. No number of the game is typed:
// what is typed here is the rider's way and how long the wall has stood at the picture.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const TREE = typeof a.tree === 'string' ? a.tree : '';
if (!/^[0-9a-f]{40}$/.test(TREE)) { console.error('lord ring still: name the tree, --tree <its full sha>'); process.exit(1); }
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['ipad'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`lord ring still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/lord-ring';
const PAGE = '/tests/world/floors/dev/block.html';
/** Where the page asks for its packs (src/world/sheets/load.ts, ASSETS): Vite answers it from public/assets/. */
const PACKS = '/assets/';
const PACK_RECORD = 'public/assets/la1/pack.json';
/** The floor's files that hold the rule of row O244, as this tree's working files hold them. */
const SERVED = ['src/world/floors/index.ts', 'src/world/floors/layout.ts', 'src/world/floors/look.ts'];
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const where = typeof a.at === 'string' ? a.at : 'top';
const levelAsked = typeof a.level === 'string' ? Number(a.level) : null;
/** The rider's way, no number of the game (ring-game-still.mjs, WAY): and how many ticks the wall has stood at the picture. */
const WAY = { awayL: 1.6, angle: Math.PI / 2, insideL: typeof a.inside === 'string' ? Number(a.inside) : 3.2, untilS: typeof a.until === 'string' ? Number(a.until) : null, pastS: 600, after: 90 };
/** The data's rows of the levels: the second the lord's fight of a level begins at is read from it, never typed. */
const LEVELS = 'src/data/levels.json';

if (!existsSync(at(PACK_RECORD))) { console.error(`lord ring still: ${PACK_RECORD} does not lie on this seat: there is no pack of the page's own to draw with`); process.exit(1); }
const served = Object.fromEntries(SERVED.map((f) => [f, sha(readFileSync(at(f)))]));
const pack = { asked: PACKS, folder: 'public/assets/', record: PACK_RECORD, sha256: sha(readFileSync(at(PACK_RECORD))) };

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
    const number = levelAsked ?? await page.evaluate(() => window.blockDev.lordLevel());
    const lordRow = JSON.parse(readFileSync(at(LEVELS), 'utf8')).lands[0].levels.find((l) => l.level === number)?.fights.find((x) => x.lord === true);
    if (!lordRow) throw new Error(`level ${number} of the first land holds no lord's fight in ${LEVELS}`);
    if (WAY.untilS === null) WAY.untilS = lordRow.at_s + WAY.pastS;
    const started = await page.evaluate(([s, n]) => window.blockDev.startRun('computer', s, n), [seed, number]);
    const door = await page.evaluate(([b]) => window.blockDev.world(b, '', true), [PACKS]);
    if (!door.ready || !door.stood) throw new Error(`the pack did not stand: ${JSON.stringify(door)}`);
    console.log(`lord ring still: ${name}: ${started.level} (level ${number} of the first land${levelAsked === null ? ', the lord\'s by the data' : ', as asked'}), seed ${seed}, kept alive ${started.keptAlive}; the pack stood from ${PACKS}, faults ${JSON.stringify(door.faults)}`);
    const ringNow = () => page.evaluate(() => window.blockDev.ringNow());
    const fight = () => page.evaluate(() => window.blockDev.fight());
    const ride = (n, to) => page.evaluate(([w, an, k, u, t]) => window.blockDev.rideFight(w, an, 'ticks', k, u, undefined, t ?? undefined), [WAY.awayL, WAY.angle, n, WAY.untilS, to]);
    // THE RIDE: past the level's other fights, until the LORD'S own fight is under way (a phase, a card or a step is
    // said of a lord's fight alone: block.ts, `fight`).
    const lords = (x) => x.phase !== null || x.card !== null || x.step !== null;
    let rode = { end: 'ticks' };
    let r = null;
    let f = await fight();
    let others = -1;
    while (rode.end === 'ticks' && !lords(f)) {
      if (f.ring !== null && f.ended.length !== others) {
        others = f.ended.length;
        const saw = await page.evaluate(() => window.blockDev.groundSaw());
        console.log(`lord ring still: a ring at tick ${f.tick} (the rules' role "${saw.role}", ${f.stage}; fights ended before it: ${JSON.stringify(f.ended)}): the lord's fight is not under way, ridden on`);
      }
      rode = await ride(30, null);
      f = await fight();
    }
    r = await ringNow();
    if (!lords(f) || r === null) throw new Error(`the lord's fight was not reached by ${WAY.untilS} s of the rules' ticks (his row: at_s ${lordRow.at_s} of the wave clock, which stands through the fights before his): ${JSON.stringify(rode)}; ${JSON.stringify(f)}`);
    console.log(`lord ring still: THE LORD'S ring at tick ${f.tick} (his row: at_s ${lordRow.at_s}; fights ended before it: ${JSON.stringify(f.ended)}): ${f.stage}, ring ${r.x.toFixed(2)}, ${r.y.toFixed(2)} r ${r.r}, ${r.locked ? 'LOCKED' : 'not locked'}, warning until ${r.warningUntil}, rise ${r.riseTicks} ticks`);
    // THE RING, tick by tick: the knight steered at his place in it, until the wall has stood for WAY.after ticks.
    const toOf = (ring) => (where === 'top' ? { x: 0, y: -(ring.r - WAY.insideL) } : where === 'bottom' ? { x: 0, y: ring.r - WAY.insideL } : { x: 0, y: 0 });
    let took = false;
    for (;;) {
      r = await ringNow();
      f = await fight();
      if (r === null) break;
      const since = r.tick - r.warningUntil;
      if (r.locked && since >= r.riseTicks + WAY.after) {
        // What the scene handed the painter at this tick: the ground's item, watched through one picture that changes nothing.
        await page.evaluate(() => window.blockDev.groundWatch());
        await page.evaluate(() => window.blockDev.show(1));
        const saw = await page.evaluate(() => window.blockDev.groundSaw());
        console.log(`lord ring still: the ground's item as the painter was handed it at tick ${f.tick}: ${JSON.stringify(saw)}`);
        const shot = async (withRing) => {
          const named = await page.evaluate((w) => window.blockDev.groundRing(w), withRing);
          const bytes = pngBytes(await page.evaluate(() => window.blockDev.png(1)));
          const counts = await page.evaluate(() => window.blockDev.show(1));
          return { named, bytes, sha256: sha(bytes), counts };
        };
        const with1 = await shot(true);
        const without = await shot(false);
        const with2 = await shot(true);
        const view = await page.evaluate(() => window.blockDev.viewNow());
        const sameAgain = with1.sha256 === with2.sha256;
        const differs = with1.sha256 !== without.sha256;
        const stills = {};
        for (const [word, s] of [['without', without], ['with', with1]]) {
          const file = `${OUT}/${name}-lord-ring-${where}-${word}.png`;
          writeFileSync(at(file), s.bytes);
          stills[word] = { file, sha256: s.sha256, bytes: s.bytes.length, painter: s.named, pictures: s.counts.pictures, parts: s.counts.parts, standIns: s.counts.standIns, shake: s.counts.shake };
          console.log(`lord ring still: ${file}  ${width}x${height}  pictures ${s.counts.pictures}, stand-ins ${s.counts.standIns.length}; ${s.named}`);
        }
        facts.push({ window: name, width, height, seed, at: where, level: started.level, levelNumber: number, theLordsRow: lordRow, keptAlive: started.keptAlive, door, tick: f.tick, wallStoodTicks: since - r.riseTicks, ring: r, view, fight: f,
          theGroundsItemAtThePainter: saw, stills, theSameBytesWhenDrawnWithTheRingAgain: sameAgain, theTwoDiffer: differs, picturesFewerWithTheRing: without.counts.pictures - with1.counts.pictures });
        console.log(`lord ring still: tick ${f.tick}, the wall has stood ${since - r.riseTicks} ticks; px/L ${view.pxPerL.toFixed(3)}; with the ring ${without.counts.pictures - with1.counts.pictures} pictures fewer; drawn with the ring again: ${sameAgain ? 'the same bytes' : 'NOT THE SAME BYTES'}; the two stills ${differ(differs)}`);
        if (!sameAgain || !differs) failed = true;
        took = true;
        break;
      }
      const q = await ride(1, toOf(r));
      if (q.end !== 'ticks') { console.log(`lord ring still: the ride ended (${q.end}) at tick ${f.tick}`); break; }
    }
    if (!took) { failed = true; console.error(`lord ring still: ${name}: NO STILL: the wall never stood ${WAY.after} ticks in this ride (the last: ${JSON.stringify(r)})`); }
    if (errors.length) { failed = true; console.error(`lord ring still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS-lord-ring-${where}.json`), `${JSON.stringify({ made: `node tests/world/floors/dev/lord-ring-still.mjs ${process.argv.slice(2).join(' ')}`, tree: TREE, treeSaidBy: 'the call (--tree); the script types no git', served, pack, browser: version, drawing, alpha: 1, seed, way: WAY, ride: 'the page\'s own rider, by inputs alone; no committed replay', stills: facts }, null, 1)}\n`);
  console.log(`lord ring still: ${version}, ${drawing}; the tree told ${TREE}; the pack's record ${pack.sha256}`);
} catch (e) {
  failed = true;
  console.error(`lord ring still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);

function differ(yes) {
  return yes ? 'differ' : 'DO NOT DIFFER (the ground\'s item carried no ring at this tick, or no small stone and no flower lies in the view)';
}
