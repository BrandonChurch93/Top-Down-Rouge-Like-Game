// WHAT ENDS A MOUNT'S NEW, THE STABLE'S HALF (the map's row O3735).
// THE PLAN: game-plan/rulings/LR511.md l.174, (17)(ae): "a thing is NEW from the moment it is revealed, won or
// granted until it has stood whole in view once in its own place (a tile in its tab, a row in its list); a focus
// or a tap on it counts as that." and "The tag keeps its place until that tab is left or the screen is closed".
// THE LEAD'S g2s235a (3): a new mount whose row got no room wears no tag in that view and STAYS NEW; its NEW ends
// when its tile has stood whole in view once WITH its tag, or by a focus or a tap on it.
// THE FAULT: the Stable ends a mount's NEW on a tap of its tile alone (src/ui/binders/stable.ts `press`), so a
// mount that stood whole in view under its tag stays new until each is tapped, which the plan calls a chore.
// THE SEAM: a deed comes to the save only as the step of a press (src/ui/road.ts), and what stands in view is
// the page's to tell (src/ui/binders/store.ts, the NOT DONE of `SEEN_NEW`). So the Stable gives the page two
// things and this file holds both: `stoodWhole`, which names of the bound elements the new mounts that stand
// whole in view with their tags, as the lists are scrolled; and `seenControl`, the control the page presses for
// each mount so named, or focused: the deed of its seeing with the mount kept marked in the view and the pick
// not moved. The page's call of the two is the app's half and is not held here.
// No word and no number of the game is typed: mounts, files, the page and the deed are read by name.
import { describe, expect, it } from 'vitest';
import rules from '../../../src/data/ui/rules.json';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { TAG } from '../../../src/ui/binders/g2/stable-tag';
import * as stable from '../../../src/ui/binders/stable';
import { BUILT, MOUNTS, idOn, mountControl, newSaveView, press, show, tilesOf, viewOf } from '../../../src/ui/binders/stable';
import type { StableView } from '../../../src/ui/binders/stable';
import { SEEN_NEW } from '../../../src/ui/binders/store';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { G2_READS_FILES_MS, carried } from './g2-kit';
import type { Carried } from './g2-kit';

/** How far a list stands scrolled, in the layout's units; a list not named stands at rest. */
type Scrolled = (list: LayoutElement) => number;
/** What this row adds to the Stable's file, read loosely so that the file is typed before and after the cure. */
interface Seam {
  seenControl?: (id: string) => string;
  stoodWhole?: (elements: LayoutElement[], shape: string, scrolled?: Scrolled) => string[];
}
const seam: Seam = stable as unknown as Seam;
/** The control of a mount seen, or the clause is red in its own words. */
function seenControl(id: string): string {
  expect(seam.seenControl, 'the Stable gives the page no control for a mount seen').toBeTypeOf('function');
  return seam.seenControl!(id);
}
/** The new mounts that stand whole in view with their tags, or the clause is red in its own words. */
function stoodWhole(elements: LayoutElement[], shape: string, scrolled?: Scrolled): string[] {
  expect(seam.stoodWhole, 'the Stable does not tell the page which new mounts stand whole in view').toBeTypeOf('function');
  return seam.stoodWhole!(elements, shape, scrolled);
}

const NONE = [].length, ONE = [TAG].length, TWO = [TAG, BUILT].length;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** A mount under a lord: the game can write it new (the mount owned from the start is never won). */
const HELD = MOUNTS.filter((m) => m.land !== null);
const ALL = carried('stable');
/** The files the game shows (as tests/ui/binders/stable-tag.test.ts names them), in the twelve windows. */
const LISTED = ['stall_save_a', 'locked_mount', 'earned_mount', 'mutation_preview', 'horse_cloth_stepper'] as const;
const NAMED: readonly string[] = [...LISTED, ...LISTED.map((m) => `${m}${BUILT}`)];
const SHOWN = ALL.filter((c) => NAMED.includes(c.moment));
const sibling = (of: Pick<Carried, 'family' | 'size'>) => (moment: string): LayoutFile | null =>
  ALL.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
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
/** How far a list can be scrolled: what it holds less what it shows. */
const reach = (list: Placed): number => Math.max(NONE, (list.el.content_h ?? NONE) - list.box[3]!);

/** A file bound with one new mount: the tile, its tag where it wears one, and the list that scrolls over them where there is one. */
function bound(c: Carried, id: string, scrolled: Scrolled = AT_REST): { elements: LayoutElement[]; all: Placed[]; tile: Placed; tag: Placed | undefined; list: Placed | undefined } {
  const elements = structuredClone(c.file.elements);
  show(elements, { ...newSaveView(), fresh: [id] }, sibling(c));
  const all = placed(elements, scrolled);
  const name = tilesOf(elements).find((t) => idOn(t) === id)!.name;
  const tile = all.find((p) => p.el.name === name)!;
  const tag = all.find((p) => p.el.name === `${TAG}${name}`);
  const over = tile.up.filter((f) => clips(f) && f.content_h !== undefined).at(-ONE);
  return { elements, all, tile, tag, list: all.find((p) => p.el === over) };
}

