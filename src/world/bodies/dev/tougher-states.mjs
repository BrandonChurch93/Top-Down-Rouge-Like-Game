// A TOUGHER BODY UNDER A HIT, HELD IN THE ICE AND DYING, IN THE REAL LEVEL (the lead's order of Dec 7, 2026, 4:09 PM MT:
// "a tougher body under a hit (Flashing on, reduced, off), held in the ice of a freeze, and dying: does it keep its
// tougher look through each or fall to the first picture for a step?").
//
// A body with the word (Enemy.tougher) is handed its further picture by the scene (src/scenes/level/model.ts,
// pictureOf: the living, the dead, the ones that leave) and drawn from the part `<part>-tougher` by the bodies'
// painter (../further.ts), which lays the hit's shape, the ice and the death from that part's own keys. This probe
// plays two levels of land 1 by the rules themselves in the bodies' page, the game's own doors and lines (as
// tougher-level.mjs): the last level before the setting `tier2_from_level` (the plain bodies: the control) and the
// level it names (the tougher ones); the same seed, the page's own rider, the knight kept alive, with the starter
// that chills (--starter), so that the rules freeze bodies of the crowd.
//
// THE NOTE (dev.ts, statesOf, rideThroughStates): from the first tick a level holds a regular with a further picture
// the scene is asked its list on EVERY tick, three times, under the player's Flashing on, reduced and off; each draw
// of such a body is noted by the word of its body and the state its item says (flash, hit, held, heldFlash, dying,
// dyingHeld, spent, leaving, other), with the `picture` it carried and the part of every frame and made shape laid, and
// the draws that went `wrong` (a picture that is not the word's, or a frame of the other picture's part) are counted.
// THE STILLS: the first ride keeps, for each state the sheet shows, the tick a body in it stands well inside the view
// with the fewest others near it and, of equals, farthest from the knight (the
// effects of his blows hide a body under them); a second ride of the same seed goes to that tick, asks the scene whether the body
// is in that state there (it stops if not: the two rides are then not one), and cuts it at 100 percent; of a hit
// the same tick under Flashing on, reduced and off.
//
//   node src/world/bodies/dev/tougher-states.mjs [--window wide] [--within 700] [--starter longbow] [--ride round]
//        [--seed <n>] [--out out/work/bodies/tougher-states/<window>] [--levels <n,n>] [--counts]
//
// --levels: the levels of land 1 ridden, by their numbers, in the place of the last before the setting's and the
// setting's own (the mapper's row O1995: levels after it). --counts: the first ride alone, every draw noted, no still
// cut. Both are for assets-src/body-common/tougher-more-proof.py, whose record holds counts and no sheet.
//
// A run a window. It writes the stills and TOUGHER-STATES.json under --out; assets-src/body-common/
// tougher-states-proof.py reads the runs, stops where a draw went wrong, and makes the record and the one sheet.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const WINDOW = typeof a.window === 'string' ? a.window : 'wide';
const OUT = typeof a.out === 'string' ? a.out : `out/work/bodies/tougher-states/${WINDOW}`;
/** How long a level is ridden at most, in seconds of the rules' clock. The page's own, no number of the game. */
const WITHIN = typeof a.within === 'string' ? Number(a.within) : 700;
/** The seconds of the rules' clock one call of the page rides. The page's own. */
const LEG_S = 30;
const RIDE = a.ride === 'round' ? 'round' : 'meet';
const STARTER = typeof a.starter === 'string' ? a.starter : 'longbow';
/** The box cut round a body, in his radii each way. The page's own. */
const BOX_RADII = 4;
/** Other living bodies within this many L of a body count against its tick for a still. The page's own. */
const NEAR_L = 1;
/**
 * The states a still is kept of, and how far into each: a hit on its first ticks (the flag's), the ice's hold after
 * HELD_INTO ticks of it, a death between two shares of its clip. The page's own, no number of the game.
 */
