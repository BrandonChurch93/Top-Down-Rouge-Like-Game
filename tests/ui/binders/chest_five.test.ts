// The chest of four and five rows, the war chest and the overflow, on the composed files the flow names
// (chest_war_chest, chest_overflow), at the four windows. The stubs drop no chest of five: the overlay is laid on
// the state by hand, as the chests module lays it. Every expectation is read from the state, the data or the words.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { relics, settingNumber } from '../../../src/data/index';
import type { ChestOverlay, ChestSource, State } from '../../../src/sim/contract/index';
import { count } from '../../../src/ui/bind';
import { credited, mostPlaces, REDRAW_DIM_USED, summaryForm } from '../../../src/ui/binders/chest';
import { words } from '../../../src/ui/words';
import { composed, makeCore } from '../../app/helpers';
import type { Core } from '../../../src/app/core';

/** One rank, one place of a list: a count. */
const STEP = 1;
const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
const RELICS = Object.keys(relics.items);
const relicName = (id: string): string => (relics.items as Record<string, { name: string }>)[id]!.name;

/** A ride with an open chest of the places given, dropped by the source given. */
function withChest(window: string, source: ChestSource, places: ChestOverlay['places'], countOf: number): { core: Core; state: State; overlay: ChestOverlay } {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source, baseGold: settingNumber('war_chest_gold'), opened: false, touched: true });
  const overlay: ChestOverlay = { kind: 'chest', chestId: id, stage: 'summary', count: countOf, choices: [], places, redraws: 0, inputFrom: state.run.gateTick };
  state.run.overlay = overlay;
  return { core, state, overlay };
}
const rank = (item: string) => ({ kind: 'rank' as const, item, rank: STEP, gold: 0 });
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const times = (list: string[], text: string): number => list.filter((t) => t === text).length;