describe('what ends a mount\'s NEW, the Stable\'s half (row O3735)', () => {
  it('the fixture: mounts under a lord, files in every window, and a window where the tiles lie in a list that scrolls', () => {
    expect(HELD.length).toBeGreaterThan(NONE);
    expect(SHOWN.length).toBeGreaterThan(NONE);
    for (const shape of Object.keys(rules.shapes)) expect(SHOWN.filter((c) => c.file.shape === shape).length, shape).toBeGreaterThan(NONE);
    const first = HELD[NONE]!.id;
    expect(SHOWN.filter((c) => bound(c, first).list !== undefined).length).toBeGreaterThan(NONE);
    expect(SHOWN.filter((c) => bound(c, first).list === undefined).length).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('the control of a mount seen: the deed of its seeing, the mount kept marked once, the pick not moved; nothing where the mount is not new', () => {
    for (const m of HELD) {
      const control = seenControl(m.id);
      expect(control, m.id).not.toBe(mountControl(m.id));
      const other = MOUNTS.find((o) => o.id !== m.id)!;
      for (const picked of [null, other.id]) {
        const view: StableView = { ...newSaveView(), picked, fresh: [m.id] };
        const step = press(view, control);
        expect(step, m.id).toEqual({ kind: 'deed', view: { ...view, tagged: [m.id] }, deed: { type: SEEN_NEW, thing: m.id }, then: 'stay' });
        // Seen again while it is marked and still in the account's list: marked once.
        expect(press(step!.view, control)?.view.tagged, m.id).toEqual([m.id]);
        // The account answers with the mount out of its list of the new: the mark stays while the Stable stands.
        expect(viewOf({ ...emptyKept(), fresh: [] }, step!.view).tagged, m.id).toEqual([m.id]);
      }
      // A mount that is not new asks nothing: no deed, no step.
      expect(press(newSaveView(), control), m.id).toBeNull();
      expect(press({ ...newSaveView(), tagged: [m.id] }, control), m.id).toBeNull();
    }
    // A tap on a new mount's tile is as before (a guard, green before the cure): its seeing beside the pick.
    const m = HELD[NONE]!;
    const tapped = press({ ...newSaveView(), fresh: [m.id] }, mountControl(m.id));
    expect(tapped).toMatchObject({ kind: 'deed', deed: { type: SEEN_NEW, thing: m.id }, then: 'stay' });
    expect(tapped!.view.picked).toBe(m.id);
  });

  it('at rest, in every file the game shows: a new mount is named whole in view where its tile and its tag stand whole in the page and in every list over them, and nowhere else; a mount that is not new is never named', () => {
    const m = HELD[NONE]!;
    let named = NONE;
    for (const c of SHOWN) {
      const { elements, all, tile, tag } = bound(c, m.id);
      const whole = tag !== undefined && inView(tile, all, pageOf(c)) && inView(tag, all, pageOf(c));
      expect(stoodWhole(elements, c.file.shape), c.name).toEqual(whole ? [m.id] : []);
      if (whole) named += ONE;
      const plain = structuredClone(c.file.elements);
      show(plain, newSaveView(), sibling(c));
      expect(stoodWhole(plain, c.file.shape), c.name).toEqual([]);
    }
    expect(named).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('the lead\'s g2s235a (3): a new mount whose row got no room wears no tag in that view; it is not named, so it STAYS NEW', () => {
    const m = HELD[NONE]!;
    let bare = NONE;
    for (const c of SHOWN) {
      const { elements, all, tile, tag } = bound(c, m.id);
      if (tag !== undefined) continue;
      bare += ONE;
      // Its tile stands whole in view all the same: it is the tag that is wanting.
      expect(inView(tile, all, pageOf(c)), c.name).toBe(true);
      expect(stoodWhole(elements, c.file.shape), c.name).toEqual([]);
    }
    // No such file is no leave to drop the clause: it is red where the cause is met nowhere, to be read again.
    expect(bare).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('where the tiles lie in a list that scrolls: a tile cut by the list\'s rim is not named, and a tile whole under a tag that is cut is not named', () => {
    const m = HELD[NONE]!;
    let cutTile = NONE, cutTag = NONE;
    for (const c of SHOWN) {
      const rest = bound(c, m.id);
      if (rest.list === undefined || rest.tag === undefined) continue;
      const list = rest.list;
      // By its name: each binding is of a copy of the file, so the list is not the same thing twice.
      const by = (off: number): Scrolled => (el) => (el.name === list.el.name && el.content_h !== undefined ? off : NONE);
      // The list moved up by the tile's top and half its height: the tile is cut in two.
      const half = rest.tile.box[1]! - list.box[1]! + rest.tile.box[3]! / TWO;
      if (half <= reach(list) + HAIR) {
        const then = bound(c, m.id, by(half));
        expect(inView(then.tile, then.all, pageOf(c)), c.name).toBe(false);
        expect(stoodWhole(then.elements, c.file.shape, by(half)), c.name).toEqual([]);
        cutTile += ONE;
      }
      // The list moved up by the tag's top and half its height, where the tile then still stands whole: the tag is cut.
      const part = rest.tag.box[1]! - list.box[1]! + rest.tag.box[3]! / TWO;
      if (part > HAIR && part <= reach(list) + HAIR) {
        const then = bound(c, m.id, by(part));
        if (inView(then.tile, then.all, pageOf(c)) && !inView(then.tag!, then.all, pageOf(c))) {
          expect(stoodWhole(then.elements, c.file.shape, by(part)), c.name).toEqual([]);
          cutTag += ONE;
        }
      }
    }
    expect(cutTile).toBeGreaterThan(NONE);
    expect(cutTag).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);
});
