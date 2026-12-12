// THE THUMB UNDER A CHEST WITH A FUSION'S CHOICE, ON THE REAL LOOP (row O1940 of work/OWED.md;
// chest-choice-lift-ride.test.ts holds the thumb under a chest whose recipe is an EVOLUTION and names "a
// fusion's choice" NOT HELD). The plan, game-plan/GAME-PLAN-exact-rules.md, D3: "A fusion needs both
// parents carried at cap; an evolved parent counts"; D4: "A chosen evolution or fusion uses the first
// position instead of a rank ... A fusion replaces the earlier occupied parent slot with the fused item and
// empties the other slot." A fusion takes two weapons out of the build under a frozen ride, where an
// evolution takes none: the ride that comes back is ridden by another build.
// THE FAULT A PLAYER MEETS, were it otherwise: he fuses two weapons at a chest and his knight rides off by
// himself, or halts facing the way his thumb brushed while he chose; or a parent still fires beside the
// fused weapon, or the fused weapon stands in the wrong slot of his row.
// THE STAGE, the test's own and no rule: on the bed's first level the knight carries both parents of one
// fusion of the data (the first of the catalogue's fusions that the data's own starter is a parent of; the
// catalogue's first where it is of none), laid behind the real weapons' `init` at the data's cap, with no
// relic, so that no evolution is ready, and BETWEEN the two in his row one weapon more that is no parent of
// it (the catalogue's first such, at the rank the real `init` gave the starter), so that the earlier slot
// and the later one are told apart; no recipe is made; then the real `rebuild`. He rides at the nearest
// body (the bed's HandRider, who waits for a chest and answers it with the first choice). THE TEST'S HAND,
// by the contract's own door for it (`chests.drop`, of the source of an elite), just before the field's
// `collect` of one step, drops a chest at his feet: on the first step on which no reward was yet shown or
// queued and he has ridden twice his time to full ride and to a halt without a rest. The never-told
// knight's step of it is every knight's of his bed. THE THUMB of this file says the first choice, as the
// bed does, and sends, under the chest, the steers a clause names, one an asking.
// One clause a test:
//   the stage is whole, with D3 and D4: the rule said the one fusion ready and no other recipe; the chest
//     opened under a knight who rode and went through a choice to its summary; the choice offered the
//     fusion; it was said once; the summary's first place is the fusion and no other place is a recipe's;
//     after it his row is the row laid with the fused weapon in the slot of the earlier parent and the
//     later parent's slot gone, the weapon that stood between them after it; and the rule says no recipe
//     ready;
//   game-plan/GAME-PLAN-exact-rules.md l.79, F1, "No new world ticks run while a reward overlay is open":
//     every asking under the chest, through every stage, stands on the world's tick the chest opened on, at
//     his one place, and the ride is back on the tick after;
//   game-plan/GAME-PLAN-systems.md l.22, "The horse stops when the thumb lifts", and l.91, "With no input he
//     stands still. HIS (spine): he does not ride on by himself (D2)": the knight whose thumb lifted as the
//     chest opened is at rest rider_stop_s after it and stands where he halted; THE RED CONTROL: the knight
//     the rules were never told of rides on at every such step;
//   kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1, "On the tick the steering falls silent
//     after a ride, rider.dir is set to the way he had rider_stop_s before his last steering sample. From
//     that tick on he keeps it while he stands": from the ride's coming back on his way is the way he had
//     rider_stop_s before the chest opened, at every step;
//   a steer under an earlier stage of the chest that is taken back under its last is no ride: the knight
//     whose thumb rolled a quarter turn at every asking up to the last stage and lifted as it opened is the
//     knight whose thumb lifted, to the bit;
//   the thumb that never left rides: from his time to full ride after the ride is back his velocity and
//     way are the never-told knight's on every tick that knight still rides the velocity he rides as the
//     watch begins (open ground; the chest's own places may have quickened him, so it is not asked to be
//     the velocity he rode in on), and he is at rest on none;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE), on both seeds of the bed.
// NOT HELD HERE: an evolution's choice (chest-choice-lift-ride.test.ts); a choice refused, a chest of two
// recipes and a redraw (files of their own); a fusion of an evolved parent; the mount's stage and what a
// fusion closes for the run; what the app says under a chest; a real thumb.
// No number of the game is typed: the times are settings, the ranks are the data's cap, the fusion and its
// parents are the data's, the seeds are the bed's, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { catalogue, fusions, settingNumber } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { Ctx, InputBody, Modules, RunStart, Slot, State } from '../../../src/sim/index';
import { BED_SEEDS, HandRider, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;

/** The reward the knight of this file waits for, and the source of the stage's chest: an elite's, as the first chest of a run. */
const OVER = 'chest';
const SOURCE = 'elite';
/** The stages of a chest the stage asks, and the kinds of a place that are a recipe's, by the contract's words. */
const CHOICE = 'choice';
const SUMMARY = 'summary';
const RECIPE_KINDS: readonly string[] = ['evolve', 'fuse'];
/** The data's own starter. */
const STARTER = start.loadout.starter;
/** The cap of a rank. */
const RANK_CAP = settingNumber('rank_cap');
/** His time to a halt, in his steps: the look back of the let-go's rule too (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His time to full ride, in his steps. */
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
/** The steps a ride is watched after the ride is back, and the steps he rides without a rest before the stage's hand: twice his time to a halt and to full ride. A bound, not a figure of the rule. */
const WATCH = TWO * (STOP + ACCEL);
/** The steps of a ride of this file: the time of the first caption twice over. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) * TWO;
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;
/** The app's word of a lifted thumb. */
const NOUGHT: Steer = { type: 'steer', x: NONE, y: NONE };
/** A quarter turn off the lean. */
const quarter = (lean: Steer): Steer => ({ type: 'steer', x: -lean.y + NONE, y: lean.x });
/** A place of a chest, as it is written here: its kind and its item. */
const placeOf = (p: { kind: string; item: string | null }): string => (p.item === null ? p.kind : `${p.kind} ${p.item}`);
/** A slot of the build, as it is written here: its item and its form. */
const slotOf = (s: Slot): string => `${s.item} ${s.form}`;

/** What a thumb sends at one asking under the chest: `stage` is the chest's stage of that asking, `first` whether it is the first asking of that stage, `began` whether it is the first under the chest; null is no word. */
type Words = (stage: string, first: boolean, began: boolean, lean: Steer) => Steer | null;
const NEVER: Words = () => null;
/** Lifted as the chest opened: one word. */
const LIFTED: Words = (_stage, _first, began) => (began ? NOUGHT : null);
/** Rolled a quarter turn at every asking before the last stage, lifted as the last stage opened. */
const ACROSS: Words = (stage, first, _began, lean) => (stage !== LAST ? quarter(lean) : first ? NOUGHT : null);

/** What a world's tick of a ride showed, read at the first asking on it, before the step that follows. */
interface Seen { tick: number; dir: string; vel: string; x: number; y: number; open: boolean }

/** The last stage of the chest of this file. */
const LAST = SUMMARY;
/** The fusions in the catalogue's order; the one of the stage: the first the data's own starter is a parent of, the catalogue's first where it is of none; and its parents. */
const FUSIONS: readonly string[] = catalogue['Armoury and build IDs (Fusion ID)']!.order.filter((id) => (fusions[id]?.parents.length ?? NONE) > NONE);
const FUSED: string = FUSIONS.find((id) => fusions[id]!.parents.includes(STARTER)) ?? FUSIONS[NONE]!;
const PARENTS: readonly string[] = fusions[FUSED]!.parents;
/** The weapon laid between the two parents in his row: the catalogue's first that is neither the starter nor a parent of the fusion. */
const BETWEEN: string = catalogue['Armoury and build IDs']!.order.find((id) => id !== STARTER && !PARENTS.includes(id))!;
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];
/** What the thumb of this file says at the chest's choice: the first it offers, as the bed does; Not now where it offers none. */
const SAYS = (choices: readonly string[]): string | null => choices[NONE] ?? null;

