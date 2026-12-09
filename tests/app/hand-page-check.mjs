// node tests/app/hand-page-check.mjs [--window=<name>]
// THE LEVEL UP MOMENT ON THE REAL PAGE (kit/addenda/037, rule 9: "The app counts the moment in the steps of the
// page's loop"; the lead's order of Dec 6, 2026, 10:11 AM MT: "THE WIRING (the page imports the moment and
// counts it in the steps of the page's loop)"). tests/app/hand-wiring.test.ts holds the count step by step on
// the app's core under Node; this holds that the BUILT PAGE, running by its own clock (mode=live, a fresh
// save), plays it: a ride begun from the Title, the knight left standing until the first hand opens.
// The page is watched from inside, at every picture the browser asks of it: the rules' tick, the open hand and
// the moment's frame as the screens are told it (`window.game.core.ui().handMoment`). A picture drawn in
// software may hold several steps of the loop, so no line here counts steps one by one; each holds what is true
// of any two pictures.
// A stalled picture pauses the ride by the plan's own rule (game-plan/BALANCE-feel.md l.412); outside a hand the
// watch resumes it and says how often.
// THE RIDE BEFORE THE FIRST HAND IS HASTENED: drawn in software the page takes many steps' time a picture, and
// the first hand is hundreds of steps away. Until a hand opens the watch asks the page's own core for steps
// beside the loop's and says how many; from the step a hand opens it asks none, so the moment proved is counted
// by the page's loop alone.
// The proof holds when:
//   1. the hand's first picture already tells the moment, in its entrance;
//   2. through the entrance the moment counts more steps than the rules take (the app holds the rules);
//   3. a press on a card in the entrance is not taken: the same hand stands when the moment is at rest;
//   4. the light the field keeps at rest is the setting's (`level_up_field_light`, read by name);
//   5. a press on a card at rest is taken and the choice is told; through the choice the rules take no step,
//      and Pause pressed in it is not taken;
//   6. after the choice the hand is gone, the moment is told no more, and the ride goes on unpaused (a Pause
//      the page lays itself on a stalled picture is resumed by the watch and told; `--stall` holds a picture
//      there to prove it). The watch ends on the first picture past its count that the page did not pause itself on.
//   7. the hand's painting ahead (src/app/hand-ahead.ts) was made, and in no picture the ride's clock ran in
//      but under the hand (the lead's ruling of Dec 8, 2026, 2:30 AM MT: "never in a picture that makes a
//      step"; tests/app/hand-ahead.test.ts holds the rule picture by picture).
//   8. no Pause the page laid on itself stands on a picture of the page's own making (tests/app/stall-watch.mjs:
//      the page's own code ran for more than half of it). The stalls of the ride are said on the line before
//      the last, `hand-page: STALLS`.
// Last line: `hand-page: PASS` or `hand-page: FAIL`; exit code 0 only on PASS.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config, readJson } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit, and the rest between two askings.
const PATIENCE_MS = 240000;
const REST_MS = 100;
// The pictures the ride is watched for after the moment is told no more (the check's own; no number of the game).
const AFTER = 5;
/** The steps the watch asks of the page's core on each picture before the first hand opens. */
const HASTE = 30;
// `--stall`: THE PICTURE AFTER THE CHOICE IS HELD by the watch itself, as a machine that draws in software now
// and then holds one (seen once in the whole check of trial/t53's second head, Dec 6, 2026, 4:39 PM MT: the
// page paused itself there and line 6 went red). The hold is the check's own, long past any stall the plan
// names (game-plan/BALANCE-feel.md l.412); the proof says whether the page paused itself on it.
const STALL = process.argv.includes('--stall');
const STALL_MS = 3000;
const FIRST_CARD = 'card:0';
const FIELD_LIGHT = 'level_up_field_light';

/**
 * Put in the page before its own code: at every picture the browser asks for, one row of the ride (kept when
 * anything of it changed), and the presses of the proof made at the very picture each belongs to.
 */
