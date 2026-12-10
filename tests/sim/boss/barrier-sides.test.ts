// NO BARRIER OF A ROLE HAS A SIDE OF NO LENGTH (the lead's row of Dec 5, 2026, 8:13 PM MT: the scene's loop
// that asks a danger mark under a solid's box ran without end on a box with a side of no length; "whether
// any rule of a boss can raise a barrier with a side of zero or under 1/1024 length"). The makers of the
// roles' own files are two:
//   - the Skylord's fallen block (src/sim/boss/skylord.ts, raiseBlock; game-plan/ENEMIES-bosses.md l.444 "a
//     solid obstacle 1 L across"; a land's long block, LA2-blackwood-weald.md l.108
//     "`owl.drop.obstacle_length_L` = 2.0; kit life and width stay"): a circle, or a capsule from round end
//     to round end;
//   - the Runner's wall (src/sim/boss/runner.ts, raiseWall; LA2-blackwood-weald.md l.168 "The linked discs
//     are R1's five rings"): a circle each.
// A SIDE is a side of the box that holds the barrier's shape on the ground (`sidesOf`): of a circle twice
// its radius both ways; of a capsule twice its radius and its spine's reach, each way.
//
// THE LEAST (`least`): the knight's own body radius, `rider_body_radius_L`.
// PICK (the lead's row asks "a least you name from the plan or the data"; game-plan/BALANCE-feel.md l.191,
// `rider_body_radius_L`: "used for solid wall, prop, Sand Ridge, and soft crowd push-through collision"): a
// solid a role raises is at least as broad, each way, as the radius of the body it is to stop. To undo: any
// lesser length of the data. It is the least of the two makers above alone; a signature's own solid (the
// files of lands 2 to 8) is its owner's to hold, and is counted and not judged here.
//
// One clause, one test:
//   1. by the data: in every land with a Skylord's fight the block's sides, round and long, and in every
//      land with a Runner's fight the wall's disc's sides, are at least the least;
//   2. by the ride: in every land and form, with the built signatures, every barrier a Skylord's fight
//      raised that says `block` has both sides at least the least, whatever way the block lay; and blocks
//      lay in land 1;
//   3. by the ride: every disc of the Runner's wall, on both forms, has both sides at least the least;
//   4. by the ride: every block a Skylord's fight raised has its OWN depth and its OWN length at least the
//      least, whichever way it lies; and where a land's block is long, a block lay turned off the axes, the
//      very case the box lets by;
//   5. the judge of clause 4 has teeth: a thin block turned off the axes, which its box lets by, is refused,
//      and so are a thin block along an axis, a depth that is no number and a depth a hair under the least;
//      a block as deep as the least is let through.
// A BLOCK'S OWN MEASURES (`measuresOf`; the second roles' builder's row of Dec 6, 2026, handed over by the
// roles' builder at 1:19 AM MT): clause 2 judges the box about the block, and a capsule turned off the axes
// keeps a broad box however thin it is (its spine alone spans the box both ways). So the block is asked of
// itself too: its depth, twice its radius, and its length, its spine and both round ends (a circle's is
// its depth), by the core's own `hypot` (src/core/math.ts). The pattern is the weapons helper's for the six
// signatures' makers (tests/sim/boss/barrier-sides-six-signatures.test.ts, `measuresOf`).
// TURNED (`turned`): a block lies turned where the lesser side of its box is more than its own depth by at
// least a side of nothing.
// PICK (no line of the plan says how far off the axes a block lies; the lead's row above names "a side of
// zero or under 1/1024 length" as nothing, and game-plan/LA2-blackwood-weald.md l.108 names no way the
// long block lies): that nothing is the bound, so that a block along an axis, whose box is its depth to
// the rounding, is not counted as turned. To undo: another bound of the test; no rule reads it.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { TAU, hypot } from '../../../src/core/math';
import { levels } from '../../../src/data/index';
import type { Barrier, SolidShape, Vec } from '../../../src/sim/contract/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { brambleCutoff, cutoffOwn } from '../../../src/sim/boss/runner-la2';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { at, loopOf, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture for a few loops in every
 * land and form, not the real loop, and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many loops of a fight a ride of clause 2 plays, and how often the rider rounds the ring in it: the test's own, no number of the game. */
const LOOPS = 3;
const ROUNDS = 61;

