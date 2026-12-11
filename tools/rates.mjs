// The page's own loop at the picture rates of game-plan/STORES.md, section 4 ("the same recorded run, played
// at the three speeds, ends with the same result"; machine check M4). `npm run replay` proves it of the
// rules under Node, through the loop's accumulator. This command proves it of the built page: the game is
// opened in its `autopilot` mode with the replay named in the address (the clock drive: the page's own
// requestAnimationFrame loop steps the rules), and the pictures are given to it one by one at a rate, each
// 1/rate of a second after the last. After every picture the run's step and the hash of its state are read
// and held against the rules played headless to that very step.
//
//   node tools/rates.mjs <replay>                 the whole replay at every rate the plan names
//   --seconds N       the first N seconds of the run only (a whole level takes long in software drawing)
//   --fps 30,60,120   other rates than the plan's
//   --window <name>   the window of config/showcase.json to draw in (default: its first)
//   --json <file>     another place for the record (default out/work/rates/rates.json)
//   --gpu             draw on the graphics card, not in software
//
// The exit code is 0 only when, at every rate, every state read was the headless play's at the same step,
// the run came to the step asked for, and (for a whole replay) it ended as the file says.
import { relative } from 'node:path';
import { args, at, mt, readJson, writeJson } from './lib.mjs';
import { ensureBuilt, launch, record, serveDist } from './browser.mjs';
import { windowsAsked } from './lib/game-page.mjs';
import { isRefusal, knownWords, openRules, pictureRates, readReplay, sameEnd } from './lib/replay-run.mjs';
import { refuseDataOnDisk } from './lib/judged-data.mjs';
import { ratesOf } from './replay.mjs';
import { headlessHashes } from './views.mjs';

export const OUT = 'out/work/rates/rates.json';
/** The page's address: the autopilot with a replay named by a relative path (src/app/mode.ts, GAME_QUERY). */
export const REPLAY_NAME = '__rates-replay.json';
export const address = (window) => `?mode=autopilot&window=${encodeURIComponent(window)}&replay=${REPLAY_NAME}`;
/** How many pictures are given in one call of the page: the command's own patience, no number of the game. */
const BATCH = 120;
/**
 * Before the run: how many pictures one call may give, how long the command then waits for the page's files
 * (milliseconds), and how many such calls it makes before it says no run stood. The command's own patience,
 * no number of the game: 1,200 calls of 50 ms are the minute the command waited for a run before.
 */
const BEFORE_BATCH = 1;
const BEFORE_WAIT_MS = 50;
const BEFORE_CALLS = 1200;

/**
 * Put in the page before its own code: the browser's picture clock is taken away and the pictures are given
 * by hand, each at its own time. `give(count, fps, toStep)` gives up to `count` pictures at `fps` a second
 * and reads the run after each; it stops when the run stands at `toStep` or has ended.
 *
 * `toRun(count, fps)` gives the pictures BEFORE the run: the page's `ready` waits for its first screen
 * (src/app/game.ts, `ready`: "the page is ready when its first screen stands"), a screen is laid in a picture,
 * and the run starts after `ready`. So up to `count` pictures are given at `fps` a second, in the one count
 * and the one time of `give`, while no run stands and the page has asked for a picture; no state is read of
 * them. It answers whether a run stands, the page's own word where its `ready` failed (no picture is given
 * after that), and how many pictures were given before the run.
 */
export function pictureClock() {
  const waiting = [];
  let id = 0;
  window.requestAnimationFrame = (f) => { id += 1; waiting.push([id, f]); return id; };
  window.cancelAnimationFrame = (n) => { const k = waiting.findIndex((e) => e[0] === n); if (k >= 0) waiting.splice(k, 1); };
  const run = () => (window.showcase && typeof window.showcase.run === 'function' ? window.showcase.run() : null);
  let watched = null;
  window.__pictures = {
    given: 0,
    before: 0,
    failed: null,
    toRun(count, fps) {
      // The page's `ready`, whichever it holds now (the page lays another in its place where its start failed).
      const ready = window.showcase ? window.showcase.ready : null;
      if (ready && ready !== watched && typeof ready.then === 'function') {
        watched = ready;
        ready.then(null, (e) => { this.failed = String(e && e.message !== undefined ? e.message : e); });
      }
      for (let i = 0; i < count && this.failed === null && waiting.length > 0 && run() === null; i++) {
        this.given += 1;
        this.before += 1;
        const time = (this.given * 1000) / fps;
        for (const [, f] of waiting.splice(0)) f(time);
      }
      return { stands: run() !== null, failed: this.failed, before: this.before };
    },
    give(count, fps, toStep) {
      const read = [];
      for (let i = 0; i < count; i++) {
        const before = window.showcase.run();
        if (before === null || before.end !== null || before.step >= toStep) break;
        this.given += 1;
        const time = (this.given * 1000) / fps;
        for (const [, f] of waiting.splice(0)) f(time);
        const now = window.showcase.run();
        read.push([this.given, now.step, now.hash, now.end === null ? null : now.end.route]);
      }
      return read;
    },
  };
}

