// THE TOUGHER FORM IN THE REAL LEVEL, BODY BY BODY (the mapper's rows O1438 and O1426; the lead's order of Dec 7,
// 2026, 3:28 PM MT: "your proof that a tougher body is drawn with its further picture in the game on the computer
// and the upright phone at true size, one sheet").
//
// From the level the setting `tier2_from_level` names the tougher forms arrive BY THE CLOCK, one learned role at a
// time beside plain ones (src/sim/director/tier.ts); each body carries its own word (Enemy.tougher), the scene hands
// a body with the word its further picture (src/scenes/level/model.ts, pictureOf) and the bodies' painter draws it
// from the part `<part>-tougher` (../index.ts, PAINTED, `further`). This probe plays levels of land 1 by the rules
// themselves in the bodies' page, the game's own doors and lines (dev.ts, load: installBodies; gameOn: the effects,
// the knight, the great bodies; the page's own painters of paint('on') are NOT named: they draw a body's first part
// whatever picture its item carries): the last level before that setting, and from the level it names upward
// (--upto) until each regular with a further picture was met with the word; the same seed, the page's own rider,
// the knight kept alive. A level is ridden ONCE from its start: to the first tick a living body of such a look
// WITHOUT the word stands well inside the view, and to the first tick one WITH the word does (dev.ts, rideToWords;
// nothing is drawn on the way). On each such tick a still of that body is cut at 100 percent, and that picture and
// one for each of the steps after it are drawn under a note round the register's own painter (dev.ts, partsOf),
// which writes down, by the word of the body each item names, the part of every frame it lays and the `picture`
// the item carried, and counts the draws whose picture is not the word's.
//
// No judged ride of a level of the tougher tier stands in judged/: the ride is the page's own, made anew each run
// from the seed (fixed step, seeded; no clock of the wall).
//
//   node src/world/bodies/dev/tougher-level.mjs [--window wide] [--within 600] [--upto <level>] [--ride round]
//        [--only <look>] [--seed <n>] [--out out/work/bodies/tougher-level/<window>]
//
// A run a window. It writes the stills and TOUGHER-LEVEL.json under --out; assets-src/body-common/
// tougher-level-proof.py reads the runs of the computer and the upright phone, stops where a drawn picture does
// not agree with the word of its body, and makes the record and the one sheet.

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
const OUT = typeof a.out === 'string' ? a.out : `out/work/bodies/tougher-level/${WINDOW}`;
/** How long a level is ridden at most, in seconds of the rules' clock. The page's own, no number of the game. */
const WITHIN = typeof a.within === 'string' ? Number(a.within) : 600;
/**
 * The page's rider goes at the giant or boss of a fight's ring (dev.ts, inputs: the meeting rider), so that the fight
 * is won and the wave's clock goes on to the level's later minutes: a role turns tougher by the minute of that clock.
 * --ride round: the slow round of the first measure, on which a level may stand in its first fight's ring to the end.
 */
