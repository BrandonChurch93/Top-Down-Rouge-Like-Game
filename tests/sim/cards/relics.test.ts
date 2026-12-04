// PHASE 2, E1: a test a relic (the twelve of game-plan/GAME-PLAN-systems.md l.196 to l.209), each proving its
// effect WHOLE against the plan's line: the relic is taken as a card gives it (cards.grant, the one call of a
// hand's pick and of a chest's rank place), the weapons write build.derived by the stat order
// (game-plan/BALANCE-build.md l.28 to l.43), and the effect is read where it lands in play: in the hits the
// real weapons send, in the real rider's health, speed and wounds, in what the real field pulls in, in the
// experience the cards credit, in the chest the real chests drop. Every rank of every row of the relic table
// (BALANCE-build.md l.9 to l.22) is ridden.
//
// No number of the game is typed: a bonus is the relic's own row in the data, a cap its named setting, a
// weapon's hit its own row, the odds and the crit chance of Gambler's Bones the plan's printed table
// (BALANCE-build.md l.64 to l.71). What is the test's own is said where it stands (a spacing, a count of
// cycles, a guard of a loop).
import { describe, expect, it, vi } from 'vitest';
import { bossChestOddsFromLevel, catalogue, fusions, settingColumns, settingNumber, settingNumbers } from '../../../src/data/index';
import type { RelicId, SettingName } from '../../../src/data/index';
import { STEER_GRID, makeFixture, stepSeconds, stubEnemies, ticksOf } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyHit, Fixture, FixtureOptions, SimEvent, WeaponShape } from '../../../src/sim/contract/index';
import { buildModules } from '../../../src/sim/index';
import { RELIC_IDS, WEAPON_IDS, fusionParents } from '../../../src/sim/cards/pool';
import { SKIP_SOURCE } from '../../../src/sim/cards/index';
import { xpNeed } from '../../../src/sim/cards/xp';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { cap, chestOf, firstRank, numbersIn, planTable } from './helpers';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the plan's carried tables or kept outputs: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

// ---------------------------------------------------------------------------------------------------
// The ride of a relic: the registry of the game, with an enemies module that only notes the hits it is sent.

interface Landed extends EnemyHit { tick: number }
interface Ride extends Fixture { hits: Landed[] }

/** The two weapons the relics are read through: the plan's table of which stat changes which weapon (BALANCE-weapons.md l.1218). */
const BOW: DataId = 'longbow';
const SWORD: DataId = 'greatsword';

/** The ranks of a relic's row: \"Rank 1\" to the rank cap. */
const RANKS = Array.from({ length: cap() }, (_, i) => i + firstRank());
/** The first place of a list that holds a value a rank. */
const AT_FIRST = 0;

/** A guard of the test's own loops against an endless one; no number of the game. */
const GUARD_TICKS = 4096;
/** The cycles of a weapon a test watches, and the long watch of the crit rolls; the test's own counts. */
const CYCLES = 4;
const CRIT_CYCLES = 256;
/** The fine grid a reach is measured on, in L: the test's own, a binary share so that no place sits on an edge by rounding. */
const FINE = 1 / 64;
/** The chests dropped for the odds; the test's own count. */
const DROPS = 64;

/**
 * A run at tick 0 with every module of the game real but the enemies, which note each hit. The knight carries
 * `weapon` alone at its first rank; the relic is then given `rank` times by cards.grant, as a card gives it.
 */
function ride(weapon: DataId, relic: RelicId | null, rank: number, options: FixtureOptions = {}): Ride {
  const hits: Landed[] = [];
  const f = makeFixture({
    ...options,
    modules: {
      ...buildModules(),
      enemies: {
        ...stubEnemies,
        damage(state, _ctx, hit) {
          hits.push({ ...hit, tick: state.clock.tick });
          return { dealt: hit.amount, killed: false };
        },
      },
    },
  });
  // A fusion stands in its slot as a fusion, at the last rank (its parents' rank when they are fused).
  const fused = fusions[weapon] !== undefined;
  f.state.build.weapons = [{ item: weapon, rank: fused ? RANKS.at(-1)! : firstRank(), form: fused ? 'fusion' : 'base', since: f.state.clock.tick, own: {} }];
  f.state.build.relics = [];
  f.modules.weapons.rebuild(f.state, f.ctx);
  if (relic !== null) for (let i = 0; i < rank; i++) f.modules.cards.grant(f.state, f.ctx, relic);
  expect(f.state.build.relics.map((s) => [s.item, s.rank])).toEqual(relic === null || rank === 0 ? [] : [[relic, rank]]);
  return { ...f, hits };
}

/** The total bonus of a relic at a rank: its row in the data, by the column the plan heads \"Rank n\"; the part of a row of several. */
function bonus(relic: RelicId, rank: number, part = 0): number {
  const cell = settingColumns(relic)[`Rank ${rank}`];
  const value = Array.isArray(cell) ? cell[part] : cell;
  if (typeof value !== 'number') throw new Error(`The row ${relic} holds no number at rank ${rank}, part ${part}`);
  return value;
}
/** A percentage of the plan as a share. */
const share = (percent: number) => percent / PERCENT;
/** The scalar of a percentage relic under its cap: min(cap, 1 + bonus), as every row of the stat order writes it. */
const scalar = (relic: RelicId, rank: number, capName: SettingName) => Math.min(settingNumber(capName), 1 + share(bonus(relic, rank)));

