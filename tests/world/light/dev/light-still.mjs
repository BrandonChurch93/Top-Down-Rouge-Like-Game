// Stills of the light and the grade: ONE state of the first level of the first land drawn three ways in each
// window asked (as the game is today; the light, the grade and the coded shadows; the named fallback), and the
// cost of a picture each way, in this machine's software drawing. The page is tests/world/light/dev/light.html,
// served from the source (no built site); the packs are the page's own folder's (public/assets/, as it lies on
// this disk: say in the sheet which pack that is).
//   node tests/world/light/dev/light-still.mjs --windows wide,ipad,phoneUpright,phoneSideways --hold 20
//   --hold <seconds>   the knight holds still so long on the rules' clock (the tool's own way; no number of the game)
//   --view one|data    the start of the field: the whole window by name (the bed), or the setting's own
//   --level <n>        the level of the first land (1 where none is named): a later one for a crowd
//   --ride <file> --to <step>  in place of the hold: a stored ride of replays/ played as stored to that step
//   --looks <a.json,b.json>    after the three stills, one more with the light for each look offered (a leaf of ways)
//   --words <a,b>      after the three stills, one more with the light under each of the player's words named:
//                      brightness-lowest (the low end of the plan's range of `vfx_brightness_pct`, read from
//                      game-plan/GAME-PLAN-settings.md), flashing-reduced, flashing-off, quality-medium, quality-low;
//                      then the words are taken back and the still with the light must be the first one again
//   --base <url>       the packs' folder as the page is served it (/assets/, the page's own, where none is named)
//   --scan on          with --ride and --to: no still; the runs of steps in which the rules hold a danger mark, and the step of the thickest crowd in the view, for choosing a step
//   --more off         the page's stand-in of R2 lays no added picture (R2's `more`): the light as the first sheet showed it
//   --cost <n>         pictures timed each way (0: none)
//   --warm <n>         with --ride: on the way n pictures with the light at steps spread over it, and one after each of the last n steps (a game in play); the stills after it must be those of a run without it
//   --look <file.json> an offer of a look for this sheet in place of the look settings' own (a LandLook)
//   --out <dir>        under out/ (never committed)
// It reads the machine's clock only to say how long a picture took. FACTS.json says what was laid: STATED by the
// page until read from the stills.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';
import { args, at, config } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`light still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const HOLD = typeof a.hold === 'string' ? Number(a.hold) : 20;
const VIEW = a.view === 'data' ? 'data' : 'one';
const LEVEL = typeof a.level === 'string' ? Number(a.level) : 1;
const BASE = typeof a.base === 'string' ? a.base : '/assets/';
const MORE = a.more !== 'off';
const SCAN = a.scan === true || a.scan === 'on';
const RIDE = typeof a.ride === 'string' ? JSON.parse(readFileSync(at(a.ride), 'utf8')) : null;
const TO = typeof a.to === 'string' ? Number(a.to) : 0;
const LOOKS = typeof a.looks === 'string' ? a.looks.split(',').map((f) => ({ file: f, look: JSON.parse(readFileSync(at(f), 'utf8')) })) : [];
/** The player's words a still can be laid under, by name; no number of the game is typed: the range is the plan's own line. */
function wordsOf(name) {
  if (name === 'brightness-lowest') {
    const row = readFileSync(at('game-plan/GAME-PLAN-settings.md'), 'utf8').split('\n').find((l) => l.includes('| `vfx_brightness_pct` |'));
    const range = row && /\|\s*(\d+) to (\d+), step \d+\s*\|/.exec(row);
    if (!range) throw new Error('light still: the range of vfx_brightness_pct is not read from game-plan/GAME-PLAN-settings.md');
    return { brightnessPct: Number(range[1]) };
  }
  const m = /^(flashing|quality)-([a-z]+)$/.exec(name);
  if (!m) throw new Error(`light still: no such word: ${name}`);
  return { [m[1]]: m[2] };
}
const WORDS = typeof a.words === 'string' ? a.words.split(',').map((name) => ({ name, words: wordsOf(name) })) : [];
const COST = typeof a.cost === 'string' ? Number(a.cost) : 0;
const WARM = typeof a.warm === 'string' ? Number(a.warm) : 0;
const LOOK = typeof a.look === 'string' ? JSON.parse(readFileSync(at(a.look), 'utf8')) : null;
const OUT = typeof a.out === 'string' ? a.out : 'out/work/light/stills';
const PAGE = '/tests/world/light/dev/light.html';
const MODES = ['today', 'light', 'fallback'];
const ROOT = at('.');

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/light/dev/light.html'] },
  cacheDir: at('out/work/light/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const facts = { made: `node tests/world/light/dev/light-still.mjs ${process.argv.slice(2).join(' ')}`, browser: version, drawing, seed, holdS: RIDE ? null : HOLD, ride: typeof a.ride === 'string' ? a.ride : null, toStep: RIDE ? TO : null, view: RIDE ? 'the ride\'s own' : VIEW, levelOfLand: LEVEL, base: BASE, look: null, offered: LOOK !== null, windows: {} };
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [], errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.lightDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the light page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const started = RIDE ? await page.evaluate((f) => window.lightDev.startRide(f), RIDE) : await page.evaluate(([s, v, l]) => window.lightDev.startRun(s, v, l), [seed, VIEW, LEVEL]);
    const world = await page.evaluate((b) => window.lightDev.world(b), BASE);
    if (!world.stood) throw new Error(`${name}: the pack of ${world.level} did not stand: ${world.faults.join('; ')}`);
    if (SCAN) {
      // no still: where the ride holds danger marks, for choosing a step
      const scan = await page.evaluate((t) => window.lightDev.scan(t), TO);
      for (const r of scan.runs) console.log(`light scan: steps ${r.from} to ${r.to}: most ${r.most} at once: ${r.whose.join('; ')}`);
      console.log(`light scan: the thickest crowd: ${scan.crowd.inView} bodies in the view after step ${scan.crowd.step} (${scan.crowd.bodies} on the field)`);
      facts.scan = scan;
      await context.close();
      break;
    }
    const held = RIDE ? await page.evaluate(([t, w]) => window.lightDev.rideTo(t, w), [TO, WARM]) : await page.evaluate((s) => window.lightDev.hold(s), HOLD);
    if (held.end !== null) throw new Error(`${name}: the run had ended before the still (${held.end} at ${held.clockS.toFixed(1)} s): hold for less`);
    if (LOOK !== null) await page.evaluate((l) => window.lightDev.offer(l), LOOK);
    facts.more = await page.evaluate((on) => window.lightDev.added(on), MORE);
    facts.look = await page.evaluate(() => window.lightDev.look());
    const real = await page.evaluate(() => window.lightDev.real);
    const stills = {};
    for (const mode of MODES) {
      const got = await page.evaluate((m) => window.lightDev.png(m, 0.5), mode);
      const bytes = pngBytes(got.url);
      const file = `light-${name}-${mode}.png`;
      writeFileSync(at(`${OUT}/${file}`), bytes);
      stills[mode] = { file, sha256: createHash('sha256').update(bytes).digest('hex'), laid: got.laid, facts: got.facts, view: got.view };
      console.log(`light still: ${name} ${mode}: ${got.laid.by}; ${got.facts.lights} lights, ${got.facts.shadows} shadows, table ${got.facts.cols} by ${got.facts.rows}; ${got.laid.tinted} parts tinted`);
    }
    const ways = [];
    for (let k = 0; k < LOOKS.length; k++) {
      await page.evaluate((l) => window.lightDev.offer(l), LOOKS[k].look);
      const got = await page.evaluate(() => window.lightDev.png('light', 0.5));
      const bytes = pngBytes(got.url);
      const file = `light-${name}-way${k + 1}.png`;
      writeFileSync(at(`${OUT}/${file}`), bytes);
      ways.push({ file, of: LOOKS[k].file, look: LOOKS[k].look, sha256: createHash('sha256').update(bytes).digest('hex'), facts: got.facts });
      console.log(`light still: ${name} way ${k + 1} (${LOOKS[k].file}): ${got.facts.shadows} shadows`);
    }
    await page.evaluate((l) => window.lightDev.offer(l), LOOK);
    const worded = [];
    for (const w of WORDS) {
      const took = await page.evaluate((x) => window.lightDev.words(x), w.words);
      // the game as it is under the word (the scene's own painters read it), then the light under it
      const plain = pngBytes((await page.evaluate(() => window.lightDev.png('today', 0.5))).url);
      const asIs = `light-${name}-word-${w.name}-today.png`;
      writeFileSync(at(`${OUT}/${asIs}`), plain);
      const got = await page.evaluate(() => window.lightDev.png('light', 0.5));
      const bytes = pngBytes(got.url);
      const file = `light-${name}-word-${w.name}.png`;
      writeFileSync(at(`${OUT}/${file}`), bytes);
      worded.push({ file, asIs, asIsSha256: createHash('sha256').update(plain).digest('hex'), name: w.name, words: w.words, sceneTook: took.sceneTook, sha256: createHash('sha256').update(bytes).digest('hex'), facts: got.facts });
      console.log(`light still: ${name} under ${w.name} (${JSON.stringify(w.words)}; the scene took ${took.sceneTook.join(', ') || 'none'}): ${got.facts.lights} lights, ${got.facts.shadows} shadows`);
    }
    if (WORDS.length) {
      await page.evaluate(() => window.lightDev.words(null));
      const back = createHash('sha256').update(pngBytes((await page.evaluate(() => window.lightDev.png('light', 0.5))).url)).digest('hex');
      if (back !== stills.light.sha256) { failed = true; console.error(`light still: ${name}: with the words taken back the picture with the light is not the first one again`); }
    }
    // the same state drawn again as today: the light left nothing behind in the scene
    const again = createHash('sha256').update(pngBytes((await page.evaluate(() => window.lightDev.png('today', 0.5))).url)).digest('hex');
    if (again !== stills.today.sha256) { failed = true; console.error(`light still: ${name}: the picture as today is not the same after the light was drawn`); }
    const cost = {};
    if (COST > 0) {
      for (const mode of MODES) {
        const got = await page.evaluate(([m, n]) => window.lightDev.cost(m, 0.5, n), [mode, COST]);
        const mid = (list) => [...list].sort((x, y) => x - y)[Math.floor(list.length / 2)];
        const sorted = [...got.whole].sort((x, y) => x - y);
        cost[mode] = { n: COST, ms: got.whole, beginMs: got.begin, median: mid(got.whole), least: sorted[0], most: sorted[sorted.length - 1], beginMedian: mid(got.begin) };
        console.log(`light still: ${name} ${mode}: a picture in ${cost[mode].median.toFixed(1)} ms (median of ${COST}; ${cost[mode].least.toFixed(1)} to ${cost[mode].most.toFixed(1)}); of it the light's table ${cost[mode].beginMedian.toFixed(2)} ms`);
      }
    }
    facts.windows[name] = { width, height, started, world, held, r2: real ? 'the scene\'s own door' : 'the page\'s stand-in', stills, ways, worded, todayAgainSame: again === stills.today.sha256, cost, pageSaid: errors, outside };
    if (errors.length) console.log(`light still: ${name}: the page said: ${errors.join('; ')}`);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), `${JSON.stringify(facts, null, 1)}\n`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
