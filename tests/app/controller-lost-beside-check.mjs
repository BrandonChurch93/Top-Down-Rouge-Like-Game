// node tests/app/controller-lost-beside-check.mjs [--window=<name>] [--ground=live|pause|hand]
// A CLICK OR A TAP BESIDE RESUME UNDER THE CONTROLLER LOST PROMPT, ON THE REAL PAGE (row O2974, the page's half).
// THE PLAN: game-plan/SCREENS-run.md, Screen 24, "Controls, Back, timing, and clearance":
//   "Mouse: any fresh click, on `RESUME` or anywhere else, clears the interruption cleanly without firing a
//    card pick or movement press (LR370)."
//   "Touch: any fresh tap, on `RESUME` or anywhere else, clears the interruption cleanly without starting a
//    steering hold (LR370)."
// game-plan/LEAD-RULINGS.md, LR370: "Any fresh press on any device clears it and is used up; focus returns to
// where it was (exact rules I5)". game-plan/GAME-PLAN-exact-rules.md, I5: "clears the interruption and
// restores the exact previous screen. Consume that action, flush steering ...; no accidental card choice,
// chest Collect, or movement. If already Paused or resolving a reward, go back to that overlay".
// The press ON RESUME is held under Node by tests/app/controller-lost-freeze.test.ts; the keys (Escape, Back)
// by floor reader 3's test. THIS holds the pointer beside RESUME, which no test under Node reaches (the
// pointer's path is the closure of src/app/game.ts, `onPointerDown` and `controlAt`).
// HOW: the built page by its own clock (mode=live, a fresh save), a ride begun from the Title; a made-up
// controller laid under `navigator.getGamepads` leans its stick (so it is the ride's device), comes to rest and
// is then taken away: the page shows Controller lost. Three grounds: over the LIVE ride; over PAUSE (the HUD's
// Pause pressed first); over the first Level Up HAND at rest (the ride before it hastened and a Pause the page
// lays on itself resumed, as tests/app/hand-finger-check.mjs does and says). On every ground a Pause the page
// lays on ITSELF on a stalled picture (software drawing) is resumed and counted. The pointer is the window's own:
// a finger where the window is touched, the mouse where it is not.
// On each ground two presses, each beside RESUME, the prompt lost anew before the second where the first cleared it:
//   A. on a point of the picture where the page lays no control (on a touched window, in the thumb stick's zone);
//   B. on the middle of a control of the screen under the prompt, where it stood before the prompt and where
//      RESUME does not lie now: the HUD's Pause over the live ride, Pause's own RESUME over Pause, a card over the hand.
// For each press the proof holds when:
//   1. the press clears the interruption: the page no longer shows Controller lost;
//   2. the very screen that stood before the prompt stands again (its id and its moment);
//   3. nothing leaks: over the live ride no Pause is laid and, the finger held down and slid, nothing is steered;
//      over Pause the Pause stands, on its tab, the ride not resumed; over the hand the same hand stands at rest,
//      the same cards and charges, nothing chosen and no pick sent.
// NOT HELD here: the mouse that steers (Mouse control is off by the data); a chest; the controller's own button
// and the keys at the prompt; where the focus returns.
// Last line: `controller-lost-beside: PASS` or `controller-lost-beside: FAIL`; exit code 0 only on PASS.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config, readJson } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

