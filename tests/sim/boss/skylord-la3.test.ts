// Feeding Reach, the signature of the Blood-Drinker Queen (game-plan/boss-cards/LA3-blighted-mire.md l.111 to
// l.117, and the loop's line l.110): one describe a line of its card, Sees, Happens, Can do, Never, and the
// stronger form's line. Every expected number is read from the data by its name, never from the role's kit or
// the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, on the role's own fixture of the Mire, to prove
// each answer; and the Queen's whole loop run through the role (the last describe), to prove the answers are
// played.
import { describe, expect, it, vi } from 'vitest';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { FEEDING_REACH, FEEDING_REACH_KEY, feedingReach, mealOwn } from '../../../src/sim/boss/skylord-la3';
import type { Beat, BeatNow, Joint } from '../../../src/sim/boss/role';
import { at, inside, NEAR, phaseLog, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { momentOf, moments, radians } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<SkylordKit>;
type Sector = { kind: 'sector'; x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number };
type Circle = { kind: 'circle'; x: number; y: number; r: number };
type P = { x: number; y: number };

const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
/** The Mire. */
const LAND = feedingReach().land;

/** The Queen: the Skylord's role with the Mire's signature, its state laid as the role's begin will lay it. */
function queen(strong = false, land = LAND) {
  const sign = feedingReach();
  const f: F = roleFixture((frame) => skylord(frame, [sign]), 'Skylord', strong, land);
  f.answer = () => true;
  const seams = sign.seams;
  return {
    f,
    sign,
    beat: (joint: Joint) => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    tick: (now: BeatNow) => seams.beatTick!(f.state, f.ctx, f.fight, f.body, now),
  };
}
type Queen = ReturnType<typeof queen>;

/** The joint after the Swarm Whine, before the role's rest. */
const AFTER_WHINE: Joint = { next: 'rest', last: 'call', nth: 1, step: 1, loop: 0 };
/** The beat under way, in one of its phases. */
const now = (q: Queen, phase: BeatNow['phase'], name = FEEDING_REACH): BeatNow => {
  const t = q.f.state.clock.tick;
  return { name, phase, from: t, until: t + 1, began: t };
};
/** A place at an angle from where the rider stands as seen from her, so far from her middle. */
const seen = (q: Queen, turn: number, away: number): P => {
  const b = q.f.body.pos;
  const r = q.f.state.rider.pos;
  return at(b, Math.atan2(r.y - b.y, r.x - b.x) + turn, away);
};
/** The beat asked at the joint after the Whine, with the rider at his place of the fixture. */
function asked(q: Queen): Beat {
  const beat = q.beat(AFTER_WHINE);
  if (beat === null) throw new Error('no Feeding Reach at the joint after the Swarm Whine');
  return beat;
}
const coneOf = (beat: Beat) => beat.marks.find((m) => m.class !== null)!.shape as Sector;
const rimOf = (beat: Beat) => beat.marks.find((m) => m.class === null)!.shape as Circle;

describe('Feeding Reach: its place', () => {
  it('is the Skylord\'s signature of land 3, under its own key, and lays its state there at the fight\'s start', () => {
    const q = queen();
    expect(q.sign).toMatchObject({ land: LAND, role: 'Skylord', name: FEEDING_REACH, key: FEEDING_REACH_KEY });
    expect(q.f.fight.own[FEEDING_REACH_KEY]).toEqual({ smelt: false, settled: false });
    expect(JSON.parse(JSON.stringify(q.f.fight.own[FEEDING_REACH_KEY]))).toEqual(q.f.fight.own[FEEDING_REACH_KEY]);
  });
});

describe('Feeding Reach: Sees (l.112) and the loop (l.110)', () => {
  it('after the Swarm Whine, before what follows it: one beat at the joint after the call, at no other joint', () => {
    const q = queen();
    expect(q.beat(AFTER_WHINE)).not.toBeNull();
    expect(asked(q).instead).toBe(false);
    for (const next of ['drop', 'swoop', 'call', 'cross', 'perch', 'flight', 'opening']) expect(q.beat({ ...AFTER_WHINE, next }), next).toBeNull();
    for (const last of ['', 'drop', 'swoop', 'cross', FEEDING_REACH]) expect(q.beat({ ...AFTER_WHINE, last }), last).toBeNull();
  });

  it('a cone of queen.meal.cone_L and queen.meal.cone_deg locks toward the rider, from her body\'s edge, as her own Hit', () => {
    const q = queen();
    rideTo(q.f, seen(q, radians(n(q.f, 'queen.meal.cone_deg')), n(q.f, 'queen.meal.scent_L')));
    const beat = asked(q);
    const cone = coneOf(beat);
    const b = q.f.body.pos;
    const r = q.f.state.rider.pos;
    expect(beat.marks.filter((m) => m.class !== null)).toHaveLength(1);
    expect(beat.marks.find((m) => m.class !== null)!.class).toBe('Hit');
    expect(beat.by).toBe(q.f.body.id);
    expect(cone.rOuter).toBe(n(q.f, 'queen.meal.cone_L'));
    expect(cone.halfAngle * 2).toBeCloseTo(radians(n(q.f, 'queen.meal.cone_deg')), 12);
    expect(cone.dir).toBeCloseTo(Math.atan2(r.y - b.y, r.x - b.x), 12);
    expect(beat.face).toBe(cone.dir);
    // Its point is on her body's edge toward him.
    expect(far(cone, b)).toBeCloseTo(q.f.body.radius, 12);
    expect(far(cone, at(b, cone.dir, q.f.body.radius))).toBeCloseTo(0, 12);
    expect(cone.rInner).toBeLessThan(NEAR);
  });

  it('the tell is queen.meal.tell_s; the tasting rim is a neutral circle of queen.meal.scent_L about her', () => {
    const q = queen();
    const beat = asked(q);
    expect(beat.tellS).toBe(n(q.f, 'queen.meal.tell_s'));
    const rim = rimOf(beat);
    expect(beat.marks.filter((m) => m.class === null)).toHaveLength(1);
    expect(rim.r).toBe(n(q.f, 'queen.meal.scent_L'));
    expect({ x: rim.x, y: rim.y }).toEqual(q.f.body.pos);
    expect(beat.marks).toHaveLength(2);
  });
});

describe('Feeding Reach: Happens (l.113)', () => {
  it('the thrust is queen.meal.strike_s, the ordinary recovery queen.meal.plain_recovery_s, and the plain beat is not open', () => {
    const q = queen();
    const beat = asked(q);
    expect(beat.strikeS).toBe(n(q.f, 'queen.meal.strike_s'));
    expect(beat.recoveryS).toBe(n(q.f, 'queen.meal.plain_recovery_s'));
    expect(beat.openS).toBeFalsy();
    expect(beat.helpers).toBeNull();
  });

  it('she smells the rider inside the rim at any tick of the strike, even where the cone misses: one tick inside is enough', () => {
    const q = queen();
    const beat = asked(q);
    const scent = n(q.f, 'queen.meal.scent_L');
    // Behind her, far out of the cone, just inside the rim: on one tick of three.
    const behind = seen(q, Math.PI, scent * (1 - NEAR));
    const out = seen(q, Math.PI, scent * (1 + NEAR));
    expect(inside(coneOf(beat), behind)).toBe(false);
    for (const where of [out, behind, out]) {
      rideTo(q.f, where);
      expect(q.tick(now(q, 'strike'))).toBeNull();
    }
    expect(mealOwn(q.f.fight).smelt).toBe(true);
    expect(q.tick(now(q, 'recovery'))).toBeNull();
  });

  it('the rim\'s own line is inside; the tell\'s ticks smell nothing', () => {
    const q = queen();
    asked(q);
    rideTo(q.f, seen(q, 0, n(q.f, 'queen.meal.scent_L') / 2));
    expect(q.tick(now(q, 'tell'))).toBeNull();
    expect(mealOwn(q.f.fight).smelt).toBe(false);
    rideTo(q.f, seen(q, 0, n(q.f, 'queen.meal.scent_L')));
    q.tick(now(q, 'strike'));
    expect(mealOwn(q.f.fight).smelt).toBe(true);
  });
});

describe('Feeding Reach: Can do (l.114)', () => {
  it('outside the rim through the whole strike, she smells nothing: the beat ends open for queen.meal.open_s in the recovery\'s place, once', () => {
    const q = queen();
    asked(q);
    rideTo(q.f, seen(q, 0, n(q.f, 'queen.meal.scent_L') * (1 + NEAR)));
    for (let i = 0; i < q.f.ctx.ticks(n(q.f, 'queen.meal.strike_s')); i++) expect(q.tick(now(q, 'strike'))).toBeNull();
    const end = q.tick(now(q, 'recovery'));
    expect(end).toEqual({ openS: n(q.f, 'queen.meal.open_s'), coins: end!.coins, skip: end!.skip, slowTo: null });
    expect(end!.coins).toBeFalsy();
    expect(end!.skip).toBeFalsy();
    // Settled: the next tick asks for nothing more.
    expect(q.tick(now(q, 'recovery'))).toBeNull();
  });

  it('a side dodge inside the rim leaves the cone and earns no opening', () => {
    const q = queen();
    const beat = asked(q);
    const side = seen(q, Math.PI / 2, n(q.f, 'queen.meal.scent_L') / 2);
    expect(inside(coneOf(beat), side)).toBe(false);
    expect(inside(rimOf(beat), side)).toBe(true);
    rideTo(q.f, side);
    q.tick(now(q, 'strike'));
    expect(q.tick(now(q, 'recovery'))).toBeNull();
  });

  it('a new beat starts with nothing smelt and nothing settled', () => {
    const q = queen();
    asked(q);
    rideTo(q.f, seen(q, 0, n(q.f, 'queen.meal.scent_L') / 2));
    q.tick(now(q, 'strike'));
    q.tick(now(q, 'recovery'));
    expect(mealOwn(q.f.fight)).toEqual({ smelt: true, settled: true });
    asked(q);
    expect(mealOwn(q.f.fight)).toEqual({ smelt: false, settled: false });
  });
});

describe('Feeding Reach: Never (l.115)', () => {
  it('no damage outside the cone: the rim is no danger mark, and the cone is the one mark with a class', () => {
    const beat = asked(queen());
    expect(beat.marks.filter((m) => m.class !== null).map((m) => m.shape.kind)).toEqual(['sector']);
  });

  it('used only when the rider can reach clear floor beyond the rim in the tell: the way-out check runs on the rim and the cone', () => {
    const beat = asked(queen());
    expect(beat.clearOf).toEqual([rimOf(beat), coneOf(beat)]);
  });

  it('a beat of another name is not its own: it answers nothing and keeps its state', () => {
    const q = queen();
    asked(q);
    expect(q.tick(now(q, 'recovery', 'another'))).toBeNull();
    expect(mealOwn(q.f.fight)).toEqual({ smelt: false, settled: false });
  });
});

describe('Feeding Reach, through the role', () => {
  const bag = (q: Queen) => skylordOwn(q.f.fight);
  const inBeat = (q: Queen) => bag(q).phase === 'beat' && bag(q).attack === FEEDING_REACH;
  const cones = (q: Queen) => standing(q.f).filter((h) => h.attack === FEEDING_REACH);
  /** The Queen's loop run to the beat's first tick. */
  function atReach(strong = false): Queen {
    const q = queen(strong);
    until(q.f, () => inBeat(q), 'the Feeding Reach');
    return q;
  }
  /** A place beyond her rim, toward the ring's middle (or along her aim from the very middle). */
  function beyondRim(q: Queen): P {
    const ring = q.f.fight.ring!;
    const b = q.f.body.pos;
    const turn = far(b, ring) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : bag(q).aim;
    return at(b, turn, n(q.f, 'queen.meal.scent_L') * (1 + NEAR));
  }

  it('it follows the Swarm Whine and comes before the rest and the second dive: one Hit cone of her own through the tell and the first loop\'s extension, live for queen.meal.strike_s', () => {
    const q = queen();
    const log = phaseLog(q.f, () => inBeat(q));
    const names = log.map((l) => l.attack);
    expect(names[names.length - 1]).toBe('call');
    expect(log.filter((l) => l.attack === 'swoop' && l.phase === 'strike')).toHaveLength(1);
    expect(log.some((l) => l.phase === 'rest')).toBe(false);
    const marks = cones(q);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ class: 'Hit', ownerId: q.f.body.id, phase: 'tell' });
    const began = q.f.state.clock.tick;
    until(q.f, () => cones(q).some((h) => h.phase === 'live'), 'the thrust');
    expect(q.f.state.clock.tick - began).toBe(q.f.ctx.ticks(n(q.f, 'queen.meal.tell_s') + n(q.f, 'boss_first_loop_extra_tell_s')));
    const thrust = q.f.state.clock.tick;
    until(q.f, () => cones(q).length === 0, 'the thrust ends');
    expect(q.f.state.clock.tick - thrust).toBe(q.f.ctx.ticks(n(q.f, 'queen.meal.strike_s')));
  });

  it('she stands in place through it; with the rider inside the rim it ends in the plain recovery, never open, and the rest follows', () => {
    const q = atReach();
    const stood = { ...q.f.body.pos };
    rideTo(q.f, at(stood, bag(q).aim + Math.PI, n(q.f, 'queen.meal.scent_L') / 2));
    until(q.f, () => cones(q).some((h) => h.phase === 'live'), 'the thrust');
    until(q.f, () => cones(q).length === 0, 'the thrust ends');
    const done = q.f.state.clock.tick;
    until(q.f, () => {
      if (inBeat(q)) {
        expect(q.f.body.pos).toEqual(stood);
        expect(q.f.fight.open).toBe(false);
      }
      return !inBeat(q);
    }, 'the beat ends');
    expect(q.f.state.clock.tick - done).toBe(q.f.ctx.ticks(n(q.f, 'queen.meal.plain_recovery_s')));
    expect(bag(q).phase).toBe('rest');
  });

  it('with the rider beyond the rim through the whole thrust she drops open for queen.meal.open_s in the recovery\'s place, and the loop goes on', () => {
    const q = atReach();
    rideTo(q.f, beyondRim(q));
    until(q.f, () => cones(q).some((h) => h.phase === 'live'), 'the thrust');
    expect(q.f.fight.open).toBe(false);
    until(q.f, () => q.f.fight.open, 'the feeding opening');
    expect(cones(q)).toHaveLength(0);
    const from = q.f.state.clock.tick;
    until(q.f, () => !q.f.fight.open, 'the opening ends');
    expect(q.f.state.clock.tick - from).toBe(q.f.ctx.ticks(n(q.f, 'queen.meal.open_s')));
    until(q.f, () => bag(q).attack === 'swoop', 'the second dive');
  });

  it('stepping inside the rim on one tick of the thrust loses the opening', () => {
    const q = atReach();
    const out = beyondRim(q);
    rideTo(q.f, out);
    until(q.f, () => cones(q).some((h) => h.phase === 'live'), 'the thrust');
    tick(q.f);
    rideTo(q.f, at(q.f.body.pos, bag(q).aim + Math.PI, n(q.f, 'queen.meal.scent_L') * (1 - NEAR)));
    tick(q.f);
    rideTo(q.f, out);
    until(q.f, () => {
      if (inBeat(q)) expect(q.f.fight.open).toBe(false);
      return !inBeat(q);
    }, 'the beat ends');
  });

  it('with no way out beyond the rim the signature is left out and the next slot of the kit runs (l.110, l.115)', () => {
    const q = queen();
    q.f.answer = (marks) => (marks.some((m) => m.kind === 'circle' && m.r === n(q.f, 'queen.meal.scent_L')) ? false : true);
    const log = phaseLog(q.f, () => bag(q).phase === 'opening');
    expect(log.map((l) => l.attack)).not.toContain(FEEDING_REACH);
    expect(log.filter((l) => l.attack === 'swoop' && l.phase === 'strike')).toHaveLength(2);
  });

  it('once a loop, in the second loop too, with the plain tell', () => {
    const q = queen();
    const log = phaseLog(q.f, () => bag(q).loop === 2);
    for (const loop of [0, 1]) {
      const beats = log.filter((l) => l.loop === loop && l.attack === FEEDING_REACH && l.phase === 'beat');
      expect(beats, `loop ${loop}`).toHaveLength(1);
    }
  });

  it('the stronger form plays it too, after its Swarm Whine (l.117)', () => {
    const q = queen(true);
    const log = phaseLog(q.f, () => bag(q).phase === 'opening');
    const names = log.map((l) => l.attack);
    expect(names).toContain(FEEDING_REACH);
    expect(names).toContain('cross');
    expect(names[names.indexOf(FEEDING_REACH) - 1]).toBe('call');
  });

  it('in another land the same Skylord plays no Feeding Reach', () => {
    const q = queen(false, LAND - 1);
    const log = phaseLog(q.f, () => bag(q).phase === 'opening');
    expect(log.map((l) => l.attack)).not.toContain(FEEDING_REACH);
    expect(log.some((l) => l.phase === 'beat')).toBe(false);
  });
});

