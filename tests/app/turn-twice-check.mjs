// node tests/app/turn-twice-check.mjs [window=<name>] [screen=<store|outfitter|loadout>] [part=<told|twice>] [gap=<ms>]      (after `npm run build`)
// AFTER A TURN OF THE PLINTH THE PAGE TELLS NO CONTROL FOR A MOMENT, AND A SECOND TAP ON THE ARROW LANDS ON NOTHING
// (work/OWED.md O2786; by floor reader 4, Dec 10, 2026: his own finding beside row O2723, named for a row by the
// app's builder at 12:34 PM MT: "after the first turn of a plinth from the front window.game.controls() is empty
// for a moment and a second click lands on nothing"; the lead's fr4o170: the failing test alone, a new file
// under tests, no file of src).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.295, the row "Store, Outfitter, Loadout, Stable | Turn the plinth":
//   touch:      "Drag plinth horizontally, or tap the two curved gold arrows (45 deg per tap)";
// game-plan/SCREENS-menus.md l.529: "the curved gold arrows step 45° per tap".
// A tap is a step: two taps are two steps. The step is read from the data by its name (src/data/views.json,
// `prose`, `reduce_motion_plinth_snap_deg`: "Crisp 45 deg angle snaps on button press"). None is typed.
//
// WHY A PAGE AND NO FILE OF VITEST: the moment is the page's (what `window.game.controls()` tells between two
// frames of the page while the screen is laid anew after a turn), which no test of Node loads; the binder's own
// step is held already (tests/ui/binders, the two arrows) and is not what fails.
//
// WHAT IS HELD, in each reference window, on each screen of the plan's row that the returning save reaches as a
// player reaches it: the Store (the returning Title, Main, the Store; the first tab that shows the two arrows),
// the Loadout (Main, Level Select, Enter, Start) and the Outfitter (the Loadout's door); the figure at its
// front, the two arrows live. THE STABLE IS NOT RIDDEN: its row of Main is locked on that save.
//  0. a guard: a click on the right arrow turns the figure one step;
//  1. told: from that click on, for WATCH_MS, every reading of the page's controls tells the two arrows, live
//     (read every frame of the page, between the frames by a timer of the page, and at once after the click); and the same of the turn after it;
//  2. twice (a page of its own): two clicks on the right arrow, one after the other with no wait between (TAP_MS;
//     `gap=<ms>` asks another), turn the figure two steps; then two on the left arrow turn it two steps back.
// WHAT IS PINNED NOT: how a screen is laid anew, and what else the page tells in the moment (only the two
// arrows are asked); how long a turn's own motion takes.
// ON MAIN 57b00891's BUILT PAGE, MEASURED by this check on floor reader 4's seat (a page drawn without a card,
// a frame 36 to 120 ms by the window), in each of the four reference windows: ON THE STORE AND ON THE OUTFITTER
// after the FIRST click from the front the page tells no control at all at once; the two arrows stand again by
// the page's next frame (some milliseconds later by the page's timer; the print of the run says how many), and
// a second click inside that moment lands on nothing: two clicks with no wait turn ONE step (the Store in the
// wide window: 0 ms and 40 ms apart one step, 80 ms and 120 ms apart two). The turn after the first tells the
// arrows throughout, and two clicks on it land (the left pair of part 2 is green). ON THE LOADOUT every line is
// green: it is ridden so that a cure keeps it. HOW LONG THE MOMENT IS ON A PLAYER'S SCREEN IS NOT MEASURED
// HERE: it ends with a frame of the page, whatever a frame is there.
// The patience and the allowances below are this check's own; no number of the game is typed.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config, readJson } from '../../tools/lib.mjs';

const NAME = 'turn-twice-check';
const arg = (name) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? null;
const wantWindow = arg('window');
const wantPart = arg('part');
const wantScreen = arg('screen');
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (wantWindow === null || name === wantWindow));
/** The plan's step, by its name in the data. */
const STEP = readJson('src/data/views.json').prose.reduce_motion_plinth_snap_deg.value;
const site = await serveDist();
const { browser } = await launch();

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const ARROWS = { left: 'turn_left', right: 'turn_right' };
/** The road of a player to each screen from the returning Title, and the head of the screen's tabs where the first tab may show no figure. */
const TO_LOADOUT = ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start'];
const SCREENS = Object.entries({
  store: { road: ['menu.title.main_menu', 'menu.main.store'], tabs: 'menu.store.tab_' },
  outfitter: { road: [...TO_LOADOUT, 'menu.loadout.outfitter'], tabs: null },
  loadout: { road: TO_LOADOUT, tabs: null },
}).filter(([id]) => wantScreen === null || id === wantScreen);
/** The check's own patience and allowances, no number of the game. */
const OPEN_MS = 30000;
const SETTLE_MS = 5000;          // how long the two arrows are waited for before the first tap and between the pairs
const WATCH_MS = 1500;           // how long the page's controls are read after the tap
const TAP_MS = Number(arg('gap') ?? 0);     // the wait between the two clicks: none, as a page check clicks twice (gap=<ms> asks another)
const WHOLE = 360;                // a whole turn, in the degrees the step is told in
const STILL_MS = 600;            // how long the figure is given after the last tap before its turn is read
const PARTS = ['told', 'twice'].filter((p) => wantPart === null || p === wantPart);

