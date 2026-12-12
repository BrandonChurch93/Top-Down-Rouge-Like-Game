// node tests/app/notice-tap-check.mjs [--window=<name>] [--stills=<folder>]
// ROW O2990 (the keeper's rev 281): ANY TAP PUTS MAIN'S LOCK NOTICE AWAY, ALSO A TAP UNDER NO CONTROL.
//
// THE PLAN (READ on main caf5e0f3):
//   - game-plan/rulings/LR500.md, its point (3), of a locked door's reason on Main: "it stands as a notice plate
//     with no pointer ... the tapped door keeps its focus ring, and any tap puts the notice away and does what
//     that tap would do (P2C-81 (b); P2C-111 (a) as amended by P2C-147 (g))".
//   - game-plan/SCREENS-menus.md l.587, of the lock tip: "closes on the next tap or by Back, Escape or B".
// THE CODE (READ): src/ui/binders/main_menu.ts `press` shuts the tip at a press of a CONTROL; src/app/game.ts
// `onPointerDown` acts only where `controlAt` finds a control under the point, so a tap under none tells Main
// nothing. MEASURED on main caf5e0f3 (floor reader 8, Dec 11, 2026, 12:12 AM MT, this ride's road with more
// points): in the four windows, for both doors, 48 taps under no control (beside the notice, on it, at the
// page's edges) left the notice standing; 16 on LEVEL SELECT or on the door put it away.
//
// THE ROAD: the built page of a visitor (mode=live, a fresh save: both doors locked) in each judged window as
// its device opens it (tests/app/true-window.mjs), Main opened live on its composed moment of no tip
// (`game.openLive`), and from there every press by a REAL POINTER on the canvas: a finger's tap where the
// window's device is touched, the mouse's click where it is not (the pick of tests/app/pointer-ride-check.mjs).
// For each locked door the notice is opened by a tap on the door, and its place is read as the box of the px
// that changed between the page's still before that tap and after it. Then, each from a notice opened anew:
// The proof holds when, in every window and for each door:
//   1. CONTROL: the page lays the window's own family, Main stands with the door on it and no notice painted,
//      and the door's tap opens the door's own notice (the page's moment, and the notice's part painted);
//   2. CONTROL: a tap on LEVEL SELECT puts the notice away and does what that tap does (Main is left);
//   3. CONTROL: a tap on the door itself puts the notice away, and Main stands;
//   4. OWED: a tap BESIDE the notice, under no control, puts it away, and Main stands (a bare tap does nothing else);
//   5. OWED: a tap ON the notice puts it away, and Main stands;
//   6. OWED: a tap FAR from everything (the stage's point farthest from every control, every list and the
//      notice) puts it away, and Main stands;
//   7. CONTROL: Escape puts the notice away, and Main stands (l.587: "by Back, Escape or B");
//   8. the page threw nothing.
// "Put away" and "open" are read twice, and both must agree: by the moment the page names, and by what is
// PAINTED (`game.drawn` of the notice's parts of the kit: one piece with the notice open, none at rest), so
// that a cure which turns the moment and leaves the plate painted is red here. Roads 6 and 7 and the painted
// reading are the tools builder's (his probe of Dec 11, 2026, 12:23 AM MT, MEASURED in the four windows).
// RED TODAY on lines 4, 5 and 6 (24 FAIL lines of the four windows). THE CURE is the app builder's (the page's
// listeners, src/app/game.ts); this file changes no file of src.
// PICK (LR500 (3) says "any tap"; whether a mouse's click on the computer is one is not said): the computer's
// click is held as the finger's tap is (the app builder's yes, Dec 11, 2026, 12:28 AM MT: "the plan says 'the
// next tap', and LR500 (3) names no device"). To undo: lines 4, 5 and 6 only where the window's device is touched.
// No number of the game is typed here. Last line: `notice-tap: PASS` or `notice-tap: FAIL (n)`; exit code 0 only on PASS.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own numbers (none of the game): the far limit of a wait in ms; the pictures waited after a press;
// how far two px of two stills differ, summed over red, green and blue, to count as changed; the px kept
// between a bare point and any control; the least step, in px, from the notice's box to a point beside it.
const PATIENCE_MS = 120000;
const PICTURES = 12;
const CHANGED = 24;
const AIR = 4;
const LEAST_STEP = 8;
/** How many points a side the stage is cut into where the point farthest from everything is sought. */
const FAR_GRID = 48;
/** The screen and the moments' beginning the page names Main's open notice by (src/ui/binders/main_menu.ts, `MainMoment`). */
const MAIN = 'main_menu';
const NOTICE = 'locked_row_tooltip';
const SELECT = 'level_select';
/**
 * The kit's parts a notice of Main is painted with (READ in the carried layouts src/ui/layouts/main_menu: the
 * moments of a tip alone hold them, `plate.notice` in the upright phone's files and `tooltip` in the others).
 */
