// THE NEW TAG AND THE PAGE'S LEFT RIM (the map's row O3735, its second half: the guard of the first tile).
// THE PLAN: game-plan/rulings/LR511.md l.174, (17)(ae), where the tag stands: "on a row's upper right corner, as
// on a tile at 100% and on a tab". The lead's g2s231a (2) and (6): the tag's room in width runs from its tile's
// right rim leftward, and where the row's first tile is new it is the TAG that keeps the least gap from the page's
// rim. The least gap is the data's (src/data/ui/rules.json `shapes`, `gap_min`).
// THE FAULT (floor reader 5's question of Dec 13, 2026, 1:03:20 PM; taken with this row by the lead's g2s241a
// (4)): the law keeps the first tag from the rim only where the layout gives (two new neighbours). Where nothing
// is given, a tag wider than its tile over the row's first tile is laid as far left as it is wide, nearer the
// page's rim than the least gap, or off the page.
// A MADE CASE, TWICE: no save of the game holds the first mount new (it is owned from the start and never won;
// STATED, src/app/settle.ts writes a lord's mount alone), so the cases are made by the tiles' names, with no
// account. And no file the game shows lays that tag nearer the rim than the least gap today (the tag steps down
// to the size that holds in its room; the second and third clauses hold it, green before the cure), so the
// fault is met only on a MADE FILE: a file the game shows with the tiles' holder moved toward the rim.
// WHAT THIS FILE HOLDS: on every file the game shows, with the first tile alone new and with every tile new, no
// tag begins nearer the page's left rim than the least gap (guards). On the made files: a tile whose tag would
// begin nearer the rim than the least gap, or off the page, wears no tag in that view, is told so (`unroomed`:
// it stays new, as in the row that gets no room) and no room is made for it; at the least gap itself it wears it.
// No word and no number of the game is typed: mounts, files and the least gap are read by name.
import { describe, expect, it } from 'vitest';
import rules from '../../../src/data/ui/rules.json';
import { TAG, layNewTags } from '../../../src/ui/binders/g2/stable-tag';
import { BUILT, MOUNTS, idOn, tilesOf } from '../../../src/ui/binders/stable';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { G2_READS_FILES_MS, carried } from './g2-kit';
import type { Carried } from './g2-kit';

const NONE = [].length, ONE = [TAG].length, TWO = [TAG, BUILT].length;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** The mount owned from the start: under no lord. */
const START = MOUNTS.find((m) => m.land === null)!;
const ALL = carried('stable');
/** The files the game shows (as tests/ui/binders/stable-tag.test.ts names them), in the twelve windows. */
const LISTED = ['stall_save_a', 'locked_mount', 'earned_mount', 'mutation_preview', 'horse_cloth_stepper'] as const;
const NAMED: readonly string[] = [...LISTED, ...LISTED.map((m) => `${m}${BUILT}`)];
const SHOWN = ALL.filter((c) => NAMED.includes(c.moment));
const sibling = (of: Pick<Carried, 'family' | 'size'>) => (moment: string): LayoutFile | null =>
  ALL.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
/** The least gap of a file's window, from the data. */
const leastGap = (c: Carried): number => (rules.shapes as unknown as Record<string, { gap_min: number }>)[c.file.shape]!.gap_min;

interface Placed { el: LayoutElement; box: number[] }
/** Every element with a box, and its box on the page. */
function placed(elements: LayoutElement[], ox = NONE, oy = NONE): Placed[] {
  const out: Placed[] = [];
  for (const el of elements) {
    const b = el.box;
    const box = b === undefined ? [ox, oy, NONE, NONE] : [ox + b[0]!, oy + b[1]!, b[2]!, b[3]!];
    if (b !== undefined) out.push({ el, box });
    out.push(...placed(el.children ?? [], box[0]!, box[1]!));
  }
  return out;
}
/** The tiles of a file as they lie on the page: the upper row first, each row from the left. */
const tilesIn = (c: Carried): Placed[] => {
  const tiles = tilesOf(c.file.elements);
  return placed(c.file.elements).filter((p) => tiles.includes(p.el)).sort((a, b) => a.box[1]! - b.box[1]! || a.box[0]! - b.box[0]!);
};
/** A file with the tiles of these names new: the tags laid, each with its box on the page, and what the law tells. */
function lay(c: Carried, names: readonly string[]): { tags: Placed[]; laid: ReturnType<typeof layNewTags>; grew: number } {
  const elements = structuredClone(c.file.elements);
  const laid = layNewTags(elements, (tile) => names.includes(tile.name), sibling(c));
  const all = placed(elements);
  const tile = (list: Placed[]): number => list.find((p) => p.el.name === names[NONE])!.box[1]!;
  return { tags: all.filter((p) => p.el.name.startsWith(TAG)), laid, grew: tile(all) - tile(placed(c.file.elements)) };
}

