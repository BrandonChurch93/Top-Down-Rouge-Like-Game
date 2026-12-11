// ROW O3030, the boss's half: THE SIDE A BOSS RIDES IN BY STANDS ON THE RING FROM THE WARNING'S FIRST TICK.
//
// The lead's bb65 of Dec 11, 2026, 1:21 AM MT: "write the side into the ring's gate from the first step of the
// warning, for every kind of arrival the warning runs for (SCREENS-run.md l.943 lists them)".
// THE PLAN: game-plan/SCREENS-run.md l.16, l.943: "an always-on entry-edge directional marker showing where the
// boss will ride in (per LR83 ...)", "when a boss, Giant, Runner, Dread boss, or Land Lord arrives";
// game-plan/ENEMIES-bosses.md l.79: "The boss enters at the locked ring's wall on the side its edge marker
// showed, at least 4 L from the knight (`boss_entry_min_L` = 4); if the ring slid, the marker moves with it."
// THE CONTRACT: src/sim/contract/types.ts, BossRing.gate (B6 (a), (c)): "the entry side, an angle in radians
// from the ring's centre as a sector's `dir`, from the warning's first tick ... Absent = not told."
//
// Floor reader 1's failing test (tests/sim/boss/warning-gate.test.ts, 79db77ea) holds that the side is told on
// every tick of one fight's warning and is the side the boss enters by. This file holds the frame's own lines:
//  - for every kind of arrival of the data that is this frame's (each giant, each role, the plain form and the
//    stronger; a lord's gate is the lords' own, src/sim/boss/lords/frame.ts), on the warning's first tick;
//  - the angle itself: it points from the ring's middle to the side the knight faced as the warning began;
//  - it is one number through the warning, though the knight turns and rides (the marker's side is picked
//    once; the ring it stands on moves with him), and it stands on through the fight;
//  - with no solid in the way the body stands at the wall where the angle points.
// No number of the game is typed: every size is a setting read by its name or a thing of the state.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, tick, warn } from './helpers';

/** This file's own limit for a test, in milliseconds: each plays the boss's fixture through a warning, not the real loop. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The two ways a knight faces (src/sim/contract/types.ts, Rider.facing). */
const FACINGS = [1, -1] as const;
/** The most ticks a warning is waited for: the warning's own length twice over. A limit of the test, no number of the game. */
const TWICE = 2;

interface Arrival { name: string; level: LevelId; fight: number }

/** The first fight of the data of each kind of arrival that is this frame's: each giant and each role, in each form. No lord's. */
function arrivals(): Arrival[] {
  const seen = new Map<string, Arrival>();
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((row, fight) => {
        const x = row as { role?: string; giantOf?: string[]; strongerForm?: boolean; lord?: boolean };
        if (x.lord === true) return;
        const who = x.giantOf !== undefined ? `the giant of ${x.giantOf[0]}` : x.role;
        if (who === undefined) return;
        const name = `${who}${x.strongerForm === true ? ', stronger form' : ''}`;
        if (!seen.has(name)) seen.set(name, { name, level: `LA${land.number}.${lv.level}`, fight });
      });
    }
  }
  return [...seen.values()];
}

const ARRIVALS = arrivals();

describe('the entry side on the ring from the warning\'s first tick (row O3030; contract B6, BossRing.gate; ENEMIES-bosses.md l.79)', () => {
  it('the data holds giants, roles and stronger forms to ask', () => {
    expect(ARRIVALS.some((a) => a.name.startsWith('the giant'))).toBe(true);
    expect(ARRIVALS.some((a) => !a.name.startsWith('the giant'))).toBe(true);
    expect(ARRIVALS.some((a) => a.name.endsWith('stronger form'))).toBe(true);
  });

  for (const a of ARRIVALS) {
    for (const facing of FACINGS) {
      it(`${a.name} (${a.level}), the knight facing ${facing}: the angle points to that side from the first tick, is one number through a warning in which he turns and rides, and the body stands at the wall there`, () => {
        const f = bossFixture({ level: a.level });
        f.state.rider.facing = facing;
        warn(f, a.fight);
        const fight = f.state.boss!;
        expect(fight.stage).toBe('warning');
        // The first tick: an angle from the ring's middle to the side he faces (y grows down; a side has no height).
        const gate = fight.ring!.gate;
        expect(typeof gate).toBe('number');
        expect(Math.cos(gate!) * facing).toBeCloseTo(1);
        expect(Math.sin(gate!)).toBeCloseTo(0);
        // He turns about and rides on: the side was picked once.
        f.state.rider.facing = facing === 1 ? -1 : 1;
        const limit = TWICE * f.ctx.ticks(f.data.number('boss_warning_s'));
        let ticks = 0;
        while (f.state.boss !== null && f.state.boss.stage === 'warning') {
          expect(f.state.boss.ring!.gate, `tick ${ticks} of the warning`).toBe(gate);
          f.state.rider.pos.x += NEAR;
          f.state.rider.pos.y -= NEAR;
          tick(f);
          ticks += 1;
          expect(ticks, 'the warning ends').toBeLessThanOrEqual(limit);
        }
        expect(ticks).toBe(f.ctx.ticks(f.data.number('boss_warning_s')));
        // The fight: the ring is locked, the side still stands on it, and the body is at the wall there.
        const ring = f.state.boss!.ring!;
        expect(f.state.boss!.stage).toBe('fight');
        expect(ring.locked).toBe(true);
        expect(ring.gate).toBe(gate);
        const body = bossBody(f);
        const reach = ring.r - body.radius;
        expect(Math.hypot(body.pos.x - (ring.x + Math.cos(gate!) * reach), body.pos.y - (ring.y + Math.sin(gate!) * reach))).toBeLessThan(NEAR);
      });
    }
  }
});
