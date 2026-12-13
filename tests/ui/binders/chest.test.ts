// The binder of the chest's summary. A chest is dropped under the rider of a real ride (createSim on the
// registry of the game, with an enemies module of the test that drops it where an elite would fall), the
// rules open it, and the binder is run on every file of the moment the flow names: the four shapes at the
// three text sizes. What the rows say is then compared with what Collect really does. No number of the game
// is typed: every expectation is read from the state, the data's words or a named setting.
import '../fit/limit-loop';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { relics, settingNumber } from '../../../src/data/index';
import { RELIC_IDS } from '../../../src/sim/cards/pool';
import { levelId, parseLevelId } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, RunStart, Sim, State } from '../../../src/sim/index';
import { count, each } from '../../../src/ui/bind';
import { REDRAW_DIM_NONE, REDRAW_DIM_USED, bind, chestOf, redrawDim, rewardRows, screens } from '../../../src/ui/binders/chest';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';

const FIRST = 1;
/** The text keys of the chest's own words (a row's rank change, the badge of a chosen change). */
const OF_CHEST = 'run.chest.';
const SEED = 1;
const CAP = settingNumber('rank_cap');
/**
 * So that a sum shown raw would not match what Collect credits, the ride is one of the land after the first
 * (the land's factor is above one) with ranks of the permanent Gold gain in its start, as many as a hand has
 * cards: the weapons of the game make the build's Gold gain of them. Neither is written into the state here.
 */
const GOLD_RANKS = settingNumber('hand_size');
const folder = (id: string): URL => new URL(`../../../src/ui/layouts/${id}/`, import.meta.url);
/** Every file of a screen's moment: each shape at each text size. */
function filesOf(id: string, moment: string): LayoutFile[] {
  return readdirSync(folder(id)).filter((name) => name.startsWith(`${moment}_`)).sort()
    .map((name) => JSON.parse(readFileSync(new URL(name, folder(id)), 'utf8')) as LayoutFile);
}
const allFiles = (id: string): LayoutFile[] => readdirSync(folder(id)).sort().map((name) => JSON.parse(readFileSync(new URL(name, folder(id)), 'utf8')) as LayoutFile);