const CHECK = 'controller-lost-beside';
// The check's own patience, in ms (no number of the game): each wait's far limit, and the rest between two askings.
const PATIENCE_MS = 240000;
/** The far limit of a wait for the prompt to clear, which comes with the page's next picture or not at all. */
const CLEAR_MS = 10000;
const REST_MS = 50;
/** The steps the watch asks of the page's core on each picture before the first hand opens (the ground of the hand alone). */
const HASTE = 30;
/** The pictures waited after a press before the page is read again (the check's own). */
const AFTER = 4;
/** The times the prompt is brought about again where it did not come (the check's own). */
const TRIES = 5;
/** The lines of the grid a point free of every control is looked for on, a side (the check's own). */
const GRID = 16;
/** How far the held finger slides, as a share of the window's width (the check's own). */
const SLIDE = 1 / 8;
const PER_CENT = 100; // a unit
const RIDE = 'menu.title.ride';
const LOST = 'controller_lost';
const RESUME = 'run.ctrl.lost_resume';
/** The control of the screen under the prompt the second press lands on, by ground: the first of the list the page laid before the prompt. */
const UNDER = { live: ['pause'], pause: ['run.pause.resume'], hand: ['card:0', 'card:1', 'card:2'] };
const GROUNDS = Object.keys(UNDER);
/** The finger's own number among the pointers (the check's own). */
const FINGER = 7;
/** The share of a touched window's height, from its foot, that is the thumb stick's zone (src/app/inputs/touch.ts `stickZoneTop`), read from the data. */
const STICK_ZONE = readJson('src/data/settings.json').touch_stick_zone_pct.value / PER_CENT;
/** The controller's sticks by the page's own names (src/app/inputs/gamepad.ts `PAD_AXES`), read from the source; a standard controller's buttons, one past the last the page names. */
const named = (word) => {
  const found = new RegExp(`export const ${word} = \\{([^}]*)\\}`).exec(readFileSync(at('src/app/inputs/gamepad.ts'), 'utf8'));
  if (found === null) throw new Error(`src/app/inputs/gamepad.ts names no ${word}.`);
  return Object.fromEntries(found[1].split(',').map((pair) => pair.split(':').map((s) => s.trim())).filter((p) => p.length === 2).map(([name, place]) => [name, Number(place)]));
};
const PAD_AXES = named('PAD_AXES');
const PAD_BUTTONS = Math.max(...Object.values(named('PAD'))) + 1;
if (!Number.isInteger(PAD_AXES.leftX)) throw new Error('src/app/inputs/gamepad.ts: PAD_AXES names no leftX.');
const AXES = Math.max(...Object.values(PAD_AXES)) + 1;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = config().windows;
const WINDOWS = Object.keys(windows).filter((name) => typeof windows[name] === 'object');
if (arg('window') !== null && !WINDOWS.includes(arg('window'))) throw new Error(`No window named ${arg('window')} in config/showcase.json.`);
if (arg('ground') !== null && !GROUNDS.includes(arg('ground'))) throw new Error(`--ground=${arg('ground')}: one of ${GROUNDS.join(', ')}.`);
const CELLS = WINDOWS.filter((w) => arg('window') === null || w === arg('window')).flatMap((window) => GROUNDS.filter((g) => arg('ground') === null || g === arg('ground')).map((ground) => ({ window, ground })));

