// THE CHEST AT THE PEAK STANDS BY ITS FILE'S OWN BOX (the lead's ruling of Dec 9, 2026, 10:08 AM MT, s2l (5),
// which turns two of his of Dec 6 for the peak: 2:52 AM, "ONE CHEST, ONE SIZE", and 8:38 AM, a chest more than
// half covered is drawn no more): "Landing and opening keep the landing size. At the peak the chest stands by
// the files own box, and none where the file holds none ... A failing test first: at every peak the chest is
// drawn whole and clear of every card and of the note, or it is not drawn."
//
// WHY. The carried files lay the peak's chest by the composed look's own table (research/round7/compose/look/
// chest/RULES.md l.67: the chest's share of its painted width at Text 100, 125 and 150; rule 21: "The opened
// chest is drawn whole and clear, or not at all, on every peak and summary ... No card and no note lies over
// its lid"). The binder gave every chest the landing's width on one foot line, and at that size the peak's
// cards lay on the lid (the iPad with one at Text 125: 38.1% of it; with five: 50.0%) or hid it (the iPad with
// one at Text 150: 55.3%; the upright phone with five at Text 100: 73.3%).
//
// WHAT IS HELD, in every window at the three Text sizes, for a chest of every count the data names, bound as
// the page binds it (with its sibling files): as a still, in the moving show, and in the moving show of the
// run's first chest with its lesson standing:
//   1. a peak whose file holds no chest is given none;
//   2. a chest that is drawn stands in its file's own box, whole inside the window, and nothing that is drawn
//      over it with words of the text table (a card, the note, the lesson's plate, the gold, a button) meets
//      that box;
//   3. a chest that is not drawn has its reason on that page: something with such words meets its file's box.
// No number of the game is typed: the counts are the data's, the boxes the files'.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, settings } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { find } from '../../../src/ui/bind';
import { bind, chestOf, showMoment } from '../../../src/ui/binders/chest';
import type { ShowAt, ShowPart } from '../../../src/ui/binders/chest';
import type { ChestShowShares } from '../../../src/ui/chest-show-look';
import { standInPart } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import type { RunUi } from '../../../src/ui/flow';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const PEAK: ShowPart = 'peak';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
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
/** A first ride whose first tick drops a chest under the rider: the rules open it, and its show stands. */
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
/** That chest as a chest of `n` places, each a rank of another item. */
function chestOfCount(sim: Sim, n: number): { state: State; overlay: ChestOverlay } {
  const state = structuredClone(sim.state);
  const overlay = chestOf(state)!;
  const pattern = overlay.places.find((p) => p.kind === 'rank')!;
  overlay.count = n;
  overlay.places = ranks(n).map((r): ChestPlace => ({ ...pattern, item: r.item, rank: r.rank }));
  return { state, overlay };
}

/** What the app gives on a ride beside the rules' state: the lessons' facts, what the save has seen, where the show stands. */
type Counted = ShowAt & Partial<ChestShowShares>;
type Given = RunUi & { lesson?: unknown; lessonsSeen?: readonly string[]; chestShow?: Counted | null };
const FACTS = { device: 'touch', paletteDefault: true } as const;
const counted = (n: number): Counted => ({ locked: n, gold: null, part: PEAK, step: 0, steps: STEPS, place: null, count: n, sinceFlash: null, rays: false, steady: false });
/** The three ways a peak is bound: a still, the moving show, the moving show of the run's first chest with its lesson. */
const WAYS: readonly { name: string; ui: (n: number) => Given }[] = [
  { name: 'a still', ui: () => freshRunUi() },
  { name: 'the show', ui: (n) => ({ ...freshRunUi(), chestShow: counted(n) }) },
  { name: 'the show with the first chest\'s lesson', ui: (n) => ({ ...freshRunUi(), lesson: FACTS, lessonsSeen: [], chestShow: counted(n) }) },
];

