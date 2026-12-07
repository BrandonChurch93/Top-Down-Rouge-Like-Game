// THE TOUGHER FORM IN THE REAL LEVEL (the mapper's row O1438 and O1426; the bodies' NOT RUN of Dec 6, 2026, 12:56 PM
// MT: "the real level at a level of the tougher tier (the sheet is of the page's stills)").
//
// From the level the setting `tier2_from_level` names, the scene hands a regular its further picture (src/scenes/
// level/model.ts, pictureOf) and the bodies' painter draws it from the part `<part>-tougher` (../index.ts, PAINTED,
// `further`). This probe plays two levels of land 1 by the rules themselves in the bodies' page, the game's own
// doors and lines (dev.ts, load: installBodies; gameOn: the effects, the knight, the great bodies; the page's own
// painters of paint('on') are NOT named: they draw a body's first part whatever picture its item carries): the last level before that setting and the level it names,
// the same seed, the page's own rider, the knight kept alive. For each regular with a further picture the level is
// ridden from its start to the first tick such a body stands well inside the view (dev.ts, rideToSeen; nothing
// is drawn on the way); on that tick a still of him is cut at 100 percent, and that
// picture and one for each of the steps after it are drawn under a note round the register's own painter (dev.ts,
// partsOf), which writes down the part of every frame it lays for such a regular and the `picture` its item carried.
//
// No judged ride of a level of the tougher tier stands in judged/: the ride is the page's own, made anew each run
// from the seed (fixed step, seeded; no clock of the wall).
//
//   node src/world/bodies/dev/tougher-level.mjs [--within 600] [--window phoneUpright] [--out out/work/bodies/tougher-level]
//        [--only <look>] [--seed <n>] [--seeds <n,n,...>]
//
// ANOTHER SEED (the lead's word of Dec 6, 2026, 5:20 PM MT: "The Herald by another seed or a longer ride"; on the
// showcase's seed no living regular Herald stood well inside the view in 600 s of either level): --only names one
// look and the others are not ridden; --seed plays both levels on that seed; --seeds tries each seed of the list in
// its order, the tougher level first, and takes the first on which both levels show him (every seed tried is
// written down with what it met and, where it met none, the forms of him the level then held).
//
// It writes the stills and TOUGHER-LEVEL.json under --out; assets-src/body-common/tougher-level-proof.py reads
// them, stops where the two levels do not say what the plan says, and makes the record and the sheet.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/tougher-level';
const WINDOW = typeof a.window === 'string' ? a.window : 'phoneUpright';
/** How long a level is ridden at most for a body's first sight, in seconds of the rules' clock. The page's own, no number of the game. */
const WITHIN = typeof a.within === 'string' ? Number(a.within) : 600;
/**
 * --ride meet: the page's rider goes at the giant or boss of a fight's ring (dev.ts, inputs: the meeting rider), so that
 * the fight is won and the wave's clock goes on to the level's later minutes. On the slow round (the default, the
 * first measure's own ride) a level may stand in its first fight's ring to the end, and a body of a later minute
 * never comes: the Warhorn Herald of land 1's levels 5 and 6 rides one row of the minute pattern alone, late.
 */
