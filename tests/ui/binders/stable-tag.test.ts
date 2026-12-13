// THE NEW MARK OVER A MOUNT'S TILE (the map's row O2722, G2's half, piece B of three): the tag in sight.
// THE PLAN: game-plan/rulings/LR511.md l.174, (17)(ae): the tag stands "on a row's upper right corner ... never on
// the thing's picture nor on its name", "only a thing that is NEW now takes the tag's room", "The tag keeps its
// place until that tab is left or the screen is closed"; l.119, (14)(m): the tag "at the largest of its three Text
// sizes that holds in its room, never under its 100% size". game-plan/LEAD-RULINGS.md l.408, LR321 (2): "Never:
// smaller type, an ellipsis, an overlap, a touch rectangle under 48 by 48".
// THE LEAD'S RULINGS of Dec 13, 2026 that these tests hold, each named at its test: g2s229a (4), (5); g2s230a (1),
// (5), (6), (8); g2s231a (1) to (8); g2s234a (1) to (4); g2s235a (2), (4).
// THE SAMPLES: the composer's three moments of a new mount (pipeline/compose/moments/stable.py), carried. The
// binder's law (src/ui/binders/g2/stable-tag.ts) is held equal to them, and then held to the rulings on every
// file of the Stable that the game shows, with made sets of new mounts.
// No word and no number of the game is typed: the floors are read from src/data/ui/rules.json by name, the least
// clearance from the composed files, the counts from the lists they count.
import { describe, expect, it } from 'vitest';
import rules from '../../../src/data/ui/rules.json';
import { named } from '../../../src/ui/bind';
import { NEW_MOUNT, TAG, layNewTags } from '../../../src/ui/binders/g2/stable-tag';
import { STANDS } from '../../../src/ui/binders/g2/turn';
import { BUILT, MOUNTS, idOn, newSaveView, show, tickedOn, tilesOf } from '../../../src/ui/binders/stable';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried } from './g2-kit';
import type { Carried } from './g2-kit';

/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** APART, in this file's own words: between the right rim of the left tag and the left rim of the right one lies more than a hair of a unit. */
const apart = (clear: number): boolean => clear > HAIR;
const NONE = [].length, ONE = [NEW_MOUNT.one].length, TWO = [NEW_MOUNT.one, NEW_MOUNT.pair].length;
const SAMPLES: readonly string[] = Object.values(NEW_MOUNT);
/** The mount owned from the start is under no lord: it is never won, so no save of the game holds it new. */
const START = MOUNTS.find((m) => m.land === null)!;
const HELD = MOUNTS.filter((m) => m.land !== null);

const ALL = carried('stable');
/**
 * The files the game shows: the moments the Stable's binder names for a view (src/ui/binders/stable.ts `listed`,
 * and `ownOf` for an account with more cloths than one), in the twelve windows.
 */
const LISTED = ['stall_save_a', 'locked_mount', 'earned_mount', 'mutation_preview', 'horse_cloth_stepper'] as const;
const NAMED: readonly string[] = [...LISTED, ...LISTED.map((m) => `${m}${BUILT}`)];
const SHOWN = ALL.filter((c) => NAMED.includes(c.moment));
/** The cloth's stepper stands in the file: the account owns more cloths than one, and the stall is the lower for it. */
const hasStepper = (c: Carried): boolean => placed(c.file.elements).some((p) => p.el.role === 'stepper');
/** The front of the stall, in the twelve windows. */
const FRONT = SHOWN.filter((c) => c.moment === STANDS.stable.front);
const sibling = (of: Pick<Carried, 'family' | 'size'>) => (moment: string): LayoutFile | null =>
  ALL.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
const sample = (moment: string, of: Pick<Carried, 'family' | 'size'>): Carried | undefined => ALL.find((c) => c.moment === moment && c.family === of.family && c.size === of.size);
const windowOf = (c: Carried): string => `${c.family}${c.size}`;

