// Buck the Downdraft, the signature of the Great Roc (game-plan/boss-cards/LA4-scorched-wastes.md l.127 to
// l.133): one describe a line of its card, Sees, Happens, Never, and the stronger form's line. Every expected
// number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Roc's whole loop
// run through the role (the last describe), to prove the answers are played.
import { describe, expect, it, vi } from 'vitest';
import { solidCircle, solidsOf } from '../../../src/sim/contract/index';
import { SOUND_KEY_JOIN, soundTriggers } from '../../../src/data/index';
import { skylord, skylordKit, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { BUCK_THE_DOWNDRAFT, BUCK_THE_DOWNDRAFT_KEY, buckTheDowndraft, downdraftOwn } from '../../../src/sim/boss/skylord-la4';
import { tellSeconds } from '../../../src/sim/boss/role';
import type { BeatNow, Joint } from '../../../src/sim/boss/role';
import type { SimEvent } from '../../../src/sim/contract/index';
import { at, fightOf, NEAR, phaseLog, rideTo, roleFixture, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bossBody, bossFixture, enter, momentOf, moments, radians, tick as frameTick } from './helpers';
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
type P = { x: number; y: number };
/** The Wastes. */
const LAND = buckTheDowndraft().land;
const DATA = roleFixture((frame) => skylord(frame, []), 'Skylord', false, LAND).data;
const n = (name: Parameters<F['data']['number']>[0]) => DATA.number(name);
/** The cone's whole width (LA4 l.128) and the clear approach (l.131), by their names. */
const HALF = radians(n('greatroc.gust_cone_deg')) / 2;
const CLEAR = n('greatroc.gust_clear_L');
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
/**
 * The step of the Roc's search for a clear bearing, the signature's PICK (BUILD-31 item 4 (c): "the step of
 * the search is yours"): the angle the rider's half width fills at the clear approach's end, by the two names.
 */
const STEP = n('rider_body_radius_L') / CLEAR;
/** The turn from one bearing to another, the short way round. */
const off = (to: number, from: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
/** How far a point is from a segment. */
function fromLine(p: P, a: P, b: P): number {
  const len = far(a, b);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (len * len)));
  return far(p, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
}

/** The Roc: the Skylord's role with the Wastes' signature. */
function roc(strong = false) {
  const sign = buckTheDowndraft();
  const f: F = roleFixture((frame) => skylord(frame, [sign]), 'Skylord', strong, LAND);
  f.answer = () => true;
  const seams = sign.seams;
  return {
    f,
    sign,
    /** The joint the role asks as the Cry's strike ends: its recovery (skylord.ts, liftNow). */
    afterCry: (next = 'recovery'): Joint => ({ next, last: 'call', nth: 1, step: 1, loop: 0 }),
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
/** The rider's bearing from the Roc. */
const bearing = (r: Roc) => Math.atan2(r.f.state.rider.pos.y - r.f.body.pos.y, r.f.state.rider.pos.x - r.f.body.pos.x);
/**
 * The clear approach of l.131 by the test's own geometry: from the chest at this bearing the ring wall is no
 * nearer than greatroc.gust_clear_L, nor a wall of the map, and no round solid lies on the line that far.
 */
function clearAt(r: Roc, dir: number): boolean {
  const ring = r.f.fight.ring!;
  const tip = at(r.f.body.pos, dir, r.f.body.radius);
  const end = at(tip, dir, CLEAR);
  if (far(end, ring) > ring.r) return false;
  // A wall of the map (contract 3, S3: state.field.bounds), where the ring lies across one.
  const b = r.f.state.field.bounds ?? null;
  if (b !== null && ((b.x0 !== null && end.x < b.x0) || (b.x1 !== null && end.x > b.x1) || (b.y0 !== null && end.y < b.y0) || (b.y1 !== null && end.y > b.y1))) return false;
  return solidsOf(r.f.state).every((s) => s.shape.kind !== 'circle' || fromLine(s.shape, tip, end) > s.shape.r);
}
/** The bearing nearest his that has the clear approach, a step at a time to either side; null when none has. */
function nearestClear(r: Roc, his: number): number | null {
  if (clearAt(r, his)) return his;
  for (let k = 1; k * STEP <= Math.PI; k++) {
    for (const side of [k, -k]) if (clearAt(r, his + side * STEP)) return his + side * STEP;
  }
  return null;
}
/** Round pillars of the field set about the Roc so that no bearing has the clear approach. */
function hem(r: Roc): void {
  const half = CLEAR / 4;
  const away = r.f.body.radius + CLEAR / 2;
  // Near enough to each other that every line from its middle crosses one.
  const count = Math.ceil(Math.PI / Math.asin(half / away)) + 1;
  r.f.state.field.solids = Array.from({ length: count }, (_, i) => {
    const mid = at(r.f.body.pos, (i / count) * 2 * Math.PI, away);
    return { id: i + 1, class: 'pillar' as const, shape: solidCircle(mid.x, mid.y, half) };
  });
}
/** The rider put `away` from the chest, `turn` off the cone's middle line. */
const ridesUp = (r: Roc, away: number, turn = 0) => rideTo(r.f, at(chest(r), downdraftOwn(r.f.fight).dir + turn, away));

describe('Buck the Downdraft: its place', () => {
  it('is the Skylord\'s signature of land 4, under its own key, and lays its state there at the fight\'s start', () => {
    const r = roc();
    expect(r.sign).toMatchObject({ land: LAND, role: 'Skylord', name: BUCK_THE_DOWNDRAFT, key: BUCK_THE_DOWNDRAFT_KEY });
    expect(downdraftOwn(r.f.fight)).toMatchObject({ outside: false, bucked: false, shown: false });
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
    // In the place of the Cry's own recovery (l.124 the Cry's Recovery poses: "wingbeat takeoff, `greatroc.gust_s`").
    expect(beat).toMatchObject({ name: BUCK_THE_DOWNDRAFT, instead: true, by: again.f.body.id, clearOf: null, helpers: null });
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
    expect(downdraftOwn(again.f.fight)).toMatchObject({ x: cone.x, y: cone.y, dir: cone.dir, shown: true });
    // The rider's bearing has the clear approach: the Roc turns nothing.
    expect(downdraftOwn(again.f.fight).turn).toBeFalsy();
    expect(downdraftOwn(r.f.fight).dir).toBeCloseTo(0, 12);
  });

  it('only at the joint of S3\'s recovery ("the instant the 3 L Shockwave ring finishes"), not at the rest that follows it', () => {
    const r = roc();
    expect(r.beat(r.afterCry())).not.toBeNull();
    expect(r.beat(r.afterCry('rest'))).toBeNull();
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

  /** What a locked, shown cone must be: one neutral cone from the chest at the bearing nearest the rider's that is clear. */
  function shownAt(r: Roc, his: number, what: string): Sector {
    const beat = r.beat(r.afterCry())!;
    // The red control is what was built before: no downdraft where the rider's bearing fails l.131.
    expect(beat, what).not.toBeNull();
    expect(beat.marks, what).toHaveLength(1);
    expect(beat.marks[0]!.class).toBeNull();
    const cone = beat.marks[0]!.shape as Sector;
    expect(off(cone.dir, nearestClear(r, his)!), what).toBeCloseTo(0, 9);
    expect(clearAt(r, cone.dir), what).toBe(true);
    expect(beat.face).toBe(cone.dir);
    expect(far(cone, at(r.f.body.pos, cone.dir, r.f.body.radius))).toBeCloseTo(0, 9);
    expect(cone.rOuter).toBe(n('greatroc.gust_len_L'));
    expect(cone.halfAngle).toBeCloseTo(HALF, 12);
    expect(beat.recoveryS).toBe(n('greatroc.gust_s'));
    expect(downdraftOwn(r.f.fight)).toMatchObject({ x: cone.x, y: cone.y, dir: cone.dir, shown: true });
    expect(downdraftOwn(r.f.fight).turn).toBeCloseTo(off(cone.dir, his), 9);
    return cone;
  }

  it('never aimed into the wall with less than greatroc.gust_clear_L of clear approach: where the rider\'s bearing fails it, the Roc turns to the bearing nearest his that has it, locked and shown (HIS RULING, BUILD-31 item 4 (c))', () => {
    for (const [share, turned] of [[1 - NEAR, true], [1 + NEAR, false]] as const) {
      const r = roc();
      const ring = r.f.fight.ring!;
      const place = at(ring, 0, ring.r - r.f.body.radius - CLEAR * share);
      r.f.body.pos.x = place.x;
      r.f.body.pos.y = place.y;
      rideTo(r.f, at(place, 0, r.f.body.radius));
      const his = bearing(r);
      expect(clearAt(r, his), `at ${share} of the clear approach`).toBe(!turned);
      const cone = shownAt(r, his, `at ${share} of the clear approach`);
      const turn = off(cone.dir, his);
      expect(Math.abs(turn) > 0, `at ${share} of the clear approach`).toBe(turned);
      if (!turned) continue;
      // A whole count of steps, and every count below it fails to either side.
      const count = Math.round(Math.abs(turn) / STEP);
      expect(Math.abs(turn)).toBeCloseTo(count * STEP, 9);
      for (let k = 0; k < count; k++) expect(clearAt(r, his + k * STEP) || clearAt(r, his - k * STEP), `${k} steps`).toBe(false);
      // The wall is the same to either side here: of two bearings as near, the one counted first (its PICK).
      expect(clearAt(r, his - turn)).toBe(true);
      expect(turn).toBeGreaterThan(0);
    }
  });

  it('nor into a wall of the map (LA4 l.131 \'a wall\'; a Walled Courtyard\'s wall where the ring lies across it): with the map\'s wall on the rider\'s bearing nearer its chest than greatroc.gust_clear_L it turns to the nearest clear bearing; a hair beyond it, and it blows straight at him', () => {
    for (const [share, turned] of [[1 - NEAR, true], [1 + NEAR, false]] as const) {
      const r = roc();
      const ring = r.f.fight.ring!;
      r.f.body.pos.x = ring.x;
      r.f.body.pos.y = ring.y;
      // The map's wall to its right, far inside the ring's own: the ring wall is clear on every bearing.
      r.f.state.field.bounds = { x0: null, x1: ring.x + r.f.body.radius + CLEAR * share, y0: null, y1: null };
      rideTo(r.f, at(ring, 0, r.f.body.radius));
      const his = bearing(r);
      expect(far(at(at(ring, his, r.f.body.radius), his, CLEAR), ring)).toBeLessThan(ring.r);
      expect(clearAt(r, his), `at ${share} of the clear approach`).toBe(!turned);
      const cone = shownAt(r, his, `at ${share} of the clear approach`);
      // The red control is what was built before: the ring's wall alone was asked, and the cone blew into the map's.
      expect(Math.abs(off(cone.dir, his)) > 0, `at ${share} of the clear approach`).toBe(turned);
    }
  });

  it('nor into a pillar (LA4 l.131): with a solid on the rider\'s bearing nearer its chest than greatroc.gust_clear_L it turns off it to the nearest clear bearing; one a hair beyond it, or beside the line, and it blows straight at him', () => {
    const half = n('rider_body_radius_L');
    // How far the pillar's near edge is from the chest, in shares of the clear approach; how far its middle is off the line; does it blow straight.
    for (const [share, beside, straight] of [[1 - NEAR, 0, false], [1 / 2, 0, false], [1 + NEAR, 0, true], [1 / 2, half + NEAR, true]] as const) {
      for (const how of ['a pillar of the field', 'a barrier, as the role\'s fallen block'] as const) {
        const r = roc();
        const ring = r.f.fight.ring!;
        r.f.body.pos.x = ring.x;
        r.f.body.pos.y = ring.y;
        rideTo(r.f, at(ring, 0, r.f.kit.call.radiusL));
        const his = bearing(r);
        const tip = at(ring, 0, r.f.body.radius);
        const on = at(tip, 0, CLEAR * share + half);
        const mid = at(on, Math.PI / 2, beside);
        const shape = solidCircle(mid.x, mid.y, half);
        if (how === 'a pillar of the field') r.f.state.field.solids = [{ id: 1, class: 'pillar', shape }];
        else r.f.ctx.modules.field.raise!(r.f.state, r.f.ctx, { shape, until: r.f.state.clock.tick + r.f.ctx.ticks(n('greatroc.gust_s')), owner: 'boss', ownerId: r.f.body.id, passUntilClear: true });
        expect(solidsOf(r.f.state)).toHaveLength(1);
        const what = `${how}, its edge at ${share} of the clear approach, ${beside} beside the line`;
        const cone = shownAt(r, his, what);
        expect(off(cone.dir, his) === 0, what).toBe(straight);
      }
    }
  });

  it('of two bearings as near, the other where the first is not clear', () => {
    const half = n('rider_body_radius_L');
    const r = roc();
    const ring = r.f.fight.ring!;
    r.f.body.pos.x = ring.x;
    r.f.body.pos.y = ring.y;
    rideTo(r.f, at(ring, 0, r.f.kit.call.radiusL));
    const his = bearing(r);
    const pillar = (dir: number, id: number) => {
      const mid = at(at(ring, dir, r.f.body.radius), dir, CLEAR / 2 + half);
      return { id, class: 'pillar' as const, shape: solidCircle(mid.x, mid.y, half) };
    };
    r.f.state.field.solids = [pillar(his, 1)];
    const first = shownAt(r, his, 'one pillar');
    expect(off(first.dir, his)).toBeGreaterThan(0);
    r.f.state.field.solids = [pillar(his, 1), pillar(first.dir, 2)];
    const second = shownAt(r, his, 'a second on the bearing it turned to');
    expect(off(second.dir, his)).toBeCloseTo(-off(first.dir, his), 9);
  });

  it('it turns as far as half a turn: with only the bearing behind it clear, the cone is shown there', () => {
    const r = roc();
    const ring = r.f.fight.ring!;
    r.f.body.pos.x = ring.x;
    r.f.body.pos.y = ring.y;
    rideTo(r.f, at(ring, 0, r.f.kit.call.radiusL * (1 + NEAR)));
    const his = bearing(r);
    hem(r);
    // The pillars behind it are taken away: the ones whose middle is nearer the point behind it than their own width.
    const behind = at(r.f.body.pos, his + Math.PI, r.f.body.radius + CLEAR / 2);
    r.f.state.field.solids = (r.f.state.field.solids ?? []).filter((s) => s.shape.kind !== 'circle' || far(s.shape, behind) > s.shape.r * 2);
    const want = nearestClear(r, his)!;
    expect(Math.abs(off(want, his))).toBeGreaterThan(Math.PI / 2);
    const cone = shownAt(r, his, 'the bearing behind it');
    expect(Math.abs(off(cone.dir, his))).toBeGreaterThan(Math.PI / 2);
  });

  it('no cone only where no bearing is clear, and then the takeoff stays whole: no mark, the two wingbeats of greatroc.gust_s, no Stall (HIS RULING, BUILD-31 item 4 (c), (d))', () => {
    for (const how of ['the ring wall on every side', 'pillars on every side'] as const) {
      const r = roc();
      const ring = r.f.fight.ring!;
      r.f.body.pos.x = ring.x;
      r.f.body.pos.y = ring.y;
      if (how === 'pillars on every side') hem(r);
      else ring.r = r.f.body.radius + CLEAR * (1 - NEAR);
      rideTo(r.f, at(r.f.body.pos, 0, r.f.kit.call.radiusL * (1 + NEAR)));
      expect(nearestClear(r, bearing(r)), how).toBeNull();
      const beat = r.beat(r.afterCry())!;
      // The red control is what was built before: nothing, and the wingbeats were not played.
      expect(beat, how).not.toBeNull();
      expect(beat.name).toBe(BUCK_THE_DOWNDRAFT);
      expect(beat.marks).toHaveLength(0);
      expect(beat.recoveryS).toBe(n('greatroc.gust_s'));
      expect(beat.tellS).toBeFalsy();
      expect(beat.strikeS).toBeFalsy();
      expect(beat.openS).toBeFalsy();
      expect(beat.instead).toBe(true);
      expect(beat.helpers).toBeNull();
      expect(downdraftOwn(r.f.fight).shown).toBe(false);
      // No downdraft to come up: a rider from outside the ring at its chest stalls nothing.
      expect(r.tick(now(r))).toBeNull();
      rideTo(r.f, at(r.f.body.pos, 0, r.f.body.radius));
      expect(r.tick(now(r))).toBeNull();
      expect(downdraftOwn(r.f.fight).bucked).toBe(false);
    }
  });

  it('counts a rider outside on the first visible tick even after a takeoff with no cone', () => {
    const r = roc();
    const ring = r.f.fight.ring!;
    r.f.body.pos.x = ring.x;
    r.f.body.pos.y = ring.y;
    rideTo(r.f, at(ring, 0, r.f.kit.call.radiusL * (1 + NEAR)));
    hem(r);
    expect(r.beat(r.afterCry())!.marks).toHaveLength(0);
    expect(downdraftOwn(r.f.fight).outside).toBe(false);
    r.f.state.field.solids = [];
    expect(r.beat(r.afterCry())!.marks).toHaveLength(1);
    expect(downdraftOwn(r.f.fight)).toMatchObject({ shown: true, outside: true, bucked: false });
    // The next rider step crosses the old ring before the first beatTick.
    rideTo(r.f, at(ring, 0, r.f.kit.call.radiusL * (1 - NEAR)));
    expect(r.tick(now(r))).toBeNull();
    ridesUp(r, 0);
    expect(r.tick(now(r))).not.toBeNull();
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

  // l.124, the Cry's Recovery poses: "3 (wingbeat takeoff, `greatroc.gust_s` = 1.2 s) ... lifts smoothly back
  // into flight (replaced by Stall opening if rider charges straight up the downdraft)"; l.128 "the instant
  // the 3 L Shockwave ring finishes, the grounded Roc crouches and beats its vast wings twice in place".
  it('the takeoff IS the Cry\'s recovery: laid on the tick the Cry\'s strike ends, in the place of the kit\'s recovery (never played beside it), the Roc on the ground through it and in flight from its end; bucked, on the ground through the Stall too', () => {
    for (const bucks of [false, true]) {
      const r = roc();
      const log = phaseLog(r.f, () => inBeat(r));
      const last = log[log.length - 1]!;
      expect(last).toMatchObject({ phase: 'strike', attack: 'call' });
      expect(last.ticks).toBe(Math.max(1, r.f.ctx.ticks(r.f.kit.call.strikeS)));
      expect(log.filter((l) => l.phase === 'recovery' && l.attack === 'call')).toEqual([]);
      if (bucks) {
        rideTo(r.f, at(r.f.body.pos, downdraftOwn(r.f.fight).dir, r.f.kit.call.radiusL * (1 + NEAR)));
        tick(r.f);
        ridesUp(r, 0);
      }
      let ticks = 0;
      const after = phaseLog(r.f, () => {
        if (!inBeat(r) && !r.f.fight.open) return true;
        ticks += 1;
        expect(bag(r).air, `bucked ${bucks}, tick ${r.f.state.clock.tick}`).toBe('ground');
        return false;
      });
      expect(ticks).toBeGreaterThan(0);
      expect(downdraftOwn(r.f.fight).bucked).toBe(bucks);
      expect(after.filter((l) => l.phase === 'recovery' && l.attack === 'call')).toEqual([]);
      // "lifts smoothly back into flight": the land's rest follows, in the air.
      expect(bag(r)).toMatchObject({ phase: 'rest', air: 'air' });
      // Nor is the kit's recovery played later in the loop.
      const rest = phaseLog(r.f, () => bag(r).attack === 'swoop');
      expect(rest.filter((l) => l.phase === 'recovery' && l.attack === 'call')).toEqual([]);
      expect(rest.filter((l) => l.phase === 'beat')).toEqual([]);
    }
  });

  // THE MANAGER, BUILD-37 9 (b) (Dec 3, 2026, 10:45 PM MT): "THE GREAT ROC does not hang beyond a map's wall
  // (BALANCE-feel.md l.332 names the Skylord among the flyers blocked by outer map walls; the LA4 card l.129
  // needs the rider within 1.8 L of his chest)." The takeoff's part of it: it sets him nowhere.
  it('"beats its vast wings twice in place" (l.128): the takeoff moves it nowhere: its beat names no place to go, and through the role its middle stands tick for tick where the cry left it, a wall of the map beside it or none, bucked or whole', () => {
    for (const walled of [false, true]) {
      for (const bucks of [false, true]) {
        const r = atDowndraft();
        const stood = { ...r.f.body.pos };
        // A wall of the map a hair beyond its body, on the side the cone blows to.
        const u = at({ x: 0, y: 0 }, downdraftOwn(r.f.fight).dir, 1);
        if (walled) {
          r.f.state.field.bounds = {
            x0: u.x < 0 ? stood.x - r.f.body.radius * (1 + NEAR) : null, x1: u.x < 0 ? null : stood.x + r.f.body.radius * (1 + NEAR), y0: null, y1: null,
          };
        }
        if (bucks) {
          rideTo(r.f, at(r.f.body.pos, downdraftOwn(r.f.fight).dir, r.f.kit.call.radiusL * (1 + NEAR)));
          tick(r.f);
          ridesUp(r, 0);
        }
        let ticks = 0;
        until(r.f, () => {
          if (!inBeat(r) && !r.f.fight.open) return true;
          ticks += 1;
          expect(r.f.body.pos, `walled ${walled}, bucked ${bucks}`).toEqual(stood);
          return false;
        }, 'the takeoff ends, and the Stall with it');
        expect(ticks).toBeGreaterThan(0);
        expect(downdraftOwn(r.f.fight).bucked).toBe(bucks);
      }
    }
    // The beat itself: no place under the ground to come up at, no word that takes the body anywhere.
    const set = blowing();
    const beat = set.beat(set.afterCry())!;
    expect(beat.under ?? null).toBeNull();
    expect(beat.guardsTo ?? null).toBeNull();
  });

  /** The Roc run to its cry's strike: the joint of the downdraft is next. */
  function atCryEnd(): Roc {
    const r = roc();
    untilPhase(r.f, 'strike', 'call');
    return r;
  }

  it('no bearing clear at the cry\'s end: no cone, and the takeoff plays whole: greatroc.gust_s (and the first loop\'s longer tell), no mark, not open, no Stall for a rider at its chest, and the loop goes on (HIS RULING, BUILD-31 item 4 (d))', () => {
    const r = atCryEnd();
    hem(r);
    rideTo(r.f, at(r.f.body.pos, 0, r.f.kit.call.radiusL * (1 + NEAR)));
    // The red control is what was built before: the rest follows the cry and the wingbeats are never played.
    until(r.f, () => inBeat(r) || bag(r).phase === 'rest', 'the cry\'s strike ends');
    expect(inBeat(r)).toBe(true);
    expect(downdraftOwn(r.f.fight).shown).toBe(false);
    expect(bag(r).inter!.neutral).toHaveLength(0);
    let hazards = 0;
    let open = 0;
    const from = r.f.state.clock.tick;
    // He was outside S3's ring on the takeoff's first tick, and now rides to its chest.
    tick(r.f);
    rideTo(r.f, at(r.f.body.pos, 0, r.f.body.radius));
    until(r.f, () => {
      hazards += standing(r.f).filter((h) => h.attack === BUCK_THE_DOWNDRAFT).length;
      open += r.f.fight.open ? 1 : 0;
      return !inBeat(r);
    }, 'the takeoff ends');
    expect(r.f.state.clock.tick - from).toBe(r.f.ctx.ticks(tellSeconds(r.f.data, bag(r), 0)) + r.f.ctx.ticks(n('greatroc.gust_s')));
    expect(hazards).toBe(0);
    expect(open).toBe(0);
    expect(downdraftOwn(r.f.fight).bucked).toBe(false);
    r.f.state.field.solids = [];
    until(r.f, () => bag(r).attack === 'swoop', 'the second dive');
  });

  it('a pillar on the rider\'s bearing at the cry\'s end: the cone is shown turned off it, and the rider who comes up the turned cone stalls it (HIS RULING, BUILD-31 item 4 (c))', () => {
    const half = n('rider_body_radius_L');
    const r = atCryEnd();
    rideTo(r.f, at(r.f.body.pos, 0, r.f.kit.call.radiusL * (1 + NEAR)));
    const his = bearing(r);
    const mid = at(at(r.f.body.pos, his, r.f.body.radius), his, CLEAR / 2 + half);
    r.f.state.field.solids = [{ id: 1, class: 'pillar', shape: solidCircle(mid.x, mid.y, half) }];
    const want = nearestClear(r, his)!;
    expect(Math.abs(off(want, his))).toBeGreaterThan(0);
    // The red control is what was built before: no downdraft, the rest follows the cry.
    until(r.f, () => inBeat(r) || bag(r).phase === 'rest', 'the cry\'s strike ends');
    expect(inBeat(r)).toBe(true);
    const own = downdraftOwn(r.f.fight);
    expect(own.shown).toBe(true);
    expect(off(own.dir, want)).toBeCloseTo(0, 9);
    expect(own.turn).toBeCloseTo(off(want, his), 9);
    const shown = bag(r).inter!.neutral;
    expect(shown).toHaveLength(1);
    expect((shown[0] as Sector).dir).toBe(own.dir);
    expect(bag(r).aim).toBe(own.dir);
    // He stands outside the ring at his own bearing, not in the cone: he rides round into it and up it.
    tick(r.f);
    expect(own.outside).toBe(true);
    expect(r.f.fight.open).toBe(false);
    ridesUp(r, 0);
    until(r.f, () => r.f.fight.open || !inBeat(r), 'it opens');
    expect(own.bucked).toBe(true);
    const from = r.f.state.clock.tick;
    until(r.f, () => !r.f.fight.open, 'the opening ends');
    expect(r.f.state.clock.tick - from).toBe(r.f.ctx.ticks(n('greatroc.stall_open_s')));
  });
});

describe('Buck the Downdraft, its moment said (src/sim/boss/beats.ts, rule 3 of the seam)', () => {
  const bag = (r: Roc) => skylordOwn(r.f.fight);
  const inBeat = (r: Roc) => bag(r).phase === 'beat' && bag(r).attack === BUCK_THE_DOWNDRAFT;
  /** The moment the data keys to the Roc whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (r: Roc, words: RegExp) => momentOf(r.f as unknown as BossFixture, words);
  const saidAt = (r: Roc, moment: string) => moments(r.f as unknown as BossFixture, moment).map((m) => m.tick);
  const STALL = /the takeoff breaks/;

  it('the wing stall: said on the tick the takeoff breaks and the Stall opening starts, once', () => {
    const r = roc();
    const stall = cue(r, STALL);
    until(r.f, () => inBeat(r), 'the downdraft');
    rideTo(r.f, at(r.f.body.pos, downdraftOwn(r.f.fight).dir, r.f.kit.call.radiusL * (1 + NEAR)));
    tick(r.f);
    expect(downdraftOwn(r.f.fight).outside).toBe(true);
    expect(saidAt(r, stall)).toEqual([]);
    ridesUp(r, 0);
    until(r.f, () => r.f.fight.open, 'it opens');
    const broke = r.f.state.clock.tick;
    expect(saidAt(r, stall)).toEqual([broke]);
    until(r.f, () => bag(r).attack === 'swoop', 'the second dive');
    expect(saidAt(r, stall)).toEqual([broke]);
  });

  type Said = Extract<SimEvent, { type: 'attackBeat' }>;
  /** The beats said under the downdraft's name. */
  const takeoffs = (r: Roc) => r.f.ctx.events.filter((e): e is Said => e.type === 'attackBeat' && e.attack === BUCK_THE_DOWNDRAFT);

  it('the takeoff\'s beat is said by the signature, the cone being no hazard (rule 2): once a downdraft, on its first tick, as a tell that hurts nothing, at the Roc, with the tick the wingbeats begin; and again at the next loop\'s', () => {
    const r = roc();
    until(r.f, () => {
      if (inBeat(r)) return true;
      expect(takeoffs(r)).toEqual([]);
      return false;
    }, 'the downdraft');
    const told = r.f.state.clock.tick;
    // The role adds the first loop's longer tell to a beat with no tell: the wingbeats begin after it.
    const begins = told + r.f.ctx.ticks(tellSeconds(r.f.data, bag(r), 0));
    expect(takeoffs(r)).toHaveLength(1);
    expect(takeoffs(r)[0]).toMatchObject({ tick: told, id: r.f.body.id, body: r.f.body.body, hazard: -1, class: 'none', beat: 'tell', pos: { ...r.f.body.pos }, liveAt: begins });
    const loop = bag(r).loop;
    until(r.f, () => !inBeat(r), 'the downdraft ends');
    expect(standing(r.f).filter((h) => h.attack === BUCK_THE_DOWNDRAFT)).toHaveLength(0);
    expect(takeoffs(r)).toHaveLength(1);
    until(r.f, () => bag(r).loop > loop && inBeat(r), 'the next loop\'s downdraft');
    const again = r.f.state.clock.tick;
    expect(takeoffs(r).map((e) => e.tick)).toEqual([told, again]);
    expect(takeoffs(r)[1]!.liveAt).toBe(again + r.f.ctx.ticks(tellSeconds(r.f.data, bag(r), 0)));
  });

  // The frame's part (index.ts, stoodFor; role.ts, cardOf; J's rev of Dec 3, 2026, O834): a beat in the
  // place of a part of a kit card says the card. Through the whole frame, with the land's own signature.
  it('through the frame the Cry\'s recovery is said once, under the kit\'s name, IN the takeoff (not before it), which is where the data keys the takeoff\'s boom', () => {
    const where = fightOf('Skylord', false, LAND);
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    const call = skylordKit(f.ctx.data, where.land).call.name;
    const said: (Said & { at: number })[] = [];
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && skylordOwn(f.state.boss!).loop < 1; i++) {
      const from = f.ctx.events.length;
      frameTick(f);
      for (const e of f.ctx.events.slice(from)) if (e.type === 'attackBeat' && (e.attack === call || e.attack === BUCK_THE_DOWNDRAFT)) said.push({ ...e, at: f.state.clock.tick });
    }
    expect(skylordOwn(f.state.boss!).loop, 'the first loop was played').toBe(1);
    const cry = said.filter((e) => e.attack === call);
    const lift = said.filter((e) => e.attack === BUCK_THE_DOWNDRAFT);
    expect(cry.map((e) => e.beat)).toEqual(['tell', 'strike', 'recovery']);
    expect(lift.map((e) => e.beat)).toEqual(['tell']);
    const rec = cry[cry.length - 1]!;
    const body = bossBody(f);
    expect(rec).toMatchObject({ id: body.id, body: body.body, hazard: -1 });
    expect(rec.at).toBeGreaterThanOrEqual(lift[0]!.at);
    expect(rec.at).toBeLessThanOrEqual(lift[0]!.at + f.ctx.ticks(f.data.number('boss_first_loop_extra_tell_s') + f.data.number('greatroc.gust_s')));
    const asked = Object.values(soundTriggers.cues).flat().filter((l) => l.trigger === 'attackBeat').map((l) => l.key);
    expect(asked).toContain([body.body, call, 'recovery'].join(SOUND_KEY_JOIN));
  });

  it('a takeoff with no cone is said the same (HIS RULING, BUILD-31 item 4 (d): the takeoff stays whole); a joint that is not the cry\'s end says nothing', () => {
    const r = roc();
    const ring = r.f.fight.ring!;
    r.f.body.pos.x = ring.x;
    r.f.body.pos.y = ring.y;
    hem(r);
    rideTo(r.f, at(r.f.body.pos, 0, r.f.kit.call.radiusL * (1 + NEAR)));
    expect(r.beat({ ...r.afterCry(), next: 'tell' })).toBeNull();
    expect(takeoffs(r)).toEqual([]);
    const beat = r.beat(r.afterCry())!;
    expect(beat.marks).toHaveLength(0);
    const t = r.f.state.clock.tick;
    expect(takeoffs(r)).toHaveLength(1);
    expect(takeoffs(r)[0]).toMatchObject({ tick: t, hazard: -1, class: 'none', beat: 'tell', pos: { ...r.f.body.pos }, liveAt: t + r.f.ctx.ticks(tellSeconds(r.f.data, bag(r), 0)) });
  });

  it('a takeoff that stays whole says nothing: the rider away from the chest through the wingbeats', () => {
    const r = roc();
    const stall = cue(r, STALL);
    until(r.f, () => inBeat(r), 'the downdraft');
    rideTo(r.f, at(chest(r), downdraftOwn(r.f.fight).dir + Math.PI, r.f.kit.call.radiusL));
    until(r.f, () => !inBeat(r), 'the downdraft ends');
    expect(downdraftOwn(r.f.fight).bucked).toBe(false);
    expect(saidAt(r, stall)).toEqual([]);
  });
});
