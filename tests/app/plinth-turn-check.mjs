// node tests/app/plinth-turn-check.mjs [window=<name>] [part=<hold|calm|mouse|finger|stick>]      (after `npm run build`)
// THE PLINTH TURNED BY A HELD KEY, BY A DRAG OF THE MOUSE OR OF THE FINGER, AND BY THE RIGHT STICK, ON A PAGE
// (work/OWED.md O2723; by floor reader 4, Dec 10, 2026, on the keeper's word of 10:28 AM MT and the app
// builder's yes of 10:34 AM MT: "the read first, then the red; NOT built and NOT in hand with me").
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.295, the row "Store, Outfitter, Loadout, Stable | Turn the plinth":
//   touch:      "Drag plinth horizontally, or tap the two curved gold arrows (45 deg per tap)";
//   keys/mouse: "`[` and `]` (or `J` and `L`) step 45 deg left/right; hold turns at 90 deg/s (snaps 45 deg under
//               Reduce Motion); mouse drag rotates";
//   controller: "Right Stick horizontal turns smoothly (90 deg/s, dead zone `gamepad_deadzone`); `LT` and `RT`
//               step 45 deg left/right".
// The two numbers are read here from the data by their names (src/data/views.json, `prose`):
// `plinth_turn_deg_per_s` ("Smooth 90 deg/s continuous turn on drag or stick hold") and
// `reduce_motion_plinth_snap_deg` ("Crisp 45 deg angle snaps on button press"). None is typed.
//
// THE READ (runner 4, by `git show` and `git grep`, Dec 10, 2026). On main 57b00891 the turn is stepped by the
// two arrows alone (src/ui/binders/g2/turn.ts); no key, trigger, stick or drag reaches it, and
// `plinth_turn_deg_per_s` is read by no file of src (the data, its provenance and tests/data/views4.test.ts
// alone); src/app/game.ts `onKeyDown` drops a key's repeat. On the app builder's line (5b1fc238 and the two
// commits after it for J and L, under 7208f7e5 and 54008e81) the TAPS are built: `[`, `]`, `J`, `L`, LT and RT
// each go as the intent `turn` to the arrow's own press (his tests/app/turn-keys.test.ts holds them); its own
// message says the rest is not: "the hold at 90 deg/s, the Right Stick's smooth turn and the drag are not
// presses and are not built here". So the taps are NOT held here: this check holds what no test holds.
//
// WHY A PAGE AND NO FILE OF VITEST: a held key, a drag and a stick are the page's (src/app/game.ts: its
// listeners, its frame's clock, its controller's poll), which no test of Node loads.
//
// WHAT IS HELD, in each reference window, on the Store at a tab whose thing stands on the plinth (the first tab
// that shows the two arrows), reached as a player reaches it (the returning Title, Main, the Store). The turn is
// read where the arrows write it: the view of the screen, `turn` (degrees to the right of the front).
//  0. a guard: a click on the right arrow turns the figure one step, a click on the left one turns it back;
//  1. hold: `]` held turns the figure on and on, smoothly, at about the plan's rate, and it stands when the key
//     is let go; `[` held turns it the other way;
//  2. calm: the same hold under Reduce Motion (the system's, as a player sets it) goes on in whole steps;
//  3. mouse: a drag of the mouse across the figure turns it, the drag the other way turns it the other way, and
//     the drag is no press (the screen and its live controls stand);
//  4. finger: the same with a finger;
//  5. stick: the right stick held to one side turns the figure smoothly at about the plan's rate, to the other
//     side the other way, and inside the dead zone not at all.
// WHAT IS PINNED NOT, each the builder's: which way a drag turns and how many degrees a pixel is (the plan names
// neither: only that the way back turns back); whether the hold begins with the tap's step (both are let: see
// LEAST and MOST); where on the figure the drag is taken (it is made at the middle between the two arrows,
// "the two curved gold arrows beside the plinth").
// ON MAIN 57b00891 BY THE LINES: 0 holds; 1 to 5 are red (nothing turns). On the app builder's line: 1 and 2 are
// red for the hold alone (the tap's one step is taken and no more), 3 to 5 red.
// The patience and the allowances below are this check's own; no number of the game is typed.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config, readJson } from '../../tools/lib.mjs';

