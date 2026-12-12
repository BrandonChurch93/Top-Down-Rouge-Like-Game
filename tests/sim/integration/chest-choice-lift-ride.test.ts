// THE THUMB UNDER A CHEST WITH A RECIPE'S CHOICE, ON THE REAL LOOP (row O1940 of work/OWED.md, whose line
// names "a chest with a recipe's choice" NOT HELD after chest-lift-ride.test.ts: "the first chest of a first
// run has none ready"). That file holds the thumb under a chest that goes from its reveal to its summary.
// Here the chest has one stage more, the one a player's thumb must answer:
// game-plan/GAME-PLAN-exact-rules.md, D7, as the contract writes it (src/sim/contract/types.ts,
// ChestOverlay.stage): "the reveal plays before the first decision; a Skip, or its own end, goes on to
// `choice` when a recipe is ready, else to `summary`". On a phone the thumb that steered is the thumb that
// chooses and then collects, so it is under the chest for one press more, and may roll under the choice
// and lift under the summary.
// THE FAULT A PLAYER MEETS, were it otherwise: he evolves his weapon at a chest and his knight rides off by
// himself, or halts facing the way his thumb brushed while he chose.
// THE STAGE, the test's own and no rule: on the bed's first level the knight carries the data's own starter
// laid READY to evolve behind the real weapons' `init` (its rank the data's cap, and the one relic at the
// least rank at which the real `readyRecipes` itself says its evolution ready: evolved-lift-ride.test.ts's
// stage, but the recipe is NOT made). He rides at the nearest body (the bed's HandRider, who waits for a
// chest and answers it: he takes the first choice and collects). THE TEST'S HAND, by the contract's own door
// for it (`chests.drop`, "a chest drops on the ground", of the source of an elite), just before the field's
// `collect` of one step, drops a chest at his feet: on the first step on which no reward was yet shown or
// queued and he has ridden twice his time to full ride and to a halt without a rest. The never-told
// knight's step of it is every knight's of his bed. THE THUMB of this file sends, under the chest, the
// steers a clause names, one an asking, each beside the bed's answer of that asking.
// One clause a test:
//   the stage is whole: the chest opened under a knight who rode, went through a choice to its summary, the
//     choice offered the evolution the stage laid ready, and after it he carries the evolved form;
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
//   a steer under one stage of a chest that is taken back under a later one is no ride: the knight whose
//     thumb rolled a quarter turn at every asking up to the summary and lifted as the summary opened, and
//     the knight told of a lift at each stage, are the knight whose thumb lifted, to the bit;
//   the thumb that is down when the ride comes back rides: the knight whose thumb came down again under the
//     summary, and the knight whose thumb never left, ride on: from his time to full ride after the ride is
//     back each one's velocity and way are the never-told knight's on every tick that knight still rides
//     the velocity he rode in on (open ground), and each is at rest on none;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE), on both seeds of the bed.
// NOT HELD HERE: a fusion's choice, and a chest of two recipes; a choice refused; a redraw; a chest he
// rides to across the field; a turn in the last steps before the chest (hand-lift-ride.test.ts holds the
// look back under a hand); what the evolved form strikes after the chest (evolved-lift-ride.test.ts holds
// the form at a let-go, made before the ride); what the app says under a chest; a real thumb.
// No number of the game is typed: the times are settings, the rank is the data's cap, the relic is the one
// the rule says, the seeds are the bed's, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { relics, settingNumber, weapons as weaponData } from '../../../src/data/index';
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
/** The stages of a chest the stage asks, by the contract's words. */
const CHOICE = 'choice';
const SUMMARY = 'summary';
/** The data's own starter, and its evolved form, by their data ids. */
const STARTER = start.loadout.starter;
const EVOLVED: string = weaponData[STARTER]!.armoury['Evolved ID']!;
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
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;
/** The app's word of a lifted thumb. */
const NOUGHT: Steer = { type: 'steer', x: NONE, y: NONE };
/** A quarter turn off the lean. */
const quarter = (lean: Steer): Steer => ({ type: 'steer', x: -lean.y + NONE, y: lean.x });

