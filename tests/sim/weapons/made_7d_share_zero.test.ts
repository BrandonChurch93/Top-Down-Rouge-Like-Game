// BUILD-53 point 7, row (d) (work/manager/BUILD-53.md l.42), on THE REAL LOOP: "A SHARE OF 0": a real
// weapon's push on a body whose share is 0 (a planted tell or strike: BALANCE-build.md l.112, "A pose
// written as planted has zero movement"): no move, and every place a finite number. The weapons' builder
// holds it on the module's bed (push_share.test.ts, share_zero.test.ts, iron_snares.test.ts); here the
// body, its card and its share are the enemies' own (enemies.pushShare, asked by the frame's push) and the
// push is the carried weapon's own word in the loop's step 7.
// THE MADE CASE: a body of land 1 put before the standing rider; the knight takes the weapon up on a tick
// the test finds by trying each in turn, the first on which a hit of the weapon lands on the body while
// its share is 0. A weapon of this file asks its push of every body it hits, on the tick of the hit and
// in the same lines (fireball.ts, pyre_nova.ts, iron_bulwark.ts: `hit` then `push`), so a hit told of the
// body on a tick is a push asked of it on that tick.
// The control, in the same rides: a hit of the same weapon on the same body while its share is above 0
// leaves a push that waits (status.push, of that tick, finite, no longer than control_push_cap_L).
// The bed is ./made_loop.ts. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { hypot } from '../../../src/core/math';
import { checkRows } from './helper';
import { LOOP_MS, carry, made, ofLand, put, step, whole } from './made_loop';

const LAND = 1;
/** The weapons that ask a push of every body they hit, each at the first row of its check. */
const WEAPONS = ['fireball', 'pyre_nova', 'iron_bulwark'] as const;
/** Bodies of land 1 whose tell and strike are planted and who outlive one hit of each weapon above (the first `it` holds both). */
const ROLES = ['Heavy Shieldbearer', 'Telegraphed Charger'] as const;
const NONE = 0;
const TWICE = 2;

interface Frame { tick: number; x: number; y: number; state: string; share: number; hit: boolean; push: { x: number; y: number; tick: number } | null; gone: boolean }

/** One ride of `ticks` ticks: the body put half the nearest aim's reach before the standing rider; the weapon taken up at tick `at` (null: never). */
function ride(role: string, weapon: string | null, at: number, ticks: number | null): { e: Enemy; frames: Frame[] } {
  const met = ofLand(LAND, role);
  const m = made(met.level, null);
  const { state, ctx } = m.sim;
  const rider = state.rider.pos;
  const e = put(m, met.body, { x: rider.x + settingNumber('aim_reach_nearest_L') / TWICE, y: rider.y });
  const frames: Frame[] = [];
  // With no count of ticks (the twin): until the body walks again after its first recovery, and no longer than the level.
  const most = ticks ?? ctx.ticks(m.sim.data.level(met.level).lengthS);
  const done = () => ticks === null && frames.at(-1)?.state === 'move' && frames.some((f) => f.state === 'recover');
  for (let i = 0; i < most && !e.gone && !done(); i += 1) {
    if (weapon !== null && state.clock.tick === at) {
      const r = checkRows(weapon)[0]!;
      carry(m, { id: weapon, rank: r.rank, form: r.form });
    }
    const events = step(m);
    const tick = state.clock.tick;
    const push = sharedStatus(e).push;
    frames.push({
      tick, x: e.pos.x, y: e.pos.y, state: e.act?.state ?? 'move',
      // The share the enemies answer of this body as it stands after its move of this tick: what the weapon's push was told.
      share: m.modules.enemies.pushShare!(state, ctx, e, rider),
      hit: events.some((ev) => ev.type === 'enemyHit' && ev.id === e.id && ev.weapon === weapon),
      push: push === undefined ? null : { x: push.x, y: push.y, tick: push.tick },
      gone: e.gone,
    });
    expect(whole(e)).toBe(true);
    expect(() => hashState(state)).not.toThrow();
  }
  return { e, frames };
}

type Found = { at: number; e: Enemy; frames: Frame[] } | null;

/** The first tick of taking the weapon up, from the run's first, on which the ride holds a frame `want` asks for; null when none does. */
function search(role: string, weapon: string, last: number, ticks: number, want: (f: Frame) => boolean): Found {
  for (let at = NONE; at <= last; at += 1) {
    const x = ride(role, weapon, at, ticks);
    if (x.frames.some(want)) return { at, ...x };
  }
  return null;
}