interface Ride {
  /** Chest redraw bought. */
  redraw?: boolean;
  /** The build of the ride, made at tick 0 through the cards. */
  build: (state: State, ctx: Ctx) => void;
  /** The recipes the weapons call ready (the registry's weapons are a stub that names none). */
  recipes?: Recipe[];
}
function modulesOf(ride: Ride): Modules {
  const base = buildModules();
  return {
    ...base,
    weapons: { ...base.weapons, readyRecipes: () => ride.recipes ?? [] },
    enemies: {
      ...base.enemies,
      // The enemies of the test are no bodies: only this hand that makes the build and drops the chest.
      init() {},
      // At the first tick the build is made through the cards: every weapon the ride started with is taken to
      // rank_cap, so that the items the test names are the only ones a chest can rank. Then an elite falls
      // where the rider stands: its chest is touched at once and opens at the end of the tick.
      move(state, ctx) {
        if (state.clock.tick !== FIRST) return;
        for (const slot of [...state.build.weapons]) for (let r = slot.rank; r < CAP; r++) ctx.modules.cards.grant(state, ctx, slot.item);
        ride.build(state, ctx);
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}
/** Step with no input until the open overlay takes presses. */
function wait(sim: Sim): void {
  for (let overlay = sim.state.run.overlay; overlay !== null && sim.state.run.gateTick < overlay.inputFrom; overlay = sim.state.run.overlay) sim.step([]);
}
function open(ride: Ride): Sim {
  const start: RunStart = firstRideStart();
  const first = parseLevelId(start.level);
  start.level = levelId({ ...first, land: first.land + FIRST });
  start.permanentRanks = { ...start.permanentRanks, up_gold: GOLD_RANKS };
  if (ride.redraw) start.purchases = { ...start.purchases, chestRedraw: true };
  const sim = createSim(start, SEED, 'computer', modulesOf(ride));
  while (sim.state.run.overlay === null) sim.step([]);
  wait(sim);
  // The chest's reveal (the contract's revision 1), where the chests have it, is skipped.
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(sim); }
  return sim;
}
const grant = (ids: readonly DataId[], rank = FIRST) => (state: State, ctx: Ctx): void => {
  for (const id of ids) for (let r = 0; r < rank; r++) ctx.modules.cards.grant(state, ctx, id);
};
const THREE = RELIC_IDS.slice(0, settingNumber('first_chest_rank_count'));

/** The words an element shows. */
const shown = (el: LayoutElement): string => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : nameOf(el.name_id ?? ''));
const visible = (elements: LayoutElement[]): LayoutElement[] => {
  const out: LayoutElement[] = [];
  const walk = (list: LayoutElement[]): void => { for (const el of list) if (el.hidden !== true) { out.push(el); walk(el.children ?? []); } };
  walk(elements);
  return out;
};
/** A file's copy with the run laid over it, and its reward rows as the file has them (found before the binder changes their words). */
interface Bound { elements: LayoutElement[]; rows: LayoutElement[] }
function bindNow(sim: Sim, file: LayoutFile): Bound {
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  bind(elements, { screen: 'chest', state: sim.state, ui: freshRunUi(), file });
  return { elements, rows };
}
/** The rows on show: the name and the rank words of each, in order (the lines of the rank it brings are held by chest-lines.test.ts). */
function rowsShown(b: Bound): string[][] {
  const seen = visible(b.elements);
  return b.rows.filter((row) => seen.includes(row)).map((row) => visible(row.children ?? []).filter((el) => el.name_id !== undefined || el.text !== undefined || (el.text_key !== undefined && el.text_key.startsWith(OF_CHEST))).map(shown).sort());
}
/** The shown name of a relic, by the data's view of the relics. */
const relicName = (id: DataId): string => (relics.items as Record<string, { name: string }>)[id]!.name;
/** The files of the moment the flow shows for the state. */
function filesNow(sim: Sim): LayoutFile[] {
  const now = runScreen(sim.state, freshRunUi());
  expect(now.id).toBe('chest');
  const files = filesOf(now.id, now.moment!);
  expect(files.length).toBeGreaterThan(0);
  return files;
}
const byKey = (b: Bound | LayoutElement[], key: string): LayoutElement[] => visible(Array.isArray(b) ? b : b.elements).filter((el) => el.text_key === key);

describe('the binder of the chest', () => {
  it('is found by its file for the screen it names', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
  });

  it('shows one row for each item that takes ranks, from the rank carried to the rank Collect gives, and the gold Collect credits', () => {
    const sim = open({ build: grant(THREE) });
    const overlay = chestOf(sim.state)!;
    expect(overlay.places.length).toBe(settingNumber('first_chest_rank_count'));
    // What the places give, counted here from the places and the build, not by the binder's own reading.
    const items = [...new Set(overlay.places.map((p) => p.item!))];
    const carried = new Map(sim.state.build.relics.map((s) => [s.item, s.rank]));
    const want = items.map((item) => [relicName(item), words('run.chest.rank_change', { from: carried.get(item)!, to: carried.get(item)! + overlay.places.filter((p) => p.item === item).length })].sort());
    const files = filesNow(sim);
    const amounts = new Set<string>();
    let hud = 0;
    for (const file of files) {
      const elements = bindNow(sim, file);
      const rows = rowsShown(elements);
      // A file with fewer rows than the chest has rewards shows the first of them (the summary of one).
      expect(rows.length).toBe(Math.min(want.length, rewardRows(file.elements).length));
      expect(rows).toEqual(want.slice(0, rows.length));
      for (const el of byKey(elements, 'run.chest.gold')) amounts.add(String(el.vars!['amount']));
      // The HUD of the file is the run's.
      for (const el of byKey(elements, 'run.hud.level')) { expect(shown(el)).toBe(words('run.hud.level', { run_level: sim.state.xp.level })); hud += 1; }
    }
    expect(hud).toBeGreaterThan(0);
    expect(files.some((file) => rowsShown(bindNow(sim, file)).length === want.length)).toBe(true);
    // Collect: the gold of the HUD rises by the amount every file showed, and each item stands at the rank its row named.
    const before = sim.state.gold.collected;
    sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    expect(sim.state.run.overlay).toBeNull();
    expect([...amounts]).toEqual([count(sim.state.gold.collected - before)]);
    expect(sim.state.gold.collected - before).toBeGreaterThan(sim.state.field.chests[0]!.baseGold);
    const after = items.map((item) => [relicName(item), words('run.chest.rank_change', { from: carried.get(item)!, to: sim.state.build.relics.find((s) => s.item === item)!.rank })].sort());
    expect(after).toEqual(want);
  });

  it('shows the gold paid where no rank can be given as the note under the cards, credited as Collect credits it', () => {
    // One carried item, one rank under rank_cap: the first place takes the rank, the others pay gold.
    const sim = open({ build: grant(THREE.slice(0, FIRST), CAP - FIRST) });
    const overlay = chestOf(sim.state)!;
    expect(overlay.places.map((p) => p.kind)).toContain('gold');
    const elements = filesNow(sim).map((file) => bindNow(sim, file));
    const chestState = structuredClone(sim.state);
    sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    const lines = sim.state.gold.lines;
    const want = [
      [relicName(THREE[0]!), words('run.chest.rank_change', { from: CAP - FIRST, to: CAP })].sort(),
      [words('run.chest.overflow', { amount: count(lines['chest_overflow_gold']!) })],
    ];
    // The flow gives the composed file of the overflow: the item's row as a card, the gold paid as the note under the cards.
    expect(runScreen(chestState, freshRunUi()).moment).toBe('chest_overflow');
    for (const bound of elements) {
      expect(rowsShown(bound)).toEqual(want.slice(0, FIRST));
      expect(byKey(bound, 'run.chest.overflow').map(shown)).toEqual(want[FIRST]);
      // The gold block is the whole of what Collect credits: the chest's line and the overflow's (the composed chest_overflow).
      expect(byKey(bound, 'run.chest.gold').map(shown)).toEqual([words('run.chest.gold', { amount: count(lines['chest_gold']! + lines['chest_overflow_gold']!) })]);
    }
  });

  it('shows a chosen change as the first row, by the result\'s name and the word of its kind', () => {
    const base = firstRideStart().loadout.starter;
    const into = nameOf(`evolved_${base}`) === `[evolved_${base}]` ? base : `evolved_${base}`;
    const recipe: Recipe = { into, kind: 'evolve', from: [base] };
    const sim = open({ build: grant(THREE), recipes: [recipe] });
    expect(chestOf(sim.state)!.stage).toBe('choice');
    sim.step([{ type: 'prompt', prompt: 'chestChoice', choice: into }]);
    wait(sim);
    expect(chestOf(sim.state)!.stage).toBe('summary');
    for (const file of filesNow(sim)) {
      const rows = rowsShown(bindNow(sim, file));
      expect(rows[0]).toEqual([nameOf(into), words('run.chest.choice_badge_evolve')].sort());
      expect(rows.length).toBeLessThanOrEqual(chestOf(sim.state)!.places.length);
    }
  });

  it('leaves Redraw out when it was not bought, on every file of the screen', () => {
    const sim = open({ build: grant(THREE) });
    expect(sim.state.meta.start.purchases.chestRedraw).toBe(false);
    for (const file of allFiles('chest')) {
      const elements = bindNow(sim, file);
      for (const key of ['run.chest.redraw', REDRAW_DIM_USED, REDRAW_DIM_NONE]) expect(byKey(elements, key)).toEqual([]);
    }
  });

  it('shows Redraw with its charges while the rules would take it; after it, dim, with the line "used this run"', () => {
    const sim = open({ redraw: true, build: grant(THREE) });
    expect(sim.state.charges.redraw).toBe(settingNumber('chest_redraw_charges'));
    expect(redrawDim(sim.state, chestOf(sim.state)!)).toBeNull();
    for (const file of filesNow(sim)) {
      const elements = bindNow(sim, file);
      const redraw = byKey(elements, 'run.chest.redraw');
      expect(redraw.map(shown)).toEqual([words('run.chest.redraw', { n: sim.state.charges.redraw })]);
      expect(redraw.every((el) => el.off !== true)).toBe(true);
      expect([...byKey(elements, REDRAW_DIM_USED), ...byKey(elements, REDRAW_DIM_NONE)]).toEqual([]);
    }
    // The rules agree: the press is taken and spends the charge.
    const charges = sim.state.charges.redraw;
    sim.step([{ type: 'prompt', prompt: 'chestRedraw' }]);
    wait(sim);
    expect(charges - sim.state.charges.redraw).toBe(chestOf(sim.state)!.redraws);
    expect(sim.state.charges.redraw).toBe(0);
    expect(redrawDim(sim.state, chestOf(sim.state)!)).toBe(REDRAW_DIM_USED);
    for (const file of filesNow(sim)) {
      const elements = bindNow(sim, file);
      const redraw = byKey(elements, 'run.chest.redraw');
      expect(redraw.map(shown)).toEqual([words('run.chest.redraw', { n: sim.state.charges.redraw })]);
      expect(redraw.every((el) => el.off === true)).toBe(true);
      expect([...byKey(elements, REDRAW_DIM_USED), ...byKey(elements, REDRAW_DIM_NONE)].map(shown)).toEqual([words(REDRAW_DIM_USED)]);
    }
  });

  it('with a charge left and no other way to give the ranks, Redraw is dim with the line "nothing to redraw", and the rules spend nothing on it', () => {
    // One carried item: every rank place can only be its own.
    const sim = open({ redraw: true, build: grant(THREE.slice(0, FIRST)) });
    const overlay = chestOf(sim.state)!;
    expect(sim.state.charges.redraw).toBeGreaterThan(0);
    expect(redrawDim(sim.state, overlay)).toBe(REDRAW_DIM_NONE);
    // Every place is the one item's: one row for each position (LEAD-RULINGS.md l.653, LR494 (2)(e)), each from the rank before it.
    const want = overlay.places.map((_, at) => [relicName(THREE[0]!), words('run.chest.rank_change', { from: FIRST + at, to: FIRST + at + FIRST })].sort());
    expect(overlay.places.length).toBeGreaterThan(FIRST);
    for (const file of filesNow(sim)) expect(rowsShown(bindNow(sim, file))).toEqual(want);
    let reasons = 0;
    for (const file of allFiles('chest')) {
      const elements = bindNow(sim, file);
      const redraw = byKey(elements, 'run.chest.redraw');
      expect(redraw.every((el) => el.off === true && shown(el) === words('run.chest.redraw', { n: sim.state.charges.redraw }))).toBe(true);
      const said = [...byKey(elements, REDRAW_DIM_USED), ...byKey(elements, REDRAW_DIM_NONE)].map(shown);
      for (const line of said) expect(line).toBe(words(REDRAW_DIM_NONE));
      reasons += said.length;
    }
    expect(reasons).toBeGreaterThan(0);
    const places = structuredClone(overlay.places);
    const charges = sim.state.charges.redraw;
    sim.step([{ type: 'prompt', prompt: 'chestRedraw' }]);
    expect(sim.state.charges.redraw).toBe(charges);
    expect(chestOf(sim.state)!.places).toEqual(places);
  });

  it('leaves the file untouched, a screen opened from outside as its file stands, and every element of a live one named', () => {
    const sim = open({ redraw: true, build: grant(THREE) });
    for (const file of filesNow(sim)) {
      const before = JSON.stringify(file);
      const live = bound('chest', file, sim.state, freshRunUi(), true);
      expect(JSON.stringify(file)).toBe(before);
      expect(live).not.toBe(file);
      expect(bound('chest', file, null, freshRunUi(), false)).toBe(file);
      for (const el of each(live.elements)) if (el.hidden !== true && (el.text_key !== undefined || el.text !== undefined)) expect(shown(el)).not.toMatch(/^\[.*\]$|\{\w+\}/);
    }
  });
});
