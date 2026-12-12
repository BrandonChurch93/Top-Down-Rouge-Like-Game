// THE ROADS OF THE LISTS THAT SCROLL, worked out with no page under them (src/app/game.ts calls each): which
// windows a drag and a wheel move and by how much, and where the lists stand once the one that holds a control
// has been moved to show it whole. A window moves one way (a list up and down, a row sideways) or both (a map
// that names `content_h` and `content_w`: src/ui/compose.ts `ACROSS`, row O68). No number of the game is here.
import { ACROSS, SLIDER_TRACK, barDrag, barOf, barTo } from '../../ui/compose';
import type { Item, Scroll } from '../../ui/compose';
import type { Rect } from '../../ui/window-rule';
import { listsFor } from './intents';
import type { Intent } from './intents';
import type { Taken } from '../core';

/** One window moved: the Scroll and how many of its own pixels, positive down the list or along the row. */
export interface Moved { list: Scroll; by: number }

/**
 * The other way of a window that moves both ways: the Scroll that moves the same window sideways for one that
 * moves it up and down, and back; none for a window that moves one way.
 */
export function otherWay(scrolls: readonly Scroll[], sc: Scroll): Scroll | undefined {
  if (sc.place !== true) return undefined;
  return sc.axis === 'x'
    ? scrolls.find((other) => other.place === true && other.axis !== 'x' && `${other.name}${ACROSS}` === sc.name)
    : scrolls.find((other) => other.place === true && other.axis === 'x' && other.name === `${sc.name}${ACROSS}`);
}

/**
 * What a pointer that drags a window moves: the window follows the pointer, so each way moves against the
 * pointer's own (`dx`, `dy`: how far the pointer went right and down since it was last read). A list follows
 * up and down alone, a row sideways alone, a window that moves both ways follows both.
 */
export function dragged(scrolls: readonly Scroll[], sc: Scroll, dx: number, dy: number): Moved[] {
  const along = (list: Scroll): Moved => ({ list, by: list.axis === 'x' ? -dx : -dy });
  const other = otherWay(scrolls, sc);
  return other === undefined ? [along(sc)] : [along(sc), along(other)];
}

/**
 * What a wheel over a window moves, `dx` and `dy` in the canvas's pixels. A wheel that turns one way alone moves
 * a row that goes sideways alone too (a mouse has one wheel); a window that moves both ways takes each turn its own way.
 */
export function wheeled(scrolls: readonly Scroll[], sc: Scroll, dx: number, dy: number): Moved[] {
  const other = otherWay(scrolls, sc);
  if (other === undefined) return [{ list: sc, by: sc.axis === 'x' && dx !== 0 ? dx : dy }];
  const [down, across] = sc.axis === 'x' ? [other, sc] : [sc, other];
  return [{ list: down, by: dy }, { list: across, by: dx }].filter((m) => m.by !== 0);
}

/**
 * A press of the mouse on a window's bar (game-plan/LEAD-RULINGS.md l.391, LR304: "with a mouse the bar itself
 * is dragged"): where the window stands after it, in its own pixels, or null where it stays: a press on the
 * thumb itself takes hold of it and moves nothing; a press on the track beside it brings the thumb's middle
 * under the pointer (src/ui/compose.ts `barTo`). Along the bar's way: a bar that stands is read down, the bar a
 * file draws under a window that pans is read sideways (row O766).
 */
export function barPressed(sc: Scroll, p: { x: number; y: number }): number | null {
  const bar = barOf(sc);
  if (bar === null) return null;
  const [at, start, length] = bar.sideways ? [p.x, bar.thumb.x, bar.thumb.width] : [p.y, bar.thumb.y, bar.thumb.height];
  return at < start || at >= start + length ? barTo(sc, at) : null;
}
/** A bar held and dragged: how far its window moves, in its own pixels, for a pointer that went `dx` right and `dy` down. */
export function barDragged(sc: Scroll, dx: number, dy: number): number {
  const bar = barOf(sc);
  return bar === null ? 0 : barDrag(sc, bar.sideways ? dx : dy);
}

/**
 * The lists' places once the window of the control in focus has been moved to show it whole, each way it moves
 * (a control's `list` and `reach`, and its `across` in a window that moves both ways), or null where nothing
 * moves. As src/app/inputs/intents.ts `listsFor`, which knows the one way: game-plan/LEAD-RULINGS.md l.486,
 * LR363: the keys and the pad have no wheel, so the focus moves the list.
 */
