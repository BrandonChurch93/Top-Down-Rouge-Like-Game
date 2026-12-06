// A keg on the Chime Caller's own planted staff, in the real loop (src/sim/loop/) with every real module of
// the registry: the director brings the Caller on its own elite slot of its own land's level, the elites'
// play plants the staff (src/sim/enemies/elites/play.ts: a body of the form 'part', the enemies' own, a
// target while its card tells), and the field's keg (src/sim/field/index.ts, usePickup) hits it.
// The stubbed twins are tests/sim/field/keg-part.test.ts and ground.test.ts.
//
// What is asked (the manager's BUILD-33, point 5, settled with the contract's owner, Dec 3, 2026): under
// the Powder Keg the Chime-Staff takes the ELITE's pair of keg_large_hit_by_class (BALANCE-build.md l.124),
// one hit of min(the staff's own max health x the elite's share, the elite's cap), and is not killed by it
// (src/sim/contract/types.ts l.449 to l.453: a part is "never removed by its health" by a keg's kill).
//
// What the measure's hand does, and nothing else: the level is the first of the Caller's land whose elite
// slots name the Caller (the director's own table, eliteSlotBodies); the wave's clock is put one tick before
// that slot's time; while the Caller stands the knight rides to the middle of the band its card's When line
// asks (ENEMIES-elites.md l.540: the rider within the card's two ranges), else as the bed's rider does; at
// the first tick the staff is a target, one keg is laid under the knight; until then his health is filled
// before each tick, so that he reaches the tell. Everything after the lay is the loop's.
//
// The ride is the loop's own, so a keg of the field's own drops may be taken beside the laid one in the two
// steps read (MEASURED Dec 5, 2026 on the weapons' rule of the direction last ridden, seed 20261203: a keg
// dropped on the step of the lay was taken on the step after). The rule asked is a keg's, so it is asked of
// each keg taken: the kegs taken from the lay on are counted by the loop's own pickupCollected, and the staff
// takes one hit of the elite's pair for each of them and none more. The laid keg is still asked by its tick.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { STEER_GRID, levelId, takeId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { eliteSlotBodies } from '../../../src/sim/director/index';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { PICKUP } from '../../../src/sim/field/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const CALLER = 'Chime Caller';
/** The staff's card, by its heading in the plan (ENEMIES-elites.md l.538). */
const CARD = 'Resonant Chime-Staff, Chime Caller';
const TWO = 1 + 1;
/** The large bodies in the order of keg_large_hit_by_class's pairs (BALANCE-build.md l.124). */
const LARGE = ['elite', 'giant', 'boss', 'lord'];
const PAIRS = data.numbers('keg_large_hit_by_class');
const ELITE_SHARE = PAIRS[LARGE.indexOf('elite') * TWO]!;
const ELITE_CAP = PAIRS[LARGE.indexOf('elite') * TWO + 1]!;
const BOSS_SHARE = PAIRS[LARGE.indexOf('boss') * TWO]!;

/** The Caller's own level and slot: the first level of its land whose elite slots name it. */
function whereOf(): { level: LevelId; slot: number } {
  const land = data.tables.rosters.find((l) => l.bodies.some((b) => b.name === CALLER));
  if (!land) throw new Error(`the rosters hold no ${CALLER}`);
  const rows = data.tables.levels.find((l) => `LA${l.number}` === land.code);
  if (!rows) throw new Error(`the levels hold no land ${land.code}`);
  for (const lv of rows.levels) {
    const slot = eliteSlotBodies(land.code, lv.level).findIndex((s) => s.named && s.name === CALLER);
    if (slot >= 0) return { level: levelId({ land: rows.number, level: lv.level }), slot };
  }
  throw new Error(`no level of ${land.code} brings the ${CALLER} on an elite slot`);
}

/**
 * A rider of the bed who, while the Caller stands, rides to the middle of the band of the staff's card: at
 * the Caller from beyond it, away from nearer. `who` gives the Caller's body id, or -1 before it has come.
 */
class InTheBand implements BedRider {
  private readonly middle = (eliteNumber(CARD, 'rangeFrom_L') + eliteNumber(CARD, 'range_L')) / TWO;

  constructor(private readonly bed: BedRider, private readonly who: () => number) {}

  inputs(state: State): InputBody[] {
    const id = this.who();
    const caller = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    if (state.run.overlay !== null || caller === undefined) return this.bed.inputs(state);
    const dx = caller.pos.x - state.rider.pos.x;
    const dy = caller.pos.y - state.rider.pos.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= 0) return [];
    const way = d > this.middle ? 1 : -1;
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round(((way * dx) / d) * STEER_GRID) + 0, y: Math.round(((way * dy) / d) * STEER_GRID) + 0 }];
  }
}

