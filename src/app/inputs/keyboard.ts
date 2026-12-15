// The keyboard: which key steers and which key is which intent (game-plan/GAME-PLAN-settings.md l.276 to
// l.295, the default map), read from what the app holds of the keys the player set (Remap keys, l.303) and,
// for a row it holds nothing of, from the row's own keys. Steering with two opposite keys down follows
// keyboard_socd_mode.
import { planTable, settingWord } from '../../data/index';
import { STEER_GRID } from '../../sim/contract/index';
import type { Bindings, Keys } from '../../ui/binders/remap_keys';
import type { Intent } from './intents';

type Dir = 'up' | 'down' | 'left' | 'right';

/** The four rows of the list that steer (l.278, l.303: Move Up, Move Down, Move Left, Move Right), and the way of each. */
const MOVES: readonly { action: string; dir: Dir }[] = [
  { action: 'move_up', dir: 'up' }, { action: 'move_down', dir: 'down' }, { action: 'move_left', dir: 'left' }, { action: 'move_right', dir: 'right' },
];
/** The three rows of the quick pick (l.281, l.303), in the order of the hand's places. */
export const QUICKS = ['quick_pick_1', 'quick_pick_2', 'quick_pick_3'] as const;
/** The rows of the list the readers of the intents play beside them (this file and ./gamepad), by the names the Remap view's rows bear (`menu.remap.<action>`). */
export const ROW = { pause: 'pause', reroll: 'reroll', banish: 'banish', hold: 'hold', skip: 'skip', previousTab: 'previous_tab', nextTab: 'next_tab', openSettings: 'open_settings' } as const;

/**
 * The two ways of the turn of the figure on its plinth (game-plan/GAME-PLAN-settings.md l.264, l.265; l.295, the
 * row "Store, Outfitter, Loadout, Stable | Turn the plinth"): the step of each, its action as the Remap view's
 * rows name it (`menu.remap.<action>`, src/ui/binders/remap_keys.ts) and the head of its row in the plan's table.
 */
export const TURN_WAYS = [
  { step: -1, action: 'turn_plinth_left', plan: 'Turn plinth left' },
  { step: 1, action: 'turn_plinth_right', plan: 'Turn plinth right' },
] as const;
export type TurnWay = (typeof TURN_WAYS)[number];

/** The plan's table of the logical actions (l.256 to l.266), as src/data carries it: the heads of its columns. */
export const PLAN_KEYS = { action: 'Logical action', keyboard: 'Keyboard default', controller: 'Xbox' } as const;
/** A key or a button as a cell of the plan writes it. */
const PLAN_CAP = /`([^`]+)`/g;
/** The words a cell of the plan writes as keys. */
export const capsIn = (cell: string | undefined): string[] => [...(cell ?? '').matchAll(PLAN_CAP)].map((m) => m[1]!);
/** The rows of the plan's table of the logical actions and the place of a column in them, by the head its header begins with or holds; no rows where the table is not there. */
export function planKeyRows(column: string): { rows: readonly string[][]; at: number } {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header[0] === PLAN_KEYS.action && t.header.includes(PLAN_KEYS.keyboard));
  return { rows: table?.rows ?? [], at: table?.header.findIndex((h) => h.startsWith(column) || h.includes(`\`${column}\``)) ?? -1 };
}
/** The keys or the buttons the plan gives an action in a column: the default of that action. */
export function planCaps(action: string, column: string): string[] {
  const { rows, at } = planKeyRows(column);
  return capsIn(rows.find((r) => r[0]?.startsWith(action) === true)?.[at]);
}
/** The plan's table of the default map (l.276 to l.295), as src/data carries it: the heads of two of its columns, and the action of the turn's row (l.295). */
export const PLAN_MAP = { action: 'Action', keyboard: 'Keyboard and Mouse', turn: 'Turn the plinth' } as const;
/**
 * The second keys of a way of the turn: l.295's cell of the keyboard, "`[` and `]` (or `J` and `L`) step 45
 * deg left/right", read from the data (the lender's word of Dec 10, 2026, 2:31 AM MT: "J and L are IN ... the
 * plan's rule stands as written"; the composed Remap keys list bears them on the rows' second slots).
 * PICK (game-plan/GAME-PLAN-settings.md l.295; the table of l.256 names one key a way and no second): the
 * cell names its keys pair after pair, each pair in the order of its own words, "left/right"; it is read
 * only where it opens with the two keys of l.264 and l.265 in that order, and only for words a key bears.
 */