/** One asking under the chest: its stage, the world's tick, where he stood, the choices it offered, the chest's count and its places. */
interface Under { stage: string; tick: number; at: string; choices: string[]; count: number; places: string[] }

/**
 * The thumb of this file: the bed's HandRider, who rides at the nearest body, waits for a chest, answers it
 * and (where `held`) sends his lean again at his first asking after it. Under the chest he waited for, and
 * under no other, this thumb says SAYS at the choice in the place of the bed's own answer, and beside each
 * answer it sends the steer `words` names for that asking. A rider's reading and no rule.
 */
class ChoosingThumb implements BedRider {
  readonly inner: HandRider;
  readonly under: Under[] = [];
  /** The steers he sent under the chest, and what he said at its choice, in order. */
  told = NONE;
  readonly said: (string | null)[] = [];

  constructor(private readonly words: Words, held: boolean, seen: (state: State) => void) {
    this.inner = new HandRider(false, () => [], held, NO_TICK, seen, OVER);
  }

  inputs(state: State): InputBody[] {
    const answered = this.inner.inputs(state);
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== OVER || this.inner.openAt === NO_TICK || this.inner.backAt !== NO_TICK || this.inner.lean === null) return answered;
    const out = answered.map((input): InputBody => {
      if (input.type !== 'prompt' || input.prompt !== 'chestChoice') return input;
      const choice = SAYS(overlay.choices);
      this.said.push(choice);
      return { type: 'prompt', prompt: 'chestChoice', choice };
    });
    const first = this.under.at(-ONCE)?.stage !== overlay.stage;
    const began = this.under.length === NONE;
    this.under.push({ stage: overlay.stage, tick: state.clock.tick, at: `${state.rider.pos.x},${state.rider.pos.y}`, choices: [...overlay.choices], count: overlay.count, places: overlay.places.map(placeOf) });
    const word = this.words(overlay.stage, first, began, this.inner.lean);
    if (word === null) return out;
    this.told += ONCE;
    return [word, ...out];
  }
}