/** What a thumb sends at one asking under the chest: `stage` is the chest's stage of that asking, `first` whether it is the first asking of that stage, `began` whether it is the first under the chest; null is no word. */
type Words = (stage: string, first: boolean, began: boolean, lean: Steer) => Steer | null;
const NEVER: Words = () => null;
/** Lifted as the chest opened: one word. */
const LIFTED: Words = (_stage, _first, began) => (began ? NOUGHT : null);
/** Told of a lift as each stage opened. */
const AGAIN: Words = (_stage, first) => (first ? NOUGHT : null);
/** Rolled a quarter turn at every asking before the summary, lifted as the summary opened. */
const ACROSS: Words = (stage, first, _began, lean) => (stage !== SUMMARY ? quarter(lean) : first ? NOUGHT : null);
/** Lifted as the chest opened, down again on the lean as the summary opened, and left there. */
const DOWN: Words = (stage, first, began, lean) => (began ? NOUGHT : stage === SUMMARY && first ? lean : null);

/** What a world's tick of a ride showed, read at the first asking on it, before the step that follows. */
interface Seen { tick: number; dir: string; vel: string; x: number; y: number; open: boolean }
/** One asking under the chest: its stage, the world's tick, where he stood, and the choices it offered. */
interface Under { stage: string; tick: number; at: string; choices: string[] }

/**
 * The thumb of this file: the bed's HandRider, who rides at the nearest body, waits for a chest, answers it
 * and (where `held`) sends his lean again at his first asking after it; and beside each of his answers
 * under the chest the steer `words` names for that asking. A rider's reading and no rule.
 */
class ChestThumb implements BedRider {
  readonly inner: HandRider;
  readonly under: Under[] = [];
  /** The steers he sent under the chest. */
  told = NONE;

  constructor(private readonly words: Words, held: boolean, seen: (state: State) => void) {
    this.inner = new HandRider(false, () => [], held, NO_TICK, seen, OVER);
  }

  inputs(state: State): InputBody[] {
    const out = this.inner.inputs(state);
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== OVER || this.inner.openAt === NO_TICK || this.inner.backAt !== NO_TICK || this.inner.lean === null) return out;
    const first = this.under.at(-ONCE)?.stage !== overlay.stage;
    const began = this.under.length === NONE;
    this.under.push({ stage: overlay.stage, tick: state.clock.tick, at: `${state.rider.pos.x},${state.rider.pos.y}`, choices: [...overlay.choices] });
    const word = this.words(overlay.stage, first, began, this.inner.lean);
    if (word === null) return out;
    this.told += ONCE;
    return [word, ...out];
  }
}

/** What the stage's hand did on a ride: the world's tick it dropped the chest on (NO_TICK: never), the chests on the ground before it, the recipes the rule said ready as the run began. */
interface Stage { gaveAt: number; chestsBefore: number; ready: string[] }

/** The relic of the starter's evolution and the least rank of it at which the rule itself says the recipe ready: found once, at the first ride. */
let relicOf: { item: string; rank: number } | null = null;

/**
 * The real modules with the stage: behind the real weapons' `init` the build laid READY to evolve (the
 * recipe not made); and the stage's hand before the field's `collect`. `giveAt` is the world's tick it
 * drops the chest on; NO_TICK is the never-told knight's: the first step on which no reward was shown or
 * queued, no chest lay, and he has ridden WATCH steps without a rest.
 */
function staged(giveAt: number): { modules: Modules; stage: Stage } {
  const real = buildModules();
  const w = real.weapons;
  const stage: Stage = { gaveAt: NO_TICK, chestsBefore: NONE, ready: [] };
  let riding = NONE;
  const modules: Modules = {
    ...real,
    weapons: {
      ...w,
      init(state, ctx) {
        w.init(state, ctx);
        const slot = (item: string, rank: number): Slot => ({ item, rank, form: 'base', since: state.clock.tick, own: {} });
        state.build.weapons.find((s) => s.item === STARTER)!.rank = RANK_CAP;
        const ready = () => w.readyRecipes(state, ctx).some((r) => r.into === EVOLVED && r.kind === 'evolve');
        if (relicOf !== null) state.build.relics.push(slot(relicOf.item, relicOf.rank));
        else {
          search: for (const item of relics.order) {
            for (let rank = ONCE; rank <= RANK_CAP; rank += ONCE) {
              state.build.relics.push(slot(item, rank));
              if (ready()) {
                relicOf = { item, rank };
                break search;
              }
              state.build.relics.pop();
            }
          }
        }
        stage.ready = w.readyRecipes(state, ctx).map((r) => `${r.kind} ${r.into}`);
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
        real.field.collect(state, ctx);
      },
    },
  };
  return { modules, stage };
}

