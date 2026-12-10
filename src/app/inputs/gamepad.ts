// The controller: the standard mapping of the Gamepad API read once per step, into steering and intents
// (game-plan/GAME-PLAN-settings.md l.276 to l.295, Xbox labels). A button is an intent on its fresh press only.
// The buttons of the rows of the controller's list of Remap keys (l.309) are read from what the app holds of
// them and, for a row it holds nothing of, from the plan's own tables.
import { planTable, settingNumber } from '../../data/index';
import { STEER_GRID } from '../../sim/contract/index';
import type { Bindings, Keys } from '../../ui/binders/remap_keys';
import type { Intent } from './intents';
import { PLAN_KEYS, PLAN_MAP, QUICKS, ROW, TURN_WAYS, capsIn, planKeyRows } from './keyboard';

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

/**
 * The word of the cap a button bears, by its place, in a family of caps: what `padPlace` reads, read back. The
 * Xbox label where no family is named or the family has no column in the plan's table; a PlayStation face by
 * the mark its composed cap bears. Null for a place the plan gives no label (l.269): a button no cap shows.
 */
export function padCap(place: number, family?: string): string | null {
  const label = Object.entries(LABEL).find(([, at]) => at === place)?.[0];
  if (label === undefined) return null;
  const xbox = planKeyRows(PLAN_KEYS.controller);
  const column = family === undefined ? -1 : planKeyRows(family).at;
  if (column < 0 || column === xbox.at) return label;
  const word = capsIn(xbox.rows.find((r) => capsIn(r[xbox.at])[0] === label)?.[column])[0];
  if (word === undefined) return label;
  return Object.entries(FACE_MARKS).find(([, name]) => name === word)?.[0] ?? word;
}

/**
 * The rows of the controller's list the plan's table of the logical actions names a button of (l.260 to l.263,
 * l.266), each by the words its row of that table is told by: `Hold` is the row "Previous tab / Hold".
 */
