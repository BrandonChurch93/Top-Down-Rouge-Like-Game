// Sand-Plunge Collapse, the signature of the Gold-Thief on a Sand Strider
// (game-plan/boss-cards/LA4-scorched-wastes.md l.185 to l.192): one describe a line of its card, Sees,
// Happens, Never, and the stronger form's line. Every expected number is read from the data by its name,
// never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Gold-Thief's
// whole loop run through the role (the last describe), to prove the answers are played.
import { describe, expect, it, vi } from 'vitest';
import type { SimEvent, Vec } from '../../../src/sim/contract/index';
import { tellSeconds } from '../../../src/sim/boss/role';
import type { BeatNow, Joint } from '../../../src/sim/boss/role';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { SAND_PLUNGE_BREACH, SAND_PLUNGE_COLLAPSE, SAND_PLUNGE_COLLAPSE_KEY, plungeOwn, sandPlungeCollapse } from '../../../src/sim/boss/runner-la4';
import { NEAR, at, phaseLog, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { momentOf, moments } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<RunnerKit>;
type Circle = { kind: 'circle'; x: number; y: number; r: number };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The Wastes. */
const LAND = sandPlungeCollapse().land;

const DATA = roleFixture((frame) => runner(frame, []), 'Runner', false, LAND).data;
/** The wake's length, the Landing ring's size and its fill (LA4 l.187), by their names. */
const WAKE = DATA.number('goldthief.wake_L');
const RING = DATA.number('goldthief.breach_ring_L');
const FILL = DATA.number('goldthief.breach_fill_s');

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
    /** The joint the role asks once more at the dig's own end (Beat.again). */
    afterDig: (loop = 0, next = 'rest'): Joint => ({ next, last: SAND_PLUNGE_COLLAPSE, nth: 1, step: 1, loop }),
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

  it('after a collapse ONE opening, the collapse\'s (HIS RULING, BUILD-31 item 5 (d); l.187, l.192): at the loop\'s opening it answers the role\'s word skip in the opening\'s place (Beat.skip, beat.ts), of no mark and no name, in a first loop too', () => {
    for (const rose of [false, true]) {
      const t = thief();
      // A loop after the first has no longer tell (ENEMIES-bosses.md l.146): the same answer there.
      runnerOwn(t.f.fight).rose = rose;
      t.beat(t.afterKnives());
      ridesIn(t, 0);
      expect(t.tick(now(t))).not.toBeNull();
      const beat = t.beat(t.afterDig(0, 'opening'))!;
      expect(beat, `rose ${rose}`).not.toBeNull();
      // The opening is left out on the tick it is asked: nothing is laid, no beat's tick is played.
      expect(beat.skip).toBe(true);
      expect(beat.instead).toBe(true);
      expect(beat.marks).toHaveLength(0);
      expect(beat.name).toBe('');
      // The role reads no other word of a skipped beat: none holds a second.
      expect(beat.tellS).toBeFalsy();
      expect(beat.strikeS).toBeFalsy();
      expect(beat.recoveryS).toBeFalsy();
      expect(beat.openS).toBeFalsy();
      expect(beat.again).toBeFalsy();
      expect(beat.helpers).toBeNull();
      expect(beat.under ?? null).toBeNull();
    }
  });

  it('the loop\'s own opening stands where the dig was not collapsed, and in a loop that did not dig', () => {
    const t = thief();
    expect(t.beat(t.afterDig(0, 'opening'))).toBeNull();
    t.beat(t.afterKnives());
    expect(t.beat(t.afterDig(0, 'opening'))).toBeNull();
    ridesIn(t, 0);
    expect(t.tick(now(t))).not.toBeNull();
    // The collapse was loop 0's: another loop's opening is its own.
    expect(t.beat(t.afterDig(1, 'opening'))).toBeNull();
    expect(t.beat(t.afterDig(0, 'opening'))).not.toBeNull();
    // The next loop's dig, not collapsed: its opening is the loop's.
    t.beat(t.afterKnives(1));
    expect(t.beat(t.afterDig(1, 'opening'))).toBeNull();
  });

  /** A Thief that dug in its loop and was not reached: the role's second ask is next. */
  function dug(strong = false): Thief {
    const t = thief(strong);
    const ring = t.f.fight.ring!;
    // At the ring's middle, heading along the first axis: the wake's end lies inside the wall.
    t.f.body.pos.x = ring.x;
    t.f.body.pos.y = ring.y;
    runnerOwn(t.f.fight).head = 0;
    expect(WAKE).toBeLessThan(ring.r - t.f.body.radius);
    expect(t.beat(t.afterKnives())).toMatchObject({ instead: true, again: true });
    return t;
  }
  /** The first loop's longer tell (ENEMIES-bosses.md l.146), as the role adds it. */
  const longer = (t: Thief) => tellSeconds(t.f.data, runnerOwn(t.f.fight), 0);

  it('undisturbed, the role asks once more at the dig\'s end: the dive, under toward the end of goldthief.wake_L ahead; a neutral wake to it; one Hit ring of goldthief.breach_ring_L there, breach goldthief.breach_strike_s, recovery goldthief.breach_recovery_s', () => {
    for (const strong of [false, true]) {
      const t = dug(strong);
      const beat = t.beat(t.afterDig())!;
      const end = at(t.f.body.pos, runnerOwn(t.f.fight).head, WAKE);
      expect(beat).toMatchObject({ name: SAND_PLUNGE_BREACH, instead: true, by: t.f.body.id, clearOf: null, helpers: null, face: null });
      expect(beat.again).toBeFalsy();
      expect(far(beat.under!.toward, end)).toBeLessThan(NEAR);
      expect(beat.marks).toHaveLength(2);
      const [wake, ring] = beat.marks;
      expect(wake).toEqual({ class: null, shape: { kind: 'capsule', x0: t.f.body.pos.x, y0: t.f.body.pos.y, x1: beat.under!.toward.x, y1: beat.under!.toward.y, r: 0 } });
      expect(ring).toMatchObject({ class: 'Hit', shape: { kind: 'circle', x: beat.under!.toward.x, y: beat.under!.toward.y, r: RING } });
      expect(ring!.once).toBeFalsy();
      expect(beat.strikeS).toBe(n(t.f, 'goldthief.breach_strike_s'));
      expect(beat.recoveryS).toBe(n(t.f, 'goldthief.breach_recovery_s'));
      expect(beat.openS).toBeFalsy();
    }
  });

  it('the fill is the dive\'s last part: the ring locks goldthief.dive_s less goldthief.breach_fill_s after it went under; a first loop\'s longer tell goes to the fill, never to the time under', () => {
    const t = dug();
    const dive = n(t.f, 'goldthief.dive_s');
    expect(longer(t)).toBeGreaterThan(0);
    expect(dive - FILL - longer(t)).toBeGreaterThan(0);
    const first = t.beat(t.afterDig())!;
    // The role adds the first loop's time to the tell it is given: the whole is the dive.
    expect(tellSeconds(t.f.data, runnerOwn(t.f.fight), first.tellS)).toBeCloseTo(dive);
    expect(first.marks[1]!.afterS).toBeCloseTo(dive - FILL - longer(t));
    // A later loop tells plain: the dive whole, the fill as the data has it.
    const later = dug();
    runnerOwn(later.f.fight).loop = 1;
    plungeOwn(later.f.fight).loop = 1;
    expect(longer(later)).toBe(0);
    const plain = later.beat(later.afterDig(1))!;
    expect(plain.tellS).toBe(dive);
    expect(plain.marks[1]!.afterS).toBeCloseTo(dive - FILL);
    // A fill as long as the dive, or longer (the data's fill read as another number of the data): the ring
    // locks as it goes under, no sooner.
    for (const fillS of [dive, dive + FILL]) {
      const whole = dug();
      const number = ((name: string) => (name === 'goldthief.breach_fill_s' ? fillS : whole.f.data.number(name as never))) as typeof whole.f.data.number;
      const data = { ...whole.f.ctx.data, number };
      const ctx = new Proxy(whole.f.ctx, { get: (real, key) => (key === 'data' ? data : Reflect.get(real, key, real)) });
      expect(whole.sign.seams.beat!(whole.f.state, ctx, whole.f.fight, whole.f.body, whole.afterDig())!.marks[1]!.afterS).toBe(0);
    }
  });

  it('a wake that would end beyond the ring wall: the ring\'s place is brought inside the wall, where the role holds its body', () => {
    const t = dug();
    const ring = t.f.fight.ring!;
    const most = ring.r - t.f.body.radius;
    const p = at(ring, 0, most - WAKE / 2);
    t.f.body.pos.x = p.x;
    t.f.body.pos.y = p.y;
    const beat = t.beat(t.afterDig())!;
    expect(far(beat.under!.toward, at(ring, 0, most))).toBeLessThan(NEAR);
    expect(beat.marks[1]!.shape).toMatchObject({ x: beat.under!.toward.x, y: beat.under!.toward.y });
  });

  it('no dive from a collapsed dig, from another loop\'s dig, or at another joint', () => {
    const fell = dug();
    ridesIn(fell, 1 / 2);
    expect(fell.tick(now(fell))).not.toBeNull();
    expect(fell.beat(fell.afterDig())).toBeNull();
    const other = dug();
    expect(other.beat(other.afterDig(1))).toBeNull();
    expect(other.beat(other.afterDig(0, 'gore'))).toBeNull();
    expect(other.beat(other.afterDig())).not.toBeNull();
  });
});

