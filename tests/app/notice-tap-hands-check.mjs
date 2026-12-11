// node tests/app/notice-tap-hands-check.mjs [--window=<name>|all] [--hand=<finger|mouse>|both] [--text=<100|125|150>]
// ANY TAP PUTS THE LOCK NOTICE OF THE MAIN MENU AWAY (row O2990), BY BOTH HANDS AND AT THE THREE TEXT SIZES.
// THE ROW'S CHECK IS NOT THIS FILE: it is floor reader 8's tests/app/notice-tap-check.mjs (ba34b392 on
// agent/floor_reader_8-o2990), written first. This file is a SECOND measure of the same fault, written by floor
// reader 9 who did not know of the first (a row taken from a list two hours old), and it bore the first's name
// until this commit; it is renamed so that the two can lie in one tree. What it rides that the first does not:
// each window by BOTH hands (the first takes the finger where the window's device is touched and the mouse where
// it is not), the three Text sizes, a next tap on Settings and on the other locked door. What the first rides
// and this does not: each of the two doors tapped first, what is PAINTED (`game.drawn`), a tap far from
// everything, Escape, and the page of a visitor (mode=live) in the window as its device opens it. Where the two
// differ on a cure, the first is the row's.
// On the BUILT PAGE, with the browser's own pointer
// events on the stage, the Main menu is opened as the road shows it with its two doors locked
// (`main_menu/early_locked`), the locked Stable is tapped so its reason shows, and then ONE more tap is made.
// THE CLAUSE (game-plan/rulings/LR500.md, (3) Main menu): "A locked door's reason keeps no room of its own: in the
// `tooltip` part above its door, else below; where both sides would cover a control, as on the upright phone, it
// stands as a notice plate with no pointer (built with the kit's `plate.notice`) in the nearest free field above
// the stack of controls, the tapped door keeps its focus ring, and any tap puts the notice away and does what that
// tap would do". And game-plan/SCREENS-menus.md l.587: "a lock `tooltip` (a locked row of the Main menu, which has
// no detail area) closes on the next tap or by Back, Escape or B".
// THE CASES, each in a page of its own, loaded anew:
//   (0) the tap on the locked Stable shows its reason (the page stands at a moment `locked_row_tooltip...` and a
//       `plate.notice` or a `tooltip` is among the items composed): without it nothing below is judged;
//   (1) then a tap on BARE GROUND, a point on no control and off the notice: the notice is away, Main stands;
//   (2) then a tap ON THE NOTICE: the notice is away, Main stands (the notice lies over no control in any window);
//   (3) then a tap on Settings: the notice is away AND the tap is done, the Settings stand;
//   (4) then a tap on the same locked door: the notice is away, Main stands;
//   (5) then a tap on the other locked door (the Codex): that door's reason shows in the place of the first.
// HOW IT WAS FOUND: floor reader 3 READ that the clause is the page's half (src/app/game.ts reads the control under
// the point) and that no test of tests/app builds the page; the keeper placed it as row O2990, "a measure on the
// built page first, by a seat that builds it". This file is that measure.
// RED ON MAIN caf5e0f3 (MEASURED by this check under its first name Dec 11, 2026, 2:09 to 2:12 AM MT, software drawing, Text 100, exit
// 1): in each of the four windows, by the finger and by the mouse alike, (0) (3) (4) (5) hold and (1) and (2) do
// not: after the tap on bare ground, and after the tap on the notice, the page still stands at
// `main_menu/locked_row_tooltip` with the notice drawn. The same at Text 125 and at Text 150 (`--text=<size>`,
// MEASURED 2:12 to 2:16 AM MT the same night, exit 1 each): 3 of 5 cases in each window by each hand, (1) and (2)
// the two that do not hold. NOT RUN: this check over a cure (none is written); this check since its renaming (the
// file's name, these lines and the printed word `notice-tap-hands` alone changed). READ on main, not a cure:
// `onPointerUp` of src/app/game.ts acts only where `controlAt` gives a control, so
// a tap on no control reaches no one; `press` of src/ui/binders/main_menu.ts puts the tip away on a press of a
// control alone. The cure is its owner's to choose.
// WHAT THIS CHECK DOES NOT DO: it does not judge where the notice stands, nor the focus ring of the tapped door
// (the same clause), nor Back, Escape or B (l.587), nor a move of the focus; it taps the Stable first and no other
// door first; it reads no notice of another screen.
// It reads the game through window.game (src/contracts/game.ts) and the driven page's door `__composed`, nothing inner.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';

