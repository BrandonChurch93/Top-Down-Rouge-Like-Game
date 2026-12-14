// The controller: the standard mapping of the Gamepad API read once per step, into steering and intents
// (game-plan/GAME-PLAN-settings.md l.276 to l.295, Xbox labels). A button is an intent on its fresh press only.
// The buttons of the rows of the controller's list of Remap keys (l.309) are read from what the app holds of
// them and, for a row it holds nothing of, from the plan's own tables.
import { planTable, proseNumber, settingNumber } from '../../data/index';
import { STEER_GRID } from '../../sim/contract/index';
import type { Bindings, Keys } from '../../ui/binders/remap_keys';
import { settingRow } from '../../ui/settings-rows';
import type { Intent } from './intents';
import { PLAN_KEYS, PLAN_MAP, QUICKS, ROW, TURN_WAYS, bound, capsIn, planKeyRows } from './keyboard';
import { stickSteer } from './stick-tilt';
import type { StickRamp } from './stick-tilt';
import type { ReadSetting } from './touch';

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
 * The faces of the right cluster by where they sit (W3C Gamepad, "Standard Gamepad": buttons[0] the bottom
 * button of the right cluster, [1] the right, [2] the left, [3] the top), by the words the plan's cells name
 * them with (l.258 to l.261, the Nintendo's column: "`A` (east face)").
 */
const FACE: Readonly<Record<string, number>> = { south: PAD.a, east: PAD.b, west: PAD.x, north: PAD.y };
/** How a cell of the plan's table of the logical actions names the face its button sits on. */
const PLAN_FACE = /\((\w+) face\)/;
/**
 * The place of a row of the plan's table of the logical actions in a column of it: the face the cell names,
 * where it names one, else the place of the row's Xbox label (l.269). l.268: "with `gamepad_prompts = nintendo`
 * the button marked `A` (east face) confirms and the button marked `B` (south face) goes back, as on Nintendo's
 * own systems; Secondary and Tertiary keep their places (west `Y`, north `X`)"; game-plan/rulings/LR511.md (x)
 * (14): "a browser's standard mapping reports the south button first".
 */
function rowPlace(row: readonly string[], column: number, xboxAt: number): number | null {
  const face = PLAN_FACE.exec(row[column] ?? '')?.[1];
  if (face !== undefined && FACE[face] !== undefined) return FACE[face];
  return LABEL[capsIn(row[xboxAt])[0] ?? ''] ?? null;
}
/**
 * The place of the button whose cap bears a word, in the family of caps the app holds (`gamepad_prompts`, as
 * resolved: src/ui/binders/remap_keys.ts, `Bindings.prompts`); null for a word no button bears. A word of
 * another family than the Xbox's is the plan's own row read across (l.256 to l.266): the PlayStation's `L2`
 * is the row's `LT`; a word whose cell names its face is on that face (`rowPlace`: the Nintendo's `A`, east). PICK (GAME-PLAN-settings.md l.269, the Xbox labels "stand for the logical controller
 * buttons"): with no family named, the Xbox's labels are read first and then any family's.
 */
export function padPlace(cap: string, family?: string): number | null {
  const xbox = planKeyRows(PLAN_KEYS.controller);
  const word = FACE_MARKS[cap] ?? cap;
  const across = (column: number): number | null => {
    const row = column < 0 || column === xbox.at ? undefined : xbox.rows.find((r) => capsIn(r[column])[0] === word);
    return row === undefined ? null : rowPlace(row, column, xbox.at);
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
  const word = capsIn(xbox.rows.find((r) => rowPlace(r, column, xbox.at) === place)?.[column])[0];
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

/** The two rows of the plan's table of the logical actions whose buttons stay fixed (l.258, l.259; l.309: "`A` and `B` stay fixed"). */
const PLAN_FIXED = { confirm: 'Confirm', back: 'Back' } as const;
const FIXED = new Map<string, { confirm: number; back: number }>();
/**
 * THE FIXED TWO: the places of Confirm's button and of Back's in a family of caps (none named: the Xbox's,
 * l.269), read from the plan's table: the south and the east face, and in the Nintendo's family the east and
 * the south (l.268, `rowPlace`). The reader says Confirm's with each Confirm, for its lift on a card (`PadRead.by`).
 */
export function fixedPlaces(family?: string): { confirm: number; back: number } {
  const known = FIXED.get(family ?? '');
  if (known !== undefined) return known;
  const xbox = planKeyRows(PLAN_KEYS.controller);
  const column = family === undefined ? -1 : planKeyRows(family).at;
  const at = (action: string, own: number): number => {
    const row = xbox.rows.find((r) => r[0] === action);
    return (row === undefined ? null : rowPlace(row, column < 0 ? xbox.at : column, xbox.at)) ?? own;
  };
  const places = { confirm: at(PLAN_FIXED.confirm, PAD.a), back: at(PLAN_FIXED.back, PAD.b) };
  FIXED.set(family ?? '', places);
  return places;
}

/** The setting of the row Button prompts (game-plan/GAME-PLAN-settings.md l.54). */
export const GAMEPAD_PROMPTS = 'gamepad_prompts';
const PROMPTS = GAMEPAD_PROMPTS;
/** The plan's table of the settings (l.28 to l.58), as src/data carries it: the heads of two of its columns, and how the row's cell names the family `auto` falls back to (l.54: "falls back to `xbox`"). */
const PLAN_SETTINGS = { name: 'Setting name', changes: 'What it changes', fallback: /falls back to `([^`]+)`/ } as const;
/** The word of a family as the head of its column of the plan's table of the logical actions writes it ("PlayStation (`playstation`)"). */
function familyOf(head: string): string | undefined {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header[0] === PLAN_KEYS.action && t.header.includes(PLAN_KEYS.keyboard));
  return capsIn(table?.header.find((h) => h.startsWith(head)))[0];
}
/**
 * The makers of the controllers whose caps are not the Xbox's, as a browser's word of a controller tells them
 * (W3C Gamepad, `Gamepad.id`: "the exact format ... is left unspecified"): the number the USB Implementers
 * Forum gave the maker (054c Sony Corp., 057e Nintendo Co., Ltd: the USB ID Repository), which Chrome writes
 * as `Vendor: 054c` and Firefox at the head of the word (`054c-09cc-...`), and the names their controllers
 * bear; and the head of the family's column of the plan's table (l.256). Numbers and names of the world's
 * controllers, none of the game's.
 * PICK (l.54: "`auto` reads the connected pad and falls back to `xbox`"; no line says what of the pad is
 * read): the maker, by these two; any other controller, and one of no word, is the fallback's.
 */
const MAKERS: readonly { vendor: string; names: RegExp; head: string }[] = [
  { vendor: '054c', names: /sony|playstation|dualshock|dualsense/i, head: 'PlayStation' },
  { vendor: '057e', names: /nintendo|joy-?con/i, head: 'Nintendo' },
];
/** The maker's number in a browser's word of a controller, four hexadecimal figures; undefined where the word bears none. */
function vendorOf(padId: string): string | undefined {
  const found = /vendor:?\s*([0-9a-f]{1,4})(?![0-9a-f])/i.exec(padId)?.[1] ?? /^\s*([0-9a-f]{1,4})-[0-9a-f]{1,4}-/i.exec(padId)?.[1];
  return found === undefined ? undefined : found.toLowerCase().padStart(MAKERS[0]!.vendor.length, '0');
}
let fallbackFamily: string | undefined;
/** The family `auto` falls back to: the one the row's own cell names (l.54), else the first column's of the plan's table (the Xbox's, l.269). */
function planFallback(): string {
  if (fallbackFamily !== undefined) return fallbackFamily;
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.includes(PLAN_SETTINGS.name) && t.header.includes(PLAN_SETTINGS.changes));
  const cell = table?.rows.find((r) => capsIn(r[table.header.indexOf(PLAN_SETTINGS.name)])[0] === PROMPTS)?.[table.header.indexOf(PLAN_SETTINGS.changes)];
  fallbackFamily = PLAN_SETTINGS.fallback.exec(cell ?? '')?.[1] ?? familyOf(PLAN_KEYS.controller) ?? '';
  return fallbackFamily;
}
/**
 * THE FAMILY OF THE CONTROLLER'S CAPS, resolved (l.54; src/ui/binders/remap_keys.ts, `Bindings.prompts`): the
 * family the setting names; where the setting is the row's default (`auto`: it "reads the connected pad and
 * falls back to `xbox`") or no choice of the row, the family of the maker of the controller attached (`padId`:
 * the browser's word of it, `Gamepad.id`; `MAKERS`), else the fallback.
 */
export function promptsFamily(setting: string, padId?: string): string {
  const row = settingRow(PROMPTS);
  const choices = row?.kind === 'choice' ? row.choices : [];
  if (setting !== String(row?.default ?? '') && choices.includes(setting)) return setting;
  const vendor = padId === undefined ? undefined : vendorOf(padId);
  const maker = padId === undefined ? undefined : MAKERS.find((m) => (vendor !== undefined ? m.vendor === vendor : m.names.test(padId)));
  const family = maker === undefined ? undefined : familyOf(maker.head);
  return family !== undefined && choices.includes(family) ? family : planFallback();
}

/** The buttons of a list by the words of another family: each button by its place (`padPlace`, `padCap`); a word no button bears is kept. */
function recap(keys: Keys, from: string | undefined, to: string | undefined): Keys {
  const out: Record<string, (string | null)[]> = {};
  for (const [action, caps] of Object.entries(keys)) out[action] = caps.map((cap) => {
    const place = cap === null ? null : padPlace(cap, from);
    return place === null ? cap : padCap(place, to) ?? cap;
  });
  return out;
}
let heldWas: { of: Bindings; family: string; held: Bindings } | null = null;
/**
 * WHAT THE APP HANDS OF THE BINDINGS, in a family of caps: the family named (`prompts`), and the buttons the
 * player set by that family's words. The app keeps the buttons by the Xbox labels, which "stand for the logical
 * controller buttons" (l.269): a word alone is not a button (the Nintendo's `X` is the north face and the
 * Xbox's the west), so a button set under one family is the same button, by its own word, under another.
 * PICK (game-plan/GAME-PLAN-settings.md l.54 and l.309 say nothing of a button set before the family of caps
 * is changed): the button stays, its word changes.
 */
export function heldIn(bindings: Bindings, family: string): Bindings {
  if (heldWas !== null && heldWas.of === bindings && heldWas.family === family) return heldWas.held;
  const held: Bindings = { ...bindings, ...(bindings.controller === undefined ? {} : { controller: recap(bindings.controller, undefined, family) }), prompts: family };
  heldWas = { of: bindings, family, held };
  return held;
}
/**
 * A button set on a slot of the controller's list (l.309; the swap of l.307: ./keyboard, `bound`), by the word
 * of its cap in a family: the buttons the app keeps after it, by the Xbox labels (`heldIn`). The first button
 * set starts from the rows' own buttons (`ownButtons`).
 */
export function boundButton(kept: Keys | undefined, family: string, action: string, slot: number, key: string): Keys {
  return recap(bound(kept === undefined ? ownButtons(family) : recap(kept, undefined, family), action, slot, key), family, undefined);
}

/** The setting of the row Controller dead zone (GAME-PLAN-settings.md l.52). */
const DEAD_ZONE = 'gamepad_deadzone';
/** The lean at which a stick of the controller reaches the full tilt, and the full tilt itself (BALANCE-feel.md l.261, l.513). */
const FULL_TILT = settingNumber('steer_full_tilt');
/** The lean at which a stick of the controller reaches the whole tilt: the plan's outer saturation (BALANCE-feel.md l.281), the data's value of the prose. */
const OUTER_SATURATION = proseNumber('gamepad_outer_saturation');
/** `id`: the browser's word of the controller (W3C Gamepad, `Gamepad.id`), where the page hands it. */
export interface PadLike { connected: boolean; axes: readonly number[]; buttons: readonly { pressed: boolean }[]; id?: string }

/**
 * THE WORD A BUTTON'S PRESS WAITS UNDER FOR ITS LIFT (src/app/lift-choice.ts, `source`: "the key's code or the
 * button's name"): a button by its place, each its own word. kit/addenda/037-level-up-is-a-moment.md l.112,
 * rule 10, and the lead's ruling of Dec 7, 2026, 3:33 AM MT: "A key chooses at its lift, on the card that had
 * the focus at its press ... The same for a controller button": the button that was pressed, so a press waits
 * under its own button's word and is lifted by that button alone (`PadRead.by`, `PadRead.lifted`).
 */
export const padSource = (place: number): string => `pad.${place}`;
/** Every word a press of the controller may wait under: the page drops them all when the controller goes. */
export const PAD_SOURCES: readonly string[] = Object.values(PAD).map(padSource);

/**
 * `aim`: the right stick's lean after the dead zone, nothing inside it (BALANCE-feel.md l.281: the radial dead zone "on both sticks"); the page's facing reads it (src/app/inputs/face.ts).
 * `by`: for each intent, in the intents' order, the place of the button that said it where it is one whose
 * press may wait for its lift on a card of a hand (Confirm; a quick pick set on a button), else null.
 * `lifted`: the places of the buttons that were down at the reading before and are up at this one, on any
 * ground: the lift the page chooses at (`padSource`). A button down when the controller came back is told
 * when it lifts; one that was down when the controller went is told by nobody (the page drops `PAD_SOURCES`).
 */
export interface PadRead { steer: { x: number; y: number }; aim: { x: number; y: number }; intents: Intent[]; active: boolean; by: (number | null)[]; lifted: number[] }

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
   * `setting`: the player's settings, by the touch stick's own door (./touch `ReadSetting`): the app hands the
   * store's, so that the dead zone of both sticks is the one the Settings' row Controller dead zone holds
   * (GAME-PLAN-settings.md l.52: "Radial dead zone on both controller sticks", 0.05 to 0.35, device local;
   * floor reader 7's fault 48, row O3151: the reader took the data's start value, and the row changed nothing).
   * Absent: the data's own start value, as a reader made by a test stands.
   */
  constructor(private readonly setting: ReadSetting = () => settingNumber(DEAD_ZONE)) {}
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
    const dead = Number(this.setting(DEAD_ZONE));
    const down = (i: number): boolean => pad.buttons[i]?.pressed === true;
    const fresh = (i: number): boolean => down(i) && this.was[i] !== true;
    const family = bindings?.prompts;
    /** Confirm's button and Back's, fixed (l.309), on the faces the family gives them (l.268; `fixedPlaces`). */
    const { confirm, back } = fixedPlaces(family);
    /** A fresh press of a button of a row: the ones the app holds of it (a slot may hold none), else the row's own. */
    const playedBy = (action: string): number | null => {
      for (const cap of bindings?.controller?.[action] ?? ownButtons(family)[action] ?? []) {
        const place = cap === null ? null : padPlace(cap, family);
        if (place !== null && fresh(place)) return place;
      }
      return null;
    };
    const plays = (action: string): boolean => playedBy(action) !== null;
    const intents: Intent[] = [];
    /** The button that said an intent whose press may wait for its lift (`PadRead.by`). */
    const saidBy = new Map<Intent, number>();
    const waits = (intent: Intent, place: number): void => { saidBy.set(intent, place); intents.push(intent); };
    const lifted = this.was.flatMap((was, i) => (was && !down(i) ? [i] : []));
    let x = pad.axes[PAD_AXES.leftX] ?? 0;
    let y = pad.axes[PAD_AXES.leftY] ?? 0;
    // THE TILT OF A STICK, one rule for both sticks and for the touch stick (./stick-tilt; the lead's ruling of
    // Dec 11, 2026, 11:57 AM MT, row O3153, floor reader 7's fault 49; BALANCE-feel.md l.281: "radial scaled
    // dead zone ... (outer saturation ...) on both sticks"; l.261 and l.513): nothing inside the dead zone, from
    // nothing at its edge in a line to `steer_full_tilt` at a lean of `steer_full_tilt`, from there in a line to
    // the whole tilt at the outer saturation, up to the grid. The rider's curve makes the speed of the tilt
    // (src/sim/rider/index.ts `speedShareOfTilt`).
    const ramp: StickRamp = { dead, full: FULL_TILT, whole: OUTER_SATURATION, fullTilt: FULL_TILT };
    const tilt = stickSteer(x, y, ramp);
    x = tilt.x / STEER_GRID;
    y = tilt.y / STEER_GRID;
    const len = Math.sqrt(x * x + y * y);
    if (len === 0) {
      x = (down(PAD.right) ? 1 : 0) - (down(PAD.left) ? 1 : 0);
      y = (down(PAD.down) ? 1 : 0) - (down(PAD.up) ? 1 : 0);
      const d = Math.sqrt(x * x + y * y);
      if (d > 0) { x /= d; y /= d; }
    }
    const active = len > 0 || pad.buttons.some((b) => b.pressed);
    const ax = pad.axes[PAD_AXES.rightX] ?? 0;
    const ay = pad.axes[PAD_AXES.rightY] ?? 0;
    /** The right stick by the same function (clause (f) of the ruling): its tilt, as shares of the whole. */
    const aimed = stickSteer(ax, ay, ramp);
    const aim = { x: aimed.x / STEER_GRID, y: aimed.y / STEER_GRID };
    if (this.back) {
      // A controller that comes back: a button or a lean held at that moment is no press and no focus step until
      // it has been at rest (the lead's ruling of Dec 2, 11:18 PM MT). It still steers: a hold is a hold.
      this.back = false;
      this.stickWas = len > 0 ? 1 : 0;
      this.was = pad.buttons.map((b) => b.pressed);
      return { steer: { x: Math.round(x * STEER_GRID), y: Math.round(y * STEER_GRID) }, aim, intents, active, by: [], lifted };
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
      const fixed: readonly number[] = [confirm, back, PAD.up, PAD.down, PAD.left, PAD.right];
      if (fresh(back)) intents.push({ kind: 'back' });
      else if (fresh(confirm)) intents.push({ kind: 'confirm' });
      else {
        const key = pad.buttons.map((_, i) => (fixed.includes(i) || !fresh(i) ? null : padCap(i, family))).find((cap) => cap !== null);
        if (key !== undefined && key !== null) intents.push({ kind: 'heard', key, from: 'controller' });
      }
      focus();
    } else {
      const pauses = plays(ROW.pause), opens = !ride && plays(ROW.openSettings);
      if (opens) intents.push(pauses ? { kind: 'settings', pause: true } : { kind: 'settings' });
      else if (pauses) intents.push({ kind: 'pause' });
      if (fresh(back)) intents.push({ kind: ride ? 'pause' : 'back' });
    }
    if (!ride && !listen) {
      if (fresh(confirm)) waits({ kind: 'confirm' }, confirm);
      QUICKS.forEach((row, position) => { const place = playedBy(row); if (place !== null) waits({ kind: 'quick', position }, place); });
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
    return { steer: { x: Math.round(x * STEER_GRID), y: Math.round(y * STEER_GRID) }, aim, intents, active, by: intents.map((i) => saidBy.get(i) ?? null), lifted };
  }
  /** The controller went away: nothing is held any more, and what is held when it comes back is not fresh. */
  forget(): void { this.was = []; this.stickWas = 0; this.back = true; }
}