/** A still body that cannot die, at an offset from the knight. Its sizes are the stub's: none. */
function still(f: Fixture, dx: number, dy: number): Enemy {
  const at = f.state.rider.pos;
  return f.modules.enemies.spawn(f.state, f.ctx, { body: 'still_target', form: 'regular', pos: { x: at.x + dx, y: at.y + dy }, hpMult: 1, hp: Number.MAX_SAFE_INTEGER, slot: -1 });
}

/** Step 7 alone for one tick: the weapons fire, the clock goes on. */
function fireTick(f: Ride): void {
  f.modules.weapons.fire(f.state, f.ctx);
  f.state.clock.tick += 1;
}
/** Step 7 alone, tick by tick, until the first hit is sent. */
function fireToFirstHit(f: Ride): void {
  for (let i = 0; i < GUARD_TICKS && f.hits.length === 0; i++) fireTick(f);
}
function fireFor(f: Ride, ticks: number): void {
  for (let i = 0; i < ticks; i++) fireTick(f);
}
/** The weapon's own hits (a mutation's are another's). */
const own = (f: Ride, weapon: DataId) => f.hits.filter((h) => h.weapon === weapon);
/** The Longbow's first-rank row. */
const bowRow = (name: SettingName) => settingNumbers(name)[AT_FIRST]!;
const bowPeriodTicks = () => ticksOf(bowRow('w_longbow_cooldown_s'));
/** A place the bow aims at and its arrow reaches: inside the aim's reach and the arrow's range. */
const inBowReach = () => Math.min(settingNumber('aim_reach_nearest_L'), settingNumber('w_longbow_range_L')) - settingNumber('w_longbow_arrow_radius_L');

/** Every relic that has its test here; the last test holds the list against the plan's twelve. */
const PROVEN = new Set<DataId>();
function relic(id: RelicId, tests: () => void): void {
  PROVEN.add(id);
  describe(`${id}: ${unitOf(id)}`, tests);
}
function unitOf(id: RelicId): string {
  // The plan's own words for the effect: the column \"Unit and effect\" of the relic table (BALANCE-build.md l.9).
  const table = planTable('BALANCE-build', (t) => t.header.includes('Unit and effect'));
  const row = table.rows.find((r) => r[0]!.includes(`\`${id}\``));
  if (!row) throw new Error(`The relic table holds no row ${id}`);
  return row[table.header.indexOf('Unit and effect')]!;
}

// ---------------------------------------------------------------------------------------------------

relic('relic_whetstone', () => {
  // BALANCE-build.md l.34: D = row_hit x (1 + p_damage + Whetstone), under damage_mult_cap.
  it.each(RANKS)('rank %i: the Longbow\'s arrow lands the row\'s hit times one and the relic\'s share', (rank) => {
    const first = (f: Ride) => { still(f, inBowReach(), 0); fireFor(f, bowPeriodTicks() * CYCLES); return own(f, BOW).filter((h) => !h.crit)[0]!.amount; };
    const plain = first(ride(BOW, null, 0));
    expect(plain).toBe(bowRow('w_longbow_damage'));
    const mult = scalar('relic_whetstone', rank, 'damage_mult_cap');
    expect(mult).toBeGreaterThan(1);
    expect(first(ride(BOW, 'relic_whetstone', rank))).toBeCloseTo(plain * mult, 9);
  });
});

relic('relic_hourglass', () => {
  // BALANCE-build.md l.35: period = max(cooldown_min_s, row_period / (1 + p_attack_speed + Hourglass)): a rate, not a share off the timer.
  const gaps = (f: Ride) => {
    still(f, inBowReach(), 0);
    fireFor(f, bowPeriodTicks() * (CYCLES + 1));
    const ticks = own(f, BOW).map((h) => h.tick);
    return ticks.slice(1).map((t, i) => t - ticks[i]!);
  };
  const periodOf = (rank: number) => Math.max(settingNumber('cooldown_min_s'), bowRow('w_longbow_cooldown_s') / (1 + (rank === 0 ? 0 : share(bonus('relic_hourglass', rank)))));
  it.each([0, ...RANKS])('rank %i: the Longbow looses once every row period over the rate, to the tick', (rank) => {
    const got = gaps(ride(BOW, rank === 0 ? null : 'relic_hourglass', rank));
    expect(got.length).toBeGreaterThanOrEqual(CYCLES - 1);
    // An event falls on the first tick at or after its time (BALANCE-build.md l.47): every gap is within one tick of the period.
    for (const gap of got) expect(Math.abs(gap * stepSeconds() - periodOf(rank))).toBeLessThan(stepSeconds());
  });
  it('each rank looses sooner than the rank before it', () => {
    const mean = (rank: number) => { const g = gaps(ride(BOW, rank === 0 ? null : 'relic_hourglass', rank)); return g.reduce((a, b) => a + b, 0) / g.length; };
    const all = [0, ...RANKS].map(mean);
    for (let i = 1; i < all.length; i++) expect(all[i]!).toBeLessThan(all[i - 1]!);
  });
});