const arg = (name, none) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? none;
const WINDOW = arg('window', 'all');
const HAND = arg('hand', 'both');
// The Text size the page is set to before the Main menu is opened (the page's own when not asked).
const TEXT = arg('text', null);
// The page's picture is the browser's own at one device pixel a pixel, as the other checks of the built page take it.
const VIEW = { width: 1280, height: 720 };
// The look opened, the door tapped first, the other locked door, and a control that is no door.
const LOOK = ['main_menu', 'early_locked'];
const DOOR = 'menu.main.stable';
const OTHER_DOOR = 'menu.main.codex';
const ELSE = 'settings';
// The moments of Main where a lock reason is open begin so (src/ui/binders/main_menu.ts).
const TIP_MOMENT = 'locked_row_tooltip';
// The kit's parts a lock reason is drawn with: the plate of the upright phone, the tooltip of the other windows.
const TIP_PARTS = ['plate.notice', 'tooltip'];
// How long the page is given after a tap before it is read, in milliseconds.
const SETTLE_MS = 250;

const judged = Object.entries(config().windows).filter(([, w]) => typeof w === 'object').map(([name]) => name);
const windows = WINDOW === 'all' ? judged : [WINDOW];
const hands = HAND === 'both' ? ['finger', 'mouse'] : [HAND];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`notice-tap-hands: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

/** In the page: draw, then where the page stands, its controls, the lock reason drawn (in pixels of the stage), and how the stage lies in the browser's window. */
const read = (parts) => (async () => {
  await window.game.draw();
  await window.game.draw();
  const stage = document.getElementById('stage');
  const box = stage.getBoundingClientRect();
  const shows = window.game.screen();
  const tips = (globalThis.__composed?.items ?? []).filter((it) => it.piece && parts.includes(it.piece.part)).map((it) => ({ part: it.piece.part, x: it.rect.x, y: it.rect.y, width: it.rect.width, height: it.rect.height }));
  return { id: shows.id, moment: shows.moment, controls: window.game.controls(), tips, width: stage.width, height: stage.height, left: box.left, top: box.top, scale: box.width / stage.width };
})();

const within = (x, y, r, room) => x >= r.x - room && x < r.x + r.width + room && y >= r.y - room && y < r.y + r.height + room;
const middle = (r) => (r === undefined ? null : [r.x + r.width / 2, r.y + r.height / 2]);
/** A point of the stage on no control and off the notice, with room to each: down the middle, then near each side. */
const bare = (state) => {
  const room = Math.min(state.width, state.height) * 0.04;
  for (const x of [state.width / 2, state.width * 0.1, state.width * 0.9]) {
    for (let y = state.height * 0.08; y < state.height * 0.95; y += state.height * 0.04) {
      if (state.controls.some((c) => within(x, y, c, room)) || state.tips.some((t) => within(x, y, t, room))) continue;
      return [x, y];
    }
  }
  return null;
};
const shown = (state) => state.id === LOOK[0] && state.moment.startsWith(TIP_MOMENT) && state.tips.length > 0;
const away = (state) => !state.moment.startsWith(TIP_MOMENT) && state.tips.length === 0;
const told = (state) => `${state.id}/${state.moment}, ${state.tips.length === 0 ? 'no notice drawn' : `the notice drawn (${state.tips[0].part})`}`;

/** The second taps: where each lands, and what must stand after it. */
const CASES = [
  { key: '(1)', name: 'a tap on bare ground', where: bare, holds: (after) => away(after) && after.id === LOOK[0], owed: 'the notice away, Main standing' },
  { key: '(2)', name: 'a tap on the notice', where: (s) => middle(s.tips[0]), holds: (after) => away(after) && after.id === LOOK[0], owed: 'the notice away, Main standing' },
  { key: '(3)', name: `a tap on ${ELSE}`, where: (s) => middle(s.controls.find((c) => c.id === ELSE)), holds: (after) => away(after) && after.id !== LOOK[0], owed: 'the notice away and the tap done, another screen standing' },
  { key: '(4)', name: 'a tap on the same locked door', where: (s) => middle(s.controls.find((c) => c.id === DOOR)), holds: (after) => away(after) && after.id === LOOK[0], owed: 'the notice away, Main standing' },
  { key: '(5)', name: 'a tap on the other locked door', where: (s) => middle(s.controls.find((c) => c.id === OTHER_DOOR)), holds: (after, first) => shown(after) && after.moment !== first.moment, owed: 'the reason of that door in the place of the first' },
];

try {
  for (const name of windows) {
    for (const hand of hands) {
      const errors = [];
      const lead = `${name}${TEXT === null ? '' : ` at Text ${TEXT}`}, by the ${hand}`;
      /** A page of the built game in this window, loaded anew, Main open with its doors locked. */
      const fresh = async () => {
        const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, hasTouch: hand === 'finger' });
        const page = await context.newPage();
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
        await page.evaluate(async () => { await window.showcase.ready; });
        if (TEXT !== null) await page.evaluate((pct) => { window.game.setTextSize(pct); }, Number(TEXT));
        await page.evaluate((look) => { window.game.openLive(look[0], look[1]); }, LOOK);
        return { context, page };
      };
      /** One tap of the hand at a point of the stage, by the browser's own events; the page is read after it. */
      const tap = async (page, state, [x, y]) => {
        const px = state.left + x * state.scale, py = state.top + y * state.scale;
        if (hand === 'finger') await page.touchscreen.tap(px, py); else await page.mouse.click(px, py);
        await page.waitForTimeout(SETTLE_MS);
        return page.evaluate(read, TIP_PARTS);
      };
      let opened = 0;
      const failed = [];
      for (const one of CASES) {
        const at = await fresh();
        try {
          const start = await at.page.evaluate(read, TIP_PARTS);
          const door = middle(start.controls.find((c) => c.id === DOOR));
          if (start.id !== LOOK[0] || start.moment !== LOOK[1] || door === null || start.tips.length > 0) { failed.push(`${one.key} not judged: ${LOOK.join('/')} opened as the road shows it stands at ${told(start)}${door === null ? `, with no control ${DOOR}` : ''}`); continue; }
          const first = await tap(at.page, start, door);
          if (!shown(first)) { failed.push(`(0) the tap on the locked ${DOOR} shows no reason: the page stands at ${told(first)}`); continue; }
          opened += 1;
          const point = one.where(first);
          if (point === null) { failed.push(`${one.key} not judged: no place for ${one.name} on the stage`); continue; }
          const after = await tap(at.page, first, point);
          if (!one.holds(after, first)) failed.push(`${one.key} after ${one.name}, at ${point.map(Math.round).join(',')} of the stage ${first.width} by ${first.height}: the page stands at ${told(after)}; owed: ${one.owed}`);
        } catch (e) {
          failed.push(`${one.key} not judged: ${String(e.message ?? e).slice(0, 160)}`);
        } finally {
          await at.context.close();
        }
      }
      say(opened === CASES.length, `${lead}: (0) the tap on the locked ${DOOR} of ${LOOK.join('/')} shows its reason: ${opened} of ${CASES.length} pages`);
      say(failed.length === 0, `${lead}: (1) to (5) the next tap puts the notice away and does what that tap would do: ${CASES.length - failed.length} of ${CASES.length} cases${failed.length === 0 ? '' : `; ${failed.length} do not hold`}`);
      for (const line of failed) console.log(`notice-tap-hands:        ${lead}: ${line}`);
      say(errors.length === 0, `${lead}: the page threw nothing${errors.length === 0 ? '' : `: ${errors.slice(0, 3).join(' | ')}`}`);
    }
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`notice-tap-hands: drawn by ${drawing}`);
console.log(bad === 0 ? 'notice-tap-hands: PASS' : 'notice-tap-hands: FAIL');
process.exit(bad === 0 ? 0 : 1);