export function planSecondCaps(way: TurnWay): string[] {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.includes(PLAN_MAP.action) && t.header.includes(PLAN_MAP.keyboard));
  if (table === undefined) return [];
  const caps = capsIn(table.rows.find((r) => r[table.header.indexOf(PLAN_MAP.action)] === PLAN_MAP.turn)?.[table.header.indexOf(PLAN_MAP.keyboard)]);
  const ways = TURN_WAYS.length;
  if (!TURN_WAYS.every((w, i) => caps[i] !== undefined && caps[i] === planCaps(w.plan, PLAN_KEYS.keyboard)[0])) return [];
  return caps.filter((cap, i) => i >= ways && i % ways === TURN_WAYS.indexOf(way) && capCode(cap) !== null);
}
/**
 * The caps that turn a way on a device: the ones the app holds of the action (Remap keys: a slot may hold
 * none), else the plan's own: the key or the button of the table of l.256 and, on the keyboard, the second
 * key of l.295.
 */
export function turnCaps(way: TurnWay, held: Keys | undefined, column: string): string[] {
  const own = held?.[way.action];
  if (own !== undefined) return own.filter((cap): cap is string => cap !== null);
  return [...planCaps(way.plan, column), ...(column === PLAN_KEYS.keyboard ? planSecondCaps(way) : [])];
}

/**
 * The keys whose cap bears a word that is no letter and no figure, by their `code` (W3C UI Events,
 * KeyboardEvent.code): the keyboard's own names, not the game's. The words are the caps' of the composed
 * Remap keys (src/ui/layouts/remap_keys; src/ui/binders/remap_keys.ts: "a key is the word its cap bears").
 * EIGHT KEYS OF THE MAIN BLOCK THAT BEAR A MARK, beside `[` and `]` (floor reader 7's fault 39 of Dec 11,
 * 2026: at "Press any key, or Esc to cancel", game-plan/GAME-PLAN-settings.md l.306, each of them was heard by
 * no slot and no word said why). PICK (l.301 says the plan owns the list of the keys a slot may take and
 * writes none; l.295 gives rows the marks `[` and `]`): each is its own mark, as on a US keyboard, where the
 * two brackets' words are from; no composed cap bears them, and the binder shows a key of one mark on the
 * square cap (src/ui/binders/remap_keys.ts `capFor`). THE MINUS IS NOT HERE: its mark is the word the
 * composed empty cap bears, so a slot holding it would read as a slot holding nothing (measured Dec 11, 2026,
 * 5:55 AM MT on the windows wide and ipad: the same word in the same colour, size and weight). The number
 * pad, the keys held with another (Shift, Ctrl, Alt), the F keys and the rest are not here either: which of
 * them a slot may take, and the minus, is the lead's to rule. To undo: the line of the eight out, and
 * tests/app/remap-hears-a-mark-key.test.ts with it.
 * RULED (the lead's fr7za of Dec 11, 2026, 6:20 AM MT, (3)): "Backspace, Delete, Home, End, Insert and the
 * number pads figures and marks are OPEN to you as the owner of the file, each only with a cap word of its own
 * (a figure of the number pad must not read as the figure of the top row)", the word to fit "the cap of the
 * slot at Text 100, 125 and 150 in the four windows by the cap styles own table". THE TWENTY ARE HERE. PICK
 * (the words): the five of the editing block bear the word a keyboard prints on them in full; a key of the
 * number pad bears `Num`, a space and its figure or its mark, so `Num 4` is not `4` and `Num -` is neither
 * the minus nor the empty cap. MEASURED Dec 11, 2026, 6:53 AM MT on the four windows at the three Text sizes
 * (walk 115, the words handed to a slot as a key heard, the cap the binder lays judged by the lint's rule of
 * fit): every one fits, with no character the table of widths lacks, and every one is narrower than
 * `PageDown`, the widest word a composed cap bears; tests/app/remap-hears-the-open-keys.test.ts holds it.
 * NEVER HERE, by the same ruling: the Enter of the number pad (it is Enter: `ENTERS`), Shift, Ctrl, Alt, the
 * Cmd or Windows key, CapsLock and the F keys; the minus waits on the keeper's row O3116. To undo: the three
 * lines of the twenty and `PAD_WORD` out, and that test with them.
 */
