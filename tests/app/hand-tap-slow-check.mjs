// A TAP ON A CARD OF THE OPEN HAND ON A SLOW PAGE, BY THE BROWSER'S OWN TOUCH, ON THE BUILT SITE.
// Found by floor reader 1 on the built page of trial/t65 48134a75, Dec 11, 2026 (his mail to the screens app
// builder of 4:00 AM MT): "ON A SLOWED PAGE A TAP ON A CARD OF THE OPEN HAND IS NOT TAKEN ... 6 of 6 taps of
// 60 ms and 4 of 4 taps of 250 ms on the middle of card:0 chose nothing; the hand at rest, pause null, the gate
// past ..., pointerdown and pointerup both reached the canvas". The owner's yes of 4:04 AM MT: "I want your
// probe as a failing check under tests/app", with two asks: "(1) each tap's down and up carry their own stamps
// (the 60 ms apart told to the browser, not the time the probe waited), or are sent without waiting between;
// (2) it prints, for a tap not taken, what the page stood on at the lift (screen and moment at the down and at
// the lift, ui.handDetail at the picture before the lift)".
//
// WHAT IT IS BESIDE tests/app/hand-rest-slow-check.mjs: that check's clause 4 ("a tap, down and up at once,
// still chooses") makes its two pointers in the page and hands them to the page in one task. Here the tap is
// the browser's own touch (the protocol's Input.dispatchTouchEvent): a touch's start and its end, each told to
// the browser with its own stamp, TAP_MS apart, and both sent before either is answered (ask 1, both halves).
// The browser makes the pointers of them and hands them to the page when the page's pictures let it.
//
// THE RULE HELD: kit/addenda/037-level-up-is-a-moment.md, rule 4 ("A long press never chooses, and lifting the
// finger closes the sheet") and l.112 ("a press and a release on the same card"): a finger that lands on a
// card of the hand at rest and lifts before `level_up_long_press_s` is a tap, and a tap chooses the card.
// THE SLOW PAGE: as in hand-rest-slow-check.mjs, the check holds every picture of the page back until
// SLOW_PICTURE_MS have gone since the one before (a wait of the check's own, in the page, before the page's
// own loop runs).
//
// WHAT IT FOUND (floor reader 1, Dec 11, 2026, on the built page of trial/t65 48134a75): the taps of the first
// probe were no taps when they reached the page. That probe sent the lift 60 ms after the ANSWER of the down;
// the slow page answered a picture late and the browser stamped the lift 407, 449 and 647 ms after the down
// (MEASURED, 3 of 3 taps not taken), over `level_up_long_press_s`: each was the long press, which by rule 4
// never chooses. With the stamps told to the browser 60 ms apart (ask 1) the first tap chose on the slow page.
// So the tap's clause (3) stands as a GUARD: it was green in every run made (the candidate upright at 1 px a
// point and sideways Text 125 at 1.5; main caf5e0f3 upright at the device's 3). THE RED IS THE HOLD (2a), and
// only where the page hears the down late: on main caf5e0f3's build at the device's 3 px a point, on a machine
// whose pictures came 318 to 818 ms apart, a hold of 1400 ms by its stamps CHOSE (down stamped 33172 and heard
// 34620, after the lift's own stamp 34572; no detail at the lift), and on the candidate a hold of 450 ms chose
// (see HOLD_PICTURES_OVER). Whether that is a fault of rule 4 or the stated price of `restLanded` is the owner's.
//
// The proof holds when, on the first hand of a fresh ride, at rest:
//   1. the page is slow: its pictures come SLOW_PICTURE_MS apart or more;
//   2a. a touch on the card held HOLD_PICTURES_OVER slow pictures over the long press by its stamps chooses
//       nothing (the long press). A hold only just over it may choose on a slow page: see HOLD_PICTURES_OVER;
//   2. each tap sent while the hand stands reaches the page as one pointerdown on the canvas and one pointerup,
//      by the stamps of the two under the long press's time;
//   3. EVERY such tap chooses (up to TAPS are sent, until one chooses). For a tap not taken a NOTE says what
//      the page stood on at its down and at its lift, and what the hand read after it (ask 2);
//   4. where no tap chose on the slow page: with the pictures let go again, the same tap chooses (the tap of
//      the check is sound). Where the machine's own pictures are slow this clause may fail with clause 3.
// `--window=<name>` (default phoneUpright). `--px=<n>`: the px a point the window is opened at, for a machine
// that cannot draw the device's own in time (the check's own; default: the device's own, tests/app/true-window.mjs).
// `--text=<pct>`: the Text size, set by the page's own door before the ride (default: the page's own).
// `--hold=<ms>`: the hold of clause 2a by its stamps (default: the long press and HOLD_PICTURES_OVER slow pictures).
// Last line: `hand-tap-slow: PASS` or `hand-tap-slow: FAIL`; exit code 0 only on PASS.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { readJson } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game).
const PATIENCE_MS = 240000;
const REST_MS = 50;
/** The steps the watch asks of the page's core on each picture before the first hand opens. */
const HASTE = 30;
/** The slow page: the least time between two pictures, in ms (as tests/app/hand-rest-slow-check.mjs). */
const SLOW_PICTURE_MS = 250;
/** The tap: the time from its down to its up as the browser is told it, in ms (the check's own; floor reader 1's taps were of 60 ms). */
const TAP_MS = 60;
/** The most taps sent to the hand on the slow page (the check's own). */
const TAPS = 4;
/**
 * The hold: a touch whose lift is told to the browser this many slow pictures over the long press (the check's
 * own). It is the way floor reader 1's first probe lost its taps: it waited for the answer of the down before
 * it sent the lift, the slow page answered a picture late, and the browser stamped the lift 407 to 647 ms after
 * the down (MEASURED, 3 of 3), over the long press. Such a touch is the long press and chooses nothing.
 * WHY PICTURES OVER IT: the page counts a landing it hears after a newer picture from that picture
 * (src/app/game.ts `restLanded`: "its rest is counted at most one picture long" short), and the slow page hears
 * a touch late; a hold of the long press and 50 ms more CHOSE here (MEASURED once, sideways, Text 125, 1.5 px
 * a point: down stamped 8256 and heard 8844, lift stamped 8706, no detail). `--hold=<ms>` asks for such a hold.
 */