const PLAN_ROW: Readonly<Record<string, string>> = {
  [ROW.pause]: 'Pause', [ROW.reroll]: 'Reroll', [ROW.banish]: 'Banish', [ROW.hold]: 'Hold', [ROW.skip]: 'Skip', [ROW.previousTab]: 'Previous tab', [ROW.nextTab]: 'Next tab',
};
/** The plan's table of the default map (l.276 to l.295): the head of its controller's column, the words of the action of the row of the Title and Main (l.291), and how that row's cell names the button that opens the Settings. */
const PLAN_OPENS = { controller: 'Controller', action: 'open Settings', cell: /`([^`]+)` opens Settings/ } as const;
/** The Xbox label of the button that opens the Settings on the Title and on Main (l.291: "`Menu` opens Settings"), read from the data. */
function planOpens(): string | undefined {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.includes(PLAN_MAP.action) && t.header.includes(PLAN_MAP.keyboard));
  const row = table?.rows.find((r) => r[table.header.indexOf(PLAN_MAP.action)]?.includes(PLAN_OPENS.action) === true);
  return PLAN_OPENS.cell.exec(row?.[table!.header.findIndex((h) => h.startsWith(PLAN_OPENS.controller))] ?? '')?.[1];
}
const OWN_BUTTONS = new Map<string, Keys>();
/**
 * THE ROWS' OWN BUTTONS: the button each row of the controller's list has with nothing set (l.309: "the same
 * actions less the four Move rows, one slot each"), by the word of its cap in a family of caps (none named: the
 * Xbox labels, l.269), as the composed lists bear them (tests/app/remap-pad-played.test.ts holds every row to
 * the caps of every composed list). What the list shows, and what a first button set starts from.
 * Read from the plan as src/data carries it: the table of the logical actions (l.256 to l.266) for Pause, the
 * hand's four tools, the tabs and the turn; the default map's row of the Title and Main (l.291) for Open
 * Settings; the quick picks have no button (l.281 names keys alone).
 */
export function ownButtons(family?: string): Keys {
  const known = OWN_BUTTONS.get(family ?? '');
  if (known !== undefined) return known;
  const xbox = planKeyRows(PLAN_KEYS.controller);
  const cap = (label: string | undefined): string | null => (label === undefined || LABEL[label] === undefined ? null : padCap(LABEL[label], family));
  const of = (head: string): (string | null)[] => [cap(capsIn(xbox.rows.find((r) => r[0]?.includes(head) === true)?.[xbox.at])[0])];
  const keys: Record<string, (string | null)[]> = {};
  for (const [action, head] of Object.entries(PLAN_ROW)) keys[action] = of(head);
  for (const quick of QUICKS) keys[quick] = [null];
  for (const way of TURN_WAYS) keys[way.action] = of(way.plan);
  keys[ROW.openSettings] = [cap(planOpens())];
  OWN_BUTTONS.set(family ?? '', keys);
  return keys;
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
   * `bindings`: what the app holds of the buttons the player set (Remap keys) and of the family of the caps;
   * absent, or a row it does not name: the row's own button (`ownButtons`).
   * `listen`: a slot of Remap keys listens (l.309, "Press a button, or B to cancel"): the next button that
   * bears a cap is the slot's, handed by the word of its cap in the family held.
   *
   * WHAT STAYS FIXED (l.309: "the sticks, the D-pad, `A` and `B` stay fixed"; "controller `A` Confirm and `B`
   * Back stay fixed in menus"): `A` confirms and `B` is the way back off the ride, whatever listens and
   * whatever a row holds; on the ride `B` pauses as it did (l.280, "`Menu` or `B`"; the row Pause holds the
   * other one). Neither is handed to a slot, nor the D-pad; the sticks are no buttons.
   * PICK (l.309 names no list of the buttons a slot may take): a button is handed where the plan gives its
   * place a label (l.269; `padCap`), so the cap shows a word the plan writes; any other button of the
   * controller is handed to no slot, and the prompt stays.
   * PICK (l.266 and l.291: the plan gives `Menu` to Pause and to Open Settings; the list bears it on both
   * rows): a button that is both rows' says the two in one intent, and the taker knows which the screen takes
   * (./intents, `settings`). Open Settings is read off the ride alone.
   * PICK (l.281 gives the controller no quick pick; the list's three rows are empty): a button set on one says
   * the quick pick off the ride; the hand alone takes it (./intents).
   */
  read(pad: PadLike, ride: boolean, onPause: boolean, bindings?: Bindings, listen = false): PadRead {
    const dead = settingNumber('gamepad_deadzone');
    const down = (i: number): boolean => pad.buttons[i]?.pressed === true;
    const fresh = (i: number): boolean => down(i) && this.was[i] !== true;
    const family = bindings?.prompts;
    /** A fresh press of a button of a row: the ones the app holds of it (a slot may hold none), else the row's own. */
    const plays = (action: string): boolean => (bindings?.controller?.[action] ?? ownButtons(family)[action] ?? []).some((cap) => {
      const place = cap === null ? null : padPlace(cap, family);
      return place !== null && fresh(place);
    });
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
    // The focus: the D-pad's fresh press, or the stick past the dead zone after it was at rest.
    const focus = (): void => {
      const lean = Math.abs(x) >= Math.abs(y) ? Math.sign(x) : Math.sign(y);
      const pressed = fresh(PAD.right) || fresh(PAD.down) ? 1 : fresh(PAD.left) || fresh(PAD.up) ? -1 : 0;
      // Left and Right are told apart from Up and Down: a slider in focus takes them (GAME-PLAN-settings.md l.297).
      const sideways = fresh(PAD.right) || fresh(PAD.left);
      if (pressed !== 0) intents.push(sideways ? { kind: 'focus', step: pressed, across: true } : { kind: 'focus', step: pressed });
      else if (len > 0 && this.stickWas === 0 && lean !== 0) intents.push(Math.abs(x) >= Math.abs(y) ? { kind: 'focus', step: lean > 0 ? 1 : -1, across: true } : { kind: 'focus', step: lean > 0 ? 1 : -1 });
    };
    if (listen) {
      // l.309: `B` cancels the capture and `A` confirms; the first other button that bears a cap is the slot's.
      const fixed: readonly number[] = [PAD.a, PAD.b, PAD.up, PAD.down, PAD.left, PAD.right];
      if (fresh(PAD.b)) intents.push({ kind: 'back' });
      else if (fresh(PAD.a)) intents.push({ kind: 'confirm' });
      else {
        const key = pad.buttons.map((_, i) => (fixed.includes(i) || !fresh(i) ? null : padCap(i, family))).find((cap) => cap !== null);
        if (key !== undefined && key !== null) intents.push({ kind: 'heard', key });
      }
      focus();
    } else {
      const pauses = plays(ROW.pause), opens = !ride && plays(ROW.openSettings);
      if (opens) intents.push(pauses ? { kind: 'settings', pause: true } : { kind: 'settings' });
      else if (pauses) intents.push({ kind: 'pause' });
      if (fresh(PAD.b)) intents.push({ kind: ride ? 'pause' : 'back' });
    }
    if (!ride && !listen) {
      if (fresh(PAD.a)) intents.push({ kind: 'confirm' });
      QUICKS.forEach((row, position) => { if (plays(row)) intents.push({ kind: 'quick', position }); });
      if (plays(ROW.reroll)) intents.push({ kind: 'reroll' });
      if (plays(ROW.banish)) intents.push({ kind: 'banish' });
      // The shoulders' two rows a way (l.262, l.263): the tabs where the screen has them, the hand's tools elsewhere.
      if (onPause ? plays(ROW.previousTab) : plays(ROW.hold)) intents.push(onPause ? { kind: 'tab', step: -1 } : { kind: 'hold' });
      if (onPause ? plays(ROW.nextTab) : plays(ROW.skip)) intents.push(onPause ? { kind: 'tab', step: 1 } : { kind: 'skip' });
      // The turn of the figure on its plinth (l.264, l.265; l.295: "`LT` and `RT` step 45 deg left/right
      // (single-press ...)"): a fresh press, one step; which screen shows a plinth is the taker's (./intents).
      // PICK (l.295, "single-press digital"): a trigger is down when the standard mapping says its button is
      // `pressed`; no depth of the trigger is read, the plan and the data naming none for the turn.
      for (const way of TURN_WAYS) if (plays(way.action)) intents.push({ kind: 'turn', step: way.step });
      focus();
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
