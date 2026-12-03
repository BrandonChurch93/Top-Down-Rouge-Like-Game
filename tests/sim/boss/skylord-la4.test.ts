// Buck the Downdraft, the signature of the Great Roc (game-plan/boss-cards/LA4-scorched-wastes.md l.127 to
// l.133): one describe a line of its card, Sees, Happens, Never, and the stronger form's line. Every expected
// number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Roc's whole loop
// run through the role (the last describe), to prove the answers are played.
//
// Two numbers the card writes with no name are handed in here (the signature's WAITS): the cone's width and
// the clear approach. Their stand-ins are an angle and a length read from the data, of no meaning but that
// they are an angle and a length: when the data names the card's own, the hand-in goes.
import { describe, expect, it } from 'vitest';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { BUCK_THE_DOWNDRAFT, BUCK_THE_DOWNDRAFT_KEY, buckTheDowndraft, downdraftOwn } from '../../../src/sim/boss/skylord-la4';
import type { DowndraftGiven } from '../../../src/sim/boss/skylord-la4';
import { tellSeconds } from '../../../src/sim/boss/role';
import type { BeatNow, Joint } from '../../../src/sim/boss/role';
import { at, NEAR, phaseLog, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { radians } from './helpers';

type F = RoleFixture<SkylordKit>;
type Sector = { kind: 'sector'; x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number };
type P = { x: number; y: number };
/** The Wastes. */
const LAND = buckTheDowndraft().land;
const DATA = roleFixture((frame) => skylord(frame, []), 'Skylord', false, LAND).data;
const n = (name: Parameters<F['data']['number']>[0]) => DATA.number(name);
/** The stand-ins (see the head). */
const GIVEN: Required<DowndraftGiven> = { coneDeg: n('queen.meal.cone_deg'), clearL: n('greatroc.gust_close_L') };
const HALF = radians(GIVEN.coneDeg) / 2;
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

/** The Roc: the Skylord's role with the Wastes' signature. */
function roc(given: DowndraftGiven = GIVEN, strong = false) {
  const sign = buckTheDowndraft(given);
  const f: F = roleFixture((frame) => skylord(frame, [sign]), 'Skylord', strong, LAND);
  f.answer = () => true;
  const seams = sign.seams;
  return {
    f,
    sign,
    afterCry: (next = 'rest'): Joint => ({ next, last: 'call', nth: 1, step: 1, loop: 0 }),
    beat: (joint: Joint) => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    tick: (now: BeatNow) => seams.beatTick!(f.state, f.ctx, f.fight, f.body, now),
  };
}
type Roc = ReturnType<typeof roc>;
const now = (r: Roc, name = BUCK_THE_DOWNDRAFT): BeatNow => {
  const t = r.f.state.clock.tick;
  return { name, phase: 'recovery', from: t, until: t + 1, began: t };
};
/** The Roc set down at the ring's middle, the rider `share` of S3's ring away to its right: the cone is locked. */
function blowing(share = 1 + NEAR, given: DowndraftGiven = GIVEN): Roc {
  const r = roc(given);
  const ring = r.f.fight.ring!;
  r.f.body.pos.x = ring.x;
  r.f.body.pos.y = ring.y;
  rideTo(r.f, at(ring, 0, r.f.kit.call.radiusL * share));
  expect(r.beat(r.afterCry())).not.toBeNull();
  return r;
}
const chest = (r: Roc): P => ({ x: downdraftOwn(r.f.fight).x, y: downdraftOwn(r.f.fight).y });
/** The rider put `away` from the chest, `turn` off the cone's middle line. */
const ridesUp = (r: Roc, away: number, turn = 0) => rideTo(r.f, at(chest(r), downdraftOwn(r.f.fight).dir + turn, away));

describe('Buck the Downdraft: its place', () => {
  it('is the Skylord\'s signature of land 4, under its own key, and lays its state there at the fight\'s start', () => {
    const r = roc();
    expect(r.sign).toMatchObject({ land: LAND, role: 'Skylord', name: BUCK_THE_DOWNDRAFT, key: BUCK_THE_DOWNDRAFT_KEY });
    expect(downdraftOwn(r.f.fight)).toMatchObject({ outside: false, bucked: false });
    expect(JSON.parse(JSON.stringify(r.f.fight.own[BUCK_THE_DOWNDRAFT_KEY]))).toEqual(r.f.fight.own[BUCK_THE_DOWNDRAFT_KEY]);
  });

  it('with either hand-in missing it is off whole: no cone, and nothing is bucked', () => {
    for (const given of [{}, { coneDeg: GIVEN.coneDeg }, { clearL: GIVEN.clearL }]) {
      const r = roc(given);
      expect(r.beat(r.afterCry())).toBeNull();
    }
    const r = roc({ clearL: GIVEN.clearL });
    downdraftOwn(r.f.fight).outside = true;
    rideTo(r.f, chest(r));
    expect(r.tick(now(r))).toBeNull();
  });

  it.todo('the cone is "60 degrees wide" (LA4 l.128) and the clear approach "2.0 L" (LA4 l.131): the card writes both with no name (asked of the data agent); the signature is off in the game until they are named');
});

describe('Buck the Downdraft: Sees (l.128)', () => {
  it('after S3: one neutral cone of greatroc.gust_len_L and the handed width, from its chest toward the rider, for greatroc.gust_s, with no tell and no strike', () => {
    const r = blowing();
    const again = roc();
    const ring = again.f.fight.ring!;
    again.f.body.pos.x = ring.x;
    again.f.body.pos.y = ring.y;
    rideTo(again.f, at(ring, Math.PI / 2, again.f.kit.call.radiusL));
    const beat = again.beat(again.afterCry())!;
    expect(beat).toMatchObject({ name: BUCK_THE_DOWNDRAFT, instead: false, by: again.f.body.id, clearOf: null, helpers: null });
    expect(beat.marks).toHaveLength(1);
    expect(beat.marks[0]!.class).toBeNull();
    const cone = beat.marks[0]!.shape as Sector;
    expect(cone.kind).toBe('sector');
    expect(cone.rOuter).toBe(n('greatroc.gust_len_L'));
    expect(cone.rInner).toBeFalsy();
    expect(cone.halfAngle).toBeCloseTo(HALF, 12);
    expect(cone.dir).toBeCloseTo(Math.PI / 2, 12);
    expect(beat.face).toBe(cone.dir);
    expect(far(cone, at(ring, Math.PI / 2, again.f.body.radius))).toBeCloseTo(0, 12);
    expect(beat.recoveryS).toBe(n('greatroc.gust_s'));
    expect(beat.tellS).toBeFalsy();
    expect(beat.strikeS).toBeFalsy();
    expect(beat.openS).toBeFalsy();
    expect(downdraftOwn(again.f.fight)).toMatchObject({ x: cone.x, y: cone.y, dir: cone.dir });
    expect(downdraftOwn(r.f.fight).dir).toBeCloseTo(0, 12);
  });

  it('only at the joint of the rest after S3', () => {
    const r = roc();
    expect(r.beat(r.afterCry('swoop'))).toBeNull();
    expect(r.beat({ ...r.afterCry(), last: 'swoop' })).toBeNull();
  });
});

describe('Buck the Downdraft: Happens (l.129), Can do (l.130)', () => {
  it('the rider from outside S3\'s ring, up the cone to within greatroc.gust_close_L of the chest: it stalls, open greatroc.stall_open_s, once', () => {
    const r = blowing();
    expect(r.tick(now(r))).toBeNull();
    expect(downdraftOwn(r.f.fight).outside).toBe(true);
    ridesUp(r, n('greatroc.gust_close_L') * (1 + NEAR));
    expect(r.tick(now(r))).toBeNull();
    ridesUp(r, n('greatroc.gust_close_L') * (1 - NEAR));
    const end = r.tick(now(r))!;
    expect(end.openS).toBe(n('greatroc.stall_open_s'));
    expect(end.coins).toBeFalsy();
    expect(end.skip).toBeFalsy();
    expect(end.slowTo).toBeNull();
    expect(r.tick(now(r))).toBeNull();
  });

  it('a rider who was never outside S3\'s ring bucks nothing; its own line is not outside', () => {
    const r = blowing(1);
    expect(r.tick(now(r))).toBeNull();
    expect(downdraftOwn(r.f.fight).outside).toBe(false);
    ridesUp(r, 0);
    expect(r.tick(now(r))).toBeNull();
    // He rides out past the ring in the downdraft and comes back up it: that counts.
    rideTo(r.f, at(r.f.body.pos, 0, r.f.kit.call.radiusL * (1 + NEAR)));
    expect(r.tick(now(r))).toBeNull();
    ridesUp(r, 0);
    expect(r.tick(now(r))).not.toBeNull();
  });

  it('he must come up the cone: close to the chest from beside it is no stall', () => {
    for (const [share, bucked] of [[1 + NEAR, false], [1 - NEAR, true], [-(1 + NEAR), false], [-(1 - NEAR), true]] as const) {
      const r = blowing();
      r.tick(now(r));
      ridesUp(r, n('greatroc.gust_close_L') / 2, HALF * share);
      expect(r.tick(now(r)) !== null, `at ${share} of the half width`).toBe(bucked);
    }
  });

  it('another beat\'s ticks are not its own', () => {
    const r = blowing();
    r.tick(now(r));
    ridesUp(r, 0);
    expect(r.tick(now(r, 'call'))).toBeNull();
    expect(downdraftOwn(r.f.fight).bucked).toBe(false);
  });
});

describe('Buck the Downdraft: Never (l.131)', () => {
  it('the cone is neutral: no mark of the beat has a class', () => {
    const r = roc();
    const beat = r.beat(r.afterCry())!;
    expect(beat.marks.every((m) => m.class === null)).toBe(true);
  });

  it('never aimed into the wall with less than the handed clear approach: then there is no downdraft', () => {
    for (const [share, blows] of [[1 - NEAR, false], [1 + NEAR, true]] as const) {
      const r = roc();
      const ring = r.f.fight.ring!;
      const place = at(ring, 0, ring.r - r.f.body.radius - GIVEN.clearL * share);
      r.f.body.pos.x = place.x;
      r.f.body.pos.y = place.y;
      rideTo(r.f, at(place, 0, r.f.body.radius));
      expect(r.beat(r.afterCry()) !== null, `at ${share} of the clear approach`).toBe(blows);
    }
  });

  it.todo('nor into a pillar (LA4 l.131): the Skylord\'s blocks are no solids of the contract yet (WAITS FOR CONTRACT 3)');
});

describe('Buck the Downdraft, through the role', () => {
  const bag = (r: Roc) => skylordOwn(r.f.fight);
  const inBeat = (r: Roc) => bag(r).phase === 'beat' && bag(r).attack === BUCK_THE_DOWNDRAFT;
  function atDowndraft(strong = false): Roc {
    const r = roc(GIVEN, strong);
    until(r.f, () => inBeat(r), 'the downdraft');
    return r;
  }

  it('it follows the Desert Eyrie Cry; undisturbed it beats its wings greatroc.gust_s (and the first loop\'s longer tell), hurts nothing, is not open, and the loop goes on', () => {
    const r = roc();
    const before = phaseLog(r.f, () => inBeat(r));
    expect(before[before.length - 1]!.attack).toBe('call');
    rideTo(r.f, at(chest(r), downdraftOwn(r.f.fight).dir + Math.PI, r.f.kit.call.radiusL));
    let hazards = 0;
    let open = 0;
    const from = r.f.state.clock.tick;
    until(r.f, () => {
      hazards += standing(r.f).filter((h) => h.attack === BUCK_THE_DOWNDRAFT).length;
      open += r.f.fight.open ? 1 : 0;
      return !inBeat(r);
    }, 'the downdraft ends');
    // The role adds the first loop's longer tell to every beat, to one with no tell too.
    expect(r.f.state.clock.tick - from).toBe(r.f.ctx.ticks(tellSeconds(r.f.data, bag(r), 0)) + r.f.ctx.ticks(n('greatroc.gust_s')));
    expect(hazards).toBe(0);
    expect(open).toBe(0);
    expect(downdraftOwn(r.f.fight).bucked).toBe(false);
    until(r.f, () => bag(r).attack === 'swoop', 'the second dive');
  });

  it('bucked: the wingbeats break off, it stands open greatroc.stall_open_s, then the loop goes on', () => {
    for (const strong of [false, true]) {
      const r = atDowndraft(strong);
      rideTo(r.f, at(r.f.body.pos, downdraftOwn(r.f.fight).dir, r.f.kit.call.radiusL * (1 + NEAR)));
      tick(r.f);
      expect(downdraftOwn(r.f.fight).outside).toBe(true);
      ridesUp(r, 0);
      until(r.f, () => r.f.fight.open, 'it opens');
      expect(downdraftOwn(r.f.fight).bucked).toBe(true);
      const from = r.f.state.clock.tick;
      until(r.f, () => !r.f.fight.open, 'the opening ends');
      expect(r.f.state.clock.tick - from).toBe(r.f.ctx.ticks(n('greatroc.stall_open_s')));
      until(r.f, () => bag(r).attack === 'swoop', 'the second dive');
    }
  });
});