/**
 * What the pictures of one rate say, with no browser: `read` is [[picture, step, hash, end]], `hashAt(step)`
 * the headless play's hash. Gives the counts and the first state that differs, if any.
 */
export function readRate(read, hashAt) {
  let last = 0;
  let mostSteps = 0;
  let noStep = 0;
  let compared = 0;
  let differs = null;
  for (const [picture, step, hash] of read) {
    const steps = step - last;
    mostSteps = Math.max(mostSteps, steps);
    if (steps === 0) noStep += 1;
    else {
      compared += 1;
      if (differs === null && hashAt(step) !== hash) differs = { picture, step, page: hash, headless: hashAt(step) };
    }
    last = step;
  }
  const end = read.length ? read[read.length - 1] : null;
  return { pictures: read.length, step: end ? end[1] : 0, hash: end ? end[2] : null, end: end ? end[3] : null, mostStepsInAPicture: mostSteps, picturesWithNoStep: noStep, statesCompared: compared, differs };
}

/**
 * The pictures before the run, from the command's side: `toRun()` gives some in the page (pictureClock,
 * toRun) and answers `{ stands, failed, before }`; `wait()` waits for the files the page reads. It ends when
 * a run stands, with how many pictures were given before it; it throws with the page's own word where its
 * `ready` failed, and where no run stands after `calls` calls.
 */
export async function untilRun(toRun, wait, { calls = BEFORE_CALLS } = {}) {
  let stood = { stands: false, failed: null, before: 0 };
  for (let call = 0; call < calls; call++) {
    stood = await toRun();
    if (stood.stands || stood.failed !== null) break;
    await wait();
  }
  if (stood.failed !== null) throw new Error(`the page did not come ready: ${stood.failed}`);
  if (!stood.stands) throw new Error(`no run stood on the page after ${calls} calls and ${stood.before} pictures given`);
  return stood.before;
}

/**
 * The run's own pictures, from the command's side: `give(count)` gives up to `count` in the page
 * (pictureClock, give) and answers what was read of them, [[picture, step, hash, end]]; `wait()` waits for
 * the files the page reads; `startStep` is the step the run stood at.
 *
 * The level's start: the run stands at its first step while the page reads the level's own files, and no
 * picture hastens that (MEASURED Dec 10, 2026 on main caf5e0f3, one page, software drawing: 4,410 pictures
 * and 66 s with no step when they were given without a wait; the rule of src/app/frame-clock.ts: "the ride
 * takes its first tick only when the level's first view is ready"). So until the run's first step the
 * pictures are given `startBatch` a call with a wait after each call that brought no step; from that step on,
 * `batch` a call with no wait. It ends at the call that gives fewer than it may (the step asked for, or the
 * run's end), and throws where the run took no step after `calls` calls.
 */
export async function runPictures(give, wait, startStep, { batch = BATCH, startBatch = BEFORE_BATCH, calls = BEFORE_CALLS } = {}) {
  const read = [];
  let begun = false;
  let picturesAtStart = 0;
  for (let call = 0; ;) {
    const more = await give(begun ? batch : startBatch);
    read.push(...more);
    if (begun) { if (more.length < batch) break; continue; }
    if (more.length < startBatch) break;
    if (more[more.length - 1][1] > startStep) { begun = true; continue; }
    picturesAtStart += more.length;
    call += 1;
    if (call >= calls) throw new Error(`the run took no step on the page after ${calls} calls and ${picturesAtStart} pictures given`);
    await wait();
  }
  return { read, picturesAtStart };
}

