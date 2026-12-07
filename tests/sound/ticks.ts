// The ticks of a Bleed and of a Burn on the real loop, through each of the three senders of `enemyHit`
// (src/sim/contract/modules.ts, enemies.damage: "Whichever of the two lands the hit emits `enemyHit`, once"):
//   - the enemies' own (src/sim/enemies/index.ts): a common body of the first level;
//   - the boss's (src/sim/boss/index.ts): the body of a middle boss in its fight;
//   - the lords' (src/sim/boss/lords/frame.ts): a lord at his lock.
// On each ride the knight carries no weapon, so every hit of his the events tell on the body is a tick of the
// status laid; a tick is known as the Bleed's or the Burn's by the weapon it names. The sound hears the ride's
// events as it hears a run's (signalsOf), and `tickFaults` judges all the rides together.
//
// And through the enemies' two other ways of telling one: on a PART of a body (their second place of sending,
// EnemyForm 'part': the Chime Caller's planted staff), and on a body that is NO TARGET when the tick comes due
// (a Burrower under the soil), where a tick alone lands and a blow misses.
//
// NOT RIDDEN: a part that is the boss's (a second body of a fight's one bar: it is told by the boss's one
// sender, which the boss's ride rides), and a body of the boss's that is no target (the unseen leap).
//
// No number of the game is typed here: each is read from the data by its name. The seeds, the caps and the
// lengths of the rides are the scripts' own.
import { levels, settingNumber } from '../../src/data/index';
import { isTick, newMemory, signalsOf, signalsOfStart } from '../../src/sound/index';
import type { Signal } from '../../src/sound/index';
import { ticksOf } from '../../src/sim/contract/index';
import type { DataId, Enemy, LevelId, RunStart, SimEvent, Slot } from '../../src/sim/contract/index';
import { buildModules, createSim } from '../../src/sim/index';
import type { Modules, WeaponsModule } from '../../src/sim/index';
import { eliteNumber } from '../../src/sim/enemies/elites/index';
import { bodyId } from '../../src/sim/enemies/index';
import { num } from '../../src/sim/enemies/reads';
import { addBleed, addBurn } from '../../src/sim/weapons/frame';
import type { Fire } from '../../src/sim/weapons/frame';
import { weapons } from '../../src/sim/weapons/index';
import { LANDS, lordRide } from '../sim/boss/lords/union-ride';
import { BED_SEEDS, EveryTickRider, data, start } from '../sim/integration/bed';
import { checkRows, rowSetting } from '../sim/weapons/helper';
import { rideBegun } from './read';

/**
 * Who lands the hit and tells it; for the enemies, each place and state they tell it in: a body that is a
 * target ('enemies'), a part of a body ('part': their second place of sending, EnemyForm 'part'), and a body
 * that is no target when the tick comes due ('unseen': a tick alone lands there, a blow misses).
 */
export type Sender = 'enemies' | 'part' | 'unseen' | 'boss' | 'lords';
export const SENDERS: readonly Sender[] = ['enemies', 'part', 'unseen', 'boss', 'lords'];
/** The statuses that pay by ticks (src/sim/weapons/frame.ts, dotTick). */
export type Dot = 'bleed' | 'burn';
export const DOTS: readonly Dot[] = ['bleed', 'burn'];

/** What one ride tells of the ticks of one status through one sender. */
export interface TickRide {
  sender: Sender;
  status: Dot;
  /** How often the status took hold, by the events, and how often the sound heard it take hold. */
  laid: number;
  heardLaid: number;
  /** The ticks the events told as enemyHit. */
  told: number;
  /** Of them, those that say they are ticks (isTick). */
  marked: number;
  /** Of the marked, those the sound still hears a hit in. */
  loud: number;
  /** Of the ticks that do not say so, those the sound hears no hit in. */
  mute: number;
}

/** The triggers of a hit begin with the event's name. */
const HIT = 'enemyHit';
const LAID = 'statusLaid';
const hears = (signals: readonly Signal[], word: string): boolean => signals.some((s) => s.trigger.startsWith(word));

