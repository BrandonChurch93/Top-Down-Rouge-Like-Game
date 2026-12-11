// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 9 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of the word a giant says as its inherited strike ends (src/sim/boss/index.ts,
// ruleEnded) that a change stood on through the lists, held here by a scene that turns red with that change
// (MEASURED, see the record). Tests alone; no line of src.
//
// THE TIP OF A STANDING CONE, IN BOTH ITS PARTS (src/sim/contract/modules.ts, LandRuleEnd.at: "the stopped
// feet of a rush (the Giant Cut-in, the Giant Ram), the tip of a standing cone (the Giant Hook, the Giant
// Shield Shove)"; kit/REQUESTS.md R89; game-plan/ENEMIES-bosses.md l.612, "These giants carry it"). The
// sweep's change laid the tip's second part on the far side of the fan's point (`fan.y + dir.y * fan.rOuter`
// to `-`), and it stood: the one test that reads the tip (tests/sim/boss/land-rule-ask.test.ts) keeps the
// knight on the line from the giant to the ring's middle, which is the ground's first part where the giant
// entered, so the aim has no second part there and the change moved nothing. The scenes: each giant with a
// standing cone, the knight in its range to either side of that line, so that both parts of the aim count;
// the place said at the strike's end is the tip of the fan that was told.
//
// The door is a double of this file's own on the fixture's module of the enemies, as that file has it: the
// boss imports nothing of the enemies. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { giantOf, kitOf } from '../../../src/sim/boss/kit';
import type { GiantOf } from '../../../src/sim/boss/kit';
import type { Ctx, Enemy, LandRuleEnd, LevelId, State } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: it plays the boss's fixture, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The giants whose inherited card is a standing cone, and the bag's word of it. */
const CONES: readonly { kind: GiantOf; attack: string }[] = [{ kind: 'Swarmer', attack: 'hook' }, { kind: 'Heavy', attack: 'shove' }];
/** A share of the card's range at which the knight stands in it and clear of the body: the test's own. */
const IN_RANGE = 9 / 10;
/** How many ranges away he stands out of every range: the test's own. */
const OUT_OF_RANGE = 3;
/** The turns off the line from the giant to the ring's middle at which he stands, in radians: to either side, none on an axis. The test's own. */
const OFF = [3 / 5, -4 / 5] as const;
/** The least share of the aim either of its parts must be for the scene to ask what it says: the test's own. */
const COUNTS = 1 / 4;
/** The digits to which the place said and the fan's tip are one: a slack of the test. */
const DIGITS = 9;

/** The first fight of the levels that is a giant of a kind. */
function fightOf(kind: GiantOf): { level: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => giantOf(x) === kind);
      if (fight >= 0) return { level: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`no giant made of the ${kind}`);
}

/** The far end of the cone's range, by the kit's reading of the data. */
function rangeOf(f: BossFixture): number {
  const g = kitOf(f.data, f.state.meta.level.land).giant;
  return own(f).giant === 'Heavy' ? g.shove.rangeL : g.hook.rangeL;
}

/** The way from the giant to the ring's middle; along the first part where it stands on it. */
function inward(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  return Math.hypot(ring.x - b.x, ring.y - b.y) > 0 ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

describe('the end of a giant\'s standing cone, as it is said to the land\'s rule (LandRuleEnd.at; R89)', () => {
  it.each(CONES)('the giant made of the $kind, the knight to either side of its way to the ring\'s middle: the place said as the strike ends is the tip of the fan that was told, in both its parts', ({ kind, attack }) => {
    for (const off of OFF) {
      const where = fightOf(kind);
      const f = bossFixture({ level: where.level });
      enter(f, where.fight);
      expect(own(f).giant).toBe(kind);
      const ends: LandRuleEnd[] = [];
      Object.assign(f.ctx.modules.enemies, {
        landRuleEnded(_s: State, _c: Ctx, _body: Enemy, end: LandRuleEnd): void {
          ends.push({ ...end, at: { ...end.at }, dir: { ...end.dir } });
        },
      });
      // To a tick of the first inherited slot with no card begun: the knight out of every range.
      until(f, () => {
        rideTo(f, at(bossBody(f).pos, inward(f), OUT_OF_RANGE * rangeOf(f)));
        return own(f).phase === 'approach';
      }, 'the first inherited slot');
      expect(own(f).attack).toBe(attack);
      // Into its range, off the line to the ring's middle, on the floor.
      const knight = at(bossBody(f).pos, inward(f) + off, IN_RANGE * rangeOf(f));
      const ring = f.state.boss!.ring!;
      expect(Math.hypot(knight.x - ring.x, knight.y - ring.y)).toBeLessThan(ring.r);
      rideTo(f, knight);
      tick(f);
      const what = `the knight ${off} off the line`;
      expect(own(f).phase, what).toBe('tell');
      const shape = f.state.hazards.find((x) => x.id === own(f).hazard)!.shape;
      if (shape.kind !== 'sector') throw new Error(`the ${kind}'s tell is a ${shape.kind}`);
      // Both parts of the aim count: neither is a rounding of nothing.
      expect(Math.abs(Math.cos(shape.dir)), what).toBeGreaterThan(COUNTS);
      expect(Math.abs(Math.sin(shape.dir)), what).toBeGreaterThan(COUNTS);
      expect(shape.rOuter, what).toBeGreaterThan(0);
      until(f, () => own(f).phase === 'recovery', 'the recovery');
      expect(ends, what).toHaveLength(1);
      expect(ends[0]!.at.x, what).toBeCloseTo(shape.x + Math.cos(shape.dir) * shape.rOuter, DIGITS);
      expect(ends[0]!.at.y, what).toBeCloseTo(shape.y + Math.sin(shape.dir) * shape.rOuter, DIGITS);
      expect(ends[0]!.dir.x, what).toBeCloseTo(Math.cos(shape.dir), DIGITS);
      expect(ends[0]!.dir.y, what).toBeCloseTo(Math.sin(shape.dir), DIGITS);
    }
  });
});
