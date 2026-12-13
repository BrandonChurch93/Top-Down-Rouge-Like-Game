// THE PLINTH TURNED BY A HELD KEY, BY A DRAG AND BY THE RIGHT STICK (work/OWED.md O2723; floor reader 4, Dec 10,
// 2026). The taps are built elsewhere (the two arrows, src/ui/binders/g2/turn.ts; `[`, `]`, `J`, `L`, `LT`, `RT`
// as the intent `turn`, ./keyboard, ./gamepad, ./intents); this file is what is held.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.295, the row "Store, Outfitter, Loadout, Stable | Turn the plinth":
//   touch:      "Drag plinth horizontally, or tap the two curved gold arrows (45 deg per tap)";
//   keys/mouse: "`[` and `]` (or `J` and `L`) step 45 deg left/right; hold turns at 90 deg/s (snaps 45 deg under
//               Reduce Motion); mouse drag rotates";
//   controller: "Right Stick horizontal turns smoothly (90 deg/s, dead zone `gamepad_deadzone`); `LT` and `RT`
//               step 45 deg left/right".
// l.105, the table of Reduce Motion, "Plinth rotation in Store and Outfitter": off, "Smooth 90 deg/s continuous
// turn on drag or stick hold."; on, "Crisp 45 deg angle snaps on button press, arrow tap or drag threshold; zero
// continuous spin inertia."
// The rate and the step are read by their names in src/data (`plinth_turn_deg_per_s`,
// `reduce_motion_plinth_snap_deg`); the dead zone is the player's setting, handed in. No number is typed here.
//
// ONE PUSH. A held key, a drag past its threshold and the stick past its dead zone are each a push to one side,
// counted from the picture it began on. With Reduce Motion off the figure turns at the rate while the push
// stands and stands where it is when the push ends (l.105: no inertia is named for either column, and none is
// made). With it on, the figure goes in the tap's own whole steps, by the arrow's own press.
//
// THE PICKS (the plan names the rate, the step, the dead zone and "drag threshold", and no more):
//  1. A HELD KEY BEGINS WITH ITS TAP. The press of the key has stepped the figure once already (./intents); the
//     smooth turn begins when the rate has caught up with that step (step / rate: half a second by the plan's
//     two numbers), so a tap shorter than that stays one clean step, and a hold is never more than the rate
//     allows. Under Reduce Motion a hold gives one more step each step / rate ("hold turns at 90 deg/s (snaps
//     45 deg under Reduce Motion)"). To undo: `given: 0` for a key, and a hold turns from its first picture.
//  2. THE STICK past the dead zone turns at the rate whole, however far it leans (l.295 names one rate); under
//     Reduce Motion it steps as a held key does, the first step at once (l.105 names no stick in that column).
//  3. THE DRAG'S THRESHOLD is the one the page tells a tap from a drag by everywhere: the touch stick's dead
//     zone, as the stick counts it (the lead's word of Dec 5, 2026, 4:45 AM MT; ./tap.ts), sideways alone
//     ("Drag plinth horizontally"), for the mouse as for a finger. Past it the figure turns the way it is
//     dragged, at the rate, for as long as the drag is held there (l.105: "continuous turn on drag"); back
//     inside it, or lifted, it stands. Under Reduce Motion each crossing of the threshold is one step and no
//     more ("snaps on ... drag threshold; zero continuous spin").
//  4. WHERE A DRAG BEGINS: on the band between the two arrows, at their height, on no control. "the two curved
//     gold arrows beside the plinth" (l.249): what lies between them is the plinth's, on every one of the four
//     screens, the Stable's too, which has no plinth (game-plan/SCREENS-menus.md l.529), and the controls alone
//     say where it is. To widen it to the figure's own box, hand the box in beside the controls.
//  5. ONE PUSH AT A TIME: the last begun stands, and its own end alone ends it.
// NOT CURED HERE, and said to the app builder: a tap after a smooth turn steps 45 deg from between two steps
// (turn.ts `turned`), so the front is not reached again by taps.
import { proseNumber } from '../../data/index';
import { TURN, turnOf, turnStepDeg } from '../../ui/binders/g2/turn';

/** A whole turn, in degrees, and the milliseconds of a second: units, no numbers of the game. */
const WHOLE_TURN_DEG = 360;
const MS_A_SECOND = 1000;
/** The mouse's main button (W3C Pointer Events, `button`). */
const MAIN_BUTTON = 0;

/** The degrees a second a push turns the figure. */
export const turnRateDegPerS = (): number => proseNumber('plinth_turn_deg_per_s');

