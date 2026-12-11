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
 * Put in the page before its own code: the browser's picture clock is taken away and the pictures are given
 * by hand, each at its own time. `give(count, fps, toStep)` gives up to `count` pictures at `fps` a second
 * and reads the run after each; it stops when the run stands at `toStep` or has ended.
 */
export function pictureClock() {
  const waiting = [];
  let id = 0;
  window.requestAnimationFrame = (f) => { id += 1; waiting.push([id, f]); return id; };
  window.cancelAnimationFrame = (n) => { const k = waiting.findIndex((e) => e[0] === n); if (k >= 0) waiting.splice(k, 1); };
  window.__pictures = {
    given: 0,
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
    await page.evaluate(() => window.showcase.ready);
    // The run starts after `ready`, when the replay file has been read: wait for it.
    await page.waitForFunction(() => typeof window.showcase.run === 'function' && window.showcase.run() !== null, null, { timeout: 60000 });
    const buildName = await page.evaluate(() => window.showcase.gameState().meta.buildCommit);
    const read = [];
    for (;;) {
      const more = await page.evaluate(([count, rate, to]) => window.__pictures.give(count, rate, to), [BATCH, fps, toStep]);
      read.push(...more);
      if (more.length < BATCH) break;
    }
    const endOfRun = await page.evaluate(() => window.showcase.gameReplay()?.end ?? null);
    return { fps, buildName, read, endOfRun, outside, faults, seconds: Number(process.hrtime.bigint() - started) / 1e9 };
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
      results.push({ fps: p.fps, pass, ...got, reached, endEqual, endOfRun: p.endOfRun, outside: p.outside.length, faults: p.faults, seconds: p.seconds });
    }
    for (const r of results) {
      if (r.fault) console.log(`rates:   FAIL  ${r.fps} pictures a second: ${r.fault}`);
      else console.log(`rates:   ${r.pass ? 'pass' : 'FAIL'}  ${r.fps} pictures a second: ${r.pictures} pictures to step ${r.step} (at most ${r.mostStepsInAPicture} steps in one, ${r.picturesWithNoStep} with no step); ${r.statesCompared} states held against the headless play${r.differs ? `, the FIRST THAT DIFFERS at step ${r.differs.step} (picture ${r.differs.picture}): ${r.differs.page} in the page, ${r.differs.headless} headless` : ', all equal'}; ${r.reached ? '' : 'the run did NOT come to the step asked; '}${whole ? `the end ${r.endEqual ? 'equal to the file\'s' : 'NOT the file\'s'} (${r.endOfRun ? r.endOfRun.route : 'none'}); ` : ''}hash at the last picture ${r.hash}${r.outside ? `; ${r.outside} outside addresses asked for` : ''}${r.faults.length ? `; the page faulted: ${r.faults.join('; ')}` : ''}; ${r.seconds.toFixed(1)} s`);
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