/**
 * What is wrong in the rides, each fault a line; none when all is well.
 *  - A ride tells no tick, or its status never took hold: the ride did not reach what it rides for.
 *  - A status's taking hold is not heard ("a status sound only when the status takes hold", SOUND.md l.166).
 *  - A tick that says it is a tick is heard as a hit ("no sound for a tick of damage").
 *  - A hit that does not say it is a tick is not heard as a hit: the sound may drop no blow.
 *  - The senders say it for every tick or for none: once a tick anywhere says so, every ride whose ticks do
 *    not all say so is named.
 */
export function tickFaults(rides: readonly TickRide[]): string[] {
  const out: string[] = [];
  const marked = rides.reduce((sum, r) => sum + r.marked, 0);
  for (const r of rides) {
    const name = `${r.sender}, ${r.status}`;
    const plain = r.told - r.marked;
    if (r.laid === 0) out.push(`${name}: the status never took hold`);
    if (r.heardLaid !== r.laid) out.push(`${name}: the status took hold ${r.laid} times and was heard ${r.heardLaid} times`);
    if (r.told === 0) out.push(`${name}: no tick was told`);
    if (r.loud > 0) out.push(`${name}: ${r.loud} ticks say they are ticks and are heard as hits`);
    if (r.mute > 0) out.push(`${name}: ${r.mute} hits that do not say they are ticks are heard as no hit`);
    if (marked > 0 && plain > 0) out.push(`${name}: ${plain} of ${r.told} ticks do not say they are ticks, and ${marked} ticks of the rides do: the senders say it for all or for none`);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------
// The rides.

const SEED = BED_SEEDS[0];
/** The weapon whose Bleed is laid, and the one whose Burn is (as tests/sim/weapons/unseen_ticks.test.ts lays them): each at its first row of the check. */
const WEAPON: Record<Dot, DataId> = { bleed: 'greatsword', burn: 'fireball' };
const BASIS: Record<Dot, number> = {
  bleed: rowSetting('w_greatsword_damage', checkRows(WEAPON.bleed)[0]!),
  burn: rowSetting('w_fireball_damage', checkRows(WEAPON.burn)[0]!),
};
const LIFE: Record<Dot, number> = { bleed: ticksOf(settingNumber('status_bleed_s')), burn: ticksOf(settingNumber('status_burn_s')) };
/** The longer of the two statuses' times and one period of a tick more: past it nothing of one laying is left to pay. */
const WHOLE_LIFE = Math.max(LIFE.bleed, LIFE.burn) + ticksOf(settingNumber('status_dot_tick_s'));

/** The real weapons with nothing carried: the statuses tick, no weapon fires (tests/sim/weapons/unseen_ticks.test.ts, `bare`). */
function bare(): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      state.build.weapons = [];
      weapons.rebuild(state, ctx);
    },
  };
}

type Sim = ReturnType<typeof createSim>;

/** The weapons' own word of a shot, for a status laid now. */
function fireOf(sim: Sim, slot: Slot, weapon: DataId): Fire {
  const state = sim.state;
  return { state, ctx: sim.ctx, slot, own: {}, id: weapon, key: weapon, prefix: 'w', now: state.clock.tick, d: state.build.derived, evolved: false };
}

const slotOf = (sim: Sim, weapon: DataId): Slot => ({ item: weapon, rank: checkRows(weapon)[0]!.rank, form: 'base', since: sim.state.clock.tick, own: {} });

/** Lay the status on the body by the weapons' own word. */
function lay(sim: Sim, slot: Slot, status: Dot, e: Enemy): void {
  if (status === 'bleed') addBleed(fireOf(sim, slot, WEAPON.bleed), e, BASIS.bleed, settingNumber('status_bleed_s'));
  else addBurn(fireOf(sim, slot, WEAPON.burn), e, BASIS.burn);
}

