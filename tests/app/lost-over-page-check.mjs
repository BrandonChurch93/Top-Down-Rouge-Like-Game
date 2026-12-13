// node tests/app/lost-over-page-check.mjs [window=NAME]      (after `npm run build`)
// ROW O2639, ON THE BUILT PAGE: UNDER THE LOST CONTROLLER'S PROMPT STANDS THE PAGE THAT STOOD, NOT THE PLAN'S
// SAMPLE (a sight of floor reader 7, Dec 10, 2026; tests/app/lost-over-own-page-owed.test.ts holds the rule under
// Node on the page's twin, tests/app/helpers.ts; no test under Node takes src/app/game.ts in, so the lines of the
// page that lay it are held here).
// THE PLAN: game-plan/LEAD-RULINGS.md l.493, LR370: "CONTROLLER LOST over a hand, a chest or Pause is the same
// prompt in the same place as over live play (LR153). What is under it keeps its choices, its focus and its
// layout and is drawn dimmed as a whole, as any screen under a prompt".
//
// The built page in the driven drive (mode=capture), each judged window. A ride is begun from the Title by the
// page's own control and stepped by the check. Three times the controller is told lost (the core's own word,
// `setControllerLost`, as tests/app/old-steer-page-check.mjs lays the prompt): over live play, over the Pause,
// and over the ride's first hand. The words the page shows are read by its door `shownTexts`.
//   THE PROMPT'S OWN WORDS are read off the page itself: what it shows more over live play with the controller
//   lost than without (that file holds one layer and no sample).
//   THE LINES HELD, over the Pause and over the hand:
//   1. the screen that stands is the lost controller's, at its moment over a page that halts the ride;
//   2. every word the page showed before the controller was lost is shown still (the page that stood, whole);
//   3. every word shown that the page did not show before is one of the prompt's own (no word of a sample);
//   4. every word of the prompt is shown, and its RESUME takes a press;
//   5. the prompt put away by its own control, the page that stood stands again with the words it had.
//   And nothing throws on the page.
// NOT HELD HERE: the picture itself (the dim, the place of the prompt: stills); a chest; the Pause's prompts; the
// two larger Text sizes; the focus under the prompt (tests/app/controller-lost-focus-returns.test.ts).
// No number and no word of the game is typed: the names below are the page's own names of screens and controls.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

const NAME = 'lost-over-page-check';
const TITLE = ['title', 'first_ride'], RIDE = 'menu.title.ride';
const LOST = 'controller_lost', OVER = 'ctrl_lost_over_overlay', LIVE = 'ctrl_lost_live', RESUME = 'run.ctrl.lost_resume';
const PAUSE = 'pause', PAUSE_CONTROL = 'pause', PAUSE_RESUME = 'run.pause.resume', HAND = 'level_up';
/** The rules' steps the ride goes before the first reading (the check's own; the scene has drawn once). */
const FIRST_STEPS = 2;
/** How many words a line shows of all it found (the check's own). */
const SHOWN = 8;

const only = process.argv.find((a) => a.startsWith('window='))?.slice('window='.length) ?? null;
const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object').map(([name]) => name).filter((name) => only === null || name === only);
ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`${NAME}: NOTE  the browser draws in ${drawing}`);
const few = (list) => list.slice(0, SHOWN).map((w) => `"${w}"`).join(', ');

for (const name of windows) {
  const context = await browser.newContext(trueWindow(name).context);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
  const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
  /** The screen that stands and the words it shows, drawn first. */
  const read = () => run(async (resume) => {
    const g = window.game; await g.draw();
    return { id: g.screen().id, moment: g.screen().moment ?? null, words: g.shownTexts(), resume: g.controls().some((c) => c.id === resume && c.enabled) };
  }, RESUME);
  /** The controller told lost, or the prompt put away by its own control; a step of the rules after either. */
  const lose = () => run(() => { window.game.core.setControllerLost(true); window.game.advance(1); });
  const putAway = () => run((resume) => { window.game.pressControl(resume); window.game.advance(1); }, RESUME);

  const started = await run(async ({ title, ride, steps }) => {
    await window.showcase.ready;
    const g = window.game;
    g.openScreen(title[0], title[1]); await g.draw();
    g.pressControl(ride); g.advance(steps);
    return { run: g.state() !== null };
  }, { title: TITLE, ride: RIDE, steps: FIRST_STEPS });
  // Over live play: the prompt's own words, read off the page.
  const riding = await read();
  await lose();
  const live = await read();
  const prompt = (live.words ?? []).filter((w) => !(riding.words ?? []).includes(w));
  await putAway();
  const rides = await read();
  say(started.run === true && live.id === LOST && live.moment === LIVE && prompt.length > 0 && live.resume === true && rides.id === riding.id,
    `${name}: a ride from the Title; the controller lost over live play lays the prompt (${live.id}/${live.moment}), its own words ${prompt.length}: ${few(prompt)}; put away, the ride stands (${rides.id})`);
  if (!(started.run === true && live.id === LOST && prompt.length > 0)) { say(faults.length === 0, `${name}: nothing throws on the page: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`); await context.close(); continue; }

  const roads = [
    { said: 'the Pause', screen: PAUSE, to: () => run((control) => { window.game.pressControl(control); window.game.advance(1); }, PAUSE_CONTROL), leave: () => run((control) => { window.game.pressControl(control); window.game.advance(1); }, PAUSE_RESUME) },
    { said: 'the first hand', screen: HAND, to: () => run((hand) => { const g = window.game; const limit = g.handLimitSteps(); for (let n = 0; g.screen().id !== hand && n < limit; n++) g.advance(1); }, HAND), leave: async () => undefined },
  ];
  for (const road of roads) {
    await road.to();
    const before = await read();
    await lose();
    const under = await read();
    await putAway();
    const again = await read();
    await road.leave();
    const at = `${name}, over ${road.said}`;
    const stood = before.id === road.screen;
    say(stood && under.id === LOST && under.moment === OVER, `${at}, 1: ${road.said} stood (${before.id}/${before.moment}), and the screen with the controller lost is the prompt's over a page that halts the ride (${under.id}/${under.moment})`);
    if (!(stood && under.id === LOST)) continue;
    const gone = before.words.filter((w) => !under.words.includes(w));
    say(gone.length === 0, `${at}, 2: every word the page showed before is shown under the prompt (${before.words.length} words; not shown ${gone.length}${gone.length ? `: ${few(gone)}` : ''})`);
    const strange = under.words.filter((w) => !before.words.includes(w) && !prompt.includes(w));
    say(strange.length === 0, `${at}, 3: every word shown that the page did not show before is the prompt's own (${under.words.length} words shown; of a page that did not stand ${strange.length}${strange.length ? `: ${few(strange)}` : ''})`);
    const lacking = prompt.filter((w) => !under.words.includes(w));
    say(lacking.length === 0 && under.resume === true, `${at}, 4: every word of the prompt is shown and its RESUME takes a press (lacking ${lacking.length}${lacking.length ? `: ${few(lacking)}` : ''}; RESUME ${under.resume ? 'live' : 'NOT live'})`);
    const changed = [...before.words.filter((w) => !again.words.includes(w)), ...again.words.filter((w) => !before.words.includes(w))];
    say(again.id === before.id && again.moment === before.moment && changed.length === 0, `${at}, 5: the prompt put away, the page that stood stands again with its words (${again.id}/${again.moment}; words changed ${changed.length}${changed.length ? `: ${few(changed)}` : ''})`);
  }
  say(faults.length === 0, `${name}: nothing throws on the page: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
  await context.close();
}
await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