interface Placed { el: LayoutElement; key: string; box: number[]; up: LayoutElement[] }
/** Every element with a box, its box on the page, its forebears, and a key of its place among the names. */
function placed(elements: LayoutElement[], ox = NONE, oy = NONE, up: LayoutElement[] = [], pre = ''): Placed[] {
  const out: Placed[] = [], seen = new Map<string, number>();
  for (const el of elements) {
    const n = (seen.get(el.name) ?? NONE) + ONE;
    seen.set(el.name, n);
    const key = `${pre}/${el.name}${n > ONE ? `#${n}` : ''}`;
    const b = el.box;
    const box = b === undefined ? [ox, oy, NONE, NONE] : [ox + b[0]!, oy + b[1]!, b[2]!, b[3]!];
    if (b !== undefined) out.push({ el, key, box, up });
    out.push(...placed(el.children ?? [], box[0]!, box[1]!, [...up, el], key));
  }
  return out;
}
const right = (b: number[]): number => b[0]! + b[2]!;
const foot = (b: number[]): number => b[1]! + b[3]!;
const crossed = (a: number[], b: number[]): boolean => a[0]! < right(b) - HAIR && b[0]! < right(a) - HAIR && a[1]! < foot(b) - HAIR && b[1]! < foot(a) - HAIR;
const holds = (o: number[], b: number[]): boolean => b[0]! >= o[0]! - HAIR && b[1]! >= o[1]! - HAIR && right(b) <= right(o) + HAIR && foot(b) <= foot(o) + HAIR;
const isTag = (el: LayoutElement): boolean => el.name.startsWith(TAG);
const isPicture = (el: LayoutElement): boolean => el.picture !== undefined;
const tileOf = (tag: Placed, all: Placed[]): Placed => all.find((p) => p.el.name === tag.el.name.slice(TAG.length))!;
/** The tags of a page from the left, row by row. */
const tagsOn = (all: Placed[]): Placed[] => all.filter((p) => isTag(p.el)).sort((a, b) => a.box[1]! - b.box[1]! || a.box[0]! - b.box[0]!);
/** What lies between each two tags of one row that are neighbours. */
function clears(all: Placed[]): number[] {
  const tags = tagsOn(all);
  return tags.slice(ONE).flatMap((t, i) => (Math.abs(t.box[1]! - tags[i]!.box[1]!) < HAIR ? [t.box[0]! - right(tags[i]!.box)] : []));
}
/** The tiles of a file by their rows, from the top, each from the left. */
function rowsOf(elements: LayoutElement[]): LayoutElement[][] {
  const tiles = tilesOf(elements);
  const tops = [...new Set(tiles.map((t) => t.box![1]!))].sort((a, b) => a - b);
  return tops.map((y) => tiles.filter((t) => t.box![1] === y).sort((a, b) => a.box![0]! - b.box![0]!));
}
/** A file of the game with the tiles named laid new, by the binder's law. */
function lay(of: Carried, names: readonly string[]): { elements: LayoutElement[]; all: Placed[]; laid: ReturnType<typeof layNewTags> } {
  const elements = structuredClone(of.file.elements);
  const laid = layNewTags(elements, (tile) => names.includes(tile.name), sibling(of));
  return { elements, all: placed(elements), laid };
}
/** What a tag lies over that it may not: anything drawn that is no forebear of it and does not hold the tiles' holder whole (the ground under the column). */
function under(tag: Placed, all: Placed[]): string[] {
  const holder = all.find((p) => p.el === tag.up[tag.up.length - ONE])!;
  return all.filter((p) => p !== tag && !tag.up.includes(p.el) && !holds(p.box, holder.box) && crossed(tag.box, p.box)).map((p) => p.key);
}
/** Every set of the tiles of a file that the game may show new: any of the mounts a lord holds (the first is owned from the start and is never won). */
function* sets(names: readonly string[]): Generator<string[]> {
  const total = TWO ** names.length;
  for (let mask = ONE; mask < total; mask += ONE) yield names.filter((_, i) => Math.floor(mask / TWO ** i) % TWO === ONE);
}
const shapeOf = (c: Carried): { gap_min: number; touch: boolean; touch_min: number[] } => (rules.shapes as unknown as Record<string, { gap_min: number; touch: boolean; touch_min: number[] }>)[c.file.shape]!;

