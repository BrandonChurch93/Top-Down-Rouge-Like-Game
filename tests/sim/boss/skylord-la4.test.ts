// Buck the Downdraft, the signature of the Great Roc (game-plan/boss-cards/LA4-scorched-wastes.md l.127 to
// l.133): one describe a line of its card, Sees, Happens, Never, and the stronger form's line. Every expected
// number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Roc's whole loop
// run through the role (the last describe), to prove the answers are played.
import { describe, expect, it } from 'vitest';
import { solidCircle, solidsOf } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { BUCK_THE_DOWNDRAFT, BUCK_THE_DOWNDRAFT_KEY, buckTheDowndraft, downdraftOwn } from '../../../src/sim/boss/skylord-la4';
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
/** The cone's whole width (LA4 l.128) and the clear approach (l.131), by their names. */
const HALF = radians(n('greatroc.gust_cone_deg')) / 2;
const CLEAR = n('greatroc.gust_clear_L');
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

/** The Roc: the Skylord's role with the Wastes' signature. */
function roc(strong = false) {
  const sign = buckTheDowndraft();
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
function blowing(share = 1 + NEAR): Roc {
  const r = roc();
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
});

describe('Buck the Downdraft: Sees (l.128)', () => {
  it('after S3: one neutral cone of greatroc.gust_len_L and greatroc.gust_cone_deg, from its chest toward the rider, for greatroc.gust_s, with no tell and no strike', () => {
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

  it('never aimed into the wall with less than greatroc.gust_clear_L of clear approach: then there is no downdraft', () => {
    for (const [share, blows] of [[1 - NEAR, false], [1 + NEAR, true]] as const) {
      const r = roc();
      const ring = r.f.fight.ring!;
      const place = at(ring, 0, ring.r - r.f.body.radius - CLEAR * share);
      r.f.body.pos.x = place.x;
      r.f.body.pos.y = place.y;
      rideTo(r.f, at(place, 0, r.f.body.radius));
      expect(r.beat(r.afterCry()) !== null, `at ${share} of the clear approach`).toBe(blows);
    }
  });

  it('nor into a wall of the map (contract 3, S3: state.field.bounds) with less than greatroc.gust_clear_L of clear approach, the ring\'s wall far off: then there is no downdraft', () => {
    for (const [share, blows] of [[1 - NEAR, false], [1 / 2, false], [1 + NEAR, true]] as const) {
      const r = roc();
      const ring = r.f.fight.ring!;
      r.f.body.pos.x = ring.x;
      r.f.body.pos.y = ring.y;
      const tip = at(ring, 0, r.f.body.radius);
      rideTo(r.f, tip);
      // The ring's wall is no cause: it is farther from the chest than the clear approach.
      expect(ring.r - r.f.body.radius).toBeGreaterThan(CLEAR * (1 + NEAR));
      r.f.state.field.bounds = { x0: null, x1: tip.x + CLEAR * share, y0: null, y1: null };
      expect(r.beat(r.afterCry()) !== null, `the map's wall at ${share} of the clear approach`).toBe(blows);
      // The same wall behind it, or beside the line, is no wall it is aimed into.
      r.f.state.field.bounds = { x0: ring.x - r.f.body.radius - CLEAR * share, x1: null, y0: ring.y - CLEAR * share, y1: ring.y + CLEAR * share };
      expect(r.beat(r.afterCry()) !== null, `a wall behind it and walls beside its line at ${share} of the clear approach`).toBe(true);
    }
  });

  it('nor into a pillar (LA4 l.131): a solid on the cone\'s middle line nearer its chest than greatroc.gust_clear_L, and there is no downdraft; one a hair beyond it, or beside the line, and it blows', () => {
    const half = n('rider_body_radius_L');
    // How far the pillar's near edge is from the chest, in shares of the clear approach; how far its middle is off the line; does it blow.
    for (const [share, beside, blows] of [[1 - NEAR, 0, false], [1 / 2, 0, false], [1 + NEAR, 0, true], [1 / 2, half + NEAR, true]] as const) {
      for (const how of ['a pillar of the field', 'a barrier, as the role\'s fallen block'] as const) {
        const r = roc();
        const ring = r.f.fight.ring!;
        r.f.body.pos.x = ring.x;
        r.f.body.pos.y = ring.y;
        rideTo(r.f, at(ring, 0, r.f.kit.call.radiusL));
        const tip = at(ring, 0, r.f.body.radius);
        const on = at(tip, 0, CLEAR * share + half);
        const mid = at(on, Math.PI / 2, beside);
        const shape = solidCircle(mid.x, mid.y, half);
        if (how === 'a pillar of the field') r.f.state.field.solids = [{ id: 1, class: 'pillar', shape }];
        else r.f.ctx.modules.field.raise!(r.f.state, r.f.ctx, { shape, until: r.f.state.clock.tick + r.f.ctx.ticks(n('greatroc.gust_s')), owner: 'boss', ownerId: r.f.body.id, passUntilClear: true });
        expect(solidsOf(r.f.state)).toHaveLength(1);
        expect(r.beat(r.afterCry()) !== null, `${how}, its edge at ${share} of the clear approach, ${beside} beside the line`).toBe(blows);
      }
    }
  });
});

describe('Buck the Downdraft, through the role', () => {
  const bag = (r: Roc) => skylordOwn(r.f.fight);
  const inBeat = (r: Roc) => bag(r).phase === 'beat' && bag(r).attack === BUCK_THE_DOWNDRAFT;
  function atDowndraft(strong = false): Roc {
    const r = roc(strong);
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
