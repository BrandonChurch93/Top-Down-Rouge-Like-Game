// What the tests of the cards and of the chests share: a fixture in which the cards and the chests are real
// and the three modules they call (weapons, field, rider) are small recorders; and readers of the plan's own
// tables and kept outputs, so that no expected number is typed in a test.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dataTable, settingColumns, settingNumber, settingNumbers } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { makeFixture, SimCtx, stubModules } from '../../../src/sim/contract/index';
import { buildModules } from '../../../src/sim/index';
import type { Ctx, Modules, Sim, SimEvent } from '../../../src/sim/index';
import type { DataId, Fixture, FixtureOptions, HandOverlay, ChestOverlay, InputEvent, Recipe, Slot, State } from '../../../src/sim/contract/index';
import { cards } from '../../../src/sim/cards/index';
import { RELIC_IDS, WEAPON_IDS } from '../../../src/sim/cards/pool';
import { chests } from '../../../src/sim/chests/index';

/**
 * A test's time limit, in the machine's milliseconds: no number of the game (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a
 * pack, a carried file or decodes pictures; none stands on vitest's own"). A file says its own at its head.
 */
export const REAL_RIDE_MS = 240_000;
export const CARRIED_FILE_MS = 60_000;

const ROOT = join(import.meta.dirname, '..', '..', '..');
export const readText = (rel: string) => readFileSync(join(ROOT, rel), 'utf8');
export const readJson = (rel: string) => JSON.parse(readText(rel));

export interface Table { header: string[]; id: string; rows: string[][]; section: string[] }
export function planTable(file: string, pick: (t: Table) => boolean): Table {
  const found = (readJson(`src/data/plan-tables/${file}.json`) as { tables: Table[] }).tables.filter(pick);
  if (found.length !== 1) throw new Error(`${file}: ${found.length} tables where one was looked for`);
  return found[0]!;
}

/** The worked examples of exact-rules, section J: the row whose first cell starts with the name, as [state, action, result]. */
export function worked(name: string): { start: string; action: string; result: string } {
  const table = planTable('GAME-PLAN-exact-rules', (t) => t.header.join('|') === 'Test|Starting state|Action|Exact result');
  const row = table.rows.find((r) => r[0]!.startsWith(`${name}. `));
  if (!row) throw new Error(`The worked example ${name} is not in the data`);
  return { start: row[1]!, action: row[2]!, result: row[3]! };
}

/** Every whole number printed in a text of the plan, commas of thousands taken out. */
export const numbersIn = (text: string) => (text.match(/\d[\d,]*/g) ?? []).map((n) => Number(n.replace(/,/g, '')));

export interface Rig extends Fixture {
  gold: { amount: number; line: string }[];
  heals: { amount: number; source: string }[];
  applied: Recipe[];
  rebuilds: { count: number };
  /** The recipes the recording weapons module says are ready. */
  ready: Recipe[];
}

export function rig(options: FixtureOptions = {}): Rig {
  const stubs = stubModules();
  const out = { gold: [] as Rig['gold'], heals: [] as Rig['heals'], applied: [] as Recipe[], rebuilds: { count: 0 }, ready: [] as Recipe[] };
  const fx = makeFixture({
    ...options,
    modules: {
      cards, chests,
      weapons: { ...stubs.weapons, rebuild: () => { out.rebuilds.count += 1; }, readyRecipes: () => structuredClone(out.ready), applyRecipe: (_s, _c, recipe) => { out.applied.push(recipe); } },
      field: { ...stubs.field, addGold: (_s, _c, amount, line) => { out.gold.push({ amount, line }); } },
      rider: { ...stubs.rider, heal: (_s, _c, amount, source) => { out.heals.push({ amount, source }); return amount; } },
      ...options.modules,
    },
  });
  return { ...fx, ...out };
}

export const cap = () => settingNumber('rank_cap');
/** The rank of a new item: the first rank column of a relic's row in the data ("Rank 1"). */
export const firstRank = () => numbersIn(Object.keys(settingColumns(RELIC_IDS[0] as SettingName))[0]!)[0]!;
export const slots = () => { const [weapons, relics] = settingNumbers('slot_counts'); return { weapons: weapons!, relics: relics! }; };