/** The word a cap of the number pad bears before its figure or its mark. */
const PAD_WORD = 'Num';
const NAMED_KEYS: Readonly<Record<string, string>> = {
  '[': 'BracketLeft', ']': 'BracketRight', Esc: 'Escape', Enter: 'Enter', Space: 'Space', Tab: 'Tab', PageUp: 'PageUp', PageDown: 'PageDown',
  '\u2191': 'ArrowUp', '\u2193': 'ArrowDown', '\u2190': 'ArrowLeft', '\u2192': 'ArrowRight',
  ',': 'Comma', '.': 'Period', '/': 'Slash', ';': 'Semicolon', "'": 'Quote', '\\': 'Backslash', '=': 'Equal', '`': 'Backquote',
  Backspace: 'Backspace', Delete: 'Delete', Home: 'Home', End: 'End', Insert: 'Insert',
  ...Object.fromEntries([...'0123456789'].map((figure) => [`${PAD_WORD} ${figure}`, `Numpad${figure}`])),
  [`${PAD_WORD} +`]: 'NumpadAdd', [`${PAD_WORD} -`]: 'NumpadSubtract', [`${PAD_WORD} *`]: 'NumpadMultiply', [`${PAD_WORD} /`]: 'NumpadDivide', [`${PAD_WORD} .`]: 'NumpadDecimal',
};
/** The `code` of the key that bears a cap's word: a letter and a figure are their own keys; null for a word no key bears. */
export function capCode(cap: string): string | null {
  if (/^[A-Za-z]$/.test(cap)) return `Key${cap.toUpperCase()}`;
  if (/^[0-9]$/.test(cap)) return `Digit${cap}`;
  return NAMED_KEYS[cap] ?? null;
}
/** The word of the cap a key bears, by its `code`: what `capCode` reads, read back; null for a key whose cap this file knows no word of. */
export function codeCap(code: string): string | null {
  const letter = /^Key([A-Z])$/.exec(code)?.[1] ?? /^Digit([0-9])$/.exec(code)?.[1];
  if (letter !== undefined) return letter;
  return Object.entries(NAMED_KEYS).find(([, named]) => named === code)?.[0] ?? null;
}

/**
 * THE ROWS' OWN KEYS: the keys each row of the keyboard's list has with nothing set (l.303, the seventeen
 * remappable actions "with primary and secondary key slots"; the default map, l.278 to l.291), slot by slot,
 * as the caps of the composed list bear them (src/ui/binders/remap_keys.ts: "an action or a device it does not
 * name shows the keys of the composed file (the plan's defaults)"). The turn's two rows are read from the
 * plan's tables (`ownKeys`, under).
 * PICK (no carried data names the default of each row: the plan's two tables write most of them inside
 * sentences, and the composed list is a layout the app loads late): the words are typed here, where the codes
 * of the same keys were typed before, and tests/app/remap-key-played.test.ts holds every row and every slot of
 * `ownKeys` to the caps of the composed list of every family that holds one.
 */
const OWN_KEYS: Keys = {
  move_up: ['W', '\u2191'], move_down: ['S', '\u2193'], move_left: ['A', '\u2190'], move_right: ['D', '\u2192'],
  [ROW.pause]: ['Esc', 'P'], [ROW.reroll]: ['R', null], [ROW.banish]: ['B', null], [ROW.hold]: ['H', null], [ROW.skip]: ['S', null],
  quick_pick_1: ['1', null], quick_pick_2: ['2', null], quick_pick_3: ['3', null],
  [ROW.previousTab]: ['Q', null], [ROW.nextTab]: ['E', null], [ROW.openSettings]: ['G', null],
};
/** The keyboard's rows with their own keys: what the list shows, and what a first key set starts from. */
export function ownKeys(): Keys {
  const keys: Record<string, readonly (string | null)[]> = { ...OWN_KEYS };
  for (const way of TURN_WAYS) keys[way.action] = turnCaps(way, undefined, PLAN_KEYS.keyboard);
  return keys;
}
/** The keys that play a row: the ones the app holds of it (a slot may hold none), else the row's own. */
function rowCaps(action: string, held: Keys | undefined): string[] {
  return (held?.[action] ?? ownKeys()[action] ?? []).filter((cap): cap is string => cap !== null);
}
/** True where a key, by its `code`, is one of a row's. */
const plays = (action: string, code: string, bindings: Bindings | undefined): boolean => rowCaps(action, bindings?.keyboard).some((cap) => capCode(cap) === code);

/**
 * The Move rows as the ways of the focus over the stops of the World Map (game-plan/GAME-PLAN-settings.md
 * l.292, "Arrows/`WASD` move stops"; floor reader 7's fault 41 of Dec 11, 2026): each row with the step its
 * own arrow gives (`keyIntent`: Up and Left a step back, Down and Right a step on, Left and Right `across`).
 * PICK (l.292 writes the four letters; the lender's word of Dec 10, 2026, 2:03 AM MT, "a remapped binding IS
 * read"): the keys are the Move rows' as the app holds them, so a player who moved Move to other keys moves
 * the stops with those. They are asked last on a page, after the turn, Open Settings and the tabs, so a key
 * the player gave one of those rows too still plays that row; the table of the grounds below is as it was
 * (the map and the view of a land hold no tab and no plinth). To undo: `MOVE_STOPS` and its lines in
 * `keyIntent` out, the word `stops` and its line out of ./intents, and
 * tests/app/map-stops-move-keys.test.ts with them.
 */
