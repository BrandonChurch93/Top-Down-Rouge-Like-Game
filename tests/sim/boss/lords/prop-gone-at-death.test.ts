// O2082: WHAT A LORD MADE GOES WITH HIM AT HIS DEATH ITSELF. A prop a lord's card stands in the ring (Vane's
// upright pikes, the one SOLID prop, a barrier of the field; the Pharaoh's travel seam; the Winter Sovereign's
// rim; the Queen's copies) is off the fight's list, and its barrier off the field, in the very hit that locks
// victory, and none stands again to the death's end.
//
// The plan (game-plan/ENEMIES-lords.md, l.43): "On reaching zero in the final phase, lock victory immediately,
// clear all enemy hazards and helpers, stop damage globally". The code as read on main: src/sim/boss/lords/
// frame.ts, `lock` calls `cancel`, which calls `sinkProps(c, () => true)`.
//
// Held before this file: the Queen's copies at her death (queen-cards.test.ts) and the pikes at a GATE
// (pikes-end-tick.test.ts, clause 2). Not held: a solid prop at the death.
//
// THE LEVER, and why there is one. A death comes in the last phase alone (frame.ts, damageLord: a hit stops at
// the gate in every phase before it), and no card of a last phase but the Queen's stands a prop: the pikes are
// of Vane's Phase II, the seam of the Pharaoh's. So on a ride as it is played no solid prop can stand at a
// death today. To hold the rule itself, and not only the fight orders of today, the test says of a fight in an
// earlier phase that it is in its last (the fight's own `phase`, written between two ticks, on the tick of
// the hit and nowhere else) and then hits with the boss's own damage. Where the prop stands in the last phase
// the lever is not used. Nothing else of the fight is written.
//
// The fights are the lords' own of the tenth level of each land on the real loop (union-ride.ts, lordRide).
// Nothing of the game is typed here: the lands, the phases, the cards and the kinds are read as they come.
import { describe, expect, it, vi } from 'vitest';
import type { SimEvent } from '../../../../src/sim/contract/index';
import { solidsOf } from '../../../../src/sim/contract/index';
import { lordProps } from '../../../../src/sim/boss/lords/seam';
import { SEAM } from '../../../../src/sim/boss/lords/pharaoh';
import { PHARAOH_LAND } from '../../../../src/sim/boss/lords/pharaoh';
import { VANE_LAND } from '../../../../src/sim/boss/lords/vane';
import { LANDS, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/**
 * The most ticks a ride looks, in one phase, for a prop it has not yet met. PICK (no line of the plan): long
 * enough for a phase's loop of cards to come round several times. A test's own number.
 */
const LOOK_CAP = 3_000;
/** The word a lord's solid prop says of itself as a barrier (src/sim/contract/types.ts, BARRIER_WHATS). */
const PIKES = 'pikes';

type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;
type Beat = Extract<SimEvent, { type: 'bossBeat' }>;

/** One prop met and killed under: who, when, what. */
interface Met {
  land: number;
  phase: number;
  card: string;
  kind: string;
  solid: boolean;
  /** True where the fight was said to be in its last phase for the hit. */
  lever: boolean;
  /** How many barriers of the boss stood on the field at the hit. */
  barriers: number;
}

const keyOf = (phase: number, card: string, kind: string): string => `${phase}/${card}/${kind}`;
const bossBarriers = (r: LordRide) => (r.state.field.barriers ?? []).filter((b) => b.owner === 'boss');

/** A fresh ride of the land, struck through its gates to the phase, at the first tick he is a target in it. */
function inPhase(land: number, phase: number): LordRide {
  const r = lordRide(land, 1);
  for (let p = 1; p < phase; p++) {
    r.strike();
    r.until(() => r.own().phase === p + 1 && r.own().step !== 'break' && r.body().targetable, `phase ${p + 1}, a target`);
  }
  return r;
}

/**
 * Every prop of a land's lord, by phase, card and kind: for each, a fresh ride to the first tick it stands
 * and a hit of his whole health there, with the lever where the phase is not the last. What must hold at the
 * death is expected here; what was met is said back.
 */
function deathsUnderProps(land: number): Met[] {
  const met: Met[] = [];
  const phases = lordRide(land, 1).phases;
  for (let phase = 1; phase <= phases; phase++) {
    const done = new Set<string>();
    for (;;) {
      const r = inPhase(land, phase);
      const fresh = () => lordProps(r.state.boss).find((p) => !done.has(keyOf(phase, p.card, p.kind)));
      let looked = 0;
      while (fresh() === undefined && looked < LOOK_CAP) {
        r.step();
        looked += 1;
      }
      const prop = fresh();
      if (prop === undefined) break;
      const key = keyOf(phase, prop.card, prop.kind);
      done.add(key);
      // The hit, on the first tick the prop stands on which he can be hit at all (a card's own shield, or a
      // body that is no target, turns every hit away: frame.ts, damageLord).
      const body = r.body();
      const own = r.own();
      const stood = lordProps(r.state.boss).map((p) => ({ ...p }));
      const barriers = bossBarriers(r).map((b) => ({ ...b }));
      const sinks = [...new Set(stood.map((p) => p.sinks).filter((s): s is string => s !== undefined))];
      const was = own.phase;
      const tick = r.state.clock.tick;
      const before = r.events.length;
      // THE LEVER: the fight is said to be in its last phase for this hit.
      own.phase = phases;
      const hit = r.sim.modules.boss.damage(r.state, r.ctx, body, { enemyId: body.id, amount: body.maxHp, weapon: null, crit: false });
      const where = `land ${land}, phase ${was}, card ${prop.card}, the prop '${prop.kind}' (${prop.solid ? 'solid' : 'not solid'}), tick ${tick}`;
      expect(hit.killed, `${where}: the hit locks victory`).toBe(true);
      // AT THE DEATH ITSELF, inside the hit, before any tick: he is dying, no prop is on the fight's list, no
      // barrier of his is on the field, and nothing of his is among the solids a body is held by.
      expect(own.step, where).toBe('dying');
      expect(lordProps(r.state.boss), `${where}: the fight's props`).toHaveLength(0);
      expect(bossBarriers(r), `${where}: the boss's barriers on the field`).toHaveLength(0);
      for (const b of barriers) expect(solidsOf(r.state).some((s) => (s as { id?: number }).id === b.id && (s as { owner?: string }).owner === 'boss'), `${where}: barrier ${b.id} among the solids`).toBe(false);
      // A solid prop stood as a barrier, one a prop, and before its own `until`.
      if (prop.solid) {
        expect(barriers.length, `${where}: a solid prop is a barrier of the field`).toBeGreaterThan(0);
        for (const b of barriers) expect(b.until, `${where}: the barrier was not yet due`).toBeGreaterThan(tick);
      }
      // What the death said comes with the next tick's events, stamped with the tick of the hit: each barrier's
      // end told once, sunk (O3163; ENEMIES-lords.md l.89, l.90), with its word; each moment a prop names for its end said once.
      r.step();
      const said = r.events.slice(before);
      const ended = said.filter((e): e is Ended => e.type === 'barrierEnded');
      expect(ended.map((e) => e.id).sort(), `${where}: the barriers told ended`).toEqual(barriers.map((b) => b.id).sort());
      for (const e of ended) {
        expect(e, where).toMatchObject({ how: 'sunk', tick });
        if (prop.solid) expect(e.what, where).toBe(PIKES);
      }
      const beats = said.filter((e): e is Beat => e.type === 'bossBeat').map((e) => e.moment);
      for (const name of sinks) expect(beats.filter((m) => m === name), `${where}: the moment '${name}'`).toHaveLength(1);
      expect(said.filter((e) => e.type === 'lordKilled'), `${where}: the lord told killed`).toHaveLength(1);
      // TO THE DEATH'S END and one tick past it: none stands again.
      let ticks = 0;
      while (r.state.boss !== null && r.state.boss.stage !== 'dead') {
        expect(lordProps(r.state.boss), `${where}: a prop ${ticks} ticks into the death`).toHaveLength(0);
        expect(bossBarriers(r), `${where}: a barrier ${ticks} ticks into the death`).toHaveLength(0);
        r.step();
        ticks += 1;
        if (ticks > LOOK_CAP) throw new Error(`${where}: the death did not end in ${LOOK_CAP} ticks`);
      }
      r.step();
      expect(lordProps(r.state.boss), `${where}: a prop after the death's end`).toHaveLength(0);
      expect(bossBarriers(r), `${where}: a barrier after the death's end`).toHaveLength(0);
      expect(r.events.slice(before).filter((e) => e.type === 'barrierEnded'), `${where}: told once`).toHaveLength(barriers.length);
      met.push({ land, phase: was, card: prop.card, kind: prop.kind, solid: prop.solid, lever: was !== phases, barriers: barriers.length });
      console.log(`PROP GONE AT DEATH: ${where}: ${stood.length} props and ${barriers.length} barriers stood; gone in the hit${was !== phases ? ' (by the lever: the fight said in its last phase)' : ''}; the death ran ${ticks} ticks more with none`);
    }
  }
  return met;
}

const all = new Map<number, Met[]>();
const of = (land: number): Met[] => {
  let met = all.get(land);
  if (met === undefined) {
    met = deathsUnderProps(land);
    all.set(land, met);
  }
  return met;
};

describe('what a lord made goes with him at his death itself (O2082)', () => {
  it('1. Vane\'s upright pikes, a solid prop, barriers of the field: gone from the field and from the fight in the hit that locks victory, told sunk once, none again to the death\'s end', () => {
    const pikes = of(VANE_LAND).filter((m) => m.solid);
    expect(pikes.length).toBeGreaterThan(0);
    for (const m of pikes) {
      expect(m.kind).toBe(PIKES);
      expect(m.barriers).toBeGreaterThan(0);
    }
  });

  it('2. the Pharaoh\'s travel seam, a prop that is no solid: off the fight\'s list in the hit that locks victory, none again to the death\'s end', () => {
    const seams = of(PHARAOH_LAND).filter((m) => m.kind === SEAM);
    expect(seams.length).toBeGreaterThan(0);
    for (const m of seams) expect(m).toMatchObject({ solid: false, barriers: 0 });
  });

  it('3. every lord, every prop of every card he plays in every phase: the same', () => {
    const lines: string[] = [];
    let solid = 0;
    for (const land of LANDS) {
      const met = of(land);
      solid += met.filter((m) => m.solid).length;
      lines.push(`land ${land}: ${met.length === 0 ? 'no prop met' : met.map((m) => `${m.card} '${m.kind}' in phase ${m.phase}${m.solid ? ', solid' : ''}${m.lever ? ', by the lever' : ''}`).join('; ')}`);
    }
    console.log(`PROP GONE AT DEATH, WHAT WAS MET:\n${lines.join('\n')}`);
    // The one solid prop of the lords is met at least once: the test did not pass by meeting nothing.
    expect(solid).toBeGreaterThan(0);
  });
});