/** The two sides of the box that holds a solid's shape on the ground, in L. */
function sidesOf(shape: SolidShape): [number, number] {
  if (shape.kind === 'circle') return [shape.r * 2, shape.r * 2];
  return [(Math.abs(shape.hx) + shape.r) * 2, (Math.abs(shape.hy) + shape.r) * 2];
}

/**
 * A solid's own two measures, in L, whichever way it is turned: its depth (twice its radius) and its length
 * (its spine and both round ends; a circle's is its depth). A turned capsule's box is broader than the
 * capsule is deep, so the box alone (`sidesOf`) would let a thin one by.
 */
function measuresOf(shape: SolidShape): [number, number] {
  if (shape.kind === 'circle') return [shape.r * 2, shape.r * 2];
  return [shape.r * 2, (hypot(shape.hx, shape.hy) + shape.r) * 2];
}

/** A side of nothing, the lead's own bound (the header): one part of this many of a length. The row's, no number of the game. */
const PARTS_OF_A_LENGTH = 1024;
const NOTHING_L = 1 / PARTS_OF_A_LENGTH;

/** Whether a solid lies turned off the axes (the header's PICK): its box's lesser side is more than its own depth by at least nothing. */
function turned(shape: SolidShape): boolean {
  const [w, h] = sidesOf(shape);
  return Math.min(w, h) - measuresOf(shape)[0] >= NOTHING_L;
}

/** Clause 4's judge: each solid's own depth and own length are numbers and at least the least. Says what it judged. */
function judgeOwn(solids: readonly { shape: SolidShape }[], least: number, where: string): string {
  for (const b of solids) {
    const [depth, long] = measuresOf(b.shape);
    expect(Number.isFinite(depth) && Number.isFinite(long), `a block's own measures are numbers, ${where}`).toBe(true);
    expect(depth, `a block's own depth, ${where}`).toBeGreaterThanOrEqual(least);
    expect(long, `a block's own length, ${where}`).toBeGreaterThanOrEqual(least);
  }
  const depths = solids.map((b) => measuresOf(b.shape)[0]);
  const longs = solids.map((b) => measuresOf(b.shape)[1]);
  return `${where}: ${solids.length} blocks${solids.length > 0 ? `, depth ${Math.min(...depths)} to ${Math.max(...depths)} L, length ${Math.min(...longs)} to ${Math.max(...longs)} L, ${solids.filter((b) => turned(b.shape)).length} turned off the axes` : ''}`;
}

/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && x.strongerForm === strong))).map((l) => l.number);

/** A role as it is built, with every land's signature, in its fight of a land and form. */
function built<K extends SkylordKit | RunnerKit>(role: 'Skylord' | 'Runner', strong: boolean, land: number): RoleFixture<K> {
  const f = roleFixture((frame) => rolesOn(frame)[role]!, role, strong, land) as unknown as RoleFixture<K>;
  f.answer = () => true;
  return f;
}

const barriers = (f: RoleFixture): Barrier[] => f.state.field.barriers ?? [];