describe('Feeding Reach, its moments said (src/sim/boss/beats.ts, rule 3 of the seam)', () => {
  const bag = (q: Queen) => skylordOwn(q.f.fight);
  const inBeat = (q: Queen) => bag(q).phase === 'beat' && bag(q).attack === FEEDING_REACH;
  const cones = (q: Queen) => standing(q.f).filter((h) => h.attack === FEEDING_REACH);
  /** The moment the data keys to the Queen whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (q: Queen, words: RegExp) => momentOf(q.f as unknown as BossFixture, words);
  const saidAt = (q: Queen, moment: string) => moments(q.f as unknown as BossFixture, moment).map((m) => m.tick);
  const THRUST = /release or travel of Feeding Reach/;
  const HISS = /the earned opening of Feeding Reach only/;

  it('the needle thrust: said once a beat, on the tick the cone goes live, not in the tell and not again through the thrust or after it', () => {
    const q = queen();
    const thrust = cue(q, THRUST);
    until(q.f, () => inBeat(q), 'the Feeding Reach');
    until(q.f, () => {
      if (cones(q).some((h) => h.phase === 'live')) return true;
      expect(saidAt(q, thrust)).toEqual([]);
      return false;
    }, 'the thrust');
    const struck = q.f.state.clock.tick;
    expect(saidAt(q, thrust)).toEqual([struck]);
    until(q.f, () => !inBeat(q), 'the beat ends');
    expect(saidAt(q, thrust)).toEqual([struck]);
  });

  it('the deflate hiss: said on the tick the feeding opening starts, once, when she smelt nothing; never when she smelt the rider', () => {
    const q = queen();
    const hiss = cue(q, HISS);
    until(q.f, () => inBeat(q), 'the Feeding Reach');
    const b = q.f.body.pos;
    const ring = q.f.fight.ring!;
    const turn = far(b, ring) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : bag(q).aim;
    rideTo(q.f, at(b, turn, n(q.f, 'queen.meal.scent_L') * (1 + NEAR)));
    until(q.f, () => {
      if (q.f.fight.open) return true;
      expect(saidAt(q, hiss)).toEqual([]);
      return false;
    }, 'the feeding opening');
    const opened = q.f.state.clock.tick;
    expect(saidAt(q, hiss)).toEqual([opened]);
    until(q.f, () => !inBeat(q), 'the beat ends');
    expect(saidAt(q, hiss)).toEqual([opened]);

    const fed = queen();
    until(fed.f, () => inBeat(fed), 'the Feeding Reach');
    rideTo(fed.f, at(fed.f.body.pos, bag(fed).aim + Math.PI, n(fed.f, 'queen.meal.scent_L') / 2));
    until(fed.f, () => !inBeat(fed), 'the beat ends');
    expect(saidAt(fed, hiss)).toEqual([]);
    expect(saidAt(fed, cue(fed, THRUST))).toHaveLength(1);
  });
});