const WATCH_SCRIPT = `(() => {
  const W = (window.__handPage = { rows: [], pressed: {}, after: 0, done: false, faults: [], resumed: 0, hastened: 0 });
  const look = () => {
    try {
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      if (state && !W.done) {
        const open = state.run.overlay;
        const hand = open !== null && open.kind === 'hand' ? open : null;
        const ui = g.core.ui();
        const told = 'handMoment' in ui ? ui.handMoment : undefined;
        const m = told === undefined || told === null ? told : { name: told.name, step: told.step, steps: told.steps, field: told.parts.field };
        const row = { tick: state.run.gateTick, clock: state.clock.tick, hand: hand === null ? null : hand.handNo, paused: state.run.pause !== null, self: (ui.selfPause ?? null) !== null, screen: g.screen().id, moment: m === undefined ? 'absent' : m };
        // A picture drawn in software may stall, and a stalled frame is a focus lost: the page pauses the ride
        // itself (src/app/core.ts, RunFacts.selfPause). That Pause is the machine's, not the proof's: outside a
        // hand it is resumed, and counted.
        if (hand === null && state.run.pause !== null && (ui.selfPause ?? null) !== null && g.pressControl('run.pause.resume')) W.resumed += 1;
        // THE RIDE BEFORE THE FIRST HAND IS HASTENED: a picture drawn in software takes many steps' time, and the
        // first hand is some thousands of steps away. Until a hand opens the watch asks the page's own core for
        // steps beside the loop's (the same core, the same door, step, the loop calls); from the step a hand
        // opens it asks none, so the moment is counted by the page's loop alone, which is what is proved.
        if (hand === null && W.pressed.rest === undefined) {
          for (let i = 0; i < ${HASTE}; i++) {
            const now = g.state();
            if (now === null || now.run.overlay !== null || now.run.pause !== null || now.run.end !== null) break;
            g.core.step();
            W.hastened += 1;
          }
        }
        const last = W.rows[W.rows.length - 1];
        if (last === undefined || JSON.stringify(last) !== JSON.stringify(row)) W.rows.push(row);
        const name = m === undefined || m === null ? null : m.name;
        if (name === 'entrance' && W.pressed.entrance === undefined) W.pressed.entrance = { at: W.rows.length - 1, took: g.pressControl('${FIRST_CARD}') };
        if (name === 'rest' && W.pressed.rest === undefined) W.pressed.rest = { at: W.rows.length - 1, took: g.pressControl('${FIRST_CARD}') };
        if (name === 'choice' && W.pressed.choice === undefined) W.pressed.choice = { at: W.rows.length - 1, took: g.pressControl('pause') };
        // THE WATCH DOES NOT END ON A PICTURE THE PAGE PAUSED ITSELF ON: that Pause is resumed in this very picture
        // (above), and the row was read before it. In a true phone's window drawn in software most pictures pass
        // the stall line (MEASURED Dec 8, 2026: 61 of 78 in phoneUpright), so the sixth picture was such a one and
        // line 6 read a Pause that no longer stood. The watch goes on to the first picture with no Pause of the
        // page's own; a Pause that is not the page's own ends it at once and is red; one that never lifts is red
        // by the check's patience.
        if (W.pressed.rest !== undefined && hand === null) { W.after += 1; if (W.after > ${AFTER} && !(row.paused && row.self)) W.done = true; }
        if (${STALL} && W.pressed.rest !== undefined && hand === null && W.held === undefined) {
          W.held = W.rows.length - 1;
          const from = performance.now();
          while (performance.now() - from < ${STALL_MS}) { /* the picture is held */ }
        }
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

const only = process.argv.find((a) => a.startsWith('--window='))?.slice('--window='.length) ?? null;
const light = readJson(at('src/data/settings.json'))[FIELD_LIGHT]?.value;

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
/** The stalls of each window's ride, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
const say = (ok, text) => { if (!ok) bad += 1; console.log(`hand-page: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`hand-page: drawing with ${drawing}; ${FIELD_LIGHT} = ${light}`);

