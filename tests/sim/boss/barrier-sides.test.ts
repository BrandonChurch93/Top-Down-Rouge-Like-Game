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
//   3. by the ride: every disc of the Runner's wall, on both forms, has both sides at least the least.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { TAU } from '../../../src/core/math';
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
});