const HELD_INTO = 30;
const SOUGHT = [
  { tag: 'flash', from: 0, to: 1 }, { tag: 'held', from: HELD_INTO, to: Infinity }, { tag: 'dying', from: 0.3, to: 0.6 },
  { tag: 'heldFlash', from: 0, to: Infinity }, { tag: 'dyingHeld', from: 0.3, to: 0.6 },
];
const FLASHINGS = ['on', 'reduced', 'off'];
const setting = (name) => JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'))[name].value;
const HZ = setting('sim_step_hz');
const FROM = setting('tier2_from_level');
const SEED = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed;
/** The levels land 1 holds, by the plan's table (src/data/levels.json), for --levels. */
const LAND_LEVELS = JSON.parse(readFileSync(at('src/data/levels.json'), 'utf8')).lands.find((l) => l.number === 1).levels.length;
/** The levels ridden, by their numbers in land 1: the last before the setting's and the setting's own unless --levels names others. */
const LEVELS = typeof a.levels === 'string' ? a.levels.split(',').map(Number) : [FROM - 1, FROM];
if (LEVELS.length === 0 || LEVELS.some((n) => !Number.isSafeInteger(n) || n < 1 || n > LAND_LEVELS)) { console.error(`bodies tougher states: --levels asks levels of land 1, 1 to ${LAND_LEVELS}, by a comma`); process.exit(1); }
/** --counts: no still is cut (no second ride). */
const COUNTS = Boolean(a.counts);

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const { width, height } = cfg.windows[WINDOW];
const row = pageRowOf(WINDOW);
const facts = {
  tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`,
  browser: version, drawing, page: 'Vite\'s dev server, not the built site', stepHz: HZ, tier2FromLevel: FROM, seed: SEED, ride: RIDE, starter: STARTER, keptAlive: true, window: WINDOW, width, height, capRow: row, within: WITHIN,
  boxRadii: BOX_RADII, nearL: NEAR_L, heldInto: HELD_INTO, sought: SOUGHT.map((s) => ({ ...s, to: Number.isFinite(s.to) ? s.to : null })), flashings: FLASHINGS, word: 'Enemy.tougher', landLevels: LAND_LEVELS, stills: !COUNTS, levels: [],
};
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}/src/world/bodies/dev/index.html`);
  await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
  await page.evaluate(() => window.bodiesDev.load());
  facts.marks = await page.evaluate(() => { window.bodiesDev.floorOn(); return window.bodiesDev.marksOn(); });
  facts.game = await page.evaluate(() => window.bodiesDev.gameOn());
  const say = (fn, ...rest) => page.evaluate(([f, r]) => window.bodiesDev[f](...r), [fn, rest]);
  const start = async (level) => { await say('ride', RIDE); await say('startRun', row, SEED, true, STARTER, level); };
  const rideLevel = async (level) => {
    // THE FIRST RIDE: every tick noted under the three words, the best tick of each state kept
    await start(level);
    const lines = await say('statesOf');
    if (lines.length === 0) throw new Error('the bodies name no regular with a further picture');
    const sought = lines.flatMap((l) => ['plain', 'tougher'].flatMap((word) => SOUGHT.map((s) => ({ look: l.look, word, tag: s.tag, from: s.from, to: Number.isFinite(s.to) ? s.to : Number.MAX_SAFE_INTEGER }))));
    let rode = null, watchedFrom = null, watched = 0;
    for (let s = LEG_S; ; s += LEG_S) {
      rode = await say('rideThroughStates', Math.min(s, WITHIN), sought, NEAR_L);
      if (watchedFrom === null) watchedFrom = rode.watchedFrom;
      watched += rode.watched;
      if (rode.end !== null || s >= WITHIN) break;
    }
    const said = await say('statesSaid');
    for (const [look, n] of Object.entries(said)) {
      for (const word of ['plain', 'tougher']) {
        const t = n.said.on[word];
        console.log(`bodies tougher states: ${WINDOW}, ${level}: ${look} ${word.toUpperCase()}, draws under Flashing on: ${Object.entries(t).map(([tag, v]) => `${tag} ${v.draws} (${v.bodies} bodies${v.wrong ? `, WRONG ${v.wrong}` : ''}${v.nothing ? `, nothing ${v.nothing}` : ''})`).join(', ')}`);
      }
    }
    // THE SECOND RIDE of the same seed: to each kept tick in turn, the body asked of the scene there, and cut
    const kept = COUNTS ? [] : Object.entries(said).flatMap(([look, n]) => Object.values(n.best).map((b) => ({ ...b, look }))).sort((p, q) => p.tick - q.tick);
    const stills = [];
    if (kept.length > 0) await start(level);
    for (const b of kept) {
      // half a tick short of the tick sought: the page steps until its tick is no less than seconds times the rate, and a
      // tick over the rate times the rate is not always that tick in a float (tests/world/bodies/ride-to-tick.test.ts)
      const there = await say('rideTo', (b.tick - 0.5) / HZ);
      if (there.tick !== b.tick) throw new Error(`${level}: the second ride stands at tick ${there.tick}, not at ${b.tick} (${there.end})`);
      await say('flashingIs', 'on');
      const now = await say('stateNow', b.id);
      if (!now || now.tag !== b.tag || now.word !== b.word || now.look !== b.look) throw new Error(`${level}: at tick ${b.tick} the second ride hands of body ${b.id} ${JSON.stringify(now)}, the first handed ${b.look} ${b.word} ${b.tag}: the two rides are not one`);
      const sd = Math.round(2 * BOX_RADII * b.radiusPx);
      const x = Math.min(width - sd, Math.max(0, Math.round(b.px - sd / 2))), y = Math.min(height - sd, Math.max(0, Math.round(b.py - sd / 2)));
      const files = {};
      for (const flashing of b.tag === 'flash' || b.tag === 'heldFlash' ? FLASHINGS : ['on']) {
        await say('flashingIs', flashing);
        const bytes = pngBytes(await say('cut', 0, x, y, sd, sd));
        const file = `${OUT}/${level}-${b.word}-${b.look}-${b.tag}-${flashing}.png`;
        writeFileSync(at(file), bytes);
        files[flashing] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
      }
      await say('flashingIs', 'on');
      stills.push({ look: b.look, word: b.word, tag: b.tag, level, id: b.id, tick: b.tick, picture: b.picture ?? null, into: b.into, of: b.of, near: b.near, farL: b.farL, x, y, side: sd, radiusPx: b.radiusPx, pxPerL: b.pxPerL, px: b.px, py: b.py, files });
      console.log(`bodies tougher states: ${WINDOW}, ${level}: still of ${b.look} ${b.word.toUpperCase()} ${b.tag} at tick ${b.tick}, id ${b.id}, ${b.near} other(s) within ${NEAR_L} L, ${b.farL.toFixed(1)} L from the knight`);
    }
    // the register as it was, before the next ride
    await say('statesOf');
    return { level, lines, rideStoodAtTick: rode.tick, runEnded: rode.end, watchedFrom, watchedTicks: watched, said, stills };
  };
  for (const n of LEVELS) facts.levels.push(await rideLevel(`LA1.${n}`));
  if (errors.length) { failed = true; console.error(`bodies tougher states: the page said: ${errors.join(' | ')}`); }
  await context.close();
  writeFileSync(at(`${OUT}/TOUGHER-STATES.json`), JSON.stringify(facts, null, 1) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
