// Shatter the Hot Slab (game-plan/boss-cards/LA6-ashen-citadel.md l.106, l.107): the edges of its rule that
// tests/sim/boss/skylord-la6.test.ts did not hold. A sweep of single changed lines (the lead's sb33 of
// Dec 10, 2026) left four changes of src/sim/boss/skylord-la6.ts with no test red:
//   - the slabs that already lie forgotten when another lands (`landed`, the filter of `slabs`);
//   - a line of no length laid toward a wall the slab's side already stands on;
//   - a line shorter than one length of the floor's measure dropped;
//   - a slab with one side alone toward the floor throwing no line.
// Each clause here lays a slab as the role's Block Drop leaves one (the way of skylord-la6.test.ts, slabAt)
// and asks the signature's own seams. Every number of the game is read from the data by its name; the parts
// taken of a measure (a half, a quarter) are the test's stage and no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { buildData, wholeOf } from '../../../src/sim/contract/index';
import type { HazardShape } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, SkylordKit } from '../../../src/sim/boss/skylord';
import { hotSlabOwn, shatterTheHotSlab } from '../../../src/sim/boss/skylord-la6';
import { NEAR, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<SkylordKit>;
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
type P = { x: number; y: number };

const LAND = 6;
const real = buildData();
/** The stand-ins of skylord-la6.test.ts (a stage of the test) for the numbers a data set may not name. */
const DATA = withStandIns({
  'ember_wyrm.shard_tell_s': real.number('marshal.isolate_open_s'),
  'ember_wyrm.shard_length_L': real.number('marshal.aura_radius_L'),
  'ember_wyrm.shard_width_L': real.number('rider_body_radius_L'),
  'ember_wyrm.slab_break_hits': real.number('tithe_rider.spill.coins'),
  'ember_wyrm.slab_vent_range_L': real.number('way_out_clear_L'),
});
const S = shatterTheHotSlab().seams;
/** The parts of a measure the made places are told in: a half and a quarter (no number of the game). */
const [HALF, QUARTER] = [2, 4] as const;
/** The four sides of a slab on the floor's own axes: right, down, left and up of the screen. */
const SIDES: P[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];
/** One length of the floor's measure: the gap of the first clause below lies under it. */
const ONE_L = 1;

const wyrm = (): F => landFixture((frame) => skylord(frame, [shatterTheHotSlab()]), LAND, 'Skylord', false, DATA);
const own = (f: F) => skylordOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const capsules = (marks: HazardShape[]) => marks.map((m) => structuredClone(wholeOf(m)) as Capsule);

/** The Wyrm after its first Block Drop fell: the radius of a fallen block is that block's own. */
function fallen(): { f: F; r: number } {
  const f = wyrm();
  untilPhase(f, 'flight');
  return { f, r: own(f).blocks[0]!.r };
}

/** A slab on the floor at a place the test needs: a block as the role's Block Drop leaves it, landed this tick. */
function slabAt(f: F, r: number, pos: P) {
  const block: Block = { id: own(f).fallen, x: pos.x, y: pos.y, r, until: f.state.clock.tick + f.ctx.ticks(n(f, 'skylord.block_life_s')) };
  own(f).blocks.push(block);
  own(f).fallen += 1;
  const got = S.landed!(f.state, f.ctx, f.fight, f.body, block);
  return { block, lines: got?.lines ?? null };
}

describe('Shatter the Hot Slab: every slab that lies stays cracked when another lands (LA6 l.107)', () => {
  it('a second slab landing forgets no slab that still lies: the first takes a weapon\'s hit after it as before', () => {
    const { f, r } = fallen();
    const ring = f.fight.ring!;
    const first = own(f).blocks[0]!;
    const before = hotSlabOwn(f.fight).slabs.map((s) => s.block);
    expect(before).toEqual([first.id]);
    // A second slab a quarter of the ring away from the first, on the floor.
    const away = Math.atan2(first.y - ring.y, first.x - ring.x) + Math.PI;
    const second = slabAt(f, r, { x: ring.x + (Math.cos(away) * ring.r) / HALF, y: ring.y + (Math.sin(away) * ring.r) / HALF }).block;
    expect(far(second, first)).toBeGreaterThan(first.r + r);
    expect(hotSlabOwn(f.fight).slabs).toEqual([{ block: first.id, hits: 0 }, { block: second.id, hits: 0 }]);
    // The first is still a slab that counts its hits.
    expect(S.struck!(f.state, f.ctx, f.fight, f.body, first, n(f, 'rider_body_radius_L'))).toEqual({ breaks: false, openS: null });
    expect(hotSlabOwn(f.fight).slabs).toEqual([{ block: first.id, hits: 1 }, { block: second.id, hits: 0 }]);
  });
});

describe('Shatter the Hot Slab: a line toward the wall (LA6 l.106; ENEMIES-bosses.md l.154)', () => {
  it('a line with less than one length of floor before the wall is still thrown, as short as that floor', () => {
    const { f, r } = fallen();
    const ring = f.fight.ring!;
    // A quarter of the slab's own radius of floor between its right side and the wall: under one length.
    const gap = r / QUARTER;
    expect(gap).toBeLessThan(ONE_L);
    const { lines } = slabAt(f, r, { x: ring.x + ring.r - gap - r, y: ring.y });
    const marks = capsules(lines!.marks);
    expect(marks).toHaveLength(SIDES.length);
    expect(marks[0]!.x1 - marks[0]!.x0).toBeCloseTo(gap, 9);
    expect(marks[0]!.y1).toBe(marks[0]!.y0);
  });

  it('a side that stands past the wall throws no line: the three other sides throw theirs', () => {
    const { f, r } = fallen();
    const ring = f.fight.ring!;
    // The slab's middle half its radius inside the wall: its right side lies past the wall.
    const { block, lines } = slabAt(f, r, { x: ring.x + ring.r - r / HALF, y: ring.y });
    expect(block.x + block.r).toBeGreaterThan(ring.x + ring.r);
    const marks = capsules(lines!.marks);
    expect(marks).toHaveLength(SIDES.length - 1);
    // No line of them starts at the right side, and none has no length.
    for (const m of marks) {
      expect(m.x0).toBeLessThan(block.x + block.r - NEAR);
      expect(far({ x: m.x0, y: m.y0 }, { x: m.x1, y: m.y1 })).toBeGreaterThan(NEAR);
    }
  });

  it('a slab with one side alone toward the floor throws that one line (a stage of the test: a slab wholly past the wall, where no Block Drop falls)', () => {
    const { f, r } = fallen();
    const ring = f.fight.ring!;
    // The slab's middle a whole radius of its own past the wall, to the right: its left side alone looks on the floor.
    const { block, lines } = slabAt(f, r, { x: ring.x + ring.r + r + r, y: ring.y });
    expect(lines).not.toBeNull();
    const marks = capsules(lines!.marks);
    expect(marks).toHaveLength(SIDES.filter((u) => u.x < 0).length);
    expect(marks[0]!.x0).toBeCloseTo(block.x - block.r, 9);
    expect(marks[0]!.x1).toBeLessThan(marks[0]!.x0);
  });
});