describe('Sand-Plunge Collapse: Never (l.189)', () => {
  it('never once it rides for the gate (LR32)', () => {
    const t = thief();
    runnerOwn(t.f.fight).leaving = true;
    expect(t.beat(t.afterKnives())).toBeNull();
    expect(plungeOwn(t.f.fight).loop).toBeLessThan(0);
  });

  it('never dives once it rides for the gate (LR32)', () => {
    const t = thief();
    expect(t.beat(t.afterKnives())).not.toBeNull();
    runnerOwn(t.f.fight).leaving = true;
    expect(t.beat(t.afterDig())).toBeNull();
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

  it('it follows the Knives in the rest\'s place; undisturbed it digs goldthief.plunge_tell_s (the first loop\'s longer tell with it), hurts nothing, and the dive follows with no rest', () => {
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
    // The same tick the dive is next, in the same rest's place (the test after the collapse's plays it out).
    expect(bag(t).attack).toBe(SAND_PLUNGE_BREACH);
    expect(bag(t).spilt).toBe(0);
  });

  /**
   * A collapse played out from the tick it opens to the loop's restart: the ticks it was open, the ticks to
   * the restart, the phases between.
   */
  function collapseOut(t: Thief) {
    const loop = bag(t).loop;
    const spilt = bag(t).spilt;
    chase(t, n(t.f, 'goldthief.burrow_ring_L') / 2);
    until(t.f, () => t.f.fight.open, 'it opens');
    const from = t.f.state.clock.tick;
    let open = 0;
    const log = phaseLog(t.f, () => {
      chase(t);
      if (bag(t).loop > loop) return true;
      open += t.f.fight.open ? 1 : 0;
      return false;
    });
    return { open, took: t.f.state.clock.tick - from, log, spilt: bag(t).spilt - spilt };
  }

  it('collapsed: it spills goldthief.collapse.coins and R3 is passed; ONE opening of goldthief.collapse_open_s, no opening of the loop after it, and the loop restarts (HIS RULING, BUILD-31 item 5 (d))', () => {
    for (const strong of [false, true]) {
      const t = atDig(strong);
      expect(bag(t).loop, 'a first loop: the role lengthens its tells').toBe(0);
      const first = collapseOut(t);
      expect(first.spilt).toBe(n(t.f, 'goldthief.collapse.coins'));
      expect(first.log.some((p) => p.attack === 'gore'), `gore, strong ${strong}`).toBe(false);
      // The red control is what was built before: the loop's opening of runner.opening_s after the collapse's.
      expect(first.log.some((p) => p.phase === 'opening'), `the loop's opening, strong ${strong}`).toBe(false);
      expect(first.open).toBe(t.f.ctx.ticks(n(t.f, 'goldthief.collapse_open_s')));
      // Nothing stands between the opening and the restart: the loop is taken up on the tick the opening
      // ends (the red control is the beat of no seconds, laid on one tick and stepped on the next).
      expect(first.took, `no tick between, strong ${strong}`).toBe(first.open);
      expect(far(t.f.body.pos, t.f.fight.ring!)).toBeLessThanOrEqual(t.f.fight.ring!.r);
      // The loop after it: the same, and the loop that is not collapsed has its own opening.
      until(t.f, () => {
        chase(t);
        return digging(t);
      }, 'the next loop\'s dig');
      const second = collapseOut(t);
      expect(second.open).toBe(first.open);
      expect(second.took).toBe(first.took);
      expect(second.log.some((p) => p.phase === 'opening')).toBe(false);
      const loop = bag(t).loop;
      const plain = phaseLog(t.f, () => {
        chase(t);
        return bag(t).loop > loop;
      });
      expect(plain.find((p) => p.phase === 'opening')!.ticks).toBe(t.f.ctx.ticks(t.f.kit.openingS));
    }
  });

  const diving = (t: Thief) => bag(t).attack === SAND_PLUNGE_BREACH;
  const ringOf = (t: Thief) => standing(t.f).filter((h) => h.attack === SAND_PLUNGE_BREACH);
  /** The dig run out undisturbed to the tick it ends: what the role plays next stands in the bag. */
  function digEnds(t: Thief): void {
    until(t.f, () => {
      chase(t);
      return !digging(t);
    }, 'the dig ends');
  }
  /** The loop run on, undisturbed, to the dig of the loop after this one. */
  function nextDig(t: Thief): void {
    const loop = bag(t).loop;
    until(t.f, () => {
      chase(t);
      return bag(t).loop > loop && digging(t);
    }, 'the next loop\'s dig');
  }

  it('pauses the escape bar on the first submerged tick and resumes on the breach tick', () => {
    const t = atDig();
    const { fight, body, ctx } = t.f;
    const dive = ctx.ticks(n(t.f, 'goldthief.dive_s'));
    const digLeft = bag(t).until - t.f.state.clock.tick;
    let submerged = 0;
    for (let i = 0; i <= digLeft + dive; i++) {
      const before = fight.escapeLeft!;
      chase(t);
      tick(t.f);
      expect(fight.escapeLeft).toBe(body.targetable ? before - 1 : before);
      if (!body.targetable) submerged++;
    }
    expect(submerged).toBe(dive);
    expect(body.targetable).toBe(true);
  });

  it('undisturbed: it goes under at the dig\'s end for goldthief.dive_s, no target and no touch, the escape clock standing; the ring fills its last part and breaches where it comes up; R3 follows with no rest', () => {
    for (const strong of [false, true]) {
      for (const loops of [0, 1]) {
        const t = atDig(strong);
        if (loops > 0) {
          digEnds(t);
          nextDig(t);
        }
        const first = bag(t).loop === 0 && !bag(t).rose;
        expect(first).toBe(loops === 0);
        const extra = first ? tellSeconds(t.f.data, bag(t), 0) : 0;
        const touch = t.f.body.contact;
        digEnds(t);
        // The same tick: the dive, in the rest's place.
        expect(diving(t)).toBe(true);
        const began = t.f.state.clock.tick;
        const from = { ...t.f.body.pos };
        const end = bag(t).inter!.under!;
        const lived = bag(t).lived;
        const dive = t.f.ctx.ticks(n(t.f, 'goldthief.dive_s'));
        const lock = t.f.ctx.ticks(n(t.f, 'goldthief.dive_s') - FILL - extra);
        expect(lock).toBeGreaterThan(0);
        let under = 0;
        let open = 0;
        until(t.f, () => {
          const k = t.f.state.clock.tick - began;
          if (t.f.body.targetable) return true;
          expect(t.f.body.contact, `tick ${k}`).toBe(false);
          expect(far(t.f.body.pos, from)).toBeLessThan(NEAR);
          expect(bag(t).lived).toBe(lived);
          // The ring: none until its lock, then a tell where it will come up.
          expect(ringOf(t), `tick ${k}`).toHaveLength(k < lock ? 0 : 1);
          if (k >= lock) expect(ringOf(t)[0]).toMatchObject({ phase: 'tell', class: 'Hit', shape: { kind: 'circle', x: end.x, y: end.y, r: RING } });
          under += 1;
          open += t.f.fight.open ? 1 : 0;
          chase(t);
          return false;
        }, 'it comes up');
        expect(under).toBe(dive);
        expect(under).toBeLessThanOrEqual(t.f.ctx.ticks(n(t.f, 'goldthief.unreachable_max_s')));
        // The breach: it stands on the ring's middle, a target again, its touch as it was; the ring is live.
        expect(far(t.f.body.pos, end)).toBeLessThan(NEAR);
        expect(t.f.body.contact).toBe(touch);
        const ring = ringOf(t)[0]!;
        expect(ring.phase).toBe('live');
        const live = t.f.state.clock.tick;
        until(t.f, () => {
          chase(t);
          return ring.phase !== 'live';
        }, 'the breach is spent');
        expect(t.f.state.clock.tick - live).toBe(Math.max(1, t.f.ctx.ticks(n(t.f, 'goldthief.breach_strike_s'))));
        const spent = t.f.state.clock.tick;
        const log = phaseLog(t.f, () => {
          chase(t);
          open += t.f.fight.open ? 1 : 0;
          return !diving(t);
        });
        expect(t.f.state.clock.tick - spent).toBe(t.f.ctx.ticks(n(t.f, 'goldthief.breach_recovery_s')));
        expect(log.some((p) => p.phase === 'rest')).toBe(false);
        expect(open).toBe(0);
        // The clock ran again from the breach.
        expect(bag(t).lived).toBeGreaterThan(lived);
        until(t.f, () => {
          chase(t);
          expect(bag(t).phase).not.toBe('rest');
          return bag(t).attack === 'gore';
        }, 'R3');
      }
    }
  });

  it('the way out is checked against the fill alone, and a ring with no way out is not played: no dive, no breach, R3 follows the dig (l.189)', () => {
    const t = atDig();
    const isRing = (marks: { kind: string }[]) => marks.length === 1 && marks[0]!.kind === 'circle' && (marks[0] as Circle).r === RING;
    let asked = 0;
    t.f.answer = (marks) => {
      if (!isRing(marks)) return true;
      asked += 1;
      return false;
    };
    const before = t.f.calls.wayOut.length;
    until(t.f, () => {
      chase(t);
      expect(diving(t)).toBe(false);
      expect(t.f.body.targetable).toBe(true);
      expect(ringOf(t)).toHaveLength(0);
      return bag(t).attack === 'gore';
    }, 'R3');
    expect(asked).toBe(1);
    const check = t.f.calls.wayOut.slice(before).find((c) => isRing(c.marks))!;
    const dive = t.f.ctx.ticks(n(t.f, 'goldthief.dive_s'));
    const lock = t.f.ctx.ticks(n(t.f, 'goldthief.dive_s') - FILL - tellSeconds(t.f.data, { ...bag(t), loop: 0 }, 0));
    expect(check.tellS).toBeCloseTo((dive - lock) / t.f.data.stepHz);
  });

  it('collapsed: no dive follows, and the loop restarts', () => {
    const t = atDig();
    const loop = bag(t).loop;
    chase(t, n(t.f, 'goldthief.burrow_ring_L') / 2);
    until(t.f, () => t.f.fight.open, 'it opens');
    until(t.f, () => {
      chase(t);
      expect(diving(t)).toBe(false);
      expect(t.f.body.targetable).toBe(true);
      return bag(t).loop > loop;
    }, 'the loop restarts');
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

describe('Sand-Plunge Collapse, its beat and its moments said (src/sim/boss/beats.ts, rules 2 and 3 of the seam)', () => {
  type Said = Extract<SimEvent, { type: 'attackBeat' }>;
  const bag = (t: Thief) => runnerOwn(t.f.fight);
  const digging = (t: Thief) => bag(t).attack === SAND_PLUNGE_COLLAPSE;
  const diving = (t: Thief) => bag(t).attack === SAND_PLUNGE_BREACH;
  const chase = (t: Thief, away = t.f.kit.gore.withinL / 2) => rideTo(t.f, at(t.f.body.pos, bag(t).head + Math.PI, away));
  const ringOf = (t: Thief) => standing(t.f).filter((h) => h.attack === SAND_PLUNGE_BREACH);
  /** The beats said under the dig's name. */
  const digs = (t: Thief) => t.f.ctx.events.filter((e): e is Said => e.type === 'attackBeat' && e.attack === SAND_PLUNGE_COLLAPSE);
  /** The moment the data keys to the Gold-Thief whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (t: Thief, words: RegExp) => momentOf(t.f as unknown as BossFixture, words);
  const saidAt = (t: Thief, moment: string) => moments(t.f as unknown as BossFixture, moment).map((m) => m.tick);
  const COLLAPSE = /burrow_collapse/;
  const UNDER = /the Strider gets under/;
  const BREACH = /only after a dive the rider did not stop/;
  /** The loop run to the dig's first tick, the rider chasing outside the swirl. */
  function atDig(): Thief {
    const t = thief();
    until(t.f, () => {
      chase(t);
      return digging(t);
    }, 'the dig');
    return t;
  }
  function digEnds(t: Thief): void {
    until(t.f, () => {
      chase(t);
      return !digging(t);
    }, 'the dig ends');
  }

  it('the dig\'s tell is said by the signature, the swirl being no hazard: once a dig, on its first tick, as a tell that hurts nothing, at the Strider, with the tick the dig ends; and again at the next loop\'s dig', () => {
    const t = thief();
    until(t.f, () => {
      chase(t);
      if (digging(t)) return true;
      expect(digs(t)).toEqual([]);
      return false;
    }, 'the dig');
    const told = t.f.state.clock.tick;
    const stood = { ...t.f.body.pos };
    expect(digs(t)).toHaveLength(1);
    expect(digs(t)[0]).toMatchObject({ tick: told, id: t.f.body.id, body: t.f.body.body, hazard: -1, class: 'none', beat: 'tell', pos: stood });
    let hazards = 0;
    until(t.f, () => {
      chase(t);
      hazards += standing(t.f).filter((h) => h.attack === SAND_PLUNGE_COLLAPSE).length;
      return !digging(t);
    }, 'the dig ends');
    expect(hazards).toBe(0);
    expect(digs(t)).toHaveLength(1);
    expect(digs(t)[0]!.liveAt).toBe(t.f.state.clock.tick);
    const loop = bag(t).loop;
    until(t.f, () => {
      chase(t);
      return bag(t).loop > loop && digging(t);
    }, 'the next loop\'s dig');
    expect(digs(t).map((e) => e.tick)).toEqual([told, t.f.state.clock.tick]);
  });

  it('a joint that digs nothing says nothing: a second ask in the loop, another joint, and once it rides for the gate', () => {
    const t = thief();
    expect(t.beat(t.afterKnives(0, 'tell'))).toBeNull();
    expect(digs(t)).toEqual([]);
    expect(t.beat(t.afterKnives())).not.toBeNull();
    expect(digs(t)).toHaveLength(1);
    expect(t.beat(t.afterKnives())).toBeNull();
    expect(digs(t)).toHaveLength(1);
    const gone = thief();
    runnerOwn(gone.f.fight).leaving = true;
    expect(gone.beat(gone.afterKnives())).toBeNull();
    expect(digs(gone)).toEqual([]);
  });

  it('the burrow collapse: said on the tick the dig is collapsed and it opens, once; no dive is said after it and no breach', () => {
    const t = atDig();
    const collapse = cue(t, COLLAPSE);
    const loop = bag(t).loop;
    tick(t.f);
    expect(saidAt(t, collapse)).toEqual([]);
    chase(t, n(t.f, 'goldthief.burrow_ring_L') / 2);
    until(t.f, () => t.f.fight.open, 'it opens');
    const fell = t.f.state.clock.tick;
    expect(saidAt(t, collapse)).toEqual([fell]);
    until(t.f, () => {
      chase(t);
      return bag(t).loop > loop;
    }, 'the loop restarts');
    expect(saidAt(t, collapse)).toEqual([fell]);
    expect(saidAt(t, cue(t, UNDER))).toEqual([]);
    expect(saidAt(t, cue(t, BREACH))).toEqual([]);
  });

  it('undisturbed: it gets under, said once on the tick the dive is laid (the role\'s beatLaid), and the breach is said once on the tick the ring goes live and it comes up; no collapse is said', () => {
    const t = atDig();
    const under = cue(t, UNDER);
    const breach = cue(t, BREACH);
    digEnds(t);
    expect(diving(t)).toBe(true);
    const went = t.f.state.clock.tick;
    expect(t.f.body.targetable).toBe(false);
    expect(saidAt(t, under)).toEqual([went]);
    until(t.f, () => {
      chase(t);
      if (t.f.body.targetable) return true;
      expect(saidAt(t, breach)).toEqual([]);
      return false;
    }, 'it comes up');
    const up = t.f.state.clock.tick;
    expect(ringOf(t)[0]!.phase).toBe('live');
    expect(saidAt(t, breach)).toEqual([up]);
    until(t.f, () => {
      chase(t);
      return bag(t).attack === 'gore';
    }, 'R3');
    expect(saidAt(t, under)).toEqual([went]);
    expect(saidAt(t, breach)).toEqual([up]);
    expect(saidAt(t, cue(t, COLLAPSE))).toEqual([]);
  });

  it('a dive with no way out is not played (l.189): nothing is said of going under or of a breach', () => {
    const t = atDig();
    const isRing = (marks: { kind: string }[]) => marks.length === 1 && marks[0]!.kind === 'circle' && (marks[0] as Circle).r === RING;
    t.f.answer = (marks) => !isRing(marks);
    until(t.f, () => {
      chase(t);
      return bag(t).attack === 'gore';
    }, 'R3');
    expect(saidAt(t, cue(t, UNDER))).toEqual([]);
    expect(saidAt(t, cue(t, BREACH))).toEqual([]);
  });
});