const MOVE_STOPS: readonly { action: string; step: 1 | -1; across: boolean }[] = [
  { action: 'move_up', step: -1, across: false }, { action: 'move_down', step: 1, across: false },
  { action: 'move_left', step: -1, across: true }, { action: 'move_right', step: 1, across: true },
];
/**
 * THE ENTERS: the Enter of the main block and the Enter of the number pad, by their `code` (W3C UI Events).
 * game-plan/GAME-PLAN-settings.md l.309, "`Enter` always confirms inside the Remap view", and the table of the
 * screens (l.278 to l.297) name the key by the word its cap bears, and both keys bear it; the lead's ruling
 * fr7za of Dec 11, 2026, 6:20 AM MT, (3), counts the two together: "Esc, Enter and the Enter of the number
 * pad (fixed, l.309)". Floor reader 7's fault 42: the second was heard by nothing.
 */
const ENTERS: readonly string[] = ['Enter', 'NumpadEnter'];
/** The space bar, by its `code`: Confirm's second key (l.256, "`Enter` / `Space`") where no row holds it. */
const SPACE = 'Space';
/** The arrows, by their `code`, each with the way it moves the focus off a ride where no row holds it (l.281, l.291). */
const ARROWS: Readonly<Record<string, { step: 1 | -1; across?: true }>> = {
  ArrowRight: { step: 1, across: true }, ArrowLeft: { step: -1, across: true }, ArrowDown: { step: 1 }, ArrowUp: { step: -1 },
};
/**
 * Page Up and Page Down, by their `code`, each with the way it pages a list (game-plan/GAME-PLAN-settings.md
 * l.296: "Arrows/`PageUp`/`PageDown` scroll"; the keeper's row O3110, floor reader 7's fault 40): -1 is up.
 */
const PAGES: Readonly<Record<string, 1 | -1>> = { PageDown: 1, PageUp: -1 };
/**
 * A screen's own use of a key off a ride that a row may hold (Space confirms, an arrow moves the focus): what
 * the key says where no row of the ground holds it, and the mark a row's intent bears when pressed on it.
 */
function own(code: string): { plain: Intent; mark: Pick<Intent, 'confirms' | 'moves'> } | null {
  if (code === SPACE) return { plain: { kind: 'confirm' }, mark: { confirms: true } };
  const way = ARROWS[code];
  return way === undefined ? null : { plain: { kind: 'focus', ...way }, mark: { moves: way } };
}
/**
 * THE KEYS HELD WITH ANOTHER, by their `code`, each side: Shift, Ctrl, Alt and the Cmd or Windows key (`OS` is
 * an older name of the last). Never the key of a slot (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (3)).
 */
const HELD_WITH = /^(Shift|Control|Alt|Meta|OS)(Left|Right)$/;
/**
 * THE BROWSER'S AND THE SYSTEM'S KEYS, by their `code` (W3C UI Events): the F keys ("which are the browsers",
 * the same ruling, (3)), the key that takes a picture of the screen, and the keys of a browser, of sound and
 * of power some keyboards bear. The Remap prompt gives them no intent, so the page prevents nothing of theirs.
 */
const NOT_THE_PAGES = /^(F[0-9]+|PrintScreen|Browser.+|Audio.+|Media.+|Launch.+|Power|Sleep|WakeUp|Eject)$/;
/** Where the keys are read: live play steers; a hand, a chest and a menu take intents; a slot of Remap keys that listens takes the key itself. */
export type KeyGround = 'ride' | 'hand' | 'page' | 'listen';
type Played = Exclude<KeyGround, 'listen'>;
/**
 * The grounds each row is read on, by this file and by ./gamepad: the screens two rows share.
 * PICK (l.307, "a key already used in the same screen context"; the plan lists no contexts): a context is a
 * ground of the readers. The Move rows are the ride's; the hand's tools and its quick picks the hand's; the
 * tabs, the turn and Open Settings the pages'; Pause is read on all three (the ride pauses, the Pause resumes,
 * a page goes back: `keyIntent`).
 */