/** The stage's build: both parents of the fusion at the cap (one he carries is raised, one he lacks is laid), with BETWEEN laid before the last parent at the rank the real `init` gave the starter; and no relic. */
function lay(state: State, _ctx: Ctx, _w: Modules['weapons']): void {
  const least = state.build.weapons.find((s) => s.item === STARTER)!.rank;
  PARENTS.forEach((parent, i) => {
    if (i === PARENTS.length - ONCE) state.build.weapons.push(newSlot(state, BETWEEN, least));
    const slot = state.build.weapons.find((s) => s.item === parent);
    if (slot === undefined) state.build.weapons.push(newSlot(state, parent, RANK_CAP));
    else slot.rank = RANK_CAP;
  });
}

/** A new slot of the stage's build, as the real `init` writes the starter's. */
const newSlot = (state: State, item: string, rank: number): Slot => ({ item, rank, form: 'base', since: state.clock.tick, own: {} });

/**
 * What the stage's hand did on a ride: the world's tick it dropped the chest on (NO_TICK: never) and the
 * chests on the ground before it; the weapons laid, the rank targets the real cards then named, the Redraw's
 * charges and the recipes the real rule said ready, all as the run began; and what that rule said ready
 * before the field's `collect` of every step, with the world's tick.
 */
interface Stage { gaveAt: number; chestsBefore: number; laid: string[]; legal: string[]; charges: number; ready: string[]; readyLog: [number, string[]][] }

/**
 * The real modules with the stage: behind the real weapons' `init` the build of `lay`, then the real
 * `rebuild`; and the stage's hand before the field's `collect`. `giveAt` is the world's tick it drops the
 * chest on; NO_TICK is the never-told knight's: the first step on which no reward was shown or queued, no
 * chest lay, and he has ridden WATCH steps without a rest.
 */
