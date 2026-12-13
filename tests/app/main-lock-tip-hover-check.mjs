// node tests/app/main-lock-tip-hover-check.mjs [window=<name>]      (after `npm run build`)
// A MOUSE THAT RESTS ON A LOCKED DOOR OF MAIN OPENS NO LOCK TIP UNTIL IT CLICKS (work/OWED.md O3256, the mouse's
// half of LR243 (3)). A failing check alone: no file of src is changed, the cure is the app's builder's.
//
// THE RULE. game-plan/LEAD-RULINGS.md l.330, LR243 (3): "Where the screen has none (a locked row of the Main
// menu, and any later case), selecting the locked thing opens the `tooltip` part ... It closes on the next tap,
// or by Back, Escape or B ... With a mouse it also shows on hover; with a controller, on focus."
// game-plan/SCREENS-menus.md l.576: "Codex remains a visible lock before the first boss kill; Stable before the
// first mutation. Selecting a locked entry opens the `tooltip` part with its lock line (`menu.main.codex_lock`,
// `menu.main.stable_lock`; LR243)".
//
// WHY A PAGE AND NO FILE OF VITEST: where the mouse stands is known to src/app/game.ts alone (`onPointerMove`,
// `mouse.at`), which no test of Node loads (it is the page: a canvas, a window, the listeners). The tip itself is
// the view's (src/ui/binders/main_menu.ts `press`: `tip`), opened there by a press and by nothing else. The
// controller's half (on focus) is another row's and stands as a failing test of Node on another head
// (tests/app/main-lock-tip-opens-on-focus.test.ts); it says of itself "Not held: ... the mouse's hover".
//
// THE ROAD, a player's own on a NEW SAVE (a new context of the browser: nothing stored), the page by the clock
// (`?mode=live`) at the window's own size, one pixel a point, no touch: the Title of a first launch offers RIDE
// and no MAIN MENU (exact rules I1); RIDE by a click of the mouse; Level 1 is ridden; the rider falls BY THE
// CHECK'S HAND (`reviveLeft` and `hp` set to nought, as tests/app/way-back-check.mjs and
// tests/app/main-rider-check.mjs end a ride: the one thing here no player does, said plainly); MAIN MENU on Defeat
// by a click. Main stands with STABLE and CODEX locked: no boss was felled and no mutation came.
//
// WHAT IS HELD, in each window of config/showcase.json that is the reference window of the family the page lays
// for it with no touch (src/data/ui/rules.json `shapes`: the computer's; a window of another shape's size opened
// with no touch is laid as a computer's too and is set aside unless it is named by `window=`):
//  1. a guard: the save is new (RIDE and no MAIN MENU on the Title), Main stands with both doors, and neither
//     lock line is shown while the mouse rests off every control;
//  2. a control, the rig reads true: a CLICK on the locked STABLE shows its lock line (green on main);
//  3. OWED: the mouse brought to rest on the locked CODEX, never pressed, shows the Codex's lock line;
//  4. OWED: the mouse taken off and brought to rest on the locked STABLE, not pressed, shows the Stable's;
//  5. no fault of the page.
// The lock lines are read from src/data/text.json by their keys; a line counts as shown where the page's own
// `shownTexts()` holds it. Nothing asks HOW it is cured (a hover road in the page, a pick of the view), nor how
// long the mouse must rest: the wait below is this check's own patience and no number of the game.
// NOT HELD: that the tip goes when the mouse leaves; a window of touch with a mouse attached; the notice plate of
// the upright phone (LR500); the tip's place and look.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config, readJson } from '../../tools/lib.mjs';

const NAME = 'main-lock-tip-hover-check';
const want = process.argv.find((a) => a.startsWith('window='))?.slice('window='.length) ?? null;
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (want === null || name === want));
const strings = readJson('src/data/text.json').strings;
const shapes = readJson('src/data/ui/rules.json').shapes;
const site = await serveDist();
const { browser } = await launch();

