// THE LANE'S SEALS KEEP THEIR MIDDLES AND TAKE THEIR LOOK'S SIZE (the lead's order of Dec 7, 2026, 10:47 PM MT, on
// the third screens helper's finding of 10:46 PM: on the upright phone, on a fresh save, seal 4 is drawn larger
// than its neighbours and its number and padlock stand left of its middle; "THE CURE, his pick and my ruling: a
// seal that changes its look takes the size of the sample about its own middle, and the ring is moved by middles").
// The file's seal of the level to win is laid larger than the others in some windows. A seal the binder gives
// another look kept its own box and took what stands on the sample of that look, laid for the sample's size.
// WHAT IS READ: every carried file of the Land view (the four windows, every Text size, every moment), laid for
// every level to win next the land holds, with every level picked. No size, place, level or name is typed here:
// the sizes are the file's own seals', the levels the data's.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { each, kids } from '../../../src/ui/bind';
import { screens, show } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import type { LayoutElement } from '../../../src/ui/layouts';
import { G2_READS_FILES_MS, carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
/** A middle is half a side from a corner. */
const HALF = 2;
const LAND = levels[NONE]!;
const ALL = LAND.levels.map((l) => l.level);
/** Every level to win next: each level of the land, and the one past the last (every level won). */
const FRONTIERS = [...ALL, ALL[ALL.length - ONE]! + ONE];

type Boxed = LayoutElement & { box: number[] };
const sealsOn = (elements: LayoutElement[]): Map<number, Boxed> =>
  new Map([...each(elements)].flatMap((el) => { const m = /^seal (\d+)$/.exec(el.name); return m === null || !el.box ? [] : [[Number(m[ONE]), el as Boxed] as const]; }));
const isBadge = (el: LayoutElement): boolean => / badge$/.test(el.name);
/** What a piece on a seal is, without the seal's number: "number", "tick", "padlock". */
const kindOf = (el: LayoutElement): string => el.name.replace(/^seal \d+ /, '');
const corner = (el: Boxed): [number, number] => [el.box[NONE]!, el.box[ONE]!];
const sides = (el: Boxed): [number, number] => [el.box[HALF]!, el.box[HALF + ONE]!];
const middle = (el: Boxed): [number, number] => { const [x, y] = corner(el); const [w, h] = sides(el); return [x + w / HALF, y + h / HALF]; };
/** Where a piece on a seal stands from the seal's middle: its own middle, in the seal's box, less half the seal's sides. */
const fromMiddle = (seal: Boxed, piece: Boxed): [number, number] => { const [mx, my] = middle(piece); const [w, h] = sides(seal); return [mx - w / HALF, my - h / HALF]; };
const near = (a: readonly number[], b: readonly number[], what: string): void => { a.forEach((v, i) => expect(v, what).toBeCloseTo(b[i]!)); };

const viewOf = (level: number, frontier: number): LandView => ({ gold: NONE, land: LAND.code!, level, cleared: ALL.filter((n) => n < frontier) });
function shown(elements: LayoutElement[], level: number, frontier: number): LayoutElement[] {
  const made = structuredClone(elements);
  show(made, viewOf(level, frontier));
  return made;
}
/** The level picked where the test is not about the pick: the level to win next, the last where every level is won. */
const pickAt = (frontier: number): number => Math.min(frontier, ALL[ALL.length - ONE]!);

describe('the seals of the lane: a seal given another look', () => {
  it('reads files whose seals are not all of one size: the fault can be met', () => {
    const mixed = FILES.filter((of) => new Set([...sealsOn(of.file.elements).values()].map((s) => sides(s).join())).size > ONE);
    expect(FILES.length).toBeGreaterThan(NONE);
    expect(mixed.length, 'files that lay one look of a seal larger than another').toBeGreaterThan(NONE);
  });

  // Each of the two below looks at every file to its end and names every file that fails, with the first seal it
  // fails on (the lead's word of Dec 7, 2026, 11:04 PM MT: "it is the RULE that is cured, not one window: the
  // test fails first on every one of the 12 and holds all 36 after").
  it('keeps its own middle and takes the size its look has in the file, in every window, at every Text size, for every level to win', () => {
    const fails: string[] = [];
    for (const of of FILES) {
      const file = sealsOn(of.file.elements);
      const sizesOf = (state: string | undefined): string[] => [...file.values()].filter((s) => s.state === state).map((s) => sides(s).join());
      let first: string | null = null;
      for (const frontier of FRONTIERS) {
        const made = sealsOn(shown(of.file.elements, pickAt(frontier), frontier));
        expect(made.size, of.name).toBe(file.size);
        for (const [n, seal] of made) {
          const what = `${of.name}, the level to win ${frontier}, seal ${n} (${seal.state})`;
          near(middle(seal), middle(file.get(n)!), `${what}: its middle`);
          if (!sizesOf(seal.state).includes(sides(seal).join())) first ??= `${what}: its sides ${sides(seal).join()}, the file's of that look ${[...new Set(sizesOf(seal.state))].join(' or ')}`;
        }
      }
      if (first !== null) fails.push(first);
    }
    expect(fails, `${fails.length} of ${FILES.length} files lay a seal at a size that is not its look's`).toEqual([]);
  });

  it('what stands on it (its number, its tick or padlock) stands from its middle as on the file\'s seal of that look', () => {
    const fails: string[] = [];
    for (const of of FILES) {
      const file = [...sealsOn(of.file.elements).values()];
      /** By look and piece: where the file lays the piece from its seal's middle, and its sides. */
      const laid = new Map<string, string[]>();
      for (const seal of file) for (const k of kids(seal).filter((p) => !isBadge(p) && p.box)) {
        const key = `${seal.state} ${kindOf(k)}`;
        laid.set(key, [...(laid.get(key) ?? []), [...fromMiddle(seal, k as Boxed), ...sides(k as Boxed)].join()]);
      }
      let first: string | null = null;
      for (const frontier of FRONTIERS) {
        for (const [n, seal] of sealsOn(shown(of.file.elements, pickAt(frontier), frontier))) {
          for (const k of kids(seal).filter((p) => !isBadge(p) && p.box)) {
            const stands = [...fromMiddle(seal, k as Boxed), ...sides(k as Boxed)].join();
            const wanted = laid.get(`${seal.state} ${kindOf(k)}`) ?? [];
            if (!wanted.includes(stands)) first ??= `${of.name}, the level to win ${frontier}, seal ${n} (${seal.state}), its ${kindOf(k)}: from the middle and its sides ${stands}, the file's ${[...new Set(wanted)].join(' or ')}`;
          }
        }
      }
      if (first !== null) fails.push(first);
    }
    expect(fails, `${fails.length} of ${FILES.length} files lay a piece of a seal off its place from the seal's middle`).toEqual([]);
  });

  it('its badge keeps its place in the window', () => {
    let badges = NONE;
    for (const of of FILES) {
      const file = sealsOn(of.file.elements);
      const placeOf = (seal: Boxed, badge: Boxed): number[] => { const [x, y] = corner(seal); const [bx, by] = corner(badge); return [x + bx, y + by, ...sides(badge)]; };
      for (const frontier of FRONTIERS) {
        for (const [n, seal] of sealsOn(shown(of.file.elements, pickAt(frontier), frontier))) {
          const was = kids(file.get(n)!).filter(isBadge);
          const now = kids(seal).filter(isBadge);
          expect(now.map((b) => b.name), `${of.name}, the level to win ${frontier}, seal ${n}`).toEqual(was.map((b) => b.name));
          now.forEach((b, i) => { near(placeOf(seal, b as Boxed), placeOf(file.get(n)!, was[i] as Boxed), `${of.name}, the level to win ${frontier}, ${b.name}`); badges += ONE; });
        }
      }
    }
    expect(badges, 'badges looked at').toBeGreaterThan(NONE);
  });

  it('the ring stands about the middle of the seal picked, at the file\'s own size, whichever level is picked', () => {
    const ringOn = (elements: LayoutElement[]): Boxed => [...each(elements)].find((el) => el.name.startsWith('selected ring')) as Boxed;
    for (const of of FILES) {
      const ring = ringOn(of.file.elements);
      for (const frontier of FRONTIERS) {
        for (const level of ALL) {
          const made = shown(of.file.elements, level, frontier);
          const what = `${of.name}, the level to win ${frontier}, the level picked ${level}`;
          near(middle(ringOn(made)), middle(sealsOn(made).get(level)!), `${what}: the ring's middle`);
          near(sides(ringOn(made)), sides(ring), `${what}: the ring's size`);
        }
      }
    }
  });

  it('the knight stands from the middle of the seal of the level to win as the file lays it from its own', () => {
    const knightsOn = (elements: LayoutElement[]): Boxed[] => [...each(elements)].filter((el) => el.name.startsWith('knight ') && el.box) as Boxed[];
    const from = (seal: Boxed, piece: Boxed): number[] => { const [sx, sy] = middle(seal); const [px, py] = middle(piece); return [px - sx, py - sy, ...sides(piece)]; };
    for (const of of FILES) {
      const file = sealsOn(of.file.elements);
      // The file's own level to win: its seal with nothing on it (the binder's reading of the sample).
      const own = [...file.values()].find((s) => kids(s).length === NONE)!;
      const laid = knightsOn(of.file.elements).map((k) => from(own, k));
      expect(laid.length, of.name).toBeGreaterThan(NONE);
      for (const frontier of ALL) {
        const made = shown(of.file.elements, frontier, frontier);
        const seal = sealsOn(made).get(frontier)!;
        knightsOn(made).forEach((k, i) => near(from(seal, k), laid[i]!, `${of.name}, the level to win ${frontier}, ${k.name}`));
      }
    }
  });
});
