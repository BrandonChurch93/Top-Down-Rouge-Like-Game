// The controller: the standard mapping of the Gamepad API read once per step, into steering and intents
// (game-plan/GAME-PLAN-settings.md l.276 to l.295, Xbox labels). A button is an intent on its fresh press only.
import { settingNumber } from '../../data/index';
import { STEER_GRID } from '../../sim/contract/index';
import type { Bindings } from '../../ui/binders/remap_keys';
import type { Intent } from './intents';
import { PLAN_KEYS, TURN_WAYS, capsIn, planKeyRows, turnCaps } from './keyboard';

/** The places of the standard mapping (W3C Gamepad, "Standard Gamepad"): names of buttons, not numbers of the game. */
export const PAD = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, menu: 9, up: 12, down: 13, left: 14, right: 15 } as const;
export const PAD_AXES = { leftX: 0, leftY: 1, rightX: 2, rightY: 3 } as const;

/**
 * The places by the labels the plan writes the logical buttons with (game-plan/GAME-PLAN-settings.md l.269:
 * "Xbox labels (`A`, `B`, `X`, `Y`, `LB`, `RB`, `LT`, `RT`, `Menu`) stand for the logical controller buttons").
 */
const LABEL: Readonly<Record<string, number>> = { A: PAD.a, B: PAD.b, X: PAD.x, Y: PAD.y, LB: PAD.lb, RB: PAD.rb, LT: PAD.lt, RT: PAD.rt, Menu: PAD.menu };
/** The marks the composed caps of the PlayStation's faces bear (src/ui/layouts/remap_keys), by the names the plan's table writes them with (l.258 to l.261). */
const FACE_MARKS: Readonly<Record<string, string>> = { '\u2715': 'Cross', '\u25cb': 'Circle', '\u25a1': 'Square', '\u25b3': 'Triangle' };
/**
 * The place of the button whose cap bears a word, in the family of caps the app holds (`gamepad_prompts`, as
 * resolved: src/ui/binders/remap_keys.ts, `Bindings.prompts`); null for a word no button bears. A word of
 * another family than the Xbox's is the plan's own row read across (l.256 to l.266): the PlayStation's `L2`
 * is the row's `LT`. PICK (GAME-PLAN-settings.md l.269, the Xbox labels "stand for the logical controller
 * buttons"): with no family named, the Xbox's labels are read first and then any family's.
 */
export function padPlace(cap: string, family?: string): number | null {
  const xbox = planKeyRows(PLAN_KEYS.controller);
  const word = FACE_MARKS[cap] ?? cap;
  const across = (column: number): number | null => {
    const row = column < 0 || column === xbox.at ? undefined : xbox.rows.find((r) => capsIn(r[column])[0] === word);
    return row === undefined ? null : LABEL[capsIn(row[xbox.at])[0] ?? ''] ?? null;
  };
  if (family !== undefined) return across(planKeyRows(family).at) ?? LABEL[cap] ?? null;
  if (LABEL[cap] !== undefined) return LABEL[cap];
  for (let column = xbox.at + 1; column < (xbox.rows[0]?.length ?? 0); column += 1) { const place = across(column); if (place !== null) return place; }
  return null;
}

export interface PadLike { connected: boolean; axes: readonly number[]; buttons: readonly { pressed: boolean }[] }

/** `aim`: the right stick's lean after the dead zone, nothing inside it (BALANCE-feel.md l.281: the radial dead zone "on both sticks"); the page's facing reads it (src/app/inputs/face.ts). */
export interface PadRead { steer: { x: number; y: number }; aim: { x: number; y: number }; intents: Intent[]; active: boolean }

/**
 * `ride`: the D-pad steers and LB and RB are no tabs. Elsewhere the D-pad and the stick (neutral-reset) move the focus.
 * What is held is remembered across the change of screen, for the buttons and for the stick alike: a button or a
 * lean held from the ride into a hand, a chest or the pause is no fresh one there.
 */