/** What a ride of this file met. `build`: the weapons he carried at his last asking. */
interface Met {
  name: string; openAt: number; backAt: number; lean: Steer | null; told: number;
  under: Under[]; stage: Stage; build: string[];
  rows: Map<number, Seen>; hash: string; faults: number; firstFault: string; ridden: number;
}

/** One ride on the real modules, to STEPS steps; `giveAt` is NO_TICK for the never-told knight. */
function rideOf(name: string, seed: number, st: RunStart, words: Words, held: boolean, giveAt: number): Met {
  const rows = new Map<number, Seen>();
  let build: string[] = [];
  const { modules, stage } = staged(giveAt);
  const rider = new ChestThumb(words, held, (state) => {
    const r = state.rider;
    build = state.build.weapons.map((s) => `${s.item} ${s.form}`);
    if (!rows.has(state.clock.tick)) rows.set(state.clock.tick, { tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, x: r.pos.x, y: r.pos.y, open: state.run.overlay !== null });
  });
  const run = bedRun(name, seed, rider, { start: st, capSteps: STEPS, modules });
  return {
    name, openAt: rider.inner.openAt, backAt: rider.inner.backAt, lean: rider.inner.lean, told: rider.told,
    under: rider.under, stage, build,
    rows, hash: run.hash, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps,
  };
}

/** The knights of one bed: the never-told; the lifted; the one told at each stage; the one who rolled up to the summary and lifted as it opened; the one whose thumb came down under the summary; the held. */
interface Bed { name: string; never: Met; lifted: Met; again: Met; across: Met; down: Met; held: Met }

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
        again: rideOf(`${name}, told of a lift at each stage`, seed, st, AGAIN, false, at),
        across: rideOf(`${name}, rolled up to the summary and lifted as it opened`, seed, st, ACROSS, false, at),
        down: rideOf(`${name}, lifted as the chest opened and down again under the summary`, seed, st, DOWN, false, at),
        held: rideOf(`${name}, held through the chest`, seed, st, LIFTED, true, at),
      };
    }));
  }
  return ridden;
}
const everyRide = (b: Bed): Met[] => [b.never, b.lifted, b.again, b.across, b.down, b.held];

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

