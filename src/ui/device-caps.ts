// THE CAPS OF A SCREEN FOLLOW THE DEVICE USED LAST (floor reader 7's fault 47, row O3150 of the keeper's list;
// the lead's order sh3av of Dec 11, 2026, 10:27 AM MT).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254 and the table under it (l.256 to l.266): each logical action
// has its key and its button in each family of caps (Reroll: R, X, Square, Y; Banish: B, Y, Triangle, X; Hold:
// H, LB, L1, L; Skip: S, RB, R1, R; the tabs; Confirm and Back). LR351 read with LR485: each tool of the hand
// carries its key cap or its controller cap; by a finger none. The lead's ruling of row O3043: caps on every
// form of the window whenever a keyboard or a controller was used last.
//
// WHAT STOOD: a composed file holds the caps of ONE device, the one the planning laid it for, with the Xbox's
// letters; the binders drew them as laid. So under a controller the hand's tools bore R H B S and the legends
// Q E Esc, whatever family the row Button prompts named.
//
// WHAT THIS FILE DOES, and nothing else: on the elements a binder is given, it shows the caps of the device
// used last and writes the letters the app says of them. It works out no key and no button: which device,
// which letters of which family and which the player set himself are the app's word (`DeviceCaps`; src/app
// tells it by `ui.deviceCaps`). Where the file holds the caps of the other device it takes the device's own
// from another moment of the screen, the one the binder names (the data's builder lays a moment per device,
// `<moment>_keys_not_approved` and `<moment>_pad_not_approved`; his mail of 10:33 AM MT), by `ctx.sibling`:
//   - a legend (an element that holds caps and worded lines alone) is laid whole as the device's moment lays it;
//   - a button that holds a cap beside its own words (a tool of the hand, a tab) takes the device's caps, the
//     room the device's file keeps for them (`pad`) and the boxes of its own worded children, and keeps
//     everything else of itself: what the binder writes on it stands;
//   - where the device's moment is not there (a family it was not laid for, a file that has not come), the caps
//     of the other device are not drawn: no cap is better than a cap that names a key the player does not hold.
// With no word of the app (a state bound by hand, a fixed look, a finger used last) the file stands as laid.
//
// PICKS, each easy to undo:
//  1. The device's caps are told by their kit part (`DEVICE_PARTS`: the keys' parts and the controller's, the
//     two beginnings of src/ui/tail-plates.json `caps`).
//  2. Which action a cap says is read from the file, in this order: the worded line that follows it in its
//     legend (a text key of the Remap list, `menu.remap.<row>`, is that row; `FIXED` names Back's and
//     Confirm's lines); else its own name (`cap previous tab` is the row previous_tab); else its button's name
//     (`tool reroll` is the row reroll); else, on a card, its number (`key cap 2` is the second quick pick).
//     A cap that says none of these keeps the letters of its file.
//     The two caps of the turn (`turn cap ...`, named by the letters their file was laid with) say the turn
//     by where they stand: the one to the left the turn to the left, the other the turn to the right
//     (`TURN_ROWS`; l.264, l.265). To undo: the three lines of `lettersOf` that read `TURN`.
//  3. A row that holds two keys shows the first (a cap is one key's room). A row that holds none shows no cap.
//  4. A cap keeps the part and the box its file gives it; only where another cap of the same moment bears the
//     very letters asked (a row the player set on another button of the same family) it takes that cap's part
//     and width, its far edge kept. Letters no composed cap bears stand on the cap as laid: whether they fit
//     is OWED to a fit test of every button a slot may take (the Remap list's own pick, remap_keys.ts l.223).
import type { TextKey } from '../data/index';
import { each } from './bind';
import type { BindContext } from './bind';
import { KEY_CAPS } from './cap-lines';
import type { LayoutElement, LayoutFile } from './layouts';

/**
 * What the app says of the caps: `by`, the device used last whose caps are drawn; `words`, for each row of
 * the keys' or the controller's list (the rows' own names, src/app/inputs/keyboard.ts `ROW`, `QUICKS`), the
 * letters of the caps that play it, in the family of caps the player chose, none where he emptied it; `back`
 * and `confirm`, the letters of the two fixed buttons of a controller, null where the file's own stand (the
 * keys' Esc and Enter are not remapped: GAME-PLAN-settings.md l.303).
 */
export interface DeviceCaps { by: 'keys' | 'pad'; words: Readonly<Record<string, readonly string[]>>; back: string | null; confirm: string | null }