relic('relic_grimoire', () => {
  // BALANCE-build.md l.36: scaled_length = base_length x min(area_mult_cap, 1 + p_area + Grimoire); the Greatsword's radius opts in (BALANCE-weapons.md l.1220).
  /** The farthest still body the Greatsword's first cut reaches, on a line of bodies a fine step apart: the radius, to one step. */
  const reach = (f: Ride) => {
    const far = Math.round(settingNumber('aim_reach_nearest_L') / FINE);
    const bodies = Array.from({ length: far }, (_, i) => still(f, (i + 1) * FINE, 0));
    fireToFirstHit(f);
    const hit = new Set(f.hits.map((h) => h.enemyId));
    const reached = bodies.filter((b) => hit.has(b.id));
    // A circle: every body nearer than the farthest is cut too.
    expect(reached.length).toBe(bodies.findIndex((b) => !hit.has(b.id)));
    return reached.length * FINE;
  };
  const plain = reach(ride(SWORD, null, 0));
  it.each(RANKS)('rank %i: the Greatsword\'s cut reaches the radius times one and the relic\'s share', (rank) => {
    const mult = scalar('relic_grimoire', rank, 'area_mult_cap');
    expect(mult).toBeGreaterThan(1);
    const got = reach(ride(SWORD, 'relic_grimoire', rank));
    // The plain radius lies in [plain, plain + FINE); so the scaled one lies in [plain x mult, (plain + FINE) x mult).
    expect(got).toBeGreaterThan(plain * mult - FINE);
    expect(got).toBeLessThanOrEqual((plain + FINE) * mult);
    expect(got).toBeGreaterThan(plain);
  });
});

relic('relic_fletching', () => {
  // BALANCE-build.md l.37: flight_speed = row_speed x (1 + Fletching speed), under projectile_speed_mult_cap; the bonus never lengthens a fixed range.
  const range = settingNumber('w_longbow_range_L');
  /** The tick the first arrow reaches a body at the far end of the bow's reach; a second body past the range, in the arrow's line. */
  const flight = (f: Ride) => {
    const near = still(f, inBowReach(), 0);
    // Past the range by as much as the range is past the aim's reach: the arrow that pierces the near body flies on at it.
    const past = still(f, range + (range - settingNumber('aim_reach_nearest_L')), 0);
    fireFor(f, bowPeriodTicks() * CYCLES);
    return { at: own(f, BOW).find((h) => h.enemyId === near.id)!.tick, past: own(f, BOW).filter((h) => h.enemyId === past.id).length };
  };
  const plain = flight(ride(BOW, null, 0));
  it.each(RANKS)('rank %i: the arrow is there sooner by the row\'s speed times one and the relic\'s share, and flies no farther', (rank) => {
    const mult = scalar('relic_fletching', rank, 'projectile_speed_mult_cap');
    expect(mult).toBeGreaterThan(1);
    const got = flight(ride(BOW, 'relic_fletching', rank));
    // The windup is the same (Fletching moves no cooldown), so the ticks won are the flight's alone: the way to
    // the body's edge over the step of a tick, each flight ending on the first tick at or after its time.
    const way = inBowReach() - settingNumber('w_longbow_arrow_radius_L');
    const ticks = (m: number) => way / (bowRow('w_longbow_speed_L_s') * m * stepSeconds());
    const won = ticks(1) - ticks(mult);
    expect(won).toBeGreaterThan(1);
    expect(Math.abs(plain.at - got.at - won)).toBeLessThanOrEqual(1);
    expect(got.at).toBeLessThan(plain.at);
    expect(got.past).toBe(0);
    expect(plain.past).toBe(0);
  });
  it('rank by rank the arrow is there no later, and sooner at the cap than at the first rank (BALANCE-build.md l.24: ranks 2 and 4 still give faster flight)', () => {
    const at = RANKS.map((rank) => flight(ride(BOW, 'relic_fletching', rank)).at);
    for (let i = 1; i < at.length; i++) expect(at[i]!).toBeLessThanOrEqual(at[i - 1]!);
    expect(at[at.length - 1]!).toBeLessThan(at[0]!);
  });

  // BALANCE-build.md l.38: pierce = row_pierce + min(extra_pierce_cap, Fletching pierce) for a finite-pierce projectile.
  /** The foes one arrow passes: bodies in a file behind the nearest, more of them than any arrow of the plan may hit. */
  const passed = (f: Ride) => {
    const file = 1 + Math.max(...settingNumbers('w_longbow_pierce')) + settingNumber('extra_pierce_cap') + 1;
    const from = inBowReach() / 2;
    for (let i = 0; i < file; i++) still(f, from + i * (inBowReach() - from) / file, 0);
    fireFor(f, bowPeriodTicks() * CYCLES);
    return new Set(own(f, BOW).map((h) => h.enemyId)).size;
  };
  it.each(RANKS)('rank %i: one arrow hits one foe, the row\'s pierce more, and the relic\'s pierce more again', (rank) => {
    const plain = passed(ride(BOW, null, 0));
    expect(plain).toBe(1 + bowRow('w_longbow_pierce'));
    const more = Math.min(settingNumber('extra_pierce_cap'), bonus('relic_fletching', rank, 1));
    expect(more).toBeGreaterThan(0);
    expect(passed(ride(BOW, 'relic_fletching', rank))).toBe(plain + more);
  });
});

