// WHAT ENDS A THING'S NEW IN THE STORE, THE BINDER'S HALF (the map's row O3821; the lead's g2s245a (3)).
// THE PLAN: game-plan/rulings/LR511.md l.174, (17)(ae): "a thing is NEW from the moment it is revealed, won or
// granted until it has stood whole in view once in its own place (a tile in its tab, a row in its list); a focus
// or a tap on it counts as that." and "The tag keeps its place until that tab is left or the screen is closed".
// THE FAULT: the Store ends a thing's NEW on a tap of its tile alone (src/ui/binders/store.ts `press`; its own
// NOT DONE at `SEEN_NEW`), so a thing that stood whole in view under its tag stays new until each is tapped.
// THE SEAM, as the Stable's of row O3735: a deed comes to the save only as the step of a press (src/ui/road.ts)
// and what stands in view is the page's to tell. So the Store gives the page two things and this file holds
// both: `stoodWhole`, which names of the bound elements the new things whose tiles stand whole in view with
// their tags, as the stock stands scrolled; and `seenControl`, the control the page presses for each thing so
// named, or focused: the deed of its seeing with the thing kept marked in the view and the pick not moved.
// The page's call of the two is the app's half (the same row, the apps builder's) and is not held here.
// No word and no number of the game is typed: things, tabs, files, the page and the deed are read by name.
import { describe, expect, it } from 'vitest';
import rules from '../../../src/data/ui/rules.json';
import { kids } from '../../../src/ui/bind';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import * as store from '../../../src/ui/binders/store';
import { BUILT, ITEMS, SEEN_NEW, idOn, press, show, stockOf, tileControl, tilesOf, viewOf } from '../../../src/ui/binders/store';
import type { StoreView } from '../../../src/ui/binders/store';
import type { LayoutElement } from '../../../src/ui/layouts';
import { G2_READS_FILES_MS, carried, storeOn } from './g2-kit';
import type { Carried } from './g2-kit';

/** How far a list stands scrolled, in the layout's units; a list not named stands at rest. */
type Scrolled = (list: LayoutElement) => number;
/** What this row adds to the Store's file, read loosely so that the file is typed before and after the cure. */
interface Seam {
  seenControl?: (id: string) => string;
  stoodWhole?: (elements: LayoutElement[], shape: string, scrolled?: Scrolled) => string[];
}
const seam: Seam = store as unknown as Seam;
/** The control of a thing seen, or the clause is red in its own words. */
function seenControl(id: string): string {
  expect(seam.seenControl, 'the Store gives the page no control for a thing seen').toBeTypeOf('function');
  return seam.seenControl!(id);
}
/** The new things that stand whole in view with their tags, or the clause is red in its own words. */
function stoodWhole(elements: LayoutElement[], shape: string, scrolled?: Scrolled): string[] {
  expect(seam.stoodWhole, 'the Store does not tell the page which new things stand whole in view').toBeTypeOf('function');
  return seam.stoodWhole!(elements, shape, scrolled);
}

const NONE = [].length, ONE = [BUILT].length;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** The key of the word a NEW tag says (tests/ui/binders/store.test.ts reads a tile's tag by it too). */
const NEW_KEY = 'menu.main.new';
/** The files the game shows: the Store's, without the built samples. */
const SHOWN = carried('store').filter((c) => !c.moment.endsWith(BUILT));
/** The page of a file, in the layout's units, from the data. */
const pageOf = (c: Carried): number[] => [NONE, NONE, ...(rules.shapes as unknown as Record<string, { pt: number[] }>)[c.file.shape]!.pt];

interface Placed { el: LayoutElement; box: number[]; up: LayoutElement[] }
/** Every element with a box, its box on the page as the lists stand scrolled, and its forebears. */
function placed(elements: LayoutElement[], scrolled: Scrolled, ox = NONE, oy = NONE, up: LayoutElement[] = []): Placed[] {
  const out: Placed[] = [];
  for (const el of elements) {
    const b = el.box;
    const box = b === undefined ? [ox, oy, NONE, NONE] : [ox + b[0]!, oy + b[1]!, b[2]!, b[3]!];
    if (b !== undefined) out.push({ el, box, up });
    out.push(...placed(el.children ?? [], scrolled, box[0]!, box[1]! - scrolled(el), [...up, el]));
  }
  return out;
}
const AT_REST: Scrolled = () => NONE;
const right = (b: number[]): number => b[0]! + b[2]!;
const foot = (b: number[]): number => b[1]! + b[3]!;
/** WHOLE IN, in this file's own words: no side of the box lies more than a hair outside; a list that scrolls down alone is asked up and down alone. */
const wholeIn = (o: number[], b: number[], downAlone = false): boolean =>
  (downAlone || (b[0]! >= o[0]! - HAIR && right(b) <= right(o) + HAIR)) && b[1]! >= o[1]! - HAIR && foot(b) <= foot(o) + HAIR;
const clips = (el: LayoutElement): boolean => el.clip !== undefined && el.clip !== false;
/** IN VIEW WHOLE, in this file's own words: whole in the page and whole in every forebear that shows only what lies inside it. */
function inView(p: Placed, all: Placed[], page: number[]): boolean {
  if (!wholeIn(page, p.box)) return false;
  return p.up.filter(clips).every((f) => { const at = all.find((q) => q.el === f); return at === undefined || wholeIn(at.box, p.box, f.clip === 'y'); });
}
/** The tag a tile wears, in this file's own words: its child that says the word of the new. */
const tagOf = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.text_key === NEW_KEY);

