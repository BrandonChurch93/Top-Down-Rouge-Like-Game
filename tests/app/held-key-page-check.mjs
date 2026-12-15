// node tests/app/held-key-page-check.mjs [--way=click|tap|key|pad|lifted]
// A MOVE KEY HELD THROUGH A HAND STEERS WHEN THE RIDE COMES BACK, ON THE BUILT PAGE (the keeper's row O3400 of
// work/OWED.md, marked for the first ten minutes; row O3476 closed into it).
//
// THE RULING (the lead's kp105 (2), Dec 12, 2026, 9:12 PM MT): "when the last step of a hand or a chest closes
// and live play starts again, every move key, stick or finger that is down steers from the first live step,
// held through or pressed inside the hand. As built (the knight stands until the key is lifted and pressed
// anew ...) is A FAULT, the apps builders, a failing test first: a move key held through a hand taken by a
// click, by a tap of a second finger, by another key and by a controller button".
//
// WHAT A PLAYER MET. He rides with D held. The first Level up hand opens; he keeps the key down and clicks a
// card (or taps it, or presses A on a controller). The ride goes on and the knight STANDS in the swarm with
// the key still down, until he lets the key go and presses it anew.
//
// HELD HERE, each on a fresh page, a fresh save, a ride begun from the Title, the page by its clock:
//   click   the computer's window: the key held, the first card clicked by the mouse;
//   tap     the iPad's window, opened as the device opens it (points, px a point, touch; tests/doorways/
//           window-opened.mjs, the lead's kp104): the key held, the first card tapped by a finger;
//   key     the computer's window: the key held, the card taken by another key (the number key of the first card);
//   pad     the computer's window: the key held, the focus walked to a card, the card taken by the Confirm
//           button of a controller (a made-up one, laid under `navigator.getGamepads`), its sticks at rest;
//   lifted  the computer's window, THE CONTROL: the key let go while the hand stands, the card clicked: he stands.
// THE MEASURE, the check's own, no number of the game: a watch in the page notes at every picture the rules'
// tick, the screen over the ride, the steer the rules hold and the knight's place. "Rides on": at the second
// picture after the hand closed (the first the page steered on the ride again) the rules hold a steer along
// the key, and his travel a tick over the pictures after the hand is more than a quarter of his travel a tick
// under the same key before the hand. "Stands": no steer at any of those pictures and less than a quarter.
// A further hand owed at once is taken the same way; the pictures after the LAST hand are the measure.
// A picture drawn in software may stall and the page then pauses the ride itself: the watch resumes it and
// the check says how often; a case with such a Pause among its measured pictures is taken again on a fresh
// page (the check's own tries). The ride to the first hand is hastened by the watch (steps of the game asked
// between the pictures while nothing stands over the ride, counted): the key's steer stands through them.
// NOT HELD HERE: a thumb on the touch stick held through a hand; a chest's show; the phones' windows.
// Last line: `held-key-page-check: ALL PASS` or `... n FAILED`; exit code 0 only on ALL PASS.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at } from '../../tools/lib.mjs';
import { familyLine, openedAs } from '../doorways/window-opened.mjs';

const NAME = 'held-key-page-check';
const WAYS = ['click', 'tap', 'key', 'pad', 'lifted'];
const only = process.argv.find((a) => a.startsWith('--way='))?.slice('--way='.length) ?? null;
if (only !== null && !WAYS.includes(only)) throw new Error(`--way=${only}: one of ${WAYS.join(', ')}.`);
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }

const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
/** The judged windows of the ways: the computer's, and the touch window of the tap. */
const COMPUTER = 'wide';
const TOUCH = 'ipad';
/** The Move key of this check, as the keyboard names it (read back: it must move the knight before the hand); the number key of the first card. */
const KEY = 'd';
const CARD_KEY = '1';
/** The Gamepad API's standard mapping: the place of the lower face button, the page's Confirm (src/app/inputs/gamepad.ts `PAD.a`), and how many buttons a standard controller has. */
const PAD_CONFIRM = 0;
const PAD_BUTTONS = 17;
// The check's own patience, in ms, and its own sizes; no number of the game.
const TITLE_MS = 60000;
const RIDE_MS = 120000;
const HAND_MS = 240000;
const TAKE_MS = 60000;
/** The rules' ticks a ride has gone before the key goes down; the steps the watch asks between two pictures on the way to the first hand. */
const RIDDEN_TICKS = 20;
const HASTE = 30;
/** The pictures after the last hand that are measured, the pictures a controller's button is held, the hands taken at most, the tries of a case. */
const LIVE_ROWS = 6;
const HELD_PICTURES = 3;
const HANDS = 6;
const TRIES = 3;
/** The screens of a ride with nothing over it. */
const RIDES = ['hud', 'teach_captions'];
/** The share of the travel under the held key over which the knight "rides on" and under which he "stands". */
const SHARE = 0.25;