relic('relic_quiver', () => {
  // BALANCE-build.md l.38: count = row_count + min(extra_projectile_cap, Quiver); l.24: the bonus rounds deal
  // quiver_extra_hit_share of the primary's hit, and on one target quiver_extra_same_target_cap Quiver hit a cycle.
  const extraOf = (rank: number) => Math.min(settingNumber('extra_projectile_cap'), bonus('relic_quiver', rank));
  const shareOf = (rank: number) => share(settingNumbers('quiver_extra_hit_share')[rank - firstRank()]!);
  /** The hits of the first shot: from the first hit to one row period on (Quiver moves no cooldown). */
  const firstShot = (f: Ride) => {
    fireFor(f, bowPeriodTicks() * CYCLES);
    const hits = own(f, BOW);
    return hits.filter((h) => h.tick < hits[0]!.tick + bowPeriodTicks());
  };
  /** As many bodies as the most arrows of a shot and one more, each alone on its own bearing and each a little farther: the arrows take them nearest first. */
  const spread = (f: Ride) => {
    const bodies = bowRow('w_longbow_count') + settingNumber('extra_projectile_cap') + 1;
    const turn = Math.PI / bodies;
    const from = inBowReach() / 2;
    return Array.from({ length: bodies }, (_, i) => {
      const d = from + i * FINE;
      return still(f, d * Math.cos(i * turn), d * Math.sin(i * turn));
    });
  };
  it.each(RANKS)('rank %i: a shot looses the row\'s arrows and the relic\'s more, each bonus arrow at its rank\'s share of the hit', (rank) => {
    const plain = ride(BOW, null, 0);
    spread(plain);
    expect(firstShot(plain).length).toBe(bowRow('w_longbow_count'));
    const f = ride(BOW, 'relic_quiver', rank);
    const bodies = spread(f);
    const shot = firstShot(f);
    expect(shot.length).toBe(bowRow('w_longbow_count') + extraOf(rank));
    // The primary at the nearest, whole; each bonus arrow at the next nearest in turn, at the share.
    const whole = bowRow('w_longbow_damage');
    const amounts = shot.filter((h) => !h.crit);
    expect(amounts.length).toBeGreaterThan(0);
    for (const h of amounts) expect(h.amount).toBeCloseTo(h.enemyId === bodies[0]!.id ? whole : whole * shareOf(rank), 9);
    expect(shot.map((h) => h.enemyId).sort()).toEqual(bodies.slice(0, shot.length).map((b) => b.id).sort());
  });
  it.each(RANKS)('rank %i: on a lone foe one bonus arrow of a shot hits and the others do not', (rank) => {
    const f = ride(BOW, 'relic_quiver', rank);
    still(f, inBowReach() / 2, 0);
    const shot = firstShot(f);
    expect(shot.length).toBe(bowRow('w_longbow_count') + settingNumber('quiver_extra_same_target_cap'));
    const total = shot.filter((h) => !h.crit).map((h) => h.amount);
    for (const amount of total) expect([bowRow('w_longbow_damage'), bowRow('w_longbow_damage') * shareOf(rank)].some((x) => Math.abs(x - amount) < Number.EPSILON * x)).toBe(true);
  });
});

