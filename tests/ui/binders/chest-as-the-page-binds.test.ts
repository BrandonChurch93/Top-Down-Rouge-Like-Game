// THE CHEST IS BOUND ON THE PAGE AS IT IS BOUND IN THE TESTS (the fault of Dec 9, 2026, seen on the built page:
// the peak's chest stood in its file's box from the peak's first step, no move drawn, while every test of the
// move was green).
//
// THE CAUSE, READ. The page binds through `bound` (src/ui/bound.ts): the file it hands the binder IS the copy
// the binder writes on (`file.elements` is the list being bound). The tests of this folder hand the carried
// file beside a copy of its elements. A reading of "the file as carried" made after the binder has written
// (whether the file is a peak: its Skip and its reward rows) read the bound page on the page and the carried
// file in the tests, and the two answered unlike.
//
// THE RULE HELD HERE: every file of the chest, in every window at the three Text sizes, for every count, on
// every part of the show and as a still, is bound to the same page whichever way the file is handed.
//
// No number of the game is typed: the counts are the data's, the files the carried ones.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, settings } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { bind, chestOf, showMoment, summaryMoment } from '../../../src/ui/binders/chest';
import type { ShowAt, ShowPart } from '../../../src/ui/binders/chest';
import { bound } from '../../../src/ui/bound';
import type { ChestShowShares } from '../../../src/ui/chest-show-look';
import { freshRunUi } from '../../../src/ui/flow';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const PARTS: readonly ShowPart[] = ['lands', 'lid', 'rise', 'lock', 'calm', 'peak'];
/** A made-up length of a moment in steps: the test's own, not the game's. */
const STEPS = 40;

type RankCard = { weaponId: DataId; rank: number };
const counts = (): number[] => Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
function ranks(n: number): { item: DataId; rank: number }[] {
  const out: { item: DataId; rank: number }[] = [];
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) {
    if (out.length < n && !out.some((o) => o.item === card.weaponId)) out.push({ item: card.weaponId, rank: card.rank });
  }
  return out;
}
function opened(): Sim {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  while (sim.state.run.overlay === null) sim.step([]);
  return sim;
}
function chestOfCount(sim: Sim, n: number): { state: State; overlay: ChestOverlay } {
  const state = structuredClone(sim.state);
  const overlay = chestOf(state)!;
  const pattern = overlay.places.find((p) => p.kind === 'rank')!;
  overlay.count = n;
  overlay.places = ranks(n).map((r): ChestPlace => ({ ...pattern, item: r.item, rank: r.rank }));
  return { state, overlay };
}
type Counted = ShowAt & Partial<ChestShowShares>;
type Given = RunUi & { chestShow?: Counted | null };
const counted = (part: ShowPart, n: number): Given => ({
  ...freshRunUi(), chestShow: { locked: n, gold: null, part, step: 0, steps: STEPS, place: null, count: n, sinceFlash: null, rays: false, steady: false },
});

describe('the chest is bound to one page, whichever way its file is handed to the binder', () => {
  let sim: Sim;
  beforeAll(async () => { await widths(); sim = opened(); }, G2_READS_FILES_MS);

  it('in every window at the three Text sizes, for every count, on every part of the show, as a still and on the summary: the page as `bound` gives it (the file handed is the copy bound) is the page as a test binds it (the carried file beside a copy of its elements)', () => {
    const all = carried(SCREEN);
    const told: string[] = [];
    let pages = 0;
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const own = all.filter((c) => c.family === family && c.size === size);
      const fileOf = (moment: string): LayoutFile | null => own.find((c) => c.moment === moment)?.file ?? null;
      for (const n of counts()) {
        const { state, overlay } = chestOfCount(sim, n);
        const at = `${family}${size || ' at Text 100'}, a chest of ${n}`;
        const both = (moment: string, ui: RunUi, what: string): void => {
          const file = fileOf(moment);
          if (file === null) return;
          pages += FIRST;
          const beside: LayoutElement[] = structuredClone(file.elements);
          bind(beside, { screen: SCREEN, state: structuredClone(state), ui, file, sibling: fileOf });
          const asPage = bound(SCREEN, file, structuredClone(state), ui, true, fileOf).elements;
          if (JSON.stringify(asPage) !== JSON.stringify(beside)) told.push(`${at}, ${moment} ${what}: the page's ${asPage.length} elements are not the test's ${beside.length}`);
        };
        for (const part of PARTS) {
          both(showMoment(part, overlay), counted(part, n), `on the ${part} part of the show`);
          both(showMoment(part, overlay), freshRunUi(), `as a still of the ${part} part`);
        }
        both(summaryMoment(state, overlay), freshRunUi(), 'the summary');
      }
    }
    console.log(`the chest's page, both ways: ${pages} pages bound twice, ${told.length} unlike`);
    expect(pages).toBeGreaterThan(0);
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);
});