async function playRate(browser, baseUrl, window, replay, fps, toStep) {
  const context = await browser.newContext({ viewport: { width: window.width, height: window.height }, deviceScaleFactor: 1, hasTouch: window.touch === true, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const outside = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.endsWith(`/${REPLAY_NAME}`)) return route.fulfill({ json: replay });
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  await context.addInitScript(pictureClock);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  const started = process.hrtime.bigint();
  try {
    await page.goto(`${baseUrl}${address(window.name)}`, { waitUntil: 'load' });
    // The page's `ready` waits for its first screen, which a picture lays, and the run starts after `ready`,
    // when the replay file has been read: pictures are given at the rate until the run stands (pictureClock,
    // toRun), with a wait between for the files the page reads. A page that waits for `ready` with no picture
    // given waits for ever.
    const wait = () => page.waitForTimeout(BEFORE_WAIT_MS);
    const picturesBefore = await untilRun(() => page.evaluate(([count, rate]) => window.__pictures.toRun(count, rate), [BEFORE_BATCH, fps]), wait);
    const buildName = await page.evaluate(() => window.showcase.gameState().meta.buildCommit);
    const startStep = await page.evaluate(() => window.showcase.run().step);
    const { read, picturesAtStart } = await runPictures((count) => page.evaluate(([n, rate, to]) => window.__pictures.give(n, rate, to), [count, fps, toStep]), wait, startStep);
    const endOfRun = await page.evaluate(() => window.showcase.gameReplay()?.end ?? null);
    return { fps, buildName, read, picturesBefore, picturesAtStart, endOfRun, outside, faults, seconds: Number(process.hrtime.bigint() - started) / 1e9 };
  } catch (e) {
    return { fps, fault: `${String(e.message ?? e).split('\n')[0]}${faults.length ? ` (${faults.join('; ')})` : ''}`, read: [], outside, faults, seconds: Number(process.hrtime.bigint() - started) / 1e9 };
  } finally {
    await context.close();
  }
}

/** The command's words: the ones that take a value, and the one that is said alone. */
export const WORDS = { seconds: 'value', fps: 'value', window: 'value', json: 'value', gpu: 'alone' };

/** The command. @param {{ _?: string[], [word: string]: unknown }} [a] the words of the command line (tools/lib.mjs, args) */
export async function main(a = args()) {
  // Before anything is read or built: a word that is not the command's is refused (tools/lib/replay-run.mjs, knownWords).
  knownWords(a, WORDS, { tool: 'node tools/rates.mjs', bare: 1, head: 'tools/rates.mjs' });
  // Then, before a ride is played, drawn or stored: the data on disk is the data set the MANIFEST names, or
  // the command ends here with NOT JUDGED (row O2013; tools/lib/judged-data.mjs).
  refuseDataOnDisk();
  const name = a._[0];
  if (!name) throw new Error('Usage: node tools/rates.mjs <replay> [--seconds N] [--fps 30,60,120] [--window name] [--json file]');
  const cfg = readJson('config/showcase.json');
  const [window] = windowsAsked(typeof a.window === 'string' ? [a.window] : null, cfg);
  const found = a.fps === undefined ? pictureRates() : null;
  const rates = found ? found.rates : ratesOf(a.fps);
  const out = typeof a.json === 'string' ? a.json : OUT;
  const rules = await openRules();
  try {
    let path;
    let replay;
    try {
      ({ path, replay } = readReplay(name));
      rules.sim.refuseReplay(replay, rules.data);
    } catch (e) {
      console.error(`rates: FAIL  ${name}: ${isRefusal(e) ? `REFUSED (${e.name}): ` : ''}${e.message}`);
      return 1;
    }
    const shown = relative(at('.'), path);
    const hz = rules.data.stepHz;
    const whole = a.seconds === undefined;
    const asked = whole ? null : Number(a.seconds);
    if (!whole && !(asked > 0)) throw new Error('--seconds is a number above 0.');
    const toStep = whole ? replay.steps : Math.min(replay.steps, Math.round(asked * hz));
    console.log(`rates: ${shown}: seed ${replay.seed} of ${replay.start.level}, ${replay.steps} steps; played in the page to step ${toStep}${whole ? ' (its end)' : ` (${asked} s)`} at ${rates.join(', ')} pictures a second${found ? ` (${found.file}:${found.line})` : ' (--fps)'}, in the window ${window.name} (${window.width} x ${window.height})`);

    ensureBuilt();
    const site = await serveDist();
    const launched = await launch({ gpu: Boolean(a.gpu) });
    let played;
    try {
      // The rates side by side, a page each.
      played = await Promise.all(rates.map((fps) => playRate(launched.browser, site.url, window, replay, fps, toStep)));
    } finally {
      await launched.browser.close();
      await site.close();
    }
    const headless = headlessHashes(rules);
    const results = [];
    for (const p of played) {
      if (p.fault) { results.push({ fps: p.fps, pass: false, fault: p.fault, seconds: p.seconds }); continue; }
      // In the order of the steps: the headless play goes one way.
      const got = readRate(p.read, (step) => headless(shown, replay, p.buildName, step));
      const reached = got.step >= toStep || got.end !== null;
      const endEqual = whole ? sameEnd(p.endOfRun, replay.end) : null;
      const pass = got.differs === null && reached && got.statesCompared > 0 && endEqual !== false && p.outside.length === 0 && p.faults.length === 0;
      results.push({ fps: p.fps, pass, ...got, picturesBefore: p.picturesBefore, picturesAtStart: p.picturesAtStart, reached, endEqual, endOfRun: p.endOfRun, outside: p.outside.length, faults: p.faults, seconds: p.seconds });
    }
    for (const r of results) {
      if (r.fault) console.log(`rates:   FAIL  ${r.fps} pictures a second: ${r.fault}`);
      else console.log(`rates:   ${r.pass ? 'pass' : 'FAIL'}  ${r.fps} pictures a second: ${r.pictures} pictures to step ${r.step} after ${r.picturesBefore} before the run (at most ${r.mostStepsInAPicture} steps in one, ${r.picturesWithNoStep} with no step, ${r.picturesAtStart} of them while the level's files were read); ${r.statesCompared} states held against the headless play${r.differs ? `, the FIRST THAT DIFFERS at step ${r.differs.step} (picture ${r.differs.picture}): ${r.differs.page} in the page, ${r.differs.headless} headless` : ', all equal'}; ${r.reached ? '' : 'the run did NOT come to the step asked; '}${whole ? `the end ${r.endEqual ? 'equal to the file\'s' : 'NOT the file\'s'} (${r.endOfRun ? r.endOfRun.route : 'none'}); ` : ''}hash at the last picture ${r.hash}${r.outside ? `; ${r.outside} outside addresses asked for` : ''}${r.faults.length ? `; the page faulted: ${r.faults.join('; ')}` : ''}; ${r.seconds.toFixed(1)} s`);
    }
    // The rates among themselves: the state at the last step every rate stood on.
    const good = results.filter((r) => !r.fault);
    const steps = good.map((r) => new Map(played.find((p) => p.fps === r.fps).read.map(([, step, hash]) => [step, hash])));
    const common = steps.length ? [...steps[0].keys()].filter((s) => steps.every((m) => m.has(s))).sort((x, y) => y - x)[0] ?? null : null;
    const atCommon = common === null ? [] : steps.map((m) => m.get(common));
    const together = good.length === rates.length && common !== null && new Set(atCommon).size === 1;
    const pass = results.length > 0 && results.every((r) => r.pass) && together;
    writeJson(out, record({ made: mt(), replay: shown, seed: replay.seed, level: replay.start.level, steps: replay.steps, toStep, whole, rates, ratesFrom: found ? `${found.file}:${found.line}` : '--fps', window: window.name, browser: launched.version, drawing: launched.drawing, lastCommonStep: common, hashAtLastCommonStep: together ? atCommon[0] : atCommon, pass, results }));
    console.log(`rates: ${pass ? 'PASS' : 'FAIL'}  ${common === null ? 'the rates met at no step' : `at step ${common}, the last every rate stood on, ${together ? `the ${rates.length} rates hold one state: ${atCommon[0]}` : `the rates DIFFER: ${atCommon.join(', ')}`}`}; record: ${out}`);
    return pass ? 0 : 1;
  } finally {
    await rules.close();
  }
}

if (process.argv[1] && at(process.argv[1]) === at('tools/rates.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`rates: ${e.message ?? e}`);
    process.exit(1);
  });
}