interface Bound { elements: LayoutElement[]; view: StoreView; all: Placed[]; tiles: LayoutElement[] }
/** A file bound with these things new on the tab it shows, and every element placed as the lists stand scrolled. */
function bound(c: Carried, fresh: (stock: string[]) => string[], scrolled: Scrolled = AT_REST): Bound {
  const elements = structuredClone(c.file.elements);
  const base = storeOn(elements);
  const view: StoreView = { ...base, fresh: fresh(stockOf(base).map((i) => i.id)) };
  show(elements, view);
  return { elements, view, all: placed(elements, scrolled), tiles: tilesOf(elements) };
}
/** The things whose tiles wear a tag and stand, tile and tag, whole in view: in this file's own words. */
function whole(c: Carried, b: Bound): string[] {
  const page = pageOf(c);
  return b.tiles.filter((t) => {
    const tag = tagOf(t), at = b.all.find((p) => p.el === t), tagAt = b.all.find((p) => p.el === tag);
    return tag !== undefined && at !== undefined && tagAt !== undefined && inView(at, b.all, page) && inView(tagAt, b.all, page);
  }).map((t) => idOn(t)!);
}
/** The list a file's tiles lie in, where one shows only what lies inside it. */
const listOf = (b: Bound): LayoutElement | undefined => b.all.find((p) => p.el === b.tiles[NONE])?.up.filter(clips).at(-ONE);
const every = (stock: string[]): string[] => stock;
const none = (): string[] => [];