const NAME = 'plinth-turn-check';
const arg = (name) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? null;
const wantWindow = arg('window');
const wantPart = arg('part');
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (wantWindow === null || name === wantWindow));
const prose = readJson('src/data/views.json').prose;
/** The plan's two numbers, by their names in the data. */
const RATE = prose.plinth_turn_deg_per_s.value;
const STEP = prose.reduce_motion_plinth_snap_deg.value;
const site = await serveDist();
const { browser } = await launch();

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const WHOLE = 360;
const ARROWS = { left: 'turn_left', right: 'turn_right' };
const ROAD = ['menu.title.main_menu', 'menu.main.store'];
const TAB = 'menu.store.tab_';
/** The check's own patience and allowances, no number of the game. */
const HELD_MS = 1200;            // how long a key or the stick is held
const EVERY_MS = 40;             // how often the turn is read while it is held
const STILL_MS = 400;            // how long the figure is watched after the hold is let go
const LEAST = 0.6;               // the least share of rate x time a smooth turn must reach (a page's frames are not a clock)
const MOST = 1.4;                // the most, before the one step a hold may begin with
const NEAR_DEG = 0.01;           // two readings of an angle that are one
const DRAG_SHARE = 0.25;         // a drag's length, as a share of the way between the two arrows
const DRAG_MOVES = 8;
const OPEN_MS = 30000;
const SETTLE_MS = 5000;          // how long the two arrows are waited for after a turn
const PARTS = ['hold', 'calm', 'mouse', 'finger', 'stick'].filter((p) => wantPart === null || p === wantPart);

/** The signed way from one angle to another, the short way round: more than nothing is to the right. */
const way = (from, to) => ((((to - from) % WHOLE) + WHOLE + WHOLE / 2) % WHOLE) - WHOLE / 2;
const wholeSteps = (deg) => Math.abs(deg / STEP - Math.round(deg / STEP)) * STEP <= NEAR_DEG;