/** The counts of a ride, one for each status, filled as the sound hears the events. */
class Heard {
  readonly memory;
  readonly rides: Record<Dot, TickRide>;
  constructor(sender: Sender, of: RunStart) {
    this.memory = newMemory(of);
    signalsOfStart(this.memory, of);
    this.rides = {
      bleed: { sender, status: 'bleed', laid: 0, heardLaid: 0, told: 0, marked: 0, loud: 0, mute: 0 },
      burn: { sender, status: 'burn', laid: 0, heardLaid: 0, told: 0, marked: 0, loud: 0, mute: 0 },
    };
  }

  /**
   * Hear an event. `counted` says whether its layings are the ride's (on a body the ride laid on, after it
   * laid), and `ticked` whether its ticks are: the same, where the ride says nothing else.
   */
  hear(event: SimEvent, counted: (id: number) => boolean, ticked: (id: number) => boolean = counted): void {
    const signals = signalsOf(event, this.memory);
    if (event.type === 'statusLaid' && counted(event.id)) {
      const ride = DOTS.includes(event.status as Dot) ? this.rides[event.status as Dot] : undefined;
      if (ride) {
        ride.laid++;
        if (hears(signals, LAID)) ride.heardLaid++;
      }
    }
    // A hit an enemy dealt (the contract's `source: 'enemy'`) is no hit of the knight's.
    if (event.type !== 'enemyHit' || event.source === 'enemy' || !ticked(event.id)) return;
    const status = DOTS.find((dot) => WEAPON[dot] === event.weapon);
    if (status === undefined) throw new Error(`a hit of ${String(event.weapon)} on a ride where the knight carries nothing and lays ${DOTS.join(' and ')} alone`);
    const ride = this.rides[status];
    ride.told++;
    if (isTick(event)) {
      ride.marked++;
      if (hears(signals, HIT)) ride.loud++;
    } else if (!hears(signals, HIT)) ride.mute++;
  }

  both(): TickRide[] {
    return DOTS.map((dot) => this.rides[dot]);
  }
}

/**
 * The enemies' sender: the first level, a Bleed and a Burn laid on every body of the enemies' that is a
 * target and has none standing. The ride ends at the first hand (a card may arm him), at the run's end, or
 * after one checkpoint of the run.
 */
export function commonRides(): TickRide[] {
  rideBegun();
  const modules: Modules = { ...buildModules(), weapons: bare() };
  const sim = createSim(start, SEED, 'computer', modules);
  const state = sim.state;
  const rider = new EveryTickRider(SEED);
  const heard = new Heard('enemies', start);
  const slots: Record<Dot, Slot> = { bleed: slotOf(sim, WEAPON.bleed), burn: slotOf(sim, WEAPON.burn) };
  const until = new Map<number, number>();
  const length = ticksOf(settingNumber('run_checkpoint_s'));
  while (state.clock.tick < length && state.run.end === null && state.run.overlay === null) {
    if (state.build.weapons.length > 0) throw new Error('the knight carries a weapon on a ride of ticks alone');
    state.rider.hp = state.rider.maxHp;
    const now = state.clock.tick;
    for (const e of state.enemies) {
      if (e.gone || !e.targetable || e.owner !== 'enemies' || e.form === 'part' || (until.get(e.id) ?? -1) > now) continue;
      for (const dot of DOTS) lay(sim, slots[dot], dot, e);
      until.set(e.id, now + WHOLE_LIFE);
    }
    for (const event of sim.step(rider.inputs(state)).events) heard.hear(event, (id) => until.has(id));
  }
  return heard.both();
}

/** The elite whose card plants a part of its own, the Chime-Staff (game-plan/ENEMIES-elites.md l.538 to l.542), and that card. */
const PLANTER = 'Chime Caller';
const PLANTS = 'Resonant Chime-Staff, Chime Caller';
/** The body that goes under the soil, where "ordinary hits miss" (game-plan/ENEMIES-behaviours.md l.462), and its card. */
const DIGGER = 'Root Creeper';
const DIGS = 'Erupt, Burrower';
/** The middle of a card's two distances: the ride's own, no number of the game. */
const half = (n: number): number => n / 2;