for (const [name, size] of windows) {
  for (const [screen, to] of SCREENS) for (const part of PARTS) {
    const tag = `${name}: ${screen}: ${part}`;
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const middle = (id) => run((id) => {
      const c = document.getElementById('stage');
      const r = c.getBoundingClientRect();
      const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
      return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
    }, id);
    const read = () => run(() => {
      const g = window.game;
      return { turn: g.core.view()?.turn ?? 0, screen: g.screen().id, told: g.controls().length };
    });

    await page.goto(`${site.url}?mode=live`);
    // The screen as a player reaches it (tests/app/page-check.mjs, HOW THE PAGES OF THIS PART RIDE: the page by
    // the clock, laid for the reference window by its name and then in points, one pixel a point).
    const opened = await run(async ([road, tabHead, arrows, ms, name, screen]) => {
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
      const both = () => liveNow(arrows.left) && liveNow(arrows.right);
      if (!(await wait(() => g.screen().id === screen && (tabHead === null ? both() : g.controls().some((c) => c.id.startsWith(tabHead)))))) return { lay, stuck: screen, screen: g.screen() };
      const tabs = tabHead === null ? [] : g.controls().filter((c) => c.id.startsWith(tabHead)).map((c) => c.id);
      let tab = null;
      for (const id of tabs) {
        if (both()) break;
        if (!liveNow(id)) continue;
        g.pressControl(id);
        tab = id;
        await g.draw();
        await wait(() => g.controls().some((c) => c.id.startsWith(tabHead)));
      }
      return { lay, screen: g.screen(), tab, arrows: both(), turn: g.core.view()?.turn ?? 0 };
    }, [to.road, to.tabs, ARROWS, OPEN_MS, name, screen]);
    const stands = !opened.fault && opened.stuck === undefined && opened.screen.id === screen && opened.arrows === true && opened.turn === 0
      && opened.lay.whole.widthPx === size.width && opened.lay.whole.heightPx === size.height && opened.lay.family === opened.lay.whole.family;
    say(stands, `${tag}: the screen stands with the two arrows, the figure at its front, the window laid in its family: ${JSON.stringify(opened).slice(0, 400)}`);
    if (!stands) { await context.close(); continue; }
    // The screen at rest: the two arrows told, live, for a while before the first tap (the opening's own laying is not this row's).
    const settle = () => page.waitForFunction(([l, r]) => [l, r].every((id) => window.game.controls().some((c) => c.id === id && c.enabled && !c.unseen)), [ARROWS.left, ARROWS.right], { timeout: SETTLE_MS }).then(() => true, () => false);
    await page.waitForTimeout(STILL_MS);
    const rested = await settle();
    const [left, right] = [await middle(ARROWS.left), await middle(ARROWS.right)];
    say(rested && left !== null && right !== null, `${tag}: at rest the two arrows are told, live, each with a place: ${JSON.stringify({ rested, left, right })}`);
    if (!rested || left === null || right === null) { await context.close(); continue; }

    if (part === 'told') {
      // The watch is laid before the tap and reads at every frame of the page; the tap is a click of the mouse.
      await run(([l, r]) => {
        const g = window.game;
        const both = () => [l, r].every((id) => g.controls().some((c) => c.id === id && c.enabled && !c.unseen));
        window.__turnBoth = both;
        window.__turnBegin = () => {
          const seen = { readings: 0, without: 0, none: 0, firstWithoutMs: null, lastWithoutMs: null, on: true, t0: performance.now(), ticks: 0, gone: null, back: null, framesToBack: null };
          window.__turnWatch = seen;
          const look = () => {
            if (!seen.on) return;
            const ms = performance.now() - seen.t0;
            seen.readings += 1;
            if (!both()) { seen.without += 1; if (g.controls().length === 0) seen.none += 1; seen.firstWithoutMs ??= ms; seen.lastWithoutMs = ms; }
            requestAnimationFrame(look);
          };
          requestAnimationFrame(look);
          // Between the frames too, by a timer of the page: when the arrows go and when they stand again.
          const tick = () => {
            if (!seen.on) return;
            const ms = performance.now() - seen.t0;
            seen.ticks += 1;
            if (!both()) seen.gone ??= ms;
            else if (seen.gone !== null && seen.back === null) { seen.back = ms; seen.framesToBack = seen.readings; }
            setTimeout(tick, 0);
          };
          setTimeout(tick, 0);
        };
      }, [ARROWS.left, ARROWS.right]);
      /** One tap on the right arrow, watched: what the page tells at once after it and at every frame for WATCH_MS. */
      const tapWatched = async () => {
        await run(() => { window.__turnBegin(); });
        await page.mouse.click(right.x, right.y);
        const atOnce = await run(() => ({ turn: window.game.core.view()?.turn ?? 0, told: window.game.controls().length, both: window.__turnBoth() }));
        await page.waitForTimeout(WATCH_MS);
        const seen = await run(() => { const s = window.__turnWatch; s.on = false; const r = (v) => (v === null ? null : Math.round(v)); return { readings: s.readings, without: s.without, none: s.none, firstWithoutMs: r(s.firstWithoutMs), lastWithoutMs: r(s.lastWithoutMs), ticks: s.ticks, goneMs: r(s.gone), backMs: r(s.back), framesToBack: s.framesToBack, msAFrame: s.readings > 0 ? r((performance.now() - s.t0) / s.readings) : null }; });
        return { atOnce, seen, later: await read() };
      };
      const holds = (t) => t.atOnce.both === true && t.seen.readings > 0 && t.seen.without === 0 && t.seen.ticks > 0 && t.seen.goneMs === null;
      const told = (t) => JSON.stringify({ atOnce: { told: t.atOnce.told, bothArrows: t.atOnce.both }, readings: t.seen.readings, withoutTheArrows: t.seen.without, withNoControlAtAll: t.seen.none, firstWithoutMs: t.seen.firstWithoutMs, lastWithoutMs: t.seen.lastWithoutMs, betweenFrames: { readings: t.seen.ticks, arrowsGoneAtMs: t.seen.goneMs, backAtMs: t.seen.backMs, framesOfThePageUntilBack: t.seen.framesToBack, msAFrameOnThisSeat: t.seen.msAFrame } });
      const first = await tapWatched();
      const rest = await settle();
      const second = await tapWatched();
      say(first.atOnce.turn === STEP && first.later.turn === STEP && rest && second.later.turn === STEP + STEP, `${tag}: 0. a guard: a click on the right arrow turns the figure one step (${STEP} deg), and a click after the arrows stand again one more: ${JSON.stringify({ atOnce: first.atOnce.turn, later: first.later.turn, arrowsStoodAgain: rest, second: second.later.turn })}`);
      say(holds(first), `${tag}: 1. the FIRST turn from the front: from the click on, for ${WATCH_MS} ms, every reading of the page's controls tells the two arrows, live: ${told(first)}`);
      say(holds(second), `${tag}: 1. the turn after it: the same: ${told(second)}`);
    } else {
      await page.mouse.click(right.x, right.y);
      await page.waitForTimeout(TAP_MS);
      await page.mouse.click(right.x, right.y);
      await page.waitForTimeout(STILL_MS);
      const there = await read();
      const again = await settle();
      await page.mouse.click(left.x, left.y);
      await page.waitForTimeout(TAP_MS);
      await page.mouse.click(left.x, left.y);
      await page.waitForTimeout(STILL_MS);
      const back = await read();
      say(there.turn === STEP + STEP, `${tag}: 2. two clicks on the right arrow, ${TAP_MS} ms apart, turn the figure two steps (${STEP + STEP} deg): ${JSON.stringify({ turn: there.turn, screen: there.screen })}`);
      say(again && back.turn === (((there.turn - STEP - STEP) % WHOLE) + WHOLE) % WHOLE, `${tag}: 2. two clicks on the left arrow, ${TAP_MS} ms apart, turn it two steps back from where it stood: ${JSON.stringify({ from: there.turn, turn: back.turn, arrowsStoodBefore: again })}`);
    }
    say(faults.length === 0, `${tag}: no fault of the page: ${JSON.stringify(faults).slice(0, 300)}`);
    await context.close();
  }
}
await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'PASS' : 'FAIL'}  ${bad} of the lines above failed`);
process.exit(bad === 0 ? 0 : 1);
