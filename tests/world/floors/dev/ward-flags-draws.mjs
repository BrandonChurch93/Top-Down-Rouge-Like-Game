// A PROBE of ROW O1565 of work/OWED.md, after the STOP of the sheet (Dec 13, 2026): IS ONE STATE ONE PICTURE AT
// EVERY DRAW? The sheet's check found px, where a listed look of the knight's lies over a danger mark, that answer
// to the five flat grounds of ward-flags-still.mjs by no one law. Every still of that script is the first of two
// draws of its ground (groundBare, png, show). This script tells what it is NOT: it makes no still and no sheet,
// it turns no file of the game or of the page, it cures nothing.
// THE RIDE is ward-flags-still.mjs's own, line for line, for ONE view that is not a closer one, read from the facts
// that script wrote (FACTS-ward-flags.json: the seed, the way, the level, where the knight waits; nothing of them is
// typed here). The files served and the pack's record must be the bytes the facts name, or it ends with 3.
// AT EVERY CAPTURE of that view (the same test of the state, tick by tick) the SEVEN stills are made again as that
// script makes them (ROW R: game, black, dim, grey, pale, white, game; fourteen draws) and each sum is held against
// the facts' own. A capture at another tick than the facts' is said and ends the ride (exit 1).
// AT THE LAST CAPTURE of the view alone (so that nothing is drawn more than the stills script drew before it), after
// row R, the same state is drawn on, nothing ridden between:
//   ROW A  the game's own ground, EIGHT draws in a row (png alone), nothing turned between;
//   ROW B  the flat grey laid once, then EIGHT draws in a row (png alone);
//   ROW C  the flat grey laid anew before each of FOUR draws (groundBare, png);
//   ROW D  the flat grey FOUR times as the stills script's own pair (groundBare, png, show);
//   ROW E  SIX pairs: dim, grey, pale, grey, black, grey (does a grey answer to what was drawn before it?);
//   ROW G  the game's own ground once more, a pair (does it turn back?).
// Of every picture the sha256 of its PNG bytes is kept, and the bytes are let go: NO PICTURE IS WRITTEN.
// The sums: 7 a capture in row R, and 8 + 8 + 4 + 4 + 6 + 1 at the last capture. The draws: 14 a capture in row R,
// and 8 + 8 + 4 + 8 + 12 + 2 at the last capture.
// WHAT IS HELD (each said in a line, and in the text it writes):
//   R: each of its sums is the facts' own for that word            (the ride and the drawing are made again)
//   A: its eight are one sum, the facts' own of the game            (one state, one picture at every draw)
//   B, C, D and the three greys of E: one sum each row, and all of them the facts' own of the grey
//   G: the facts' own of the game
// Exit 0: all held. Exit 1: one or more not held: A FIND, said row by row, no fault of the run. Exit 2: an error of
// the page or of the ride. Exit 3: the facts, the files served or the pack are not as asked.
// FIRST, before the browser: the check itself is shown a pair that differs and must say no (or exit 4).
//   node tests/world/floors/dev/ward-flags-draws.mjs --tree <the full sha of the tree it rides on>
//   --view ipad     the one view (a view of the facts, not a closer one)
//   --facts file    the facts of the stills      --out dir    where the one text goes
// It starts a Vite server on 127.0.0.1 (no build of the game; Vite's own cache under out/work/floors/.vite-block, as
// the stills script's) and the build's own browser (tools/browser.mjs, software drawing unless --gpu). It writes
// ONE text, SUMS-ward-flags-draws.json, under --out (out/ is git-ignored). It reads no clock and no random number.
// No number of the game is typed: what is typed here is how often a row draws, the maker's patience.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const TREE = typeof a.tree === 'string' ? a.tree : '';
if (!/^[0-9a-f]{40}$/.test(TREE)) { console.error('ward flags draws: name the tree, --tree <its full sha>'); process.exit(3); }
const FACTS = typeof a.facts === 'string' ? a.facts : 'out/work/floors/ward-flags/FACTS-ward-flags.json';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/ward-flags-draws';
const TEXT = `${OUT}/SUMS-ward-flags-draws.json`;
const NAME = typeof a.view === 'string' ? a.view : 'ipad';
const PAGE = '/tests/world/floors/dev/block.html';
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
/** How often a row draws: the maker's patience, no number of the game. */
const ROWS = { inARow: 8, anew: 4 };
/** Row E, by the facts' own words of the flats. */
const ROW_E = ['dim', 'grey', 'pale', 'grey', 'black', 'grey'];
const GREY = 'grey';
const ALL = ['warning', 'strike', 'pickup'];
const LEVELS = 'src/data/levels.json';