function readOn(action: string): readonly Played[] {
  if (action === ROW.pause) return ['ride', 'hand', 'page'];
  if (MOVES.some((m) => m.action === action)) return ['ride'];
  if (QUICKS.some((q) => q === action) || action === ROW.reroll || action === ROW.banish || action === ROW.hold || action === ROW.skip) return ['hand'];
  return ['page'];
}
/** The cap of the key the plan holds fixed that a row holds with nothing set (l.266, Pause: "`Esc` or `P`"; l.309): a swap hands it to no other row (`bound`). */
const FIXED_CAP = codeCap('Escape');
const shareGround = (a: string, b: string): boolean => a === b || readOn(a).some((g) => readOn(b).includes(g));
/**
 * The keys of a device after a key is set on a slot of a row (the Remap view's deed `bind`,
 * src/ui/binders/remap_keys.ts, `heard`: "the swap on a clash is the save's"). l.307: "Assigning a key already
 * used in the same screen context swaps the two bindings": a slot that held the key, on the row itself or on a
 * row read on a screen this row is read on, takes the key the slot set held; a row of other screens keeps its
 * key (the plan's own `S`: Move Down on the ride, Skip on a hand). The keys as they were where the row has no
 * such slot.
 * PICK (l.307, "rather than leaving an action unbound"; it does not say what the other row takes where the
 * slot set held nothing): the two slots change what they hold, so the other slot is then empty; its row is
 * set again in the same view.
 * PICK (l.307, "swaps the two bindings"; it does not say what the other row takes where the key the slot set
 * held is a third row's too: the plan itself gives the controller's `Menu` to Pause, l.266, and to Open
 * Settings, l.291): the other slot takes that key only where no row read on a screen its own row is read on
 * holds it still; else it is empty, as above. So Open Settings set on a tab's button leaves `Menu` Pause's
 * alone, and no button is handed to a row beside one that says another deed on the same screen.
 * ESC IS HANDED TO NO OTHER ROW (floor reader 7's fault 44 of Dec 11, 2026; l.309, "Fixed safety bindings:
 * `Esc` always cancels key-capture mode and backs out of non-locked modals"; the lead's ruling fr7za of Dec
 * 11, 2026, 6:20 AM MT, (3): "NEVER the key of a slot: Esc"; tests/app/esc-out-of-pause-row.test.ts). Pause's
 * first slot holds Esc with nothing set (l.266), the prompt never hears Esc, and the swap handed it all the
 * same: a player who set that slot on Reroll's key left Reroll with a cap `Esc` that never plays it (Esc is
 * Back on the hand), and on a Move row Esc steered the rider.
 * PICK, UNDER THE LEAD (l.307, "rather than leaving an action unbound", against l.309): the other row's slot
 * is then empty, as where the slot set held nothing, and its row is set again in the same view; a slot of
 * Pause's own row keeps Esc. The two other ways are not this file's: a refusal at the prompt (the core's and
 * the view's), or a slot of Esc that does not listen (the view's). To undo: `FIXED_CAP` and its clause out.
 */
export function bound(keys: Keys, action: string, slot: number, key: string): Keys {
  const was = keys[action]?.[slot];
  if (was === undefined) return keys;
  // A slot set on the key it holds already changes no row (src/ui/binders/remap_keys.ts, `heard`: "A key the
  // slot already holds sets nothing"; the binder holds a slot against the keys the app handed it, and with
  // nothing set yet the app hands none, so the deed comes here). Without this the row beside it that holds the
  // same key on a screen both are read on was left empty: Pause, where Open Settings' slot heard the `Menu`
  // the plan gives to both (l.266, l.291; l.307, "rather than leaving an action unbound";
  // tests/app/remap-same-button-keeps-rows.test.ts).
  if (was === key) return keys;
  /** True where the key the slot set held stays, after the set, with a row read on a screen this row is read on. */
  const stays = (other: string): boolean =>
    was !== null && Object.entries(keys).some(([row, caps]) => shareGround(row, other) && caps.some((cap, i) => cap === was && !(row === action && i === slot)));
  const after: Record<string, (string | null)[]> = {};
  for (const [row, caps] of Object.entries(keys)) after[row] = caps.map((cap, i) => (row === action && i === slot ? key : cap === key && shareGround(row, action) ? (stays(row) || (was === FIXED_CAP && row !== action) ? null : was) : cap));
  return after;
}

/** The way a key turns the figure, -1 to the left and 1 to the right; 0 where it is no key of the turn. */
export function keyTurn(code: string, bindings?: Bindings): 1 | -1 | 0 {
  for (const way of TURN_WAYS) if (turnCaps(way, bindings?.keyboard, PLAN_KEYS.keyboard).some((cap) => capCode(cap) === code)) return way.step;
  return 0;
}

