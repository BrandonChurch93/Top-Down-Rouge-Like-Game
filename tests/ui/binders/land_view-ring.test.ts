// THE RING OF THE PICKED SEAL PASSES UNDER ITS FIND BADGE (O2074, the lead's order of Dec 8, 2026, 1:04 PM MT).
// THE RULING, as mailed: "the find badge is drawn over the ring of the picked seal, in every window, at every
// text size, on every land; the ring passes under it." SEEN BY THE LEAD: "on Land 4 level 3 at text size 150
// the ring is drawn over the badge and cuts the hatchet in two, before and after alike; on levels 5 and 8 of
// Land 1 at 100 the badge stands over the ring."
// THE PLAN the badge stands by: game-plan/LEAD-RULINGS.md l.183, LR126: found-weapon silhouettes "sit on dark
// badges with at least 3:1 contrast between silhouette and badge attached to those numbered seals"; l.541,
// LR418: "the dark shape on that level's seal becomes the weapon's own icon and stays, bought or not."
// THE FAULT: every carried file lays the ring directly before the seal its own sample picks, so the seal and
// its badge are drawn over it. The binder moves the ring's box to the seal the player picks and leaves it
// where it stood in the file's order: picked before the sample's seal, the ring is drawn after the picked seal
// and over its badge.
// WHAT IS READ: every carried file of the Land view (each window at each Text size), every level of the rules'
// own reveal schedule (src/sim/cards/pool.ts), picked while locked, to win, won and with the whole land won,
// its weapon dark and revealed; each case composed as the page composes it, and the order of the drawn things
// read from the composed list. No level, land, weapon or word is typed here.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/pool';
import { each, kids } from '../../../src/ui/bind';
import { levelName } from '../../../src/ui/binders/g2/account';
import { bind, momentOf, screens } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import type { LayoutElement } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { G2_READS_FILES_MS, boundOf, carried, composedOf } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const RING = /^selected ring \(seal (\d+)\)$/;
const sealOf = (level: number): string => `seal ${level}`;
const badgeOf = (level: number): string => `seal ${level} badge`;

/** The states a picked level can stand in, by the levels won. */
const STANDS = {
  locked: (): number[] => [],
  open: (all: number[], level: number): number[] => all.filter((n) => n < level),
  won: (all: number[], level: number): number[] => all.filter((n) => n <= level),
  past: (all: number[]): number[] => all,
} as const;
type Stand = keyof typeof STANDS;
const SHOWN = { dark: (): string[] => [], revealed: (weapon: string): string[] => [weapon] } as const;
type Shown = keyof typeof SHOWN;

interface Lent { land: string; all: number[]; level: number; weapon: string }
/** Every level the schedule lends a weapon on, with its land's levels. */
const LENT: Lent[] = levels.flatMap((land) => {
  const all = land.levels.map((l) => l.level);
  return all.flatMap((level) => {
    const row = REVEAL_SCHEDULE.find((r) => String(r.level) === levelName(land.code!, level));
    return row === undefined ? [] : [{ land: land.code!, all, level, weapon: String(row.weapon) }];
  });
});

interface Laid extends Lent { of: Carried; what: string; elements: LayoutElement[] }
const LAID: Laid[] = [];

/** The places, in the composed order, of the things an element draws: those the list loses when it is left out. */
function placesOf(of: Carried, elements: LayoutElement[], without: LayoutElement[]): number[] {
  const rest = new Map<string, number>();
  for (const item of composedOf(of.file, without).items) { const k = JSON.stringify(item); rest.set(k, (rest.get(k) ?? NONE) + ONE); }
  const out: number[] = [];
  composedOf(of.file, elements).items.forEach((item, at) => {
    const k = JSON.stringify(item);
    const left = rest.get(k) ?? NONE;
    if (left > NONE) rest.set(k, left - ONE); else out.push(at);
  });
  return out;
}
/** The elements with one of them, at any depth, left out: a copy; the given list stays. */
function leftOut(elements: LayoutElement[], name: string): LayoutElement[] {
  const copy = structuredClone(elements).filter((el) => el.name !== name);
  for (const el of each(copy)) if (el.children !== undefined) el.children = el.children.filter((k) => k.name !== name);
  return copy;
}

