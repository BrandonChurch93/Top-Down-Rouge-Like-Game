// node tests/doorways/draw-cost-check.mjs                    what the drawing of the densest stored ride costs today (dist/)
//   --beside <folder>   a second built site (the packs to ride), measured in turn with dist/ and judged beside it
//   --runs N            how many times the hundred is ridden on each site (default 3)
//   --window <name>     another window of config/showcase.json than the rule's
//   --ride <file>       this stored ride, not the densest
//   --any-window        the densest of all the stored rides, whatever window it was recorded in
//   --gpu               draw on the graphics card, not in software
//   --slow <rate>       the page's processor slowed that many times (the browser's own CPU throttle) for the
//                       pictures that warm the page and the hundred; the ride is taken to them at the
//                       machine's own pace. No rule judges a slowed measure, and it is in no list.
//
// kit/addenda/028-the-largest-side-of-a-shipped-picture.md, rule 4: "The cost of the drawing is measured before
// the packs ride: the draw calls a frame and the frame's time at the 95th of 100 on the iPad's window in the
// densest stored ride, beside today's. Worse by more than a tenth: the numbers come to the lead and no pack
// lands." (the lead's naming of Dec 4, 2026, 9:30 PM MT, row O1252).
//
// The densest stored ride: every committed replay (replays/ and judged/) is played once under Node and the
// step with the most bodies found (the fullest field of tools/views.mjs); of the rides recorded in the window's
// own shape the one with the most is ridden (tests/doorways/draw-cost.mjs, fullest, with its PICK).
// A ride the data set refuses is named and left out. The hundred: one picture a step of the rules, the
// densest step in their middle (tests/doorways/draw-cost.mjs, hundredFrom). On the built page, in the game's
// driven drive at the window, with a count laid under the page before its own scripts (COUNT_SCRIPT): the ride
// is loaded, taken with no picture to the pictures before the hundred that warm the page, and then stepped and
// drawn one picture at a time. A frame is its step of the rules and its drawing; the drawing is the game's own
// draw(), which returns when the card has drawn it. After the hundred the page's state is held against the
// rules played under Node to the same step.
//
// PICK (rule 4 names no drive, no count of runs and no way to tell the densest): the driven drive, so that the
// hundred are the same pictures in every run and on both sites; the hundred ridden more than once, each on a
// page of its own, the sites in turn, and the 95th judged is the middle one of the runs' (the machine is
// shared, and one run's time is one reading); the densest by the bodies of the rules' state, as the views'
// tool counts the fullest field. To undo: --runs 1; the page's own loop needs a picture clock (tools/rates.mjs).
//
// THE STEP AND THE BODY (the lead's orders of Dec 5, 2026, 8:13 AM and 8:40 AM MT; tests/doorways/draw-cost.mjs,
// `stepsOf`, `byTheBody`, `meanOf`, `slowRate`): beside the rule's figure each side says the frame's time BY
// THE BODY and the mean of its runs' 95ths, so that a fuller field and a dearer body are told apart, and the
// STEP of the rules of all its pictures against the time a step has at play (a second over the steps of a
// second, read by name from the data as the played check reads them): the mean, the median, the 95th, the
// worst and how many go over. With --slow the page's processor is slowed for the pictures alone: what a
// weaker machine pays for the step. The drawing is the card's and is slowed only in what the page's own
// script does of it. STATED, not judged: no line of the plan names a time for the step alone.
//
// The exit code is 0 when today's cost was measured and, with --beside on a page not slowed, nothing is worse
// by more than a tenth; 1 else. The record: out/work/draw-cost/draw-cost.json (slowed: draw-cost-slow-<rate>.json).
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ensureBuilt, launch, record, serveDist } from '../../tools/browser.mjs';
import { args, at, config, mt, writeJson } from '../../tools/lib.mjs';
import { windowsAsked } from '../../tools/lib/game-page.mjs';
import { committedReplays, isRefusal, openRules, readReplay } from '../../tools/lib/replay-run.mjs';
import { replayFitsWindow } from '../../tools/lib/views-read.mjs';
import { SEAM } from '../../tools/playproof.mjs';
import { headlessHashes } from '../../tools/views.mjs';
import { COUNT_SCRIPT, PLAIN, RULE, SLOW_CALL, byTheBody, costOf, fullest, hundredFrom, meanOf, middle, ridePictures, slowRate, startOf, stepsOf, worse } from './draw-cost.mjs';

/** The pictures drawn before the hundred, not read: the check's own patience (the programs made, the sheets laid on the card). */
const WARM = 20;
const RUNS = 3;
// The steps of a second, by name (the setting the showcase's own file names, as the played check reads it).
const STEP_SETTING = config().simulation?.simStepSetting ?? 'sim_step_hz';
const STEPS = JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8'))[STEP_SETTING].value;
const say = (line) => console.log(`draw-cost: ${line}`);
const f2 = (n) => n.toFixed(2);

