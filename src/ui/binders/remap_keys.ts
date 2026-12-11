// The Remap keys view (game-plan/GAME-PLAN-settings.md l.299 to l.309; game-plan/SCREENS-menus.md, Remap
// keys): each row of the list is an action, each slot of a row a key the view holds of it, drawn on a cap.
// A row is found by its name's text key (`menu.remap.<action>`); its slots are its small buttons, in the
// order the file holds them (the keyboard's Primary and Secondary, the controller's one). No key is typed
// here: a key is the word its cap bears, as the composed files bear it and as the inputs hear it.
// What the keyboard or the controller hears while a slot listens is the inputs' (src/app); the view field
// that says so is `listening`. See src/ui/bind.ts for a binder's shape, src/ui/road.ts for a reducer's.
import { each, kids, named } from '../bind';
import type { BindContext, Binder } from '../bind';
import type { LayoutElement, LayoutFile } from '../layouts';
import type { Step } from '../road';
import { viewIn } from './g2/view';

export const screens = ['remap_keys'] as const;

export const DEVICES = ['keyboard', 'controller'] as const;
export type Device = (typeof DEVICES)[number];
/** An action's keys, slot by slot; null where a slot holds none. */
export type Keys = Readonly<Record<string, readonly (string | null)[]>>;
/**
 * What the app holds of the bindings: each device's keys by action, and the family of the controller's caps (the
 * setting `gamepad_prompts`, as resolved). `attached`: what is attached, where the app says it (l.309: "with one
 * of the two the view holds that one list and no tabs, with both the two tabs"); absent, the view is not told.
 */
export interface Bindings { keyboard?: Keys; controller?: Keys; prompts?: string; attached?: { keyboard: boolean; controller: boolean } }

/**
 * What the view shows. `keys` holds what the app gave; an action or a device it does not name shows the
 * keys of the composed file (the plan's defaults). `listening` is the slot that waits for a key: while it
 * is set the capture prompt is up and the inputs hand the next key to `heard`. `swapped` are the two
 * actions a clash exchanged (l.305: \"swaps the two bindings and highlights the swap\"). `tabs`: whether the
 * two tabs are due (l.309): true with a keyboard and a controller attached, false with one of the two; absent
 * where the app did not say what is attached, and the tabs are then the composed file's, as before.
 */
export interface RemapView {
  device: Device;
  keys: { keyboard?: Keys; controller?: Keys };
  prompts: string | null;
  listening: { action: string; slot: number } | null;
  swapped: readonly string[];
  tabs?: boolean;
}

/** The deeds the view asks. */
export const BIND = 'bind';
export const RESET = 'reset';
/** The controls of the view; a slot's is made by `slotControl`. */
export const CONTROL = { reset: 'menu.remap.reset', cancel: 'menu.common.cancel', back: 'back', tab: { keyboard: 'menu.remap.tab_keyboard', controller: 'menu.remap.tab_controller' } } as const;
const SLOT = 'slot:';
export const slotControl = (action: string, slot: number): string => `${SLOT}${action}:${slot}`;
/** Whether a control of the view is a slot's. */
export const isSlot = (control: string): boolean => control.startsWith(SLOT);

const ACTION = 'menu.remap.';
const CHOICE = 'menu.settings.choice.';
const LIST = 'action list';
const PROMPT = 'capture prompt';
const PROMPT_HEAD = 'capture prompt head word';
const PROMPT_LINE = 'capture prompt line 1';
const PROMPTS_ROW = 'row Button prompts';
/** The words of a slot's column, in the slots' order. */
const SLOT_WORDS = ['menu.remap.primary', 'menu.remap.secondary'] as const;
/**
 * The two rows whose keys turn the tabs of a screen, by the names the rows bear (`menu.remap.<action>`): the
 * inputs' own table has the same two (src/app/inputs/keyboard.ts, `ROW.previousTab`, `ROW.nextTab`; a binder
 * reads nothing of src/app), and tests/app/remap-legend-names-no-tab.test.ts fails where the two part.
 */