try {
  say(typeof light === 'number', `the data holds ${FIELD_LIGHT} as a number`);
  const windows = Object.entries(config().windows).filter(([n, w]) => typeof w === 'object' && (only === null ? true : n === only));
  const [name, win] = windows[0] ?? [];
  if (name === undefined) throw new Error(`No window named ${only} in config/showcase.json.`);
  const context = await browser.newContext(trueWindow(name).context);
  await context.addInitScript(STALL_WATCH);
  await context.addInitScript(WATCH_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  await page.goto(`${site.url}?mode=live&window=${name}`);
  const until = async (what, test) => {
    const t0 = Date.now();
    for (;;) {
      if (await page.evaluate(test)) return true;
      if (Date.now() - t0 > PATIENCE_MS) { say(false, `${name}: ${what} did not come in ${PATIENCE_MS} ms`); return false; }
      await new Promise((r) => setTimeout(r, REST_MS));
    }
  };
  const title = await until('the Title', () => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride'));
  const began = title && await page.evaluate(() => window.game.pressControl('menu.title.ride'));
  say(began === true, `${name}: RIDE pressed on the Title of a fresh save`);
  // The window is the judged one AS ITS DEVICE OPENS IT (tests/app/true-window.mjs): the family the page lays is the window's own.
  const laidFamily = title ? await page.evaluate(() => window.game.layout().family) : null;
  say(laidFamily === trueWindow(name).family, `${name}: the page lays the family of the window, ${trueWindow(name).family} (it lays ${laidFamily})`);
  const over = began === true && await until('the first hand and its choice', () => window.__handPage.done);
  const told = await page.evaluate(() => window.__handPage);
  const rows = told.rows;
  console.log(`hand-page: NOTE  ${name}: the page paused itself on a stalled picture and was resumed ${told.resumed} times; the ride before the first hand was hastened by ${told.hastened} steps of the page's own core; resumed ${told.resumed} times (software drawing)`);
  if (!over) console.log(`hand-page: NOTE  ${name}: the last rows kept: ${JSON.stringify(rows.slice(-3))}; the first: ${JSON.stringify(rows.slice(0, 2))}`);
  const of = (part) => rows.filter((r) => r.moment !== null && r.moment !== 'absent' && r.moment.name === part);
  const first = rows.findIndex((r) => r.hand !== null);
  const entrance = of('entrance');
  const rest = of('rest');
  const choice = of('choice');
  const brief = (r) => (r === undefined ? 'none' : `tick ${r.tick}, ${r.moment === null || r.moment === 'absent' ? r.moment : `${r.moment.name} ${r.moment.step ?? '-'}/${r.moment.steps ?? '-'}, field ${r.moment.field}`}`);

  // 1. The hand's first picture tells the moment.
  say(over && first >= 0 && rows[first].moment !== null && rows[first].moment !== 'absent' && rows[first].moment.name === 'entrance' && !rows.slice(0, first).some((r) => r.moment !== null && r.moment !== 'absent'),
    `${name}: the hand's first picture tells the moment in its entrance, and no picture before it tells one (${brief(rows[first])}; ${rows.length} rows kept)`);
  // 2. Through the entrance the moment counts more steps than the rules take.
  const e0 = entrance[0];
  const e1 = entrance[entrance.length - 1];
  const counted = e0 && e1 ? e1.moment.step - e0.moment.step : 0;
  const ruled = e0 && e1 ? e1.tick - e0.tick : 0;
  say(entrance.length > 1 && counted > ruled && entrance.every((r, i) => i === 0 || (r.moment.step >= entrance[i - 1].moment.step && r.tick >= entrance[i - 1].tick)),
    `${name}: through the entrance the moment counted ${counted} steps and the rules took ${ruled} (${entrance.length} pictures: ${brief(e0)} to ${brief(e1)})`);
  // 3. A press in the entrance is not taken.
  say(told.pressed.entrance?.took === false && rest.length > 0 && e0 !== undefined && rest[0].hand === e0.hand,
    `${name}: a press on a card in the entrance was not taken (${JSON.stringify(told.pressed.entrance ?? null)}): hand ${e0?.hand} stands at rest`);
  // 4. The field's light at rest is the setting's.
  say(rest.length > 0 && rest.every((r) => r.moment.field === light) && e0 !== undefined && e0.moment.field > light,
    `${name}: at rest the field keeps ${rest[0]?.moment.field} of its light, the setting's ${light}; the entrance's first picture kept ${e0?.moment.field}`);
  // 5. A press at rest is taken; the choice holds the rules; Pause is not taken in it.
  const ticks = [...new Set(choice.map((r) => r.tick))];
  say(told.pressed.rest?.took === true && choice.length > 0 && ticks.length === 1 && told.pressed.choice?.took === false && choice.every((r) => r.screen !== 'pause' && !r.paused),
    `${name}: a press on a card at rest was taken (${JSON.stringify(told.pressed.rest ?? null)}); the choice stood ${choice.length} pictures on the rules' tick ${ticks.join(', ')}; Pause in it was not taken (${JSON.stringify(told.pressed.choice ?? null)})`);
  // 6. After the choice: no hand, no moment, the ride goes on.
  const lastChoice = choice.length > 0 ? rows.lastIndexOf(choice[choice.length - 1]) : -1;
  const after = lastChoice >= 0 ? rows.slice(lastChoice + 1) : [];
  const gone = after.filter((r) => r.hand === null);
  // A picture the machine stalled pauses the ride by the plan's own rule (game-plan/BALANCE-feel.md l.412); that
  // Pause is the page's own (`self`), the watch resumes it, and it is no fault of the moment: it is counted and
  // told. A Pause that is not the page's own, or one that still stands at the last picture, is red.
  const own = gone.filter((r) => r.paused && r.self);
  say(gone.length > 1 && gone.every((r) => r.moment === null && (!r.paused || r.self)) && !gone[gone.length - 1].paused && gone[gone.length - 1].tick > gone[0].tick,
    `${name}: after the choice the hand is gone, no moment is told and the ride goes on (${gone.length} pictures, ${brief(gone[0])} to ${brief(gone[gone.length - 1])}; ${own.length} of them paused by the page itself on a stalled picture and resumed)`);
  if (STALL) {
    say(told.held !== undefined && own.length > 0 && told.resumed > 0,
      `${name}: --stall: the picture after the choice was held ${STALL_MS} ms by the watch; the page paused itself on it (${own.length} pictures) and the watch resumed it (${told.resumed} times)`);
  }
  // 7. The painting ahead: made, and never in a picture that makes a step but the hand's.
  const ahead = await page.evaluate(() => window.game.aheadLaid());
  say(ahead.length > 0 && ahead.every((made) => !made.clocked || made.hand),
    `${name}: the hand's painting ahead was made ${ahead.length} times, none in a picture the ride's clock ran in but under the hand (${JSON.stringify(ahead)}; the ride's first row at the rules' step ${rows[0]?.clock}, the hand's at ${rows[first]?.clock})`);
  say(faults.length === 0 && told.faults.length === 0, `${name}: the page threw nothing (${JSON.stringify([...faults, ...told.faults].slice(0, 3))})`);
  stallsHeld(say, stallLines, 'hand-page', name, await stallsOf(page));
  await context.close();
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`hand-page: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