describe('what ends a thing\'s NEW in the Store, the binder\'s half (row O3821)', () => {
  it('the fixture: files in every window, each with its tiles in a list that shows only what lies inside it, and things on every tab', () => {
    expect(SHOWN.length).toBeGreaterThan(NONE);
    for (const shape of Object.keys(rules.shapes)) expect(SHOWN.filter((c) => c.file.shape === shape).length, shape).toBeGreaterThan(NONE);
    for (const c of SHOWN) expect(listOf(bound(c, none)), c.name).toBeDefined();
    for (const tab of new Set(ITEMS.map((i) => i.tab))) expect(SHOWN.some((c) => storeOn(structuredClone(c.file.elements)).tab === tab), tab).toBe(true);
  }, G2_READS_FILES_MS);

  it('the control of a thing seen: the deed of its seeing, the thing kept marked once, the pick not moved; nothing where the thing is not new or not of the tab that stands', () => {
    const tabs = new Set<string>();
    for (const c of SHOWN) {
      const base = storeOn(structuredClone(c.file.elements));
      if (tabs.has(base.tab)) continue;
      tabs.add(base.tab);
      for (const item of stockOf(base)) {
        const control = seenControl(item.id);
        expect(control, item.id).not.toBe(tileControl(item.id));
        const view: StoreView = { ...base, fresh: [item.id] };
        const step = press(view, control);
        expect(step, item.id).toEqual({ kind: 'deed', view: { ...view, tagged: [item.id] }, deed: { type: SEEN_NEW, thing: item.id }, then: 'stay' });
        // Seen again while it is marked and still in the account's list: marked once.
        expect(press(step!.view, control)?.view.tagged, item.id).toEqual([item.id]);
        // The account answers with the thing out of its list of the new: the mark stays while the tab stands.
        expect(viewOf({ ...emptyKept(), fresh: [] }, step!.view).tagged, item.id).toEqual([item.id]);
        // A thing that is not new asks nothing: no deed, no step.
        expect(press({ ...base, fresh: [] }, control), item.id).toBeNull();
        expect(press({ ...base, fresh: [], tagged: [item.id] }, control), item.id).toBeNull();
      }
      // A new thing of another tab has not stood in its own place: nothing.
      const other = ITEMS.find((i) => i.tab !== base.tab)!;
      expect(press({ ...base, fresh: [other.id] }, seenControl(other.id)), other.id).toBeNull();
      // A tap on a new thing's tile is as before (a guard, green before the cure): its seeing beside the pick.
      const item = stockOf(base)[NONE]!;
      const tapped = press({ ...base, fresh: [item.id] }, tileControl(item.id));
      expect(tapped).toMatchObject({ kind: 'deed', deed: { type: SEEN_NEW, thing: item.id }, then: 'stay' });
      expect(tapped!.view.picked).toBe(item.id);
    }
    expect(tabs.size).toBeGreaterThan(ONE);
  }, G2_READS_FILES_MS);

  it('at rest, in every file the game shows: a new thing is named whole in view where its tile and its tag stand whole in the page and in the list over them, and nowhere else; with nothing new, nothing is named', () => {
    let named = NONE, cut = NONE;
    for (const c of SHOWN) {
      const b = bound(c, every);
      const want = whole(c, b);
      expect([...stoodWhole(b.elements, c.file.shape)].sort(), c.name).toEqual([...want].sort());
      named += want.length;
      cut += b.tiles.filter((t) => tagOf(t) !== undefined).length - want.length;
      const bare = bound(c, none);
      expect(stoodWhole(bare.elements, c.file.shape), c.name).toEqual([]);
    }
    // Both sides are met by the files: things named, and tagged things not named because the list cuts them.
    expect(named).toBeGreaterThan(NONE);
    expect(cut).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('where the stock stands scrolled: a tile the list\'s upper rim cuts is not named, and a tile that the scroll brings whole into view is', () => {
    let brought = NONE, lost = NONE;
    for (const c of SHOWN) {
      const rest = bound(c, every);
      const list = listOf(rest)!, was = whole(c, rest);
      const listAt = rest.all.find((p) => p.el === list)!;
      // The first tagged tile that the list's foot cuts at rest; the list scrolled until its foot stands on the list's.
      const below = rest.all.find((p) => rest.tiles.includes(p.el) && tagOf(p.el) !== undefined && foot(p.box) > foot(listAt.box) + HAIR && wholeIn(pageOf(c), [p.box[0]!, listAt.box[1]!, p.box[2]!, p.box[3]!]));
      if (below === undefined) continue;
      const by = foot(below.box) - foot(listAt.box);
      const scrolled: Scrolled = (el) => (el.name === list.name ? by : NONE);
      const now = bound(c, every, scrolled);
      const want = whole(c, now);
      expect([...stoodWhole(now.elements, c.file.shape, scrolled)].sort(), c.name).toEqual([...want].sort());
      const id = idOn(below.el)!;
      if (!was.includes(id) && want.includes(id)) brought += ONE;
      lost += was.filter((w) => !want.includes(w)).length;
    }
    expect(brought).toBeGreaterThan(NONE);
    expect(lost).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('a made file that holds no tag: a new thing wears none in that view and is not named, so it stays new', () => {
    const c = SHOWN[NONE]!;
    const elements = structuredClone(c.file.elements);
    for (const t of tilesOf(elements)) t.children = kids(t).filter((k) => k.text_key !== NEW_KEY);
    const base = storeOn(elements);
    show(elements, { ...base, fresh: stockOf(base).map((i) => i.id) });
    expect(tilesOf(elements).filter((t) => tagOf(t) !== undefined)).toEqual([]);
    expect(stoodWhole(elements, c.file.shape)).toEqual([]);
  }, G2_READS_FILES_MS);
});