/** The first level of the land whose roster holds the body of that name, and the body's id: the catalogue's own words. */
function homeOf(name: string): { level: LevelId; body: DataId; code: string } {
  for (const group of Object.values(data.tables.catalogue)) {
    for (const id of group.order) {
      const item = group.items[id]!;
      if (item['Shown name']?.raw !== name) continue;
      const code = String(item['Land']?.raw);
      const land = levels.find((l) => `LA${l.number}` === code);
      if (land === undefined || land.levels[0] === undefined) throw new Error(`${name}: the data holds no level of ${code}`);
      return { level: `${code}.${land.levels[0].level}` as LevelId, body: bodyId(data, code, name), code };
    }
  }
  throw new Error(`the catalogue holds no ${name}`);
}

/** The real loop on the first level of a body's own land, the knight carrying nothing and standing, the body laid at a card's own distance from him. */
function rideAt(name: string, form: Enemy['form'], away: number): { sim: Sim; of: RunStart; e: Enemy } {
  const home = homeOf(name);
  const of: RunStart = { ...start, level: home.level, firstRun: false };
  const modules: Modules = { ...buildModules(), weapons: bare() };
  const sim = createSim(of, SEED, 'computer', modules);
  const rider = sim.state.rider.pos;
  const e = sim.ctx.modules.enemies.spawn(sim.state, sim.ctx, { body: home.body, form, pos: { x: rider.x + away, y: rider.y }, hpMult: 1, hp: null, slot: -1 });
  return { sim, of, e };
}

/**
 * The enemies' second place of sending: a part of a body (src/sim/enemies/index.ts, damage, `isPart`). The
 * Chime Caller of the data on the first level of its own land, at the middle of the range of the card that
 * plants its staff; a Bleed and a Burn are laid on each staff it plants, once, when the staff is a target.
 * The ride is one checkpoint of the run long, or ends at the first hand or at the run's end.
 */
export function partRides(): TickRide[] {
  rideBegun();
  const { sim, of, e: holder } = rideAt(PLANTER, 'namedElite', half(eliteNumber(PLANTS, 'rangeFrom_L') + eliteNumber(PLANTS, 'range_L')));
  const state = sim.state;
  const heard = new Heard('part', of);
  const slots: Record<Dot, Slot> = { bleed: slotOf(sim, WEAPON.bleed), burn: slotOf(sim, WEAPON.burn) };
  const laidOn = new Set<number>();
  const length = ticksOf(settingNumber('run_checkpoint_s'));
  while (state.clock.tick < length && state.run.end === null && state.run.overlay === null) {
    if (state.build.weapons.length > 0) throw new Error('the knight carries a weapon on a ride of ticks alone');
    state.rider.hp = state.rider.maxHp;
    for (const e of state.enemies) {
      if (e.gone || !e.targetable || e.owner !== 'enemies' || e.form !== 'part' || e.parent !== holder.id || laidOn.has(e.id)) continue;
      for (const dot of DOTS) lay(sim, slots[dot], dot, e);
      laidOn.add(e.id);
    }
    for (const event of sim.step().events) heard.hear(event, (id) => laidOn.has(id));
  }
  return heard.both();
}

/**
 * A body of the enemies' that is no target when the tick comes due: "A TICK OF A BLEED OR A BURN PAYS ON A
 * BODY WHEREVER THE PLAN DOES NOT CALL THAT BODY INVULNERABLE, UNHITTABLE OR GONE" (src/sim/enemies/index.ts,
 * damage: the manager's BUILD-57, point 3), and a blow misses there. A Burrower of the data on the first
 * level of its own land, in the middle of its dig band of the knight; a Bleed and a Burn are laid on it
 * whenever it is a target and has none standing. The layings are all counted; of the ticks only those told in
 * a step the body began and ended as no target. The ride is one checkpoint long, or ends when the body is
 * gone, at the first hand or at the run's end.
 */