/** A view with its turn moved by so many degrees, to the right where more than none: round and round, from none to under a whole turn. */
export function turnedBy<V extends { turn?: number }>(view: V, deg: number): V {
  return { ...view, turn: (((turnOf(view) + deg) % WHOLE_TURN_DEG) + WHOLE_TURN_DEG) % WHOLE_TURN_DEG };
}

export type Way = 1 | -1;
interface Box { x: number; y: number; width: number; height: number }
/** A control as the page lays it (src/ui/compose.ts `Control`): what this file reads of one. */
export interface ControlBox { id: string; enabled: boolean; unseen: boolean; drawn: Box; hit: Box }

export interface PlinthNeeds {
  /** The figure turned by so many degrees; false where nothing turns on the screen that stands. */
  turn(deg: number): boolean;
  /** The tap of the arrow of that way; false where it takes none. */
  tap(way: Way): boolean;
  /** Reduce Motion as it stands. */
  calm(): boolean;
  /** The controls of the screen that stands, as laid. */
  controls(): readonly ControlBox[];
  /** A pointer this far from its landing has not left it (the touch stick's dead zone; ./tap.ts). */
  rests(dx: number, dy: number): boolean;
  /** The controller's dead zone, the player's setting as it stands. */
  dead(): number;
}

export interface PlinthTurn {
  /** A key of the turn went down, its tap taken by the page already. */
  keyDown(code: string, way: Way): void;
  keyUp(code: string): void;
  /** A pointer landed, in the canvas' own pixels. True: it lies on the plinth's band and may drag it. */
  pointerDown(pointer: number, at: { x: number; y: number }): boolean;
  pointerMove(pointer: number, at: { x: number; y: number }): void;
  pointerUp(pointer: number): void;
  /** One picture of the page, by its stamp in milliseconds; `stickX` is the Right Stick sideways where a controller is read. */
  frame(nowMs: number, stickX?: number): void;
  /** The held input goes (the window lost the keys, the page went out of sight). */
  letGo(): void;
  /** The side pushed now, for a check; none where nothing is. */
  pushed(): Way | 0;
}

interface Push { by: 'key' | 'drag' | 'stick'; code?: string; way: Way; since: number; given: number }

export function plinthTurn(needs: PlinthNeeds): PlinthTurn {
  let push: Push | null = null;
  let grab: { pointer: number; x: number; way: Way | 0 } | null = null;
  let stickWay: Way | 0 = 0;
  /** The stamp of the last picture: a push is counted from the picture it began on. */
  let last = 0;
  const inside = (box: Box, at: { x: number; y: number }): boolean => at.x >= box.x && at.y >= box.y && at.x < box.x + box.width && at.y < box.y + box.height;
  return {
    keyDown(code, way) { push = { by: 'key', code, way, since: last, given: turnStepDeg() }; },
    keyUp(code) { if (push !== null && push.by === 'key' && push.code === code) push = null; },
    pointerDown(pointer, at) {
      // A second pointer takes nothing: the first's drag goes on.
      if (grab !== null) return false;
      const live = needs.controls().filter((c) => c.enabled && !c.unseen);
      const left = live.find((c) => c.id === TURN.left), right = live.find((c) => c.id === TURN.right);
      if (left === undefined || right === undefined) return false;
      const band = { x: left.drawn.x + left.drawn.width, y: Math.min(left.drawn.y, right.drawn.y), width: 0, height: 0 };
      band.width = right.drawn.x - band.x;
      band.height = Math.max(left.drawn.y + left.drawn.height, right.drawn.y + right.drawn.height) - band.y;
      if (!inside(band, at) || live.some((c) => inside(c.hit, at))) return false;
      grab = { pointer, x: at.x, way: 0 };
      return true;
    },
    pointerMove(pointer, at) {
      if (grab === null || grab.pointer !== pointer) return;
      const dx = at.x - grab.x;
      const way: Way | 0 = dx === 0 || needs.rests(dx, 0) ? 0 : dx > 0 ? 1 : -1;
      if (way === grab.way) return;
      grab.way = way;
      if (way !== 0) push = { by: 'drag', way, since: last, given: 0 };
      else if (push !== null && push.by === 'drag') push = null;
    },
    pointerUp(pointer) {
      if (grab === null || grab.pointer !== pointer) return;
      grab = null;
      if (push !== null && push.by === 'drag') push = null;
    },
    frame(nowMs, stickX) {
      last = nowMs;
      const lean: Way | 0 = stickX === undefined || Math.abs(stickX) <= needs.dead() ? 0 : stickX > 0 ? 1 : -1;
      if (lean !== stickWay) {
        stickWay = lean;
        if (lean !== 0) push = { by: 'stick', way: lean, since: nowMs, given: 0 };
        else if (push !== null && push.by === 'stick') push = null;
      }
      if (push === null) return;
      const rate = turnRateDegPerS(), step = turnStepDeg();
      const earned = (rate * Math.max(0, nowMs - push.since)) / MS_A_SECOND;
      if (needs.calm()) {
        // Whole steps, by the arrow's own press: the first at once (a key's is its tap's), one more each time
        // the rate has earned it; a drag gives its one. A picture gives one step at most, however late it is.
        const due = step * (1 + (push.by === 'drag' ? 0 : Math.floor(earned / step)));
        if (due - push.given < step) return;
        if (needs.tap(push.way)) push.given = due; else push = null;
        return;
      }
      if (earned <= push.given) return;
      if (needs.turn(push.way * (earned - push.given))) push.given = earned; else push = null;
    },
    letGo() { push = null; grab = null; },
    pushed: () => (push === null ? 0 : push.way),
  };
}