relic('relic_reliquary', () => {
  // BALANCE-build.md l.37: life = row_life x (1 + Reliquary) where marked eligible, under weapon_duration_mult_cap.
  it.each(RANKS)('rank %i: the stat order holds the duration: one and the relic\'s share', (rank) => {
    const f = ride(BOW, 'relic_reliquary', rank);
    const mult = scalar('relic_reliquary', rank, 'weapon_duration_mult_cap');
    expect(mult).toBeGreaterThan(1);
    expect(f.state.build.derived.durationMult).toBeCloseTo(mult, 12);
  });
  // The weapons a duration changes, by the plan's table (BALANCE-weapons.md l.1218, the column \"Duration (Reliquary)\").
  const table = planTable('BALANCE-weapons', (t) => t.header.includes('Duration (Reliquary)'));
  const column = table.header.indexOf('Duration (Reliquary)');
  const eligible = table.rows.filter((r) => r[column] !== 'no').map((r) => r[0]!);
  /**
   * Where the life the plan's table names is read in play, a weapon the table marks: the row that holds the
   * life in seconds at the first rank, the phase of the weapon's own shape (state.shapes) that the life is,
   * and whether the weapon wants a foe to begin at all. The plan's words for each are the table's cell.
   */
  const LIVES: Partial<Record<DataId, { seconds: () => number; phase: WeaponShape['phase']; foe: boolean }>> = {
    // "a snare that is not sprung vanishes after this; Duration lengthens it" (BALANCE-weapons.md l.619): no foe, so none springs.
    iron_snares: { seconds: () => settingNumber('w_snares_armed_s'), phase: 'armed', foe: false },
    // A stone flies for its life (BALANCE-weapons.md l.718 to l.721): no foe, so none ends at a last hit.
    rune_stones: { seconds: () => settingNumber('w_runestones_life_s'), phase: 'live', foe: false },
    // "holds when empty" (BALANCE-weapons.md l.939): a still foe, so a pool opens; "then ticks ... for its life" (l.141).
    plague_mire: { seconds: () => settingNumbers('w_mire_life_s')[AT_FIRST]!, phase: 'live', foe: true },
  };
  const idOf = (name: string): DataId => WEAPON_IDS.find((id) => shownName(id) === name)!;
  it('the plan gives a duration to weapons of the armoury alone, and each has its proof below', () => {
    expect(eligible.length).toBeGreaterThan(0);
    for (const name of eligible) {
      expect(idOf(name), `the plan's table names "${name}", which the armoury does not hold`).toBeDefined();
      expect(LIVES[idOf(name)], `the plan's table gives "${name}" a duration, and this file reads no life of it`).toBeDefined();
    }
    // No more is read here than the plan marks.
    expect(Object.keys(LIVES).sort()).toEqual(eligible.map(idOf).sort());
  });
  /**
   * The ticks the weapon's first thing on the ground or in the air stands in the phase its life is: the
   * weapon alone at its first rank, the knight still, step 7 alone; the thing is followed by its shape's id.
   */
  const lived = (weapon: DataId, rank: number, as: DataId = weapon): { ticks: number; f: Ride } => {
    const how = LIVES[as]!;
    const f = ride(weapon, rank === 0 ? null : 'relic_reliquary', rank);
    if (how.foe) still(f, settingNumber('aim_densest_grid_L'), 0);
    let first: number | undefined;
    let ticks = 0;
    for (let i = 0; i < GUARD_TICKS; i++) {
      fireTick(f);
      first ??= f.state.shapes.find((s) => s.weapon === weapon)?.id;
      if (first === undefined) continue;
      const mine = f.state.shapes.find((s) => s.id === first);
      if (mine === undefined) return { ticks, f };
      if (mine.phase === how.phase) ticks += 1;
    }
    throw new Error(`${weapon}: its first thing never ended within the test's guard`);
  };
  for (const name of eligible) {
    const cell = table.rows.find((r) => r[0] === name)![column]!;
    it.each([0, ...RANKS])(`${name}, rank %i: its ${cell} is the row's times one and the relic's share, to the tick`, (rank) => {
      const weapon = idOf(name);
      const seconds = LIVES[weapon]!.seconds();
      const mult = rank === 0 ? 1 : scalar('relic_reliquary', rank, 'weapon_duration_mult_cap');
      const { ticks, f } = lived(weapon, rank);
      // The relic is carried and nothing else of the build changes the life.
      expect(f.state.build.derived.durationMult).toBeCloseTo(mult, 12);
      // An event falls on the first tick at or after its time (BALANCE-build.md l.47): within one tick of the life.
      expect(ticks * stepSeconds()).toBeGreaterThanOrEqual(seconds * mult - Number.EPSILON * seconds * mult);
      expect(ticks * stepSeconds() - seconds * mult).toBeLessThan(stepSeconds());
      expect(ticks).toBe(f.ctx.ticks(seconds * mult));
    });
    it(`${name}: each rank's ${cell} is longer than the rank's before it`, () => {
      const all = [0, ...RANKS].map((rank) => lived(idOf(name), rank).ticks);
      for (let i = 1; i < all.length; i++) expect(all[i]!).toBeGreaterThan(all[i - 1]!);
    });
  }
  // "Fusions take the stats of the parent part they come from: ... Stormward Snares as Snares" (BALANCE-weapons.md
  // l.1239): a fusion of a parent the table gives a duration keeps that parent's life, and the relic lengthens
  // it as it lengthens the parent's. The fusions are the data's; the parent's life is read as the parent's is.
  const fusedOf = Object.keys(fusions).flatMap((fusion) => fusionParents(fusion)
    .filter((parent) => eligible.map(idOf).includes(parent))
    .map((parent) => ({ fusion: fusion as DataId, parent })));
  it('a fusion of the armoury has a parent the plan gives a duration, and its proof is below', () => {
    expect(fusedOf.length).toBeGreaterThan(0);
  });
  for (const { fusion, parent } of fusedOf) {
    const cell = table.rows.find((r) => idOf(r[0]!) === parent)![column]!;
    it.each([0, ...RANKS])(`${fusions[fusion]!.armoury['Shown name']} as ${shownName(parent)}, rank %i: its ${cell} is the parent's row's times one and the relic's share, to the tick`, (rank) => {
      const seconds = LIVES[parent]!.seconds();
      const mult = rank === 0 ? 1 : scalar('relic_reliquary', rank, 'weapon_duration_mult_cap');
      const { ticks, f } = lived(fusion, rank, parent);
      expect(f.state.build.weapons.map((w) => [w.item, w.form])).toEqual([[fusion, 'fusion']]);
      expect(f.state.build.derived.durationMult).toBeCloseTo(mult, 12);
      expect(ticks).toBe(f.ctx.ticks(seconds * mult));
      // The fusion's life is its parent's, to the tick, at every rank of the relic.
      expect(ticks).toBe(lived(parent, rank).ticks);
    });
    it(`${fusions[fusion]!.armoury['Shown name']}: each rank's ${cell} is longer than the rank's before it`, () => {
      const all = [0, ...RANKS].map((rank) => lived(fusion, rank, parent).ticks);
      for (let i = 1; i < all.length; i++) expect(all[i]!).toBeGreaterThan(all[i - 1]!);
    });
  }
});

relic('relic_barding', () => {
  // BALANCE-build.md l.41: after_armour = max(raw x armour_floor_share, raw - (p_armour + Barding)), the armour under armour_cap.
  const armourOf = (rank: number) => Math.min(settingNumber('armour_cap'), bonus('relic_barding', rank));
  const after = (raw: number, armour: number) => Math.max(raw * settingNumber('armour_floor_share'), raw - armour);
  it.each(RANKS)('rank %i: a Hit, a Heavy hit and a Graze each take so much less of the rider, never under the floor\'s share', (rank) => {
    for (const cls of ['Graze', 'Hit', 'Heavy'] as const) {
      const raw = settingNumber(cls.toLowerCase() as SettingName);
      const plain = ride(SWORD, null, 0);
      expect(plain.modules.rider.hurt(plain.state, plain.ctx, { class: cls, raw, attack: 'test-attack', from: -1, contact: false }).taken).toBe(raw);
      const f = ride(SWORD, 'relic_barding', rank);
      const hp = f.state.rider.hp;
      const got = f.modules.rider.hurt(f.state, f.ctx, { class: cls, raw, attack: 'test-attack', from: -1, contact: false });
      expect(got.landed).toBe(true);
      expect(got.taken).toBeCloseTo(after(raw, armourOf(rank)), 12);
      expect(got.taken).toBeLessThan(raw);
      expect(f.state.rider.hp).toBeCloseTo(hp - got.taken, 12);
    }
  });
  it.each(RANKS)('rank %i: a hit no greater than the armour still takes the floor\'s share of itself', (rank) => {
    const f = ride(SWORD, 'relic_barding', rank);
    const raw = armourOf(rank);
    expect(f.modules.rider.hurt(f.state, f.ctx, { class: 'Graze', raw, attack: 'test-attack', from: -1, contact: false }).taken).toBeCloseTo(raw * settingNumber('armour_floor_share'), 12);
  });
});

