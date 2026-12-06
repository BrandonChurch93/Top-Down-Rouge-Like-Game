// NO HIT IS DEALT THROUGH A LORD'S DEATH, ON THE REAL LOOP, WITH THE KNIGHT'S OWN WEAPONS (the lead's row of
// Dec 5, 2026, 10:14 PM MT, on the giants painter's ride of Castellan Vane's death: "the effects of the
// knight's weapons cross the lord while he dies ... UNKNOWN whether damage is dealt").
//
// game-plan/ENEMIES-lords.md l.43: "On reaching zero in the final phase, lock victory immediately, clear all
// enemy hazards and helpers, stop damage globally and play its six death keys ... in `lord_death_s`". The
// frame builds the stop at the lock of victory (frame.ts, lock: the body is no target; damageLord turns away
// every hit at a lord whose step is 'dying'). The lords' other tests hold it with a stand-in for the weapons
// (vane-fight.test.ts: a hit by hand deals nothing; tick-state9.test.ts: a Bleed and a Burn). This file holds
// it where the weapons are the built ones and swing at him.
//
// One clause, one test, each for every lord:
//   1. THE START'S WEAPON: from the lock of victory to the tick the ring breaks no hit of a weapon is told at
//      anybody, the knight is hit by nothing, the lord's health stands at nothing and he is no target;
//   2. EVERY WEAPON OF THE ARMOURY at once (a made knight, no played build): the same.
// Each test proves its own teeth first: before the killing hit the same weapons did hit him.
//
// WHAT IS PRINTED AND NOT HELD: that the weapons FIRE through his death (the event weaponFired, the ticks a
// shape of theirs lies on the field). l.43 names the damage; whether a weapon may swing at a dying lord is
// the weapons' rule and the lead's to rule, so no expect of this file binds it.
//
// The fight is the lord's of his land's tenth level on the real loop (union-ride.ts, lordRide), struck to his
// last phase by the boss's own damage. Nothing of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import type { SimEvent, Slot } from '../../../../src/sim/contract/index';
import { LANDS, data, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The ticks the knight rides at the lord with his weapons before the killing hit. A test's own number. */
const SWING_TICKS = 120;

type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
const hitsOf = (events: SimEvent[]): Hit[] => events.filter((e): e is Hit => e.type === 'enemyHit');
const firedOf = (events: SimEvent[]): Fired[] => events.filter((e): e is Fired => e.type === 'weaponFired');

interface Death {
  /** The weapons' hits told at him before the killing hit. */
  hitsBefore: number;
  /** Every event from the killing hit to the tick the ring breaks. */
  through: SimEvent[];
  /** The ticks of his death, and those on which a shape of the weapons lay on the field. */
  ticks: number;
  shaped: number;
  /** The most health he held on a tick of it, and the ticks on which he was a target. */
  mostHp: number;
  target: number;
  lordId: number;
}

/** A lord's death ridden with the weapons named (none named: the start's own), the knight riding at him. */
function death(land: number, items: string[] | null): Death {
  const r: LordRide = lordRide(land, 1);
  // lordRide takes the knight's weapons away at the lock; here they are his again. A made slot is the start's
  // own slot with another item and nothing kept (the weapons lay their own keeping on a slot's first tick).
  const slots: Slot[] = items === null ? [r.slot] : items.map((item) => ({ ...r.slot, item, own: {} }) as Slot);
  r.state.build.weapons = slots;
  for (let p = 1; p < r.phases; p++) {
    r.strike();
    r.until(() => r.own().step === 'break', `the break after phase ${p}`, 'in');
    r.until(() => r.own().step !== 'break', `the end of the break after phase ${p}`, 'in');
  }
  for (let i = 0; i < SWING_TICKS; i++) r.step(r.body().pos);
  const lordId = r.body().id;
  const hitsBefore = hitsOf(r.events).filter((e) => e.id === lordId && e.weapon !== null).length;
  const from = r.events.length;
  // The killing hit, by the boss's own damage: a lever between two ticks, its events come with the next step.
  r.strike();
  const out: Death = { hitsBefore, through: [], ticks: 0, shaped: 0, mostHp: 0, target: 0, lordId };
  r.until(() => {
    if (r.state.boss === null || r.state.boss.stage === 'dead') return true;
    const body = r.state.enemies.find((e) => e.id === lordId);
    if (out.ticks > 0 && body !== undefined) {
      out.mostHp = Math.max(out.mostHp, body.hp);
      if (body.targetable) out.target += 1;
      if (r.state.shapes.length > 0) out.shaped += 1;
    }
    out.ticks += 1;
    return false;
  }, 'the tick the ring breaks', r.body().pos);
  out.through = r.events.slice(from);
  return out;
}

const said = (name: string, land: number, d: Death): void => {
  const fired = firedOf(d.through);
  console.log(`DEATH NO HIT ${name}, land ${land}: ${d.hitsBefore} hits of his weapons at the lord before the killing hit; the ring breaks ${d.ticks} ticks after the lock of victory; through them hits of a weapon ${hitsOf(d.through).filter((e) => e.weapon !== null).length}, hits at the knight ${d.through.filter((e) => e.type === 'riderHit').length}; NOT HELD: weaponFired ${fired.length} (${[...new Set(fired.map((e) => e.weapon))].join(' ') || 'none'}), ticks with a weapon's shape on the field ${d.shaped} of the ${d.ticks - 1} between`);
};

function holds(d: Death): void {
  // The teeth of the test itself: these weapons did hit him while he lived.
  expect(d.hitsBefore).toBeGreaterThan(0);
  // The killing hit is the one hit told, and it is the test's own (no weapon).
  expect(hitsOf(d.through).map((e) => ({ id: e.id, weapon: e.weapon }))).toEqual([{ id: d.lordId, weapon: null }]);
  expect(d.through.filter((e) => e.type === 'riderHit')).toEqual([]);
  expect({ mostHp: d.mostHp, target: d.target }).toEqual({ mostHp: 0, target: 0 });
  expect(d.through.filter((e) => e.type === 'lordKilled')).toHaveLength(1);
}

describe('through a lord\'s death no hit is dealt, the knight\'s own weapons swinging at him on the real loop (ENEMIES-lords.md l.43)', () => {
  for (const land of LANDS) {
    it(`land ${land}, clause 1: with the start's weapon no hit of a weapon is told, the knight is hit by nothing, the lord holds no health and is no target, from the lock of victory to the ring's break`, () => {
      const d = death(land, null);
      said('the start\'s weapon', land, d);
      holds(d);
    });
    it(`land ${land}, clause 2: with every weapon of the Armoury at once, the same`, () => {
      const d = death(land, data.tables.catalogue['Armoury and build IDs']!.order);
      said('every weapon of the Armoury', land, d);
      holds(d);
    });
  }
});