function staged(giveAt: number): { modules: Modules; stage: Stage } {
  const real = buildModules();
  const w = real.weapons;
  const stage: Stage = { gaveAt: NO_TICK, chestsBefore: NONE, laid: [], legal: [], charges: NONE, ready: [], readyLog: [] };
  const said = (state: State, ctx: Ctx): string[] => w.readyRecipes(state, ctx).map((r) => `${r.kind} ${r.into}`);
  let riding = NONE;
  const modules: Modules = {
    ...real,
    weapons: {
      ...w,
      init(state, ctx) {
        w.init(state, ctx);
        lay(state, ctx, w);
        w.rebuild(state, ctx);
        stage.laid = state.build.weapons.map(slotOf);
        stage.legal = [...ctx.modules.cards.legalRanks(state, ctx)];
        stage.charges = state.charges.redraw;
        stage.ready = said(state, ctx);
      },
    },
    field: {
      ...real.field,
      collect(state: State, ctx: Ctx): void {
        riding = state.rider.vel.x === NONE && state.rider.vel.y === NONE ? NONE : riding + ONCE;
        const fresh = state.run.phase === 'live' && state.xp.handsShown === NONE && state.xp.handQueue.length === NONE && state.field.chests.length === NONE;
        const now = giveAt === NO_TICK ? riding >= WATCH : state.clock.tick === giveAt;
        if (stage.gaveAt === NO_TICK && fresh && now) {
          stage.gaveAt = state.clock.tick;
          stage.chestsBefore = state.field.chests.length;
          real.chests.drop(state, ctx, { x: state.rider.pos.x, y: state.rider.pos.y }, SOURCE);
        }
        stage.readyLog.push([state.clock.tick, said(state, ctx)]);
        real.field.collect(state, ctx);
      },
    },
  };
  return { modules, stage };
}

/** What a ride of this file met. `build`: the weapons he carried at the asking the ride was first back at: what the chest left him. */
interface Met {
  name: string; openAt: number; backAt: number; lean: Steer | null; told: number; said: (string | null)[];
  under: Under[]; stage: Stage; build: string[];
  rows: Map<number, Seen>; hash: string; faults: number; firstFault: string; ridden: number;
}

/** One ride on the real modules, to STEPS steps; `giveAt` is NO_TICK for the never-told knight. */
function rideOf(name: string, seed: number, st: RunStart, words: Words, held: boolean, giveAt: number): Met {
  const rows = new Map<number, Seen>();
  let build: string[] = [];
  const { modules, stage } = staged(giveAt);
  const rider: ChoosingThumb = new ChoosingThumb(words, held, (state) => {
    const r = state.rider;
    if (rider.inner.backAt === NO_TICK) build = state.build.weapons.map(slotOf);
    if (!rows.has(state.clock.tick)) rows.set(state.clock.tick, { tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, x: r.pos.x, y: r.pos.y, open: state.run.overlay !== null });
  });
  const run = bedRun(name, seed, rider, { start: st, capSteps: STEPS, modules });
  return {
    name, openAt: rider.inner.openAt, backAt: rider.inner.backAt, lean: rider.inner.lean, told: rider.told, said: rider.said,
    under: rider.under, stage, build,
    rows, hash: run.hash, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps,
  };
}

/** What the real rule said ready on the first step after the ride was back. */
function readyAfter(m: Met): string[] {
  const row = m.stage.readyLog.find(([tick]) => tick > m.backAt);
  if (row === undefined) throw new Error(`${m.name}: no step after the ride was back`);
  return row[ONCE];
}

/** The last asking under the summary: what Collect was pressed on. */
function summaryOf(m: Met): Under {
  const row = m.under.filter((u) => u.stage === SUMMARY).at(-ONCE);
  if (row === undefined) throw new Error(`${m.name}: no asking under the summary`);
  return row;
}