describe('the NEW tag and the page\'s left rim: the guard of the first tile (row O3735)', () => {
  it('the fixture: the first tile of every file the game shows is the mount owned from the start, and every window has its least gap', () => {
    expect(START).toBeDefined();
    expect(SHOWN.length).toBeGreaterThan(NONE);
    for (const c of SHOWN) {
      expect(idOn(tilesIn(c)[NONE]!.el), c.name).toBe(START.id);
      expect(leastGap(c), c.name).toBeGreaterThan(NONE);
    }
  }, G2_READS_FILES_MS);

  it('a guard, on the files as they are: the first tile alone new: its tag begins no nearer the page\'s left rim than the least gap; where its row gets no room it wears none, is told so, and no room is made', () => {
    let worn = NONE, bare = NONE;
    for (const c of SHOWN) {
      const first = tilesIn(c)[NONE]!.el.name;
      const { tags, laid, grew } = lay(c, [first]);
      for (const t of tags) expect(t.box[0]!, `${c.name} ${t.el.name}`).toBeGreaterThanOrEqual(leastGap(c) - HAIR);
      if (tags.length === ONE) {
        worn += ONE;
        expect(laid.tagged, c.name).toEqual([first]);
        expect(laid.unroomed, c.name).toEqual([]);
      } else {
        bare += ONE;
        expect(tags, c.name).toEqual([]);
        expect(laid.tagged, c.name).toEqual([]);
        expect(laid.unroomed, c.name).toEqual([first]);
        // No room is made over a row none of whose tiles wears a tag: the first tile stands where the file laid it.
        expect(Math.abs(grew), c.name).toBeLessThan(HAIR);
      }
    }
    // Both are met today; where one is met no more the clause is red, to be read again.
    expect(worn).toBeGreaterThan(NONE);
    expect(bare).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('a guard, on the files as they are: every tile new, the first too: no tag begins nearer the page\'s left rim than the least gap, and every tile is told as tagged or as wearing none', () => {
    for (const c of SHOWN) {
      const names = tilesIn(c).map((p) => p.el.name);
      const { tags, laid } = lay(c, names);
      for (const t of tags) expect(t.box[0]!, `${c.name} ${t.el.name}`).toBeGreaterThanOrEqual(leastGap(c) - HAIR);
      expect(tags.map((t) => t.el.name.slice(TAG.length)).sort(), c.name).toEqual([...laid.tagged].sort());
      expect([...laid.tagged, ...laid.unroomed].sort(), c.name).toEqual([...names].sort());
    }
  }, G2_READS_FILES_MS);

  it('A MADE FILE, the holder moved toward the rim: a first tag that would begin nearer the rim than the least gap, or off the page, is not laid: the tile is told as wearing none and no room is made; at the least gap itself it is laid', () => {
    let made = NONE;
    for (const c of SHOWN) {
      const first = tilesIn(c)[NONE]!.el.name;
      const rest = lay(c, [first]);
      if (rest.tags.length !== ONE) continue; // a file whose row gets no room: not of this clause
      const least = leastGap(c);
      /** The file with the tiles' holder moved so that the first tile's tag would begin at `to` on the page. */
      const moved = (to: number): Carried => {
        const file = structuredClone(c.file);
        const holder = file.elements.find((e) => (e.children ?? []).some((k) => k.name === first));
        expect(holder?.box, c.name).toBeDefined();
        holder!.box![NONE] = holder!.box![NONE]! - (rest.tags[NONE]!.box[NONE]! - to);
        return { ...c, file };
      };
      // At the least gap itself: laid, where it would be.
      const edge = lay(moved(least), [first]);
      expect(edge.tags.map((t) => t.box[NONE]!), c.name).toHaveLength(ONE);
      expect(Math.abs(edge.tags[NONE]!.box[NONE]! - least), c.name).toBeLessThan(HAIR);
      expect(edge.laid.tagged, c.name).toEqual([first]);
      // Half the least gap from the rim, and half the least gap off the page: not laid.
      for (const to of [least / TWO, -least / TWO]) {
        const near = lay(moved(to), [first]);
        expect(near.tags, `${c.name} at ${to}`).toEqual([]);
        expect(near.laid.tagged, `${c.name} at ${to}`).toEqual([]);
        expect(near.laid.unroomed, `${c.name} at ${to}`).toEqual([first]);
        expect(Math.abs(near.grew), `${c.name} at ${to}`).toBeLessThan(HAIR);
      }
      made += ONE;
    }
    expect(made).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);
});