describe('no barrier of a role has a side of no length (the lead\'s row of Dec 5, 2026, 8:13 PM MT)', () => {
  it('1. by the data: the block\'s sides, round and long, and the wall\'s disc\'s, are at least the knight\'s body radius in every land', () => {
    const rows: string[] = [];
    for (const strong of [false, true]) {
      const sky = landsOf('Skylord', strong);
      expect(sky.length).toBeGreaterThan(0);
      for (const land of sky) {
        const f = built<SkylordKit>('Skylord', strong, land);
        const least = f.data.number('rider_body_radius_L');
        expect(least).toBeGreaterThan(0);
        const across = f.kit.drop.blockR * 2;
        const long = f.kit.drop.logL ?? across;
        expect(Number.isFinite(across) && Number.isFinite(long)).toBe(true);
        expect(across, `the block across, land ${land}`).toBeGreaterThanOrEqual(least);
        expect(long, `the block's length, land ${land}`).toBeGreaterThanOrEqual(least);
        rows.push(`block land ${land}${strong ? ' stronger' : ''}: least ${Math.min(across, long)} L, greatest ${Math.max(across, long)} L`);
      }
      const run = landsOf('Runner', strong);
      expect(run.length).toBeGreaterThan(0);
      for (const land of run) {
        const f = built<RunnerKit>('Runner', strong, land);
        const least = f.data.number('rider_body_radius_L');
        const across = f.kit.caltrop.radiusL * 2;
        expect(Number.isFinite(across)).toBe(true);
        expect(across, `the wall's disc across, land ${land}`).toBeGreaterThanOrEqual(least);
        rows.push(`wall land ${land}${strong ? ' stronger' : ''}: least ${across} L, greatest ${across} L`);
      }
    }
    console.info(`barrier-sides, by the data:\n${[...new Set(rows)].join('\n')}`);
  });

  it('2. by the ride: every block a Skylord\'s fight raised, in every land and form with the built signatures, has both sides at least the least; blocks lay in land 1', () => {
    const rows: string[] = [];
    let landOne = 0;
    for (const strong of [false, true]) {
      for (const land of landsOf('Skylord', strong)) {
        const f = built<SkylordKit>('Skylord', strong, land);
        const least = f.data.number('rider_body_radius_L');
        const ring = f.fight.ring!;
        const seen = new Map<number, Barrier>();
        // The rider rounds the ring's middle at half its radius, so that the blocks lie every way.
        const whole = f.ctx.ticks(f.data.number('level_length_s'));
        const from = f.state.clock.tick;
        until(f, () => {
          for (const b of barriers(f)) seen.set(b.id, structuredClone(b));
          if (loopOf(f).loop >= LOOPS) return true;
          rideTo(f, at(ring, (TAU * ROUNDS * (f.state.clock.tick - from)) / whole, ring.r / 2));
          return false;
        }, `${LOOPS} loops in land ${land}`);
        const blocks = [...seen.values()].filter((b) => b.what === 'block');
        const others = [...seen.values()].filter((b) => b.what !== 'block');
        for (const b of blocks) {
          const [w, h] = sidesOf(b.shape);
          expect(Number.isFinite(w) && Number.isFinite(h), `a block's sides, land ${land}`).toBe(true);
          expect(Math.min(w, h), `a block's lesser side, land ${land}`).toBeGreaterThanOrEqual(least);
        }
        if (land === 1) landOne += blocks.length;
        const sides = blocks.flatMap((b) => sidesOf(b.shape));
        rows.push(`land ${land}${strong ? ' stronger' : ''}: ${blocks.length} blocks${blocks.length ? `, sides ${Math.min(...sides)} to ${Math.max(...sides)} L` : ''}; ${others.length} other barriers${others.length ? `, least side ${Math.min(...others.flatMap((b) => sidesOf(b.shape)))} L` : ''}`);
      }
    }
    expect(landOne).toBeGreaterThan(0);
    console.info(`barrier-sides, the Skylord's rides:\n${rows.join('\n')}`);
  });

  it('3. by the ride: every disc of the Runner\'s wall, on both forms, has both sides at least the least', () => {
    const land = brambleCutoff().land;
    const QUARTER = TAU / 4;
    const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
    for (const strong of [false, true]) {
      const f = built<RunnerKit>('Runner', strong, land);
      const least = f.data.number('rider_body_radius_L');
      const bag = () => runnerOwn(f.fight);
      // The rider rides behind the Hart on the inside of its bend, where a link is legal (LA2 l.168).
      until(f, () => {
        const ring = f.fight.ring!;
        const head = bag().head;
        const behind = at(f.body.pos, head, -f.kit.caltrop.withinL / 2);
        const off = f.kit.caltrop.radiusL * 2 + f.data.number('rider_body_radius_L');
        const sides = [QUARTER, -QUARTER].map((turn) => at(behind, head + turn, off));
        rideTo(f, far(sides[0]!, ring) <= far(sides[1]!, ring) ? sides[0]! : sides[1]!);
        return bag().solids.length > 0;
      }, 'a link');
      const liveAt = cutoffOwn(f.fight).from;
      until(f, () => f.state.clock.tick >= liveAt, 'the tell\'s end');
      tick(f);
      const discs = barriers(f).filter((b) => b.what === 'bramble');
      expect(discs.length).toBeGreaterThan(0);
      for (const b of discs) {
        const [w, h] = sidesOf(b.shape);
        expect(Number.isFinite(w) && Number.isFinite(h)).toBe(true);
        expect(Math.min(w, h), `a disc's lesser side, strong ${strong}`).toBeGreaterThanOrEqual(least);
      }
    }
  });

  it('4. by the ride: every block a Skylord\'s fight raised has its own depth and its own length at least the least, whichever way it lies; a long block lay turned off the axes', () => {
    const rows: string[] = [];
    let long = 0;
    for (const strong of [false, true]) {
      for (const land of landsOf('Skylord', strong)) {
        const f = built<SkylordKit>('Skylord', strong, land);
        const least = f.data.number('rider_body_radius_L');
        expect(least).toBeGreaterThan(0);
        const ring = f.fight.ring!;
        const seen = new Map<number, Barrier>();
        // The ride of clause 2: the rider rounds the ring's middle at half its radius, so that the blocks lie every way.
        const whole = f.ctx.ticks(f.data.number('level_length_s'));
        const from = f.state.clock.tick;
        until(f, () => {
          for (const b of barriers(f)) seen.set(b.id, structuredClone(b));
          if (loopOf(f).loop >= LOOPS) return true;
          rideTo(f, at(ring, (TAU * ROUNDS * (f.state.clock.tick - from)) / whole, ring.r / 2));
          return false;
        }, `${LOOPS} loops in land ${land}`);
        const blocks = [...seen.values()].filter((b) => b.what === 'block');
        rows.push(judgeOwn(blocks, least, `land ${land}${strong ? ' stronger' : ''}`));
        // Where the land's block is long, it lay as a capsule, and one lay turned: the case its box lets by stood in the ride.
        if (f.kit.drop.logL !== null && f.kit.drop.logL > f.kit.drop.blockR * 2) {
          long += 1;
          expect(blocks.length, `long blocks lay, land ${land}`).toBeGreaterThan(0);
          expect(blocks.every((b) => b.shape.kind === 'capsule'), `a long block is a capsule, land ${land}`).toBe(true);
          expect(blocks.some((b) => turned(b.shape)), `a long block lay turned off the axes, land ${land}`).toBe(true);
        }
      }
    }
    // A land's long block is in the data (LA2-blackwood-weald.md l.108), on both forms.
    expect(long).toBeGreaterThan(0);
    console.info(`barrier-sides, the blocks' own measures:\n${rows.join('\n')}`);
  });

  it('5. the judge of clause 4 has teeth: a thin block turned off the axes, which its box lets by, is refused; so are a thin block along an axis, a depth that is no number and a hair under the least; the least itself is let through', () => {
    const least = built<SkylordKit>('Skylord', false, landsOf('Skylord', false)[0]!).data.number('rider_body_radius_L');
    expect(least).toBeGreaterThan(NOTHING_L);
    const round = (r: number): { shape: SolidShape } => ({ shape: { kind: 'circle', x: 0, y: 0, r } });
    const lying = (hx: number, hy: number, r: number): { shape: SolidShape } => ({ shape: { kind: 'capsule', x: 0, y: 0, hx, hy, r } });
    const hair = least / PARTS_OF_A_LENGTH;
    // The case of the row: turned off the axes, its box has two sides over the least, and clause 2's judge lets it by.
    const thin = lying(least, least, hair / 2);
    expect(Math.min(...sidesOf(thin.shape))).toBeGreaterThanOrEqual(least);
    expect(turned(thin.shape)).toBe(true);
    expect(() => judgeOwn([thin], least, 'a thin block turned off the axes')).toThrow();
    expect(() => judgeOwn([lying(least, 0, hair / 2)], least, 'a thin block along an axis')).toThrow();
    expect(() => judgeOwn([lying(least, least, 0)], least, 'a block of no depth')).toThrow();
    expect(() => judgeOwn([round(Number.NaN)], least, 'a depth that is no number')).toThrow();
    expect(() => judgeOwn([lying(least, least, Number.POSITIVE_INFINITY)], least, 'a depth without end')).toThrow();
    expect(() => judgeOwn([lying(Number.NaN, least, least)], least, 'a length that is no number')).toThrow();
    expect(() => judgeOwn([round((least - hair) / 2)], least, 'a hair under the least')).toThrow();
    expect(() => judgeOwn([round(least / 2)], least, 'a round as deep as the least')).not.toThrow();
    expect(() => judgeOwn([lying(least, least, least / 2)], least, 'a turned block as deep as the least')).not.toThrow();
    // A block along an axis is not turned, and a round never is.
    expect(turned(lying(least, 0, least / 2).shape)).toBe(false);
    expect(turned(round(least).shape)).toBe(false);
  });
});
