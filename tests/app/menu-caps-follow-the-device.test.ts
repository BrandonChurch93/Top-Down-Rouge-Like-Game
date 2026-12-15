// THE CAPS OF THE MENUS OUTSIDE A RIDE ARE THE CAPS OF THE DEVICE LAST USED
// (the lead's order fr2ay of Dec 11, 2026, 10:27 AM MT, beside floor reader 7's fault 47: he keeps the
// Settings, the Pause, the hand and the chest; this file holds the other screens outside a ride that bear caps).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254: "On-screen prompts always display the active device family's
// short label"; its table l.256 to l.266 (Confirm, Back, Previous tab, Next tab, Turn plinth left and right, each
// with its key and its button in the three families). game-plan/LEAD-RULINGS.md LR402: "Key caps and controller
// caps show on menus whenever a keyboard or a controller is the device last used, on every shape; with touch
// last used, none."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He holds a controller and no keyboard. On the computer the World
// map says Enter and Esc; the Loadout and the Stable say Esc, [ and ]; the Store says Q, E and Esc as it opens
// (and [ and ] on its other tabs); the Outfitter says Q, E, Esc, [ and ]. He holds none of these keys. On the
// iPad, with a keyboard or with a controller, the same five screens draw no cap at all.
//
// WHY, by reading. The caps are words of the carried files (src/ui/layouts/<screen>/). The moments the app opens
// bear the keyboard's caps on the computer and none on the touch shapes. Each of the five screens has a carried
// moment with a controller's caps (`focus_land`, `focus_ride_out`, `focus_tile_row`, `focus_tab_stock_buy`,
// `focus_tab_grid`), in the Xbox's words alone, and no program file of src names it (rg). THE CURE
// LIES IN FILES THAT ARE NOT FLOOR READER 2's: this file is the failing test alone.
//
// WHAT IS HELD, under Node, on the wide window and the iPad of config/showcase.json, on each screen as the road
// from a returning player's Title reaches it:
//   1. a keyboard alone, the device last used: caps are drawn, and each is a key of the plan's table
//      (holds today on the computer; fails on the iPad);
//   2. a controller alone, the device last used, in each family of the row Button prompts: caps are drawn, and
//      each is a cap of that controller; on the computer they are, by the table's rows, the buttons of the keys
//      the keyboard draws there (fails on both windows);
//   3. there too (holds today): the family's Back button leaves the screen, so the button is right;
//   4. touch last used, on the iPad: no cap is drawn (holds today: the bound on a cure).
//   5. the reader of this file itself (holds today): two caps of a PlayStation controller are marks drawn by
//      code, no words (src/ui/compose.ts `CODE_MARKS`); on every carried file that bears one the reader reads
//      the mark as the cap, so a right cap is not called wrong.
// NOT HELD HERE: the Main menu, the levels of a land and their panel, the Upgrades, the three tabs of the Codex,
// Victory and Defeat. They draw no cap under any device on either window, and no carried file of theirs holds
// one (MEASURED by a walk, Dec 11): whether a legend is owed there is the lead's to say. Also not held: the two
// phones; which cap stands beside which word; a change of device while a screen stands; a built page.
// No number of the game is typed, no key and no button: the keys, the buttons and their caps are the plan's
// table as the readers of the keyboard and the controller carry it. What is typed is the code's own name of a
// device (`RideDevice`), of the two windows and of the controls pressed on the road.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { GAMEPAD_PROMPTS, PAD, PadReader, fixedPlaces, padCap, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { PLAN_KEYS, capsIn, planKeyRows } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { CODE_MARKS, compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { settingRow } from '../../src/ui/settings-rows';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from '../ui/fit/walk';
import { composed, makeCore, windowOf } from './helpers';