/** The step of a ride at which the most bodies stand, by one play under Node. */
function fullestStep(rules, replay) {
  const inputs = new Map();
  for (const input of replay.inputs) { if (!inputs.has(input.tick)) inputs.set(input.tick, []); inputs.get(input.tick).push(input); }
  rules.sim.refuseReplay(replay, rules.data);
  const run = rules.sim.createSim(replay.start, replay.seed, replay.capRow, rules.sim.buildModules(), { data: rules.data, buildCommit: replay.buildCommit ?? '' });
  let most = { bodies: -1, step: 0 };
  for (let step = 0; step < replay.steps; step++) {
    run.step(inputs.get(step) ?? []);
    const bodies = run.state.enemies.length;
    if (bodies > most.bodies) most = { bodies, step: step + 1 };
  }
  return most;
}

/** One ride of the hundred on a page of its own. */
async function rideOnce(browser, baseUrl, window, replay, first, slow) {
  const context = await browser.newContext({ viewport: { width: window.width, height: window.height }, deviceScaleFactor: 1, hasTouch: window.touch === true, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const outside = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  await context.addInitScript(COUNT_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  try {
    await page.goto(`${baseUrl}${SEAM.url(window.name)}`, { waitUntil: 'load' });
    await page.evaluate(() => window.showcase.ready);
    await page.evaluate((file) => window.showcase.loadReplay(file), replay);
    let read;
    if (slow === PLAIN) read = await page.evaluate(ridePictures, { first, count: RULE.hundred, warm: WARM });
    else {
      // The slowed measure: the ride is taken to the pictures at the machine's own pace, and the page's
      // processor is slowed for the pictures that warm the page and the hundred alone.
      await page.evaluate((to) => window.showcase.toTick(to), startOf(first, WARM));
      const protocol = await context.newCDPSession(page);
      await protocol.send(SLOW_CALL, { rate: slow });
      try { read = await page.evaluate(ridePictures, { first, count: RULE.hundred, warm: WARM, seek: false }); } finally { await protocol.send(SLOW_CALL, { rate: PLAIN }); }
    }
    const end = await page.evaluate(() => {
      const now = window.showcase.run();
      const layout = window.showcase.layout();
      return { step: now.step, hash: now.hash, build: window.showcase.gameState().meta.buildCommit, capRow: layout.capRow, widthPx: layout.widthPx, heightPx: layout.heightPx };
    });
    return { ...read, end, outside, faults };
  } catch (e) {
    return { pictures: [], byName: {}, fault: String(e.message ?? e).split('\n')[0], end: null, outside, faults };
  } finally {
    await context.close();
  }
}

const a = args();
const runs = a.runs === undefined ? RUNS : Number(a.runs);
if (!Number.isInteger(runs) || runs < 1) throw new Error('--runs is a whole number of 1 or more.');
const [window] = windowsAsked([typeof a.window === 'string' ? a.window : RULE.window]);
const besideDir = typeof a.beside === 'string' ? resolve(a.beside) : null;
const slow = slowRate(a.slow);
const OUT = slow === PLAIN ? 'out/work/draw-cost/draw-cost.json' : `out/work/draw-cost/draw-cost-slow-${slow}.json`;
if (besideDir !== null && !existsSync(resolve(besideDir, 'index.html'))) throw new Error(`${a.beside} holds no index.html: it is no built site.`);

const started = mt();
ensureBuilt();
const rules = await openRules();
const fails = [];
let chosen;
let played = [];
let headless;
try {
  // The densest stored ride.
  const paths = typeof a.ride === 'string' ? [a.ride] : committedReplays();
  for (const name of paths) {
    const { path, replay } = readReplay(name);
    try {
      const most = fullestStep(rules, replay);
      const own = replayFitsWindow(replay, window);
      played.push({ path: name, file: path, replay, bodies: most.bodies, step: most.step, steps: replay.steps, own });
      say(`${name}: ${most.bodies} bodies at step ${most.step} of ${replay.steps}; cap row ${replay.capRow}, level ${replay.start.level}, ${own ? `recorded in the shape of the window ${window.name}` : 'another window\'s shape'}`);
    } catch (e) {
      if (!isRefusal(e)) throw e;
      say(`NOTE  ${name} is not played on this data set and is left out: ${String(e.message ?? e).split('\n')[0]}`);
    }
  }
  chosen = fullest(played, Boolean(a['any-window']));
  const ofAll = fullest(played, true);
  headless = headlessHashes(rules);
  const first = hundredFrom(chosen.step, chosen.steps);
  const ownWindow = chosen.own;
  say(`the densest stored ride of ${played.length}${ownWindow && !a['any-window'] ? ` that are the window ${window.name}'s own (${played.filter((p) => p.own).length})` : ''}: ${chosen.path}, ${chosen.bodies} bodies at step ${chosen.step}${ofAll.path === chosen.path ? '' : ` (the densest of all: ${ofAll.path}, ${ofAll.bodies} bodies, another window's; --any-window rides it)`}; the ${RULE.hundred} pictures are steps ${first} to ${first + RULE.hundred - 1}, one a step, after ${WARM} that warm the page`);
  say(`the window ${window.name}, ${window.width} by ${window.height} px; the ride was recorded in a field of ${chosen.replay.start.view ? `${chosen.replay.start.view.w} by ${chosen.replay.start.view.h}` : 'no shape given'} on the cap row ${chosen.replay.capRow}: ${ownWindow ? 'this window\'s shape' : 'NOT this window\'s shape (the rules play it step for step; the field\'s edges are the recorded window\'s)'}`);

  const site = await serveDist();
  const other = besideDir === null ? null : await serveDist(besideDir);
  const launched = await launch({ gpu: Boolean(a.gpu) });
  say(`browser ${launched.version}, drawn in ${launched.drawing}`);
  if (slow !== PLAIN) say(`NOTE  the page's processor is slowed ${slow} times (${SLOW_CALL}) for the ${WARM} pictures that warm the page and the ${RULE.hundred}; the ride is taken to them at the machine's own pace; no rule judges a slowed measure`);
  const sides = [{ name: 'today', dir: 'dist', url: site.url, runs: [] }, ...(other ? [{ name: 'beside', dir: a.beside, url: other.url, runs: [] }] : [])];
  try {
    for (let r = 1; r <= runs; r++) {
      for (const side of sides) {
        const read = await rideOnce(launched.browser, side.url, window, chosen.replay, first, slow);
        const where = `${side.name} (${side.dir}), run ${r}`;
        if (read.fault || read.pictures.length !== RULE.hundred) { fails.push(`${where}: ${read.fault ?? `${read.pictures.length} pictures were read, not ${RULE.hundred}`}${read.faults.length ? ` (${read.faults.join('; ')})` : ''}`); continue; }
        if (read.outside.length) fails.push(`${where}: the page asked ${read.outside.length} addresses outside this machine`);
        // The page stands where the rules stand at the hundred's last step.
        const hash = headless(chosen.file, chosen.replay, read.end.build, read.end.step);
        if (read.end.step !== first + RULE.hundred - 1 || hash !== read.end.hash) fails.push(`${where}: the page's state at step ${read.end.step} (${read.end.hash}) is not the rules' played under Node to that step (${hash})`);
        const cost = costOf(read.pictures);
        side.runs.push({ run: r, cost, byName: read.byName, end: read.end, pictures: read.pictures });
        say(`${where}: draw calls a frame mean ${f2(cost.calls.mean)}, median ${f2(cost.calls.median)}, ${cost.calls.least} to ${cost.calls.most}; the frame's time mean ${f2(cost.frameMs.mean)} ms, the 95th of ${RULE.hundred} ${f2(cost.frameMs.p95)} ms, slowest ${f2(cost.frameMs.slowest)} ms (its drawing ${f2(cost.drawMs.p95)} ms, its step ${f2(cost.stepMs.p95)} ms at their 95th); ${cost.bodies.least} to ${cost.bodies.most} bodies; cap row ${read.end.capRow}; state equal at step ${read.end.step}`);
      }
    }
  } finally {
    await launched.browser.close();
    await site.close();
    if (other) await other.close();
  }

  // Each side's row: the draw calls a frame (the same pictures in every run: the runs' means are said apart
  // when they differ) and the middle one of the runs' 95ths.
  const rows = {};
  for (const side of sides) {
    if (side.runs.length === 0) { fails.push(`${side.name} (${side.dir}): no run was measured`); continue; }
    const means = side.runs.map((r) => r.cost.calls.mean);
    const p95s = side.runs.map((r) => r.cost.frameMs.p95);
    rows[side.name] = { dir: side.dir, calls: middle(means), callsSame: means.every((m) => m === means[0]), callsOfRuns: means, frameMs: middle(p95s), frameMsOfRuns: p95s, drawMsOfRuns: side.runs.map((r) => r.cost.drawMs.p95), byName: side.runs[0].byName };
    say(`${side.name} (${side.dir}): the draw calls a frame ${f2(rows[side.name].calls)} (${rows[side.name].callsSame ? `the same in each of ${means.length} runs` : `the runs: ${means.map(f2).join(', ')}`}; by name over the ${RULE.hundred}: ${Object.entries(side.runs[0].byName).map(([n, c]) => `${n} ${c}`).join(', ')}); the frame's time at the 95th of ${RULE.hundred}: ${f2(rows[side.name].frameMs)} ms, the middle of ${p95s.map(f2).join(', ')}`);
    // The frame by the body, the mean of the measures, and the step against the time a step has at play.
    const mid = side.runs.find((r) => r.cost.frameMs.p95 === rows[side.name].frameMs) ?? side.runs[0];
    const bodies = { least: Math.min(...side.runs.map((r) => r.cost.bodies.least)), most: Math.max(...side.runs.map((r) => r.cost.bodies.most)) };
    const step = stepsOf(side.runs.map((r) => r.pictures), STEPS);
    Object.assign(rows[side.name], { frameMsMean: meanOf(p95s), bodies, frameMsByBody: byTheBody(rows[side.name].frameMs, mid.cost.bodies), frameMsMeanByBody: byTheBody(meanOf(p95s), bodies), step });
    say(`${side.name}: by the body ${f2(rows[side.name].frameMsByBody)} ms (the frame's time over the middle of the ${mid.cost.bodies.least} to ${mid.cost.bodies.most} bodies of that run); the mean of the ${p95s.length} measures ${f2(rows[side.name].frameMsMean)} ms, by the body ${f2(rows[side.name].frameMsMeanByBody)} ms (${bodies.least} to ${bodies.most} bodies)`);
    say(`${side.name}: the step of the rules${slow === PLAIN ? '' : `, the page slowed ${slow} times`}, against the ${f2(step.budgetMs)} ms a step has at play (${STEP_SETTING}): mean ${f2(step.meanMs)} ms (the runs: ${step.meanMsOfRuns.map(f2).join(', ')}), median ${f2(step.medianMs)}, the 95th ${f2(step.p95Ms)}, the worst ${f2(step.worstMs)}; ${step.over} of ${step.steps} steps go over (the runs: ${step.overOfRuns.join(', ')})`);
  }
  let judged = null;
  if (rows.today && rows.beside) {
    judged = worse(rows.today, rows.beside);
    const share = (k) => `${(((rows.beside[k] - rows.today[k]) / rows.today[k]) * RULE.hundred).toFixed(1)} in a hundred`;
    say(`beside today's: the draw calls a frame ${share('calls')} more, the frame's time at the 95th ${share('frameMs')} more (less than nothing is fewer, or faster)`);
    say(`beside today's: by the body ${share('frameMsByBody')} more, the mean of the measures ${share('frameMsMean')} more, by the body ${share('frameMsMeanByBody')} more; the step's mean ${(((rows.beside.step.meanMs - rows.today.step.meanMs) / rows.today.step.meanMs) * RULE.hundred).toFixed(1)} in a hundred more, over the step's time ${rows.beside.step.over} against ${rows.today.step.over} of ${rows.today.step.steps} (STATED: no rule judges these)`);
    // A slowed measure is judged by no rule (the lead's order of Dec 5, 2026, 8:40 AM MT: "no gate").
    if (slow === PLAIN) for (const fault of judged) fails.push(fault);
    else for (const fault of judged) say(`NOTE  slowed ${slow} times, and so no fault: ${fault}`);
  } else if (besideDir === null) {
    say('NOTE  no second site was named (--beside): today\'s cost is measured, and nothing is judged beside it');
  }
  writeJson(OUT, record({
    made: mt(), started, rule: RULE, window, warm: WARM, runs, slow, stepSetting: STEP_SETTING, stepsOfASecond: STEPS,
    browser: launched.version, drawing: launched.drawing,
    rides: played.map(({ path, bodies, step, steps, own }) => ({ path, bodies, step, steps, own })),
    ride: { path: chosen.path, bodies: chosen.bodies, step: chosen.step, steps: chosen.steps, ownWindow, firstStep: first, lastStep: first + RULE.hundred - 1 },
    rows, judged, fails,
    sides: sides.map((s) => ({ name: s.name, dir: s.dir, runs: s.runs })),
  }));
} finally {
  await rules.close();
}
for (const fail of fails) say(`FAIL  ${fail}`);
say(`${fails.length ? 'FAIL' : 'PASS'}  ${fails.length ? `${fails.length} faults` : `the cost of the drawing is measured${besideDir === null ? '' : slow === PLAIN ? ' and nothing is worse by more than a tenth' : `, slowed ${slow} times, and judged by no rule`}`}; record: ${OUT}`);
process.exit(fails.length ? 1 : 0);