relic('relic_gilded_spurs', () => {
  // BALANCE-build.md l.39: speed = min(mount_speed_cap_L_s, knight_ride_speed_L_s x (1 + p_mount_speed + Gilded Spurs)).
  /** The way the real rider makes in one tick at full tilt, once he is up to speed. */
  const stride = (f: Ride) => {
    f.modules.rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: f.state.run.gateTick });
    let last = 0;
    for (let i = 0; i <= ticksOf(settingNumber('rider_accel_s')) + CYCLES; i++) {
      const from = f.state.rider.pos.x;
      f.state.clock.tick += 1;
      f.modules.rider.move(f.state, f.ctx);
      last = f.state.rider.pos.x - from;
    }
    return last;
  };
  it.each(RANKS)('rank %i: the knight rides the ride speed times one and the relic\'s share, under the cap', (rank) => {
    const base = settingNumber('knight_ride_speed_L_s');
    expect(stride(ride(SWORD, null, 0))).toBeCloseTo(base * stepSeconds(), 9);
    const speed = Math.min(settingNumber('mount_speed_cap_L_s'), base * (1 + share(bonus('relic_gilded_spurs', rank))));
    expect(speed).toBeGreaterThan(base);
    expect(stride(ride(SWORD, 'relic_gilded_spurs', rank))).toBeCloseTo(speed * stepSeconds(), 9);
  });
});

relic('relic_trolls_heart', () => {
  // BALANCE-build.md l.40: max_HP = knight_health x (1 + p_health + Heart max HP); regen = knight_regen_per_s + p_healing + Heart regen;
  // when max HP rises the current HP rises by the same delta; regen never exceeds missing HP.
  const maxOf = (rank: number) => settingNumber('knight_health') * Math.min(settingNumber('max_health_mult_cap'), 1 + share(bonus('relic_trolls_heart', rank)));
  const rateOf = (rank: number) => Math.min(settingNumber('regen_cap_per_s'), settingNumber('knight_regen_per_s') + bonus('relic_trolls_heart', rank, 1));
  const wound = (f: Ride) => f.modules.rider.hurt(f.state, f.ctx, { class: 'Heavy', raw: settingNumber('heavy'), attack: 'test-attack', from: -1, contact: false }).taken;
  const second = Math.round(1 / stepSeconds());
  it.each(RANKS)('rank %i: a wounded knight\'s maximum rises to the row\'s share and his health by the same', (rank) => {
    const f = ride(SWORD, null, 0);
    const taken = wound(f);
    expect(taken).toBeGreaterThan(0);
    const before = { hp: f.state.rider.hp, max: f.state.rider.maxHp };
    expect(before.max).toBe(settingNumber('knight_health'));
    for (let i = 0; i < rank; i++) f.modules.cards.grant(f.state, f.ctx, 'relic_trolls_heart');
    // Step 11 of the tick takes the rise.
    f.state.clock.tick += 1;
    f.modules.rider.regen(f.state, f.ctx);
    expect(f.state.rider.maxHp).toBeCloseTo(maxOf(rank), 9);
    expect(f.state.rider.maxHp).toBeGreaterThan(before.max);
    // The rise, and one tick of the relic's regeneration with it.
    expect(f.state.rider.hp).toBeCloseTo(before.hp + (maxOf(rank) - before.max) + rateOf(rank) * stepSeconds(), 9);
  });
  it.each(RANKS)('rank %i: the wound mends by the row\'s health a second, and no further than the maximum', (rank) => {
    const f = ride(SWORD, 'relic_trolls_heart', rank);
    f.state.clock.tick += 1;
    f.modules.rider.regen(f.state, f.ctx);
    expect(f.state.rider.hp).toBeCloseTo(maxOf(rank), 9);
    const plain = ride(SWORD, null, 0);
    wound(plain);
    const taken = wound(f);
    const hp = f.state.rider.hp;
    for (const r of [f, plain]) for (let i = 0; i < second; i++) { r.state.clock.tick += 1; r.modules.rider.regen(r.state, r.ctx); }
    expect(rateOf(rank)).toBeGreaterThan(settingNumber('knight_regen_per_s'));
    expect(rateOf(rank)).toBeLessThan(taken);
    expect(f.state.rider.hp - hp).toBeCloseTo(rateOf(rank), 9);
    // Without the relic a second mends what the knight's own regeneration gives.
    expect(plain.state.rider.hp).toBeCloseTo(settingNumber('knight_health') - settingNumber('heavy') + settingNumber('knight_regen_per_s'), 9);
    // Never past the maximum: a knight a hair under it is filled and no more.
    f.state.rider.hp = f.state.rider.maxHp - rateOf(rank) * stepSeconds() / 2;
    f.state.clock.tick += 1;
    f.modules.rider.regen(f.state, f.ctx);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
  });
});

