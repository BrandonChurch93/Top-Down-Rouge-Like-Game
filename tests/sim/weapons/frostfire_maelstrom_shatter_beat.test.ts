// THE BEAT `shatter` OF src/sim/weapons/frostfire_maelstrom.ts l.78, HELD BY A TEST OF THE RULES.
// game-plan/SOUND.md l.349 (W075): "The fire ring hits a foe that is still Frozen: that hit deals 1.5 x damage."
// game-plan/BALANCE-weapons.md l.1115: "a foe still Frozen when it is hit shatters: that hit deals 1.5 x damage".
// WHY NOW (the effects painter's measure of Dec 10, 2026, 7:21 AM MT: with this weapon as the starter the rules
// sent 0 beats `shatter` in 3,000 steps of LA1.1 and in 9,000 of LA1.5): frostfire_maelstrom.test.ts holds the
// hit's amount at a shatter, and no test of the rules held the beat. READ: on those levels a body of `hp_light`
// is ended by the ice ring's hit (clause (5) here) and an elite has thawed when the fire ring comes (clause
// (3)); a body that outlives the ice ring Frozen is said (clauses (1), (2), (4)). No fault of the rules found.
//
// THE CLAUSES, one test each:
//   (1) the premise, of the data: the Freeze of an ordinary body outlasts the fire ring's delay;
//   (2) a still ordinary body over the pairs of two Freezes: one beat `shatter` on the tick of each fire hit
//       that deals the row's multiple, at the body's place, and none on another tick;
//   (3) an elite, a giant, a boss: a beat on the fire hit exactly where its Freeze still stands by the data;
//       and THE MADE CASE of each (row O3748): on a still body the resisted Freeze has ended when the fire
//       ring comes, as the data stands, so the half of the expect that asks the beat ran for no form. The
//       rings grow: a body the ice ring reaches late and the fire ring early is hit inside its Freeze. The body
//       is laid out by the last radius and, once, by the test's own hand, near the knight after the ice hit
//       (a foe that came in). The data is not moved; the same lines ask (`asked`), and say the Freeze stood;
//   (4) two bodies Frozen by one ice ring, on two radii: one beat each, on its own tick, at its own place;
//   (5) a body the ice ring's hit ends: no beat on the ride.
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks. No number of the game is typed: every one is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { forward, fusionRow, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'frostfire_maelstrom';
const BEAT = 'shatter';
const r = fusionRow(ID);
const HALF = 0.5;
const cooldownS = settingNumber('f_frostfire_cooldown_s');
const delayS = settingNumber('f_frostfire_fire_delay_s');
const growS = settingNumber('w_pyre_hit_s');
const radiusL = settingNumber('f_frostfire_radius_L');
const damage = settingNumber('f_frostfire_damage');
const mult = settingNumber('f_frostfire_shatter_mult');
const freezeS = settingNumber('status_freeze_s');
const immuneS = settingNumber('status_freeze_immunity_s');
const resisted = settingNumber('boss_freeze_resistance');
const bandL = settingNumber('w_pyre_ring_band_L');
/** The pairs of rings from one Freeze of a still ordinary body to its next (frostfire_maelstrom.test.ts, pairsAFreeze). */
const pairsAFreeze = Math.ceil((freezeS + immuneS) / cooldownS);
/** The Freezes a ride is watched for. The test's own count. */
const FREEZES = 2;

interface Said { tick: number; pos: Vec }
interface Ride { fx: WeaponFixture; said: Said[] }

/**
 * Rides `ticks` ticks: every beat `shatter` of the weapon, with the tick it was said on and its place.
 * `each`, where given, is the test's own hand before every tick's fire (helper.ts, run).
 */
function ride(fx: WeaponFixture, ticks: number, each?: () => void): Ride {
  const said: Said[] = [];
  fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const tick = fx.state.clock.tick;
    run(fx, 1, each);
    for (const e of fx.ctx.takeEvents()) {
      if (e.type === 'weaponFired' && e.weapon === ID && e.beat === BEAT) said.push({ tick, pos: { x: e.pos.x, y: e.pos.y } });
    }
  }
  return { fx, said };
}

const fixture = (): WeaponFixture => weaponFixture(ID, r.rank, r.form);
/** The hits of a body that are no status's: the ice ring's and the fire ring's. */
const landed = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status');
/** The ticks of a body's hits that deal the row's multiple: its shatters. */
const shattered = (fx: WeaponFixture, e: Enemy): number[] => landed(fx, e).filter((h) => h.amount === damage * mult).map((h) => h.tick);
/** The ticks of the first pair of rings, whole, and of no second: the fire ring's delay and its growth. */
const pair = (fx: WeaponFixture): number => fx.ctx.ticks(delayS) + fx.ctx.ticks(growS);

/**
 * What clause (3) asks of a body of a resisting form after one pair of rings: two hits, and a beat on the fire
 * hit exactly where its Freeze, boss_freeze_resistance of the length, still stands by the data. Says whether
 * it stood.
 */