/**
 * The intent of a fresh press of a key (never of a key held down: a new hand needs a fresh press), or null.
 * `bindings`: what the app holds of the keys the player set (Remap keys); absent, or a row it does not name:
 * the row's own keys (`ownKeys`).
 *
 * WHILE A SLOT LISTENS (`listen`; l.306, "Press any key, or Esc to cancel"): the key is the slot's, handed by
 * the word of its cap. l.309: "`Esc` always cancels key-capture mode", "`Enter` always confirms inside the
 * Remap view": Esc is the way back (the prompt closes with nothing set) and Enter the Confirm, never a slot's.
 * PICK (l.309 names Esc and Enter; l.281, `Tab` moves the focus, no row of l.303): Tab stays the focus there
 * too, so no row is given a key that every screen but the ride takes before it. A key whose cap this file
 * knows no word of (`codeCap`) is handed to no slot: the prompt stays.
 * SPACE IS OPEN TO A SLOT (the lead's correction fr7zc of Dec 11, 2026, 6:33 AM MT: "LR485 (8) reads: a tools
 * key can be set to any key, and it measures Rerolls key set to Space and to PageDown; l.309 fixes Esc and
 * Enter alone; with Space given to a row Enter still confirms, so no player is shut out ... TAB stays out"):
 * at the prompt Space is heard like any other key. It was the Confirm there, by this file's own pick.
 * A KEY THE PROMPT DOES NOT TAKE IS NOT MET WITH SILENCE (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT,
 * (4), on floor reader 7's fault 39, O3109: "the prompt stays open and answers at once in a manner a player
 * sees ... YOUR HALF: your file hands the view a refusal of its own kind for such a key"): such a key gives
 * the intent `refused` (./intents; the name has the app builder's yes of Dec 11, 2026, 6:42 AM MT), and what
 * the view shows for it is the view's (O3117). Shift, Ctrl, Alt and the Cmd or Windows key pressed alone are
 * refused too, and are asked BEFORE `held`: a page says of three of them that one is held at their own press.
 * PICK, MARKED: THE BROWSER'S AND THE SYSTEM'S KEYS STAY WITH NO INTENT (`NOT_THE_PAGES`: the F keys, the
 * picture of the screen, the keys of a browser, of sound and of power). The page prevents the default of every
 * key that gives an intent (src/app/game.ts `onKeyDown`), so a refusal for F5 or F11 would take the key from
 * the browser while the prompt stands. A key with no `code`, and another key under Ctrl, Cmd or Alt (`held`,
 * fault 38), give none either. To undo the pick: `NOT_THE_PAGES` and its clause out. To undo the whole: the
 * two lines of `refused` out, the kind out of ./intents, and
 * tests/app/remap-refuses-a-key-not-taken.test.ts with them.
 *
 * ELSEWHERE: on the ride Pause's keys first; off it Esc first, which is Back whoever holds Pause (l.259; l.309,
 * it "backs out"), then Pause's keys; Confirm, the focus; then the rows of the ground.
 * ESC IS BACK'S OWN WORD OFF THE RIDE (the lead's ruling fr7u of Dec 11, 2026, 12:06 AM MT, OPEN TWO: "P and
 * Menu are no Back on the screens outside a ride: Back is Esc, B and Circle (l.259 there; exact rule I4); P
 * and Menu pause a ride (l.266, l.280)"; floor reader 7's fault 29, the keeper's row O3027; the screens app
 * builder's yes of Dec 11, 2026, 1:05 AM MT). Esc is a key of the row Pause too (l.266, "`Esc` or `P`"), and
 * was said as the Pause on every ground, so the taker (./intents) could not tell it from `P`, and took both
 * as Back on the screens of the menus. Off the ride Esc says Back; on the ride it is the row's, as it was.
 * To undo: the line of `Escape` back under the line of the row Pause, for every ground.
 * ESC OPENS THE PAUSE ON THE RIDE WHOEVER HOLDS PAUSE'S ROW (floor reader 7's fault 44 of Dec 11, 2026;
 * game-plan/GAME-PLAN-exact-rules.md I4, l.147: "Escape, controller B, the visible Back arrow and Android Back
 * use the same route below", and its table: "Run HUD | Live ride | Opens Pause and saves"; l.309, a fixed
 * safety binding; tests/app/esc-out-of-pause-row.test.ts). A player who set Pause's slot of Esc on another
 * key had an Esc that did nothing on a ride: it said the plain Back, which the taker takes for nothing there.
 * It now says the Back that pauses (`pauses`, ./intents: the word the phone's Back says, the lead's ruling
 * fr7w), so the taker is not touched. To undo: `pauses` out of the line of `Escape` under the row Pause.
 * PICK (l.307, the lender's word of Dec 10, 2026, 2:03 AM MT, "a remapped binding IS read"): Enter and Tab
 * stay theirs off the ride whatever row holds them; on a hand its own rows are asked before the tabs, on a
 * page the turn and Open Settings before them, so a key the player gave a row plays it where the row is read.
 * AN ARROW THAT A ROW HOLDS PLAYS THAT ROW BEFORE THE FOCUS (floor reader 7's fault 43, the keeper's row O3135;
 * the lead's ruling fr7zf of Dec 11, 2026, 7:33 AM MT: "ONE RULE FOR EVERY KEY A SLOT MAY TAKE: a key that a
 * row holds plays that row on the screens where that row is read, before the screens own use of that key, be
 * it Confirm for Space or the focus for an arrow. Elsewhere the key does what it did. Tab and Shift+Tab always
 * move the focus and Enter always confirms, so no player is shut out. The lenders pick of Dec 10 falls for the
 * arrows and holds for Enter and Tab"). The arrows stayed the focus's off the ride whatever row held them: an
 * arrow set on Reroll moved the focus on a hand and rerolled nothing. As with Space below, this file knows a
 * ground, not a screen: off the ride an arrow says what the rows of the ground say for it (`rowIntent`, and
 * Pause's row before them), MARKED `moves` with the way the arrow moves the focus (./intents), and the taker
 * moves the focus that way on a screen that does not read the row (THE TAKER'S HALF, the app builder's:
 * tests/app/arrow-row-or-focus.test.ts). Held by no row of the ground it is the plain focus, as ever. AN ARROW
 * ON THE MOVE ROW OF ITS OWN WAY (each arrow, with nothing set) says the plain focus too: the stops of the
 * World Map and the focus of every other page go the same way by it, and nothing is to tell apart. To undo:
 * `ARROWS`, `own` and their lines out of `keyIntent`, the four lines of the arrows back after Tab's, the mark
 * out of ./intents, and tests/app/arrow-on-a-row-plays-it.test.ts with them.
 * A ROW THAT HOLDS SPACE IS PLAYED BEFORE CONFIRM (the same correction fr7zc: "a working pick (floor reader
 * 4s, by l.308: a cap may not lie): a key that a row holds plays that row on the screens where that row is
 * read, before Confirm; elsewhere Space confirms as ever; Enter is the Confirm that stays everywhere"). This
 * file knows a ground, not a screen, and a row is read on some screens of its ground alone (the turn where a
 * plinth stands, Open Settings where a gear stands, Pause's key where a ride is held). So off the ride Space
 * says what the rows of the ground say for it (`rowIntent`, and Pause's row before them), MARKED `confirms`
 * (./intents; the app builder's yes of Dec 11, 2026, 6:59 AM MT for the mark): the taker takes the marked
 * press as Confirm on a screen that does not read the row (THE TAKER'S HALF, the app builder's:
 * tests/app/space-row-or-confirm.test.ts). Held by no row, Space is the plain Confirm, as ever. On the ride
 * nothing is marked: no Confirm is read there. To undo: `SPACE` and its two lines out of `keyIntent`, the word
 * `SPACE` back beside `ENTERS` on the two lines of Confirm, the mark out of ./intents, and
 * tests/app/space-is-open-to-a-slot.test.ts with them.
 * A KEY PRESSED WITH CTRL, CMD OR ALT HELD IS THE BROWSER'S (`held`; floor reader 7's fault 38 of Dec 11, 2026;
 * game-plan/GAME-PLAN-exact-rules.md l.147, "A top-level browser Back command outside the app remains the
 * browser's own action": Alt and the left arrow, Cmd and `[`): it gives no intent on any ground, so Ctrl and R
 * on a hand spends no Reroll and the page that asks may leave the key to the browser. The plan's keys are bare
 * keys (l.256 to l.295), and Shift is named with Tab alone (l.281): Shift is not one of the three.
 * PICK (no line of the plan names the three): all three, on every ground, and the intent alone; the keys that
 * steer (`KeySteer`) are not asked, so a hand that rests on Ctrl or Alt does not stop the mount. To undo: the
 * word `held` and its line out, and tests/app/modifier-keys-are-the-browsers.test.ts with them.
 * THE PAGE'S HALF IS THE PAGE'S (src/app/game.ts `onKeyDown`): it says `held` from the key's own event and
 * prevents no default of a key that gave no intent and steers nothing.
 */
