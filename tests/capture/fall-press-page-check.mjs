// node tests/capture/fall-press-page-check.mjs [window ...]
// A DEATH BY THE PRESS OF FALL AT THE REVIVE PROMPT, ON THE BUILT PAGE, IN THE MACHINE'S CHROMIUM (row O633 of
// the keeper's list: "a death by the press of Fall at the revive prompt in a real ride with its replay").
// tests/capture/fall-press.test.ts holds the same ride on the app's core with no browser; this check is its
// half with the page, the canvas and a device in it, run by hand (it needs dist/ and a browser, which the test
// list has not).
//
// THE RIDE, in each window of the config (or the ones named), once for each button of the prompt: the page's
// own startRun on the start of the riders' rider with nothing bought (bots/riders.ts) on the first ride's
// level, with the single purchase Revive (RunStart.purchases.revive). The knight is steered nowhere. Every
// press is A DEVICE'S: a finger where the window takes one (tools/playproof.mjs, fingerPress), the mouse where
// it takes none (as tools/views.mjs presses a road), at the middle of the control's own box as the page gives
// it (window.showcase.controls()). A hand is answered by its first card when its guard is over.
// At the prompt: one press INSIDE its guard, which must choose nothing; one press when the guard is over.
//   - Fall: the run ends by death at that step and the page, stepped on, stands on Defeat.
//   - Rise Again: the prompt shuts, a charge is spent, the knight has the data's share of his health and the
//     ride goes on; with no charge left his next fall asks nothing, and Defeat stands.
// THE RECORDING of each ride (window.showcase.gameReplay()): played by the rules alone it meets every
// checkpoint and the end (tools/lib/replay-run.mjs, checkFile); loaded on a FRESH page by the door every tool
// loads a ride by (tools/lib/game-page.mjs, loadRide) and stepped to its last step, the page's own check says
// equal and whole, and Defeat stands there too.
// The pictures (the prompt when its guard is over, the knight risen, the end live, the end of the loaded
// recording) are written under out/work/fall-press/, the record beside them. Whether the end's picture of the
// loaded recording is byte for byte the live page's is SAID, not judged: a ride played back writes no reveal
// of a found weapon and shows no lesson (src/app/core.ts, revealLoan and setPlayback), so the two may differ
// by the app's own rule.
// No number of the game is typed: the level is the first ride's, the seed and the windows the config's, the
// guard, the charges and the health of a rise are read from the state and the data.
// Last line: `fall-press page-check: ALL PASS` or `fall-press page-check: FAIL`; exit code 0 only on ALL PASS.
import { mkdirSync, writeFileSync } from 'node:fs';
import { at, readJson } from '../../tools/lib.mjs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { call, keepStill, loadRide, openGamePage, windowsAsked } from '../../tools/lib/game-page.mjs';
import { BOTS, windowStart } from '../../tools/lib/judged-ride.mjs';
import { SEAM, fingerPress } from '../../tools/playproof.mjs';
import { checkFile, differenceWords, openRules } from '../../tools/lib/replay-run.mjs';