export function placesFor(on: { list?: string; reach?: number; across?: { list: string; reach: number } } | undefined, at: Readonly<Record<string, number>>): Record<string, number> | null {
  const first = listsFor(on, at);
  return on?.across === undefined ? first : { ...(first ?? at), [on.across.list]: on.across.reach };
}

/**
 * WHERE THE LISTS STAND AFTER A PRESS (rows O65 and O2663 of work/OWED.md; THE RULE, the screens app builder's
 * word of Dec 10, 2026, 8:40 AM MT: "the pressed thing is brought whole into its list's view after the press"):
 * the places once the window of the control PRESSED, as the screen is composed after the press, has been moved
 * to show it whole, each way it moves (`placesFor`, the road the keys' focus moves a list by), or null where
 * nothing moves: the control stands whole, lies in no list, or the screen that stands holds it no more (the
 * press opened another). A press may lay a list anew under the pointer: an arrow of the Settings' Text size
 * row steps the size, the rows above it grow, and the row pressed lay under the list's foot, both its arrows
 * out of reach (game-plan/GAME-PLAN-settings.md l.18: "Every setting takes effect immediately without restart";
 * l.297: "tap a stepper's arrow"); a chip of a row that pans, pressed while the row's edge cut it, stayed cut
 * (game-plan/LEAD-RULINGS.md l.334, LR247 (19): "the chosen chip is brought into view"; game-plan/rulings/
 * LR489.md l.454, (107) (b): "The lit chip is brought whole into view and clear of the fade"). The page asks it
 * once after a press, of the screen as it then stands, whichever device pressed.
 * PICK (no line of the plan names where a list stands after a press that lays its rows anew): the least move
 * that shows the control pressed whole, as the focus is followed; the pointer is not followed (the arrow
 * pressed may stand elsewhere than under it). To undo: ask nothing after a press.
 */
export function pressedAt(
  id: string,
  controls: readonly { id: string; list?: string; reach?: number; across?: { list: string; reach: number } }[],
  at: Readonly<Record<string, number>>,
): Record<string, number> | null {
  return placesFor(controls.find((control) => control.id === id), at);
}

/**
 * WHERE THE PLACES STAND AS A SCREEN OPENS, whichever device leads: each window that moves by its file's own
 * word (a map: `Scroll.place`) is stood where the control PICKED in it asks (`Control.picked`: the plaque of
 * the land the knight stands on, as the World Map opens; its `reach` and its `across`, which src/ui/compose.ts
 * counts by the land's site), each way it moves; null where nothing moves: no control is picked in such a
 * window, or its site stands whole at rest. A list of rows is not a place: it begins at
 * its top (src/app/game.ts). The keys' focus moves the map after it, to itself (`placesFor`); a finger has no
 * focus, and without this the map of a phone opened on its first land whatever land was picked (row O1566).
 * src/ui/layouts/world_map/realm_save_a_upright_phone.json, `proposals` (l.9): "the map moves only to bring a focused
 * or newly opened land into view": this is the map's opening and no more; a land picked after it moves nothing.
 * THE PLACE is the plan's (game-plan/LEAD-RULINGS.md l.660, LR501: "on the upright phone, where the game brings
 * the map to a land, neither edge of the window falls in another land's plaque or count";
 * research/round7/compose/screens/world_map.py l.440, `offset`: not at all while the land's site lies wholly in
 * the window, else the land in the middle of it; l.463, `_column_place`: the nearest place to that at which the
 * land is whole and no edge falls in another's plaque), built in src/ui/compose.ts (`siteOf`, `broughtTo`).
 * PICK (the plan's tool lays its files with a land picked and names no control of the game; the file's
 * `proposals` give the rule above): the control PICKED is the one that carries the state `selected`
 * (research/round7/compose/SCHEMA.md l.104), and the opening stands `place` windows alone; a land newly opened
 * that is not the one picked is not brought into view.
 */