const RIDE = a.ride === 'round' ? 'round' : 'meet';
/** The box cut round a body, in his radii each way; and how many steps after the still are drawn for the note. The page's own. */
const BOX_RADII = 4;
/** The field cut round a body with the word, in his radii each way (never more than the window): where he stands in the game. The page's own. */
const FIELD_RADII = 12;
const AFTER = 12;
const setting = (name) => JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'))[name].value;
const HZ = setting('sim_step_hz');
const FROM = setting('tier2_from_level');
const ONLY = typeof a.only === 'string' ? a.only : null;
const SEED = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed;
/** The last level a look's word is sought in (land 1's, by its number): the setting's own unless --upto names a later one. */
const UPTO = typeof a.upto === 'string' ? Number(a.upto) : FROM;
if (!Number.isSafeInteger(UPTO) || UPTO < FROM) { console.error(`bodies tougher level: --upto asks a level from ${FROM} on`); process.exit(1); }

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
  browser: version, drawing, page: 'Vite\'s dev server, not the built site', stepHz: HZ, tier2FromLevel: FROM, upto: UPTO, seed: SEED, only: ONLY, ride: RIDE, window: WINDOW, width, height, capRow: row, within: WITHIN, after: AFTER, word: 'Enemy.tougher', levels: {},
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
  /**
   * One ride of a level from its start: each of the sought (a look, a form, the body's word) to its first tick well
   * inside the view, a still and the steps after it drawn there; the ride ends when every one was met, at --within
   * seconds of the rules' clock, or with the run.
   */
  const rideLevel = async (level, words) => {
    await say('ride', RIDE);
    await say('startRun', row, SEED, true, null, level);
    const lines = (await say('partsOf')).filter((l) => ONLY === null || l.look === ONLY);
    if (lines.length === 0) throw new Error(ONLY === null ? 'the bodies name no regular with a further picture' : `the bodies name no regular "${ONLY}" with a further picture`);
    let left = lines.flatMap((l) => words.filter((w) => w.looks === null || w.looks.includes(l.look)).map((w) => ({ look: l.look, form: l.form, word: w.word })));
    const stills = [];
    let rode = null;
    while (left.length > 0) {
      rode = await say('rideToWords', WITHIN, left);
      if (!rode.found) break;
      const f = rode.found;
      left = left.filter((s) => !(s.look === f.look && s.word === f.word));
      // the still: the first tick he stands well inside the view, as the game draws it
      await say('show', 0);
      const crowd = await say('crowdNow');
      const now = await say('wordsNow');
      const body = crowd.bodies.find((b) => b.id === f.id);
      if (!body) throw new Error(`${level}: ${f.look} (${f.word}), id ${f.id}, stands well inside the view at tick ${f.tick} and is not of the crowd in it`);
      const sd = Math.round(2 * BOX_RADII * body.radiusPx);
      const x = Math.min(width - sd, Math.max(0, Math.round(body.px - sd / 2))), y = Math.min(height - sd, Math.max(0, Math.round(body.py - sd / 2)));
      const bytes = pngBytes(await say('cut', 0, x, y, sd, sd));
      const name = `${OUT}/${level}-${f.word}-${f.look}.png`;
      writeFileSync(at(name), bytes);
      // the field round him on the same tick, at 100 percent: the still's box is the middle of it unless the window's edge is near
      const fw = Math.min(width, Math.round(2 * FIELD_RADII * body.radiusPx)), fh = Math.min(height, Math.round(2 * FIELD_RADII * body.radiusPx));
      const fx = Math.min(width - fw, Math.max(0, Math.round(body.px - fw / 2))), fy = Math.min(height - fh, Math.max(0, Math.round(body.py - fh / 2)));
      const wide = pngBytes(await say('cut', 0, fx, fy, fw, fh));
      const field = { file: `${OUT}/${level}-${f.word}-${f.look}-field.png`, sha256: createHash('sha256').update(wide).digest('hex'), x: fx, y: fy, w: fw, h: fh };
      writeFileSync(at(field.file), wide);
      stills.push({ look: f.look, form: f.form, word: f.word, level, id: body.id, tick: crowd.tick, waveS: now.waveS, file: name, sha256: createHash('sha256').update(bytes).digest('hex'), x, y, side: sd, radiusPx: body.radiusPx, pxPerL: crowd.pxPerL, px: body.px, py: body.py, field, beside: now.inView, heldThen: now.held });
      console.log(`bodies tougher level: ${WINDOW}, ${level}: ${f.look} ${f.word.toUpperCase()}: first well inside the view at tick ${f.tick} (the wave's clock at ${now.waveS.toFixed(1)} s), id ${f.id}; regulars in the view then: ${now.inView.plain} plain, ${now.inView.tougher} tougher`);
      // and the steps after it, a picture each, for the note (the same ride: the word's first tick is still watched)
      for (let k = 1; k <= AFTER; k++) {
        // half a tick short of the tick sought: a tick over the rate times the rate is not always that tick in a float (tests/world/bodies/ride-to-tick.test.ts)
        const on = await say('rideToWords', (f.tick + k - 0.5) / HZ, []);
        await say('show', 0);
        if (on.end) break;
      }
    }
    const end = await say('rideToWords', 0, left);
    const notFound = [];
    for (const s of left) {
      const u = { ...s, level, withinS: WITHIN, rideStoodAtTick: end.tick, waveS: end.waveS, runEnded: rode ? rode.end : null, heldThen: end.held[`${s.look} ${s.word}`], formsThen: await say('formsOf', s.look) };
      notFound.push(u);
      console.log(`bodies tougher level: ${WINDOW}, ${level}: ${s.look} ${s.word.toUpperCase()}: NEVER well inside the view (the ride stands at tick ${u.rideStoodAtTick}, the wave's clock at ${u.waveS.toFixed(1)} s${u.runEnded ? `, the run ended: ${u.runEnded}` : ''}; the level then holds ${u.heldThen} such, forms of him ${JSON.stringify(u.formsThen)})`);
    }
    const said = Object.fromEntries(Object.entries(await say('partsSaid')).filter(([look]) => lines.some((l) => l.look === look)));
    // the register as it was, before the next ride
    await say('partsOf');
    return { level, lines, said, stills, notFound, wordHeld: end.wordHeld, rideStoodAtTick: end.tick, waveS: end.waveS };
  };
  // the last level before the setting's: every such look without the word; and the first tick any body carried it (none)
  facts.levels.first = await rideLevel(`LA1.${FROM - 1}`, [{ word: 'plain', looks: null }, { word: 'tougher', looks: null }]);
  // from the setting's level upward: both words of each look whose word was not met yet
  facts.levels.tougher = [];
  let owed = facts.levels.first.lines.map((l) => l.look);
  for (let n = FROM; n <= UPTO && owed.length > 0; n++) {
    const lv = await rideLevel(`LA1.${n}`, [{ word: 'plain', looks: owed }, { word: 'tougher', looks: owed }]);
    facts.levels.tougher.push(lv);
    owed = owed.filter((look) => !lv.stills.some((s) => s.look === look && s.word === 'tougher'));
  }
  facts.owed = owed;
  if (errors.length) { failed = true; console.error(`bodies tougher level: the page said: ${errors.join(' | ')}`); }
  await context.close();
  writeFileSync(at(`${OUT}/TOUGHER-LEVEL.json`), JSON.stringify(facts, null, 1) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