/** The two windows of the order: the wide window (the computer) and the iPad, by their names in config/showcase.json. */
const WINDOWS = ['wide', 'ipad'] as const;
/** The devices as the page tells them to the app (src/ui/binders/teach_captions.ts `RideDevice`). */
const BY_TOUCH = 'touch';
const BY_KEYS = 'keys';
const BY_CONTROLLER = 'controller';
type Device = typeof BY_TOUCH | typeof BY_KEYS | typeof BY_CONTROLLER;
const NOT_TAKEN: Taken = 'none';
const HALF = 2;
/** The parts of a pixel a product of floats may lose: a tool's tolerance (tests/ui/code-marks.test.ts). */
const EPS = 1e-6;
/** The limit of a test of this file, in ms: a test's patience, not a number of the game. */
const WALK_MS = 60_000;

/** The families of the row Button prompts: its choices but the one that reads the controller (the row's start value). */
function families(): string[] {
  const row = settingRow(GAMEPAD_PROMPTS);
  if (row === null || row.kind !== 'choice') throw new Error(`the plan's row ${GAMEPAD_PROMPTS} is no row of choices`);
  return row.choices.filter((choice) => choice !== String(row.default));
}
const FAMILIES = families();
/** Every cap a controller of the family bears, by the plan's table (src/app/inputs/gamepad.ts `padCap`). */
const capsOf = (family: string): string[] => Object.values(PAD).map((place) => padCap(place, family)).filter((cap): cap is string => cap !== null);
/** Every key the plan's table of the logical actions names (its column of the keyboard). */
const planKeys = (): string[] => { const keys = planKeyRows(PLAN_KEYS.keyboard); return keys.rows.flatMap((row) => capsIn(row[keys.at])); };
/** The cap of the family's button that does what a key does, by the first row of the plan's table that names the key; null where no row names it. */
function buttonOf(key: string, family: string): string | null {
  const keys = planKeyRows(PLAN_KEYS.keyboard);
  const row = keys.rows.find((r) => capsIn(r[keys.at]).includes(key));
  const word = row === undefined ? undefined : capsIn(row[planKeyRows(family).at])[0];
  const place = word === undefined ? null : padPlace(word, family);
  return place === null ? null : padCap(place, family);
}

type Rect = Item['rect'];
/** The middle of `inner` stands in `outer`. */
const within = (inner: Rect, outer: Rect): boolean => {
  const [x, y] = [inner.x + inner.width / HALF, inner.y + inner.height / HALF];
  return x >= outer.x && x <= outer.x + outer.width && y >= outer.y && y <= outer.y + outer.height;
};
/** `inner` lies whole in `outer`. */
const inside = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - EPS && inner.y >= outer.y - EPS && inner.x + inner.width <= outer.x + outer.width + EPS && inner.y + inner.height <= outer.y + outer.height + EPS;
/**
 * The mark drawn by code in a cap that bears no word (src/ui/compose.ts `CODE_MARKS`, read as
 * tests/ui/code-marks.test.ts reads them): a ring; or squares that fill the two lines from corner to corner
 * and nothing else. '' where the cap bears neither. Two caps of a PlayStation controller are such marks, so a
 * reader of words alone would call a right cap wrong (screens helper 3's find of Dec 11, 2026, 12:38 PM MT).
 */