relic('relic_lodestone', () => {
  // BALANCE-build.md l.42: pickup_radius = pickup_reach_L x min(pickup_range_mult_cap, 1 + p_pickup + Lodestone); for gems and gold only.
  const reachOf = (rank: number) => settingNumber('pickup_reach_L') * (rank === 0 ? 1 : scalar('relic_lodestone', rank, 'pickup_range_mult_cap'));
  it.each([0, ...RANKS])('rank %i: the real field pulls in every gem and every coin inside the reach times one and the relic\'s share, and none outside', (rank) => {
    const f = ride(SWORD, rank === 0 ? null : 'relic_lodestone', rank);
    const at = { ...f.state.rider.pos };
    // A file of gems to the right, a fine step apart, out past the widest reach of the plan; a file of coins to
    // the left, as many steps apart as keep them under the field's cap of gold on the ground (gold_pickup_field_cap).
    const far = Math.round(settingNumber('pickup_reach_L') * settingNumber('pickup_range_mult_cap') / FINE) + CYCLES;
    const wide = Math.ceil(far / settingNumber('gold_pickup_field_cap')) * FINE;
    for (let i = 1; i <= far; i++) f.modules.field.place(f.state, f.ctx, { kind: 'gem', pos: { x: at.x + i * FINE, y: at.y }, xp: xpNeed(firstRank()) });
    for (let i = 1; i * wide <= far * FINE; i++) f.modules.field.place(f.state, f.ctx, { kind: 'coin', pos: { x: at.x - i * wide, y: at.y }, gold: settingNumber('pouch'), line: 'pouch' });
    const lie = () => [...f.state.field.gems, ...f.state.field.coins].map((t) => ({ id: `${'xp' in t ? 'gem' : 'coin'}${t.id}`, x: t.pos.x }));
    const before = lie();
    f.state.clock.tick += 1;
    f.modules.field.collect(f.state, f.ctx);
    const after = new Map(lie().map((t) => [t.id, t.x]));
    // In reach: taken, or on its way to the knight. Out of reach: where it lay.
    const pulled = before.filter((t) => after.get(t.id) !== t.x);
    const left = before.filter((t) => after.get(t.id) === t.x);
    const reach = reachOf(rank);
    expect(pulled.length).toBeGreaterThan(0);
    expect(left.length).toBeGreaterThan(0);
    for (const t of pulled) expect(Math.abs(t.x - at.x)).toBeLessThanOrEqual(reach);
    for (const t of left) expect(Math.abs(t.x - at.x)).toBeGreaterThan(reach);
    // Gems and coins alike: every one of each file that lies inside.
    expect(pulled.filter((t) => t.id.startsWith('gem')).length).toBe(Math.floor(reach / FINE));
    expect(pulled.filter((t) => t.id.startsWith('coin')).length).toBe(Math.floor(reach / wide));
  });
});

relic('relic_scholars_crown', () => {
  // BALANCE-build.md l.43: XP = raw_gem_xp x (1 + p_xp + Crown) at collection, under xp_mult_cap; the row's unit: gems, including the fight's payout.
  const gained = (f: Ride) => (f.ctx.takeEvents() as SimEvent[]).filter((e): e is Extract<SimEvent, { type: 'xpGained' }> => e.type === 'xpGained');
  it.each(RANKS)('rank %i: a gem the real field collects and the fight\'s payout are credited at one and the relic\'s share; Skip\'s credit is not', (rank) => {
    const mult = scalar('relic_scholars_crown', rank, 'xp_mult_cap');
    expect(mult).toBeGreaterThan(1);
    const raw = xpNeed(firstRank());
    for (const [relicOf, m] of [[null, 1], ['relic_scholars_crown', mult]] as const) {
      const f = ride(SWORD, relicOf, relicOf === null ? 0 : rank);
      f.ctx.takeEvents();
      f.modules.field.place(f.state, f.ctx, { kind: 'gem', pos: { ...f.state.rider.pos }, xp: raw });
      f.state.clock.tick += 1;
      f.modules.field.collect(f.state, f.ctx);
      expect(gained(f).map((e) => [e.source, e.amount])).toEqual([['gem', raw * m]]);
      // Whole: the level it earns is the level of the credited experience, with the rest over.
      expect(f.state.xp.level).toBe(firstRank() + 1);
      expect(f.state.xp.current).toBeCloseTo(raw * m - xpNeed(firstRank()), 9);
      f.modules.cards.gainXp(f.state, f.ctx, raw, 'boss');
      expect(gained(f).map((e) => [e.source, e.amount])).toEqual([['boss', raw * m]]);
      // Exact-rules C5 (l.41): Skip's credit is the one source the Experience gain does not touch.
      f.modules.cards.gainXp(f.state, f.ctx, raw, SKIP_SOURCE);
      expect(gained(f).map((e) => [e.source, e.amount])).toEqual([[SKIP_SOURCE, raw]]);
    }
  });
});