/** Put in the page before its own code: a made-up controller where the check lays one; pictures counted; a Pause the page lays on ITSELF on a stalled picture (software drawing) resumed, on every ground; where asked, the ride to the first hand hastened; both counted. */
const WATCH_SCRIPT = `(() => {
  const W = (window.__lostBeside = { resumed: 0, hastened: 0, faults: [], pictures: 0, pad: null, haste: false, met: false });
  const real = typeof navigator.getGamepads === 'function' ? navigator.getGamepads.bind(navigator) : () => [];
  navigator.getGamepads = () => (W.pad === null ? real() : [W.pad]);
  const look = () => {
    try {
      W.pictures += 1;
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      if (state) {
        const ui = g.core.ui();
        if (state.run.pause !== null && (ui.selfPause ?? null) !== null && g.pressControl('run.pause.resume')) W.resumed += 1;
        if (!W.haste) { /* no step is asked beside the loop's */ }
        else if (state.run.overlay === null && !W.met) {
          for (let i = 0; i < ${HASTE}; i++) {
            const now = g.state();
            if (now === null || now.run.overlay !== null || now.run.pause !== null || now.run.end !== null) break;
            g.core.step();
            W.hastened += 1;
          }
        } else if (state.run.overlay !== null && state.run.overlay.kind === 'hand') W.met = true;
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${CHECK}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`${CHECK}: NOTE  ${text}`);
const stallLines = [];
say(CELLS.length > 0, `the cells asked for: ${CELLS.length} (${CELLS.map((c) => `${c.window} ${c.ground}`).join(', ')})`);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
console.log(`${CHECK}: drawing with ${drawing}`);

/** One cell: a fresh save in the window as its device opens it, the prompt over one ground, two presses beside RESUME. */
async function cell({ window: name, ground }) {
  const tag = `${name} ${ground}`;
  const true_ = trueWindow(name);
  const touch = true_.context.hasTouch === true;
  const by = touch ? 'finger' : 'mouse';
  const context = await browser.newContext(true_.context);
  await context.addInitScript(STALL_WATCH);
  await context.addInitScript(WATCH_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  try {
    await page.goto(`${site.url}?mode=live&window=${name}`);
    const until = async (what, test, given, patience = PATIENCE_MS, quiet = false) => {
      const t0 = Date.now();
      for (;;) {
        if (await page.evaluate(test, given)) return true;
        if (Date.now() - t0 > patience) { if (!quiet) note(`${tag}: ${what} did not come in ${patience} ms`); return false; }
        await new Promise((r) => setTimeout(r, REST_MS));
      }
    };
    /** The page as it stands: the screen, the prompt, what is under it, the picks and the steerings sent, the controls laid. */
    const read = () => page.evaluate(() => {
      const g = window.game;
      const state = g.state();
      const open = state === null ? null : state.run.overlay;
      const hand = open !== null && open.kind === 'hand' ? open : null;
      const ui = g.core.ui();
      const replay = g.replay ? g.replay() : null;
      const inputs = (replay && replay.inputs) || [];
      const screen = g.screen();
      return {
        screen: screen.id,
        moment: screen.moment ?? null,
        lost: ui.controllerLost === true,
        paused: state !== null && state.run.pause !== null,
        self: (ui.selfPause ?? null) !== null,
        tab: ui.pauseTab ?? null,
        hand: hand === null ? null : hand.handNo,
        cards: hand === null ? null : JSON.stringify(hand.cards),
        charges: state === null ? null : JSON.stringify(state.charges),
        part: (ui.handMoment ?? null) === null ? null : ui.handMoment.name,
        tick: state === null ? null : state.clock.tick,
        inputs: inputs.length,
        picks: JSON.stringify(inputs.filter((input) => input.type === 'pick').map((input) => input.position)),
        controls: g.controls().map((c) => ({ id: c.id, x: c.x, y: c.y, width: c.width, height: c.height, enabled: c.enabled })),
        pictures: window.__lostBeside.pictures,
      };
    });
    /** The steerings told to the ride from an input on that are not the stick at rest. */
    const steered = (from) => page.evaluate((from) => ((window.game.replay() && window.game.replay().inputs) || []).slice(from).filter((input) => input.type === 'steer' && (input.x !== 0 || input.y !== 0)).length, from);
    const pictures = async (n) => until(`${n} pictures more`, (to) => window.__lostBeside.pictures >= to, (await read()).pictures + n);
    /** A Pause the page laid on itself is resumed by the watch at the next picture: waited out, so that it is not read as the ground or as a leak. */
    const settle = () => until('the page\'s own Pause resumed', () => { const s = window.game.state(); return !(s !== null && s.run.pause !== null && (window.game.core.ui().selfPause ?? null) !== null); }, null, CLEAR_MS, true);
    /** The page read with no Pause of its own on it. */
    const settled = async () => {
      let r = await read();
      for (let i = 0; i < TRIES && r.paused && r.self; i++) { await settle(); await pictures(1); r = await read(); }
      return r;
    };
    let overPause = 0;
    const padSet = (lean) => page.evaluate(({ lean, axes, buttons, leftX }) => {
      const pad = { connected: true, mapping: 'standard', axes: Array.from({ length: axes }, () => 0), buttons: Array.from({ length: buttons }, () => ({ pressed: false })) };
      if (lean) pad.axes[leftX] = 1;
      window.__lostBeside.pad = pad;
    }, { lean, axes: AXES, buttons: PAD_BUTTONS, leftX: PAD_AXES.leftX });
    /** The controller leans its stick, comes to rest and is taken away; true where the page then shows the prompt. */
    const lose = async () => {
      for (let i = 0; i < TRIES; i++) {
        await padSet(true);
        await pictures(AFTER);
        await padSet(false);
        await pictures(AFTER);
        await page.evaluate(() => { window.__lostBeside.pad = null; });
        if (!await until('the Controller lost prompt', (id) => window.game.screen().id === id, LOST, CLEAR_MS, true)) continue;
        if (ground !== 'live' || !(await read()).paused) return true;
        // Over the live ride the prompt came over a Pause the page laid on itself in those very pictures: that is
        // not this ground. It is put away by RESUME itself, the page's Pause waited out, and the prompt brought again.
        overPause += 1;
        await page.evaluate((id) => window.game.pressControl(id), RESUME);
        await settle();
        await pictures(1);
      }
      return false;
    };
    /** A point of the page's picture in the browser's own points. */
    const client = (p) => page.evaluate((p) => {
      const canvas = document.getElementById('stage');
      const r = canvas.getBoundingClientRect();
      return { x: r.left + r.width * p.x / canvas.width, y: r.top + r.height * p.y / canvas.height, width: canvas.width, height: canvas.height };
    }, p);
    const size = () => page.evaluate(() => { const canvas = document.getElementById('stage'); return { width: canvas.width, height: canvas.height }; });
    /** The pointer of the window: a finger's events sent where the page listens, or the browser's own mouse. */
    const pointer = async (type, p) => {
      const c = await client(p);
      if (!touch) return type === 'pointerdown' ? (await page.mouse.move(c.x, c.y), page.mouse.down()) : type === 'pointerup' ? page.mouse.up() : page.mouse.move(c.x, c.y);
      return page.evaluate(({ type, c, pointer }) => {
        const event = new PointerEvent(type, { pointerId: pointer, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, button: 0, clientX: c.x, clientY: c.y });
        (type === 'pointerdown' ? document.getElementById('stage') : window).dispatchEvent(event);
      }, { type, c, pointer: FINGER });
    };
    const holds = (c, p) => p.x >= c.x && p.y >= c.y && p.x < c.x + c.width && p.y < c.y + c.height;

    const title = await until('the Title', (id) => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id), RIDE);
    const began = title && await page.evaluate((id) => window.game.pressControl(id), RIDE);
    say(began === true, `${tag}: RIDE pressed on the Title of a fresh save`);
    const family = began === true ? await page.evaluate(() => window.game.layout().family) : null;
    say(family === true_.family, `${tag}: the page lays the family of the window, ${true_.family} (it lays ${family}); the pointer is the ${by}`);
    const riding = began === true && await until('the live ride', () => { const s = window.game.state(); return s !== null && s.run.phase === 'live' && s.run.overlay === null && s.run.pause === null && s.clock.tick > 0; });

    // The ground: what stands before the prompt.
    let ready = riding;
    if (riding && ground === 'pause') ready = await page.evaluate((id) => window.game.pressControl(id), UNDER.live[0]) === true && await until('Pause', () => window.game.screen().id === 'pause');
    if (riding && ground === 'hand') {
      await page.evaluate(() => { window.__lostBeside.haste = true; });
      ready = await until('the first hand at rest, unpaused', () => {
        const g = window.game;
        const s = g.state();
        const ui = g.core.ui();
        return s !== null && s.run.pause === null && s.run.overlay !== null && s.run.overlay.kind === 'hand' && (ui.handMoment ?? null) !== null && ui.handMoment.name === 'rest';
      });
      // From the hand on no step is asked beside the loop's, and no Pause of the page's own is pressed away.
      await page.evaluate(() => { window.__lostBeside.haste = false; });
    }
    if (ready) await pictures(AFTER);
    const stood = ready ? await settled() : null;
    /** The ground as it must stand before a prompt. */
    const grounded = (r) => !r.lost && (ground === 'live' ? !r.paused && r.hand === null : ground === 'pause' ? r.paused : r.hand !== null && r.part === 'rest');
    say(stood !== null && grounded(stood),
      `${tag}: the ground stands before the prompt (${JSON.stringify(stood === null ? null : { screen: stood.screen, moment: stood.moment, paused: stood.paused, hand: stood.hand, part: stood.part })})`);

    const lostFirst = stood !== null && await lose();
    const under = lostFirst ? await read() : null;
    say(under !== null && under.lost && (ground !== 'live' || !under.paused) && under.controls.some((c) => c.id === RESUME && c.enabled), `${tag}: the controller taken away, the page shows Controller lost with its RESUME over that ground (${JSON.stringify(under === null ? null : { screen: under.screen, moment: under.moment })})`);

    /** A. A point where the page lays no control now; on a touched window inside the thumb stick's zone, from the foot up. */
    const free = async () => {
      const now = await read();
      const { width, height } = await size();
      for (let j = GRID - 1; j > 0; j--) for (let i = 1; i < GRID; i++) {
        const p = { x: width * i / GRID, y: height * j / GRID };
        if (touch && p.y < height * (1 - STICK_ZONE)) continue;
        if (!now.controls.some((c) => holds(c, p))) return p;
      }
      return null;
    };
    /** B. The middle of a control of the screen that stood, where RESUME does not lie now. */
    const onUnder = async () => {
      const now = await read();
      const resume = now.controls.find((c) => c.id === RESUME);
      for (const id of UNDER[ground]) {
        const c = base.controls.find((k) => k.id === id);
        if (c === undefined) continue;
        const p = { x: c.x + c.width / 2, y: c.y + c.height / 2 };
        if (resume === undefined || !holds(resume, p)) return { p, id, still: now.controls.some((k) => k.id === id && holds(k, p)) };
      }
      return null;
    };

    const presses = [];
    let base = stood;
    for (const where of ['A', 'B']) {
      if (under === null) break;
      // The prompt stands for each press: lost anew where the press before cleared it, and then the screen the
      // press is held to is the one that stood before THAT prompt (the ride went on between the two).
      const now = await settled();
      if (!now.lost) base = now;
      if (!now.lost && !grounded(base)) { presses.push({ where, fault: `the ground no longer stands (${base.screen}, ${base.moment})` }); continue; }
      const stands = now.lost || await lose();
      const point = !stands ? null : where === 'A' ? await free().then((p) => (p === null ? null : { p, id: null, still: false })) : await onUnder();
      if (point === null) { presses.push({ where, fault: stands ? 'no such point stands beside RESUME' : 'the prompt did not come again' }); continue; }
      const before = await read();
      await pointer('pointerdown', point.p);
      await until('the prompt cleared', (id) => window.game.screen().id !== id, LOST, CLEAR_MS, true);
      const held = await read();
      // The finger held down and slid: a steering hold begun by the press would steer here.
      const { width } = await size();
      await pointer('pointermove', { x: point.p.x + (point.p.x > width / 2 ? -1 : 1) * width * SLIDE, y: point.p.y });
      await pictures(AFTER);
      const slid = await read();
      const steers = await steered(before.inputs);
      await pointer('pointerup', { x: point.p.x, y: point.p.y });
      await pictures(AFTER);
      presses.push({ where, point, base, before, held, slid, steers, after: await settled() });
    }
    const WORD = { A: 'where the page lays no control', B: 'on a control of the screen under the prompt' };
    for (const where of ['A', 'B']) {
      const press = presses.find((p) => p.where === where) ?? null;
      const at_ = `${tag}, ${where} (${by} ${WORD[where]}${press?.point ? `, ${press.point.id ?? 'no control'} at ${Math.round(press.point.p.x)}, ${Math.round(press.point.p.y)}` : ''})`;
      const ok = press !== null && press.fault === undefined;
      say(ok, `${at_}: the press is sent beside RESUME under the prompt (${press === null ? 'the prompt never stood' : press.fault ?? `the prompt stood: ${press.before.lost}`})`);
      // 1.
      say(ok && press.before.lost && !press.held.lost && !press.after.lost && press.after.screen !== LOST,
        `${at_}: the press clears the interruption (${JSON.stringify(!ok ? null : { atThePress: press.held.screen, afterTheLift: press.after.screen, lost: press.after.lost })})`);
      // 2.
      say(ok && press.after.screen === press.base.screen && press.after.moment === press.base.moment,
        `${at_}: the very screen that stood before the prompt stands again (${JSON.stringify(!ok ? null : { stood: [press.base.screen, press.base.moment], stands: [press.after.screen, press.after.moment] })})`);
      // 3.
      if (ground === 'live') {
        // A Pause the page lays on itself on a stalled picture is no leak of the press (the watch resumes it).
        const laid = (r) => r.paused && !r.self;
        say(ok && !laid(press.held) && !laid(press.slid) && !laid(press.after) && press.after.hand === null && press.steers === 0,
          `${at_}: nothing leaks to the ride: no Pause is laid by the press and the held ${by} slid ${SLIDE} of the width steers nothing (${JSON.stringify(!ok ? null : { paused: laid(press.after), steeringsSent: press.steers })})`);
      } else if (ground === 'pause') {
        say(ok && press.held.paused && press.after.paused && press.after.tab === press.base.tab && press.after.tick === press.base.tick,
          `${at_}: nothing leaks to Pause: it stands on its tab and the ride is not resumed (${JSON.stringify(!ok ? null : { paused: press.after.paused, tab: [press.base.tab, press.after.tab], tick: [press.base.tick, press.after.tick] })})`);
      } else {
        const same = (a, b) => a.hand === b.hand && a.cards === b.cards && a.charges === b.charges && a.picks === b.picks;
        say(ok && same(press.base, press.held) && same(press.base, press.after) && press.after.part !== 'choice' && press.held.part !== 'choice',
          `${at_}: nothing leaks to the hand: the same hand, cards and charges, nothing chosen, no pick sent (${JSON.stringify(!ok ? null : { hand: [press.base.hand, press.after.hand], part: press.after.part, picks: press.after.picks })})`);
      }
      if (ok && where === 'B') note(`${at_}: under the prompt the page ${press.point.still ? 'still lays' : 'lays no longer'} that control at that point`);
    }

    const told = await page.evaluate(() => window.__lostBeside);
    if (told.hastened > 0 || told.resumed > 0) note(`${tag}: the ride before the first hand was hastened by ${told.hastened} steps of the page's own core; the page paused itself on a stalled picture and was resumed ${told.resumed} times (software drawing)`);
    if (overPause > 0) note(`${tag}: the prompt came ${overPause} times over a Pause the page had laid on itself, not over the live ride; each was put away by RESUME itself and the prompt brought again`);
    say(faults.length === 0 && told.faults.length === 0, `${tag}: the page threw nothing (${JSON.stringify([...faults, ...told.faults].slice(0, 3))})`);
    stallsHeld(say, stallLines, CHECK, tag, await stallsOf(page));
  } finally {
    await context.close();
  }
}

try {
  for (const one of CELLS) await cell(one);
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`${CHECK}: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