export class PadReader {
  private was: boolean[] = [];
  private stickWas = 0;
  /** The controller went and the next read is its coming back: what is held then is held, not fresh. */
  private back = false;
  /**
   * `onPause`: the screen has tabs the shoulders switch (Pause; the Settings, GAME-PLAN-settings.md l.297).
   * `bindings`: what the app holds of the buttons the player set (Remap keys); absent, or an action it does
   * not name: the plan's own button. Read for the turn alone.
   */
  read(pad: PadLike, ride: boolean, onPause: boolean, bindings?: Bindings): PadRead {
    const dead = settingNumber('gamepad_deadzone');
    const down = (i: number): boolean => pad.buttons[i]?.pressed === true;
    const fresh = (i: number): boolean => down(i) && this.was[i] !== true;
    const intents: Intent[] = [];
    let x = pad.axes[PAD_AXES.leftX] ?? 0;
    let y = pad.axes[PAD_AXES.leftY] ?? 0;
    let len = Math.sqrt(x * x + y * y);
    if (len < dead) { x = 0; y = 0; len = 0; } else if (len > 1) { x /= len; y /= len; len = 1; }
    if (len === 0) {
      x = (down(PAD.right) ? 1 : 0) - (down(PAD.left) ? 1 : 0);
      y = (down(PAD.down) ? 1 : 0) - (down(PAD.up) ? 1 : 0);
      const d = Math.sqrt(x * x + y * y);
      if (d > 0) { x /= d; y /= d; }
    }
    const active = len > 0 || pad.buttons.some((b) => b.pressed);
    const ax = pad.axes[PAD_AXES.rightX] ?? 0;
    const ay = pad.axes[PAD_AXES.rightY] ?? 0;
    const aim = Math.sqrt(ax * ax + ay * ay) < dead ? { x: 0, y: 0 } : { x: ax, y: ay };
    if (this.back) {
      // A controller that comes back: a button or a lean held at that moment is no press and no focus step until
      // it has been at rest (the lead's ruling of Dec 2, 11:18 PM MT). It still steers: a hold is a hold.
      this.back = false;
      this.stickWas = len > 0 ? 1 : 0;
      this.was = pad.buttons.map((b) => b.pressed);
      return { steer: { x: Math.round(x * STEER_GRID), y: Math.round(y * STEER_GRID) }, aim, intents, active };
    }
    if (fresh(PAD.menu)) intents.push({ kind: 'pause' });
    if (fresh(PAD.b)) intents.push({ kind: ride ? 'pause' : 'back' });
    if (!ride) {
      if (fresh(PAD.a)) intents.push({ kind: 'confirm' });
      if (fresh(PAD.x)) intents.push({ kind: 'reroll' });
      if (fresh(PAD.y)) intents.push({ kind: 'banish' });
      if (fresh(PAD.lb)) intents.push(onPause ? { kind: 'tab', step: -1 } : { kind: 'hold' });
      if (fresh(PAD.rb)) intents.push(onPause ? { kind: 'tab', step: 1 } : { kind: 'skip' });
      // The turn of the figure on its plinth (l.264, l.265; l.295: "`LT` and `RT` step 45 deg left/right
      // (single-press ...)"): a fresh press, one step; which screen shows a plinth is the taker's (./intents).
      // PICK (l.295, "single-press digital"): a trigger is down when the standard mapping says its button is
      // `pressed`; no depth of the trigger is read, the plan and the data naming none for the turn.
      for (const way of TURN_WAYS) {
        const places = turnCaps(way, bindings?.controller, PLAN_KEYS.controller).map((cap) => padPlace(cap, bindings?.prompts));
        if (places.some((place) => place !== null && fresh(place))) intents.push({ kind: 'turn', step: way.step });
      }
      // The focus: the D-pad's fresh press, or the stick past the dead zone after it was at rest.
      const lean = Math.abs(x) >= Math.abs(y) ? Math.sign(x) : Math.sign(y);
      const pressed = fresh(PAD.right) || fresh(PAD.down) ? 1 : fresh(PAD.left) || fresh(PAD.up) ? -1 : 0;
      // Left and Right are told apart from Up and Down: a slider in focus takes them (GAME-PLAN-settings.md l.297).
      const sideways = fresh(PAD.right) || fresh(PAD.left);
      if (pressed !== 0) intents.push(sideways ? { kind: 'focus', step: pressed, across: true } : { kind: 'focus', step: pressed });
      else if (len > 0 && this.stickWas === 0 && lean !== 0) intents.push(Math.abs(x) >= Math.abs(y) ? { kind: 'focus', step: lean > 0 ? 1 : -1, across: true } : { kind: 'focus', step: lean > 0 ? 1 : -1 });
    }
    // The stick's rest is kept through the ride too (game-plan/GAME-PLAN-settings.md l.281: "D-pad or Left Stick
    // (neutral-reset)"): a stick that was leaning when a screen opened moves no focus until it has been at rest.
    this.stickWas = len > 0 ? 1 : 0;
    this.was = pad.buttons.map((b) => b.pressed);
    return { steer: { x: Math.round(x * STEER_GRID), y: Math.round(y * STEER_GRID) }, aim, intents, active };
  }
  /** The controller went away: nothing is held any more, and what is held when it comes back is not fresh. */
  forget(): void { this.was = []; this.stickWas = 0; this.back = true; }
}