function asked(fx: WeaponFixture, body: Enemy, said: Said[]): boolean {
  const [ice, fire] = landed(fx, body);
  expect(landed(fx, body).length).toBe(1 + 1);
  const stands = ice!.tick + fx.ctx.ticks(freezeS * resisted) > fire!.tick;
  expect(said.map((s) => s.tick)).toEqual(stands ? [fire!.tick] : []);
  expect(shattered(fx, body)).toEqual(said.map((s) => s.tick));
  return stands;
}

describe('frostfire_maelstrom.ts l.78: the beat `shatter` (SOUND.md l.349; BALANCE-weapons.md l.1115)', () => {
  it('(1) the premise, of the data: the Freeze of an ordinary body outlasts the fire ring\'s delay, and a hit at the row\'s multiple differs from a plain one', () => {
    const fx = fixture();
    expect(fx.ctx.ticks(freezeS)).toBeGreaterThan(fx.ctx.ticks(delayS));
    // The first pair is whole before the second begins: `pair` rides one pair and no more.
    expect(fx.ctx.ticks(cooldownS)).toBeGreaterThanOrEqual(pair(fx));
    expect(damage * mult === damage).toBe(false);
    expect(pairsAFreeze).toBeGreaterThan(1);
  });

  it('(2) a still ordinary body over the pairs of two Freezes: one beat on the tick of each fire hit at the row\'s multiple, at the body\'s place; none on another tick', () => {
    const fx = fixture();
    const way = forward(fx);
    const foe = still(fx, way.x * radiusL * HALF, way.y * radiusL * HALF);
    const at = { x: foe.pos.x, y: foe.pos.y };
    const { said } = ride(fx, FREEZES * pairsAFreeze * fx.ctx.ticks(cooldownS));
    const ticks = shattered(fx, foe);
    expect(ticks.length).toBe(FREEZES);
    // More fire hits than shatters: the pairs inside the immunity are plain and say nothing.
    expect(landed(fx, foe).length).toBeGreaterThan((1 + 1) * FREEZES);
    expect(said.map((s) => s.tick)).toEqual(ticks);
    for (const s of said) expect(s.pos).toEqual(at);
  });

  for (const form of ['elite', 'giant', 'boss'] as const) {
    it(`(3) the form ${form}: a beat on the fire hit exactly where its Freeze, boss_freeze_resistance of the length, still stands by the data`, () => {
      const fx = fixture();
      const way = forward(fx);
      const body = still(fx, way.x * radiusL * HALF, way.y * radiusL * HALF, form);
      const { said } = ride(fx, pair(fx));
      asked(fx, body, said);
    });

    it(`(3) the form ${form}, the made case: laid out by the last radius for the ice ring and near the knight for the fire ring, its Freeze still stands at the fire hit: the beat on that tick, at that place`, () => {
      const fx = fixture();
      const way = forward(fx);
      const far = radiusL - bandL * HALF;
      const near = bandL * HALF;
      const body = still(fx, way.x * far, way.y * far, form);
      const at = { x: body.pos.x + way.x * (near - far), y: body.pos.y + way.y * (near - far) };
      // The test's own hand, once, before the fire of the tick after the ice ring's hit: the body's place.
      let laid = 0;
      const { said } = ride(fx, pair(fx), () => {
        if (laid > 0 || landed(fx, body).length === 0) return;
        body.pos = { x: at.x, y: at.y };
        laid += 1;
      });
      expect(laid).toBe(1);
      // The premise of the made case, of the data and the rings' growth: the Freeze stood at the fire hit.
      expect(asked(fx, body, said)).toBe(true);
      expect(said.map((s) => s.pos)).toEqual([at]);
    });
  }

  it('(4) two bodies Frozen by one ice ring, on two radii: one beat each, on the tick of its own fire hit, at its own place', () => {
    const fx = fixture();
    const way = forward(fx);
    const SHARES = [1, 1 + 1].map((n) => n / (1 + 1 + 1));
    const bodies = SHARES.map((share, i) => still(fx, (i === 0 ? 1 : -1) * way.x * radiusL * share, (i === 0 ? 1 : -1) * way.y * radiusL * share));
    const places = bodies.map((b) => ({ x: b.pos.x, y: b.pos.y }));
    const { said } = ride(fx, pair(fx));
    const ticks = bodies.map((b) => shattered(fx, b));
    for (const t of ticks) expect(t.length).toBe(1);
    // The premise: the ring meets the two on two ticks, and the two stand on two places.
    expect(ticks[0]![0] === ticks[1]![0]).toBe(false);
    expect(places[0]).not.toEqual(places[1]);
    expect(said.length).toBe(bodies.length);
    for (let i = 0; i < bodies.length; i++) {
      expect(said.filter((s) => s.tick === ticks[i]![0]).map((s) => s.pos)).toEqual([places[i]]);
    }
  });

  it('(5) a body the ice ring\'s hit ends: no beat on the ride, and no fire hit on it', () => {
    const fx = fixture();
    const way = forward(fx);
    const foe = still(fx, way.x * radiusL * HALF, way.y * radiusL * HALF);
    // The body's health laid by hand to the ice ring's hit: that hit ends it (helper.ts, testEnemies).
    foe.hp = damage;
    const { said } = ride(fx, pair(fx));
    expect(landed(fx, foe).length).toBe(1);
    expect(foe.gone).toBe(true);
    expect(said).toEqual([]);
  });
});
