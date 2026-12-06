// A ride of the first level inside the real loop (src/sim/loop/) with every real module of the registry
// (enemies, director, rider, field, boss, cards, chests, weapons), in which one weapon or one fusion is owned from the
// start, to the first fight and one checkpoint's time into it. The rider is the integration bed's
// (tests/sim/integration/bed.ts) up to the fight; in the fight he rides at the boss, so that a weapon of
// short reach comes to strike it. No number of the game is typed here; ORDER is the one number of the test.
import { settingNumber } from '../../../src/data/index';
import { appendFileSync } from 'node:fs';
import { expect } from 'vitest';
import { makeFixture } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { STEER_GRID, buildModules, checkReplay, createSim } from '../../../src/sim/index';
import type { InputBody, Modules, Slot, State, WeaponsModule } from '../../../src/sim/index';
import { weapons } from '../../../src/sim/weapons/index';
import { BED_SEEDS, EveryTickRider, data, level, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { BED_VIEW, checkRows, fusionRow } from './helper';
import type { CheckRow, Form } from './helper';

/**
 * PICK (the lead's mail of this job: "the damage it deals by the stats against its check row's order of
 * size"): an order of size is read as a factor of ten either side of the check's row.
 */
export const ORDER = 10;
export const RANK_CAP = settingNumber('rank_cap');
const SEED = BED_SEEDS[0];
/** The one weapon whose own facts the ride counts (Ride.curse). */
const CURSE = 'blight_curse';

/**
 * Whether the real enemies note a death in state.departed (the contract's revision 1), which is where the
 * Blight Curse reads a death across a tick: a body of the level is put on the field of a fixture and killed
 * through the real enemies.kill.
 */
export function enemiesNoteDepartures(): boolean {
  const modules = buildModules();
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { enemies: modules.enemies } });
  const body = taughtBodies(data, level)[0]!.id;
  const e = modules.enemies.spawn(fx.state, fx.ctx, { body, form: 'regular', pos: { ...fx.state.rider.pos }, hpMult: 1, hp: null, slot: -1 });
  modules.enemies.kill(fx.state, fx.ctx, e.id, null);
  return fx.state.departed.some((d) => d.enemyId === e.id);
}

/**
 * A ride asked for apart from its replay: every ride of the weapons' is, so that the ride and its replay are a
 * test apiece, each within the test's own limit (a split is a change of the time's bound, not of an ask).
 */
export const SPLIT = true;

/**
 * A ride asked for with the rider kept whole (the lead's ruling by mail, Dec 4, 2026, 5:53 AM MT: "your ride
 * keeps the rider whole (as land-rules-ride does), since the test asks the weapon's damage and not the bed
 * rider's life"). The bed's rider does not dodge: whether he lives to the fight hangs on how the enemies
 * come at him, which is no weapon's rule (the enemies' agent's mail of Dec 4, 2026, 5:52 AM MT: an elite
 * that enters by a side landed its Heavy Cleave thrice and the boss's second Giant Hook ended the Stormward's
 * ride). Every hit still lands as it would: its event, its timers and its count stand; the health alone is
 * made whole again on every tick.
 */
export const WHOLE = true;

/**
 * The real weapons, with one more weapon in the build from the start. With `whole`, the rider's health is
 * made whole again on every tick, here in the module's own step (the loop's step 7) and not from outside the
 * loop, so that the replay, which plays the inputs again through these same modules, does the same.
 */
function carrying(item: string, rank: number, form: Form, whole: boolean): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      const slot: Slot = { item, rank, form, since: state.clock.tick, own: {} };
      state.build.weapons.push(slot);
      weapons.rebuild(state, ctx);
    },
    fire(state, ctx) {
      if (whole) state.rider.hp = state.rider.maxHp;
      weapons.fire(state, ctx);
    },
  };
}

/**
 * The rider of these rides: the bed's every-tick rider (he wanders and turns away from the bodies near him,
 * and answers every hand, chest and prompt), but in a fight he rides straight at the boss.
 */
class ToTheBoss implements BedRider {
  private readonly bed: EveryTickRider;

  constructor(seed: number) {
    this.bed = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    const boss = state.boss?.stage === 'fight' ? state.enemies.find((e) => e.id === state.boss!.enemyId) : undefined;
    if (state.run.overlay !== null || boss === undefined) return this.bed.inputs(state);
    const dx = boss.pos.x - state.rider.pos.x;
    const dy = boss.pos.y - state.rider.pos.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= 0) return [];
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
  }
}

interface Thread { taken: number[]; nextAt: number; pest: boolean }
interface Mark { id: number }

/** What the replay's check told: whether it plays again equal, the first difference, the checkpoints of the file. */
export interface Replayed { equal: boolean; difference: unknown; checkpoints: number }