describe('the thumb under a chest with a recipe\'s choice, on the real loop: lifted he halts on the way he rode, down again he rides', () => {
  it('the stage is whole: the rule said the starter\'s evolution ready and it was not made; the chest opened under a knight who rode, went through a choice to its summary, the choice offered that evolution, and after it he carries the evolved form', () => {
    const BEDS = beds();
    expect(BEDS.length).toBe(VIEWS.length * BED_SEEDS.length);
    expect(EVOLVED).not.toBe(STARTER);
    for (const b of BEDS) {
      for (const m of everyRide(b)) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect([m.openAt, m.backAt, m.under.map((u) => u.stage)], m.name).toEqual([b.never.openAt, b.never.backAt, b.never.under.map((u) => u.stage)]);
        expect(m.lean, m.name).toEqual(b.never.lean);
        expect(m.lean, m.name).not.toBeNull();
        // The stage: the rule itself said the evolution ready as the run began; the hand dropped one chest, on the never-told knight's step, where none lay.
        expect(m.stage.ready, m.name).toContain(`evolve ${EVOLVED}`);
        expect([m.stage.gaveAt, m.stage.chestsBefore], m.name).toEqual([b.never.stage.gaveAt, NONE]);
        expect(m.stage.gaveAt, m.name).not.toBe(NO_TICK);
        // The chest's stages: a choice, then the summary, the last; and the choice offered the evolution.
        const stages = stagesOf(m);
        expect(stages.slice(-TWO), m.name).toEqual([CHOICE, SUMMARY]);
        expect(new Set(stages).size, m.name).toBe(stages.length);
        expect(m.under.find((u) => u.stage === CHOICE)!.choices, m.name).toContain(EVOLVED);
        // The choice was taken: he carries the evolved form at the ride's end.
        expect(m.build, m.name).toContain(`${STARTER} evolved`);
        // He was riding when the chest opened, and had ridden past the look back.
        expect(at(m, m.openAt).vel, m.name).not.toBe(AT_REST);
        expect(m.openAt, m.name).toBeGreaterThan(STOP + ONCE);
        // He was watched to the end, and no reward opened under the watch.
        expect(m.rows.has(m.backAt + WATCH), m.name).toBe(true);
        expect(ticksFrom(m, m.backAt).filter((tick) => at(m, tick).open), m.name).toEqual([]);
        expect(at(m, m.openAt).open, m.name).toBe(true);
      }
      const stages = stagesOf(b.never);
      expect(b.never.told, b.name).toBe(NONE);
      expect([b.lifted.told, b.held.told], b.name).toEqual([ONCE, ONCE]);
      expect(b.again.told, b.name).toBe(stages.length);
      expect(b.down.told, b.name).toBe(TWO);
      // The roll filled every stage before the summary: a steer at each of their askings, and the nought as the summary opened.
      const before = b.across.under.filter((u) => u.stage !== SUMMARY).length;
      expect(before, b.name).toBeGreaterThan(ONCE);
      expect(b.across.under.filter((u) => u.stage === CHOICE).length, b.name).toBeGreaterThanOrEqual(ONCE);
      expect(b.across.told, b.name).toBe(before + ONCE);
    }
    console.log(`  the thumb under a chest with a choice: ${BEDS.length} beds (${VIEWS.length} views, ${BED_SEEDS.length} seeds), ${BEDS.reduce((n, b) => n + everyRide(b).length, NONE)} rides of ${STEPS} steps; the relic the rule says: ${relicOf?.item} at rank ${relicOf?.rank}; the chest dropped on the ticks ${BEDS.map((b) => b.never.stage.gaveAt).join(', ')}; its stages and their askings: ${BEDS.map((b) => stagesOf(b.never).map((s) => `${s} ${b.never.under.filter((u) => u.stage === s).length}`).join(', ')).join('; ')}`);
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
      for (const m of [b.lifted, b.again, b.across]) {
        const kept = at(m, m.openAt - STOP).dir;
        for (const tick of ticksFrom(m, m.backAt)) expect(at(m, tick).dir, `${m.name}, tick ${tick}`).toBe(kept);
      }
    }
  });

  it('a steer under one stage of a chest that is taken back under a later one is no ride: the knight who rolled up to the summary and lifted as it opened, and the knight told of a lift at each stage, are the knight whose thumb lifted, to the bit', () => {
    for (const b of beds()) {
      for (const m of [b.across, b.again]) {
        expect(m.hash, m.name).toBe(b.lifted.hash);
        expect([...m.rows.values()], m.name).toEqual([...b.lifted.rows.values()]);
      }
      // The red control of the reading: the never-told knight's ride is another ride.
      expect(b.never.hash, b.name).not.toBe(b.lifted.hash);
    }
  });

  it('the thumb that is down when the ride comes back rides: the knight whose thumb came down again under the summary, and the knight whose thumb never left, ride on as the never-told knight on open ground, and are at rest on no tick of the watch', () => {
    for (const b of beds()) {
      // The velocity the never-told knight rode in on, and the ticks of the watch on which he still rides it: open ground.
      const rodeIn = at(b.never, b.never.openAt).vel;
      for (const m of [b.down, b.held]) {
        const ticks = ticksFrom(m, m.backAt + ACCEL);
        const open = ticks.filter((tick) => at(b.never, tick).vel === rodeIn);
        expect(open.length, m.name).toBeGreaterThan(STOP);
        for (const tick of open) {
          const row = at(m, tick);
          const twin = at(b.never, tick);
          expect([row.vel, row.dir], `${m.name}, tick ${tick}`).toEqual([twin.vel, twin.dir]);
        }
        for (const tick of ticks) expect(at(m, tick).vel, `${m.name}, tick ${tick}`).not.toBe(AT_REST);
      }
    }
  });

  it('the bed\'s guards find no fault on any such ride', () => {
    for (const b of beds()) for (const m of everyRide(b)) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
  });
});