describe('the chest of five places', () => {
  for (const window of WINDOWS) {
    it(`${window}: five rows, one for each place, on the file of five; Collect stands`, () => {
      const five = RELICS.slice(0, mostPlaces());
      const { core, state, overlay } = withChest(window, 'elite', five.map(rank), mostPlaces());
      expect(summaryForm(state, overlay)).toBe('five');
      expect(core.screen()).toEqual({ id: 'chest', moment: 'chest_war_chest' });
      const shown = texts(core);
      for (const item of five) expect(times(shown, relicName(item))).toBe(STEP);
      expect(times(shown, words('run.chest.rank_change', { from: 0, to: STEP }))).toBe(five.length);
      // Not a war chest: its pill is not shown; the chest's gold is what Collect credits.
      expect(shown).not.toContain(words('run.chest.war_gold', { amount: count(credited(state, settingNumber('war_chest_gold'))) }));
      expect(shown).toContain(words('run.chest.gold', { amount: count(credited(state, settingNumber('war_chest_gold'))) }));
      expect(composed(core).controls.filter((c) => c.enabled).map((c) => c.id)).toContain('run.chest.collect');
    });

    it(`${window}: two places on one item are two rows, the second from the rank the first gives`, () => {
      const five = RELICS.slice(0, mostPlaces());
      const places = five.map(rank);
      places[places.length - STEP] = { ...rank(five[0]!), rank: STEP + STEP };
      const { core } = withChest(window, 'elite', places, mostPlaces());
      expect(core.screen().moment).toBe('chest_war_chest');
      const shown = texts(core);
      expect(times(shown, relicName(five[0]!))).toBe(STEP + STEP);
      expect(shown).not.toContain(relicName(five[five.length - STEP]!));
      expect(times(shown, words('run.chest.rank_change', { from: STEP, to: STEP + STEP }))).toBe(STEP);
      expect(times(shown, words('run.chest.rank_change', { from: 0, to: STEP }))).toBe(five.length - STEP);
    });

    it(`${window}: five places of which one has no rank to give are four rows, and the gold paid is told once on the note, in no row`, () => {
      const paid = settingNumber('chest_overflow_gold');
      const four = RELICS.slice(0, mostPlaces() - STEP);
      const { core, state } = withChest(window, 'elite', [...four.map(rank), { kind: 'gold' as const, item: null, rank: 0, gold: paid }], mostPlaces());
      expect(core.screen().moment).toBe('chest_war_chest');
      const shown = texts(core);
      for (const item of four) expect(times(shown, relicName(item))).toBe(STEP);
      expect(times(shown, words('run.chest.rank_change', { from: 0, to: STEP }))).toBe(four.length);
      expect(times(shown, words('run.chest.overflow', { amount: count(credited(state, paid)) }))).toBe(STEP);
      // No name of the sample's five is left on show beside the four.
      expect(shown).not.toContain(relicName(RELICS[mostPlaces() - STEP]!));
    });

    it(`${window}: a war chest shows its pill with the war chest's gold as Collect credits it`, () => {
      const { core, state } = withChest(window, 'war', RELICS.slice(0, mostPlaces()).map(rank), mostPlaces());
      expect(texts(core)).toContain(words('run.chest.war_gold', { amount: count(credited(state, settingNumber('war_chest_gold'))) }));
    });

    it(`${window}: a chest of five with Redraw owned shows Redraw on the file of five, a control of the screen; spent, it is dim with its reason and takes no press`, () => {
      const five = RELICS.slice(0, mostPlaces());
      const { core, state } = withChest(window, 'war', five.map(rank), mostPlaces());
      const live = (): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
      // Not owned (a new save): no Redraw on the file of five, as before.
      expect(state.meta.start.purchases.chestRedraw).toBe(false);
      expect(live()).not.toContain('run.chest.redraw');
      expect(texts(core)).not.toContain(words('run.chest.redraw', { n: state.charges.redraw }));
      // Owned: the file of five stays, with Redraw on it.
      state.meta.start.purchases.chestRedraw = true;
      state.charges.redraw = settingNumber('chest_redraw_charges');
      expect(core.screen()).toEqual({ id: 'chest', moment: 'chest_war_chest' });
      expect(times(texts(core), words('run.chest.redraw', { n: state.charges.redraw }))).toBe(STEP);
      expect(composed(core).controls.map((c) => c.id)).toContain('run.chest.redraw');
      expect(live()).toContain('run.chest.collect');
      // Every row and the war chest's pill stand as without it.
      for (const item of five) expect(times(texts(core), relicName(item))).toBe(STEP);
      expect(times(texts(core), words('run.chest.war_gold', { amount: count(credited(state, settingNumber('war_chest_gold'))) }))).toBe(STEP);
      // Spent: dim, with the line that says why, and the press does nothing.
      state.charges.redraw = 0;
      expect(core.screen()).toEqual({ id: 'chest', moment: 'chest_war_chest' });
      expect(times(texts(core), words('run.chest.redraw', { n: 0 }))).toBe(STEP);
      expect(times(texts(core), words(REDRAW_DIM_USED))).toBe(STEP);
      expect(live()).not.toContain('run.chest.redraw');
      expect(core.act('run.chest.redraw')).toBe('none');
      expect(live()).toContain('run.chest.collect');
    });
    it(`${window}: a chest where no position gives a rank shows no row and the note once, with Collect`, () => {
      const paid = settingNumber('chest_overflow_gold');
      const gold = { kind: 'gold' as const, item: null, rank: 0, gold: paid };
      for (const places of [[gold], RELICS.slice(0, mostPlaces()).map(() => gold)]) {
        const { core, state } = withChest(window, 'elite', places, places.length);
        const shown = texts(core);
        expect(times(shown, words('run.chest.overflow', { amount: count(credited(state, paid * places.length)) }))).toBe(STEP);
        expect(shown.filter((t) => RELICS.map(relicName).includes(t))).toEqual([]);
        expect(composed(core).controls.filter((c) => c.enabled).map((c) => c.id)).toContain('run.chest.collect');
      }
    });
    it(`${window}: a smaller chest that pays gold for a rank it cannot give shows the cards and the note under them`, () => {
      const paid = settingNumber('chest_overflow_gold');
      const places = [rank(RELICS[0]!), { kind: 'gold' as const, item: null, rank: 0, gold: paid }];
      const { core, state, overlay } = withChest(window, 'elite', places, places.length);
      expect(overlay.count).toBeLessThan(mostPlaces());
      expect(summaryForm(state, overlay)).toBe('overflow');
      expect(core.screen()).toEqual({ id: 'chest', moment: 'chest_overflow' });
      const shown = texts(core);
      expect(times(shown, relicName(RELICS[0]!))).toBe(STEP);
      expect(times(shown, words('run.chest.overflow', { amount: count(credited(state, paid)) }))).toBe(STEP);
      expect(times(shown, words('run.chest.rank_change', { from: 0, to: STEP }))).toBe(STEP);
    });
  }
});
