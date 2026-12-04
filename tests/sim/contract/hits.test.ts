// Contract 2: what a hit tells a frontal guard (src/sim/contract/hits.ts; game-plan/ENEMIES-behaviours.md
// l.163; ENEMIES-elites.md l.35). No number of the game is typed: the arc is the Captain's GuardArc_deg of
// his card, the distances are settings. The turns of a place round the body are the test's own geometry.
import { describe, expect, it } from 'vitest';
import { PI, cos, sin } from '../../../src/core/math';
import { enemyAttackNumber, settingNumber } from '../../../src/data/index';
import { EVENT_TYPES, hitGuarded, hitOrigin, inGuardArc, makeFixture } from '../../../src/sim/contract/index';
import type { EnemyHit, HitKind, SimEvent, Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** Degrees in a half turn: a unit of angle, not a number of the game. */
const HALF_TURN_DEG = 180;
/** The Captain's frontal arc, whole, in degrees (ENEMIES-elites.md l.35), and its half in radians. */
const ARC_DEG = enemyAttackNumber('Heavy Cleave, Ironclad Captain', 'GuardArc_deg');
const HALF = (ARC_DEG * PI) / HALF_TURN_DEG / 2;
/** A distance of the game to stand a hit's place at: the elite's body radius. */
const REACH = settingNumber('enemy_elite_body_radius_L');
/** Parts of the half arc at which a place is tried: inside and outside, never on the edge itself. */
const INSIDE = [0, 1 / 2, -1 / 2, 9 / 10, -9 / 10];
const OUTSIDE = [11 / 10, -11 / 10, 2, -2];

/** The place at `turn` radians round a body from its facing's own angle. */
function round(body: Vec, facing: number, turn: number, far: number): Vec {
  return { x: body.x + far * cos(facing + turn), y: body.y + far * sin(facing + turn) };
}

function hitOf(f: ReturnType<typeof makeFixture>, more: Partial<EnemyHit>): EnemyHit {
  return { enemyId: 1, amount: REACH, weapon: f.state.meta.start.loadout.starter, crit: false, ...more };
}

describe('contract 2: the frontal arc (l.163: centred on the facing, measured to the origin)', () => {
  const body: Vec = { x: REACH, y: -REACH };
  for (const facing of [0, PI / 2, PI, -PI / 3]) {
    const fx = cos(facing);
    const fy = sin(facing);
    it('a place inside the half arc on either side is in front, a place past it is not (facing ' + facing + ')', () => {
      for (const part of INSIDE) expect(inGuardArc(body, fx, fy, HALF, round(body, facing, part * HALF, REACH))).toBe(true);
      for (const part of OUTSIDE) expect(inGuardArc(body, fx, fy, HALF, round(body, facing, part * HALF, REACH))).toBe(false);
      expect(inGuardArc(body, fx, fy, HALF, round(body, facing, PI, REACH))).toBe(false);
    });
  }

  it('how far the place is does not matter; the body\'s own centre counts as in front', () => {
    const fx = 1;
    const fy = 0;
    const far = settingNumber('despawn_far_margin_L');
    expect(inGuardArc(body, fx, fy, HALF, round(body, 0, HALF / 2, far))).toBe(true);
    expect(inGuardArc(body, fx, fy, HALF, round(body, 0, 2 * HALF, far))).toBe(false);
    expect(inGuardArc(body, fx, fy, HALF, { ...body })).toBe(true);
  });

  it('with half a quarter turn a place exactly abeam is in the arc only as the core\'s cosine says (hits.ts, inGuardArc)', () => {
    const origin: Vec = { x: 0, y: 0 };
    const abeam = 0 >= cos(PI / 2);
    expect(inGuardArc(origin, 1, 0, PI / 2, { x: 0, y: REACH })).toBe(abeam);
    expect(inGuardArc(origin, 1, 0, PI / 2, { x: 0, y: -REACH })).toBe(abeam);
    expect(inGuardArc(origin, 0, 1, PI / 2, { x: REACH, y: 0 })).toBe(abeam);
    // The comment's word, held: the core's cosine of a quarter turn is over zero, so the place reads behind.
    expect(cos(PI / 2) > 0).toBe(true);
    expect(abeam).toBe(false);
  });
});

describe('contract 2: where a hit comes from', () => {
  it('a hit that fills nothing comes from where the knight stands, as before contract 2', () => {
    const f = makeFixture({});
    expect(hitOrigin(f.state, hitOf(f, {}))).toBe(f.state.rider.pos);
  });

  it('a hit with a place comes from it, whatever its kind', () => {
    const f = makeFixture({});
    const from: Vec = { x: REACH, y: REACH };
    expect(hitOrigin(f.state, hitOf(f, { from }))).toBe(from);
    expect(hitOrigin(f.state, hitOf(f, { from, kind: 'direct' }))).toBe(from);
  });

  it('a strike that says its kind and has no place has none', () => {
    const f = makeFixture({});
    for (const kind of ['direct', 'area', 'status'] as HitKind[]) expect(hitOrigin(f.state, hitOf(f, { kind }))).toBeNull();
  });
});

describe('contract 2: which hits a guard takes (l.163)', () => {
  /** A body that faces the knight from REACH away along +x, and the places before and behind it. */
  function scene(): { f: ReturnType<typeof makeFixture>; body: Vec; fx: number; fy: number; front: Vec; back: Vec } {
    const f = makeFixture({});
    const rider = f.state.rider.pos;
    const body: Vec = { x: rider.x + REACH, y: rider.y };
    return { f, body, fx: -1, fy: 0, front: round(body, PI, HALF / 2, REACH), back: round(body, 0, HALF / 2, REACH) };
  }

  it('a hit that fills nothing is taken while the knight stands in the arc, and not when he stands behind', () => {
    const { f, body, fx, fy } = scene();
    expect(hitGuarded(f.state, hitOf(f, {}), body, fx, fy, HALF)).toBe(true);
    f.state.rider.pos = { x: body.x + REACH, y: body.y };
    expect(hitGuarded(f.state, hitOf(f, {}), body, fx, fy, HALF)).toBe(false);
  });

  it('a direct hit is taken from the front and passes from behind, wherever the knight stands', () => {
    const { f, body, fx, fy, front, back } = scene();
    expect(hitGuarded(f.state, hitOf(f, { kind: 'direct', from: front }), body, fx, fy, HALF)).toBe(true);
    // The Flail's ball come round onto his back while the knight stands before him.
    expect(hitGuarded(f.state, hitOf(f, { kind: 'direct', from: back }), body, fx, fy, HALF)).toBe(false);
    f.state.rider.pos = { ...back };
    expect(hitGuarded(f.state, hitOf(f, { kind: 'direct', from: front }), body, fx, fy, HALF)).toBe(true);
  });

  it('an area hit and a tick of a status pass from the front', () => {
    const { f, body, fx, fy, front } = scene();
    expect(hitGuarded(f.state, hitOf(f, { kind: 'area', from: front }), body, fx, fy, HALF)).toBe(false);
    expect(hitGuarded(f.state, hitOf(f, { kind: 'status', from: front }), body, fx, fy, HALF)).toBe(false);
  });

  it('a hit that pierces passes from the front; pierces false is as none', () => {
    const { f, body, fx, fy, front } = scene();
    expect(hitGuarded(f.state, hitOf(f, { kind: 'direct', from: front, pierces: true }), body, fx, fy, HALF)).toBe(false);
    expect(hitGuarded(f.state, hitOf(f, { pierces: true }), body, fx, fy, HALF)).toBe(false);
    expect(hitGuarded(f.state, hitOf(f, { kind: 'direct', from: front, pierces: false }), body, fx, fy, HALF)).toBe(true);
  });

  it('a strike with no place on the ground passes, though the knight stands in the arc', () => {
    const { f, body, fx, fy } = scene();
    expect(hitGuarded(f.state, hitOf(f, { kind: 'direct' }), body, fx, fy, HALF)).toBe(false);
  });

  it('the reading writes nothing: the hit and the state hash as they were', () => {
    const { f, body, fx, fy, front } = scene();
    const hit = hitOf(f, { kind: 'direct', from: front });
    const before = JSON.stringify([hit, f.state.rider.pos]);
    hitGuarded(f.state, hit, body, fx, fy, HALF);
    expect(JSON.stringify([hit, f.state.rider.pos])).toBe(before);
  });
});

describe('contract 2: the guarded mark on the event', () => {
  it('enemyHit carries `guarded` when the sender sets it and no key when it does not', () => {
    const f = makeFixture({});
    const pos = { ...f.state.rider.pos };
    const weapon = f.state.meta.start.loadout.starter;
    f.ctx.emit({ type: 'enemyHit', id: 1, weapon, amount: REACH, crit: false, pos, guarded: true });
    f.ctx.emit({ type: 'enemyHit', id: 1, weapon, amount: REACH, crit: false, pos });
    const events = f.ctx.takeEvents().filter((x): x is Extract<SimEvent, { type: 'enemyHit' }> => x.type === 'enemyHit');
    expect(EVENT_TYPES).toContain('enemyHit');
    expect(events.map((e) => e.guarded)).toEqual([true, undefined]);
    expect('guarded' in events[1]!).toBe(false);
  });
});
