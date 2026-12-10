// THE FINGER'S REST ON A SLOW PAGE, ON THE BUILT SITE (the lead's order of Dec 7, 2026, 3:22 AM MT, on floor
// reader 6's table 28: "the 0.40 s may be counted in pictures drawn and not in time ... at 5 pictures a second
// a press of 732 ms still chose the card and no sheet showed. ORDERED: the hold is counted by the clock of the
// page; one test on a slow page, red first"; his YES of 3:33 AM: "counted in the seconds of the pictures").
// The core's own test is tests/app/hand-rest-clock.test.ts; this check is the page's: that src/app/game.ts
// tells the core the seconds the finger has rested, at each picture and at the lift.
//
// THE SETTING that holds the time of the long press: `level_up_long_press_s` (kit/addenda/037, rule 4).
// THE SLOW PAGE: the check holds every picture of the page back until SLOW_PICTURE_MS have gone since the one
// before (a wait of the check's own, in the page, before the page's own loop runs), so the rules' loop steps
// less than a picture's own time at each (`sim_max_frame_dt_s`, src/sim/loop/accumulator.ts `frame`).
//
// The proof holds when, on the first hand of a fresh ride, at rest:
//   1. the page is slow: the pictures that span the long press step fewer steps than the long press has;
//   2. a finger rests on a card: the sheet's fact (`ui().handDetail`) stands less than OVER_PICTURES pictures
//      of the slow page after the setting's time, and nothing is chosen. HOW FAR OVER THE SETTING A SLOW PAGE
//      MAY OPEN THE SHEET: the fact stands at the first picture whose stamp lies the setting's time after the
//      landing, so less than one picture over it by the stamps; and that picture is then drawn, which takes
//      the slow page a picture's time more;
//   3. a finger that lands on a card and lifts after HELD_TIMES the setting's time, by the stamps of the two
//      events, chooses nothing (reader 6: "a press of 732 ms still chose the card");
//   4. a tap, down and up at once, still chooses.
// `--window=<name>` (default phoneUpright).
// Last line: `hand-rest-slow: PASS` or `hand-rest-slow: FAIL`; exit code 0 only on PASS.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config, readJson } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game).
const PATIENCE_MS = 240000;
const REST_MS = 50;
/** The steps the watch asks of the page's core on each picture before the first hand opens. */
const HASTE = 30;
/** The slow page: the least time between two pictures, in ms (reader 6's table 28: "about 5 pictures a second here"; the check's own, a little slower). */
const SLOW_PICTURE_MS = 250;
/** How many pictures of the slow page after the setting's time the sheet's fact stands, read when its picture is done (2 above). */
const OVER_PICTURES = 2;
/** How long the finger of 3 is held, in the setting's time (the check's own: over it, and under what the steps of a slow page make of it). */
const HELD_TIMES = 1.5;
/** The pictures waited after a lift before the hand is read again. */
const AFTER = 3;
const MS_A_SECOND = 1000;
const FIRST_CARD = 'card:0';
const WINDOW = 'phoneUpright';
const FINGER = 7;

const settings = readJson('src/data/settings.json');
const setting = (name) => {
  const row = settings[name];
  if (row === undefined || typeof row.value !== 'number') throw new Error(`No number of the setting ${name} in src/data/settings.json.`);
  return row.value;
};
const LONG_MS = setting('level_up_long_press_s') * MS_A_SECOND;
/** The steps the rules' loop takes in one picture of the slow page, at most, and the steps the long press has. */
const STEPS_A_PICTURE = Math.min(SLOW_PICTURE_MS / MS_A_SECOND, setting('sim_max_frame_dt_s')) * setting('sim_step_hz');
const LONG_STEPS = setting('level_up_long_press_s') * setting('sim_step_hz');

/** Put in the page before its own code: the ride to the first hand hastened, the page's own Pause resumed, the pictures held back once the hand is met, the sheet's fact stamped. */
const WATCH_SCRIPT = `(() => {
  const W = (window.__handRest = { resumed: 0, hastened: 0, faults: [], pictures: 0, slow: false, last: 0, gaps: [], detailAt: null, downAt: null });
  const look = (t) => {
    try {
      // The slow page: this picture waits here until its time has come.
      if (W.slow) { while (performance.now() - W.last < ${SLOW_PICTURE_MS}) { /* the wait */ } }
      const now = performance.now();
      if (W.slow && W.last > 0) W.gaps.push(now - W.last);
      W.last = now;
      W.pictures += 1;
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      if (state) {
        const ui = g.core.ui();
        if (state.run.pause !== null && (ui.selfPause ?? null) !== null && g.pressControl('run.pause.resume')) W.resumed += 1;
        if (state.run.overlay === null && !W.met) {
          for (let i = 0; i < ${HASTE}; i++) {
            const at = g.state();
            if (at === null || at.run.overlay !== null || at.run.pause !== null || at.run.end !== null) break;
            g.core.step();
            W.hastened += 1;
          }
        } else if (state.run.overlay !== null && state.run.overlay.kind === 'hand') W.met = true;
        // The sheet's fact is read once the pictures of this frame are done (the page's own loop runs after this
        // watch), and stamped then.
        setTimeout(() => {
          try { if (W.downAt !== null && W.detailAt === null && (g.core.ui().handDetail ?? null) !== null) W.detailAt = performance.now(); } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
        }, 0);
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const name = arg('window') ?? WINDOW;

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
/** The stalls of each window's ride, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
const say = (ok, text) => { if (!ok) bad += 1; console.log(`hand-rest-slow: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`hand-rest-slow: drawing with ${drawing}`);

