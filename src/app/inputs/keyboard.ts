// The keyboard: which key steers and which key is which intent (game-plan/GAME-PLAN-settings.md l.276 to
// l.295, the default map). Steering with two opposite keys down follows keyboard_socd_mode.
import { planTable, settingWord } from '../../data/index';
import { STEER_GRID } from '../../sim/contract/index';
import type { Bindings, Keys } from '../../ui/binders/remap_keys';
import type { Intent } from './intents';

type Dir = 'up' | 'down' | 'left' | 'right';

const STEER: Record<string, Dir> = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
};
const QUICK = ['Digit1', 'Digit2', 'Digit3'];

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
 */
const NAMED_KEYS: Readonly<Record<string, string>> = {
  '[': 'BracketLeft', ']': 'BracketRight', Esc: 'Escape', Enter: 'Enter', Space: 'Space', Tab: 'Tab', PageUp: 'PageUp', PageDown: 'PageDown',
  '\u2191': 'ArrowUp', '\u2193': 'ArrowDown', '\u2190': 'ArrowLeft', '\u2192': 'ArrowRight',
};
/** The `code` of the key that bears a cap's word: a letter and a figure are their own keys; null for a word no key bears. */
export function capCode(cap: string): string | null {
  if (/^[A-Za-z]$/.test(cap)) return `Key${cap.toUpperCase()}`;
  if (/^[0-9]$/.test(cap)) return `Digit${cap}`;
  return NAMED_KEYS[cap] ?? null;
}
/** The way a key turns the figure, -1 to the left and 1 to the right; 0 where it is no key of the turn. */
export function keyTurn(code: string, bindings?: Bindings): 1 | -1 | 0 {
  for (const way of TURN_WAYS) if (turnCaps(way, bindings?.keyboard, PLAN_KEYS.keyboard).some((cap) => capCode(cap) === code)) return way.step;
  return 0;
}

/** Where the keys are read: live play steers; a hand, a chest and a menu take intents. */
export type KeyGround = 'ride' | 'hand' | 'page';

/**
 * The intent of a fresh press of a key (never of a key held down: a new hand needs a fresh press), or null.
 * `bindings`: what the app holds of the keys the player set (Remap keys); absent, or an action it does not
 * name: the plan's own key. Read for the turn alone: the other keys here are the plan's defaults as they were.
 */
export function keyIntent(code: string, ground: KeyGround, shift = false, bindings?: Bindings): Intent | null {
  if (code === 'Escape' || code === 'KeyP') return { kind: 'pause' };
  if (ground === 'ride') return null;
  if (code === 'Enter' || code === 'Space') return { kind: 'confirm' };
  if (code === 'Tab') return { kind: 'focus', step: shift ? -1 : 1 };
  if (code === 'ArrowRight') return { kind: 'focus', step: 1, across: true };
  if (code === 'ArrowLeft') return { kind: 'focus', step: -1, across: true };
  if (code === 'ArrowDown') return { kind: 'focus', step: 1 };
  if (code === 'ArrowUp') return { kind: 'focus', step: -1 };
  if (ground === 'page') {
    // l.264, l.265, l.295: "`[` and `]` ... step 45 deg left/right" on the screens with a plinth; which screen
    // shows one is the taker's (./intents). PICK (GAME-PLAN-settings.md l.305, the lender's word of Dec 10,
    // 2026, 2:03 AM MT, "a remapped binding IS read"): the turn is asked before the keys under it, which read
    // no binding yet, so a key the player gave the turn turns (l.305: a key already used "swaps the two
    // bindings", so none is left twice); the keys above it (Esc, P, Enter, Space, Tab, the arrows) stay theirs.
    const turn = keyTurn(code, bindings);
    if (turn !== 0) return { kind: 'turn', step: turn };
  }
  if (code === 'KeyQ') return { kind: 'tab', step: -1 };
  if (code === 'KeyE') return { kind: 'tab', step: 1 };
  if (ground === 'hand') {
    const quick = QUICK.indexOf(code);
    if (quick >= 0) return { kind: 'quick', position: quick };
    if (code === 'KeyR') return { kind: 'reroll' };
    if (code === 'KeyB') return { kind: 'banish' };
    if (code === 'KeyH') return { kind: 'hold' };
    if (code === 'KeyS') return { kind: 'skip' };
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
  press(code: string): boolean {
    const dir = STEER[code];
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