for (const [name, size] of windows) {
  for (const part of PARTS) {
    const tag = `${name}: ${part}`;
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: part === 'finger',
      ...(part === 'calm' ? { reducedMotion: 'reduce' } : {}),
    });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    // The controller of this check (as tests/app/page-check.mjs lays one): none until the part of the stick lays it.
    await page.addInitScript(() => { window.__pad = null; navigator.getGamepads = () => (window.__pad ? [window.__pad] : []); });
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const middle = (id) => run((id) => {
      const c = document.getElementById('stage');
      const r = c.getBoundingClientRect();
      const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
      return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
    }, id);
    const read = () => run(() => {
      const g = window.game;
      return { turn: g.core.view()?.turn ?? 0, screen: g.screen().id, live: g.controls().filter((c) => c.enabled).map((c) => c.id).join(' ') };
    });
    /** The turn read every EVERY_MS for so long, with the time each reading was made at (the page's own clock). */
    const watch = (ms) => run(async ([ms, every]) => {
      const out = [];
      const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        out.push({ ms: performance.now() - t0, turn: window.game.core.view()?.turn ?? 0 });
        await new Promise((r) => setTimeout(r, every));
      }
      return out;
    }, [ms, EVERY_MS]);

    await page.goto(`${site.url}?mode=live`);
    // The Store as a player reaches it: the returning Title, Main, the Store; then the first tab that shows the arrows.
    // The page by the clock, laid for the reference window by its name and then IN POINTS, one pixel a point (the
    // window the page itself reads for the name, divided by its own deviceScale: the same family and scale); a
    // window that is one pixel a point already rides at the page's own size with that window's touch and insets
    // (tests/app/page-check.mjs, HOW THE PAGES OF THIS PART RIDE).
    const opened = await run(async ([road, tabHead, arrows, ms, name]) => {
      await window.showcase.ready;
      const g = window.game;
      g.setWindow(name);
      const whole = g.layout();
      const w = g.core.window();
      const k = w.deviceScale;
      g.setWindow(k !== 1
        ? { width: w.width / k, height: w.height / k, deviceScale: 1, touch: w.touch, insets: Object.fromEntries(Object.entries(w.insets).map(([side, px]) => [side, px / k])) }
        : { width: window.innerWidth, height: window.innerHeight, deviceScale: 1, touch: w.touch, insets: { ...w.insets } });
      const lay = { family: g.layout().family, whole: { family: whole.family, widthPx: whole.widthPx, heightPx: whole.heightPx }, pixelsAPoint: k };
      g.openScreen('title', 'returning_main');
      await g.draw();
      const t0 = performance.now();
      const liveNow = (id) => g.controls().some((c) => c.id === id && c.enabled && !c.unseen);
      const wait = async (is) => { while (!is() && performance.now() - t0 < ms) { await new Promise((r) => setTimeout(r, 50)); await g.draw(); } return is(); };
      for (const id of road) { if (!(await wait(() => liveNow(id)))) return { lay, stuck: id, screen: g.screen() }; g.pressControl(id); await g.draw(); }
      if (!(await wait(() => g.screen().id === 'store' && g.controls().some((c) => c.id.startsWith(tabHead))))) return { lay, stuck: 'store', screen: g.screen() };
      const tabs = g.controls().filter((c) => c.id.startsWith(tabHead)).map((c) => c.id);
      const both = () => liveNow(arrows.left) && liveNow(arrows.right);
      let tab = null;
      for (const id of tabs) {
        if (both()) break;
        if (!liveNow(id)) continue;
        g.pressControl(id);
        tab = id;
        await g.draw();
        await wait(() => g.controls().some((c) => c.id.startsWith(tabHead)));
      }
      return { lay, screen: g.screen(), tab, arrows: both(), calm: g.core.options().reduceMotion, turn: g.core.view()?.turn ?? 0 };
    }, [ROAD, TAB, ARROWS, OPEN_MS, name]);
    const stands = !opened.fault && opened.stuck === undefined && opened.screen.id === 'store' && opened.arrows === true && opened.turn === 0
      && opened.lay.whole.widthPx === size.width && opened.lay.whole.heightPx === size.height && opened.lay.family === opened.lay.whole.family && opened.calm === (part === 'calm');
    say(stands, `${tag}: the Store stands at a tab with the two arrows, the figure at its front, the window laid in its family, Reduce Motion ${part === 'calm' ? 'on' : 'off'}: ${JSON.stringify(opened).slice(0, 400)}`);
    if (!stands) { await context.close(); continue; }
    const [left, right] = [await middle(ARROWS.left), await middle(ARROWS.right)];
    const mid = { x: (left.x + right.x) / 2, y: (left.y + right.y) / 2 };
    const span = Math.abs(right.x - left.x);

    // THE ARROWS STAND AGAIN: after a first turn from the front the page lays the Store anew and tells no control
    // for a moment (MEASURED on main's built page, Dec 10, 2026: one reading in a steady Store, longer just after
    // a tab is opened); a press in that moment lands on nothing. Each press and each reading of the live controls
    // here waits for the two arrows first: the moment itself is not this row's and is not held here.
    const settle = () => page.waitForFunction(([l, r]) => [l, r].every((id) => window.game.controls().some((c) => c.id === id && c.enabled && !c.unseen)), [ARROWS.left, ARROWS.right], { timeout: SETTLE_MS }).then(() => true, () => false);

    // 0. The guard: the arrows step.
    await settle();
    await page.mouse.click(right.x, right.y);
    const stepped = await read();
    await settle();
    await page.mouse.click(left.x, left.y);
    const back = await read();
    await settle();
    say(stepped.turn === STEP && back.turn === 0, `${tag}: 0. a guard: a click on the right arrow turns the figure one step (${STEP} deg), a click on the left one turns it back: ${JSON.stringify({ stepped: stepped.turn, back: back.turn })}`);

    /** One hold: what is held down, watched while held, let go, and watched after. */
    const hold = async (down, up) => {
      const before = await read();
      await down();
      const seen = await watch(HELD_MS);
      await up();
      const let_ = await read();
      await page.waitForTimeout(STILL_MS);
      const after = await read();
      const last = Array.isArray(seen) ? seen.at(-1) : null;
      // The way turned, summed reading by reading (a turn of more than half a round is no short way).
      let turned = 0;
      if (Array.isArray(seen)) for (let i = 0, was = before.turn; i < seen.length; was = seen[i].turn, i += 1) turned += way(was, seen[i].turn);
      turned += way(last?.turn ?? before.turn, let_.turn);
      return { before: before.turn, turned, heldMs: last?.ms ?? 0, off: Array.isArray(seen) ? seen.filter((s) => !wholeSteps(s.turn)).length : 0, readings: Array.isArray(seen) ? seen.length : 0, letGo: let_.turn, after: after.turn, screen: after.screen };
    };
    const smooth = (h, sign) => {
      const due = (RATE * h.heldMs) / 1000;
      return h.readings > 0 && Math.sign(h.turned) === sign && Math.abs(h.turned) >= due * LEAST && Math.abs(h.turned) <= due * MOST + STEP && h.off > 0 && Math.abs(way(h.letGo, h.after)) <= NEAR_DEG;
    };
    const told = (h) => JSON.stringify({ turnedDeg: Number(h.turned.toFixed(2)), heldMs: Math.round(h.heldMs), dueDeg: Number(((RATE * h.heldMs) / 1000).toFixed(1)), readings: h.readings, readingsOffAStep: h.off, letGoAt: h.letGo, later: h.after });

    if (part === 'hold' || part === 'calm') {
      const toRight = await hold(() => page.keyboard.down('BracketRight'), () => page.keyboard.up('BracketRight'));
      const toLeft = await hold(() => page.keyboard.down('BracketLeft'), () => page.keyboard.up('BracketLeft'));
      if (part === 'hold') {
        say(smooth(toRight, 1), `${tag}: 1. \`]\` held turns the figure to the right, smoothly (readings off a whole step), at about the plan's rate (${RATE} deg/s; from ${LEAST} to ${MOST} of it and a step), and it stands when the key is let go: ${told(toRight)}`);
        say(smooth(toLeft, -1), `${tag}: 1. \`[\` held turns it to the left the same way: ${told(toLeft)}`);
      } else {
        const snaps = (h, sign) => {
          const due = (RATE * h.heldMs) / 1000;
          return h.readings > 0 && h.off === 0 && wholeSteps(h.letGo) && Math.sign(h.turned) === sign && Math.abs(h.turned) > STEP + NEAR_DEG && Math.abs(h.turned) <= due * MOST + STEP && Math.abs(way(h.letGo, h.after)) <= NEAR_DEG;
        };
        say(snaps(toRight, 1), `${tag}: 2. under Reduce Motion \`]\` held turns the figure on in whole steps of ${STEP} deg (no reading off a step), more than the tap's one, no faster than the plan's rate: ${told(toRight)}`);
        say(snaps(toLeft, -1), `${tag}: 2. under Reduce Motion \`[\` held turns it to the left the same way: ${told(toLeft)}`);
      }
    }

    if (part === 'mouse' || part === 'finger') {
      const length = span * DRAG_SHARE;
      const cdp = part === 'finger' ? await context.newCDPSession(page) : null;
      const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
      const drag = async (sign) => {
        await settle();
        const before = await read();
        if (cdp === null) { await page.mouse.move(mid.x, mid.y); await page.mouse.down(); } else await touch('touchStart', mid.x, mid.y);
        for (let n = 1; n <= DRAG_MOVES; n += 1) {
          const x = mid.x + (sign * length * n) / DRAG_MOVES;
          if (cdp === null) await page.mouse.move(x, mid.y); else await touch('touchMove', x, mid.y);
          await page.waitForTimeout(EVERY_MS);
        }
        const held = await read();
        if (cdp === null) await page.mouse.up(); else await touch('touchEnd', 0, 0);
        await page.waitForTimeout(STILL_MS);
        await settle();
        const after = await read();
        return { before, held, after, turned: way(before.turn, after.turn) };
      };
      // Nothing that takes a press lies under the drag's start: the drag is the figure's.
      const under = await run(([x, y]) => {
        const c = document.getElementById('stage');
        const r = c.getBoundingClientRect();
        const p = { x: ((x - r.left) / r.width) * c.width, y: ((y - r.top) / r.height) * c.height };
        return window.game.controls().filter((k) => k.enabled && !k.unseen && p.x >= k.x && p.y >= k.y && p.x < k.x + k.width && p.y < k.y + k.height).map((k) => k.id);
      }, [mid.x, mid.y]);
      const one = await drag(1);
      const other = await drag(-1);
      const no = part === 'mouse' ? 3 : 4;
      const by = part === 'mouse' ? 'the mouse' : 'a finger';
      say(Array.isArray(under) && under.length === 0, `${tag}: ${no}. a guard: no control lies under the middle between the two arrows, where the drag begins: ${JSON.stringify(under)}`);
      say(Math.abs(one.turned) > NEAR_DEG && Math.abs(other.turned) > NEAR_DEG && Math.sign(one.turned) === -Math.sign(other.turned),
        `${tag}: ${no}. a drag of ${by} across the figure turns it, and the drag the other way turns it the other way: ${JSON.stringify({ lengthPx: Math.round(length), oneWayDeg: one.turned, whileHeld: one.held.turn, otherWayDeg: other.turned })}`);
      say(one.after.screen === 'store' && other.after.screen === 'store' && one.after.live === one.before.live && other.after.live === one.before.live,
        `${tag}: ${no}. the drag is no press: the Store stands with the same live controls: ${JSON.stringify({ screens: [one.after.screen, other.after.screen], same: one.after.live === one.before.live && other.after.live === one.before.live })}`);
    }

    if (part === 'stick') {
      // The standard controller's right stick is its third axis (W3C Gamepad, the standard mapping); the dead zone is the player's setting as it stands.
      const padIs = (x) => run((x) => { window.__pad = x === null ? null : { connected: true, mapping: 'standard', axes: [0, 0, x, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; }, x);
      const dead = await run(() => Number(window.game.core.store.setting('gamepad_deadzone')));
      const toRight = await hold(() => padIs(1), () => padIs(0));
      const toLeft = await hold(() => padIs(-1), () => padIs(0));
      const inside = await hold(() => padIs(dead / 2), () => padIs(0));
      await padIs(null);
      say(smooth(toRight, 1), `${tag}: 5. the right stick held to the right turns the figure to the right, smoothly, at about the plan's rate (${RATE} deg/s), and it stands when the stick is let go: ${told(toRight)}`);
      say(smooth(toLeft, -1), `${tag}: 5. held to the left it turns the figure to the left the same way: ${told(toLeft)}`);
      say(typeof dead === 'number' && dead > 0 && inside.readings > 0 && Math.abs(inside.turned) <= NEAR_DEG, `${tag}: 5. inside the dead zone (half of gamepad_deadzone ${dead}) nothing turns: ${told(inside)}`);
    }

    say(faults.length === 0, `${tag}: no fault of the page: ${JSON.stringify(faults.slice(0, 2))}`);
    await context.close();
  }
}
await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
