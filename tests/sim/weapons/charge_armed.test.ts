// The Unbroken Charge while it is ARMED, for the scene (the lead's mails of Dec 5, 2026, 5:46 AM, 6:08 AM and
// 6:50 AM MT; O1493): "a shape couched, phase armed, the lane, from the first couched tick to the tick the
// couch ends; no new word of the contract".
// The plan: game-plan/BALANCE-weapons.md l.1097 to l.1102 (the fusion keeps the Lance's couched thrust: couched
// after f_unbroken_couch_s riding straight), l.193 (the couch clock); the contract's word is already there
// (src/sim/contract/types.ts, WeaponShape.phase, "'armed' while it waits").
// WHAT "COUCHED" IS HERE: the clock the beat `couched` tells (the next thrust will be a couched one), which a
// couched thrust starts again; not the shield's ride clock (unbroken_charge.ts, rideClock), which a thrust
// does not start again.
// One clause, one test. No number of the game is typed here: every one is read from the data or from what
// the weapons said (the beats, the hits).
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Fixture, SimEvent, WeaponShape } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { fusionRow, rideStraight, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: none
// stands on vitest's own). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'unbroken_charge';
type Beat = Extract<SimEvent, { type: 'weaponFired' }>['beat'];

/** One tick of step 7 as the weapons left it. */
interface Tick {
  tick: number;
  /** The knight's place and facing when the weapons fired. */
  at: { x: number; y: number };
  facing: number;
  beats: Beat[];
  shapes: WeaponShape[];
  /** The hits that landed on this tick. */
  hits: number[];
}

/** Step 7 alone for `ticks` ticks, each tick kept. `each` runs before every tick's fire. */
function watch(fx: WeaponFixture, ticks: number, each?: (fx: Fixture) => void): Tick[] {
  const out: Tick[] = [];
  for (let i = 0; i < ticks; i++) {
    each?.(fx);
    fx.ctx.takeEvents();
    const before = fx.hits.length;
    weapons.fire(fx.state, fx.ctx);
    out.push({
      tick: fx.state.clock.tick,
      at: { ...fx.state.rider.pos },
      facing: fx.state.rider.facing,
      beats: fx.ctx.takeEvents().flatMap((e) => (e.type === 'weaponFired' ? [e.beat] : [])),
      shapes: fx.state.shapes.map((s) => ({ ...s, shape: { ...s.shape } })),
      hits: fx.hits.slice(before).map((h) => h.amount),
    });
    fx.state.clock.tick += 1;
  }
  return out;
}

const armedOf = (t: Tick) => t.shapes.filter((s) => s.phase === 'armed');
const said = (t: Tick, beat: Beat) => t.beats.includes(beat);

/** The Charge carried alone, a still body in the couched lane, and the knight riding straight. */
function riding(): { fx: WeaponFixture; seen: Tick[] } {
  const r = fusionRow(ID);
  const fx = weaponFixture(ID, r.rank, r.form);
  // A body on the facing, half the couched reach ahead: it rides with the knight (helper.ts, rideStraight).
  still(fx, (settingNumber('f_unbroken_couch_length_L') / 2) * fx.state.rider.facing, 0);
  // Long enough for the couch to fill, a couched thrust to start and the couch to fill again, twice over.
  const span = fx.ctx.ticks(settingNumber('f_unbroken_couch_s')) + fx.ctx.ticks(settingNumber('f_unbroken_cooldown_s'));
  return { fx, seen: watch(fx, span + span + span, rideStraight) };
}

describe('the Unbroken Charge while it is armed: a shape of its own for the scene', () => {
  it('the ride of these tests is couched, thrusts couched and is couched again (the bed is not empty)', () => {
    const { seen } = riding();
    const couched = seen.filter((t) => said(t, 'couched')).map((t) => t.tick);
    const thrusts = seen.filter((t) => said(t, 'couchedThrust')).map((t) => t.tick);
    expect(couched.length).toBeGreaterThan(1);
    expect(thrusts.length).toBeGreaterThan(0);
    // A thrust between the first two couches: the couch ended by a thrust and came again.
    expect(thrusts.some((tick) => tick > couched[0]! && tick < couched[1]!)).toBe(true);
  });

  it('from the tick the beat `couched` is said one armed shape of the Charge stands, and none before the first', () => {
    const { seen } = riding();
    const first = seen.findIndex((t) => said(t, 'couched'));
    expect(first).toBeGreaterThan(0);
    for (const t of seen.slice(0, first)) expect(armedOf(t), `tick ${t.tick}`).toEqual([]);
    for (const t of seen.filter((x) => said(x, 'couched'))) {
      expect(armedOf(t).length, `tick ${t.tick}`).toBe(1);
      expect(armedOf(t)[0]!.weapon).toBe(ID);
    }
  });

  it('it is the lane the couched thrust will be: a capsule from the knight along his facing, the couched reach long, half the Lance\'s lane wide, laid anew at the knight on every tick', () => {
    const { seen } = riding();
    const armed = seen.filter((t) => armedOf(t).length > 0);
    expect(armed.length).toBeGreaterThan(1);
    // The knight rode on between the first and the last of them: the lane is not left behind.
    expect(armed.at(-1)!.at.x).not.toBe(armed[0]!.at.x);
    for (const t of armed) {
      const s = armedOf(t)[0]!.shape;
      expect(s.kind).toBe('capsule');
      if (s.kind !== 'capsule') continue;
      expect([s.x0, s.y0, s.y1]).toEqual([t.at.x, t.at.y, t.at.y]);
      expect((s.x1 - t.at.x) * t.facing).toBeCloseTo(settingNumber('f_unbroken_couch_length_L'));
      expect(s.r).toBeCloseTo(settingNumber('w_lance_lane_width_L') / 2);
    }
  });

  it('its `from` is the tick the couch filled (the tick of the beat), its `until` the tick it is said on, its slot and form the weapon\'s', () => {
    const { fx, seen } = riding();
    let since = -1;
    let met = 0;
    for (const t of seen) {
      if (said(t, 'couched')) since = t.tick;
      const s = armedOf(t)[0];
      if (!s) continue;
      met += 1;
      expect({ from: s.from, until: s.until }, `tick ${t.tick}`).toEqual({ from: since, until: t.tick });
      expect({ slot: s.slot, form: s.form }).toEqual({ slot: fx.state.build.weapons.indexOf(fx.slot), form: fx.slot.form });
      expect(s.flight).toBeUndefined();
    }
    expect(met).toBeGreaterThan(0);
  });

  it('one couch, one id: the shape keeps its id from tick to tick while the couch stands, and the next couch has another', () => {
    const { seen } = riding();
    const idsOf = new Map<number, Set<number>>();
    let since = -1;
    for (const t of seen) {
      if (said(t, 'couched')) since = t.tick;
      const s = armedOf(t)[0];
      if (!s) continue;
      idsOf.set(since, (idsOf.get(since) ?? new Set()).add(s.id));
    }
    expect(idsOf.size).toBeGreaterThan(1);
    for (const ids of idsOf.values()) expect(ids.size).toBe(1);
    expect(new Set([...idsOf.values()].map((ids) => [...ids][0])).size).toBe(idsOf.size);
  });

  it('the couch ends with the couched thrust: on the tick the thrust starts the armed shape is gone and the thrust\'s tell stands, and no armed shape stands until the next `couched`', () => {
    const { seen } = riding();
    let couched = false;
    let thrusts = 0;
    for (const t of seen) {
      if (said(t, 'couchedThrust')) {
        couched = false;
        thrusts += 1;
        // The tell of this thrust, on its first tick: the lane from the knight, of the same weapon.
        expect(t.shapes.filter((s) => s.phase === 'tell' && s.shape.kind === 'capsule' && s.from === t.tick).length, `tick ${t.tick}`).toBe(1);
      }
      if (said(t, 'couched')) couched = true;
      expect(armedOf(t).length, `tick ${t.tick}`).toBe(couched ? 1 : 0);
    }
    expect(thrusts).toBeGreaterThan(0);
  });

  it('the couch ends when the knight stops: the armed shape is not said on the first tick he stands', () => {
    const r = fusionRow(ID);
    const fx = weaponFixture(ID, r.rank, r.form);
    // No body in reach: nothing but the couch is asked.
    const rode = watch(fx, fx.ctx.ticks(settingNumber('f_unbroken_couch_s')) + 1, rideStraight);
    expect(armedOf(rode.at(-1)!).length).toBe(1);
    // He stands: his place is his place of the tick before (the rider's own module would write it so).
    const stand = (f: Fixture) => { f.state.rider.prev = { ...f.state.rider.pos }; };
    const stood = watch(fx, fx.ctx.ticks(settingNumber('f_unbroken_couch_s')), stand);
    for (const t of stood) expect(armedOf(t), `tick ${t.tick}`).toEqual([]);
  });

  it('a knight who stands is never couched: no armed shape in a whole cooldown and couch of jabs', () => {
    const r = fusionRow(ID);
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, (settingNumber('f_unbroken_couch_length_L') / 2) * fx.state.rider.facing, 0);
    const seen = watch(fx, fx.ctx.ticks(settingNumber('f_unbroken_couch_s')) + fx.ctx.ticks(settingNumber('f_unbroken_cooldown_s')));
    expect(seen.some((t) => said(t, 'fire'))).toBe(true);
    for (const t of seen) expect(armedOf(t), `tick ${t.tick}`).toEqual([]);
  });

  it('the armed lane hits nothing: a body that stands in it takes a hit only on a tick a live lane or a live wave stands', () => {
    const { seen } = riding();
    const struck = seen.filter((t) => t.hits.length > 0);
    expect(struck.length).toBeGreaterThan(0);
    for (const t of struck) expect(t.shapes.some((s) => s.phase === 'live'), `tick ${t.tick}`).toBe(true);
    // And the body stood in the armed lane on ticks on which nothing was hit.
    expect(seen.some((t) => armedOf(t).length > 0 && t.hits.length === 0)).toBe(true);
  });
});