const zeroHit = (f: Frame) => f.hit && f.share === NONE;
/**
 * A hit above a share of 0 that left a push. Not every such hit does: a body that stands on the very place the
 * push comes from is pushed no way (frame.ts, push: a line of no length), as a body come to rest on the
 * standing rider is under a wave of his (MEASURED here: the Charger at the rider's place, the Pyre's ring).
 */
const pushedHit = (f: Frame) => f.hit && f.share > NONE && f.push !== null;

describe.each(ROLES)('BUILD-53 point 7 (d): a share of 0, a real weapon\'s push on the %s of land 1 in its planted tell or strike, on the real loop', (role) => {
  // The twin, no weapon carried: through the body's first tell, strike and recovery.
  const twin = ride(role, null, NONE, null).frames;
  const planted = twin.filter((f) => f.share === NONE);
  const last = planted.at(-1)?.tick ?? NONE;
  // A ride with the weapon: as long as the twin's, and its planted stretch again (a push before the tell sets the card back).
  const ticks = twin.length + planted.length;

  it('the twin: the enemies answer a share of 0 in its tell and in its strike, and above 0 as it walks and recovers', () => {
    expect(planted.length).toBeGreaterThan(0);
    expect([...new Set(planted.map((f) => f.state))].sort()).toEqual(['strike', 'tell']);
    for (const f of twin) if (f.state === 'move' || f.state === 'recover') expect([f.tick, f.share > NONE]).toEqual([f.tick, true]);
    expect(twin.every((f) => f.push === null && !f.hit)).toBe(true);
  }, LOOP_MS);

  it.each(WEAPONS)('%s: its hit lands while the share is 0 and no push is laid, none waits, and the planted body stands where it stood', (weapon) => {
    const x = search(role, weapon, last, ticks, zeroHit);
    expect(x).not.toBeNull();
    const { frames, e } = x!;
    expect(e.gone).toBe(false);
    const hits = frames.filter(zeroHit);
    let same = NONE;
    for (const f of hits) {
      const i = frames.indexOf(f);
      // The pose the row names.
      expect(['tell', 'strike']).toContain(f.state);
      // No push was left on the body by this tick's weapons, so none is there for its next move to take.
      expect([f.tick, f.push]).toEqual([f.tick, null]);
      const before = frames[i - 1];
      const after = frames[i + 1];
      if (after === undefined) continue;
      expect([after.tick, after.push]).toEqual([after.tick, null]);
      // A body that stood in its pose on the tick of the hit stands there on the next: a strike that travels goes its own way.
      if (before !== undefined && before.x === f.x && before.y === f.y && after.share === NONE) expect([after.tick, after.x, after.y]).toEqual([after.tick, f.x, f.y]);
      // And where no push was laid on it earlier in the ride, it is where the twin is, tick for tick, through the tick after the hit:
      // the travelling strike too goes its own way and no other.
      if (frames.slice(NONE, i + TWICE).every((g) => g.push === null)) {
        expect(frames.slice(NONE, i + TWICE).map((g) => [g.tick, g.x, g.y, g.state])).toEqual(twin.slice(NONE, i + TWICE).map((g) => [g.tick, g.x, g.y, g.state]));
        same += 1;
      }
    }
    // The search takes the weapon up as early as it may, so the first such hit comes with no push before it.
    expect(same).toBeGreaterThan(NONE);
  }, LOOP_MS);

  it.each(WEAPONS)('the control, %s: its hit on the same body while its share is above 0 leaves a push of that tick, finite and no longer than the cap, taken on the next move', (weapon) => {
    const x = search(role, weapon, last, ticks, pushedHit);
    expect(x).not.toBeNull();
    const { frames } = x!;
    const cap = settingNumber('control_push_cap_L');
    const f = frames.find(pushedHit)!;
    expect(f.push!.tick).toBe(f.tick);
    const asked = hypot(f.push!.x, f.push!.y);
    expect(Number.isFinite(asked)).toBe(true);
    expect(asked).toBeGreaterThan(NONE);
    expect(asked).toBeLessThanOrEqual(cap + Number.EPSILON);
    const after = frames[frames.indexOf(f) + 1]!;
    expect(after.push?.tick ?? after.tick).not.toBe(f.tick);
    expect([after.x, after.y]).not.toEqual([f.x, f.y]);
  }, LOOP_MS);
});