describe('the ring of the picked seal passes under its find badge (O2074)', () => {
  // The hook's own time limit, by its name (the lead's ruling of Dec 9, 2026, 3:57 AM MT: "Every beforeAll of
  // tests/ui/binders that READS THE CARRIED FILES carries the named limit G2_READS_FILES_MS as its second argument"):
  // it binds the carried files, as the tests do.
  beforeAll(async () => {
    await widths();
    for (const lent of LENT) {
      for (const stand of Object.keys(STANDS) as Stand[]) {
        for (const shown of Object.keys(SHOWN) as Shown[]) {
          const view: LandView = { gold: NONE, land: lent.land, level: lent.level, cleared: STANDS[stand](lent.all, lent.level), revealed: SHOWN[shown](lent.weapon) };
          for (const of of FILES.filter((f) => f.moment === momentOf(view))) {
            LAID.push({ ...lent, of, what: `${of.name}, ${lent.land} level ${lent.level} ${stand} ${shown}`, elements: boundOf(bind, SCREEN, of, view) });
          }
        }
      }
    }
  }, G2_READS_FILES_MS);

  it('reads every level of the schedule, picked in each state with its weapon dark and revealed, on a file of each window at each Text size; each has one ring, on the picked seal, and that seal bears its find badge', () => {
    expect(LENT.length).toBe(REVEAL_SCHEDULE.length);
    expect(LENT.length).toBeGreaterThan(NONE);
    const windows = new Set(FILES.map((f) => `${f.family}${f.size}`)).size;
    expect(windows).toBeGreaterThan(NONE);
    expect(LAID.length).toBe(LENT.length * Object.keys(STANDS).length * Object.keys(SHOWN).length * windows);
    const misses: string[] = [];
    for (const { what, level, elements } of LAID) {
      const rings = elements.filter((el) => RING.test(el.name));
      if (rings.length !== ONE) { misses.push(`${what}: ${rings.length} rings`); continue; }
      if (Number(rings[NONE]!.name.match(RING)![ONE]) !== level) misses.push(`${what}: the ring is named "${rings[NONE]!.name}"`);
      const seal = elements.find((el) => el.name === sealOf(level));
      if (seal === undefined || !kids(seal).some((k) => k.name === badgeOf(level))) misses.push(`${what}: the picked seal bears no find badge`);
    }
    expect(misses).toEqual([]);
  });

  it('every thing the find badge draws is drawn after every thing the ring draws: the badge stands over the ring', () => {
    const misses: string[] = [];
    for (const { what, of, level, elements } of LAID) {
      const ring = elements.find((el) => RING.test(el.name));
      if (ring === undefined) { misses.push(`${what}: no ring`); continue; }
      const ringAt = placesOf(of, elements, leftOut(elements, ring.name));
      const badgeAt = placesOf(of, elements, leftOut(elements, badgeOf(level)));
      if (ringAt.length === NONE || badgeAt.length === NONE) { misses.push(`${what}: the ring draws ${ringAt.length} things, the badge ${badgeAt.length}`); continue; }
      if (Math.max(...ringAt) > Math.min(...badgeAt)) misses.push(`${what}: the ring is drawn at ${Math.max(...ringAt)}, the badge from ${Math.min(...badgeAt)}`);
    }
    expect(misses.length, misses.slice(NONE, LENT.length).join('\n')).toBe(NONE);
  });

  it('the ring stands in the order as every carried file lays it: directly before the seal it rings', () => {
    for (const of of FILES) {
      const at = of.file.elements.findIndex((el) => RING.test(el.name));
      expect(at, of.name).toBeGreaterThanOrEqual(NONE);
      expect(of.file.elements[at + ONE]?.name, of.name).toBe(sealOf(Number(of.file.elements[at]!.name.match(RING)![ONE])));
    }
    const misses: string[] = [];
    for (const { what, level, elements } of LAID) {
      const at = elements.findIndex((el) => RING.test(el.name));
      if (elements[at + ONE]?.name !== sealOf(level)) misses.push(`${what}: after the ring stands "${elements[at + ONE]?.name}"`);
    }
    expect(misses.length, misses.slice(NONE, LENT.length).join('\n')).toBe(NONE);
  });
});