try {
  const win = config().windows[name];
  if (typeof win !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
  // The window as its device opens it: the points, the px a point and the touch of its family (tests/app/true-window.mjs).
  const context = await browser.newContext(trueWindow(name).context);
  await context.addInitScript(STALL_WATCH);
  await context.addInitScript(WATCH_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  await page.goto(`${site.url}?mode=live&window=${name}`);
  const until = async (what, test, given, patience = PATIENCE_MS) => {
    const t0 = Date.now();
    for (;;) {
      if (await page.evaluate(test, given)) return true;
      if (Date.now() - t0 > patience) { say(false, `${name}: ${what} did not come in ${patience} ms`); return false; }
      await new Promise((r) => setTimeout(r, REST_MS));
    }
  };
  const read = () => page.evaluate(() => {
    const g = window.game;
    const state = g.state();
    const open = state === null ? null : state.run.overlay;
    const hand = open !== null && open.kind === 'hand' ? open : null;
    const ui = g.core.ui();
    return {
      hand: hand === null ? null : hand.handNo,
      cards: hand === null ? null : JSON.stringify(hand.cards),
      part: (ui.handMoment ?? null) === null ? null : ui.handMoment.name,
      detail: ui.handDetail ?? null,
      paused: state !== null && state.run.pause !== null,
      pictures: window.__handRest.pictures,
    };
  });
  /** A pointer of the finger on the middle of a control as the page lays it; the stamp the browser gave the event, in ms. */
  const finger = (type, id) => page.evaluate(({ type, id, pointer }) => {
    const canvas = document.getElementById('stage');
    const k = window.game.controls().find((b) => b.id === id);
    if (!k || !canvas) return null;
    const r = canvas.getBoundingClientRect();
    const at = { clientX: r.left + r.width * (k.x + k.width / 2) / canvas.width, clientY: r.top + r.height * (k.y + k.height / 2) / canvas.height };
    const event = new PointerEvent(type, { pointerId: pointer, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, button: 0, ...at });
    // The landing's stamp is kept for the watch: the sheet's fact is timed from it.
    if (type === 'pointerdown') { const W = window.__handRest; W.detailAt = null; W.downAt = event.timeStamp; }
    (type === 'pointerdown' ? canvas : window).dispatchEvent(event);
    return event.timeStamp;
  }, { type, id, pointer: FINGER });
  const atRest = () => until('the hand at rest, unpaused', () => {
    const g = window.game;
    const s = g && g.state ? g.state() : null;
    const ui = s ? g.core.ui() : null;
    return !!s && s.run.pause === null && s.run.overlay !== null && s.run.overlay.kind === 'hand' && (ui.handMoment ?? null) !== null && ui.handMoment.name === 'rest';
  });
  const pictures = async (n) => until(`${n} pictures more`, (to) => window.__handRest.pictures >= to, (await read()).pictures + n);
  const same = (a, b) => a.hand === b.hand && a.cards === b.cards;

  const title = await until('the Title', () => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride'));
  const began = title && await page.evaluate(() => window.game.pressControl('menu.title.ride'));
  say(began === true, `${name}: RIDE pressed on the Title of a fresh save`);
  // The window is the judged one AS ITS DEVICE OPENS IT (tests/app/true-window.mjs): the family the page lays is the window's own.
  const laidFamily = await page.evaluate(() => window.game.layout().family);
  say(laidFamily === trueWindow(name).family, `${name}: the page lays the family of the window, ${trueWindow(name).family} (it lays ${laidFamily})`);

  // 1. The page is slow.
  const spanned = Math.ceil(LONG_MS / SLOW_PICTURE_MS);
  say(spanned * STEPS_A_PICTURE < LONG_STEPS, `${name}: the slow page steps at most ${STEPS_A_PICTURE} steps a picture: ${spanned} pictures span the long press of ${LONG_MS} ms (level_up_long_press_s) and step ${spanned * STEPS_A_PICTURE} of its ${LONG_STEPS} steps`);

  // 2. A finger rests: the sheet's fact by the clock.
  let rested = null;
  if (began === true && await atRest()) {
    await page.evaluate(() => { const W = window.__handRest; W.slow = true; W.gaps = []; });
    await pictures(AFTER);
    if (await atRest()) {
      const before = await read();
      const downAt = await finger('pointerdown', FIRST_CARD);
      const stood = await until('the sheet of the card', (hand) => {
        const g = window.game;
        const s = g.state();
        const W = window.__handRest;
        return W.detailAt !== null || s === null || s.run.pause !== null || s.run.overlay === null || s.run.overlay.handNo !== hand;
      }, before.hand);
      const told = await page.evaluate(() => { const W = window.__handRest; return { detailAt: W.detailAt, gap: W.gaps.length === 0 ? null : Math.max(...W.gaps), least: W.gaps.length === 0 ? null : Math.min(...W.gaps), pictures: W.gaps.length }; });
      const shown = await read();
      await finger('pointerup', FIRST_CARD);
      await pictures(AFTER);
      rested = { before, downAt, stood, told, shown, after: await read() };
    }
  }
  const over = rested === null || rested.downAt === null || rested.told.detailAt === null ? null : rested.told.detailAt - rested.downAt - LONG_MS;
  say(rested !== null && rested.told.least !== null && rested.told.least >= SLOW_PICTURE_MS, `${name}: the pictures of the slow page came ${rested?.told.least?.toFixed(0) ?? null} to ${rested?.told.gap?.toFixed(0) ?? null} ms apart (${rested?.told.pictures ?? 0} of them)`);
  say(rested !== null && rested.stood && over !== null && over >= 0 && over < OVER_PICTURES * rested.told.gap,
    `${name}: a finger rests on ${FIRST_CARD}: the sheet's fact stood ${over === null ? null : over.toFixed(0)} ms after the long press's ${LONG_MS} ms, under ${OVER_PICTURES} pictures of this page (${rested === null || rested.told.gap === null ? null : (OVER_PICTURES * rested.told.gap).toFixed(0)} ms) (${JSON.stringify(rested === null ? null : { detail: rested.shown.detail, paused: rested.shown.paused })})`);
  say(rested !== null && rested.after.part === 'rest' && same(rested.before, rested.after) && rested.after.detail === null, `${name}: its lift chose nothing and the sheet is gone (${JSON.stringify(rested === null ? null : { part: rested.after.part, hand: rested.after.hand, detail: rested.after.detail })})`);

  // 3. A press longer than the setting, lifted before a slow page's steps make it a rest.
  let held = null;
  if (rested !== null && await atRest()) {
    const before = await read();
    const down = await finger('pointerdown', FIRST_CARD);
    // The lift is made in the page, at the first moment the clock says the hold is over: no picture is waited for.
    const up = down === null ? null : await page.evaluate(({ id, pointer, from, hold }) => new Promise((done) => {
      const lift = () => {
        if (performance.now() - from < hold) { setTimeout(lift, 1); return; }
        const canvas = document.getElementById('stage');
        const k = window.game.controls().find((b) => b.id === id);
        if (!k || !canvas) { done(null); return; }
        const r = canvas.getBoundingClientRect();
        const event = new PointerEvent('pointerup', { pointerId: pointer, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, button: 0, clientX: r.left + r.width * (k.x + k.width / 2) / canvas.width, clientY: r.top + r.height * (k.y + k.height / 2) / canvas.height });
        window.dispatchEvent(event);
        done(event.timeStamp);
      };
      lift();
    }), { id: FIRST_CARD, pointer: FINGER, from: down, hold: LONG_MS * HELD_TIMES });
    await pictures(AFTER);
    held = { before, down, up, after: await read() };
  }
  const heldMs = held === null || held.down === null || held.up === null ? null : held.up - held.down;
  say(held !== null && heldMs !== null && heldMs >= LONG_MS && held.after.part === 'rest' && same(held.before, held.after),
    `${name}: a finger held ${heldMs === null ? null : heldMs.toFixed(0)} ms on ${FIRST_CARD}, over the long press's ${LONG_MS} ms, and lifted chose nothing (${JSON.stringify(held === null ? null : { part: held.after.part, hand: held.after.hand, from: held.before.hand })})`);

  // 4. A tap still chooses.
  let tap = null;
  if (held !== null && await atRest()) {
    const before = await read();
    await finger('pointerdown', FIRST_CARD);
    await finger('pointerup', FIRST_CARD);
    const chose = await until('the choice', () => {
      const g = window.game;
      const s = g.state();
      const ui = g.core.ui();
      return ((ui.handMoment ?? null) !== null && ui.handMoment.name === 'choice') || s === null || s.run.overlay === null;
    });
    tap = { before, chose, after: await read() };
  }
  say(tap !== null && tap.chose && (tap.after.part === 'choice' || tap.after.hand !== tap.before.hand), `${name}: a tap on ${FIRST_CARD} chose (${JSON.stringify(tap === null ? null : { part: tap.after.part, hand: tap.after.hand, from: tap.before.hand })})`);

  const told = await page.evaluate(() => window.__handRest);
  console.log(`hand-rest-slow: NOTE  ${name}: the ride before the first hand was hastened by ${told.hastened} steps of the page's own core; the page paused itself on a stalled picture and was resumed ${told.resumed} times`);
  say(faults.length === 0 && told.faults.length === 0, `${name}: the page threw nothing (${JSON.stringify([...faults, ...told.faults].slice(0, 3))})`);
  stallsHeld(say, stallLines, 'hand-rest-slow', name, await stallsOf(page));
  await context.close();
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`hand-rest-slow: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
