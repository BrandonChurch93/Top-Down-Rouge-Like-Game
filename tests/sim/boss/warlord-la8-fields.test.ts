// Addendum 014 on the build's own fields: the standard's place (rules 1, 2, 4) and the guards' posts (rule
// 3 "a guard on every post, and a rider has a counted passage along every side") on the fields of land 8's
// four levels with a Warlord's fight, as the field's own module lays them from a seed.
//
// The other tests of the standard lay their own solids; here the solids, the walls of the map and the
// ring's spot are the build's: the field's solidsNear, state.field.bounds, and the boss's own ringSpot
// about a knight's place. The knight's places are the test's own, drawn evenly over the ground: no ride
// is ridden here, so the counts are a look at the fields and no measure of a fight (the trial's riders
// give that). Every length is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { makeFixture, solidGap, stubModules } from '../../../src/sim/contract/index';
import type { BossRing, Bounds, Fixture, LevelId, Solid } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import { ringSpot } from '../../../src/sim/boss/index';
import { levels } from '../../../src/data/index';
import { standardFits, standardPlace, standardStep } from '../../../src/sim/boss/warlord-la8';
import { NEAR } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const LAND = 8;
/** How many seeds a level is laid from, and how many places the knight is stood on in each: counts of the test. */
const SEEDS = 6;
const PLACES = 25;
/** The first seed, and how far the next lies: whole numbers of the test, no number of the game. */
const FIRST = 20261203;
const APART = 7919;
/** How far from the start the knight is stood on a field with no wall: a width of the test, many rings wide. */
const WIDE = 10;

/** The levels of the land with a Warlord's fight, from the data. */
const LEVELS: LevelId[] = levels.find((l) => l.number === LAND)!.levels
  .filter((lv) => lv.fights.some((x) => x.role === 'Warlord'))
  .map((lv) => `LA${LAND}.${lv.level}` as LevelId);

/** Even draws of the test's own, the same every run. */
function draws(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

type Lock = { f: Fixture; ring: BossRing; solids: Solid[]; bounds: Bounds | null; place: { x: number; y: number } | null };

/** The rings a level's fields give: each seed's field, the knight stood on free ground, the ring where the boss's own slide puts it. */
function locks(level: LevelId): Lock[] {
  const found: Lock[] = [];
  for (let k = 0; k < SEEDS; k++) {
    const seed = FIRST + k * APART;
    const stubs = stubModules();
    const f = makeFixture({ start: { level }, seed, modules: { rider, field, cards: stubs.cards, chests: stubs.chests } });
    const data = f.ctx.data;
    const r = data.number('boss_arena_radius_L');
    const clear = data.number('way_out_clear_L');
    const keep = data.number('boss_arena_slide_keep_inside_L');
    const body = data.number('rider_body_radius_L');
    const bounds = f.state.field.bounds ?? null;
    const next = draws(seed);
    const along = (lo: number | null, hi: number | null): number => (lo === null || hi === null ? (next() + next() - 1) * WIDE * r : lo + body + (hi - lo - body - body) * next());
    for (let p = 0; p < PLACES; ) {
      const knight = { x: along(bounds?.x0 ?? null, bounds?.x1 ?? null), y: along(bounds?.y0 ?? null, bounds?.y1 ?? null) };
      const about = field.solidsNear(f.state, f.ctx, knight, r + r - keep);
      if (about.some((s) => solidGap(s.shape, knight.x, knight.y) < body)) continue;
      p += 1;
      const spot = ringSpot(about, knight, r, clear, keep);
      const ring = { ...f.state.boss?.ring, x: spot.x, y: spot.y, r } as BossRing;
      const solids = field.solidsNear(f.state, f.ctx, spot, r);
      found.push({ f, ring, solids, bounds, place: standardPlace(f.ctx, ring, solids, bounds) });
    }
  }
  return found;
}

describe('addendum 014 on the fields of land 8: the standard\'s place and the guards\' posts', () => {
  it('the land\'s levels with a Warlord\'s fight are read from the data, and there are some', () => {
    expect(LEVELS.length).toBeGreaterThan(0);
  });

  for (const level of LEVELS) {
    it(`${level}: every place found passes rule 2 on the field's own solids and walls; the middle where it passes, else a place whole steps off it; asked again, the same place`, () => {
      const all = locks(level);
      let middle = 0;
      let nearer = 0;
      for (const { f, ring, solids, bounds, place } of all) {
        const passes = standardFits(f.ctx, ring, solids, bounds, ring);
        if (place === null) {
          expect(passes).toBe(false);
          continue;
        }
        expect(standardFits(f.ctx, ring, solids, bounds, place)).toBe(true);
        expect(standardPlace(f.ctx, ring, field.solidsNear(f.state, f.ctx, ring, ring.r), bounds)).toEqual(place);
        if (passes) {
          expect(place).toEqual({ x: ring.x, y: ring.y });
          middle += 1;
        } else {
          const step = standardStep(f.ctx);
          expect(Math.abs((place.x - ring.x) / step - Math.round((place.x - ring.x) / step))).toBeLessThan(NEAR);
          expect(Math.abs((place.y - ring.y) / step - Math.round((place.y - ring.y) / step))).toBeLessThan(NEAR);
          expect(Math.hypot(place.x - ring.x, place.y - ring.y)).toBeGreaterThan(step - NEAR);
          nearer += 1;
        }
      }
      // The fields speak both ways: on some rings the middle passes and on some a nearer place is taken.
      expect(all).toHaveLength(SEEDS * PLACES);
      expect(middle).toBeGreaterThan(0);
      expect(nearer).toBeGreaterThan(0);
    });

    it(`${level}: every post of a square about the place, on whichever side it opens, and every corner of it, is a place a ground body may stand on: way_out_clear_L or more from every solid's edge, from the ring's wall and from the walls of the map`, () => {
      let posts = 0;
      for (const { f, ring, solids, bounds, place } of locks(level)) {
        if (place === null) continue;
        const half = f.ctx.data.number('hierarch.square_L') / 2;
        const off = f.ctx.data.number('hierarch.post_offset_L');
        const clear = f.ctx.data.number('way_out_clear_L');
        for (const out of [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }]) {
          // The two posts of the side, and the corner at its end (each corner once, going round).
          for (const along of [-off, off, half]) {
            const post = { x: place.x + out.x * half - out.y * along, y: place.y + out.y * half + out.x * along };
            let room = ring.r - Math.hypot(post.x - ring.x, post.y - ring.y);
            for (const s of solids) room = Math.min(room, solidGap(s.shape, post.x, post.y));
            if (bounds !== null) {
              if (bounds.x0 !== null) room = Math.min(room, post.x - bounds.x0);
              if (bounds.x1 !== null) room = Math.min(room, bounds.x1 - post.x);
              if (bounds.y0 !== null) room = Math.min(room, post.y - bounds.y0);
              if (bounds.y1 !== null) room = Math.min(room, bounds.y1 - post.y);
            }
            expect(room).toBeGreaterThan(clear - NEAR);
            posts += 1;
          }
        }
      }
      expect(posts).toBeGreaterThan(0);
    });
  }
});