/** Put in the page before its own code: the made-up controller's door, the page's own Pause resumed, the ride hastened to its first hand, a row a picture. */
const WATCH = `(() => {
  const W = (window.__held = { resumed: 0, hastened: 0, met: false, rows: [], faults: [] });
  window.__pad = null;
  const real = typeof navigator.getGamepads === 'function' ? navigator.getGamepads.bind(navigator) : () => [];
  navigator.getGamepads = () => (window.__pad === null ? real() : [window.__pad]);
  const look = () => {
    try {
      const g = window.game;
      const s = g && g.state ? g.state() : null;
      if (s) {
        const ui = g.core.ui();
        if (s.run.pause !== null && (ui.selfPause ?? null) !== null && g.pressControl('run.pause.resume')) W.resumed += 1;
        if (s.run.overlay !== null) W.met = true;
        else if (!W.met && W.haste === true) {
          for (let i = 0; i < ${HASTE}; i++) {
            const now = g.state();
            if (now === null || now.run.overlay !== null || now.run.pause !== null || now.run.end !== null) break;
            g.core.step();
            W.hastened += 1;
          }
        }
        const now = g.state();
        const o = now.run.overlay;
        const part = ui.handMoment ?? null;
        W.rows.push({
          t: now.clock.tick, o: o === null ? null : o.kind, from: o === null ? null : o.inputFrom, p: now.run.pause !== null,
          sx: now.rider.steer.x, x: now.rider.pos.x, scr: g.screen().id,
          ready: o !== null && o.kind === 'hand' && now.run.pause === null && now.run.gateTick >= o.inputFrom && (part === null || part.name === 'rest'),
        });
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
})()`;

const site = await serveDist();
const { browser } = await launch();
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const r3 = (n) => (typeof n === 'number' && Number.isFinite(n) ? Math.round(n * 1000) / 1000 : null);

/** One try of one way: `{ measured, why, ... }`. */
async function ride(way) {
  const win = way === 'tap' ? TOUCH : COMPUTER;
  const context = await browser.newContext(openedAs(win).context);
  await context.addInitScript(WATCH);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  const out = { win, measured: false, why: null, faults };
  try {
    await page.goto(`${site.url}?mode=live`);
    await page.evaluate(async () => { await window.showcase.ready; });
    const until = (fn, ms, a = null) => page.waitForFunction(fn, a, { timeout: ms }).then(() => true, () => false);
    const spotOf = (id) => page.evaluate((id) => {
      const c = document.getElementById('stage');
      const r = c.getBoundingClientRect();
      const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
      return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
    }, id);
    /** The player's finger or mouse on a control: a tap in the touch window, a click in the computer's. */
    const press = async (id) => {
      const spot = await spotOf(id);
      if (spot === null) return false;
      if (way === 'tap') await page.touchscreen.tap(spot.x, spot.y); else await page.mouse.click(spot.x, spot.y);
      return true;
    };
    const rows = () => page.evaluate(() => window.__held.rows.length);
    out.family = familyLine(win, await page.evaluate(() => window.game.layout().family));
    if (!(await until((id) => window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE)) || !(await press(RIDE))) { out.why = 'the Title\'s RIDE did not stand'; return out; }
    if (!(await until(([ticks, rides]) => { const s = window.game.state(); return s !== null && s.run.end === null && s.clock.tick >= ticks && rides.includes(window.game.screen().id); }, RIDE_MS, [RIDDEN_TICKS, RIDES]))) { out.why = 'no ride began'; return out; }
    // THE KEY GOES DOWN AND STAYS DOWN; the ride is hastened to its first hand from here.
    await page.keyboard.down(KEY);
    const keyAt = await page.evaluate(() => { const W = window.__held; W.haste = true; return W.rows.length; });
    const ready = () => until(() => { const r = window.__held.rows; const l = r[r.length - 1]; return !!l && l.ready; }, HAND_MS);
    if (!(await ready())) { out.why = 'no hand stood at its rest'; return out; }
    if (way === 'lifted') await page.keyboard.up(KEY);
    /** The card is taken, by the way of this case. */
    const take = async () => {
      if (way === 'key') { await page.keyboard.press(CARD_KEY); return true; }
      if (way === 'pad') {
        // The focus is walked to a card by the keys; the controller's Confirm is pressed, held some pictures, and lifted.
        const controls = await page.evaluate(() => window.game.controls().length);
        let on = await page.evaluate(() => window.game.focus());
        for (let n = 0; n < controls && !/^card:\d+$/.test(on ?? ''); n += 1) { await page.keyboard.press('Tab'); on = await page.evaluate(() => window.game.focus()); }
        if (!/^card:\d+$/.test(on ?? '')) return false;
        const lay = (pressed) => page.evaluate(([place, count, pressed]) => {
          window.__pad = { connected: true, mapping: 'standard', id: 'the check\'s controller', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: count }, (_, i) => ({ pressed: pressed && i === place, value: pressed && i === place ? 1 : 0 })) };
          return window.__held.rows.length;
        }, [PAD_CONFIRM, PAD_BUTTONS, pressed]);
        const from = await lay(true);
        await until(([from, n]) => window.__held.rows.length >= from + n, TAKE_MS, [from, HELD_PICTURES]);
        await lay(false);
        return true;
      }
      return press(FIRST_CARD);
    };
    let hands = 0;
    for (; hands < HANDS; hands += 1) {
      const stood = await page.evaluate(() => { const r = window.__held.rows; return r[r.length - 1].from; });
      if (!(await take())) { out.why = 'the card could not be pressed'; return out; }
      // The hand closes, or a further hand owed at once stands at its rest.
      if (!(await until((stood) => { const r = window.__held.rows; const l = r[r.length - 1]; return l.o === null || (l.ready && l.from !== stood); }, TAKE_MS, stood))) { out.why = 'the hand did not close after the card was taken'; return out; }
      // The pictures of the measure, or a further hand.
      await until((n) => { const r = window.__held.rows; let k = 0; for (let i = r.length - 1; i >= 0 && r[i].o === null; i -= 1) k += 1; return k >= n || r[r.length - 1].o !== null; }, TAKE_MS, LIVE_ROWS);
      const over = await page.evaluate(() => { const r = window.__held.rows; return r[r.length - 1].o; });
      if (over === null) { hands += 1; break; }
      if (!(await ready())) { out.why = 'a further hand did not come to its rest'; return out; }
    }
    if (way !== 'lifted') await page.keyboard.up(KEY);
    const W = await page.evaluate(() => window.__held);
    const all = W.rows;
    let first = all.length;
    while (first > 0 && all[first - 1].o === null) first -= 1;
    const live = all.slice(first, first + LIVE_ROWS);
    const handAt = all.findIndex((r, i) => i >= keyAt && r.o !== null);
    const a = all[keyAt];
    const b = all[handAt - 1];
    out.hands = hands;
    out.resumed = W.resumed;
    out.hastened = W.hastened;
    out.watchFaults = W.faults;
    out.before = a !== undefined && b !== undefined && b.t > a.t ? (b.x - a.x) / (b.t - a.t) : null;
    const l0 = live[0];
    const l1 = live[live.length - 1];
    out.after = live.length >= LIVE_ROWS && l1.t > l0.t ? (l1.x - l0.x) / (l1.t - l0.t) : null;
    out.steers = live.map((r) => [r.t, r3(r.sx)]);
    out.screens = [...new Set(live.map((r) => r.scr))];
    if (live.length < LIVE_ROWS) out.why = `only ${live.length} pictures after the last hand`;
    else if (live.some((r) => r.p)) out.why = 'a Pause of the page stood among the measured pictures';
    else if (live.some((r) => !RIDES.includes(r.scr))) out.why = `a screen other than the ride's stood among the measured pictures (${out.screens.join(', ')})`;
    else if (out.before === null || out.after === null) out.why = 'the rules\' clock did not move over a measure';
    else out.measured = true;
    return out;
  } finally {
    await context.close();
  }
}