export interface Ride {
  threw: string | null;
  /** The world tick the first fight began at (-1: never), and the tick the ride stopped at. */
  fightAt: number; endTick: number;
  /** How the run ended, if it did before the ride stopped. */
  route: string | null;
  slots: number;
  /** The weapon's rank at the end. */
  rank: number;
  /** The damage the stats count for the weapon: in all, and in the fight; the damage the events tell it dealt to the boss. */
  dealt: number; dealtInFight: number; toBoss: number;
  /** The rider's health at the end, and the hits that landed on him (riderHit) over the ride. */
  hp: number; hits: number;
  /** The damage the events tell for the weapon (enemyHit), and the whole seconds in which it dealt any. */
  told: number; activeSeconds: number;
  /** Damage a second: over the whole ride, and over the seconds in which it dealt any. */
  perSecond: number; perActiveSecond: number;
  /** The check's rows of the weapon at the start and at the end of the ride. */
  startRow: CheckRow; endRow: CheckRow;
  replay: Replayed | null;
  /**
   * The replay's check where it is still owed: a ride asked for apart from its replay (`split`) gives it here,
   * for a test of its own to run; null once it is run, where the ride threw, and in a ride that is not split.
   */
  again: (() => Replayed) | null;
  /** The Blight Curse's own facts (zero for the others). */
  curse: {
    /** Pestilence bursts born, those born of a body the events told killed, of a boss, and of neither. */
    bursts: number; ofKilled: number; ofBoss: number; ofNeither: number;
    /** Cursed bodies that left without a death: at a field clearing, and at any other time. */
    clearedCursed: number; removedCursed: number;
    /** The field clearings seen, and the bodies they removed. */
    clearings: number; cleared: number;
  };
}

/**
 * Ride the first level with `item` owned from the start, to the first fight and a checkpoint's time into it.
 * The replay is checked at once, or, in a `split` ride, when the test calls the ride's `again` (a ride among a
 * crowd and its replay each take the machine about as long: apart, each stands within a test's own limit).
 * With `whole` the rider's health is made whole again on every tick (WHOLE).
 */
