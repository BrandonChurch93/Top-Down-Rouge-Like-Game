// Real states of an open chest, for the tests of whoever shows a chest (the binders of src/ui/binders/ among
// them). Each is a ride of the REAL rules (createSim on buildModules()): the enemies of the fixture make the
// build through cards.grant at the first tick and let a chest fall where the rider stands, the field notes the
// touch, the loop opens it, and the chests module rolls its count, its gold and its places. Nothing of the
// overlay or of the chest is written by the fixture. No number of the game is typed: the count wanted is a
// count of the data's own odds, the level of the war chest is found in the data's levels, the ranks left
// open are counted from rank_cap, and the seed is the first under which the rules roll the chest wanted.
import { levels, settingNumber, settingNumbers, settings } from '../../../src/data/index';
import { ALWAYS_OPEN, RELIC_IDS } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart, levelId } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, ChestSource, Ctx, DataId, GroundChest, LevelRef, Modules, RunStart, Sim, State } from '../../../src/sim/index';

const FIRST = 1;
/** How many seeds are tried before the fixture gives up (no number of the game: a bound on a search). */
const TRIES = 4096;
const CAP = settingNumber('rank_cap');
/** The counts of places a chest of the data can hold, rising (the keys of chest_odds): its least and its most. */
const COUNTS = Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
const MOST = COUNTS[COUNTS.length - FIRST]!;
/** The middle count: the one between the least and the most. */
const MIDDLE = COUNTS[COUNTS.length - FIRST - FIRST]!;

/** An open chest of a real ride. `overlay` and `chest` are the state's own objects, not copies. */
export interface ChestRide {
  sim: Sim;
  /** The open chest's overlay: `stage`, `count`, `places`, `choices`, `redraws`. */
  overlay: ChestOverlay;
  /** The chest on the field: `source` and `baseGold` (raw; a war chest's holds war_chest_gold). */
  chest: GroundChest;
  /** The seed the ride was made with: the first under which the rules rolled this chest. */
  seed: number;
  /** The ride's modules, made anew: what a replay of the ride is checked with (checkReplay(sim.replay(), modules())). */
  modules: () => Modules;
}

/** Where the ride stands when it is given: under the reveal (the peaks), or at the summary (after one Skip). */
export type ChestAt = 'reveal' | 'summary';

export interface ChestWanted {
  source: ChestSource;
  /** The count of places the chest must roll. */
  count: number;
  /** The build, made through the rules at the first tick, before the chest falls. */
  build: (state: State, ctx: Ctx) => void;
  /** What the places must be (after the count): the fixture goes on to the next seed until it holds. */
  holds?: (places: ChestPlace[]) => boolean;
  /** The level ridden; the first ride's when not given. */
  level?: LevelRef;
  /** Redraw bought, with its charges of the data, when true. */
  redraw?: boolean;
}

const slotOf = (state: State, item: DataId) => [...state.build.weapons, ...state.build.relics].find((slot) => slot.item === item);
/** An item carried at `rank` at least, through cards.grant (one rank a call, as a hand or a chest gives it). */
function carry(state: State, ctx: Ctx, item: DataId, rank: number): void {
  for (let r = slotOf(state, item)?.rank ?? 0; r < rank; r++) ctx.modules.cards.grant(state, ctx, item);
}
/** The items a fixture's build names: the weapons the ride starts with, then the first ride's pool, and the relics, in the data's order. */
function itemsOf(state: State): { weapons: DataId[]; relics: DataId[] } {
  const carried = state.build.weapons.map((slot) => slot.item);
  return { weapons: [...carried, ...ALWAYS_OPEN.filter((id) => !carried.includes(id))], relics: [...RELIC_IDS] };
}

/**
 * A build with room for every place of the fullest chest: as many items as that chest has places (weapons
 * first, one more than relics when the count is odd), each at its first rank, so no place overflows.
 */
export function roomyBuild(state: State, ctx: Ctx): void {
  const { weapons, relics } = itemsOf(state);
  const relicCount = Math.floor(MOST / (FIRST + FIRST));
  for (const item of [...weapons.slice(0, MOST - relicCount), ...relics.slice(0, relicCount)]) carry(state, ctx, item, FIRST);
}

/**
 * A build with exactly `open` ranks left to give: the weapons the ride starts with and the first relic, every
 * one at rank_cap but for the ranks left open, which are shared out one at a time, the first item first.
 */
export function tightBuild(open: number): (state: State, ctx: Ctx) => void {
  return (state, ctx) => {
    const { relics } = itemsOf(state);
    const items = [...state.build.weapons.map((slot) => slot.item), relics[0]!];
    const short = items.map(() => 0);
    for (let i = 0; i < open; i++) short[i % items.length]! += FIRST;
    items.forEach((item, i) => carry(state, ctx, item, CAP - short[i]!));
  };
}

