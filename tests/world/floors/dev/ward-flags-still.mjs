// The stills of ROW O1565 of work/OWED.md, THE LORD'S WARD UNDER WHAT THE GAME LAYS ON IT (the lead's fb114 (4) of
// Dec 13, 2026, dealt by floor reader 2: "the ward of take 12 under a warning, a strike and a pickup on the flags";
// "the bodies and marks the game's own, read from state"). The game draws no ward: nothing of it is in src, in a pack
// or cut. So ONE STATE OF ONE LORD'S LOCKED RING IS DRAWN OVER FLAT GROUNDS, and a script (assets-src/floor-la1/
// proof_ward_flags.py) lays the plate under all the game drew over its ground, each px as the game blends it.
// THE RIDE is lord-ring-still.mjs's own, line for line, up to the tick at which the wall has stood WAY.after ticks:
// the build's own scene on the dev page block.ts, a run of the REAL RULES at the lord's level of the first land,
// ridden by the page's own rider by inputs alone (no state set by hand, no committed replay; the knight kept alive
// by the rules' own test switch). From that tick the ride goes on tick by tick, and AT THE FIRST TICK at which the
// rules hold, INSIDE THE RING, what was not yet pictured of
//   a WARNING (a hazard of state.hazards in its `tell`, its middle inside the ring's line),
//   a STRIKE (a hazard that is `live`, likewise), or
//   a PICKUP (a gem, a coin, a pickup or a chest of state.field lying inside the ring's line),
// that ONE state is drawn in SEVEN PAIRS at the whole tick (alpha 1; a pair is groundBare, a picture read, show: two
// draws, the first read; fourteen draws a capture): GAME (the game's own painter of the ground), BLACK, DIM, GREY,
// PALE and WHITE (blockDev.groundBare: the ground's line lays nothing and the canvas is cleared to that colour), and
// GAME again. The first and the seventh picture must be the same bytes, or the script says so and ends with 1; six
// are kept as files (the seventh is the first). (The sheet's script reads from BLACK, GREY and WHITE how
// each px answers to what lies under it, and holds that reading against DIM and PALE, which it did not read it from.)
// A VIEW is a window of config/showcase.json, or a window with "+closer": the same window, the ride begun at the
// CLOSEST row of the data's list field_zoom_start_choices (its largest, read from src/data/settings.json, typed
// nowhere) in the place of the setting field_zoom_start (blockDev.startRunAtZoom). THE FIRST VIEW NAMED is searched
// for all three; EVERY LATER VIEW for the warning and the strike alone (what lies to be picked up at those ticks is
// in the facts all the same). A view's search ends when what it looks for is pictured or WAY.search ticks after
// the wall stood are ridden; a pickup that never lay in the ring in that time is SAID and is no failure; no
// warning or no strike in that time IS one (exit 1).
//   node tests/world/floors/dev/ward-flags-still.mjs --tree <the full sha of the tree it rides on>
//   --views ipad,ipad+closer,wide      the views named     --at top|bottom|middle   where in the ring the knight waits
//   --inside 3.2        how far inside the ring's edge he waits, in L       --level N   another level of the first land
//   --search N          how many ticks after the wall stood the ride looks for the three     --out dir   where the stills go
// THE PACK IS THE PAGE'S OWN: public/assets/ as it lies on the seat. Nothing is packed and nothing is written under
// public/. The stills go under out/ (git ignores it). It reads no clock and no random number. No number of the game
// is typed: what is typed here is the rider's way, the maker's patience and the five flat greys.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const TREE = typeof a.tree === 'string' ? a.tree : '';
if (!/^[0-9a-f]{40}$/.test(TREE)) { console.error('ward flags still: name the tree, --tree <its full sha>'); process.exit(1); }
const CLOSER = '+closer';
const views = (typeof a.views === 'string' ? a.views.split(',') : ['ipad']).map((v) => ({ name: v.replace('+', '-'), window: v.endsWith(CLOSER) ? v.slice(0, -CLOSER.length) : v, closer: v.endsWith(CLOSER) }));
for (const v of views) if (!cfg.windows[v.window] || typeof cfg.windows[v.window] !== 'object') { console.error(`ward flags still: there is no window "${v.window}" in config/showcase.json`); process.exit(1); }
if (new Set(views.map((v) => v.name)).size !== views.length) { console.error('ward flags still: a view is named twice'); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/ward-flags';
const PAGE = '/tests/world/floors/dev/block.html';
const PACKS = '/assets/';
const PACK_RECORD = 'public/assets/la1/pack.json';
/** The files that draw what is pictured, as this tree's working files hold them: the floor's three and the dev page. */
const SERVED = ['src/world/floors/index.ts', 'src/world/floors/layout.ts', 'src/world/floors/look.ts', 'tests/world/floors/dev/block.ts'];
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const where = typeof a.at === 'string' ? a.at : 'top';
const levelAsked = typeof a.level === 'string' ? Number(a.level) : null;
/** The rider's way (lord-ring-still.mjs, WAY) and the maker's patience, no number of the game. */
const WAY = { awayL: 1.6, angle: Math.PI / 2, insideL: typeof a.inside === 'string' ? Number(a.inside) : 3.2, untilS: typeof a.until === 'string' ? Number(a.until) : null, pastS: 600, after: 90, search: typeof a.search === 'string' ? Number(a.search) : 1800 };
/** The flat grounds, in the order they are drawn: the maker's colours, no number of the game. */
const FLAT = [['black', 0x000000], ['dim', 0x404040], ['grey', 0x808080], ['pale', 0xc0c0c0], ['white', 0xffffff]];
const ALL = ['warning', 'strike', 'pickup'];
const LATER = ['warning', 'strike'];
const LEVELS = 'src/data/levels.json';
const SETTINGS = 'src/data/settings.json';
const CHOICES = 'field_zoom_start_choices';
const START = 'field_zoom_start';
const settings = JSON.parse(readFileSync(at(SETTINGS), 'utf8'));
const rows = settings[CHOICES].value;
if (!Array.isArray(rows) || !rows.length || !rows.every((x) => typeof x === 'number')) { console.error(`ward flags still: ${SETTINGS} holds no list ${CHOICES}`); process.exit(1); }
const closest = Math.max(...rows);
const zoomSet = settings[START].value;

if (!existsSync(at(PACK_RECORD))) { console.error(`ward flags still: ${PACK_RECORD} does not lie on this seat: there is no pack of the page's own to draw with`); process.exit(1); }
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
const captures = [];
const said = [];
mkdirSync(at(OUT), { recursive: true });

try {
  for (const view0 of views) {
    const name = view0.name;
    const WANTED = view0 === views[0] ? ALL : LATER;
    const { width, height } = cfg.windows[view0.window];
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
    const started = view0.closer
      ? await page.evaluate(([s, n, z]) => window.blockDev.startRunAtZoom('computer', s, n, z), [seed, number, closest])
      : await page.evaluate(([s, n]) => window.blockDev.startRun('computer', s, n), [seed, number]);
    const zoomWord = view0.closer ? `begun at the closest row of ${CHOICES}, ${closest} (the start says ${started.fieldZoomStart}; the setting ${START} is ${zoomSet})` : `begun at the setting ${START}, ${zoomSet}`;
    const door = await page.evaluate(([b]) => window.blockDev.world(b, '', true), [PACKS]);
    if (!door.ready || !door.stood) throw new Error(`the pack did not stand: ${JSON.stringify(door)}`);
    console.log(`ward flags still: ${name}: ${width}x${height}, ${zoomWord}; ${started.level} (level ${number} of the first land${levelAsked === null ? ', the lord\'s by the data' : ', as asked'}), seed ${seed}, kept alive ${started.keptAlive}; the pack stood from ${PACKS}, faults ${JSON.stringify(door.faults)}`);
    const ringNow = () => page.evaluate(() => window.blockDev.ringNow());
    const fight = () => page.evaluate(() => window.blockDev.fight());
    const ride = (n, to) => page.evaluate(([w, an, k, u, t]) => window.blockDev.rideFight(w, an, 'ticks', k, u, undefined, t ?? undefined), [WAY.awayL, WAY.angle, n, WAY.untilS, to]);
    // THE RIDE, lord-ring-still.mjs's own: past the level's other fights, until the LORD'S own fight is under way.
    const lords = (x) => x.phase !== null || x.card !== null || x.step !== null;
    let rode = { end: 'ticks' };
    let r = null;
    let f = await fight();
    while (rode.end === 'ticks' && !lords(f)) {
      rode = await ride(30, null);
      f = await fight();
    }
    r = await ringNow();
    if (!lords(f) || r === null) throw new Error(`the lord's fight was not reached by ${WAY.untilS} s of the rules' ticks (his row: at_s ${lordRow.at_s} of the wave clock): ${JSON.stringify(rode)}; ${JSON.stringify(f)}`);
    console.log(`ward flags still: THE LORD'S ring at tick ${f.tick} (fights ended before it: ${JSON.stringify(f.ended)}): ${f.stage}, ring ${r.x.toFixed(2)}, ${r.y.toFixed(2)} r ${r.r}, ${r.locked ? 'LOCKED' : 'not locked'}, warning until ${r.warningUntil}, rise ${r.riseTicks} ticks`);
    const toOf = (ring) => (where === 'top' ? { x: 0, y: -(ring.r - WAY.insideL) } : where === 'bottom' ? { x: 0, y: ring.r - WAY.insideL } : { x: 0, y: 0 });
    const got = new Set();
    let stoodAt = null;
    let ended = 'the search was ridden out';
    for (;;) {
      r = await ringNow();
      f = await fight();
      if (r === null) { ended = `no ring stands any longer at tick ${f.tick}`; break; }
      const since = r.tick - r.warningUntil;
      if (r.locked && since >= r.riseTicks + WAY.after) {
        if (stoodAt === null) stoodAt = r.tick;
        if (r.tick - stoodAt > WAY.search) break;
        const on = await page.evaluate(() => window.blockDev.onGround());
        const inRing = (p) => Math.hypot(p.x - r.x, p.y - r.y) < r.r;
        const tells = on.hazards.filter((h) => h.phase === 'tell' && inRing(h));
        const lives = on.hazards.filter((h) => h.phase === 'live' && inRing(h));
        const lying = [...on.gems.map((p) => ({ ...p, what: 'gem' })), ...on.coins.map((p) => ({ ...p, what: 'coin' })), ...on.pickups.map((p) => ({ ...p, what: `pickup ${p.kind}` })), ...on.chests.map((p) => ({ ...p, what: 'chest' }))].filter(inRing);
        const holds = { warning: tells.length > 0, strike: lives.length > 0, pickup: lying.length > 0 };
        const fresh = WANTED.filter((w) => holds[w] && !got.has(w));
        if (fresh.length) {
          const shot = async (rgb) => {
            const named = await page.evaluate((c) => window.blockDev.groundBare(c), rgb);
            const bytes = pngBytes(await page.evaluate(() => window.blockDev.png(1)));
            const counts = await page.evaluate(() => window.blockDev.show(1));
            return { named, bytes, sha256: sha(bytes), counts };
          };
          const game1 = await shot(null);
          const flat = [];
          for (const [word, rgb] of FLAT) flat.push([word, rgb, await shot(rgb)]);
          const game2 = await shot(null);
          const view = await page.evaluate(() => window.blockDev.viewNow());
          const sameAgain = game1.sha256 === game2.sha256;
          const k = captures.filter((c) => c.viewName === name).length + 1;
          const stills = {};
          for (const [word, rgb, s] of [['game', null, game1], ...flat]) {
            const file = `${OUT}/${name}-ward-flags-${k}-${word}.png`;
            writeFileSync(at(file), s.bytes);
            stills[word] = { file, sha256: s.sha256, bytes: s.bytes.length, ground: s.named, rgb, pictures: s.counts.pictures, parts: s.counts.parts, standIns: s.counts.standIns, shake: s.counts.shake };
            console.log(`ward flags still: ${file}  ${width}x${height}  pictures ${s.counts.pictures}, stand-ins ${s.counts.standIns.length}; ${s.named}`);
          }
          captures.push({ capture: k, viewName: name, window: view0.window, closer: view0.closer, theRideBeganAtZoom: view0.closer ? closest : zoomSet, width, height, seed, at: where, level: started.level, levelNumber: number, theLordsRow: lordRow, keptAlive: started.keptAlive, door, tick: f.tick, wallStoodTicks: since - r.riseTicks,
            shows: ALL.filter((w) => holds[w]), firstPicturedHere: fresh, ring: r, view, fight: f, inTheRing: { tells, lives, lying }, onTheGroundAll: { hazards: on.hazards.length, gems: on.gems.length, coins: on.coins.length, pickups: on.pickups.length, chests: on.chests.length },
            stills, theSameBytesWhenDrawnWithTheGameAgain: sameAgain });
          console.log(`ward flags still: capture ${k} at tick ${f.tick} (the wall has stood ${since - r.riseTicks} ticks): first pictured here ${JSON.stringify(fresh)}; in the ring ${tells.length} in their tell, ${lives.length} live, ${lying.length} lying; px/L ${view.pxPerL.toFixed(3)}; drawn with the game's ground again: ${sameAgain ? 'the same bytes' : 'NOT THE SAME BYTES'}`);
          if (!sameAgain) failed = true;
          for (const w of ALL) if (holds[w]) got.add(w);
          if (WANTED.every((w) => got.has(w))) { ended = 'all it looked for is pictured'; break; }
        }
      }
      const q = await ride(1, toOf(r));
      if (q.end !== 'ticks') { ended = `the ride ended (${q.end}) at tick ${f.tick}`; break; }
    }
    const missing = WANTED.filter((w) => !got.has(w));
    said.push({ view: name, window: view0.window, closer: view0.closer, lookedFor: WANTED, ended, theWallStoodAtTick: stoodAt, theLastTick: f.tick, pictured: [...got], notPictured: missing });
    console.log(`ward flags still: ${name}: ${ended}; pictured ${JSON.stringify([...got])}; NOT pictured ${JSON.stringify(missing)}${missing.includes('pickup') ? ' (nothing lay to be picked up inside the ring\'s line in the ticks ridden: said, no failure)' : ''}`);
    if (missing.includes('warning') || missing.includes('strike')) { failed = true; console.error(`ward flags still: ${name}: NO WARNING OR NO STRIKE inside the ring in ${WAY.search} ticks after the wall stood`); }
    if (errors.length) { failed = true; console.error(`ward flags still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    await context.close();
    writeFacts(false);
  }
  writeFacts(true);
  console.log(`ward flags still: ${version}, ${drawing}; the tree told ${TREE}; the pack's record ${pack.sha256}; captures ${captures.length}`);
} catch (e) {
  failed = true;
  console.error(`ward flags still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
/** The facts, written after every view (`complete` false until the last is ridden) so that a ride cut short leaves what it made named. */
function writeFacts(complete) {
  writeFileSync(at(`${OUT}/FACTS-ward-flags.json`), `${JSON.stringify({ complete, made: `node tests/world/floors/dev/ward-flags-still.mjs ${process.argv.slice(2).join(' ')}`, tree: TREE, treeSaidBy: 'the call (--tree); the script types no git', served, pack, browser: version, drawing, alpha: 1, seed, way: WAY,
    flat: Object.fromEntries(FLAT), theClosestRow: closest, theSettingsStart: zoomSet, views, ride: 'the page\'s own rider by inputs alone, the real rules; no state set by hand, no committed replay', playersRide: false,
    handSet: 'HAND-SET: the ride is no player\'s (tests/sim/cards/outside-rides.list.ts): a first ride\'s start with the level changed, the knight kept alive by the rules\' own test switch', failed, said, captures }, null, 1)}\n`);
}