const TAB_TURNS = ['previous_tab', 'next_tab'] as const;
const SLOT_ROLE = 'small';
const STATE = { empty: 'empty', listening: 'listening', selected: 'selected' } as const;
const PART = { row: 'plate.row', square: 'key.square' } as const;
/** The moments of the composed view: a device's list, and the moment whose prompt is that device's. */
const MOMENT = { keyboard: 'list', controller: 'controller_caps' } as const;
const CAPTURE = { keyboard: 'capture', controller: 'capture_pad' } as const;
/** The moments that hold caps of the keyboard the list at rest does not (other keys, on their own caps). */
const KEY_CAPS = ['key_caps', 'swap'] as const;
/**
 * The end of a moment the build composed itself (pipeline/compose/README.md), not approved: the view on the two
 * phones, where the planning laid none (GAME-PLAN-settings.md l.55: the row that opens the view is shown by what
 * is attached, not by the device's shape). Each is the planning's moment of that name, so a moment asked of a
 * family that has no file of it is that family's built one.
 */
export const BUILT = '_not_approved';

interface Row { row: LayoutElement; action: string; slots: LayoutElement[] }

/** The rows of a list, each with its action and its slots. */
export function rowsOn(elements: LayoutElement[]): Row[] {
  const list = named(elements, LIST);
  if (list === null) return [];
  const rows: Row[] = [];
  for (const row of kids(list)) {
    // The action's name is the row's first words; a row may hold its slots' column words too (the upright phone's), which are no action.
    const key = kids(row).find((k) => k.text_key?.startsWith(ACTION) === true && !SLOT_WORDS.some((w) => w === k.text_key))?.text_key;
    if (key !== undefined) rows.push({ row, action: key.slice(ACTION.length), slots: kids(row).filter((k) => k.role === SLOT_ROLE) });
  }
  return rows;
}
const capOf = (slot: LayoutElement): LayoutElement | null => kids(slot)[0] ?? null;
const wordOf = (cap: LayoutElement | null): string | null => (cap === null || cap.state === STATE.empty ? null : cap.text ?? null);

/** The keys a list shows, read off its caps. */
export function keysOn(elements: LayoutElement[]): Keys {
  const keys: Record<string, (string | null)[]> = {};
  for (const { action, slots } of rowsOn(elements)) keys[action] = slots.map((slot) => wordOf(capOf(slot)));
  return keys;
}
const tabOf = (elements: LayoutElement[], device: Device): LayoutElement | null => [...each(elements)].find((el) => el.text_key === CONTROL.tab[device]) ?? null;
/** The device whose list a file shows: the controller's where its tab is the chosen one, else the keyboard's. */
export const deviceOn = (elements: LayoutElement[]): Device => (tabOf(elements, DEVICES[1])?.state === STATE.selected ? DEVICES[1] : DEVICES[0]);
/** The family of the controller's caps a file shows; null where it shows none. */
export function promptsOn(elements: LayoutElement[]): string | null {
  const row = named(elements, PROMPTS_ROW);
  const key = row === null ? undefined : kids(row).find((k) => k.text_key?.startsWith(CHOICE) === true)?.text_key;
  return key === undefined ? null : key.slice(CHOICE.length);
}
/** The view a composed file shows, read off the file itself. */
export function viewOn(elements: LayoutElement[]): RemapView {
  const device = deviceOn(elements), rows = rowsOn(elements);
  let listening: RemapView['listening'] = null;
  for (const { action, slots } of rows) slots.forEach((slot, i) => { if (capOf(slot)?.state === STATE.listening) listening = { action, slot: i }; });
  return { device, keys: { [device]: keysOn(elements) }, prompts: promptsOn(elements), listening, swapped: rows.filter((r) => r.row.state === STATE.selected).map((r) => r.action) };
}

const same = (a: readonly (string | null)[] | undefined, b: readonly (string | null)[] | undefined): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
/** The actions whose keys differ between two sets; none where either is not given. */
function changed(was: Keys | undefined, now: Keys | undefined): string[] {
  if (was === undefined || now === undefined) return [];
  return [...new Set([...Object.keys(was), ...Object.keys(now)])].filter((action) => !same(was[action], now[action]));
}

/**
 * The view of the bindings. What the player has open stays (the device's list, the slot that listens).
 * A swap is read off the bindings themselves: where the keys of exactly two actions of the open list changed
 * since the view before, those two are the swapped ones (a key set with no clash changes one action, RESET
 * TO DEFAULTS changes as many as were set). Where nothing changed the marks stay; a press takes them off.
 * PICK (GAME-PLAN-settings.md l.309: \"without it the view has no tabs\", and the list is the keyboard's): with
 * no view before, the list is the keyboard's; the app names the controller's where only a controller is attached.
 */