interface Told {
  /** The Caller's body as the director brought it, or -1. */
  caller: number;
  /** The tick before whose step the keg was laid; the tick of the keg's hit on the staff. */
  laidAt: number;
  hitAt: number;
  /** The staff's body when the keg was laid. */
  id: number;
  owner: string;
  maxHp: number;
  hpBefore: number;
  /** Every hit on the staff's body from the lay to the ride's end, in the order sent; of them the keg's; the kills of it. */
  all: Extract<SimEvent, { type: 'enemyHit' }>[];
  hits: Extract<SimEvent, { type: 'enemyHit' }>[];
  kills: number;
  /** The kegs taken from the lay to the ride's end, by the loop's own pickupCollected; of them those of the lay's own step. */
  kegs: number;
  kegsAtLay: number;
  /** After the step past the hit. */
  hpAfter: number;
  gone: boolean;
}

function ride(seed: number): Told {
  const where = whereOf();
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.clock.wave = ticksOf(row.eliteTimesS[where.slot]!) - 1;
  const told: Told = { caller: -1, laidAt: -1, hitAt: -1, id: -1, owner: '', maxHp: 0, hpBefore: 0, all: [], hits: [], kills: 0, kegs: 0, kegsAtLay: 0, hpAfter: 0, gone: true };
  const rider = new InTheBand(new EveryTickRider(seed), () => told.caller);
  const cap = TWO * ticksOf(row.lengthS);
  let past = 0;
  for (let steps = 0; steps < cap && state.run.end === null && past < TWO; steps++) {
    // Kept until the keg is laid, so that he reaches the staff's tell; from the lay on nothing is filled.
    if (told.laidAt < 0) state.rider.hp = state.rider.maxHp;
    const part = told.caller < 0 ? undefined : state.enemies.find((e) => e.form === 'part' && e.parent === told.caller && !e.gone);
    if (told.laidAt < 0 && part !== undefined && part.targetable && state.run.overlay === null) {
      state.field.pickups.push({ id: takeId(state, 'pickup'), pos: { x: state.rider.pos.x, y: state.rider.pos.y }, kind: PICKUP.keg, amount: 0 });
      told.laidAt = state.clock.tick;
      told.id = part.id;
      told.owner = part.owner;
      told.maxHp = part.maxHp;
      told.hpBefore = part.hp;
    }
    for (const e of sim.step(rider.inputs(state)).events) {
      if (e.type === 'eliteArrived' && e.slot === where.slot && told.caller < 0) told.caller = e.id;
      if (told.id < 0) continue;
      if (e.type === 'pickupCollected' && e.kind === PICKUP.keg) {
        told.kegs += 1;
        if (state.clock.tick === told.laidAt + 1) told.kegsAtLay += 1;
      }
      if (e.type === 'enemyKilled' && e.id === told.id) told.kills += 1;
      if (e.type !== 'enemyHit' || e.id !== told.id) continue;
      told.all.push(e);
      if (e.weapon === PICKUP.keg) {
        told.hits.push(e);
        if (told.hitAt < 0) told.hitAt = state.clock.tick;
      }
    }
    // The step of the hit and the one after it: the tidy-up of a tick has run once past the hit.
    if (told.hitAt >= 0) past += 1;
  }
  const body = state.enemies.find((e) => e.id === told.id);
  told.hpAfter = body === undefined ? 0 : body.hp;
  told.gone = body === undefined || body.gone;
  return told;
}

describe('a keg on the Chime Caller\'s planted staff, in the real loop with every real module', () => {
  for (const seed of BED_SEEDS) {
    it(`seed ${seed}: one hit a keg of the elite's pair on the staff's own max health, no kill`, () => {
      const t = ride(seed);
      const amount = Math.min(t.maxHp * ELITE_SHARE, ELITE_CAP);
      // The director brought the Caller, the Caller planted its staff, and the staff is the enemies' own part.
      expect(t.caller).toBeGreaterThanOrEqual(0);
      expect(t.laidAt).toBeGreaterThanOrEqual(0);
      expect(t.owner).toBe('enemies');
      // The keg was taken on the step it lay under the knight, and hit on that step.
      expect(t.kegsAtLay).toBeGreaterThanOrEqual(1);
      expect(t.hitAt).toBe(t.laidAt + 1);
      // One hit a keg taken, of the elite's pair: min(max health x share, cap). The boss's pair would give
      // another amount; a keg that hit twice, or not at all, another count.
      expect(t.hits.map((h) => h.amount)).toEqual(new Array<number>(t.kegs).fill(amount));
      expect(t.hits.filter((h) => h.tick === t.hitAt)).toHaveLength(t.kegsAtLay);
      expect(amount).toBeGreaterThan(0);
      expect(amount).not.toBe(t.maxHp * BOSS_SHARE);
      // The staff stood with more than the hits, so this asks the keg's rule and not a staff that fell to it.
      expect(t.hpBefore).toBeGreaterThan(amount * t.kegs);
      // Not killed by the keg: no kill of the body is sent and the body is there.
      expect(t.kills).toBe(0);
      expect(t.gone).toBe(false);
      // What the body lost is the hits sent, the keg's among them, and nothing more.
      expect(t.all).toEqual(expect.arrayContaining(t.hits));
      expect(t.hpAfter).toBe(t.all.reduce((hp, h) => hp - h.amount, t.hpBefore));
    });
  }
});
