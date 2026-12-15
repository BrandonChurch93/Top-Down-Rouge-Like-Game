// What the tests of the G2 menu screens share: the files of a screen as carried, and the account a forge shows.
import { readFileSync, readdirSync } from 'node:fs';
import { count, each, find, kids, named } from '../../../src/ui/bind';
import type { BindContext, Binder } from '../../../src/ui/bind';
import { freshRunUi } from '../../../src/ui/flow';
import { ITEMS, deedTarget, idOn, itemOf, stateOn, tabOn, tilesOf } from '../../../src/ui/binders/store';
import type { StoreView } from '../../../src/ui/binders/store';
import { BANNER_FORM, roomedMoment } from '../../../src/ui/binders/g2/banner-room';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { layStack } from '../../../src/ui/binders/g2/row-ink';
import { turnStepDeg, turnedOn } from '../../../src/ui/binders/g2/turn';
import { RING_MOMENTS, WON_FORMS } from '../../../src/ui/binders/results';
import type { Settled } from '../../../src/ui/binders/g2/settled';
import { LANDS } from '../../../src/ui/binders/world_map';
import { dataTableIds } from '../../../src/data/tables';
import { endCell, isKind, isSingle, rowsOf } from '../../../src/ui/binders/upgrades';
import type { ForgeView } from '../../../src/ui/binders/upgrades';
import { layPointedRules } from '../../../src/ui/pointed-rule';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { compose } from '../../../src/ui/compose';
import type { Composed } from '../../../src/ui/compose';
type ComposeOptions = Parameters<typeof compose>[2];
import { itemAddress, itemOf as itemArt } from '../../../src/ui/item-art';
import { layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { TIMES_OVER } from '../fit/patience';

/**
 * What each long walk of the G2 binders' tests took, in ms, inside a whole `npm test` on four cores (niced, the
 * tree of trial/t34 with these tests, Dec 3, 2026, 3:57 to 4:16 PM MT; read from vitest's own line of each
 * test). Each has its own time limit by its name here (the lead's ruling of Dec 3, 2026, 1:58 PM MT: "Each walk
 * of tests/ui gets its own time limit, named and sized by its measured time on a loaded machine"); vitest's own
 * is not touched. These are numbers of the tests' own patience, none of the game's.
 */
export const G2_WALK_TOOK_MS = {
  /** upgrades: an account shown on every other moment's file of its form (it ran out of vitest's own limit beside two lists on the screens agent's machine, his mail of 6:32 PM MT; alone there 1,749 ms). */
  accountOnAnotherFile: 2_482,
  /** remap_keys: every slot of every file at rest pressed, the prompt read, closed twice (the greater of the planning's files and the build's). */
  remapSlotListens: 1_909,
  /** settings: the forced Screen shake row on every file that has a sibling. */
  shakeForcedRow: 1_676,
  /**
   * land_view (row O2012: the Land view's carried files went from 60 to 96). Each of these is the time of its
   * test FILE by vitest's own line, inside one run of all of tests/ui/binders with tests/ui/carry.test.ts,
   * tests/world/kit and tests/tools/parts-screens.test.ts on this machine's four cores (Dec 10, 2026, about 8:20
   * to 8:31 PM MT); the walk named is the most of its file. landPanelsLaid ran out of the limit of a test that
   * reads files there (its file alone: 23,879).
   */
  /** land_view-panel: every level of the game in each state on every file, laid once before the tests. */
  landPanelsLaid: 65_486,
  /** land_view-rows: every level of every land on every file, laid once before the tests. */
  landRowsLaid: 54_418,
  /** land_view-records: every level of every land in four stands on every file of its moment. */
  landRecordsLaid: 47_797,
  /** land_view-rule: the event with every rule's name, as the page lays it, in every window at every Text size. */
  landRuleNames: 57_207,
} as const;
/** The time limit of a walk, in ms, for the last argument of its `it`: its measured time, as many times over as tests/ui/fit/patience.ts gives its own, and never under the limit of a test that reads files (G2_READS_FILES_MS below). */
export const g2Patience = (walk: keyof typeof G2_WALK_TOOK_MS): number => Math.max(G2_READS_FILES_MS, G2_WALK_TOOK_MS[walk] * TIMES_OVER);

/**
 * The time limit, in ms, of a test that reads a carried or a laid file from the disk and no more (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT, rule 1: "at least 60,000 for one that reads a pack, a carried file or decodes
 * pictures; none stands on vitest's own"). A number of the tests' own patience, none of the game's.
 */
export const G2_READS_FILES_MS = 60_000;

export const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;
export const TEXT_SIZES = ['', '_t125', '_t150'] as const;
const NAME = new RegExp(`^(.+)_(${FAMILIES.join('|')})(${TEXT_SIZES.filter((s) => s !== '').join('|')})?\\.json$`);
export interface Carried { name: string; moment: string; family: string; size: string; file: LayoutFile }
/** Every file of a screen's folder, with the moment, family and text size its name tells. */
export function carried(screen: string): Carried[] {
  const folder = new URL(`../../../src/ui/layouts/${screen}/`, import.meta.url);
  return readdirSync(folder).filter((f) => NAME.test(f)).map((name) => {
    const m = NAME.exec(name)!;
    return { name, moment: m[1]!, family: m[2]!, size: m[3] ?? '', file: JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as LayoutFile };
  });
}
/**
 * A moment composed with the room under the save's banner (src/ui/binders/g2/banner-room.ts; rows O3019, O3033,
 * O3042, O2870 (b)): its trouble and the calm moment it is of, by its own name; null of a calm moment. The
 * name's two ends are `roomedMoment`'s own, read by composing one, none typed here.
 */
const ENDS = (Object.keys(BANNER_FORM) as Banner[]).map((trouble) => ({ trouble, ends: roomedMoment('\n', trouble).split('\n') as [string, string] }));
export function roomOf(moment: string): { trouble: Banner; calm: string } | null {
  for (const { trouble, ends: [head, tail] } of ENDS) if (moment.startsWith(head) && moment.endsWith(tail) && moment.length > head.length + tail.length) return { trouble, calm: moment.slice(head.length, moment.length - tail.length) };
  return null;
}
/** In how many rooms a moment of a screen in `ROOMED` is carried: the calm one, and one under each of the save's banners that take room. */
export const ROOMS = ['calm', ...ENDS].length;
/** The calm moment a carried file is of: a test that asks "is this the ring's file" asks it of this, so a file with the room under a banner is bound as the page binds it. */
export const calmOf = (moment: string): string => roomOf(moment)?.calm ?? moment;
/** The moment named `calm` as it is carried in the same room as `like`: under the same banner, or calm (the page's own way, `roomUnderBanner`'s sibling). */
export const inRoomOf = (like: string, calm: string): string => { const room = roomOf(like); return room === null ? calm : roomedMoment(calm, room.trouble); };
/**
 * A DEFEAT INSIDE A RING, a boss's or a lord's (src/ui/binders/results.ts `RING_MOMENTS`; the keeper's row O1789),
 * calm or in the room under the save's banner: the page binds each with the rows' form of its own room
 * (src/app/game.ts, `sibling`), so a walk that binds the carried files gives a ring's file that form and no other
 * file one.
 */
export const isRing = (moment: string): boolean => (Object.values(RING_MOMENTS) as string[]).includes(roadOf(moment));
/**
 * The strip's form a carried moment is (`WON_FORMS`): the road's moment it is laid over and how many things it
 * has lines for. A form is carried calm and once under each of the save's banners (the keeper's row O3331), and
 * is known by any of its names: its own, its name in the room under a banner, and that name's calm half
 * (`calmOf`, which has lost the form's own ending). Null of every other moment.
 */
function stripOf(screen: string, moment: string): { road: string; things: number } | null {
  for (const [road, forms] of Object.entries(WON_FORMS[screen] ?? {})) {
    const at = forms.findIndex((form) => form === moment || ENDS.some(({ trouble }) => roomedMoment(form, trouble) === moment || calmOf(roomedMoment(form, trouble)) === moment));
    if (at >= Number(false)) return { road, things: at + Number(true) };
  }
  return null;
}
/**
 * THE ROAD'S CALM MOMENT A CARRIED FILE IS OF, whatever its room and whether or not it is a strip's form (the
 * keeper's row O3331): a form is laid over its road's file and the page binds that file's state with it, so a
 * walk that binds a form asks "a ring's? a weapon revealed?" of the road's moment (`isRing`), never of the form's name.
 */
export function roadOf(moment: string): string {
  for (const screen of Object.keys(WON_FORMS)) { const strip = stripOf(screen, moment); if (strip !== null) return strip.road; }
  return calmOf(moment);
}
/** The road's moment a strip's form is laid over (`WON_FORMS`); every other moment is its own. */
export const overOf = (screen: string, moment: string): string => stripOf(screen, moment)?.road ?? moment;
/**
 * WHAT A STRIP'S FORM IS BOUND WITH (src/ui/binders/results.ts `WON_FORMS`; the keeper's row O1789): a ride whose
 * settlement won as many things as the form has lines for. A form bound to a ride that won nothing is no state of
 * the page: the page lays the form of `n` things for a ride that won `n`, and never else. The things are the
 * data's first of each kind: one thing is a look (the planning's `victory_achievement_lines`), more are a mount
 * and a land (its `victory_lord_unlocks`) and looks after them. Null for every other moment. A form under a
 * save's banner is bound as its calm one (the keeper's row O3331).
 */
export function wonOf(screen: string, moment: string): Settled | null {
  const strip = stripOf(screen, moment);
  if (strip === null) return null;
  const { things } = strip;
  const looks = ITEMS.flatMap((item) => (item.lock.kind === 'deed' ? [item.id] : []));
  const lord = things > Number(true) ? [Number(false)] : [];
  return {
    deeds: [],
    mounts: lord.map((i) => (dataTableIds('mounts') as string[])[i]!),
    lands: lord.map((i) => LANDS[i]!.code),
    looks: looks.slice(Number(false), things - lord.length - lord.length),
  };
}
/** Every file the build composed of a screen (pipeline/compose/layouts/<screen>/, not approved), read where it is laid: the carry into src/ui/layouts is not a binder's. */
export function laid(screen: string): Carried[] {
  const folder = new URL(`../../../pipeline/compose/layouts/${screen}/`, import.meta.url);
  return readdirSync(folder).filter((f) => NAME.test(f)).map((name) => {
    const m = NAME.exec(name)!;
    return { name, moment: m[1]!, family: m[2]!, size: m[3] ?? '', file: JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as LayoutFile };
  });
}
export const said = (el: LayoutElement | null): string => (el === null ? '' : el.text_key !== undefined ? words(el.text_key, el.vars) : el.text ?? '');
export const plain = (text: string): number => Number(text.replace(/,/g, ''));
/** The elements without the controls a binder names (no composed file names one). */
export const uncontrolled = (elements: LayoutElement[]): LayoutElement[] => { const copy = structuredClone(elements); for (const el of each(copy)) delete el.control; return copy; };
/**
 * A carried file's elements with their boxes as a binder that shows the forge leaves them: every box the
 * composer's but that of a word under its row's pips, which stands in the middle of the room the pips leave it
 * (src/ui/binders/g2/row-ink.ts `layStack`; tests/ui/binders/upgrades-stack.test.ts holds where). A copy; the file stays.
 */
/**
 * A tree as carried, with every stand-in of the pointed rule laid as the kit's three parts (src/ui/pointed-rule.ts):
 * what a binder that changes nothing else leaves of a file (tests/ui/binders/g2-pointed-rule.test.ts holds the rule itself).
 */
export const ruled = (elements: LayoutElement[]): LayoutElement[] => { const copy = structuredClone(elements); layPointedRules(copy); return copy; };
export const stackLaid = (elements: LayoutElement[]): LayoutElement[] => { const copy = structuredClone(elements); layStack(copy); return copy; };
/**
 * A file that shows the forge's list, AS THE LEAD'S RULING LAYS IT (the map's row O2143; kp146 of Dec 13, 2026,
 * 3:29 PM MT, "ONE LAYING IN ONE LIST ... every ranked row of that list takes the name over pips and price ...
 * the binder lays it"), in the kit's own words and by none of the binder's laying (src/ui/binders/g2/
 * one-laying.ts is not read here): in each list (the rows of the kinds under one holder) that lays one row with
 * the foot of its name at or above the top of its pips and of its end cell and another row not so, every row
 * not so has the box, the `align` and the `lines` of the first such row's name, of each thing that holds its
 * pips, and of its end cell. Then the stack (`stackLaid`). A file whose lists take one laying comes back as
 * `stackLaid` gives it. tests/ui/binders/upgrades-one-laying.test.ts holds the laying by its own reading.
 */
export function forgeLaid(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  const all = [...each(copy)];
  interface Cells { name: LayoutElement; pips: LayoutElement[]; end: LayoutElement }
  const lists = new Map<LayoutElement | undefined, Cells[]>();
  for (const { row, id } of rowsOf(copy)) {
    const name = kids(row).find((k) => k.text_key?.endsWith(`.${id}`) === true), end = endCell(row);
    if (!isKind(id) || name === undefined || end === null) continue;
    const holder = all.find((el) => kids(el).includes(row));
    lists.set(holder, [...(lists.get(holder) ?? []), { name, pips: kids(row).filter((k) => [...each([k])].some((p) => p.part === 'pips')), end }]);
  }
  const hair = 1e-6;
  const topOf = (el: LayoutElement): number => el.box![1]!, footOf = (el: LayoutElement): number => el.box![1]! + el.box![3]!;
  const over = (r: Cells): boolean => [...r.pips, r.end].every((el) => footOf(r.name) <= topOf(el) + hair);
  const place = (to: LayoutElement, from: LayoutElement): void => {
    to.box = structuredClone(from.box!);
    if (from.align === undefined) delete to.align; else to.align = from.align;
    if (from.lines === undefined) delete to.lines; else to.lines = from.lines;
  };
  for (const list of lists.values()) {
    const model = list.find(over);
    if (model === undefined) continue;
    for (const r of list.filter((c) => !over(c))) {
      place(r.name, model.name);
      r.pips.forEach((p, i) => place(p, model.pips[i]!));
      place(r.end, model.end);
    }
  }
  layStack(copy);
  return copy;
}
const MEASURES = new Set(['box', 'scroll', 'content_h', 'size', 'focus']);
/** A tree without the composer's own measures and the app's ring: what is left is what a binder says. */
export const sayings = (elements: LayoutElement[]): unknown => JSON.parse(JSON.stringify(elements, (k, v: unknown) => (MEASURES.has(k) ? undefined : v)));
const filled = (row: LayoutElement): number => [...each(kids(row))].filter((p) => p.part === 'pips' && p.state?.includes('filled') === true).length;
/** The account a composed forge shows, read off the file itself. */
export function forgeOn(elements: LayoutElement[]): ForgeView {
  const rows = rowsOf(elements);
  const ranks: Record<string, number> = {};
  for (const { row, id } of rows) if (isKind(id)) ranks[id] = filled(row);
  return {
    gold: plain(named(elements, 'wallet')!.text!),
    ranks,
    singles: rows.filter(({ row, id }) => isSingle(id) && endCell(row)?.text_key === 'menu.upgrades.owned').map((r) => r.id),
    selected: rows.find((r) => r.row.state === 'selected')!.id,
  };
}
/** The account a composed Store shows, read off the file itself. */
/** The things gold buys: for sale from the start, or a found weapon once revealed. */
const BOUGHT_KINDS: readonly string[] = ['none', 'reveal'];
export function storeOn(elements: LayoutElement[]): StoreView {
  const tiles = tilesOf(elements);
  const ids = tiles.map((t) => idOn(t)!);
  const cleared: Record<number, number> = {};
  for (const t of tiles) { const lock = itemOf(idOn(t)!)!.lock; if (lock.kind === 'lord' && stateOn(t) !== 'lord') cleared[lock.land.number] = lock.land.levels.length; }
  const deeds: Record<string, number> = {};
  for (const t of tiles) { const lock = itemOf(idOn(t)!)!.lock; if (lock.kind === 'deed' && stateOn(t) === 'owned') deeds[lock.deed] = deedTarget(lock.deed)!; }
  const task = find(elements, (el) => el.text_key === 'menu.store.achievement_task');
  const picked = named(elements, 'selected thing')!.name_id!;
  const lock = itemOf(picked)!.lock;
  if (task !== null && lock.kind === 'deed') deeds[lock.deed] = plain(String(task.vars!['done']));
  return {
    gold: plain(named(elements, 'wallet')!.text!),
    tab: tabOn(elements)!,
    picked,
    owned: tiles.filter((t) => stateOn(t) === 'owned' && BOUGHT_KINDS.includes(itemOf(idOn(t)!)!.lock.kind)).map((t) => idOn(t)!),
    cleared,
    revealed: ids.filter((id) => itemOf(id)!.lock.kind === 'reveal'),
    deeds,
    fresh: tiles.filter((t) => kids(t).some((k) => k.text_key === 'menu.main.new')).map((t) => idOn(t)!),
    // A file that shows the stand-in of a turned figure is one step turned: the composed moment says no more of it.
    ...(turnedOn(elements) ? { turn: turnStepDeg() } : {}),
  };
}

/** A file's elements composed in the window of its family, at the family's reference size. */
export function composedOf(file: LayoutFile, elements: LayoutElement[] = file.elements, more: Partial<ComposeOptions> = {}): Composed {
  const ref = referenceSize(file.shape);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: file.shape !== FAMILIES[0], insets: referenceInsets(file.shape) };
  return compose({ ...file, elements }, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, ...more });
}
/** The ids of the controls that take a press when a file's elements are composed in the window of its family. */
export function pressable(file: LayoutFile, elements: LayoutElement[] = file.elements): string[] {
  return [...new Set(composedOf(file, elements).controls.filter((c) => c.enabled).map((c) => c.id))];
}
/** The schema's word for a picture drawn whole in its box (src/ui/layouts/SCHEMA.md l.95). */
const WHOLE = 'contain';
/** The file of the item an element is the whole picture of (src/ui/item-art.ts), or null: a picture of no item, or one cut. */
export const artOn = (el: LayoutElement): string | null => {
  const id = el.picture !== undefined && el.fit === WHOLE && el.crop === undefined ? itemArt(el.picture) : null;
  return id === null ? null : itemAddress(id);
};
/** The files of the items' pictures the composer tells the painter for a file's elements, in their order. */
export const artsTold = (file: LayoutFile, elements: LayoutElement[] = file.elements): string[] => composedOf(file, elements).items.flatMap((item) => (item.kind === 'rect' && item.art !== undefined ? [item.art.address] : []));
/** Two boxes share ground; an edge met is none. */
export const laps = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
/** The live controls of a shown file that a reducer does not take and a DEAD list does not name. */
export function unanswered(controls: readonly string[], press: (control: string) => unknown, dead: Readonly<Record<string, string>>): string[] {
  return controls.filter((id) => press(id) === null && dead[id] === undefined);
}