export function viewOf(bindings: Bindings, was?: RemapView): RemapView {
  const device = was?.device ?? DEVICES[0];
  const keys: RemapView['keys'] = {};
  for (const d of DEVICES) { const of = bindings[d]; if (of !== undefined) keys[d] = of; }
  const moved = was === undefined ? [] : changed(was.keys[device], keys[device]);
  const swapped = moved.length === SLOT_WORDS.length ? moved : moved.length === 0 ? was?.swapped ?? [] : [];
  // The tabs are due with both devices attached (l.309); where the app says nothing of it, as the view before had it.
  const tabs = bindings.attached === undefined ? was?.tabs : bindings.attached.keyboard && bindings.attached.controller;
  return { device, keys, prompts: bindings.prompts ?? was?.prompts ?? null, listening: was?.listening ?? null, swapped, ...(tabs === undefined ? {} : { tabs }) };
}

const stay = (view: RemapView): Step<RemapView> => ({ kind: 'stay', view });

/**
 * A press. A slot starts listening (the prompt opens); while one listens only CANCEL and Back are taken,
 * and both close the prompt with nothing set (l.304, LR400; l.307: Esc always cancels key-capture). Back
 * with no prompt open is the road's: null, the view is left. RESET TO DEFAULTS asks the open list's
 * bindings reset; a tab shows the other device's list, where the tabs are due: with one of the two devices
 * attached the view holds that one list (l.309) and a tab's press is refused, whoever gives it.
 */
export function press(view: RemapView, control: string): Step<RemapView> | null {
  if (view.listening !== null) return control === CONTROL.cancel || control === CONTROL.back ? stay({ ...view, listening: null }) : null;
  if (control.startsWith(SLOT)) {
    const [action, at] = control.slice(SLOT.length).split(':');
    const slot = Number(at);
    const known = view.keys[view.device];
    if (action === undefined || action === '' || !Number.isInteger(slot) || slot < 0) return null;
    if (known !== undefined && (known[action] === undefined || slot >= known[action].length)) return null;
    return stay({ ...view, listening: { action, slot }, swapped: [] });
  }
  if (control === CONTROL.reset) return { kind: 'deed', view: { ...view, swapped: [] }, deed: { type: RESET, device: view.device }, then: 'stay' };
  for (const device of DEVICES) if (control === CONTROL.tab[device]) return view.tabs === false || device === view.device ? null : stay({ ...view, device, swapped: [] });
  return null;
}

/**
 * The key the inputs heard while a slot listens: the prompt closes and the key is asked for that slot, as
 * the deed { type: 'bind', device, action, slot, key }. A key the slot already holds sets nothing. Null
 * where no slot listens. Which keys are never handed here (Esc, Enter, the controller's A and B: l.307) is
 * the inputs'; the swap on a clash is the save's, which knows the screens an action is used on.
 */
export function heard(view: RemapView, key: string): Step<RemapView> | null {
  if (view.listening === null) return null;
  const { action, slot } = view.listening;
  const closed = { ...view, listening: null };
  if (view.keys[view.device]?.[action]?.[slot] === key) return stay(closed);
  return { kind: 'deed', view: closed, deed: { type: BIND, device: view.device, action, slot, key }, then: 'stay' };
}

const clone = <T>(value: T): T => structuredClone(value);
const width = (el: LayoutElement): number => el.box?.[2] ?? 0;
const marks = (word: string): number => [...word].length;

/** The caps a set of lists holds, by their words: the first of each word, without the mark of a slot that listens. */
function capsOf(lists: LayoutElement[][]): Map<string, LayoutElement> {
  const caps = new Map<string, LayoutElement>();
  for (const elements of lists) for (const { slots } of rowsOn(elements)) for (const slot of slots) {
    const cap = capOf(slot), word = wordOf(cap);
    if (cap === null || word === null || caps.has(word)) continue;
    const copy = clone(cap);
    delete copy.state;
    caps.set(word, copy);
  }
  return caps;
}

/**
 * The cap of a key in a slot. A key some composed cap bears takes that cap (its part and its box). The
 * slot's empty cap is the composed empty one. PICK (the lead's ruling of 1:37 AM MT, Dec 3, 2026, for a
 * thing with no composed form: \"shown on the boxes of the composed form of its own kind whose words are
 * longest\"; GAME-PLAN-settings.md l.303 names no list of the keys a slot may hold): a key no composed cap
 * bears is shown on the square cap where it is one mark, else on the widest composed cap of the list's
 * device. Whether its word fits that cap is OWED to the fit test of the keys the inputs can hand.
 */