export function keyIntent(code: string, ground: KeyGround, shift = false, bindings?: Bindings, held = false): Intent | null {
  if (ground === 'listen' && HELD_WITH.test(code)) return { kind: 'refused' };
  if (held) return null;
  if (ground === 'listen') {
    if (code === 'Escape') return { kind: 'back' };
    if (ENTERS.includes(code)) return { kind: 'confirm' };
    if (code === 'Tab') return { kind: 'focus', step: shift ? -1 : 1, tab: true };
    const cap = codeCap(code);
    if (cap !== null) return { kind: 'heard', key: cap };
    return code === '' || code === 'Unidentified' || NOT_THE_PAGES.test(code) ? null : { kind: 'refused' };
  }
  if (code === 'Escape' && ground !== 'ride') return { kind: 'back' };
  const screens = ground === 'ride' ? null : own(code);
  if (plays(ROW.pause, code, bindings)) return { kind: 'pause', ...screens?.mark };
  // On the ride, with Esc out of Pause's row: the Back that opens the Pause (exact rule I4; fault 44, above).
  if (code === 'Escape') return { kind: 'back', pauses: true };
  if (ground === 'ride') return null;
  if (ENTERS.includes(code)) return { kind: 'confirm' };
  if (code === 'Tab') return { kind: 'focus', step: shift ? -1 : 1, tab: true };
  const row = rowIntent(code, ground, bindings);
  // PAGE UP AND PAGE DOWN PAGE THE LIST (l.296; O3110): held by no row read on this ground, on the ground of a
  // page each says `scroll`; which screen pages is the taker's file's (./intents, `pageStep`). A row that holds
  // one of them plays first (the lead's ruling fr7zf, above). To undo: `PAGES` and this line's second half.
  const page = ground === 'page' ? PAGES[code] : undefined;
  if (screens === null) return row ?? (page === undefined ? null : { kind: 'scroll', step: page });
  // A Move row of the arrow's own way moves the stops as the arrow moves the focus: the plain focus says both.
  if (row === null || (row.kind === 'focus' && screens.plain.kind === 'focus' && row.step === screens.plain.step && (row.across === true) === (screens.plain.across === true))) return screens.plain;
  return { ...row, ...screens.mark };
}