/** The knights of one bed: the never-told; the lifted; the one who rolled up to the last stage and lifted as it opened; the held. */
interface Bed { name: string; never: Met; lifted: Met; across: Met; held: Met }

/** The rides of this file, ridden once at the first asking. */
let ridden: Bed[] | null = null;
function beds(): Bed[] {
  if (ridden === null) {
    ridden = VIEWS.flatMap(([view, st]) => BED_SEEDS.map((seed): Bed => {
      const name = `${view}, seed ${seed}`;
      const never = rideOf(`${name}, never told`, seed, st, NEVER, false, NO_TICK);
      const at = never.stage.gaveAt;
      return {
        name,
        never,
        lifted: rideOf(`${name}, lifted as the chest opened`, seed, st, LIFTED, false, at),
        across: rideOf(`${name}, rolled up to the last stage and lifted as it opened`, seed, st, ACROSS, false, at),
        held: rideOf(`${name}, held through the chest`, seed, st, LIFTED, true, at),
      };
    }));
  }
  return ridden;
}
const everyRide = (b: Bed): Met[] => [b.never, b.lifted, b.across, b.held];

/** The stages of a ride's chest, in the order they opened. */
const stagesOf = (m: Met): string[] => m.under.map((u) => u.stage).filter((stage, i, all) => stage !== all[i - ONCE]);

/** The row of a ride on a world's tick. */
function at(m: Met, tick: number): Seen {
  const row = m.rows.get(tick);
  if (row === undefined) throw new Error(`${m.name}: no asking on the world's tick ${tick}`);
  return row;
}

/** The ticks from `from` to the end of the watch after the ride is back. */
function ticksFrom(m: Met, from: number): number[] {
  const out: number[] = [];
  for (let tick = from; tick <= m.backAt + WATCH; tick += ONCE) out.push(tick);
  return out;
}

/** The first tick a knight who was told a nought as the chest opened is at rest: his time to a halt after it (the world's first step after it is the nought's). */
const restFrom = (m: Met): number => m.openAt + STOP;

/** What every ride of this file is asked of the ride itself, whatever its chest holds: he rode in, the chest opened under him, he was watched after it, and the thumbs said what they are named for. */
function rodeWhole(b: Bed): void {
  for (const m of everyRide(b)) {
    expect(m.ridden, m.name).toBe(STEPS);
    expect([m.openAt, m.backAt, m.under.map((u) => u.stage)], m.name).toEqual([b.never.openAt, b.never.backAt, b.never.under.map((u) => u.stage)]);
    expect(m.lean, m.name).toEqual(b.never.lean);
    expect(m.lean, m.name).not.toBeNull();
    // The hand dropped one chest, on the never-told knight's step, where none lay.
    expect([m.stage.gaveAt, m.stage.chestsBefore], m.name).toEqual([b.never.stage.gaveAt, NONE]);
    expect(m.stage.gaveAt, m.name).not.toBe(NO_TICK);
    // The last stage is the file's, and no stage came twice.
    const stages = stagesOf(m);
    expect(stages.at(-ONCE), m.name).toBe(LAST);
    expect(new Set(stages).size, m.name).toBe(stages.length);
    // He was riding when the chest opened, and had ridden past the look back.
    expect(at(m, m.openAt).vel, m.name).not.toBe(AT_REST);
    expect(m.openAt, m.name).toBeGreaterThan(STOP + ONCE);
    // He was watched to the end, and no reward opened under the watch.
    expect(m.rows.has(m.backAt + WATCH), m.name).toBe(true);
    expect(ticksFrom(m, m.backAt).filter((tick) => at(m, tick).open), m.name).toEqual([]);
    expect(at(m, m.openAt).open, m.name).toBe(true);
  }
  expect(b.never.told, b.name).toBe(NONE);
  expect([b.lifted.told, b.held.told], b.name).toEqual([ONCE, ONCE]);
  // The roll filled every stage before the last: a steer at each of their askings, and the nought as the last opened.
  const before = b.across.under.filter((u) => u.stage !== LAST).length;
  expect(before, b.name).toBeGreaterThan(ONCE);
  expect(b.across.told, b.name).toBe(before + ONCE);
}