/** The beginnings of the kit's parts of each device's caps (pick 1). */
export const DEVICE_PARTS: Readonly<Record<DeviceCaps['by'], string>> = { keys: KEY_CAPS[0]!, pad: KEY_CAPS[1]! };
/** The end of a moment the build composed itself (pipeline/compose/README.md): not approved. */
const BUILT = '_not_approved';
/**
 * The name of the moment the data's builder lays for a device beside a moment: the moment's own name, the
 * device, the build's ending. A moment the build composed itself bears that ending already and keeps it once,
 * after the device (`save_no_run_cannot_save_not_approved` has `save_no_run_cannot_save_keys_not_approved`).
 * PICK J56 (pipeline/compose/README.md names the ending of a moment the build composed and not its place
 * beside a device's name): once and last, as the data's builder names his files. To undo: the moment's
 * whole name, then the device, then the ending.
 */
export const deviceMoment = (moment: string, by: DeviceCaps['by']): string => `${moment.endsWith(BUILT) ? moment.slice(0, moment.length - BUILT.length) : moment}_${by}${BUILT}`;

/**
 * The lines of a legend that name a fixed button, by their text keys (pick 2): Back's, and Confirm's.
 * PICK J113 (game-plan/GAME-PLAN-settings.md l.254 and l.258 give Confirm one cap in each family and name no
 * line of a legend): a legend words Confirm as the deed it does on its screen, and each such line is Confirm's
 * here: entering the land on the World map, going on from Mount won and from the ending, and to the map from
 * the Credits' first viewing (tests/ui/confirm-lines.test.ts). Before it the last three kept the letters of
 * their file under every family (found in a rehearsal of the data's builder's caps head, rows O3170 and
 * O3171). To undo: take the three keys out again.
 */
const FIXED: Readonly<Record<string, 'back' | 'confirm'>> = {
  'menu.common.back': 'back', 'run.pause.resume': 'back',
  'menu.common.confirm': 'confirm', 'menu.map.enter': 'confirm', 'menu.mount_won.continue': 'confirm', 'menu.common.continue': 'confirm', 'menu.credits.to_map': 'confirm',
};
const REMAP = 'menu.remap.';
const CAP = 'cap ';
const TOOL = 'tool ';
const CARD_CAP = /^key cap (\d+)$/;
const TURN = 'turn cap ';
/** The lines of the Remap list that name the two ways of the turn, the left one first: text keys the data holds. */
const TURN_LINES: readonly TextKey[] = ['menu.remap.turn_plinth_left', 'menu.remap.turn_plinth_right'];
/** The rows the two caps of the turn say (pick 2), the left one first: the app's two ways of the turn (src/app/inputs/keyboard.ts `TURN_WAYS`; held by tests/ui/root-caps.test.ts). */
export const TURN_ROWS: readonly string[] = TURN_LINES.map((line) => line.slice(REMAP.length));
const quick = (n: string): string => `quick_pick_${n}`;
const X = 0, Y = 1, W = 2, H = 3, HALF = 2, NONE = 0;

const isCap = (el: LayoutElement): boolean => typeof el.text === 'string' && el.part !== undefined && KEY_CAPS.some((begin) => el.part!.startsWith(begin));
const of = (el: LayoutElement, by: DeviceCaps['by']): boolean => el.part!.startsWith(DEVICE_PARTS[by]);
/** An element that holds caps and worded lines alone: it is laid whole as the device's moment lays it. */
const isLegend = (el: LayoutElement): boolean => el.part === undefined && el.text_key === undefined && el.kind === undefined && (el.children ?? []).every((kid) => isCap(kid) || (kid.text_key !== undefined && kid.part === undefined && (kid.children ?? []).length === NONE));

/** What the app said of the caps; null where it said nothing (a state bound by hand, a finger used last). */
export const capsSaid = (ui: unknown): DeviceCaps | null => (ui as { deviceCaps?: DeviceCaps | null } | null | undefined)?.deviceCaps ?? null;