const TEXT = {
  click: 'a Move key held through the hand, the card clicked by the mouse: the knight rides on when the ride comes back',
  tap: 'a Move key held through the hand, the card tapped by a finger in the iPad\'s window: the knight rides on when the ride comes back',
  key: 'a Move key held through the hand, the card taken by another key: the knight rides on when the ride comes back',
  pad: 'a Move key held through the hand, the card taken by a controller\'s Confirm, its sticks at rest: the knight rides on when the ride comes back',
  lifted: 'THE CONTROL: the Move key let go while the hand stands, the card clicked: the knight stands when the ride comes back',
};

for (const way of WAYS) {
  if (only !== null && only !== way) continue;
  let last = null;
  let tries = 0;
  for (; tries < TRIES && (last === null || !last.measured); tries += 1) last = await ride(way);
  const steerAt = last.steers?.[1]?.[1] ?? null;
  const told = JSON.stringify({ window: last.win, travelATickBefore: r3(last.before), travelATickAfter: r3(last.after), tickAndSteerOfThePicturesAfter: last.steers ?? null, handsTaken: last.hands ?? null, selfPausesResumed: last.resumed ?? null, stepsHastened: last.hastened ?? null, tries });
  if (last.family !== undefined) say(last.family.ok, last.family.text);
  if (!last.measured) { say(false, `${way}: ${TEXT[way]}: NOT MEASURED in ${tries} tries (${last.why}): ${told}`); continue; }
  const clean = last.faults.length === 0 && last.watchFaults.length === 0;
  const moved = last.before > 0;
  const ok = way === 'lifted'
    ? moved && last.steers.every(([, sx]) => sx === 0) && Math.abs(last.after) < last.before * SHARE
    : moved && steerAt !== null && steerAt > 0 && last.after > last.before * SHARE;
  say(ok && clean, `${way}: ${TEXT[way]}: ${told}${clean ? '' : ` THE PAGE THREW: ${JSON.stringify([...last.faults, ...last.watchFaults]).slice(0, 300)}`}`);
}
if (only !== null) console.log(`${NAME}: NOTE  NARROWED by --way=${only}: the lines above speak of that way alone; a PASS of this ride is no green of the row`);

await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
