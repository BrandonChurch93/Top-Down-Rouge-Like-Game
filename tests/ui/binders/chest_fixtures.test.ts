// The chest of five, the war chest, the overflow and five with an overflow, on the rides of the chests' own
// fixtures (tests/sim/chests/fixtures.ts: real rides, nothing of the overlay written by hand), bound on every
// file of the moment the flow names: four families by three text sizes. What the gold block shows is held
// against what the rules credit at Collect.
import '../fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { count } from '../../../src/ui/bind';
import { bind, credited, rewardRows, rewardsOf, summaryForm } from '../../../src/ui/binders/chest';
import { chestFile } from '../../../src/ui/chest-extras';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import { FAMILIES, textScales } from '../../../src/ui/window-rule';
import { words } from '../../../src/ui/words';
import { chestOfFive, fiveWithOverflow, overflowChest, warChest } from '../../sim/chests/fixtures';
import type { ChestRide } from '../../sim/chests/fixtures';

const folder = new URL('../../../src/ui/layouts/chest/', import.meta.url);
const filesOf = (moment: string): LayoutFile[] => readdirSync(folder).filter((name) => name.startsWith(`${moment}_`)).sort()
  .map((name) => JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as LayoutFile);
const visible = (elements: LayoutElement[]): LayoutElement[] => {
  const out: LayoutElement[] = [];
  const walk = (list: LayoutElement[]): void => { for (const el of list) if (el.hidden !== true) { out.push(el); walk(el.children ?? []); } };
  walk(elements);
  return out;
};
const shown = (el: LayoutElement): string => words(el.text_key!, el.vars);

/** Every file of the moment the flow gives the ride, bound; then Collect through the rules, and the gold it credited. */
function boundAll(ride: ChestRide, moment: string) {
  const state = ride.sim.state;
  expect(runScreen(state, freshRunUi())).toEqual({ id: 'chest', moment });
  const files = filesOf(moment);
  expect(files.length).toBe(FAMILIES.length * textScales().length);
  const laid = files.map((own) => {
    // As the page lays it: with what the file takes from the other composed files of its shape (src/ui/chest-extras.ts).
    const file = chestFile(own, state, (from, scale) => filesOf(from).find((f) => f.shape === own.shape && f.text_scale === scale) ?? null)!;
    const elements = structuredClone(file.elements);
    const rows = rewardRows(elements);
    bind(elements, { screen: 'chest', state, ui: freshRunUi(), file });
    const seen = visible(elements);
    return { seen, rows: rows.filter((row) => seen.includes(row)), byKey: (key: string) => seen.filter((el) => el.text_key === key) };
  });
  const rewards = rewardsOf(state, ride.overlay);
  const before = state.gold.collected;
  const pill = words('run.chest.war_gold', { amount: count(credited(state, settingNumber('war_chest_gold'))) });
  ride.sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
  return { laid, rewards, creditedGold: ride.sim.state.gold.collected - before, pill };
}

describe('the chests of the chests\' fixtures, on every file of their moment', () => {
  it('a chest of five: one row for each position, no war pill, the gold block what Collect credits', () => {
    const ride = chestOfFive();
    expect(summaryForm(ride.sim.state, ride.overlay)).toBe('five');
    const { laid, rewards, creditedGold, pill } = boundAll(ride, 'chest_war_chest');
    expect(rewards.length).toBe(ride.overlay.count);
    for (const file of laid) {
      expect(file.rows.length).toBe(ride.overlay.places.length);
      expect(file.byKey('run.chest.rank_change').length).toBe(ride.overlay.places.length);
      expect(file.byKey('run.chest.war_gold')).toEqual([]);
      expect(file.byKey('run.chest.gold').map(shown)).toEqual([words('run.chest.gold', { amount: count(creditedGold) })]);
      expect(file.byKey('run.chest.collect').length).toBeGreaterThan(0);
    }
    expect(pill.length).toBeGreaterThan(0);
  });

  it('a war chest: five rows and its pill with the war chest\'s gold', () => {
    const ride = warChest();
    expect(ride.chest.source).toBe('war');
    const { laid, creditedGold, pill } = boundAll(ride, 'chest_war_chest');
    for (const file of laid) {
      expect(file.rows.length).toBe(ride.overlay.places.length);
      expect(file.byKey('run.chest.war_gold').map(shown)).toEqual([pill]);
      expect(file.byKey('run.chest.gold').map(shown)).toEqual([words('run.chest.gold', { amount: count(creditedGold) })]);
    }
  });

  it('an overflow: a card for each rank and the note under them, the amount the sum', () => {
    const ride = overflowChest();
    const state = ride.sim.state;
    const ranks = ride.overlay.places.filter((p) => p.kind === 'rank').length;
    const spare = ride.overlay.places.reduce((sum, p) => sum + (p.kind === 'gold' ? p.gold : 0), 0);
    expect(spare).toBeGreaterThan(0);
    const note = words('run.chest.overflow', { amount: count(credited(state, spare)) });
    const { laid, creditedGold } = boundAll(ride, 'chest_overflow');
    for (const file of laid) {
      expect(file.rows.length).toBe(ranks);
      expect(file.byKey('run.chest.overflow').map(shown)).toEqual([note]);
      expect(file.byKey('run.chest.gold').map(shown)).toEqual([words('run.chest.gold', { amount: count(creditedGold) })]);
    }
  });

  it('five positions with one overflow: four rows of ranks, no row of gold, and the gold paid told once on the note', () => {
    const ride = fiveWithOverflow();
    const state = ride.sim.state;
    const ranks = ride.overlay.places.filter((p) => p.kind === 'rank').length;
    const spare = ride.overlay.places.reduce((sum, p) => sum + (p.kind === 'gold' ? p.gold : 0), 0);
    const note = words('run.chest.overflow', { amount: count(credited(state, spare)) });
    const { laid, creditedGold } = boundAll(ride, 'chest_war_chest');
    for (const file of laid) {
      expect(file.byKey('run.chest.rank_change').length).toBe(ranks);
      expect(file.byKey('run.chest.overflow').map(shown)).toEqual([note]);
      expect(file.byKey('run.chest.gold').map(shown)).toEqual([words('run.chest.gold', { amount: count(creditedGold) })]);
    }
  });
});