/** The letters a cap bears by the app's word; undefined where it says no action the app names (pick 2), null where its row holds none (pick 3). */
function lettersOf(cap: LayoutElement, holder: LayoutElement, next: LayoutElement | undefined, said: DeviceCaps): string | null | undefined {
  const row = (name: string): string | null | undefined => (said.words[name] === undefined ? undefined : said.words[name]![0] ?? null);
  const line = next?.text_key;
  if (line !== undefined && !isCap(next!)) {
    if (line.startsWith(REMAP)) return row(line.slice(REMAP.length));
    const fixed = FIXED[line];
    if (fixed !== undefined) return said[fixed] ?? undefined;
  }
  if (cap.name.startsWith(CAP)) { const own = row(cap.name.slice(CAP.length).split(' ').join('_')); if (own !== undefined) return own; }
  if (cap.name.startsWith(TURN)) {
    const pair = (holder.children ?? []).filter((kid) => isCap(kid) && kid.name.startsWith(TURN) && kid.box !== undefined).sort((a, b) => a.box![X]! - b.box![X]!);
    if (pair.length === TURN_ROWS.length && pair.includes(cap)) return row(TURN_ROWS[pair.indexOf(cap)]!);
  }
  if (holder.name.startsWith(TOOL)) { const tool = row(holder.name.slice(TOOL.length)); if (tool !== undefined) return tool; }
  const card = CARD_CAP.exec(cap.name)?.[1];
  return card === undefined ? undefined : row(quick(card));
}

/** The elements that hold a cap, of all the elements of a file: what a binder hands that names no holder of its own. */
export const capHolders = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => (el.children ?? []).some(isCap));

/**
 * The caps of the holders follow the device (see the head of this file). `holders`: the elements that hold
 * caps or may (a legend, a tool, a card), each bound in place. `model`: the elements of the device's moment of
 * the same screen, asked for only where a holder bears a cap of the other device or none of the device's;
 * null where the screen has none or it has not come.
 */
export function deviceCaps(holders: readonly LayoutElement[], said: DeviceCaps | null, model: () => LayoutElement[] | null = () => null): void {
  if (said === null) return;
  const mine = (kid: LayoutElement): boolean => isCap(kid) && of(kid, said.by);
  const other = (kid: LayoutElement): boolean => isCap(kid) && !of(kid, said.by);
  let asked: LayoutElement[] | null | undefined;
  const modelled = (name: string): LayoutElement | null => {
    if (asked === undefined) asked = model();
    if (asked === null) return null;
    for (const el of each(asked)) if (el.name === name && (el.children ?? []).some(mine)) return el;
    return null;
  };
  for (const holder of holders) {
    const kids = holder.children ?? [];
    // THE CAPS OF THE OTHER DEVICE GIVE WAY to the device's own, and a holder that bears none takes them, where the device's moment holds this holder.
    if (kids.some(other) || !kids.some(mine)) {
      const from = modelled(holder.name);
      if (from === null) for (const kid of kids) { if (other(kid)) kid.hidden = true; }
      else if (kids.length > 0 && isLegend(holder) && isLegend(from)) {
        holder.children = structuredClone(from.children!);
        if (from.box !== undefined) holder.box = [...from.box];
      } else {
        const at = kids.findIndex(other);
        const kept = kids.filter((kid) => !other(kid));
        kept.splice(at < 0 ? kept.length : Math.min(at, kept.length), 0, ...from.children!.filter(mine).map((kid) => structuredClone(kid)));
        holder.children = kept;
        if (from.pad === undefined) delete holder.pad; else holder.pad = structuredClone(from.pad);
        // The worded lines of a button that holds nothing else beside its caps (a tool with a word and a number) stand where the device's file lays them; a holder of more (a card) keeps every box of its own.
        const lines = kept.filter((kid) => !isCap(kid));
        if (lines.every((kid) => kid.text_key !== undefined && (kid.children ?? []).length === NONE)) for (const kid of lines) { const twin = from.children!.find((el) => el.name === kid.name); if (twin?.box !== undefined) kid.box = [...twin.box]; }
      }
    }
    // THE LETTERS, by the app's word.
    const now = holder.children ?? [];
    for (const cap of now.filter((kid) => mine(kid) && kid.hidden !== true)) {
      const letters = lettersOf(cap, holder, now[now.indexOf(cap) + 1], said);
      if (letters === undefined || letters === cap.text) continue;
      if (letters === null) { cap.hidden = true; continue; }
      // Pick 4: a cap of these holders or of the device's moment that bears these very letters lends its part and its width.
      const lender = [...holders.flatMap((el) => el.children ?? []), ...each(asked ?? [])].find((el) => mine(el) && el.text === letters);
      if (lender !== undefined && lender.box !== undefined && cap.box !== undefined && lender.part !== cap.part) {
        const far = cap.box[X]! + cap.box[W]!;
        const trailing = holder.box !== undefined && cap.box[X]! + cap.box[W]! / HALF > holder.box[W]! / HALF;
        cap.part = lender.part!;
        cap.box = [trailing ? far - lender.box[W]! : cap.box[X]!, cap.box[Y]!, lender.box[W]!, cap.box[H]!];
      }
      cap.text = letters;
    }
    // A button on which no cap stands gives up the room its file kept for one (src/ui/binders/level_up.ts `bindCaps`).
    if (holder.pad !== undefined && !now.some((kid) => isCap(kid) && kid.hidden !== true)) delete holder.pad;
  }
}