const OUT = 'out/work/fall-press';
/** The binder of the prompt: the ids of its two buttons, its screen and its moment. */
const PROMPT = 'src/ui/binders/revive_prompt.ts';
/** The calls of the page a ride is made by, and those a recording is met again by. */
const RIDE_NEEDS = ['startRun', 'advance', 'advanceUntil', 'controls', 'screen', 'run', 'gameState', 'gameReplay', 'renderGame', 'gamePng', 'layout'];
const LOAD_NEEDS = ['loadReplay', 'toTick', 'checkReplay', 'screen', 'gamePng'];

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`fall-press page-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`fall-press page-check: NOTE  ${text}`);

const cfg = readJson('config/showcase.json');
const windows = windowsAsked(process.argv.slice(2), cfg);
const rules = await openRules();
const bots = await rules.load(BOTS);
const prompt = await rules.load(PROMPT);
const { data, sim } = rules;
const level = sim.firstRideStart(data).level;
const charges = data.number('revive_charges');
const DEFEAT = SEAM.screens.results.find((id) => /defeat/.test(id));
const LIVE = SEAM.screens.run;
const MOST_STEPS = data.level(level).lengthS * data.stepHz * bots.STEP_GUARD;
const short = (sha) => sha.slice(0, 12);

/** One press of the mouse at a control's middle, a picture frame after the button down and after it up (tools/views.mjs, mousePress). */
async function mousePress(page, control) {
  const point = await page.evaluate(([px, py]) => {
    const r = document.querySelector('canvas').getBoundingClientRect();
    const layout = window.showcase.layout();
    return { x: r.left + (px * r.width) / layout.widthPx, y: r.top + (py * r.height) / layout.heightPx };
  }, [control.x + control.width / 2, control.y + control.height / 2]);
  const frame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done(null))));
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await frame();
  await page.mouse.up();
  await frame();
}

/** The steps still to pass before the open hand or prompt takes an answer, by the rules' own state. */
async function guardLeft(page) {
  const state = await call(page, 'gameState');
  const from = state?.run?.overlay?.inputFrom;
  return typeof from === 'number' ? Math.max(0, from - state.run.gateTick) : 0;
}

/** One ride of the standing knight on a fresh page of a window; `rise` answers each prompt. Gives its record and its recording. */
async function ride(browser, baseUrl, window, rise) {
  const where = await windowStart(rules, cfg, window.name);
  const first = bots.riderStart('none', { level, view: bots.barViewOf(where.hudTop, data, level, where.viewOfKind).start, modelWay: false, data });
  const start = { ...first, purchases: { ...first.purchases, revive: true } };
  const out = `${OUT}/${window.name}-${rise ? 'rise' : 'fall'}`;
  const opened = await openGamePage(browser, baseUrl, window, { needs: RIDE_NEEDS });
  const { page } = opened;
  const cdp = window.touch === true ? await opened.context.newCDPSession(page) : null;
  const press = (control) => (cdp !== null ? fingerPress(page, cdp, control) : mousePress(page, control));
  const controlOf = async (id) => {
    await call(page, 'renderGame');
    const controls = await call(page, 'controls');
    const control = controls.find((c) => c.id === id);
    if (!control) throw new Error(`the screen gives no control "${id}"; it gives: ${controls.map((c) => c.id).join(', ') || 'none'}`);
    return control;
  };
  const got = { window: window.name, device: cdp !== null ? 'finger' : 'mouse', answer: rise ? prompt.RISE : prompt.FALL, prompts: [], hands: 0, risen: null, end: null, faults: [] };
  try {
    await call(page, 'startRun', structuredClone(start), cfg.seed, where.capRow);
    for (;;) {
      const r = await call(page, 'advanceUntil', data.stepHz);
      if (r.clock === null || r.clock.ended) { got.end = { step: r.clock?.step ?? null, screen: r.screen }; break; }
      if (r.clock.step > MOST_STEPS) throw new Error(`the standing knight met no end in ${MOST_STEPS} steps`);
      const id = r.screen.id;
      if (id === prompt.screens[0]) {
        const control = await controlOf(got.answer);
        const before = await call(page, 'gameState');
        const row = { at: r.clock.step, moment: r.screen.moment, inputFrom: before.run.overlay.inputFrom, charges: before.rider.reviveLeft, early: null };
        got.prompts.push(row);
        if (await guardLeft(page) > 0) {
          await press(control);
          const after = await call(page, 'advanceUntil', 1);
          row.early = { step: after.clock.step, stands: after.clock.overlay === 'revive' && !after.clock.ended && after.screen.id === id };
          const left = await guardLeft(page);
          if (left > 0) await call(page, 'advance', left);
        }
        row.pressedAt = (await call(page, 'run')).step;
        row.still = short((await keepStill(page, `${out}/prompt-${got.prompts.length}.png`)).sha256);
        await press(await controlOf(got.answer));
        const after = await call(page, 'advanceUntil', 1);
        const state = await call(page, 'gameState');
        row.after = { step: after.clock.step, overlay: after.clock.overlay, ended: after.clock.ended, route: state.run.end?.route ?? null, charges: state.rider.reviveLeft, hp: state.rider.hp, maxHp: state.rider.maxHp, screen: after.screen.id };
        if (after.clock.ended) { got.end = { step: after.clock.step, screen: after.screen }; break; }
        if (after.clock.overlay === 'revive') throw new Error(`the press of ${got.answer} at step ${row.pressedAt}, the guard over, chose nothing: the prompt stands`);
        if (rise && got.risen === null) got.risen = { step: after.clock.step, screen: `${after.screen.id}/${after.screen.moment}`, still: short((await keepStill(page, `${out}/risen.png`)).sha256) };
      } else if (id === SEAM.screens.hand) {
        const left = await guardLeft(page);
        if (left > 0) await call(page, 'advance', left);
        await press(await controlOf(SEAM.controls.card(0)));
        await call(page, 'advanceUntil', 1);
        got.hands += 1;
      } else if (!LIVE.includes(id)) {
        throw new Error(`the standing knight met the screen ${id}, which this ride answers nothing to (step ${r.clock.step})`);
      }
    }
    const stands = await call(page, 'screen');
    const run = await call(page, 'run');
    got.end = { ...got.end, stands: `${stands.id}/${stands.moment}`, id: stands.id, run: { step: run.step, tick: run.tick, phase: run.phase, end: run.end, hash: run.hash }, still: (await keepStill(page, `${out}/end.png`)).sha256 };
    got.replay = await call(page, 'gameReplay');
    writeFileSync(at(`${out}/ride.json`), `${JSON.stringify(got.replay)}\n`);
  } catch (e) {
    got.faults.push(String(e.message ?? e).split('\n')[0]);
  }
  got.faults.push(...opened.faults);
  got.outside = opened.outside.length;
  await opened.close();
  return got;
}

/** A recording met again: by the rules alone, and on a fresh page of the window stepped to its last step. */
async function again(browser, baseUrl, window, replay, out) {
  const check = checkFile(rules, replay);
  const opened = await openGamePage(browser, baseUrl, window, { needs: LOAD_NEEDS });
  try {
    await loadRide(opened.page, replay);
    const run = await call(opened.page, 'toTick', replay.steps, 'step');
    const met = await call(opened.page, 'checkReplay');
    const stands = await call(opened.page, 'screen');
    const still = await keepStill(opened.page, `${out}/end-loaded.png`);
    return { rules: { equal: check.equal, checkpoints: check.checkpoints, words: differenceWords(check) }, page: { step: run.step, hash: run.hash, end: run.end, equal: met.equal, whole: met.whole, made: met.made, matched: met.matched, recorded: met.recorded }, stands: `${stands.id}/${stands.moment}`, id: stands.id, still: still.sha256, faults: [...opened.faults] };
  } finally {
    await opened.close();
  }
}

ensureBuilt();
mkdirSync(at(OUT), { recursive: true });
const site = await serveDist();
const launched = await launch({ gpu: false });
const record = { level, seed: cfg.seed, charges, browser: launched.version ?? null, drawing: launched.drawing ?? null, rides: [] };
try {
  say(charges > 0, `the data gives the Revive ${charges} charge(s); the level is the first ride's, ${level}; the seed the config's, ${cfg.seed}`);
  for (const window of windows) {
    for (const rise of [false, true]) {
      const got = await ride(launched.browser, site.url, window, rise);
      const name = `${window.name}, ${got.answer} by the ${got.device}`;
      const { replay, ...kept } = got;
      record.rides.push(kept);
      say(got.faults.length === 0 && got.outside === 0, `${name}: the ride was made with no fault of the page and no request that left the machine${got.faults.length ? `: ${got.faults.join('; ')}` : ''}`);
      if (!replay) continue;
      const p = got.prompts[0];
      say(got.prompts.length === (rise ? charges : 1) && p.moment === prompt.MOMENT && p.charges === charges, `${name}: the knight fell by the game at step ${p?.at} and the prompt stood (${p?.moment}), ${p?.charges} charge(s) left; ${got.hands} hand(s) answered before the end`);
      say(got.prompts.every((q) => q.inputFrom > q.at && q.early !== null && q.early.stands), `${name}: the press inside the guard (${p.inputFrom - p.at} steps) chose nothing: the prompt stood on after it, no end`);
      if (!rise) {
        say(p.pressedAt === p.inputFrom && p.after.ended && p.after.route === 'death' && p.after.step === p.pressedAt + 1 && p.after.charges === charges, `${name}: pressed with the guard over at step ${p.pressedAt}, the run ended by death at step ${p.after.step}, no charge spent`);
      } else {
        say(got.prompts.every((q, i) => q.pressedAt === q.inputFrom && !q.after.ended && q.after.overlay === null && q.after.charges === charges - i - 1 && q.after.hp === q.after.maxHp * data.number('revive_health') && LIVE.includes(q.after.screen)), `${name}: pressed with the guard over at step ${p.pressedAt}, the prompt shut, ${p.after.charges} charge(s) left, health ${p.after.hp} of ${p.after.maxHp}, the ride went on (${got.risen?.screen})`);
        say(got.end.run.end?.route === 'death' && got.end.run.step > got.prompts[got.prompts.length - 1].pressedAt + 1, `${name}: with no charge left the next fall asked nothing and ended the run by death at step ${got.end.run.step}`);
      }
      say(got.end.id === DEFEAT && replay.end?.route === 'death' && replay.steps === got.end.run.step, `${name}: the page stepped on stands on ${got.end.stands}; its recording: ${replay.steps} steps, ${replay.inputs.length} inputs, ${replay.checkpoints.length} checkpoints, end ${JSON.stringify(replay.end)}`);
      const answers = replay.inputs.filter((i) => i.type === 'prompt');
      say(answers.length === got.prompts.length && answers.every((a, i) => a.prompt === 'revive' && a.rise === rise && a.tick === got.prompts[i].pressedAt), `${name}: the recording holds ${answers.length} answer(s) to the prompt, each the press after the guard: ${JSON.stringify(answers)}`);
      const met = await again(launched.browser, site.url, window, replay, `${OUT}/${window.name}-${rise ? 'rise' : 'fall'}`);
      kept.again = met;
      say(met.rules.equal, `${name}: the recording played by the rules alone meets its ${met.rules.checkpoints} checkpoints and its end${met.rules.words ? `: ${met.rules.words}` : ''}`);
      say(met.faults.length === 0 && met.page.equal && met.page.whole && met.page.hash === got.end.run.hash && met.id === DEFEAT, `${name}: loaded on a fresh page and stepped to step ${met.page.step}: ${met.page.matched} of ${met.page.recorded} checkpoints met, the end equal, state hash ${met.page.hash} as the live page's, and it stands on ${met.stands}`);
      note(`${name}: the end's picture live ${short(got.end.still)} (${got.end.stands}), of the loaded recording ${short(met.still)} (${met.stands}): ${met.still === got.end.still ? 'the same bytes' : 'not the same bytes'}`);
    }
  }
} finally {
  await launched.browser.close();
  await site.close?.();
}
writeFileSync(at(`${OUT}/fall-press.json`), `${JSON.stringify(record, null, 1)}\n`);
console.log(`fall-press page-check: the record is ${OUT}/fall-press.json, the pictures beside it`);
console.log(`fall-press page-check: ${bad === 0 ? 'ALL PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