export function capFor(key: string | null, slot: LayoutElement, caps: ReadonlyMap<string, LayoutElement>, empty: LayoutElement | null): LayoutElement | null {
  const from = (model: LayoutElement | null, word: string, text: string, state?: string): LayoutElement | null => {
    if (model === null) return null;
    const cap = clone(model);
    cap.name = `${slot.name} cap ${word}`;
    cap.text = text;
    if (state === undefined) delete cap.state; else cap.state = state;
    return cap;
  };
  if (key === null) return empty === null ? null : from(empty, STATE.empty, empty.text ?? '', STATE.empty);
  const own = caps.get(key);
  if (own !== undefined) return from(own, key, key);
  const all = [...caps.values()];
  const square = all.find((c) => marks(c.text ?? '') === marks(key)) ?? null;
  const widest = all.reduce<LayoutElement | null>((w, c) => (w === null || width(c) > width(w) ? c : w), null);
  return from(marks(key) === [key].length ? square ?? widest : widest, key, key);
}

/** The top elements of a file from its prompt's dim layer on: the prompt and all that lies over the list. */
function promptOf(elements: LayoutElement[]): LayoutElement[] {
  const at = elements.findIndex((el) => el.name === PROMPT);
  if (at < 0) return [];
  let from = at;
  while (from > 0 && elements[from - 1]!.dim !== undefined) from -= 1;
  return elements.slice(from);
}

function show(elements: LayoutElement[], view: RemapView, ctx: BindContext): void {
  const sibling = (moment: string): LayoutFile | null => ctx.sibling?.(moment) ?? ctx.sibling?.(`${moment}${BUILT}`) ?? null;
  // The list of the view's device, and of its family of caps: where the file holds another, the sibling's whole list takes its place.
  const other = view.device !== deviceOn(elements) || (view.device === DEVICES[1] && view.prompts !== null && view.prompts !== promptsOn(elements));
  if (other) {
    const base = (view.device === DEVICES[1] && view.prompts !== null ? sibling(`${MOMENT.controller}_${view.prompts}`) : null) ?? sibling(MOMENT[view.device]);
    if (base !== null) elements.splice(0, elements.length, ...clone(base.elements));
  }
  const shown = deviceOn(elements) === view.device;

  // The prompt: up while a slot listens, with the action's name at its head and, on the keyboard, the slot's column.
  const up = promptOf(elements);
  if (view.listening === null || !shown) {
    if (up.length > 0) elements.splice(elements.length - up.length, up.length);
  } else {
    if (up.length === 0) { const from = sibling(CAPTURE[view.device]); if (from !== null) elements.push(...clone(promptOf(from.elements))); }
    const panel = named(elements, PROMPT), head = named(elements, PROMPT_HEAD), line = named(elements, PROMPT_LINE);
    const key = `${ACTION}${view.listening.action}`;
    if (panel !== null && head !== null && head.text_key !== key) {
      head.text_key = key;
      // The head's own box is as wide as the composed action's name; another name takes the prompt's room, which is its lines' (the composed note P2C-61 (e): every action's name takes one line there).
      if (head.box !== undefined && line?.box !== undefined && panel.box !== undefined) head.box = [line.box[0]! - panel.box[0]!, head.box[1]!, line.box[2]!, head.box[3]!];
    }
    const column = SLOT_WORDS[view.listening.slot];
    if (line !== null && view.device === DEVICES[0] && column !== undefined) line.text_key = column;
  }
  if (!shown) return;

  // The caps: each slot the view names bears its key; the slot that listens bears the mark of it.
  const rows = rowsOn(elements);
  // Whether a row at rest is bare (the wide lists: a row wears the plate only while it is marked) or wears its plate always (the upright phone's rows).
  const bare = rows.some((r) => r.row.state !== STATE.selected && r.row.part === undefined);
  const wanted = view.keys[view.device];
  const lists = [elements, ...(view.device === DEVICES[0] ? [MOMENT.keyboard, ...KEY_CAPS].map((m) => sibling(m)?.elements ?? []) : [])];
  const caps = capsOf(lists);
  const empty = rows.flatMap((r) => r.slots).map(capOf).find((c) => c?.state === STATE.empty) ?? [...each(sibling(MOMENT[view.device])?.elements ?? [])].find((c) => c.state === STATE.empty && c.part === PART.square) ?? null;
  for (const { row, action, slots } of rows) {
    slots.forEach((slot, i) => {
      const key = wanted?.[action]?.[i];
      if (key !== undefined && key !== wordOf(capOf(slot))) { const cap = capFor(key, slot, caps, empty); if (cap !== null) slot.children = [cap]; }
      const cap = capOf(slot);
      if (cap === null) return;
      const listens = view.listening?.action === action && view.listening.slot === i;
      // An empty slot that listens keeps its empty cap (no composed cap is both): the prompt names the action and the slot.
      if (listens && cap.state !== STATE.empty) cap.state = STATE.listening; else if (cap.state === STATE.listening) delete cap.state;
    });
    // A swapped row is marked with the row plate's selected state, as the composed swap marks it.
    if (view.swapped.includes(action)) { row.part = PART.row; row.state = STATE.selected; } else if (row.state === STATE.selected) { if (bare) delete row.part; delete row.state; }
  }
}

