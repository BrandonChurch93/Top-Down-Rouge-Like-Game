// Sand-Plunge Collapse, the signature of the Gold-Thief on a Sand Strider
// (game-plan/boss-cards/LA4-scorched-wastes.md l.185 to l.192): one describe a line of its card, Sees,
// Happens, Never, and the stronger form's line. Every expected number is read from the data by its name,
// never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Gold-Thief's
// whole loop run through the role (the last describe), to prove the answers are played.
import { describe, expect, it } from 'vitest';
import type { Vec } from '../../../src/sim/contract/index';
import { tellSeconds } from '../../../src/sim/boss/role';
import type { BeatNow, Joint } from '../../../src/sim/boss/role';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { SAND_PLUNGE_COLLAPSE, SAND_PLUNGE_COLLAPSE_KEY, plungeOwn, sandPlungeCollapse } from '../../../src/sim/boss/runner-la4';
import { NEAR, at, phaseLog, rideTo, roleFixture, standing, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<RunnerKit>;
type Circle = { kind: 'circle'; x: number; y: number; r: number };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The Wastes. */
const LAND = sandPlungeCollapse().land;

/** The Gold-Thief: the Runner's role with the Wastes' signature. */
function thief(strong = false) {
  const sign = sandPlungeCollapse();
  const f: F = roleFixture((frame) => runner(frame, [sign]), 'Runner', strong, LAND);
  f.answer = () => true;
  const seams = sign.seams;
  return {
    f,
    sign,
    /** The joint of the rest right before R3: after the Knives, after the Tail-Whip in the stronger form. */
    afterKnives: (loop = 0, next = 'rest'): Joint => ({ next, last: strong ? 'cart' : 'flick', nth: 1, step: 1, loop }),
    beat: (joint: Joint) => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    tick: (now: BeatNow) => seams.beatTick!(f.state, f.ctx, f.fight, f.body, now),
  };
}
type Thief = ReturnType<typeof thief>;
const now = (t: Thief, phase: BeatNow['phase'] = 'tell', name = SAND_PLUNGE_COLLAPSE): BeatNow => {
  const tick = t.f.state.clock.tick;
  return { name, phase, from: tick, until: tick + 1, began: tick };
};
/** The rider put `share` of the swirl's reach from the Strider's middle. */
const ridesIn = (t: Thief, share: number) => rideTo(t.f, at(t.f.body.pos, Math.PI / 2, n(t.f, 'goldthief.burrow_ring_L') * share));

describe('Sand-Plunge Collapse: its place', () => {
  it('is the Runner\'s signature of land 4, under its own key, and lays its state there at the fight\'s start', () => {
    const t = thief();
    expect(t.sign).toMatchObject({ land: LAND, role: 'Runner', name: SAND_PLUNGE_COLLAPSE, key: SAND_PLUNGE_COLLAPSE_KEY });
    expect(plungeOwn(t.f.fight).collapsed).toBe(false);
    expect(plungeOwn(t.f.fight).loop).toBeLessThan(0);
    expect(JSON.parse(JSON.stringify(t.f.fight.own[SAND_PLUNGE_COLLAPSE_KEY]))).toEqual(t.f.fight.own[SAND_PLUNGE_COLLAPSE_KEY]);
  });
});

describe('Sand-Plunge Collapse: Sees (l.186)', () => {
  it('in place of the rest after R2: one neutral swirl of goldthief.burrow_ring_L about the Strider, for goldthief.plunge_tell_s', () => {
    const t = thief();
    const beat = t.beat(t.afterKnives())!;
    expect(beat).toMatchObject({ name: SAND_PLUNGE_COLLAPSE, instead: true, by: t.f.body.id, clearOf: null, helpers: null, face: null });
    expect(beat.marks).toHaveLength(1);
    expect(beat.marks[0]!.class).toBeNull();
    expect(beat.marks[0]!.shape as Circle).toEqual({ kind: 'circle', x: t.f.body.pos.x, y: t.f.body.pos.y, r: n(t.f, 'goldthief.burrow_ring_L') });
    expect(beat.tellS).toBe(n(t.f, 'goldthief.plunge_tell_s'));
    expect(beat.strikeS).toBeFalsy();
    expect(beat.recoveryS).toBeFalsy();
    expect(beat.openS).toBeFalsy();
  });

  it('once a loop, and again in the next', () => {
    const t = thief();
    expect(t.beat(t.afterKnives())).not.toBeNull();
    expect(t.beat(t.afterKnives())).toBeNull();
    expect(t.beat(t.afterKnives(1))).not.toBeNull();
  });

  it('only at the joint of the rest right before R3: after R2, and in the stronger form after R4', () => {
    const t = thief();
    expect(t.beat(t.afterKnives(0, 'gore'))).toBeNull();
    expect(t.beat({ ...t.afterKnives(), last: 'caltrop' })).toBeNull();
    expect(t.beat({ ...t.afterKnives(), last: 'cart' })).toBeNull();
    expect(plungeOwn(t.f.fight).loop).toBeLessThan(0);
    const dread = thief(true);
    expect(dread.beat({ ...dread.afterKnives(), last: 'flick' })).toBeNull();
    expect(dread.beat(dread.afterKnives())).not.toBeNull();
  });
});

describe('Sand-Plunge Collapse: Happens (l.187), Can do (l.188)', () => {
  it('the rider in the swirl before the dig finishes: it stands open goldthief.collapse_open_s, spills goldthief.collapse.coins, and R3 is passed; once', () => {
    const t = thief();
    t.beat(t.afterKnives());
    ridesIn(t, 1);
    const end = t.tick(now(t))!;
    expect(end.openS).toBe(n(t.f, 'goldthief.collapse_open_s'));
    expect(end.coins).toBe(n(t.f, 'goldthief.collapse.coins'));
    expect(end.skip).toBeGreaterThan(0);
    expect(end.slowTo).toBeNull();
    expect(plungeOwn(t.f.fight).collapsed).toBe(true);
    expect(t.tick(now(t))).toBeNull();
  });

  it('just beyond the swirl\'s reach: no collapse', () => {
    const t = thief();
    t.beat(t.afterKnives());
    ridesIn(t, 1 + NEAR);
    expect(t.tick(now(t))).toBeNull();
    expect(plungeOwn(t.f.fight).collapsed).toBe(false);
  });

  it('only in the dig: not in another part of the beat, not in another beat', () => {
    const t = thief();
    t.beat(t.afterKnives());
    ridesIn(t, 0);
    expect(t.tick(now(t, 'recovery'))).toBeNull();
    expect(t.tick(now(t, 'tell', 'flick'))).toBeNull();
    expect(plungeOwn(t.f.fight).collapsed).toBe(false);
  });

  it('a new loop\'s dig can be collapsed again', () => {
    const t = thief();
    t.beat(t.afterKnives());
    ridesIn(t, 0);
    expect(t.tick(now(t))).not.toBeNull();
    t.beat(t.afterKnives(1));
    expect(t.tick(now(t))).not.toBeNull();
  });

  it.todo('undisturbed, it dives goldthief.dive_s, gone under and no target, the escape clock paused (LR63), and breaches in its Landing ring (goldthief.breach_strike_s, Hit, goldthief.breach_recovery_s) before R3: the wake "5.0 L ahead", the "1.4 L Landing ring" and its "1.0 s fill" have no name (LA4 l.187, asked of the data agent), and the role does not take a body under for a signature (asked of its owner)');
});

describe('Sand-Plunge Collapse: Never (l.189)', () => {
  it('never once it rides for the gate (LR32)', () => {
    const t = thief();
    runnerOwn(t.f.fight).leaving = true;
    expect(t.beat(t.afterKnives())).toBeNull();
    expect(plungeOwn(t.f.fight).loop).toBeLessThan(0);
  });

  it('the swirl is neutral: no mark of the beat has a class', () => {
    const t = thief();
    expect(t.beat(t.afterKnives())!.marks.every((m) => m.class === null)).toBe(true);
  });
});

describe('Sand-Plunge Collapse, through the role', () => {
  const bag = (t: Thief) => runnerOwn(t.f.fight);
  const digging = (t: Thief) => bag(t).attack === SAND_PLUNGE_COLLAPSE;
  /** The rider kept on its heels, `away` L behind it, so that the loop's attacks play. */
  const chase = (t: Thief, away = t.f.kit.gore.withinL / 2) => rideTo(t.f, at(t.f.body.pos, bag(t).head + Math.PI, away));
  /** The loop run to the dig's first tick, the rider chasing outside the swirl. */
  function atDig(strong = false): Thief {
    const t = thief(strong);
    expect(t.f.kit.gore.withinL / 2).toBeGreaterThan(n(t.f, 'goldthief.burrow_ring_L'));
    until(t.f, () => {
      chase(t);
      return digging(t);
    }, 'the dig');
    return t;
  }

  it('it follows the Knives in the rest\'s place; undisturbed it digs goldthief.plunge_tell_s (the first loop\'s longer tell with it), hurts nothing, and R3 follows with no rest', () => {
    const t = thief();
    const before = phaseLog(t.f, () => {
      chase(t);
      return digging(t);
    });
    expect(before[before.length - 1]!.attack).toBe('flick');
    const tell = t.f.ctx.ticks(tellSeconds(t.f.data, bag(t), n(t.f, 'goldthief.plunge_tell_s')));
    const from = t.f.state.clock.tick;
    let hazards = 0;
    let open = 0;
    until(t.f, () => {
      chase(t);
      hazards += standing(t.f).filter((h) => h.attack === SAND_PLUNGE_COLLAPSE).length;
      open += t.f.fight.open ? 1 : 0;
      return !digging(t);
    }, 'the dig ends');
    expect(t.f.state.clock.tick - from).toBe(tell);
    expect(hazards).toBe(0);
    expect(open).toBe(0);
    expect(bag(t)).toMatchObject({ attack: 'gore', phase: 'tell' });
    expect(bag(t).spilt).toBe(0);
  });

  it('collapsed: it stands open goldthief.collapse_open_s and spills goldthief.collapse.coins; R3 is passed; the loop\'s opening follows and the loop restarts', () => {
    for (const strong of [false, true]) {
      const t = atDig(strong);
      const loop = bag(t).loop;
      const spilt = bag(t).spilt;
      chase(t, n(t.f, 'goldthief.burrow_ring_L') / 2);
      until(t.f, () => t.f.fight.open, 'it opens');
      const from = t.f.state.clock.tick;
      expect(bag(t).spilt - spilt).toBe(n(t.f, 'goldthief.collapse.coins'));
      const log = phaseLog(t.f, () => {
        chase(t);
        return bag(t).loop > loop;
      });
      expect(log.some((p) => p.attack === 'gore'), `gore, strong ${strong}`).toBe(false);
      const opening = log.find((p) => p.phase === 'opening')!;
      expect(opening.ticks).toBe(t.f.ctx.ticks(t.f.kit.openingS));
      // Open without a break from the collapse to the loop's restart.
      expect(t.f.state.clock.tick - from).toBe(t.f.ctx.ticks(n(t.f, 'goldthief.collapse_open_s')) + opening.ticks);
      expect(far(t.f.body.pos, t.f.fight.ring!)).toBeLessThanOrEqual(t.f.fight.ring!.r);
    }
  });

  it('once a loop: each loop digs once', () => {
    const t = atDig();
    const loop = bag(t).loop;
    let digs = 0;
    let was = true;
    until(t.f, () => {
      chase(t);
      if (digging(t) && !was) digs += 1;
      was = digging(t);
      return bag(t).loop > loop + 1;
    }, 'two loops on');
    expect(digs).toBe(1);
  });
});