const HOLD_PICTURES_OVER = 4;
/** The pictures waited after a tap before the hand is read again. */
const AFTER = 4;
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
if (TAP_MS >= LONG_MS) throw new Error(`The check's tap of ${TAP_MS} ms is no tap under a long press of ${LONG_MS} ms.`);

/**
 * Put in the page before its own code: the ride to the first hand hastened, the page's own Pause resumed, the
 * pictures held back once the check says so, and every pointer of a finger written down as the page is about
 * to hear it (a listener of the window's own, in the capture, so before the page's).
 */
const WATCH_SCRIPT = `(() => {
  const W = (window.__handTap = { resumed: 0, hastened: 0, faults: [], pictures: 0, slow: false, last: 0, gaps: [], met: false, detailDone: null, pointers: [] });
  const facts = () => {
    const g = window.game;
    const state = g && g.state ? g.state() : null;
    if (!state) return null;
    const ui = g.core.ui();
    const open = state.run.overlay;
    return {
      screen: g.screen(),
      part: (ui.handMoment ?? null) === null ? null : ui.handMoment.name,
      detail: ui.handDetail ?? null,
      paused: state.run.pause !== null,
      hand: open !== null && open.kind === 'hand' ? open.handNo : null,
      gate: state.run.gateTick ?? null,
      from: open !== null && open.kind === 'hand' ? open.inputFrom ?? null : null,
    };
  };
  const under = (e) => {
    const g = window.game;
    const canvas = document.getElementById('stage');
    if (!g || !canvas) return null;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * canvas.width / r.width;
    const y = (e.clientY - r.top) * canvas.height / r.height;
    return g.controls().filter((k) => x >= k.x && x <= k.x + k.width && y >= k.y && y <= k.y + k.height).map((k) => k.id + (k.enabled ? '' : ' (dim)'));
  };
  for (const type of ['pointerdown', 'pointerup', 'pointercancel']) {
    window.addEventListener(type, (e) => {
      try {
        if (e.pointerType !== 'touch') return;
        W.pointers.push({ type, pointer: e.pointerId, stamp: e.timeStamp, heard: performance.now(), picture: W.pictures, on: e.target && e.target.id ? e.target.id : String(e.target && e.target.tagName), under: under(e), detailAtPictureBefore: W.detailDone, ...facts() });
      } catch (err) { W.faults.push(String(err && err.message ? err.message : err).slice(0, 200)); }
    }, true);
  }
  const look = () => {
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
        // The sheet's fact as it stands once the pictures of this frame are done (the page's own loop runs after this watch).
        setTimeout(() => {
          try { W.detailDone = g.core.ui().handDetail ?? null; } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
        }, 0);
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const name = arg('window') ?? WINDOW;
const px = arg('px') === null ? null : Number(arg('px'));
const text = arg('text') === null ? null : Number(arg('text'));
const holdAsked = arg('hold') === null ? null : Number(arg('hold'));
if (holdAsked !== null && !(holdAsked >= LONG_MS)) throw new Error(`--hold=${arg('hold')}: no hold at or over the long press of ${LONG_MS} ms.`);
if (px !== null && !(px > 0)) throw new Error(`--px=${arg('px')}: not a number of px a point.`);
if (text !== null && !(text > 0)) throw new Error(`--text=${arg('text')}: not a Text size.`);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
/** The stalls of the window's ride, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
const say = (ok, line) => { if (!ok) bad += 1; console.log(`hand-tap-slow: ${ok ? 'PASS' : 'FAIL'}  ${line}`); };
const note = (line) => console.log(`hand-tap-slow: NOTE  ${line}`);
console.log(`hand-tap-slow: drawing with ${drawing}`);

try {
  // The window as its device opens it: the points, the px a point and the touch of its family (tests/app/true-window.mjs).
  const opened = trueWindow(name);
  if (opened.context.hasTouch !== true) throw new Error(`--window=${name}: a window of no touch has no finger's tap.`);
  const context = await browser.newContext(px === null ? opened.context : { ...opened.context, deviceScaleFactor: px });
  await context.addInitScript(STALL_WATCH);
  await context.addInitScript(WATCH_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  await page.goto(`${site.url}?mode=live&window=${name}`);
  const touch = await context.newCDPSession(page);
  note(`${name}: opened at ${px ?? opened.context.deviceScaleFactor} px a point (the device's own: ${opened.context.deviceScaleFactor})${text === null ? '' : `, Text ${text} set by the page's door`}`);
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
      pictures: window.__handTap.pictures,
    };
  });
  /** The middle of a control as the page lays it, in the window's points; null where the page lays none. */
  const middleOf = (id) => page.evaluate((id) => {
    const canvas = document.getElementById('stage');
    const k = window.game.controls().find((b) => b.id === id);
    if (!k || !canvas) return null;
    const r = canvas.getBoundingClientRect();
    return { x: Math.round(r.left + r.width * (k.x + k.width / 2) / canvas.width), y: Math.round(r.top + r.height * (k.y + k.height / 2) / canvas.height) };
  }, id);
  /**
   * A tap of the browser's own touch: the start and the end told with their own stamps, TAP_MS apart, and both
   * sent before either is answered (the owner's ask 1). The stamps are the protocol's, seconds of the clock.
   */
  const tap = async (at, ms = TAP_MS) => {
    const from = Date.now() / MS_A_SECOND;
    const down = touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x, y: at.y, id: FINGER }], timestamp: from });
    // A hold is held: the lift is sent when its stamp falls due, never on the answer of the down.
    if (ms >= LONG_MS) await new Promise((r) => setTimeout(r, ms));
    const up = touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: from + ms / MS_A_SECOND });
    await Promise.all([down, up]);
  };
  const atRest = () => until('the hand at rest, unpaused', () => {
    const g = window.game;
    const s = g && g.state ? g.state() : null;
    const ui = s ? g.core.ui() : null;
    return !!s && s.run.pause === null && s.run.overlay !== null && s.run.overlay.kind === 'hand' && (ui.handMoment ?? null) !== null && ui.handMoment.name === 'rest';
  });
  const pictures = async (n) => until(`${n} pictures more`, (to) => window.__handTap.pictures >= to, (await read()).pictures + n);
  const pointersFrom = (n) => page.evaluate((n) => window.__handTap.pointers.slice(n), n);
  const pointersSoFar = () => page.evaluate(() => window.__handTap.pointers.length);
  /** One tap on the first card, and what came of it. */
  const tapOnce = async (ms = TAP_MS) => {
    const before = await read();
    const at = await middleOf(FIRST_CARD);
    const had = await pointersSoFar();
    if (at === null) return { before, at, pointers: [], after: before, chose: false };
    await tap(at, ms);
    await pictures(AFTER);
    const after = await read();
    const pointers = await pointersFrom(had);
    return { before, at, pointers, after, chose: after.part === 'choice' || after.hand !== before.hand };
  };
  const stamps = (one) => {
    const down = one.pointers.find((p) => p.type === 'pointerdown') ?? null;
    const up = one.pointers.find((p) => p.type === 'pointerup') ?? null;
    return { down, up, apart: down === null || up === null ? null : up.stamp - down.stamp };
  };
  const stood = (p) => (p === null ? null : { screen: p.screen, part: p.part, detail: p.detail, detailAtPictureBefore: p.detailAtPictureBefore, paused: p.paused, hand: p.hand, gate: p.gate, from: p.from, under: p.under, on: p.on, picture: p.picture, stamp: Math.round(p.stamp), heard: Math.round(p.heard) });

  const title = await until('the Title', () => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride'));
  if (title && text !== null) await page.evaluate((pct) => window.game.setTextSize(pct), text);
  const began = title && await page.evaluate(() => window.game.pressControl('menu.title.ride'));
  say(began === true, `${name}: RIDE pressed on the Title of a fresh save`);
  // The window is the judged one AS ITS DEVICE OPENS IT (tests/app/true-window.mjs): the family the page lays is the window's own.
  const laidFamily = await page.evaluate(() => window.game.layout().family);
  say(laidFamily === opened.family, `${name}: the page lays the family of the window, ${opened.family} (it lays ${laidFamily})`);

  // 1. The page is slow.
  let slowed = false;
  if (began === true && await atRest()) {
    await page.evaluate(() => { const W = window.__handTap; W.slow = true; W.gaps = []; });
    await pictures(AFTER);
    slowed = await atRest();
  }
  say(slowed, `${name}: the first hand stands at rest, unpaused, on the page slowed`);

  // 2 and 3. Taps of the browser's own touch on the slow page: every one sent while the hand stands chooses.
  // 2a. First the hold: a touch over the long press by its stamps is the long press, and chooses nothing.
  const HOLD_MS = holdAsked ?? LONG_MS + HOLD_PICTURES_OVER * SLOW_PICTURE_MS;
  const held = slowed ? await tapOnce(HOLD_MS) : null;
  const heldS = held === null ? null : stamps(held);
  say(held !== null && heldS.apart !== null && heldS.apart >= LONG_MS && !held.chose,
    `${name}: a touch on ${FIRST_CARD} held ${HOLD_MS} ms by its stamps, over the long press's ${LONG_MS} ms, chose nothing on the slow page: it is the long press (the page had it ${heldS === null || heldS.apart === null ? null : Math.round(heldS.apart)} ms apart; chose ${held === null ? null : held.chose})`);
  if (held !== null) {
    note(`${name}: the hold: AT THE DOWN ${JSON.stringify(stood(heldS.down))}`);
    note(`${name}: the hold: AT THE LIFT ${JSON.stringify(stood(heldS.up))}`);
  }
  const sent = [];
  if (slowed) {
    for (let k = 0; k < TAPS; k++) {
      if (!(await atRest())) break;
      const one = await tapOnce();
      sent.push(one);
      if (one.chose) break;
    }
  }
  const gaps = await page.evaluate(() => { const W = window.__handTap; return { least: W.gaps.length === 0 ? null : Math.min(...W.gaps), most: W.gaps.length === 0 ? null : Math.max(...W.gaps), pictures: W.gaps.length }; });
  say(slowed && gaps.least !== null && gaps.least >= SLOW_PICTURE_MS, `${name}: the pictures of the slow page came ${gaps.least?.toFixed(0) ?? null} to ${gaps.most?.toFixed(0) ?? null} ms apart (${gaps.pictures} of them)`);
  const whole = sent.filter((one) => {
    const s = stamps(one);
    return one.pointers.length === 2 && s.down !== null && s.up !== null && s.down.on === 'stage' && s.apart >= 0 && s.apart < LONG_MS;
  });
  say(sent.length > 0 && whole.length === sent.length,
    `${name}: each of the ${sent.length} taps sent reached the page as one pointerdown on the canvas and one pointerup, under the long press's ${LONG_MS} ms apart by their stamps (told ${TAP_MS} ms apart; the page had them ${JSON.stringify(sent.map((one) => { const a = stamps(one).apart; return a === null ? null : Math.round(a); }))} ms apart, ${JSON.stringify(sent.map((one) => one.pointers.map((p) => p.type)))})`);
  const missed = sent.filter((one) => !one.chose);
  say(sent.length > 0 && missed.length === 0,
    `${name}: every tap of ${TAP_MS} ms on ${FIRST_CARD} of the hand at rest chose on the slow page (${missed.length} of ${sent.length} sent chose nothing)`);
  sent.forEach((one, k) => {
    if (one.chose) return;
    const s = stamps(one);
    note(`${name}: tap ${k + 1} NOT TAKEN at ${JSON.stringify(one.at)}: AT THE DOWN ${JSON.stringify(stood(s.down))}`);
    note(`${name}: tap ${k + 1} NOT TAKEN: AT THE LIFT ${JSON.stringify(stood(s.up))}`);
    note(`${name}: tap ${k + 1} NOT TAKEN: the hand ${AFTER} pictures after ${JSON.stringify({ part: one.after.part, hand: one.after.hand, detail: one.after.detail, paused: one.after.paused, sameCards: one.after.cards === one.before.cards })}`);
  });

  // 4. Where no tap chose on the slow page: the pictures let go, the same tap chooses.
  if (sent.length > 0 && missed.length === sent.length) {
    await page.evaluate(() => { window.__handTap.slow = false; });
    await pictures(AFTER);
    let fast = null;
    if (await atRest()) fast = await tapOnce();
    const s = fast === null ? null : stamps(fast);
    say(fast !== null && fast.chose, `${name}: with the pictures let go again the same tap chose (${JSON.stringify(fast === null ? null : { part: fast.after.part, hand: fast.after.hand, from: fast.before.hand, apartMs: s.apart === null ? null : Math.round(s.apart) })})`);
    if (fast !== null && !fast.chose) {
      note(`${name}: the tap on the page let go NOT TAKEN: AT THE DOWN ${JSON.stringify(stood(s.down))}`);
      note(`${name}: the tap on the page let go NOT TAKEN: AT THE LIFT ${JSON.stringify(stood(s.up))}`);
    }
  } else note(`${name}: clause 4 (the same tap with the pictures let go) is not asked: ${sent.length === 0 ? 'no tap was sent' : 'a tap chose on the slow page'}`);

  const told = await page.evaluate(() => { const W = window.__handTap; return { hastened: W.hastened, resumed: W.resumed, faults: W.faults }; });
  note(`${name}: the ride before the first hand was hastened by ${told.hastened} steps of the page's own core; the page paused itself on a stalled picture and was resumed ${told.resumed} times`);
  say(faults.length === 0 && told.faults.length === 0, `${name}: the page threw nothing (${JSON.stringify([...faults, ...told.faults].slice(0, 3))})`);
  stallsHeld(say, stallLines, 'hand-tap-slow', name, await stallsOf(page));
  await context.close();
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`hand-tap-slow: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
