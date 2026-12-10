// A ridden fight of the Skull-Banner Warchief of its own level, inside the real loop (src/sim/loop/) with
// every real module of the registry, the boss module too: the real frame calls the role and its signature
// (src/sim/boss/index.ts), the ring locks and slides as the game locks it, a hit on the standard is dealt
// as the frame deals a part's hit. The level is the Warchief's own: the first of the data whose fight is
// the Warlord's in the form asked for (tests/sim/boss/role-helpers.ts, fightOf; today LA1.6 plain and LA1.9
// stronger, each the level's last fight). The riders are the integration bed's (tests/sim/integration/bed.ts).
//
// What the measure's hand does, and nothing else:
//   - The knight starts as a first ride starts (firstRideStart: no permanent rank, no unlock beyond it) in
//     that level, with `firstRun` false. What a player carries into LA1.6 is not known to a test.
//   - `from: 'start'`: the level is ridden from its first tick. `from: 'fight'`: the wave's clock is put
//     one tick before the Warchief's fight and the fights before it are marked done; the knight has what
//     he starts with.
//   - `skip`: the fights before the Warchief's are marked done at the first tick and are not held.
//   - `kept`: the knight's health is filled before each tick until the Warchief's warning begins, so that
//     he reaches the fight. From the warning on nothing is filled: his fall in the fight is a fact.
// What is read: the events of each step (`enemyHit` on the standard's body and on the Warchief's,
// `bossKilled`, `revived`) and the state after it. Nothing of the game is written during the fight.
// No number of the game is typed here.
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { DataId, State } from '../../../src/sim/contract/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { fightOf } from './role-helpers';

/** One hit that reached the standard's body. */
export interface StandardHit {
  tick: number;
  weapon: DataId | null;
  dealt: number;
  /** True when the Warchief's own target circle covered the pole's foot. */
  chiefOnPoint: boolean;
  /** True when the same weapon hit the Warchief on the same tick. */
  withChief: boolean;
}

/** One bar of the standard: from the tick it first was a target with a full bar to its topple. */
export interface Bar {
  from: number;
  /** The tick it toppled; -1 when the ride ended first. */
  toppled: number;
  hits: number;
  dealt: number;
  /** The bar's whole: what topples it. */
  full: number;
}

export interface RideFacts {
  form: 'plain' | 'strong';
  rider: string;
  seed: number;
  /** The level ridden and the fight's place in it. */
  level: string;
  fight: number;
  /** How the ride ended. */
  end: string;
  /** The seconds of the level's wave clock when the ride ended before the fight (else -1). */
  endedAtS: number;
  /**
   * For a ride that came to no fight of the Warchief's: what held it on its last step, in words. An earlier
   * fight of the level that still stands is named by its place in the level, its card, its stage, the tick
   * the frame first named it and the share of its health its body has left (a ride can be held for ever in
   * a fight its rider does not fight: the lead's word of Dec 6, 2026, 1:04 PM MT). Empty when it came to it.
   */
  held: string;
  /** The tick the fight began (the ring locked), and the ticks the fight lasted. */
  fightFrom: number;
  fightTicks: number;
  /** The weapons the knight carried when the fight began, each with its rank. */
  carried: string[];
  /** The standard's target circle, in L, and the Warchief's. */
  standardR: number;
  chiefR: number;
  bars: Bar[];
  hits: StandardHit[];
  /** The hits on the Warchief's own body. */
  chiefHits: number;
  /** The share of its health the Warchief had left at the ride's end. */
  chiefLeft: number;
  /** The Rise agains of the knight in the fight. */
  rises: number;
  /** The ticks of the fight at which the standard was a target, and of them those at which the Warchief's own target circle covered the pole's foot. */
  targetTicks: number;
  onPointTicks: number;
  /** The times the standard's body was killed by another module, round the frame's hand for a part (the field's Powder Keg). */
  lost: number;
  /**
   * The times the role found the standard's body gone while it stood and made it again, by its own count
   * (WarlordOwn.standardCaught; BUILD-33 point 7): the most the fight's bag held over the ride.
   */
  caught: number;
}