/** What a file shows, element by element: its name, its part, its state, its words, and whether it is hidden. Vars are read as the words they make, so a number and its digits are one. */
export const look = (elements: LayoutElement[]): unknown[] => [...each(elements)].map((el) => [el.name, el.part ?? null, el.state ?? null, said(el), el.hidden === true]);
/** The context a binder is handed for a carried file, with the road's view where one is given. */
export function contextOf(screen: string, of: Carried, elements: LayoutElement[], view?: unknown): BindContext {
  return { screen, state: null, ui: freshRunUi(), file: { ...of.file, elements }, ...(view === undefined ? {} : { view }) } as BindContext;
}
/** A carried file bound, with the road's view where one is given: a copy; the file stays. */
export function boundOf(bind: Binder, screen: string, of: Carried, view?: unknown): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  bind(elements, contextOf(screen, of, elements, view));
  return elements;
}
/** The value imports a source file names, as written. */
export const importsOf = (path: string): string[] => [...readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8').matchAll(/^import (?!type )[^;]*? from '([^']+)';/gm)].map((m) => m[1]!);

/**
 * What a weapon's total reads in the results' list Damage by weapon (kit/addenda/040-a-weapons-total-written-short.md),
 * from the digits of the whole number alone, by no division: the binder's arithmetic is not the tests'. The
 * addendum's form, none of the game's: "three figures" (rules 2, 3), a letter for three digits, whole "under ten
 * thousand" (rule 4: four digits), the sign "a full stop" (rule 5); the letters by their keys.
 */
export const TOTAL_FIGURES = 3;
export const TOTAL_WHOLE_TO = 4;
export const TOTAL_STOP = '.';
export const TOTAL_SHORT_KEYS = ['run.result.damage_total_k', 'run.result.damage_total_m'] as const;
export function totalReads(total: number): string {
  const d = String(Math.round(total));
  if (d.length <= TOTAL_WHOLE_TO) return count(total);
  const unit = Math.floor((d.length - 1) / TOTAL_FIGURES);
  const before = d.length - unit * TOTAL_FIGURES;
  const n = before >= TOTAL_FIGURES ? d.slice(0, before) : `${d.slice(0, before)}${TOTAL_STOP}${d.slice(before, TOTAL_FIGURES)}`;
  return words(TOTAL_SHORT_KEYS[unit - 1]!, { n });
}

/** The rule between two blocks of the level panel's rows, as the Land view's files name it. */
export const PANEL_RULE = 'block rule';
/**
 * A pane of the level panel's rows with its rule rows closed (a copy): every rule shown stands at the foot of
 * what is shown over it, and what is shown under it begins there. The height of a rule row and the window's
 * own height are the plan's rules of the panel, laid by the binder for the level's own rows and held by
 * tests/ui/binders/land_view-panel.test.ts; a test of the rows' own composition reads the rows without them.
 * Rules with nothing shown between them (a block the level has not, not yet closed) close as one.
 */
export function rulesClosed<P extends LayoutElement>(pane: P): P {
  const out = structuredClone(pane);
  const [TOP, TALL] = [1, 3];
  const all = kids(out).filter((k) => k.box !== undefined);
  const topOf = (k: LayoutElement): number => k.box![TOP]!;
  const footOf = (k: LayoutElement): number => k.box![TOP]! + k.box![TALL]!;
  const move = (k: LayoutElement, to: number): void => { k.box = k.box!.map((n, i) => (i === TOP ? to : n)); };
  const rows = (): LayoutElement[] => all.filter((k) => k.hidden !== true && k.name !== PANEL_RULE);
  const done = new Set<LayoutElement>();
  for (const rule of all.filter((k) => k.hidden !== true && k.name === PANEL_RULE).sort((a, b) => topOf(a) - topOf(b))) {
    if (done.has(rule)) continue;
    const over = Math.max(0, ...rows().filter((k) => topOf(k) < topOf(rule)).map(footOf));
    const below = rows().filter((k) => topOf(k) > topOf(rule));
    const under = below.length === 0 ? Math.max(over, footOf(rule)) : Math.min(...below.map(topOf));
    for (const k of all) {
      if (k.hidden !== true && k.name === PANEL_RULE && !done.has(k) && topOf(k) < under) { move(k, over); done.add(k); }
      else if (!done.has(k) && topOf(k) >= under) move(k, topOf(k) + over - under);
    }
  }
  return out;
}