/**
 * Whether a key's event says Ctrl, Cmd or Alt is down with it: the key is then the browser's (./keyboard
 * `keyIntent`, its word `held`). One reading for the page's own listener of the keys (src/app/game.ts
 * `onKeyDown`) and for the ears below. Shift is not one of the three.
 */
export const withBrowsersKey = (e: { ctrlKey: boolean; metaKey: boolean; altKey: boolean }): boolean => e.ctrlKey || e.metaKey || e.altKey;

/** What the listeners of the page are added to: the window's and the canvas' own `addEventListener`, and no more. */
interface Hears { addEventListener(type: string, on: (e: Event) => void): void; removeEventListener(type: string, on: (e: Event) => void): void }
export interface PlinthEars {
  window: Hears;
  canvas: Hears;
  /** The page's own catch over a listener (src/app/game.ts `caught`). */
  under<E extends Event>(listener: (e: E) => void): (e: E) => void;
  /**
   * The side a key turns the figure to on the ground that stands; none for any other key (./keyboard `keyIntent`).
   * `held`: Ctrl, Cmd or Alt is down with the key, which is then the browser's and turns nothing (floor reader
   * 7's fault 38, the keeper's row O3104; the lead's ruling sa92 of Dec 11, 2026).
   */
  wayOf(code: string, shift: boolean, held: boolean): Way | 0;
  /** Where a pointer lies, in the canvas' own pixels. */
  at(e: PointerEvent): { x: number; y: number };
}

/**
 * The page's keys and pointers told to the turn. These listeners only note what is held: every turn is made in
 * `frame`, under the loop's own catch. They are added after the page's own, so a key's tap has been taken when
 * its hold is noted. Returns the taking away.
 */
export function listenPlinth(turn: PlinthTurn, ears: PlinthEars): () => void {
  const keyDown = ears.under((e: KeyboardEvent): void => {
    if (e.repeat) return;
    const way = ears.wayOf(e.code, e.shiftKey, withBrowsersKey(e));
    if (way !== 0) turn.keyDown(e.code, way);
  });
  const keyUp = ears.under((e: KeyboardEvent): void => { turn.keyUp(e.code); });
  const down = ears.under((e: PointerEvent): void => { if (e.pointerType !== 'mouse' || e.button === MAIN_BUTTON) turn.pointerDown(e.pointerId, ears.at(e)); });
  const move = ears.under((e: PointerEvent): void => { turn.pointerMove(e.pointerId, ears.at(e)); });
  const up = ears.under((e: PointerEvent): void => { turn.pointerUp(e.pointerId); });
  // Each listener is added under the name of its own kind of event, so the event it is handed is of that kind.
  const as = <E extends Event>(listener: (e: E) => void): ((e: Event) => void) => listener as (e: Event) => void;
  const heard: [Hears, string, (e: Event) => void][] = [
    [ears.window, 'keydown', as(keyDown)], [ears.window, 'keyup', as(keyUp)], [ears.canvas, 'pointerdown', as(down)],
    [ears.window, 'pointermove', as(move)], [ears.window, 'pointerup', as(up)], [ears.window, 'pointercancel', as(up)],
  ];
  for (const [on, type, listener] of heard) on.addEventListener(type, listener);
  return () => { for (const [on, type, listener] of heard) on.removeEventListener(type, listener); };
}