/** A rider of the bed who, while the standard is a target, rides at the pole's foot. */
export class AtTheStandard implements BedRider {
  constructor(private readonly bed: BedRider) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    // Only in a Warlord's fight (the level's earlier fights are other roles').
    const id = fight !== null && fight.stage === 'fight' && fight.own[WARLORD_KEY] !== undefined ? warlordOwn(fight).standard : -1;
    const pole = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone && e.targetable);
    if (state.run.overlay !== null || pole === undefined) return this.bed.inputs(state);
    const dx = pole.pos.x - state.rider.pos.x;
    const dy = pole.pos.y - state.rider.pos.y;
    const d = hypot(dx, dy);
    if (d <= 0) return [];
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
  }
}

const hypot = (x: number, y: number) => Math.sqrt(x * x + y * y);

export interface RideOptions {
  /** The seconds of fight after which the ride is stopped. */
  capS: number;
  /** Where the ride begins: the level's first tick, or one tick before the Warchief's fight. */
  from: 'start' | 'fight';
  /** True: the fights before the Warchief's are marked done and not held. */
  skip?: boolean;
  /** True: the knight's health is filled before each tick until the Warchief's warning begins. */
  kept?: boolean;
}

/**
 * A ride of the Warchief's own level with a rider: to the Warchief's death, the knight's fall or `capS`
 * seconds of fight.
 */