export function unseenRides(): TickRide[] {
  rideBegun();
  const { sim, of, e } = rideAt(DIGGER, 'regular', half(num(DIGS, 'digFrom_L') + num(DIGS, 'digTo_L')));
  const state = sim.state;
  const heard = new Heard('unseen', of);
  const slots: Record<Dot, Slot> = { bleed: slotOf(sim, WEAPON.bleed), burn: slotOf(sim, WEAPON.burn) };
  let until = -1;
  const length = ticksOf(settingNumber('run_checkpoint_s'));
  while (state.clock.tick < length && state.run.end === null && state.run.overlay === null && !e.gone) {
    if (state.build.weapons.length > 0) throw new Error('the knight carries a weapon on a ride of ticks alone');
    state.rider.hp = state.rider.maxHp;
    if (e.targetable && state.clock.tick >= until) {
      for (const dot of DOTS) lay(sim, slots[dot], dot, e);
      until = state.clock.tick + WHOLE_LIFE;
    }
    const was = e.targetable;
    const events = sim.step().events;
    const unseen = !was && !e.targetable;
    for (const event of events) heard.hear(event, (id) => id === e.id, (id) => id === e.id && unseen);
  }
  return heard.both();
}

/** The first fight of the data that is no lord's and not its level's last (a last boss's death ends the level). */
function middleFight(): { level: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const at = lv.fights.findIndex((x, i) => x.lord !== true && i < lv.fights.length - 1);
      if (at >= 0) return { level: `LA${land.number}.${lv.level}` as LevelId, fight: at };
    }
  }
  throw new Error('the data holds no fight of a middle boss before a level\'s last');
}

/**
 * The boss's sender: the first fight of a middle boss in the data, begun as the bosses' own ridden fights are
 * (the wave's clock one tick before it, the fights before it told done). A Bleed and a Burn are laid on its
 * body once, when it is a target in its fight, and the ride goes on for their whole time.
 */
export function bossRides(): TickRide[] {
  rideBegun();
  const where = middleFight();
  const of: RunStart = { ...start, level: where.level, firstRun: false };
  const modules: Modules = { ...buildModules(), weapons: bare() };
  const sim = createSim(of, SEED, 'computer', modules);
  const state = sim.state;
  const row = data.level(where.level);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(SEED);
  const heard = new Heard('boss', of);
  const slots: Record<Dot, Slot> = { bleed: slotOf(sim, WEAPON.bleed), burn: slotOf(sim, WEAPON.burn) };
  const cap = ticksOf(row.lengthS);
  let body = -1;
  let ends = -1;
  for (let steps = 0; steps < cap && state.run.end === null && (ends < 0 || state.clock.tick < ends); steps++) {
    if (state.build.weapons.length > 0) throw new Error('the knight carries a weapon on a ride of ticks alone');
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    if (body < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight' && state.run.overlay === null) {
      const b = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
      if (b !== undefined && b.targetable) {
        for (const dot of DOTS) lay(sim, slots[dot], dot, b);
        body = b.id;
        ends = state.clock.tick + WHOLE_LIFE;
      }
    }
    for (const event of sim.step(rider.inputs(state)).events) heard.hear(event, (id) => id === body);
  }
  if (body < 0) throw new Error(`${where.level}, fight ${where.fight}: its body was no target in ${cap} steps`);
  return heard.both();
}

/**
 * The lords' sender: the first lord of the data at his lock (tests/sim/boss/lords/union-ride.ts, lordRide: the
 * real loop, the knight's weapons taken away once the lord is a target). A Bleed and a Burn are laid on him
 * once and the ride goes on for their whole time.
 */
export function lordRides(): TickRide[] {
  rideBegun();
  const land = LANDS[0];
  if (land === undefined) throw new Error('the data holds no lord');
  const r = lordRide(land, 1);
  const of: RunStart = { ...start, level: `LA${land}.10` as LevelId, firstRun: false };
  const heard = new Heard('lords', of);
  // The way to his lock is heard and not counted: the knight's own weapon struck on it.
  const before = r.events.length;
  for (const event of r.events) heard.hear(event, () => false);
  const body = r.body().id;
  for (const dot of DOTS) lay(r.sim, r.slot, dot, r.body());
  for (let i = 0; i < WHOLE_LIFE; i++) r.step();
  for (const event of r.events.slice(before)) heard.hear(event, (id) => id === body);
  return heard.both();
}