export function carry(state: State, item: DataId, rank: number, form: Slot['form'] = 'base'): Slot {
  const slot: Slot = { item, rank, form, since: state.clock.tick, own: {} };
  (WEAPON_IDS.includes(item) || !RELIC_IDS.includes(item) ? state.build.weapons : state.build.relics).push(slot);
  return slot;
}

/** Both rows full, every slot at rank_cap: the weapons of the run's pool first, the relics in the plan's order. */
export function fullBuild(state: State, pool: readonly DataId[]): void {
  const { weapons, relics } = slots();
  for (const item of pool.filter((id) => WEAPON_IDS.includes(id)).slice(0, weapons)) carry(state, item, cap());
  for (const item of RELIC_IDS.slice(0, relics)) carry(state, item, cap());
}

/**
 * A stage of the mount's line as the table `mutations` names it (game-plan/GAME-PLAN-systems.md, section 7,
 * "The six lines"; the id is the one its card's text keys hold): the row whose first cell begins with the
 * element's word, and its stage of that number. The tests' own reading of the table, not the door's.
 */
export function stageNamed(element: string, stage: number): string {
  const table = dataTable('mutations');
  const line = table.order.find((id) => table.rows[id].name.split(/[^A-Za-z]/)[0] === element);
  const row = line === undefined ? undefined : (table.rows[line].stages ?? []).find((s) => s.stage === stage);
  if (row === undefined) throw new Error(`The table mutations holds no stage ${stage} of a line of ${element}`);
  return row.id;
}
/** A stage as a door tells it: the rules' event of it (mutationStage) and the table's name of it. */
export const stageTold = (element: string, stage: number) => ({ element, stage, id: stageNamed(element, stage) });

export const slotOfItem = (state: State, item: DataId) => [...state.build.weapons, ...state.build.relics].find((s) => s.item === item)!;

export function handOf(state: State): HandOverlay {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('No hand is open');
  return overlay;
}

export function chestOf(state: State): ChestOverlay {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'chest') throw new Error('No chest is open');
  return overlay;
}

/** Let the guard of the open overlay run out, as the loop's gate clock would. */
export function arm(state: State): void {
  const overlay = state.run.overlay;
  if (overlay !== null) state.run.gateTick = Math.max(state.run.gateTick, overlay.inputFrom);
}

/** One answer of an overlay at the gate's tick, after the guard. */
export function answer(r: Fixture, input: Record<string, unknown>): void {
  arm(r.state);
  const event = { ...input, tick: r.state.clock.tick } as unknown as InputEvent;
  const overlay = r.state.run.overlay;
  if (overlay !== null && overlay.kind === 'chest') r.ctx.modules.chests.overlayInput(r.state, r.ctx, event);
  else r.ctx.modules.cards.overlayInput(r.state, r.ctx, event);
}

/** Queue one hand as a level-up would and open it. */
export function openQueued(r: Fixture, cost: number = r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx)): HandOverlay {
  r.state.xp.handQueue.push({ level: r.state.xp.level, cost });
  r.ctx.modules.cards.openHand(r.state, r.ctx);
  return handOf(r.state);
}

/** Close and Resume: the state through JSON and back, under a new context of the same modules. */
export function resume<T extends Fixture>(r: T): T {
  const state = JSON.parse(JSON.stringify(r.state)) as State;
  return { ...r, state, ctx: new SimCtx(state, r.data, r.modules) };
}

// ---------------------------------------------------------------------------------------------------
// Rides under the loop with the registry of the game (the real rider and field beside the cards and the chests).

export type Script = Record<number, (state: State, ctx: Ctx) => void>;
/** The registry of the game with an enemies module that plays a script by the world's tick. */
export function scripted(script: Script, init: (state: State, ctx: Ctx) => void = () => {}): Modules {
  const base = buildModules();
  return { ...base, enemies: { ...base.enemies, init, move(state, ctx) { script[state.clock.tick]?.(state, ctx); } } };
}

/** Step, collecting the events; the open overlay's guard is waited out before `answer` gives its input. */
export function run(sim: Sim, steps: number, events: SimEvent[], answer: (sim: Sim) => Parameters<Sim['step']>[0] = () => []): void {
  for (let i = 0; i < steps && sim.state.run.end === null; i++) {
    const overlay = sim.state.run.overlay;
    events.push(...sim.step(overlay !== null && sim.state.run.gateTick >= overlay.inputFrom ? answer(sim) : []).events);
  }
}