function modulesOf(wanted: ChestWanted): Modules {
  const base = buildModules();
  return {
    ...base,
    enemies: {
      ...base.enemies,
      init() {},
      move(state, ctx) {
        if (state.clock.tick !== FIRST) return;
        wanted.build(state, ctx);
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, wanted.source);
      },
    },
  };
}
function startOf(wanted: ChestWanted): RunStart {
  const start = firstRideStart();
  // Not the first run: the first chest of the first run holds first_chest_rank_count whatever was rolled.
  start.firstRun = false;
  if (wanted.level) start.level = levelId(wanted.level);
  if (wanted.redraw) start.purchases = { ...start.purchases, chestRedraw: true };
  return start;
}
const overlayOf = (sim: Sim): ChestOverlay | null => (sim.state.run.overlay?.kind === 'chest' ? sim.state.run.overlay : null);
/** Step with no input until the open overlay takes presses. */
export function waitGuard(sim: Sim): void {
  for (let o = sim.state.run.overlay; o !== null && sim.state.run.gateTick < o.inputFrom; o = sim.state.run.overlay) sim.step([]);
}

/** The first ride, by seed, on which the rules roll the chest wanted; given under its reveal or at its summary. */
export function chestRide(wanted: ChestWanted, at: ChestAt = 'summary'): ChestRide {
  for (let seed = FIRST; seed <= TRIES; seed++) {
    const sim = createSim(startOf(wanted), seed, 'computer', modulesOf(wanted));
    while (sim.state.run.overlay === null && sim.state.clock.tick <= FIRST) sim.step([]);
    const overlay = overlayOf(sim);
    if (overlay === null) throw new Error('The chest of the fixture did not open: the field did not note the touch');
    if (overlay.count !== wanted.count || (wanted.holds && !wanted.holds(overlay.places))) continue;
    waitGuard(sim);
    if (at === 'summary' && overlay.stage === 'reveal') { sim.step([{ type: 'skip' }]); waitGuard(sim); }
    const chest = sim.state.field.chests.find((c) => c.id === overlay.chestId)!;
    return { sim, overlay: overlayOf(sim)!, chest, seed, modules: () => modulesOf(wanted) };
  }
  throw new Error(`No seed up to ${TRIES} rolls a chest of ${wanted.count} places from "${wanted.source}"`);
}

const allRanks = (places: ChestPlace[]): boolean => places.every((p) => p.kind === 'rank');
const gives = (ranks: number, gold: number) => (places: ChestPlace[]): boolean =>
  places.filter((p) => p.kind === 'rank').length === ranks && places.filter((p) => p.kind === 'gold').length === gold;

/** A chest of the most places the data's odds hold (five), every place a rank. An elite's. */
export function chestOfFive(at: ChestAt = 'summary', redraw = false): ChestRide {
  return chestRide({ source: 'elite', count: MOST, build: roomyBuild, holds: allRanks, redraw }, at);
}

/** The first level of the data whose Runner is in its stronger form: there a war chest always holds runner.dread_chest places. */
export function dreadLevel(): LevelRef {
  for (const land of levels) for (const level of land.levels) {
    if (level.fights.some((fight) => fight.role === 'Runner' && fight.strongerForm)) return { land: land.number, level: level.level };
  }
  throw new Error('No level of the data holds a Runner in its stronger form');
}

/** A war chest: the chest of a caught Runner in its stronger form, runner.dread_chest places, every place a rank; its baseGold holds war_chest_gold. */
export function warChest(at: ChestAt = 'summary', redraw = false): ChestRide {
  return chestRide({ source: 'war', count: settingNumber('runner.dread_chest'), build: roomyBuild, holds: allRanks, level: dreadLevel(), redraw }, at);
}

/** An overflow: a chest of the middle count (three) on a build with one rank fewer left to give: every place a rank but the last, which pays chest_overflow_gold. */
export function overflowChest(at: ChestAt = 'summary'): ChestRide {
  return chestRide({ source: 'elite', count: MIDDLE, build: tightBuild(MIDDLE - FIRST), holds: gives(MIDDLE - FIRST, FIRST) }, at);
}

/** Four cards: a chest of the most places on a build with one rank fewer left to give: four ranks and one overflow. */
export function fiveWithOverflow(at: ChestAt = 'summary'): ChestRide {
  return chestRide({ source: 'elite', count: MOST, build: tightBuild(MOST - FIRST), holds: gives(MOST - FIRST, FIRST) }, at);
}

/**
 * A build with no rank left to give and no recipe ready: the weapons the ride starts with at rank_cap and no
 * relic carried (with a weapon's own relic beside it at cap the real weapons module reads its evolution ready,
 * and the chest opens on a choice).
 */
export function spentBuild(state: State, ctx: Ctx): void {
  for (const slot of [...state.build.weapons]) carry(state, ctx, slot.item, CAP);
}

/** No position ranks: a chest of the most places on a build with no rank left to give; every place pays chest_overflow_gold. With Redraw bought it has its charge and nothing to redraw. */
export function noRankChest(at: ChestAt = 'summary', redraw = false): ChestRide {
  return chestRide({ source: 'elite', count: MOST, build: spentBuild, holds: gives(0, MOST), redraw }, at);
}

/** The raw gold of a chest of `count` places, by the data (chest_gold at the count's place in chest_odds). */
export function chestGoldOf(count: number): number {
  return settingNumbers('chest_gold')[COUNTS.indexOf(count)]!;
}