function markIn(items: readonly Item[], cap: Rect): string {
  const bare = items.filter((item) => item.kind !== 'text' && item.piece === undefined && item.alpha > 0 && inside(item.rect, cap));
  if (bare.some((item) => item.kind === 'ring')) return CODE_MARKS.ring;
  const squares = bare.filter((item) => item.kind === 'rect' && item.rect.width === item.rect.height);
  const order = (at: (rect: Rect) => number): number[] => [...new Set(squares.map((square) => at(square.rect)))].sort((a, b) => a - b);
  const [xs, ys] = [order((rect) => rect.x), order((rect) => rect.y)];
  const last = xs.length - 1;
  const cells = new Set(squares.map((square) => `${xs.indexOf(square.rect.x)} ${ys.indexOf(square.rect.y)}`));
  const lines = new Set(xs.flatMap((_, i) => [`${i} ${i}`, `${i} ${last - i}`]));
  return squares.length > 0 && xs.length === ys.length && cells.size === lines.size && [...cells].every((cell) => lines.has(cell)) ? CODE_MARKS.cross : '';
}
/** What stands on each cap of the kit among `items`: the word drawn on it; where it bears no word, the mark drawn by code in it. */
function capsOn(items: readonly Item[]): string[] {
  const caps = items.filter((item) => item.kind !== 'text' && item.piece !== undefined && item.alpha > 0 && KEY_CAPS.some((begin) => item.piece!.part.startsWith(begin)));
  return caps.map((cap) => {
    const word = items.filter((item): item is Item & { kind: 'text' } => item.kind === 'text' && item.alpha > 0 && within(item.rect, cap.rect)).map((it) => it.text).join(' ');
    return word === '' ? markIn(items, cap.rect) : word;
  });
}
/** What stands on the caps the screen draws. */
const capsDrawn = (core: Core): string[] => capsOn(composed(core).items);
/** A carried file composed on its own shape's reference window (as tests/ui/code-marks.test.ts composes it). */
function made(file: LayoutFile): Item[] {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}

/** A controller as the browser gives it, with the buttons at `down` pressed. */
const pad = (down: readonly number[] = []): PadLike => ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, place) => ({ pressed: down.includes(place) })) });
/** A fresh press of a button off the ride, as the page takes it (src/app/game.ts `pollPad`): the bindings the core holds, the reader, the taker. */
function press(core: Core, place: number): Taken {
  const reader = new PadReader();
  reader.read(pad(), false, true, core.bindings());
  const said = reader.read(pad([place]), false, true, core.bindings()).intents;
  const focus = new Focus();
  return said.reduce<Taken>((taken, intent) => (taken !== NOT_TAKEN ? taken : takeIntent(core, focus, composed(core).controls, intent)), NOT_TAKEN);
}

/** More gold than any price: a purse a test can buy from, not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
/** A returning player with gold and Main's earned doors open, so that the road reaches the Stable and the Store (tests/app/road-walk.test.ts). */
const account = () => ({ ...emptyKept(), gold: RICH, doors: [...EARNED] });
const TO_MAIN = 'menu.title.main_menu';
const TO_MAP = [TO_MAIN, 'level_select'];
const TO_LOADOUT = [...TO_MAP, 'menu.map.enter', 'menu.land.start'];
/** The five screens, each with the controls pressed from the Title to reach it. */
const SCREENS: readonly { name: string; id: string; road: readonly string[] }[] = [
  { name: 'the World map', id: 'world_map', road: TO_MAP },
  { name: 'the Loadout', id: 'loadout', road: TO_LOADOUT },
  { name: 'the Outfitter', id: 'outfitter', road: [...TO_LOADOUT, 'menu.loadout.outfitter'] },
  { name: 'the Stable', id: 'stable', road: [TO_MAIN, 'menu.main.stable'] },
  { name: 'the Store', id: 'store', road: [TO_MAIN, 'menu.main.store'] },
];

/** The screen reached by its road, with the devices told as the page tells them, before the road and again on the screen. */
function opened(window: string, screen: (typeof SCREENS)[number], device: Device, family?: string): Core {
  const core = makeCore(window, undefined, undefined, account());
  if (device !== BY_TOUCH) core.setAttached(device === BY_KEYS ? { keyboard: true } : { controller: true });
  if (family !== undefined) core.store.setSetting(GAMEPAD_PROMPTS, family);
  core.setRideDevice(device);
  core.openScreen('title', 'returning_main');
  for (const id of screen.road) expect(core.act(id), `the press of ${id}`).not.toBe(NOT_TAKEN);
  expect(core.screen().id, 'the screen reached').toBe(screen.id);
  core.setRideDevice(device);
  return core;
}