const RIDE = a.ride === 'meet' ? 'meet' : 'round';
/** The box cut round a body, in his radii each way; and how many steps after the still are drawn for the note. The page's own. */
const BOX_RADII = 4;
const AFTER = 12;
const setting = (name) => JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'))[name].value;
const HZ = setting('sim_step_hz');
const FROM = setting('tier2_from_level');
const ONLY = typeof a.only === 'string' ? a.only : null;
const SEEDS = typeof a.seeds === 'string' ? a.seeds.split(',').map(Number) : null;
if (SEEDS && (!ONLY || SEEDS.some((n) => !Number.isSafeInteger(n)))) { console.error('bodies tougher level: --seeds asks whole numbers and --only <look>'); process.exit(1); }
let SEED = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed;
/** Land 1's two levels, by the rules' own names of them (RunStart.level): the last of the first tier and the first of the tougher. */
const LEVELS = [{ tier: 'first', level: `LA1.${FROM - 1}` }, { tier: 'tougher', level: `LA1.${FROM}` }];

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
  browser: version, drawing, page: 'Vite\'s dev server, not the built site', stepHz: HZ, tier2FromLevel: FROM, seed: SEED, only: ONLY, ride: RIDE, window: WINDOW, width, height, capRow: row, within: WITHIN, after: AFTER, levels: {},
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
  if (SEEDS) {
    // the first seed of the list on which both levels show him; nothing is drawn on the way
    facts.seedsTried = [];
    let got = null;
    for (const seed of SEEDS) {
      const met = {};
      let both = true;
      for (const { level } of [...LEVELS].reverse()) {
        await page.evaluate(([r, s, lv, rd]) => { window.bodiesDev.ride(rd); window.bodiesDev.startRun(r, s, true, null, lv); }, [row, seed, level, RIDE]);
        const line = (await page.evaluate(() => window.bodiesDev.partsOf())).find((l) => l.look === ONLY);
        if (!line) throw new Error(`the bodies name no regular "${ONLY}" with a further picture`);
        const rode = await page.evaluate(([w, l, f]) => window.bodiesDev.rideToSeen(w, l, f), [WITHIN, line.look, line.form]);
        met[level] = rode.found ? { tick: rode.found.tick } : { tick: null, rideStoodAtTick: rode.tick, waveS: rode.waveS, runEnded: rode.end, formsThen: await page.evaluate((l) => window.bodiesDev.formsOf(l), ONLY) };
        await page.evaluate(() => window.bodiesDev.partsOf());
        console.log(`bodies tougher level: seed ${seed}, ${level}: ${ONLY}: ${rode.found ? `met at tick ${rode.found.tick}` : `NOT met in ${WITHIN} s (the ride stood at tick ${rode.tick}, the wave's clock at ${rode.waveS} s${rode.end ? `, the run ended: ${rode.end}` : ''}; forms of him then: ${JSON.stringify(met[level].formsThen)})`}`);
        if (!rode.found) { both = false; break; }
      }
      facts.seedsTried.push({ seed, met });
      if (both) { got = seed; break; }
    }
    if (got === null) {
      writeFileSync(at(`${OUT}/SEEDS-TRIED.json`), JSON.stringify(facts, null, 1) + '\n');
      throw new Error(`no seed of ${SEEDS.join(', ')} shows ${ONLY} in both levels within ${WITHIN} s (written: ${OUT}/SEEDS-TRIED.json)`);
    }
    SEED = got;
    facts.seed = SEED;
  }
  for (const { tier, level } of LEVELS) {
    const said = {}, stills = [], rides = [];
    let lines = [];
    // a ride for each regular with a further picture: from the level's start to the first card he plays whole
    for (let n = 0; n === 0 || n < lines.length; n++) {
      await page.evaluate(([r, s, lv, rd]) => { window.bodiesDev.ride(rd); window.bodiesDev.startRun(r, s, true, null, lv); }, [row, SEED, level, RIDE]);
      lines = (await page.evaluate(() => window.bodiesDev.partsOf())).filter((l) => ONLY === null || l.look === ONLY);
      if (lines.length === 0) throw new Error(ONLY === null ? 'the bodies name no regular with a further picture' : `the bodies name no regular "${ONLY}" with a further picture`);
      const line = lines[n];
      const rode = await page.evaluate(([w, l, f]) => window.bodiesDev.rideToSeen(w, l, f), [WITHIN, line.look, line.form]);
      rides.push({ look: line.look, found: rode.found, tick: rode.tick, waveS: rode.waveS, end: rode.end, held: rode.held });
      if (rode.found) {
        // the still: the first tick he stands well inside the view, as the game draws it
        await page.evaluate(() => { window.bodiesDev.show(0); });
        const crowd = await page.evaluate(() => window.bodiesDev.crowdNow());
        const body = crowd.bodies.find((b) => b.id === rode.found.id);
        if (body) {
          const sd = Math.round(2 * BOX_RADII * body.radiusPx);
          const x = Math.min(width - sd, Math.max(0, Math.round(body.px - sd / 2))), y = Math.min(height - sd, Math.max(0, Math.round(body.py - sd / 2)));
          const bytes = pngBytes(await page.evaluate(([bx, by, w]) => window.bodiesDev.cut(0, bx, by, w, w), [x, y, sd]));
          const name = `${OUT}/${tier}-${line.look}.png`;
          writeFileSync(at(name), bytes);
          stills.push({ look: line.look, form: line.form, id: body.id, tick: crowd.tick, file: name, sha256: createHash('sha256').update(bytes).digest('hex'), x, y, side: sd, radiusPx: body.radiusPx, pxPerL: crowd.pxPerL });
        }
        // and the steps after it, a picture each, for the note
        for (let k = 1; k <= AFTER; k++) await page.evaluate((t) => { window.bodiesDev.rideTo(t); window.bodiesDev.show(0); }, (rode.found.tick + k) / HZ);
      }
      const note = (await page.evaluate(() => window.bodiesDev.partsSaid()))[line.look];
      said[line.look] = note;
      console.log(`bodies tougher level: ${level} (${tier}): ${line.look}: ${rode.found ? `first well inside the view at tick ${rode.found.tick} (${(rode.found.tick / HZ).toFixed(1)} s), id ${rode.found.id}` : `NEVER well inside the view in ${WITHIN} s (the ride stands at tick ${rode.tick}${rode.end ? `, the run ended: ${rode.end}` : ''}; the level then holds ${rode.held} of him)`}; ${note.draws} draws noted, picture ${JSON.stringify(note.pictures)}, frames by part ${JSON.stringify(note.parts)}; still ${stills.some((st) => st.look === line.look) ? 'cut' : 'NONE'}`);
      // the register as it was, before the next ride
      await page.evaluate(() => window.bodiesDev.partsOf());
    }
    facts.levels[tier] = { level, lines, said, rides, stills };
  }
  if (errors.length) { failed = true; console.error(`bodies tougher level: the page said: ${errors.join(' | ')}`); }
  await context.close();
  writeFileSync(at(`${OUT}/TOUGHER-LEVEL.json`), JSON.stringify(facts, null, 1) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