let bad = 0;
let held = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const RIDE = 'menu.title.ride';
const MAIN_MENU = 'menu.title.main_menu';
const DEFEAT = 'defeat';
const LEAVE = 'run.result.main_menu';
/** The doors that are earned, as src/ui/binders/main_menu.ts names them (`doorKey`, `lockKey`). */
const STABLE = 'menu.main.stable';
const CODEX = 'menu.main.codex';
const lockLine = (door) => strings[`${door}_lock`];
/** The check's own patience, no number of the game: the waits for a screen, the rest of the mouse on a door, the steps of a move, the grid a free spot is sought on. */
const TITLE_MS = 30000;
const RIDE_MS = 120000;
const SCREEN_MS = 60000;
const REST_MS = 4000;
const STEPS = 12;
const GRID = 40;

for (const [name, size] of windows) {
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, hasTouch: false });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
  const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
  /** The middle of a control's box, in the page's own pixels (tests/app/press-throw-check.mjs `middle`). */
  const middle = (id) => run((id) => {
    const c = document.getElementById('stage');
    const r = c.getBoundingClientRect();
    const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
    return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
  }, id);
  /** A spot of the canvas that lies in no control's box, the one farthest from every box on the grid. */
  const free = () => run((grid) => {
    const c = document.getElementById('stage');
    const r = c.getBoundingClientRect();
    const boxes = window.game.controls().filter((b) => !b.unseen);
    let best = null;
    for (let i = 1; i < grid; i++) for (let j = 1; j < grid; j++) {
      const x = (i / grid) * c.width;
      const y = (j / grid) * c.height;
      const away = Math.min(...boxes.map((b) => Math.max(b.x - x, x - (b.x + b.width), b.y - y, y - (b.y + b.height))));
      if (best === null || away > best.away) best = { x, y, away };
    }
    return best === null || best.away <= 0 ? null : { x: r.left + (best.x / c.width) * r.width, y: r.top + (best.y / c.height) * r.height };
  }, GRID);
  const click = async (id) => {
    const spot = await middle(id);
    if (spot === null || spot.fault) return false;
    await page.mouse.click(spot.x, spot.y);
    return true;
  };
  /** The mouse moved, in steps, and left where it comes: no button goes down. */
  const rest = async (spot) => {
    if (spot === null || spot.fault) return false;
    await page.mouse.move(spot.x, spot.y, { steps: STEPS });
    return true;
  };
  const shows = (line) => run((line) => window.game.shownTexts().includes(line), line);
  const waitsFor = (line) => until((line) => window.game.shownTexts().includes(line), REST_MS, line);
  const stands = () => run(() => { const g = window.game; return { screen: g.screen().id, moment: g.screen().moment }; });

  await page.goto(`${site.url}?mode=live`);
  const laid = await run(async () => { await window.showcase.ready; const g = window.game; return { family: g.layout().family, touch: g.core.window().touch }; });
  const own = !laid.fault && shapes[laid.family]?.pt[0] === size.width && shapes[laid.family]?.pt[1] === size.height;
  if (laid.fault || laid.touch !== false || (want === null && !own)) {
    console.log(`${NAME}: SET ASIDE  ${name}: ${laid.fault ? `the page lays this window NOT (${laid.fault})` : laid.touch !== false ? `the page lays this window with touch (${laid.family})` : `opened with no touch it is laid as ${laid.family}, whose reference window it is not`}: NOT HELD here`);
    await context.close();
    continue;
  }
  held += 1;
  const tag = `${name} (laid as ${laid.family}, no touch${own ? '' : ', not that family\'s reference window'})`;

  // The road of a new save: the Title's RIDE, Level 1, the fall, Defeat's MAIN MENU.
  const titled = await until((id) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE);
  const title = await run(() => window.game.controls().filter((c) => c.enabled).map((c) => c.id));
  const fresh = titled && Array.isArray(title) && title.includes(RIDE) && !title.includes(MAIN_MENU);
  const rideClicked = await click(RIDE);
  const riding = await until(() => { const s = window.game.state(); return s !== null && s.clock.tick > 0 && !window.game.world().entering && s.run.pause === null; }, RIDE_MS);
  const rode = await run(() => { const s = window.game.state(); const told = { tick: s.clock.tick, runs: window.game.core.store.runsStarted() }; s.rider.reviveLeft = 0; s.rider.hp = 0; return told; });
  const fell = await until(([id, leave]) => { const g = window.game; return g.screen().id === id && g.laid() !== null && g.laid().startsWith(`${id}/`) && g.controls().some((c) => c.id === leave && c.enabled); }, SCREEN_MS, [DEFEAT, LEAVE]);
  const leaveClicked = fell && await click(LEAVE);
  const onMain = await until((doors) => { const g = window.game; return g.state() === null && doors.every((id) => g.controls().some((c) => c.id === id && c.enabled && !c.unseen)); }, SCREEN_MS, [STABLE, CODEX]);
  const main = await stands();

  // 1. The guard: the mouse off every control, and no lock line shown.
  const off = await free();
  const offMain = await rest(off);
  await page.waitForTimeout(REST_MS);
  const at1 = { stable: await shows(lockLine(STABLE)), codex: await shows(lockLine(CODEX)), ...(await stands()) };
  say(fresh && rideClicked && riding && fell && leaveClicked && onMain && offMain && at1.stable === false && at1.codex === false,
    `${tag}: 1. a new save by the player's road, Main with both doors, the mouse at rest off every control, no lock line shown: ${JSON.stringify({ titleOffers: title, fresh, rideClicked, riding, rode, fellByTheChecksHand: fell, leaveClicked, onMain, main, mouseOffControls: offMain, shown: { stable: at1.stable, codex: at1.codex }, moment: at1.moment })}`);

  // 2. The control: a click opens the Stable's tip. A second click on the same door puts it away (main_menu.ts `press`).
  const clicked = await click(STABLE);
  const opened = clicked && await waitsFor(lockLine(STABLE));
  const at2 = await stands();
  say(clicked && opened === true && at2.screen === main.screen,
    `${tag}: 2. the rig reads true: a CLICK on the locked STABLE shows ${JSON.stringify(lockLine(STABLE))}: ${JSON.stringify({ clicked, shown: opened, screen: at2.screen, moment: at2.moment })}`);
  const again = await click(STABLE);
  const away = await rest(await free());
  await page.waitForTimeout(REST_MS);
  const put = { stable: await shows(lockLine(STABLE)), codex: await shows(lockLine(CODEX)), ...(await stands()) };

  // 3. OWED: the mouse at rest on the locked CODEX, which was never pressed.
  const onCodex = await rest(await middle(CODEX));
  const codexShown = onCodex && await waitsFor(lockLine(CODEX));
  const at3 = await stands();
  say(again && away && put.codex === false && onCodex && codexShown === true,
    `${tag}: 3. OWED (LR243 (3), "With a mouse it also shows on hover"): the mouse at rest on the locked CODEX, never pressed, shows ${JSON.stringify(lockLine(CODEX))}: ${JSON.stringify({ shownBefore: put.codex, mouseOnCodex: onCodex, shown: codexShown, restedMs: REST_MS, screen: at3.screen, moment: at3.moment })}`);

  // 4. OWED: off, and at rest on the locked STABLE, not pressed since its tip was put away.
  const offAgain = await rest(await free());
  await page.waitForTimeout(REST_MS);
  const before4 = await shows(lockLine(STABLE));
  const onStable = await rest(await middle(STABLE));
  const stableShown = onStable && await waitsFor(lockLine(STABLE));
  const at4 = await stands();
  say(offAgain && before4 === false && onStable && stableShown === true,
    `${tag}: 4. OWED (the same): the mouse taken off and brought to rest on the locked STABLE, not pressed, shows ${JSON.stringify(lockLine(STABLE))}: ${JSON.stringify({ shownAfterTheSecondClickAndOff: put.stable, shownBefore: before4, mouseOnStable: onStable, shown: stableShown, restedMs: REST_MS, screen: at4.screen, moment: at4.moment })}`);

  say(faults.length === 0, `${tag}: 5. page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
  await context.close();
}
await browser.close();
await site.close();
if (held === 0) { bad += 1; console.log(`${NAME}: FAIL  no window of the mouse alone was held${want === null ? '' : ` (window=${want})`}`); }
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