describe('the plan is read, and the windows', () => {
  it('the row Button prompts names families, each with caps of its own; the table names keys; one window has touch and one has none', () => {
    expect(FAMILIES.length, 'the families of the row').toBeGreaterThan([].length);
    for (const family of FAMILIES) expect(capsOf(family), `${family}: its caps`).not.toEqual([]);
    expect(planKeys(), 'the keys of the table').not.toEqual([]);
    expect(WINDOWS.map((name) => windowOf(name).touch).sort(), 'touch, by window').toEqual([false, true]);
  });

  it('the reader of this file reads a mark drawn by code as its cap: on every carried file that bears one, each mark is read and no cap reads empty', () => {
    const marks: string[] = Object.values(CODE_MARKS);
    const read: string[] = [];
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const borne = everyElement(file).map(({ el }) => el.text).filter((text): text is string => text !== undefined && marks.includes(text));
      if (borne.length === 0) continue;
      const drawn = capsOn(made(file));
      expect(drawn.filter((cap) => cap === ''), `${screen}/${name}: the caps read empty`).toEqual([]);
      expect(drawn.filter((cap) => marks.includes(cap)).sort(), `${screen}/${name}: the marks read`).toEqual([...borne].sort());
      read.push(...borne);
    }
    expect([...new Set(read)].sort(), 'the marks met in carried files').toEqual([...marks].sort());
  }, WALK_MS);
});

for (const screen of SCREENS) describe(`${screen.name}: its caps are the caps of the device last used (l.254; LR402)`, () => {
  for (const window of WINDOWS) {
    (windowOf(window).touch ? it.fails : it)(`${window}, a keyboard alone: caps are drawn and each is a key of the plan's table`, () => { // O3154 the World map, O3155 the Loadout, O3156 the Outfitter, O3157 the Stable, O3158 the Store: marked as expected to fall on the window with touch; the mark comes off with the cure
      const drawn = capsDrawn(opened(window, screen, BY_KEYS));
      expect(drawn, 'the caps drawn').not.toEqual([]);
      expect(drawn.filter((word) => !planKeys().includes(word)), 'the caps drawn that the table names no key by').toEqual([]);
    }, WALK_MS);

    for (const family of FAMILIES) {
      it.fails(`${window}, a ${family} controller alone: caps are drawn, each a cap of the controller, and on the computer the buttons of the keyboard's keys`, () => { // O3154 the World map, O3155 the Loadout, O3156 the Outfitter, O3157 the Stable, O3158 the Store: marked as expected to fall on both windows; the mark comes off with the cure
        const core = opened(window, screen, BY_CONTROLLER, family);
        expect(core.bindings().prompts, 'the family the app holds').toBe(family);
        const [drawn, own] = [capsDrawn(core), capsOf(family)];
        expect(drawn, 'the caps drawn').not.toEqual([]);
        expect(drawn.filter((word) => !own.includes(word)), `the caps drawn that no ${family} controller bears (its caps: ${own.join(', ')})`).toEqual([]);
        if (windowOf(window).touch) return;
        const keys = capsDrawn(opened(window, screen, BY_KEYS));
        expect([...drawn].sort(), 'the caps drawn, against the buttons of the keys the keyboard draws here').toEqual(keys.map((key) => buttonOf(key, family)).sort());
      }, WALK_MS);

      it(`${window}, a ${family} controller alone: its Back button leaves the screen (holds today)`, () => {
        const core = opened(window, screen, BY_CONTROLLER, family);
        const back = fixedPlaces(family).back;
        expect(press(core, back), `${padCap(back, family)} (${BACK})`).not.toBe(NOT_TAKEN);
        expect(core.screen().id, 'the screen is left').not.toBe(screen.id);
      }, WALK_MS);
    }

    if (windowOf(window).touch) it(`${window}, touch last used: no cap is drawn (holds today)`, () => {
      expect(capsDrawn(opened(window, screen, BY_TOUCH)), 'the caps drawn').toEqual([]);
    }, WALK_MS);
  }
});