export function rideTheWarchief(form: 'plain' | 'strong', name: string, seed: number, rider: BedRider, options: RideOptions): RideFacts {
  const where = fightOf('Warlord', form === 'strong');
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  const facts: RideFacts = {
    form, rider: name, seed, level: where.level, fight: who, end: 'no fight', endedAtS: -1, held: '', fightFrom: -1, fightTicks: 0, carried: [], standardR: 0, chiefR: 0,
    bars: [], hits: [], chiefHits: 0, chiefLeft: 1, rises: 0, onPointTicks: 0, targetTicks: 0, lost: 0, caught: 0,
  };
  if (options.from === 'fight' || options.skip === true) state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  if (options.from === 'fight') state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const open = (): Bar | undefined => {
    const last = facts.bars[facts.bars.length - 1];
    return last && last.toppled < 0 ? last : undefined;
  };
  /** The Warchief's fight under way, and its two bodies. */
  const fightNow = () => {
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight') return null;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) return null;
    const id = warlordOwn(fight).standard;
    return { fight, body, part: state.enemies.find((e) => e.id === id && !e.gone) };
  };
  // The steps of the gate (a reward's pause is a step and no tick): twice the ride's ticks at the most, as the bed.
  const capSteps = 2 * (ticksOf(row.lengthS) + ticksOf(options.capS));
  const capTicks = ticksOf(options.capS);
  let steps = 0;
  let died = false;
  // The fight the frame names, and the tick it first named it (for `held`).
  let named = -1;
  let namedAt = -1;
  while (state.run.end === null && !died && steps < capSteps && facts.fightTicks < capTicks) {
    if (options.kept === true && (state.boss === null || state.boss.fight !== who)) state.rider.hp = state.rider.maxHp;
    let inputs: InputBody[];
    try {
      inputs = rider.inputs(state);
    } catch (error) {
      facts.end = `the rider gave up: ${(error as Error).message}`;
      break;
    }
    const before = fightNow();
    const tick = state.clock.tick;
    const events = sim.step(inputs).events;
    steps += 1;
    if (state.boss === null) named = -1;
    else if (state.boss.fight !== named) {
      named = state.boss.fight;
      namedAt = state.clock.tick;
    }
    for (const e of events) {
      if (e.type === 'bossKilled' && e.fight === who) died = true;
      if (e.type === 'enemyKilled' && before !== null && before.part !== undefined && e.id === before.part.id) facts.lost += 1;
    }
    const now = fightNow() ?? before;
    if (now === null) continue;
    const { fight, body, part } = now;
    if (facts.fightFrom < 0) {
      facts.fightFrom = state.clock.tick;
      facts.carried = state.build.weapons.map((w) => `${w.item} ${w.rank}${w.form === 'base' ? '' : ` ${w.form}`}`);
    }
    if (state.clock.tick !== tick) facts.fightTicks += 1;
    // The role's own count of its net's catches, as the step left it.
    facts.caught = Math.max(facts.caught, warlordOwn(fight).standardCaught);
    // The hits of this step, on the standard's body and on the Warchief's.
    // A hit no weapon dealt has no weapon's id (CONTRACT 3B: enemyHit's `weapon` is null there): it is counted
    // as the others are, under null.
    const onChief = new Set<DataId | null>();
    for (const e of events) {
      if (e.type === 'revived') facts.rises += 1;
      if (e.type !== 'enemyHit' || e.id !== fight.enemyId) continue;
      facts.chiefHits += 1;
      onChief.add(e.weapon);
    }
    for (const e of events) {
      if (e.type !== 'enemyHit' || part === undefined || e.id !== part.id) continue;
      const away = hypot(body.pos.x - part.pos.x, body.pos.y - part.pos.y);
      facts.hits.push({ tick: state.clock.tick, weapon: e.weapon, dealt: e.amount, chiefOnPoint: away <= body.hurtRadius, withChief: onChief.has(e.weapon) });
      if (!open()) facts.bars.push({ from: state.clock.tick, toppled: -1, hits: 0, dealt: 0, full: part.maxHp });
      const bar = open()!;
      bar.hits += 1;
      bar.dealt += e.amount;
    }
    if (died) break;
    const bar = open();
    if (bar && warlordOwn(fight).toppled) bar.toppled = state.clock.tick;
    // The standard as a target, as the step left it.
    if (part !== undefined && part.targetable && !warlordOwn(fight).toppled) {
      if (!open()) facts.bars.push({ from: state.clock.tick, toppled: -1, hits: 0, dealt: 0, full: part.maxHp });
      facts.standardR = part.hurtRadius;
      facts.chiefR = body.hurtRadius;
      facts.targetTicks += 1;
      if (hypot(body.pos.x - part.pos.x, body.pos.y - part.pos.y) <= body.hurtRadius) facts.onPointTicks += 1;
    }
  }
  if (!facts.end.startsWith('the rider gave up')) {
    if (died) facts.end = 'the Warchief died';
    else if (state.run.end !== null) facts.end = facts.fightFrom >= 0 ? `the knight fell (${state.run.end.route})` : `the run ended before the fight (${state.run.end.route})`;
    else if (facts.fightFrom >= 0) facts.end = 'the cap of the ride';
    else facts.end = `no fight in ${steps} steps`;
  }
  if (facts.fightFrom < 0) {
    facts.endedAtS = state.clock.wave / ticksOf(1);
    const holds = state.boss;
    if (holds === null) facts.held = 'in no fight';
    else {
      const body = state.enemies.find((e) => e.id === holds.enemyId && !e.gone);
      const left = body === undefined ? 'its body gone' : `its body at ${((body.hp / body.maxHp) * 100).toFixed(1)}%`;
      facts.held = `held in fight ${holds.fight + 1} of the level (${holds.card}), stage ${holds.stage}, named at tick ${namedAt}, `
        + `${((state.clock.tick - namedAt) / ticksOf(1)).toFixed(2)} s before the ride's last tick ${state.clock.tick}, ${left}`;
    }
  }
  const last = fightNow();
  if (died) facts.chiefLeft = 0;
  else if (last) facts.chiefLeft = last.body.hp / last.body.maxHp;
  return facts;
}