describe('the NEW tag over a mount\'s tile (row O2722, piece B)', () => {
  it('the fixture: the three samples are carried, the first two in the twelve windows, and the game\'s files hold no tag', () => {
    expect(FRONT.map(windowOf).sort()).toEqual(FAMILIES.flatMap((f) => TEXT_SIZES.map((s) => `${f}${s}`)).sort());
    for (const moment of [NEW_MOUNT.one, NEW_MOUNT.pair]) expect(ALL.filter((c) => c.moment === moment).map(windowOf).sort(), moment).toEqual(FRONT.map(windowOf).sort());
    expect(ALL.filter((c) => c.moment === NEW_MOUNT.run).length).toBeGreaterThan(NONE);
    for (const c of SHOWN) expect(placed(c.file.elements).filter((p) => isTag(p.el)), c.name).toEqual([]);
    for (const c of ALL.filter((x) => SAMPLES.includes(x.moment))) expect(tagsOn(placed(c.file.elements)).length, c.name).toBeGreaterThan(NONE);
  });

  it('g2s230a (5): binder and composer are equal on each composed moment: every box of the same place, and every tag whole', () => {
    for (const s of ALL.filter((c) => SAMPLES.includes(c.moment))) {
      const want = placed(s.file.elements);
      const names = tagsOn(want).map((t) => t.el.name.slice(TAG.length));
      // The moment is the front's file but for the mounts won (a fixture of the composer's): its boxes are the front's.
      const { all, laid } = lay(FRONT.find((c) => windowOf(c) === windowOf(s))!, names);
      expect([...laid.tagged].sort(), s.name).toEqual([...names].sort());
      expect(laid.stopped, s.name).toBe(false);
      const got = new Map(all.map((p) => [p.key, p]));
      const both = want.filter((p) => got.has(p.key));
      expect(both.length, s.name).toBeGreaterThan(names.length);
      for (const p of both) for (const [i, v] of p.box.entries()) expect(Math.abs(got.get(p.key)!.box[i]! - v), `${s.name} ${p.key} [${i}]`).toBeLessThan(HAIR);
      for (const t of tagsOn(want)) {
        const mine = got.get(t.key);
        expect(mine, `${s.name} ${t.key}`).toBeDefined();
        // The tag as the library drew it (g2s230a (1), (6)): the same in all but its place and the composer's note.
        const { box: _b, note: _n, ...theirs } = t.el as LayoutElement & { note?: string };
        const { box: _c, ...own } = mine!.el;
        expect(own, `${s.name} ${t.key}`).toEqual(theirs);
      }
    }
  }, G2_READS_FILES_MS);

  it('g2s230a (6), LR511 (14)(m): in every window the tag is the composer\'s, never under its size at Text size 100%, and no narrower at a larger Text size', () => {
    for (const family of FAMILIES) {
      const widths = TEXT_SIZES.map((size) => tagsOn(placed(sample(NEW_MOUNT.one, { family, size })!.file.elements))[NONE]!.box);
      for (const [i, b] of widths.entries()) {
        expect(b[2]!, `${family} ${TEXT_SIZES[i]}`).toBeGreaterThanOrEqual(widths[NONE]![2]!);
        expect(b[3]!, `${family} ${TEXT_SIZES[i]}`).toBeGreaterThanOrEqual(widths[NONE]![3]!);
      }
    }
    for (const c of SHOWN) {
      const model = tagsOn(placed(sample(NEW_MOUNT.one, c)!.file.elements))[NONE]!.box;
      const names = tilesOf(c.file.elements).map((t) => t.name);
      for (const t of tagsOn(lay(c, [names[names.length - ONE]!]).all)) expect(t.box.slice(TWO), c.name).toEqual(model.slice(TWO));
    }
  });

  it('g2s231a (1), (2), (8): one new mount, whichever: its tag is flush with its tile\'s right rim and lies over no picture, name, check mark or tag; g2s231a (6): no nearer the page\'s rim than the least gap', () => {
    const none = new Set<string>();
    for (const c of SHOWN) {
      for (const tile of tilesOf(c.file.elements)) {
        const { all, laid } = lay(c, [tile.name]);
        if (laid.unroomed.length > NONE) {
          // g2s235a (2): no room without an overlap: no tag in that view, and nothing else of the page moved.
          expect(all.map((p) => [p.key, p.box]), `${c.name} ${tile.name}`).toEqual(placed(c.file.elements).map((p) => [p.key, p.box]));
          none.add(`${windowOf(c)} ${c.moment}`);
          continue;
        }
        expect(laid.tagged, `${c.name} ${tile.name}`).toEqual([tile.name]);
        const [tag] = tagsOn(all);
        expect(Math.abs(right(tag!.box) - right(tileOf(tag!, all).box)), `${c.name} ${tile.name}`).toBeLessThan(HAIR);
        expect(under(tag!, all), `${c.name} ${tile.name}`).toEqual([]);
        expect(tag!.box[0]!, `${c.name} ${tile.name}`).toBeGreaterThanOrEqual(shapeOf(c).gap_min - HAIR);
      }
    }
    // g2s235a (4), bound to the cause: where the stall cannot give ONE room without an overlap a new mount wears no
    // tag at all in that view. Today: one window, and there only the files with the cloth's stepper in the stall.
    const windows = [...new Set([...none].map((n) => n.split(' ')[NONE]!))];
    expect(windows, `one new mount gets no room for its tag in ${[...none].sort().join(', ')}: one window today, and only where the cloth's stepper stands; where a second window gets here the lead's g2s235a (4) asks that he be told`).toHaveLength(ONE);
    for (const c of SHOWN.filter((x) => windowOf(x) === windows[NONE])) expect(none.has(`${windowOf(c)} ${c.moment}`), c.name).toBe(hasStepper(c));
  }, G2_READS_FILES_MS);

  it('g2s231a (3): the tag of a new mount stands clear of the check mark on the mount ridden to its left', () => {
    let met = NONE;
    for (const c of SHOWN) {
      const tiles = tilesOf(c.file.elements);
      const ticked = tickedOn(tiles, named(c.file.elements, 'worn tick badge'));
      const next = ticked === undefined ? undefined : rowsOf(c.file.elements).flatMap((row) => row.slice(ONE).filter((_, i) => row[i] === ticked))[NONE];
      if (next === undefined) continue;
      met += ONE;
      const { all, laid } = lay(c, [next.name]);
      if (laid.unroomed.length > NONE) continue;
      const tick = all.find((p) => p.el.name === 'worn tick badge')!, [tag] = tagsOn(all);
      expect(crossed(tag!.box, tick.box), c.name).toBe(false);
      // The check mark keeps its place on its own tile: as far from the tile's right rim and from its top as before.
      const was = placed(c.file.elements), off = (list: Placed[]): number[] => {
        const k = list.find((p) => p.el.name === 'worn tick badge')!.box, t = list.find((p) => p.el.name === ticked!.name)!.box;
        return [right(t) - k[0]!, k[1]! - t[1]!];
      };
      for (const [i, v] of off(was).entries()) expect(Math.abs(off(all)[i]! - v), c.name).toBeLessThan(HAIR);
    }
    expect(met).toBeGreaterThan(NONE);
  });

  it('g2s229a (4), (5): the room is as high as the tag and the tiles\' gap; over the tag stands at least twice what is under it, in the first row too', () => {
    for (const c of FRONT) {
      const rows = rowsOf(c.file.elements);
      const gap = rows[NONE]![ONE]!.box![0]! - right(rows[NONE]![NONE]!.box!);
      for (const row of rows) {
        const before = placed(c.file.elements).find((p) => p.el.name === row[NONE]!.name)!;
        const { all } = lay(c, [row[NONE]!.name]);
        const [tag] = tagsOn(all), tile = tileOf(tag!, all);
        const below = tile.box[1]! - foot(tag!.box);
        // What stands over the tag: the nearest thing drawn above it that is no ground of the column.
        const holder = all.find((p) => p.el === tag!.up[tag!.up.length - ONE])!;
        const above = all.filter((p) => !isTag(p.el) && !tag!.up.includes(p.el) && !holds(p.box, holder.box) && p.box[0]! < right(tag!.box) && tag!.box[0]! < right(p.box) && foot(p.box) <= tag!.box[1]! + HAIR);
        const over = tag!.box[1]! - Math.max(...above.map((p) => foot(p.box)), holder.el.clip === undefined ? -Infinity : holder.box[1]!);
        expect(below, `${c.name} under`).toBeGreaterThan(NONE);
        expect(over, `${c.name} over`).toBeGreaterThanOrEqual(TWO * below - HAIR);
        // The room: the row's tiles stand lower in their holder by the tag's height and the gap, and no more.
        const holderBefore = placed(c.file.elements).find((p) => p.el.name === holder.el.name)!;
        expect(Math.abs((tile.box[1]! - holder.box[1]!) - (before.box[1]! - holderBefore.box[1]!) - (tag!.box[3]! + gap)), `${c.name} room`).toBeLessThan(HAIR);
      }
    }
  });

  it('g2s231a (4), (8): two new neighbours, whichever: their tags stand clear by no less than the least clearance of the composed files; g2s231a (5): the layout gives in ONE window today', () => {
    // The least clearance, as the composed files of two new neighbours hold it (g2s234a (1): "the one the laid file gives").
    const least = Math.min(...ALL.filter((c) => c.moment === NEW_MOUNT.pair).flatMap((c) => clears(placed(c.file.elements))));
    expect(apart(least)).toBe(true);
    // A guard (floor reader 5's word (2) of 1:28:47 PM): the binder reads the clearance from the composed file of two
    // new neighbours of its own window, the composer the least among the files where every two neighbours' tags
    // stand clear with nothing given. Were a composed file of two itself the short one, the binder would read the
    // short clearance there and its `short` might say false. None is: no composed file of two stands under the
    // least that the files hold with nothing given, reckoned here as the composer reckons it.
    const ungiven = FRONT.flatMap((c) => {
      const two = ALL.find((p) => p.moment === NEW_MOUNT.pair && windowOf(p) === windowOf(c))!;
      const wide = tagsOn(placed(two.file.elements))[NONE]!.box[2]!;
      const each = rowsOf(c.file.elements).flatMap((row) => row.slice(ONE).map((t, i) => t.box![0]! - row[i]!.box![0]! - wide));
      return Math.min(...each) > HAIR ? each : [];
    });
    expect(ungiven.length).toBeGreaterThan(NONE);
    expect(least, 'a composed file of two new neighbours is itself short').toBeGreaterThanOrEqual(Math.min(...ungiven) - HAIR);
    const gave = new Set<string>();
    for (const c of SHOWN) {
      for (const row of rowsOf(c.file.elements)) {
        for (const [i, b] of row.slice(ONE).entries()) {
          const a = row[i]!, { all, laid } = lay(c, [a.name, b.name]);
          const where = `${c.name} ${a.name} + ${b.name}`;
          expect(laid.stopped, where).toBe(false);
          if (laid.unroomed.length > NONE) continue; // no room in that view (g2s235a (2)): counted in its own test
          expect(laid.tagged.length, where).toBe(TWO);
          expect(Math.min(...clears(all)), where).toBeGreaterThanOrEqual(least - HAIR);
          for (const t of tagsOn(all)) expect(under(t, all), where).toEqual([]);
          if (laid.grown > NONE) {
            gave.add(windowOf(c));
            // The gap grows only between the two that are new; every other gap keeps its width (g2s231a (4)).
            const was = row.slice(ONE).map((t, k) => t.box![0]! - right(row[k]!.box!));
            const now = row.map((t) => all.find((p) => p.el.name === t.name)!.box);
            for (const [k, g] of was.entries()) if (k !== i) expect(Math.abs(now[k + ONE]![0]! - right(now[k]!) - g), `${where} gap ${k}`).toBeLessThan(HAIR);
            expect(now[i + ONE]![0]! - right(now[i]!), where).toBeGreaterThan(was[i]!);
          }
        }
      }
    }
    expect([...gave], `the tags of two new neighbours stand clear with nothing given in every window but one; the layout gives in ${[...gave].join(', ')}: where a second window gets here the lead's g2s231a (5) asks that he be told`).toHaveLength(ONE);
  }, G2_READS_FILES_MS);

  it('g2s234a (2) to (4), g2s235a (2), (4): any set of mounts won may be new: tags never touch nor lie over anything; no picture and no tile under its floor; the short case is ONE and the case with no room is in TWO windows', () => {
    const short = new Set<string>(), unroomed = new Set<string>();
    for (const c of SHOWN) {
      const tiles = tilesOf(c.file.elements), shape = shapeOf(c), base = placed(c.file.elements);
      const won = tiles.filter((t) => idOn(t) !== START.id).map((t) => t.name);
      // A guard (floor reader 5's word (3) of 1:28:47 PM): below a tile is held to the lesser of its floor and the
      // side its file lays, so where a file laid a tile under its floor this clause would be silent. No file the
      // game shows lays one: were there one, it is a fault of the file and a row of the keeper's (g2s237a (4)).
      for (const t of tiles) {
        const was = base.find((x) => x.el.name === t.name)!;
        for (const side of [was.box[2]!, was.box[3]!]) expect(side, `${c.name} ${t.name}: the file lays a tile under its floor`).toBeGreaterThanOrEqual(shape.touch_min[NONE]! - HAIR);
        // A guard (his word (1)): the binder holds what the page's rim gives at nought whether or not the row's first
        // tile is new, the composer where it is new alone; they part only where a row begins nearer the page's rim
        // than the least gap. No file the game shows lays one.
        expect(was.box[NONE]!, `${c.name} ${t.name}: the file lays a tile nearer the page's rim than the least gap`).toBeGreaterThanOrEqual(shape.gap_min - HAIR);
      }
      for (const names of sets(won)) {
        const { all, laid } = lay(c, names);
        const where = `${c.name} ${names.length} new`;
        expect(laid.stopped, `${where}: no two tags would stay apart; the lead's g2s234a (4) asks that he be told`).toBe(false);
        expect([...laid.tagged, ...laid.unroomed].sort(), where).toEqual([...names].sort());
        for (const clear of clears(all)) expect(apart(clear), `${where}: two tags touch`).toBe(true);
        for (const t of tagsOn(all)) {
          expect(under(t, all), where).toEqual([]);
          expect(t.box[0]!, where).toBeGreaterThanOrEqual(shape.gap_min - HAIR);
        }
        // The floors (g2s231a (4), g2s234a (1)), read from the data by name: the touch size of the window's family.
        for (const t of tiles) {
          const p = all.find((x) => x.el.name === t.name)!, pic = all.find((x) => x.up[x.up.length - ONE] === p.el && isPicture(x.el))!;
          const was = base.find((x) => x.key === p.key)!, wasPic = base.find((x) => x.key === pic.key)!;
          if (laid.grown === NONE) {
            // Nothing given: every tile and its picture as wide as the file lays them.
            expect([p.box[2], pic.box[2]], where).toEqual([was.box[2], wasPic.box[2]]);
            continue;
          }
          // g2s237a (3): no picture under the floor, or under the size the file lays in that window where that is
          // less already; no drawn tile under the floor either way, or under what the file lays.
          const least = shape.touch_min[NONE]!;
          expect(pic.box[2]!, where).toBeGreaterThanOrEqual(Math.min(least, wasPic.box[2]!) - HAIR);
          for (const [k, side] of [p.box[2]!, p.box[3]!].entries()) expect(side, where).toBeGreaterThanOrEqual(Math.min(least, was.box[k + TWO]!) - HAIR);
        }
        if (laid.short) short.add(`${windowOf(c)} ${names.length}/${won.length}`);
        if (laid.unroomed.length > NONE) unroomed.add(windowOf(c));
      }
    }
    expect([...short], `short with tiles and rim at their floors, the tags stand clear by less than the least clearance: one case today, every mount won new in one window; here ${[...short].join(', ')}: where a second gets here the lead's g2s234a (4) asks that he be told`).toHaveLength(ONE);
    expect([...short][NONE]!.endsWith(` ${HELD.length}/${HELD.length}`)).toBe(true);
    expect([...unroomed], `a row with a new mount gets no room where the stall cannot give it without an overlap, and its mount wears no tag in that view: two windows today; here ${[...unroomed].join(', ')}: where a third gets here the lead's g2s235a (4) asks that he be told`).toHaveLength(TWO);
  }, G2_READS_FILES_MS);

  it('g2s237a (3): a made file whose tile pictures stand under their floor already: the tiles give no width there, the row takes it from the page\'s rim', () => {
    const cases = FRONT.flatMap((c) => {
      const row = rowsOf(c.file.elements)[NONE]!;
      const pair = row.slice(ONE).flatMap((b, i) => (idOn(row[i]!) !== START.id && lay(c, [row[i]!.name, b.name]).laid.grown > NONE ? [[row[i]!.name, b.name]] : []))[NONE];
      return pair === undefined ? [] : [{ c, pair }];
    });
    expect(cases).toHaveLength(ONE);
    const { c, pair } = cases[NONE]!, shape = shapeOf(c);
    // The made file: every tile's picture narrower than its floor by the least gap, as no file of the game lays it where the layout gives.
    const made = structuredClone(c.file.elements);
    for (const t of tilesOf(made)) for (const k of t.children ?? []) if (isPicture(k)) k.box![2] = shape.touch_min[NONE]! - shape.gap_min;
    const base = placed(made);
    const laid = layNewTags(made, (tile) => pair.includes(tile.name), sibling(c));
    const all = placed(made);
    expect(laid.stopped).toBe(false);
    expect(laid.tagged.length).toBe(TWO);
    expect(laid.out).toBeGreaterThan(NONE);
    for (const t of tilesOf(made)) {
      const p = all.find((x) => x.el.name === t.name)!, pic = all.find((x) => x.up[x.up.length - ONE] === p.el && isPicture(x.el))!;
      const was = base.find((x) => x.key === p.key)!, wasPic = base.find((x) => x.key === pic.key)!;
      expect([p.box[2], pic.box[2]], t.name).toEqual([was.box[2], wasPic.box[2]]);
    }
    for (const clear of clears(all)) expect(apart(clear)).toBe(true);
    for (const t of tagsOn(all)) expect(under(t, all)).toEqual([]);
  });

  it('g2s234a (3): in the short case the tiles stand at their floor, the row begins at the least gap from the page\'s rim, and the composed sample holds the same', () => {
    const cases = FRONT.flatMap((c) => {
      const won = tilesOf(c.file.elements).filter((t) => idOn(t) !== START.id).map((t) => t.name);
      const got = lay(c, won);
      return got.laid.short ? [{ c, got }] : [];
    });
    expect(cases).toHaveLength(ONE);
    const { c, got } = cases[NONE]!, shape = shapeOf(c);
    const first = got.all.find((p) => p.el.name === rowsOf(c.file.elements)[NONE]![NONE]!.name)!;
    expect(Math.abs(first.box[0]! - shape.gap_min)).toBeLessThan(HAIR);
    for (const p of got.all.filter((x) => isPicture(x.el) && tilesOf(got.elements).some((t) => x.up.includes(t)))) expect(Math.abs(p.box[2]! - shape.touch_min[NONE]!)).toBeLessThan(HAIR);
    const run = sample(NEW_MOUNT.run, c);
    expect(run).toBeDefined();
    expect(clears(placed(run!.file.elements)).length).toBe(clears(got.all).length);
    for (const [i, v] of clears(placed(run!.file.elements)).entries()) expect(Math.abs(clears(got.all)[i]! - v)).toBeLessThan(HAIR);
  });

  it('g2s231a (6): with the first tile new too, which no save of the game holds, the tags still never touch and stand on the page', () => {
    const stops: string[] = [];
    for (const c of FRONT) {
      const names = tilesOf(c.file.elements).map((t) => t.name);
      // EVERY set that holds the first tile (floor reader 5's word (5) of 1:28:47 PM: the runs from the first tile on
      // were tried alone before): the first alone, and the first with every set of the others.
      const first = names[NONE]!;
      for (const set of [[first], ...[...sets(names.slice(ONE))].map((rest) => [first, ...rest])]) {
        const { all, laid } = lay(c, set);
        if (laid.stopped) { stops.push(`${windowOf(c)} ${set.length}/${names.length}`); continue; }
        for (const clear of clears(all)) expect(apart(clear), `${c.name} ${set.length}`).toBe(true);
        for (const t of tagsOn(all)) {
          expect(under(t, all), `${c.name} ${set.length}`).toEqual([]);
          expect(t.box[0]!, `${c.name} ${set.length}`).toBeGreaterThanOrEqual(shapeOf(c).gap_min - HAIR);
        }
      }
    }
    // The one made case past the law (g2s234a (4)): EVERY tile new, the first too, where the tiles stand in one row at
    // their floor and the first tag keeps the least gap from the page's rim: no two tags would stay apart, and
    // nothing is given. No save of the game holds it: the first mount is never won (src/app/settle.ts writes a lord's).
    expect(stops, `with the first tile new, no two tags would stay apart in ${stops.join(', ')}: one made case today, every tile new in one window`).toHaveLength(ONE);
    expect(stops[NONE]!.endsWith(` ${MOUNTS.length}/${MOUNTS.length}`)).toBe(true);
  });

  it('g2s230a (8): where the stall gives the room, the mount\'s picture keeps its top and its middle, is drawn smaller from below and lies over nothing of the stall; a narrower tile holds its picture whole', () => {
    let gave = NONE;
    for (const c of SHOWN) {
      const isArt = (p: Placed): boolean => p.el.name.startsWith(STANDS.stable.art) && isPicture(p.el);
      const before = placed(c.file.elements).find(isArt);
      const names = tilesOf(c.file.elements).map((t) => t.name);
      const { all } = lay(c, [names[ONE]!]);
      const after = all.find(isArt);
      if (before === undefined || after === undefined) continue;
      if (Math.abs(after.box[3]! - before.box[3]!) < HAIR) continue; // a list that scrolls: the stall gives nothing
      gave += ONE;
      expect(Math.abs(after.box[1]! - before.box[1]!), c.name).toBeLessThan(HAIR);
      expect(Math.abs(after.box[0]! + after.box[2]! / TWO - before.box[0]! - before.box[2]! / TWO), c.name).toBeLessThan(HAIR);
      expect(after.box[3]!, c.name).toBeLessThan(before.box[3]!);
      expect(Math.abs(after.box[2]! / after.box[3]! - before.box[2]! / before.box[3]!), c.name).toBeLessThan(HAIR);
      // Over nothing that it did not lie over before: the name plate and the turn arrows stay clear of it.
      const lay0 = placed(c.file.elements);
      const over = (art: Placed, list: Placed[]): string[] => list.filter((p) => p !== art && !art.up.includes(p.el) && !p.up.includes(art.el) && crossed(art.box, p.box)).map((p) => p.key).sort();
      expect(over(after, all).filter((k) => !over(before, lay0).includes(k)), c.name).toEqual([]);
    }
    expect(gave).toBeGreaterThan(NONE);
    for (const c of ALL) for (const t of tilesOf(c.file.elements)) for (const k of t.children ?? []) if (isPicture(k)) expect((k as LayoutElement & { fit?: string }).fit, c.name).toBe('contain');
  });

  it('the Stable\'s binder: a mount new to the account wears the tag, a mount seen while the Stable stands keeps it (LR511 (17)(ae)), and with neither, or with no sample at hand, the file stays', () => {
    for (const c of FRONT) {
      const view = newSaveView();
      const plain = structuredClone(c.file.elements);
      show(plain, view, sibling(c));
      expect(placed(plain).filter((p) => isTag(p.el)), c.name).toEqual([]);
      for (const marks of [{ fresh: [HELD[NONE]!.id] }, { tagged: [HELD[NONE]!.id] }, { fresh: [HELD[NONE]!.id], tagged: [HELD[NONE]!.id] }]) {
        const elements = structuredClone(c.file.elements);
        show(elements, { ...view, ...marks }, sibling(c));
        const tags = placed(elements).filter((p) => isTag(p.el));
        expect(tags.map((t) => idOn(tilesOf(elements).find((tile) => tile.name === t.el.name.slice(TAG.length))!)), c.name).toEqual([HELD[NONE]!.id]);
      }
      const alone = structuredClone(c.file.elements);
      show(alone, { ...view, fresh: [HELD[NONE]!.id] });
      expect(alone, c.name).toEqual(plain);
    }
  });
});