/** THE CHECK of every row: true where each sum of the list is the one wanted at its place. */
const sameAs = (sums, want) => sums.length > 0 && sums.length === want.length && sums.every((s, i) => s === want[i]);
// A FAILING ASSERT FIRST: a list that differs in one place must be refused, a list that does not must pass.
if (sameAs([sha('a'), sha('b')], [sha('a'), sha('a')]) || !sameAs([sha('a'), sha('a')], [sha('a'), sha('a')])) { console.error('ward flags draws: THE CHECK DOES NOT TELL two sums apart'); process.exit(4); }
console.log('ward flags draws: the check, shown a list that differs in one place, says no; shown one that does not, says yes');

if (!existsSync(at(FACTS))) { console.error(`ward flags draws: ${FACTS} does not lie on this seat`); process.exit(3); }
if (existsSync(at(TEXT))) { console.error(`ward flags draws: ${TEXT} stands already: a run's text is not written over`); process.exit(3); }
const facts = JSON.parse(readFileSync(at(FACTS), 'utf8'));
if (facts.complete !== true || facts.failed !== false) { console.error(`ward flags draws: ${FACTS} is not of a whole ride that held (complete ${facts.complete}, failed ${facts.failed})`); process.exit(3); }
if (facts.tree !== TREE) { console.error(`ward flags draws: the facts are of the tree ${facts.tree}, not of ${TREE}`); process.exit(3); }
const view0 = facts.views.find((v) => v.name === NAME);
if (!view0 || view0.closer) { console.error(`ward flags draws: "${NAME}" is no view of the facts that is not a closer one`); process.exit(3); }
if (view0 !== facts.views[0]) { console.error(`ward flags draws: "${NAME}" is not the first view of the facts (the ride of a later view looks for less: not written here)`); process.exit(3); }
const theirs = facts.captures.filter((c) => c.viewName === NAME);
if (!theirs.length) { console.error(`ward flags draws: the facts hold no capture of "${NAME}"`); process.exit(3); }
for (const f of Object.keys(facts.served)) if (sha(readFileSync(at(f))) !== facts.served[f]) { console.error(`ward flags draws: ${f} is not the bytes the facts name`); process.exit(3); }
if (sha(readFileSync(at(facts.pack.record))) !== facts.pack.sha256) { console.error(`ward flags draws: ${facts.pack.record} is not the bytes the facts name`); process.exit(3); }
const PACKS = facts.pack.asked;
const seed = facts.seed;
const WAY = { ...facts.way };
const where = theirs[0].at;
const number = theirs[0].levelNumber;
const FLAT = Object.entries(facts.flat);
const rgbOf = Object.fromEntries(FLAT);
if (!(GREY in rgbOf) || !ROW_E.every((w) => w in rgbOf)) { console.error('ward flags draws: the facts name no such flat as a row asks for'); process.exit(3); }
/** What is to be made, counted from the rows themselves: row R at every capture (the flats and the game twice), the six rows at the last. */
const PAIR = 2;
const GAME_TWICE = 2;
const TO_MAKE = {
  sums: theirs.length * (FLAT.length + GAME_TWICE) + ROWS.inARow + ROWS.inARow + ROWS.anew + ROWS.anew + ROW_E.length + 1,
  draws: theirs.length * (FLAT.length + GAME_TWICE) * PAIR + ROWS.inARow + ROWS.inARow + ROWS.anew + ROWS.anew * PAIR + ROW_E.length * PAIR + PAIR,
};
console.log(`ward flags draws: to be made: sums ${TO_MAKE.sums}, draws ${TO_MAKE.draws} (the facts hold ${theirs.length} captures of "${NAME}")`);

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/floors/dev/block.html'] },
  cacheDir: at('out/work/floors/.vite-block'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let code = 0;
const rows = [];
const notHeld = [];
let ended = 'the search was ridden out';

try {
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
  const lordRow = JSON.parse(readFileSync(at(LEVELS), 'utf8')).lands[0].levels.find((l) => l.level === number)?.fights.find((x) => x.lord === true);
  if (!lordRow) throw new Error(`level ${number} of the first land holds no lord's fight in ${LEVELS}`);
  if (typeof WAY.untilS !== 'number') throw new Error('the facts\' way names no end of the ride (untilS)');
  const started = await page.evaluate(([s, n]) => window.blockDev.startRun('computer', s, n), [seed, number]);
  const door = await page.evaluate(([b]) => window.blockDev.world(b, '', true), [PACKS]);
  if (!door.ready || !door.stood) throw new Error(`the pack did not stand: ${JSON.stringify(door)}`);
  console.log(`ward flags draws: ${NAME}: ${width}x${height}; ${started.level} (level ${number} of the first land, the facts' own), seed ${seed}, kept alive ${started.keptAlive}; the pack stood from ${PACKS}, faults ${JSON.stringify(door.faults)}`);
  const ringNow = () => page.evaluate(() => window.blockDev.ringNow());
  const fight = () => page.evaluate(() => window.blockDev.fight());
  const ride = (n, to) => page.evaluate(([w, an, k, u, t]) => window.blockDev.rideFight(w, an, 'ticks', k, u, undefined, t ?? undefined), [WAY.awayL, WAY.angle, n, WAY.untilS, to]);
  // The three ways a picture is asked for; each answers the sha256 of its PNG bytes, and the bytes are let go.
  const lay = (word) => page.evaluate((c) => window.blockDev.groundBare(c), word === 'game' ? null : rgbOf[word]);
  const draw = async () => sha(pngBytes(await page.evaluate(() => window.blockDev.png(1))));
  const pair = async (word) => { await lay(word); const s = await draw(); await page.evaluate(() => window.blockDev.show(1)); return s; };
  /** `each`: how many draws stand behind one sum of the row (1: png alone; 2: png and show). */
  const row = (k, tick, name, how, each, words, sums, want) => {
    const held = sameAs(sums, want);
    const one = new Set(sums).size === 1;
    rows.push({ capture: k, tick, row: name, how, drawsASum: each, words, sums, theFactsOwn: want, held, oneSum: one });
    if (!held) notHeld.push(`capture ${k} row ${name}`);
    console.log(`ward flags draws: capture ${k} at tick ${tick}, ROW ${name} (${how}): ${held ? 'HELD' : 'NOT HELD'}; ${one ? 'one sum' : `${new Set(sums).size} sums`}`);
    sums.forEach((s, i) => console.log(`ward flags draws:   ${name}${i + 1} ${words[i]} ${s} ${s === want[i] ? 'the facts\' own' : `NOT the facts' own ${want[i]}`}`));
  };
  // THE RIDE, ward-flags-still.mjs's own: past the level's other fights, until the LORD'S own fight is under way.
  const lords = (x) => x.phase !== null || x.card !== null || x.step !== null;
  let rode = { end: 'ticks' };
  let r = null;
  let f = await fight();
  while (rode.end === 'ticks' && !lords(f)) {
    rode = await ride(30, null);
    f = await fight();
  }
  r = await ringNow();
  if (!lords(f) || r === null) throw new Error(`the lord's fight was not reached by ${WAY.untilS} s of the rules' ticks: ${JSON.stringify(rode)}; ${JSON.stringify(f)}`);
  console.log(`ward flags draws: THE LORD'S ring at tick ${f.tick}: ${f.stage}, ring ${r.x.toFixed(2)}, ${r.y.toFixed(2)} r ${r.r}, ${r.locked ? 'LOCKED' : 'not locked'}`);
  const toOf = (ring) => (where === 'top' ? { x: 0, y: -(ring.r - WAY.insideL) } : where === 'bottom' ? { x: 0, y: ring.r - WAY.insideL } : { x: 0, y: 0 });
  const got = new Set();
  let stoodAt = null;
  let k = 0;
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
      const lying = [...on.gems, ...on.coins, ...on.pickups, ...on.chests].filter(inRing);
      const holds = { warning: tells.length > 0, strike: lives.length > 0, pickup: lying.length > 0 };
      const fresh = ALL.filter((w) => holds[w] && !got.has(w));
      if (fresh.length) {
        k++;
        const c = theirs[k - 1];
        if (!c || c.tick !== f.tick) { code = 1; ended = `NOT THE FACTS' TICK: capture ${k} stands at tick ${f.tick}, the facts' at ${c ? c.tick : 'none'}`; notHeld.push(`capture ${k}: the tick`); break; }
        const own = (word) => c.stills[word].sha256;
        // ROW R: the seven, as the stills script makes them.
        const wordsR = ['game', ...FLAT.map(([w]) => w), 'game'];
        const sumsR = [];
        for (const w of wordsR) sumsR.push(await pair(w));
        // The stills script reads the view here, after its seventh still (its l.165): the same call at the same place, its answer not kept.
        await page.evaluate(() => window.blockDev.viewNow());
        row(k, f.tick, 'R', 'the seven stills made again: groundBare, png, show', PAIR, wordsR, sumsR, wordsR.map(own));
        if (k === theirs.length) {
          const times = (n, w) => Array.from({ length: n }, () => w);
          // ROW A: the game's ground stands (row R ended with it); eight draws in a row.
          const sumsA = [];
          for (let i = 0; i < ROWS.inARow; i++) sumsA.push(await draw());
          row(k, f.tick, 'A', 'the game\'s ground, png alone, nothing turned between', 1, times(ROWS.inARow, 'game'), sumsA, times(ROWS.inARow, own('game')));
          // ROW B: the grey laid once; eight draws in a row.
          await lay(GREY);
          const sumsB = [];
          for (let i = 0; i < ROWS.inARow; i++) sumsB.push(await draw());
          row(k, f.tick, 'B', 'the grey laid once, png alone', 1, times(ROWS.inARow, GREY), sumsB, times(ROWS.inARow, own(GREY)));
          // ROW C: the grey laid anew before each draw.
          const sumsC = [];
          for (let i = 0; i < ROWS.anew; i++) { await lay(GREY); sumsC.push(await draw()); }
          row(k, f.tick, 'C', 'the grey laid anew before each: groundBare, png', 1, times(ROWS.anew, GREY), sumsC, times(ROWS.anew, own(GREY)));
          // ROW D: the grey as the stills script's own pair.
          const sumsD = [];
          for (let i = 0; i < ROWS.anew; i++) sumsD.push(await pair(GREY));
          row(k, f.tick, 'D', 'the grey as the stills script\'s pair: groundBare, png, show', PAIR, times(ROWS.anew, GREY), sumsD, times(ROWS.anew, own(GREY)));
          // ROW E: a grey after a dim, after a pale, after a black.
          const sumsE = [];
          for (const w of ROW_E) sumsE.push(await pair(w));
          row(k, f.tick, 'E', 'pairs in this order: groundBare, png, show', PAIR, ROW_E, sumsE, ROW_E.map(own));
          // ROW G: the game's ground once more.
          row(k, f.tick, 'G', 'the game\'s ground once more, a pair: groundBare, png, show', PAIR, ['game'], [await pair('game')], [own('game')]);
        }
        for (const w of ALL) if (holds[w]) got.add(w);
        if (k === theirs.length) { ended = 'every capture of the facts is made again'; break; }
      }
    }
    const q = await ride(1, toOf(r));
    if (q.end !== 'ticks') { ended = `the ride ended (${q.end}) at tick ${f.tick}`; break; }
  }
  if (k !== theirs.length) { if (code === 0) code = 2; console.error(`ward flags draws: ${k} of the facts' ${theirs.length} captures were reached: ${ended}`); }
  if (errors.length) { code = 2; console.error(`ward flags draws: errors of the page: ${errors.join(' | ')}`); }
  await context.close();
  if (code === 0 && notHeld.length) code = 1;
} catch (e) {
  code = 2;
  console.error(`ward flags draws: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
const draws = rows.reduce((n, x) => n + x.sums.length * x.drawsASum, 0);
const sums = rows.reduce((n, x) => n + x.sums.length, 0);
if ((code === 0 || code === 1) && (sums !== TO_MAKE.sums || draws !== TO_MAKE.draws) && !ended.startsWith('NOT THE FACTS')) { code = 2; console.error(`ward flags draws: made sums ${sums}, draws ${draws}: NOT what was to be made`); }
mkdirSync(at(OUT), { recursive: true });
writeFileSync(at(TEXT), `${JSON.stringify({ made: `node tests/world/floors/dev/ward-flags-draws.mjs ${process.argv.slice(2).join(' ')}`, tree: TREE, treeSaidBy: 'the call (--tree); the script types no git', theFacts: FACTS, theFactsSha256: sha(readFileSync(at(FACTS))),
  browser: version, drawing, view: NAME, seed, way: WAY, at: where, levelNumber: number, howOften: ROWS, rowE: ROW_E, ended, exit: code, toMake: TO_MAKE, sums, draws,
  notHeld, playersRide: false, handSet: facts.handSet, pictures: 'none is written: of each picture the sha256 of its PNG bytes alone', rows }, null, 1)}\n`);
console.log(`ward flags draws: ${version}, ${drawing}; the tree told ${TREE}; ${ended}; made: sums ${sums}, draws ${draws}; NOT HELD ${JSON.stringify(notHeld)}`);
console.log(`ward flags draws: ${TEXT} written; exit ${code}`);
process.exit(code);