export function ride(item: string, rank: number, form: Form, split = false, whole = false): Ride {
  const modules: Modules = { ...buildModules(), weapons: carrying(item, rank, form, whole) };
  const sim = createSim({ ...start, fieldZoomStart: BED_VIEW }, SEED, 'computer', modules);
  const rider = new ToTheBoss(SEED);
  const state = sim.state;
  // A fusion has one row of the check (the fusions' own table); a weapon its ranks and its evolved row.
  const rows = form === 'fusion' ? [fusionRow(item)] : checkRows(item);
  const rowOf = (r: number, f: Form) => (f === 'fusion' ? rows[0]! : f === 'evolved' ? rows.at(-1)! : rows[r - 1]!);
  const into = sim.ctx.ticks(settingNumber('run_checkpoint_s'));
  // No ride is longer than the level's own length in steps, twice over (the hands hold the world still).
  const cap = sim.ctx.ticks(level.lengthS) + sim.ctx.ticks(level.lengthS);
  const slot = () => state.build.weapons.find((w) => w.item === item);

  const out: Ride = {
    threw: null, fightAt: -1, endTick: 0, route: null, slots: 0, rank, dealt: 0, dealtInFight: 0, toBoss: 0, hp: 0, hits: 0, told: 0, activeSeconds: 0,
    perSecond: 0, perActiveSecond: 0, startRow: rowOf(rank, form), endRow: rowOf(rank, form), replay: null, again: null,
    curse: { bursts: 0, ofKilled: 0, ofBoss: 0, ofNeither: 0, clearedCursed: 0, removedCursed: 0, clearings: 0, cleared: 0 },
  };
  const killed = new Set<number>();
  const bosses = new Set<number>();
  const seenBursts = new Set<string>();
  const active = new Set<number>();
  let atFight = 0;
  try {
    for (let steps = 0; steps < cap && state.run.end === null; steps++) {
      // The Curse's own list: another weapon may keep a `marks` of another shape (The Wild Hunt).
      const marksBefore = item === CURSE ? ((slot()?.own['marks'] ?? []) as unknown as Mark[]).map((m) => m.id) : [];
      for (const e of state.enemies) if (e.owner === 'boss' && e.form !== 'helper') bosses.add(e.id);
      const report = sim.step(rider.inputs(state));
      let clearing = false;
      for (const e of report.events) {
        if (e.type === 'enemyKilled') killed.add(e.id);
        if (e.type === 'riderHit') out.hits += 1;
        if (e.type === 'enemyHit' && e.weapon === item) {
          out.told += e.amount;
          if (bosses.has(e.id)) out.toBoss += e.amount;
          active.add(Math.floor(state.clock.tick / data.stepHz));
        }
        if (e.type === 'fieldCleared') {
          clearing = true;
          out.curse.clearings += 1;
          out.curse.cleared += e.removed;
        }
      }
      for (const e of state.enemies) if (e.owner === 'boss' && e.form !== 'helper') bosses.add(e.id);
      // A cursed body that is in the list no more and was never told killed left without a death.
      const here = new Set(state.enemies.map((e) => e.id));
      for (const id of marksBefore) {
        if (here.has(id) || killed.has(id)) continue;
        if (clearing) out.curse.clearedCursed += 1;
        else out.curse.removedCursed += 1;
      }
      for (const t of (item === CURSE ? slot()?.own['threads'] ?? [] : []) as unknown as Thread[]) {
        if (!t.pest) continue;
        // A burst is known by the body it was born of and the tick of its first strike.
        const from = t.taken[0]!;
        const key = `${from}:${t.taken.length}:${t.nextAt}`;
        if (t.taken.length > 1 || seenBursts.has(key)) continue;
        seenBursts.add(key);
        out.curse.bursts += 1;
        if (bosses.has(from)) out.curse.ofBoss += 1;
        else if (killed.has(from)) out.curse.ofKilled += 1;
        else out.curse.ofNeither += 1;
      }
      if (out.fightAt < 0 && state.boss?.stage === 'fight') {
        out.fightAt = state.clock.tick;
        atFight = state.stats.damageByWeapon[item] ?? 0;
      }
      if (out.fightAt >= 0 && state.clock.tick >= out.fightAt + into) break;
    }
  } catch (error) {
    out.threw = (error as Error).stack ?? (error as Error).message;
  }
  out.endTick = state.clock.tick;
  out.hp = state.rider.hp;
  out.route = state.run.end?.route ?? null;
  out.slots = state.build.weapons.length;
  const held = slot();
  if (held) {
    out.rank = held.rank;
    out.endRow = rowOf(held.rank, held.form as Form);
  }
  out.dealt = state.stats.damageByWeapon[item] ?? 0;
  out.dealtInFight = out.fightAt >= 0 ? out.dealt - atFight : 0;
  out.activeSeconds = active.size;
  out.perSecond = out.dealt / (out.endTick / data.stepHz);
  out.perActiveSecond = active.size > 0 ? out.dealt / active.size : 0;
  // The facts of the ride, kept for a report when a file is named for them: told once, after the replay.
  const facts = process.env['RIDE_FACTS'];
  const tell = (): void => {
    if (facts) appendFileSync(facts, `${line(item, form, out)}\n`);
  };
  const again = (): Replayed => {
    const file = sim.replay();
    const check = checkReplay(file, modules);
    const told: Replayed = { equal: check.equal, difference: check.difference, checkpoints: file.checkpoints.length };
    out.replay = told;
    out.again = null;
    tell();
    return told;
  };
  if (out.threw !== null) tell();
  else if (split) out.again = again;
  else again();
  return out;
}

/**
 * The replay's test of a split ride: the ride came back and did not throw, so its replay is owed; it is run
 * here, and plays again equal, checkpoint by checkpoint.
 */
export function replayed(r: Ride | null): void {
  expect(r).not.toBeNull();
  const rode = r!;
  expect(rode.threw).toBeNull();
  expect(rode.again).not.toBeNull();
  rode.again!();
  expect(rode.replay).not.toBeNull();
  expect(rode.replay!.checkpoints).toBeGreaterThan(0);
  expect(rode.replay!.difference).toBeNull();
  expect(rode.replay!.equal).toBe(true);
}

/** One line of a ride's facts, for the report of the test. */
export function line(item: string, form: Form, r: Ride): string {
  return [
    `${item} ${form}: fight at tick ${r.fightAt}, stopped at ${r.endTick}${r.route ? ` (${r.route})` : ''}; rank ${r.rank}, ${r.slots} weapons`,
    `dealt ${r.dealt.toFixed(1)} (in the fight ${r.dealtInFight.toFixed(1)}, to the boss ${r.toBoss.toFixed(1)}); rider's health ${r.hp.toFixed(1)}, hits on him ${r.hits}; a second ${r.perSecond.toFixed(2)}, an active second ${r.perActiveSecond.toFixed(2)} of ${r.activeSeconds}`,
    `rows ${r.startRow.label} ${r.startRow.one}/${r.startRow.crowd} to ${r.endRow.label} ${r.endRow.one}/${r.endRow.crowd}`,
    `replay ${r.replay ? `${r.replay.equal} at ${r.replay.checkpoints} checkpoints` : 'not run'}`,
    `curse ${JSON.stringify(r.curse)}`,
  ].join('; ');
}