relic('relic_gamblers_bones', () => {
  // The plan's printed table (BALANCE-build.md l.64 to l.71): Bones rank, crit chance, and both chest odds, rank 0 to the cap.
  const table = planTable('BALANCE-build', (t) => t.header[0] === 'Bones rank');
  const rowOf = (rank: number) => {
    const row = table.rows.find((r) => Number(r[0]) === rank);
    if (!row) throw new Error(`The Bones table holds no rank ${rank}`);
    return { crit: numbersIn(row[1]!)[0]!, elite: numbersIn(row[2]!), boss: numbersIn(row[3]!) };
  };
  const ALL = [0, ...RANKS];
  const bones = (rank: number, options: FixtureOptions = {}) => ride(BOW, rank === 0 ? null : 'relic_gamblers_bones', rank, options);

  it('the table\'s crit column is the row of the data on the base chance, under the cap', () => {
    for (const rank of ALL) {
      expect(rowOf(rank).crit).toBe(Math.min(settingNumber('crit_chance_cap'), settingNumber('crit_base_chance') + (rank === 0 ? 0 : bonus('relic_gamblers_bones', rank))));
    }
  });

  // BALANCE-build.md l.55 to l.57: one roll for each direct hit that lands, at the base chance and the relic's points.
  it.each(ALL)('rank %i: each arrow that lands crits exactly when its own roll of the crit stream falls under the table\'s chance', (rank) => {
    const f = bones(rank);
    still(f, inBowReach(), 0);
    fireFor(f, bowPeriodTicks() * CRIT_CYCLES);
    const hits = own(f, BOW);
    expect(hits.length).toBeGreaterThanOrEqual(CRIT_CYCLES - 1);
    // The same seed in a second fixture gives the same stream: its numbers in order are the rolls of the hits in order.
    const rolls = bones(rank).ctx.stream('crit');
    const chance = rowOf(rank).crit;
    const expected = hits.map(() => rolls.next() * PERCENT < chance);
    expect(hits.map((h) => h.crit)).toEqual(expected);
    expect(expected).toContain(true);
    expect(expected).toContain(false);
    // A crit deals crit_damage_mult of the hit (l.56).
    for (const h of hits) expect(h.amount).toBeCloseTo(bowRow('w_longbow_damage') * (h.crit ? settingNumber('crit_damage_mult') : 1), 9);
  });
  it('more arrows crit at the cap than with no relic, on the same rolls', () => {
    const crits = (rank: number) => { const f = bones(rank); still(f, inBowReach(), 0); fireFor(f, bowPeriodTicks() * CRIT_CYCLES); return own(f, BOW).filter((h) => h.crit).length; };
    expect(crits(cap())).toBeGreaterThan(crits(0));
  });

  // BALANCE-build.md l.60, l.62: at drop the one-place chest gives points to the three and the five; the count and
  // the gold are drawn and kept at once; Bones drawn later cannot change a chest already on the ground.
  const counts = planTable('BALANCE-build', (t) => t.header[0] === 'Bones rank').header.slice(2).map((h) => numbersIn(h.replace(/`[^`]*`/, '')));
  const gold = settingNumbers('chest_gold');
  /** The count the plan's odds give a roll: the walk over the printed row, in the printed order. */
  const countOf = (odds: number[], places: number[], u: number) => {
    let x = u * odds.reduce((a, b) => a + b, 0);
    for (let i = 0; i < odds.length; i++) { x -= odds[i]!; if (x < 0) return places[i]!; }
    return places[places.length - 1]!;
  };
  for (const [source, column] of [['elite', 0], ['boss', 1]] as const) {
    it.each(ALL)(`rank %i: the real chests drop a chest from ${source === 'elite' ? 'an elite' : 'a later middle boss'} on the table's odds, roll for roll, and keep its gold`, (rank) => {
      const options: FixtureOptions = { start: { firstRun: false } };
      const f = bones(rank, options);
      const twin = bones(rank, options);
      // A middle boss has its own odds from the level the data names; an elite never.
      if (source === 'boss') f.state.meta.level.level = bossChestOddsFromLevel();
      const places = counts[column]!;
      const odds = source === 'elite' ? rowOf(rank).elite : rowOf(rank).boss;
      expect(odds.length).toBe(places.length);
      const seen = new Set<number>();
      for (let i = 0; i < DROPS; i++) {
        const chest = f.modules.chests.drop(f.state, f.ctx, { ...f.state.rider.pos }, source);
        // The roll of this chest: the first number of its own draw, read from the twin, which dropped nothing.
        const u = twin.ctx.draw('chestDrop', chest.id, 0, (stream) => stream.next());
        const count = countOf(odds, places, u);
        seen.add(count);
        expect(chest.baseGold).toBe(gold[places.indexOf(count)]!);
      }
      expect(seen.size).toBeGreaterThan(1);
    });
  }
  it('Bones taken after the drop do not move a chest already on the ground: it opens with the count of its drop', () => {
    const options: FixtureOptions = { start: { firstRun: false } };
    const f = bones(0, options);
    const twin = bones(0, options);
    const places = counts[0]!;
    const dropped = Array.from({ length: DROPS }, () => f.modules.chests.drop(f.state, f.ctx, { ...f.state.rider.pos }, 'elite'));
    for (let i = 0; i < cap(); i++) f.modules.cards.grant(f.state, f.ctx, 'relic_gamblers_bones');
    let moved = 0;
    for (const chest of dropped) {
      const u = twin.ctx.draw('chestDrop', chest.id, 0, (stream) => stream.next());
      const atDrop = countOf(rowOf(0).elite, places, u);
      if (countOf(rowOf(cap()).elite, places, u) !== atDrop) moved += 1;
      f.modules.chests.open(f.state, f.ctx, chest.id);
      expect(chestOf(f.state).count).toBe(atDrop);
      f.state.run.overlay = null;
    }
    // The proof bites: some of these rolls would have given another count under the Bones.
    expect(moved).toBeGreaterThan(0);
  });
});

describe('the twelve relics', () => {
  it('every relic of the plan\'s table has its test above', () => {
    expect([...PROVEN].sort()).toEqual([...RELIC_IDS].sort());
  });
});

/** The shown name of a weapon by its id, as the catalogue holds it. */
function shownName(id: DataId): string {
  return catalogue['Armoury and build IDs']!.items[id]!['Shown name']!.raw;
}