/**
 * THE TABS OUT, where they are not due (l.309: "with one of the two the view holds that one list and no tabs";
 * floor reader 7's fault 11, the cells of a controller alone; the screens app builder's yes of Dec 10, 2026,
 * 8:13 PM MT: "the tabs' element out, the gap a PICK"). Every carried file of the controller's list names both
 * tabs in an element of their own, and the files of the keyboard's list name none: with a controller alone the
 * tab `KEYBOARD` opened a list of keys the player has no keyboard for, with no tab to come back by. The
 * element whose children are the tabs goes, last of all (the list a file shows is read off its tabs above).
 * PICK: nothing else moves; the room the tabs stood in stays empty over the list, since the composed files hold
 * no form of the controller's list without them (that form is the composing's). To undo: the call in `bind`
 * out, and the tabs stand again, taking no press (`press`).
 * THE LEGEND'S TWO PAIRS OUT WITH THEM (floor reader 7's fault 16; the screens app builder's yes of Dec 10,
 * 2026, 8:51 PM MT: "the legend's two pairs out with the tabs in `untab`, the gap a PICK with its undo"): the
 * legend of those files names the two rows that turn the tabs (`TAB_TURNS`), each word after the cap of its
 * button; with no tab on the view a player pressed the button the legend named and nothing answered. Outside
 * the list each of the two words goes, and the element before it where that is a cap (it bears a word of its
 * own and no text key); an element left holding nothing goes too. The rows of the list are no legend: they
 * keep their names, and their keys still turn the tabs of the other screens.
 * PICK: nothing else moves; the rest of the legend stands where the file has it, with the room of the two
 * pairs empty beside it (on the upright phone at the larger Text sizes the legend's first line held nothing
 * else and is gone, its room empty over the second). To undo: the block marked below out of `untab`.
 */
function untab(elements: LayoutElement[]): void {
  const tab = (el: LayoutElement): boolean => DEVICES.some((device) => el.text_key === CONTROL.tab[device]);
  const turn = (el: LayoutElement): boolean => TAB_TURNS.some((action) => el.text_key === `${ACTION}${action}`);
  const cap = (el: LayoutElement | undefined): boolean => el !== undefined && el.text_key === undefined && el.text !== undefined && kids(el).length === 0;
  // The legend's pairs (fault 16): the block to take out to undo the PICK.
  for (let i = elements.length - 1; i >= 0; i -= 1) {
    if (!turn(elements[i]!)) continue;
    const from = cap(elements[i - 1]) ? i - 1 : i;
    elements.splice(from, i - from + 1);
    i = from;
  }
  for (let i = elements.length - 1; i >= 0; i -= 1) {
    const el = elements[i]!, under = kids(el);
    if (el.name === LIST) continue;
    if (tab(el) || (under.length > 0 && under.every(tab))) { elements.splice(i, 1); continue; }
    if (under.length === 0) continue;
    untab(under);
    if (under.length === 0) elements.splice(i, 1);
  }
}

export const bind: Binder = (elements, ctx) => {
  const view = viewIn<RemapView>(ctx);
  if (view !== undefined) show(elements, view, ctx);
  if (view?.tabs === false) untab(elements);
  for (const { action, slots } of rowsOn(elements)) slots.forEach((slot, i) => { slot.control = slotControl(action, i); });
};