const NOTICE_PARTS = ['plate.notice', 'tooltip'];
/** The doors that stand locked on a fresh save (SCREENS-menus.md l.576: "Codex remains a visible lock before the first boss kill; Stable before the first mutation"). */
const DOORS = ['stable', 'codex'];

const arg = (n) => (process.argv.find((a) => a.startsWith(`--${n}=`)) ?? '').slice(n.length + 3) || null;
const ONLY = arg('window');
const STILLS = arg('stills');
if (STILLS !== null) mkdirSync(STILLS, { recursive: true });
ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`notice-tap: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`notice-tap: NOTE  ${text}`);

/** The box of the px that differ between two stills, in the page's own px (a blank page's canvas reads them); null where none differs. */
async function differ(a, b, ratio) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const box = await page.evaluate(async ([ua, ub, changed]) => {
    const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
    const [ia, ib] = [await load(ua), await load(ub)];
    const read = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
    const [da, db] = [read(ia), read(ib)];
    let [x0, y0, x1, y1] = [ia.width, ia.height, -1, -1];
    for (let y = 0; y < ia.height; y++) for (let x = 0; x < ia.width; x++) {
      const k = (y * ia.width + x) * 4;
      if (Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2]) <= changed) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return x1 < 0 ? null : { x0, y0, x1, y1 };
  }, [a, b].map((s) => `data:image/png;base64,${s.toString('base64')}`).concat(CHANGED));
  await context.close();
  return box === null ? null : { x: box.x0 / ratio, y: box.y0 / ratio, width: (box.x1 - box.x0 + 1) / ratio, height: (box.y1 - box.y0 + 1) / ratio };
}

const mid = (b) => [b.x + b.width / 2, b.y + b.height / 2];
const inside = (b, x, y, air = 0) => x >= b.x - air && x < b.x + b.width + air && y >= b.y - air && y < b.y + b.height + air;

for (const name of Object.keys(config().windows).filter((w) => typeof config().windows[w] === 'object' && (ONLY === null || ONLY === w))) {
  const device = trueWindow(name);
  const touch = device.context.hasTouch === true;
  const by = touch ? 'a finger\'s tap' : 'the mouse\'s click';
  const context = await browser.newContext({ ...device.context });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=live&window=${name}`);
  const run = (fn, a) => page.evaluate(fn, a).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
  const up = await run(async (patience) => {
    const until = Date.now() + patience;
    while (!(window.game && window.game.controls) && Date.now() < until) await new Promise((d) => setTimeout(d, 20));
    if (!window.game) return { fault: 'no window.game' };
    try { await window.showcase?.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
    return { family: window.game.layout().family };
  }, PATIENCE_MS);
  if (up.fault) { say(false, `${name}: the page did not come up: ${up.fault}`); await context.close(); continue; }
  /** The page's screen after pictures enough for a press to be laid. */
  const now = () => run(async ([pictures, parts]) => {
    for (let i = 0; i < pictures; i++) await new Promise((d) => requestAnimationFrame(d));
    const s = window.game.screen();
    return { id: s.id, moment: s.moment, painted: parts.reduce((n, part) => n + window.game.drawn(part).length, 0) };
  }, [PICTURES, NOTICE_PARTS]);
  /** Main opened live on its composed moment of no tip: the one the page itself names when a tip is shut, read once by a door's two taps. */
  let rest = null;
  const open = () => run(([main, notice, at]) => {
    const all = window.game.moments().map((m) => m.split('/')).filter(([s, mo]) => s === main && !mo.startsWith(notice)).map(([, mo]) => mo);
    const moment = at !== null && all.includes(at) ? at : all[0];
    if (moment === undefined) return { fault: `no moment of ${main} without a tip for this window` };
    window.game.openLive(main, moment);
    return { moment };
  }, [MAIN, NOTICE, rest]);
  /** The controls as the page lays them, and the stage, in the page's own px. */
  const laid = () => run(() => {
    const c = document.getElementById('stage');
    const r = c.getBoundingClientRect();
    const [kx, ky] = [r.width / c.width, r.height / c.height];
    const box = (b) => ({ x: r.left + b.x * kx, y: r.top + b.y * ky, width: b.width * kx, height: b.height * ky });
    return { stage: { x: r.left, y: r.top, width: r.width, height: r.height }, list: window.game.controls().map((b) => ({ id: b.id, enabled: b.enabled, ...box(b) })), lists: window.game.lists().map(box) };
  });
  const press = async (x, y) => { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); return now(); };
  // Open: the moment is a notice's AND a piece of it is painted. At rest: neither.
  const noticeOpen = (s) => !s.fault && s.id === MAIN && String(s.moment).startsWith(NOTICE) && s.painted > 0;
  const mainAtRest = (s) => !s.fault && s.id === MAIN && !String(s.moment).startsWith(NOTICE) && s.painted === 0;

  const isDoor = (b) => b.enabled && b.id.startsWith('menu.main.') && DOORS.some((d) => b.id.endsWith(`.${d}`));
  // The moment of Main at rest, as the page itself names it when a door's second tap shuts its tip: read once,
  // each tap on the door where the page lays it at that tap (a moment under a banner lays it elsewhere).
  await open(); await now();
  for (const _tap of ['opens the tip', 'shuts it']) {
    const at = (await laid()).list?.find(isDoor);
    if (at === undefined) break;
    const said = await press(...mid(at));
    if (mainAtRest(said)) rest = said.moment;
  }
  const first = await open();
  const stood = await now();
  const lay = await laid();
  const doors = lay.fault ? [] : lay.list.filter(isDoor);
  say(!first.fault && !stood.fault && rest !== null && first.moment === rest && up.family === device.family && mainAtRest(stood) && doors.length === DOORS.length,
    `${name}: Main stands at rest in the window's own family with its locked doors and no notice painted (${by}): ${JSON.stringify({ family: up.family, of: device.family, first, stood, doors: doors.map((d) => d.id) })}`);
  for (const door of doors) {
    /** The notice opened anew by the door's own tap, from Main at rest. */
    const anew = async (stills) => {
      await open(); await now();
      const before = stills ? await page.screenshot() : null;
      const after = await press(...mid(door));
      return { after, before, shot: stills ? await page.screenshot() : null };
    };
    const one = await anew(true);
    const box = noticeOpen(one.after) ? await differ(one.before, one.shot, device.context.deviceScaleFactor) : null;
    const whole = box !== null && box.width * box.height < lay.stage.width * lay.stage.height;
    say(noticeOpen(one.after) && whole, `${name}: ${door.id}: the door's tap opens its notice, drawn in a box of the page: ${JSON.stringify({ after: one.after, box })}`);
    if (!noticeOpen(one.after) || !whole) continue;
    if (STILLS !== null) writeFileSync(join(STILLS, `${name}--${door.id}--notice.png`), one.shot);
    const here = await laid();
    const under = (x, y) => here.list.filter((b) => inside(b, x, y)).map((b) => b.id);
    /** One tap, from a notice opened anew: what the page says after it. */
    const tap = async (label, x, y, renew) => {
      if (renew && !noticeOpen((await anew(false)).after)) return { fault: 'the notice did not open anew' };
      const after = await press(x, y);
      if (STILLS !== null) await page.screenshot({ path: join(STILLS, `${name}--${door.id}--${label}.png`) });
      return after;
    };
    // 4. BESIDE: the first point beside the notice's box (left, right, above, below, by half its height) on the stage, off the box and clear of every control.
    const step = Math.max(LEAST_STEP, box.height / 2);
    const [cx, cy] = mid(box);
    const beside = [[box.x - step, cy, 'left of it'], [box.x + box.width + step, cy, 'right of it'], [cx, box.y - step, 'above it'], [cx, box.y + box.height + step, 'below it']]
      .find(([x, y]) => inside(here.stage, x, y) && !inside(box, x, y) && !here.list.some((b) => inside(b, x, y, AIR)));
    if (beside === undefined) say(false, `${name}: ${door.id}: no point beside the notice lies under no control: the line holds nothing (box ${JSON.stringify(box)})`);
    else {
      const after = await tap('beside', beside[0], beside[1], false);
      say(mainAtRest(after), `${name}: ${door.id}: OWED (row O2990): ${by} beside the notice (${beside[2]}, under no control) puts it away and Main stands: ${JSON.stringify(after)}`);
    }
    // 5. ON the notice: its middle, which no control reaches under.
    if (under(cx, cy).length > 0) note(`${name}: ${door.id}: the notice's middle lies over [${under(cx, cy).join(', ')}]: the tap on it is not made`);
    else {
      const after = await tap('on', cx, cy, true);
      say(mainAtRest(after), `${name}: ${door.id}: OWED (row O2990): ${by} on the notice puts it away and Main stands: ${JSON.stringify(after)}`);
    }
    // 6. FAR from everything: the stage's point farthest from every control, every list and the notice's box.
    const gap = (b, x, y) => Math.hypot(Math.max(b.x - x, 0, x - (b.x + b.width)), Math.max(b.y - y, 0, y - (b.y + b.height)));
    let far = null;
    for (let i = 1; i < FAR_GRID; i++) for (let j = 1; j < FAR_GRID; j++) {
      const [x, y] = [here.stage.x + here.stage.width * i / FAR_GRID, here.stage.y + here.stage.height * j / FAR_GRID];
      const off = Math.min(...[...here.list, ...here.lists, box].map((b) => gap(b, x, y)));
      if (far === null || off > far.off) far = { x, y, off };
    }
    if (far === null || far.off <= AIR) say(false, `${name}: ${door.id}: no point of the stage lies clear of every control: the line holds nothing`);
    else {
      const after = await tap('far', far.x, far.y, true);
      say(mainAtRest(after), `${name}: ${door.id}: OWED (row O2990): ${by} far from everything (${Math.round(far.off)} px off the nearest control, list or the notice) puts it away and Main stands: ${JSON.stringify(after)}`);
    }
    // 7. Escape (l.587).
    if (!noticeOpen((await anew(false)).after)) say(false, `${name}: ${door.id}: the notice did not open anew for Escape`);
    else {
      await page.keyboard.press('Escape');
      const after = await now();
      say(mainAtRest(after), `${name}: ${door.id}: CONTROL: Escape puts the notice away and Main stands: ${JSON.stringify(after)}`);
    }
    // 2. LEVEL SELECT: the notice goes and the tap is taken.
    const select = here.list.find((b) => b.id === SELECT && b.enabled);
    if (select === undefined) say(false, `${name}: ${door.id}: no ${SELECT} that takes a press on Main: the control holds nothing`);
    else {
      const after = await tap('select', ...mid(select), true);
      say(!after.fault && after.id !== MAIN, `${name}: ${door.id}: CONTROL: ${by} on LEVEL SELECT puts the notice away and does what that tap does (Main is left): ${JSON.stringify(after)}`);
    }
    // 3. The door itself.
    const after = await tap('door', ...mid(here.list.find((b) => b.id === door.id) ?? door), true);
    say(mainAtRest(after), `${name}: ${door.id}: CONTROL: ${by} on the door itself puts the notice away and Main stands: ${JSON.stringify(after)}`);
  }
  say(faults.length === 0, `${name}: the page threw nothing: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
  await context.close();
}
await browser.close();
console.log(`notice-tap: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