describe('the thumb under a chest with a fusion\'s choice, on the real loop: the two parents go, the fused weapon stands in the earlier one\'s slot; lifted he halts on the way he rode, held he rides', () => {
  it('the stage is whole, with D3 and D4: the rule said the one fusion ready and no other recipe; the choice offered it; it was said once; the summary\'s first place is the fusion and no other place is a recipe\'s; after it he carries the fused weapon in the slot of the earlier parent and neither parent, and the rule says no recipe ready', () => {
    const BEDS = beds();
    expect(BEDS.length).toBe(VIEWS.length * BED_SEEDS.length);
    expect(PARENTS.length).toBe(TWO);
    expect(new Set([FUSED, ...PARENTS]).size).toBe(TWO + ONCE);
    for (const b of BEDS) {
      rodeWhole(b);
      for (const m of everyRide(b)) {
        // The stage: he carried both parents in their base forms, and the rule itself said the one fusion ready, and no other recipe, as the run began (D3).
        expect(m.stage.laid, m.name).toEqual(expect.arrayContaining(PARENTS.map((parent) => `${parent} base`)));
        expect(m.stage.ready, m.name).toEqual([`fuse ${FUSED}`]);
        // The chest's stages end in a choice, then the summary; and the choice offered the fusion.
        expect(stagesOf(m).slice(-TWO), m.name).toEqual([CHOICE, SUMMARY]);
        for (const u of m.under.filter((row) => row.stage === CHOICE)) expect(u.choices, m.name).toEqual([FUSED]);
        // It was said, once.
        expect(m.said, m.name).toEqual([FUSED]);
        // D4: the chosen fusion uses the first position; the summary holds the chest's count of places, and no other is a recipe's.
        const summary = summaryOf(m);
        expect(summary.places.length, m.name).toBe(summary.count);
        expect(summary.places.filter((place) => RECIPE_KINDS.some((kind) => place.startsWith(kind))), m.name).toEqual([`fuse ${FUSED}`]);
        expect(summary.places[NONE], m.name).toBe(`fuse ${FUSED}`);
        // D4: the fused weapon stands in the slot of the earlier parent and the later parent's slot is gone: his row is the row laid, so turned. A weapon stood between the two, so the earlier slot is told from the later.
        const places = PARENTS.map((parent) => m.stage.laid.indexOf(`${parent} base`)).sort((a, b) => a - b);
        const [earlier, later] = [places[NONE]!, places[ONCE]!];
        expect(later - earlier, m.name).toBeGreaterThan(ONCE);
        expect(m.stage.laid.slice(earlier + ONCE, later), m.name).toContain(`${BETWEEN} base`);
        expect(m.build, m.name).toEqual(m.stage.laid.filter((_slot, i) => i !== later).map((slot, i) => (i === earlier ? `${FUSED} fusion` : slot)));
        expect(m.build.filter((slot) => PARENTS.some((parent) => slot.startsWith(`${parent} `))), m.name).toEqual([]);
        // The rule says no recipe ready after it.
        expect(readyAfter(m), m.name).toEqual([]);
      }
    }
    console.log(`  the thumb under a chest with a fusion's choice: ${BEDS.length} beds (${VIEWS.length} views, ${BED_SEEDS.length} seeds), ${BEDS.reduce((n, b) => n + everyRide(b).length, NONE)} rides of ${STEPS} steps; the fusion: ${FUSED} of ${PARENTS.join(' and ')}; the build laid: ${BEDS[NONE]!.never.stage.laid.join(', ')}; after: ${BEDS[NONE]!.never.build.join(', ')}; the chest dropped on the ticks ${BEDS.map((b) => b.never.stage.gaveAt).join(', ')}; the summaries: ${BEDS.map((b) => summaryOf(b.never).places.join(', ')).join('; ')}`);
  });

  it('exact-rules l.79, F1, "No new world ticks run while a reward overlay is open": every asking under the chest, through every stage, stands on the world\'s tick the chest opened on, at his one place, and the ride is back on the tick after', () => {
    for (const b of beds()) {
      for (const m of everyRide(b)) {
        expect([...new Set(m.under.map((u) => u.tick))], m.name).toEqual([m.openAt]);
        expect(new Set(m.under.map((u) => u.at)).size, m.name).toBe(ONCE);
        expect(m.backAt, m.name).toBe(m.openAt + ONCE);
      }
    }
  });

  it('l.22 and l.91: the knight whose thumb lifted as the chest opened is at rest rider_stop_s after it and stands where he halted; the knight the rules were never told of rides on (the red control)', () => {
    for (const b of beds()) {
      const ticks = ticksFrom(b.lifted, restFrom(b.lifted));
      expect(ticks.length, b.name).toBeGreaterThan(STOP);
      const halted = at(b.lifted, restFrom(b.lifted));
      for (const tick of ticks) {
        const row = at(b.lifted, tick);
        expect(row.vel, `${b.name}, tick ${tick}`).toBe(AT_REST);
        expect([row.x, row.y], `${b.name}, tick ${tick}`).toEqual([halted.x, halted.y]);
        expect(at(b.never, tick).vel, `${b.name}, tick ${tick}`).not.toBe(AT_REST);
      }
      // And not before: on the step before it he still moves.
      expect(at(b.lifted, restFrom(b.lifted) - ONCE).vel, b.name).not.toBe(AT_REST);
    }
  });

  it('addendum 046, rule 1: from the ride\'s coming back on his way is the way he had rider_stop_s before the chest opened, at every step', () => {
    for (const b of beds()) {
      for (const m of [b.lifted, b.across]) {
        const kept = at(m, m.openAt - STOP).dir;
        for (const tick of ticksFrom(m, m.backAt)) expect(at(m, tick).dir, `${m.name}, tick ${tick}`).toBe(kept);
      }
    }
  });

  it('a steer under an earlier stage of the chest that is taken back under its last is no ride: the knight who rolled up to the last stage and lifted as it opened is the knight whose thumb lifted, to the bit', () => {
    for (const b of beds()) {
      expect(b.across.hash, b.across.name).toBe(b.lifted.hash);
      expect([...b.across.rows.values()], b.across.name).toEqual([...b.lifted.rows.values()]);
      // The red control of the reading: the never-told knight's ride is another ride.
      expect(b.never.hash, b.name).not.toBe(b.lifted.hash);
    }
  });

  it('the thumb that never left rides: the held knight rides on as the never-told knight on open ground, and is at rest on no tick of the watch', () => {
    for (const b of beds()) {
      // The velocity the never-told knight rides as the watch begins (a place of the chest may have quickened him), and the ticks of the watch on which he still rides it: open ground.
      const ticks = ticksFrom(b.held, b.held.backAt + ACCEL);
      const rides = at(b.never, ticks[NONE]!).vel;
      const open = ticks.filter((tick) => at(b.never, tick).vel === rides);
      expect(open.length, b.held.name).toBeGreaterThan(STOP);
      for (const tick of open) {
        const row = at(b.held, tick);
        const twin = at(b.never, tick);
        expect([row.vel, row.dir], `${b.held.name}, tick ${tick}`).toEqual([twin.vel, twin.dir]);
      }
      for (const tick of ticks) expect(at(b.held, tick).vel, `${b.held.name}, tick ${tick}`).not.toBe(AT_REST);
    }
  });

  it('the bed\'s guards find no fault on any such ride', () => {
    for (const b of beds()) for (const m of everyRide(b)) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
  });
});