const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => box(el)[Y]! + box(el)[H]!;
const right = (el: LayoutElement): number => box(el)[X]! + box(el)[W]!;
const meets = (a: number[], b: number[]): boolean => a[X]! < b[X]! + b[W]! - NEAR && b[X]! < a[X]! + a[W]! - NEAR && a[Y]! < b[Y]! + b[H]! - NEAR && b[Y]! < a[Y]! + a[H]! - NEAR;
const isCut = (part: string): boolean => COMMITTED.parts[part] !== undefined;
/** The chest of a file: what stands at its top, not pinned, with a picture that stands in for a piece the kit has cut. */
const chestOf1 = (elements: LayoutElement[]): LayoutElement | null => elements.find((el) => el.pin === undefined && el.box !== undefined && el.part === undefined && standInPart(el.picture, isCut) !== undefined) ?? null;
const hasTableWords = (el: LayoutElement): boolean => find([el], (d) => d.text_key !== undefined || d.name_id !== undefined) !== null;
/** What is drawn over a chest with words of the text table and meets a box. */
const over = (elements: LayoutElement[], chest: LayoutElement, at: number[]): LayoutElement[] =>
  elements.slice(elements.indexOf(chest) + FIRST).filter((el) => el.hidden !== true && el.pin === undefined && el.box !== undefined && hasTableWords(el) && meets(box(el), at));

describe('the chest at the peak stands by its file\'s own box, whole and clear, or is not drawn', () => {
  let sim: Sim;
  beforeAll(async () => { await widths(); sim = opened(); }, G2_READS_FILES_MS);

  it('in every window at the three Text sizes, for every count: none where the file holds none; a drawn chest in its file\'s box, inside the window, nothing with words on it; a chest not drawn has something on its box', () => {
    const all = carried(SCREEN);
    const told: string[] = [];
    const away: string[] = [];
    let [read, bare, drawn] = [0, 0, 0];
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const own = all.filter((c) => c.family === family && c.size === size);
      const fileOf = (moment: string): LayoutFile | null => own.find((c) => c.moment === moment)?.file ?? null;
      for (const n of counts()) {
        const { state, overlay } = chestOfCount(sim, n);
        const file = fileOf(showMoment(PEAK, overlay));
        if (file === null) { told.push(`${family}${size}, a chest of ${n}: no peak is carried`); continue; }
        const composed = chestOf1(file.elements);
        const window = file.elements.find((el) => el.dim !== undefined && el.dim !== false);
        for (const way of WAYS) {
          const at = `${family}${size || ' at Text 100'}, a chest of ${n}, ${way.name}`;
          const elements = structuredClone(file.elements);
          bind(elements, { screen: SCREEN, state: structuredClone(state), ui: way.ui(n), file, sibling: fileOf });
          read += FIRST;
          const chest = chestOf1(elements);
          if (composed === null) {
            bare += FIRST;
            if (chest !== null && chest.hidden !== true) told.push(`${at}: a chest is drawn and the file holds none`);
            continue;
          }
          if (chest === null) { told.push(`${at}: the file's chest is gone from the page`); continue; }
          const on = over(elements, chest, box(composed));
          if (chest.hidden === true) {
            away.push(`${at} (${on.map((el) => el.name).join(', ')})`);
            if (on.length === 0) told.push(`${at}: the chest is not drawn and nothing lies on its file's box`);
            continue;
          }
          drawn += FIRST;
          if (box(chest).some((v, i) => Math.abs(v - box(composed)[i]!) > NEAR)) told.push(`${at}: the chest stands at ${JSON.stringify(box(chest))}, its file's box is ${JSON.stringify(box(composed))}`);
          if (window !== undefined && (box(chest)[X]! < box(window)[X]! - NEAR || box(chest)[Y]! < box(window)[Y]! - NEAR || right(chest) > right(window) + NEAR || bottom(chest) > bottom(window) + NEAR)) told.push(`${at}: the chest leaves the window`);
          const lying = over(elements, chest, box(chest));
          if (lying.length > 0) told.push(`${at}: ${lying.map((el) => el.name).join(', ')} on the chest`);
        }
      }
    }
    console.log(`the chest at the peak: ${read} peaks bound, ${bare} of a file with no chest, ${drawn} chests drawn, ${away.length} not drawn${away.length > 0 ? `:\n  ${away.join('\n  ')}` : ''}; ${told.length} faults`);
    expect(read).toBe(FAMILIES.length * TEXT_SIZES.length * counts().length * WAYS.length);
    expect(drawn).toBeGreaterThan(0);
    expect(told.length, `${told.length} of ${read}\n${told.slice(0, 60).join('\n')}`).toBe(0);
  }, G2_READS_FILES_MS);
});