/**
 * What the rows read off the ride say for a key, Pause's row aside (it is asked before them), or null: on a
 * hand its own rows before the tabs, on a page the turn and Open Settings before them and the stops after.
 */
function rowIntent(code: string, ground: Exclude<Played, 'ride'>, bindings?: Bindings): Intent | null {
  if (ground === 'page') {
    // l.264, l.265, l.295: "`[` and `]` ... step 45 deg left/right" on the screens with a plinth; which screen
    // shows one is the taker's (./intents).
    const turn = keyTurn(code, bindings);
    if (turn !== 0) return { kind: 'turn', step: turn };
    // l.291: "`G` opens Settings" on the Title and on Main; which screen shows the gear is the taker's (./intents).
    if (plays(ROW.openSettings, code, bindings)) return { kind: 'settings' };
  }
  if (ground === 'hand') {
    const quick = QUICKS.findIndex((row) => plays(row, code, bindings));
    if (quick >= 0) return { kind: 'quick', position: quick };
    if (plays(ROW.reroll, code, bindings)) return { kind: 'reroll' };
    if (plays(ROW.banish, code, bindings)) return { kind: 'banish' };
    if (plays(ROW.hold, code, bindings)) return { kind: 'hold' };
    if (plays(ROW.skip, code, bindings)) return { kind: 'skip' };
  }
  if (plays(ROW.previousTab, code, bindings)) return { kind: 'tab', step: -1 };
  if (plays(ROW.nextTab, code, bindings)) return { kind: 'tab', step: 1 };
  if (ground === 'page') {
    // l.292: "Arrows/`WASD` move stops" on the World Map; which screen holds stops is the taker's (./intents).
    const stop = MOVE_STOPS.find((way) => plays(way.action, code, bindings));
    if (stop !== undefined) return stop.across ? { kind: 'focus', step: stop.step, across: true, stops: true } : { kind: 'focus', step: stop.step, stops: true };
  }
  return null;
}

/** No steer: what every device sends off the ride. */
const REST = { x: 0, y: 0 };

/**
 * What a device sends the rules as steering: its own steer on the ride, none off it. One rule for the keys,
 * the controller and the finger, so no steer leaves the app while a hand, a chest or a menu shows.
 */
export const steerOn = (ground: KeyGround, steer: { x: number; y: number }): { x: number; y: number } => (ground === 'ride' ? steer : { ...REST });

/**
 * The keys that steer, held in the order they went down. They are kept on every screen and sent only on the
 * ride (steerOn): a key pressed while a hand shows and held on steers when the ride comes back.
 * PICK (game-plan/GAME-PLAN-settings.md l.278, l.281, l.285: `S` and the arrows steer on the ride, and on a hand
 * `S` is Skip and the arrows move the focus; the plan says nothing of such a key held on into the ride): a key
 * that was the screen's own key is held like any other, so it does the screen's thing once and, still down when
 * the ride comes back, steers. One rule for every key: the rider goes where the keys that are down point.
 */
export class KeySteer {
  private readonly down: { code: string; dir: Dir }[] = [];
  /** `bindings`: what the app holds of the keys the player set (Remap keys); absent, or a Move row it does not name: the row's own keys. */
  press(code: string, bindings?: Bindings): boolean {
    const dir = MOVES.find((move) => plays(move.action, code, bindings))?.dir;
    if (dir === undefined) return false;
    if (!this.down.some((k) => k.code === code)) this.down.push({ code, dir });
    return true;
  }
  release(code: string): void {
    const i = this.down.findIndex((k) => k.code === code);
    if (i >= 0) this.down.splice(i, 1);
  }
  clear(): void { this.down.length = 0; }
  /** The steering on the contract's grid. Opposite keys: the later one wins (last_input) or neither (neutral). */
  steer(): { x: number; y: number } {
    const last = settingWord('keyboard_socd_mode') === 'last_input';
    const axis = (neg: Dir, pos: Dir): number => {
      let at = 0;
      let both = [false, false];
      for (const k of this.down) {
        if (k.dir === neg) { at = -1; both = [true, both[1]!]; }
        if (k.dir === pos) { at = 1; both = [both[0]!, true]; }
      }
      return both[0] && both[1] && !last ? 0 : at;
    };
    const x = axis('left', 'right');
    const y = axis('up', 'down');
    const len = Math.sqrt(x * x + y * y);
    return len === 0 ? { x: 0, y: 0 } : { x: Math.round((x / len) * STEER_GRID), y: Math.round((y / len) * STEER_GRID) };
  }
}