export function openedAt(
  controls: readonly { picked?: true; list?: string; reach?: number; across?: { list: string; reach: number } }[],
  scrolls: readonly Scroll[],
  at: Readonly<Record<string, number>>,
): Record<string, number> | null {
  const isPlace = (name: string | undefined): boolean => name !== undefined && scrolls.some((sc) => sc.place === true && (sc.lead ?? sc.name) === name);
  let places: Record<string, number> | null = null;
  for (const control of controls) {
    if (control.picked !== true || !isPlace(control.list)) continue;
    places = placesFor(control, places ?? at) ?? places;
  }
  return places;
}

/**
 * WHERE THE LISTS STAND AFTER A PAGE (row O3238 of work/OWED.md; floor reader 3's finding, tests/app/
 * pause-build-rows-by-keys.test.ts: on the Pause, by the keys alone or by a controller alone, the rows of the
 * Build under the first view were never seen, for no row of that list is a control and the focus, the one
 * thing of the keys that moved a list, never stood in it). game-plan/GAME-PLAN-settings.md l.272: "Every
 * screen ... is operable by touch alone, keyboard alone, mouse alone ... or controller alone".
 * THE KEYS ARE THE PLAN'S OWN: its map gives the keys and the controller one action of two names, "Turn plinth
 * left / Page up" and "Turn plinth right / Page down" (l.264, l.265: `[` and `]`, `LT` and `RT`; the player's
 * own keys where Remap keys set them, ./keyboard `keyTurn`, ./gamepad). The intent of that action is `turn`;
 * where the screen that stands took it as no turn of a plinth (./intents `takeIntent`: no arrow of the turn
 * stands, the answer is `none`), it is the page: the places once the list has gone one page that way, or null
 * where nothing moves (another intent, an intent that was taken, no list that scrolls up and down, or the list
 * at its end that way).
 * PICK (l.288, the Pause's row, names "Arrows/`Tab` navigate" and no key for its lists; l.296 names
 * "`PageUp`/`PageDown`" and "`LT`/`RT` scroll" on the Codex alone; the map's rows name the action for every
 * screen): the map's action pages the list of every screen that shows no plinth. Which key it is stays the
 * lead's to rule. To undo: answer null here.
 * PICK (no line of the plan says which list where a screen holds more than one): down, the first list in the
 * file's order that is not at its end; up, the last that is not at its top. A window that is a place (a map:
 * `Scroll.place`) and a row that goes sideways are no list of rows: the focus brings those (`placesFor`).
 * PICK (no line of the plan says how long a page is; game-plan/LEAD-RULINGS.md l.486, LR363: "whole rows and
 * one cut row"): a page ends on what the window cuts. Down, the highest thing the window's foot cuts comes to
 * the window's top; up, the lowest thing its top cuts comes to its foot; so what stood cut before the page
 * stands whole after it. Where the window cuts nothing that way, the page is the window's own height. A thing
 * as tall as the window or taller is no row and is not asked. No number is typed.
 */
export function pagedAt(
  intent: Intent,
  taken: Taken,
  scrolls: readonly Scroll[],
  items: readonly Item[],
  at: Readonly<Record<string, number>>,
): Record<string, number> | null {
  if (intent.kind !== 'turn' || taken !== 'none') return null;
  const down = intent.step > 0;
  const lists = scrolls.filter((sc) => sc.axis !== 'x' && sc.place !== true && sc.lead === undefined && sc.over > 0);
  const list = (down ? lists : [...lists].reverse()).find((sc) => (down ? sc.at < sc.over : sc.at > 0));
  if (list === undefined) return null;
  const top = list.rect.y, foot = top + list.rect.height;
  // The things of the list that its window cuts (src/ui/compose.ts `Item.clip`), each less tall than the window.
  const cut = items.filter((item) => item.clip !== undefined && item.rect.height < list.rect.height && item.rect.x < list.rect.x + list.rect.width && item.rect.x + item.rect.width > list.rect.x);
  const end = (item: Item): number => item.rect.y + item.rect.height;
  const tops = cut.filter((item) => item.rect.y > top && item.rect.y < foot && end(item) > foot).map((item) => item.rect.y - top);
  const feet = cut.filter((item) => item.rect.y < top && end(item) > top && end(item) < foot).map((item) => end(item) - foot);
  const by = down ? (tops.length > 0 ? Math.min(...tops) : list.rect.height) : (feet.length > 0 ? Math.max(...feet) : -list.rect.height);
  const to = Math.min(list.over, Math.max(0, list.at + by));
  return to === list.at ? null : { ...at, [list.name]: to };
}