/**
 * A binder's one line: the caps of the holders it names (`capHolders` where it names none) by what the app said (`ctx.ui`), the device's own taken from
 * the moment `from` names for it (a moment's name for each device, or one moment's name for both, of which
 * the data's builder's moment of the device is asked: `deviceMoment`).
 */
export function bindDeviceCaps(holders: readonly LayoutElement[], ctx: Pick<BindContext, 'ui' | 'sibling'>, from: string | Partial<Record<DeviceCaps['by'], string>>): void {
  const said = capsSaid(ctx.ui);
  if (said === null) return;
  const moment = typeof from === 'string' ? deviceMoment(from, said.by) : from[said.by];
  deviceCaps(holders, said, () => (moment === undefined ? null : ctx.sibling?.(moment)?.elements ?? null));
}

/**
 * THE ELEMENTS A SCREEN IS BOUND ON, called where every screen is bound (src/ui/bound.ts), before its binder
 * (floor reader 2's rows O3154 to O3158; the lead's ruling of Dec 11, 2026, 11:57 AM MT: caps on every form
 * whenever a keyboard or a controller was used last, none with touch last; one cure in the program).
 * `moment`: the moment the file is of. Where the app said a device and the data's builder has laid that
 * device's moment beside it (`deviceMoment`, by `ctx.sibling`), the screen is bound on THAT moment's elements,
 * whole: a moment of a device is a laying of the whole screen for it (on a touch shape the Settings' well and
 * rows stand shorter over the legend's room, and every row stands in by its ring), not a legend to be lent.
 * Else on the file's own. A copy either way: no file is changed.
 * PICK (MEASURED on the built page, the iPad, the Settings with a keyboard last: the legend alone, lent from
 * the device's moment, stood under the well of the rows; main draws no legend there): nothing is lent piece by
 * piece at a screen's level. To undo: `bound` clones the file's own elements again.
 */
export function screenElements(file: LayoutFile, ctx: Pick<BindContext, 'ui' | 'sibling'>, moment: string): LayoutElement[] {
  const said = capsSaid(ctx.ui);
  const twin = said === null ? null : ctx.sibling?.(deviceMoment(moment, said.by)) ?? null;
  return structuredClone((twin ?? file).elements);
}

/**
 * A SCREEN'S ONE LINE AFTER ITS BINDER (src/ui/bound.ts): the caps of the device used last bear the letters
 * the app says of them (`deviceCaps`' letters: the row a player set himself, the family of caps he chose), on
 * every holder of caps of the screen. Nothing where the app said nothing.
 * PICK: a cap of the OTHER device stands as its file laid it. It is met here only where no moment of the
 * device is carried (`screenElements` binds that moment whole where it is), and there the screen stands as
 * before the device was read; a binder that names a moment of its own to take the device's caps from (the
 * hand, the Settings: `bindDeviceCaps`) has done so before this line.
 * THE FILE'S OWN LEVEL IS A HOLDER TOO (tests/ui/root-caps.test.ts): the composed files lay the two caps of
 * the tabs beside the tabs and the two caps of the turn beside the plinth, children of no element. They are
 * handed as the children of a holder with no name, no box and no room of its own, the caps of the other
 * device left out of it (the pick above).
 */
export function bindScreenCaps(elements: LayoutElement[], ctx: Pick<BindContext, 'ui'>): void {
  const said = capsSaid(ctx.ui);
  if (said === null) return;
  const mine = (kid: LayoutElement): boolean => isCap(kid) && of(kid, said.by);
  const holders = capHolders(elements).filter((holder) => (holder.children ?? []).some(mine));
  if (elements.some(mine)) holders.push({ name: '', children: elements.filter((el) => !isCap(el) || mine(el)) });
  deviceCaps(holders, said);
}