/**
 * A SECOND FINGER ON A LIST (row O1523): true where the finger that lands on a list, or on a control of a list
 * that scrolls, is not the one the list waits on: another finger drags a list or carries a slider (`held`), or
 * another finger's press waits for its lift (src/app/inputs/tap.ts `TapWatch.other`). The page begins no press
 * and no drag for it, so the first finger's press still acts at its own lift and its drag goes on; before this
 * row the second finger's press took the first's place ("one press waits at a time") and the list followed the
 * second finger.
 * PICK (the plan says nothing of a second finger on a list; game-plan/BALANCE-feel.md l.279 says it of the
 * stick: "Second finger on touch: ignored for steering while the primary thumb is down (prevents accidental
 * palm or off-hand hijacks)"): the same on a list. A second finger on a control of no list acts at its press
 * as it did (the same line: "tapping the top-right Pause button always pauses immediately").
 * PICK (no word of the plan): a finger the browser calls the first of its kind on the glass (`primary`:
 * PointerEvent.isPrimary) is never a second finger, whatever is still held, so that a lift that never came
 * cannot shut the lists to every finger after it. To undo: drop the word.
 */
export function secondFinger(held: { pointer: number } | null, taps: { other(pointer: number): boolean }, pointer: number, primary: boolean): boolean {
  return !primary && ((held !== null && held.pointer !== pointer) || taps.other(pointer));
}

/**
 * THE GROOVE OF THE SLIDER A CONTROL IS (row O1523: a finger drags a slider that lies in a list;
 * game-plan/GAME-PLAN-settings.md l.297: "drag a slider or tap its groove"): the track the composer drew for
 * it (src/ui/compose.ts `roledPieces`, the piece SLIDER_TRACK: as wide as the control and on its row), or null
 * for a control that is no slider. A control carries no role, so the slider is told by its own drawn piece.
 */
export function sliderOf(items: readonly Item[], control: { drawn: Rect }): Rect | null {
  const d = control.drawn;
  const near = (a: number, b: number): boolean => Math.abs(a - b) <= 1 / 2;
  for (const item of items) {
    if (item.kind !== 'rect' || item.piece?.part !== SLIDER_TRACK) continue;
    const r = item.rect;
    // As wide as the control and on its row; a slider half under its list's edge keeps its whole track.
    if (near(r.x, d.x) && near(r.width, d.width) && r.y < d.y + d.height && r.y + r.height > d.y) return r;
  }
  return null;
}

/**
 * The way a finger left its landing on a slider of a list (`dx` right, `dy` down, from the landing): true
 * where it went more sideways than up or down, and the slider is the finger's; else the list is, as before.
 * PICK (GAME-PLAN-settings.md l.248: "Drag vertically to scroll long lists (... Settings)", and l.297: "drag
 * a slider"; neither says which a finger on a slider of a list has begun): the way it leaves the stick's dead
 * zone of its landing says it, once, and a finger that went as far each way scrolls, as it did before this row.
 */
export function slides(dx: number, dy: number): boolean {
  return Math.abs(dx) > Math.abs(dy);
}

/**
 * Where along a groove a pointer stands, none to all and never past an end: as a press on the groove is read
 * (src/app/game.ts: the share of the control's width), so a tap and a drag to the same place set the same value.
 */
export function alongOf(groove: Rect, x: number): number {
  return groove.width > 0 ? Math.max(0, Math.min(1, (x - groove.x) / groove.width)) : 0;
}

/**
 * A PRESS THAT ACTED AT THE PRESS ON A SLIDER (a slider of a list that is whole in its window, where a press
 * does not wait: the lead's ruling of Dec 5, 2026, 4:14 AM MT, "Outside a scrolling list and with a mouse
 * nothing changes"): the groove a finger carries the slider by from the press on, or null: the control is no
 * slider, or the mouse pressed (game-plan/GAME-PLAN-settings.md l.297 names "drag a slider" in the touch
 * column alone; with the mouse a press on the groove sets it, as it did).
 */
export function carriedFrom(items: readonly Item[], control: { drawn: Rect }, finger: boolean): Rect | null {
  return finger ? sliderOf(items, control) : null;
}
