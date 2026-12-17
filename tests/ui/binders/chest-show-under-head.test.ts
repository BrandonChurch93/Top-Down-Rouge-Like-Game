// THE CHEST'S LIGHT LIES UNDER THE HEAD (the lead's ruling of Dec 9, 2026, 7:28 AM MT, s2j (1): "where a peak
// holds no chest, the light of the chest does not lie over the head; the banner, its seal and its word read as
// at Text 100 in every window at the three sizes"; the row O2294).
//
// WHAT WAS WRONG. The guest that draws the show's light behind the cards (the beam behind each card, the wheel
// of rays: src/ui/chest-show-look.ts, the list `back`) is seated at the mark the chest's binder names
// `CHEST_SHOW_DEPTHS.under`. Where a chest is drawn the mark stands straight over it, and every file lays its
// chest under the head. Where NO chest is drawn (a file that holds none, or one the cards hide) the binder laid
// the mark under the first item, which every file lays OVER the head: so the light washed the banner, its seal
// and its word. A peak of one item with no chest draws no light at all, which is why that one was not washed.
//
// WHAT IS HELD. In every carried file of the chest, at every part of the show that moves, at every count the
// data names, bound as the page binds it (with its sibling files): the mark stands under every piece of the
// head (the title's word and what stands across it: its plate, its crest) and under every item.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, settings } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { find } from '../../../src/ui/bind';
import { bind, chestOf, showMoment } from '../../../src/ui/binders/chest';
import type { ShowAt, ShowPart } from '../../../src/ui/binders/chest';
import { CHEST_SHOW_DEPTHS } from '../../../src/ui/chest-show-look';
import type { ChestShowShares } from '../../../src/ui/chest-show-look';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const KEY_TITLE = 'run.chest.title';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
/** The parts of the show that move: the binder names the depths of its paint in these. */
const MOVING: readonly ShowPart[] = ['lands', 'lid', 'rise', 'lock', 'peak'];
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
type Counted = ShowAt & Partial<ChestShowShares>;
const countedAt = (part: ShowPart, n: number): Counted => ({ locked: part === 'lock' || part === 'peak' ? n : 0, gold: null, part, step: 0, steps: STEPS, place: part === 'lock' ? n - FIRST : null, count: n, sinceFlash: null, rays: false, steady: false });

const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const cross = (a: LayoutElement, b: LayoutElement): boolean => box(a)[X]! < box(b)[X]! + box(b)[W]! - NEAR && box(b)[X]! < box(a)[X]! + box(a)[W]! - NEAR && box(a)[Y]! < box(b)[Y]! + box(b)[H]! - NEAR && box(b)[Y]! < box(a)[Y]! + box(a)[H]! - NEAR;

/**
 * The head as bound: the piece that holds the title's word, and every piece of the chest's own page that
 * stands across one of the head (its plate, its crest). Not of it: what is pinned (the run's own), what fills
 * the window (the field, the layer that dims the run), and what the show names a depth (the chest, an item,
 * the counter).
 */
function headOf(elements: LayoutElement[]): LayoutElement[] {
  const dim = elements.find((el) => el.dim !== undefined && el.dim !== false);
  const fills = (el: LayoutElement): boolean => dim !== undefined && box(el)[W]! >= box(dim)[W]! - NEAR && box(el)[H]! >= box(dim)[H]! - NEAR;
  const free = elements.filter((el) => el.hidden !== true && el.pin === undefined && el.box !== undefined && el.depth === undefined && !fills(el));
  const head = free.filter((el) => find([el], (d) => d.text_key === KEY_TITLE) !== null);
  for (let grew = head.length > 0; grew;) {
    grew = false;
    for (const el of free) if (!head.includes(el) && head.some((h) => cross(h, el))) { head.push(el); grew = true; }
  }
  return head;
}

describe('the chest\'s light lies under the head', () => {
  let sim: Sim;
  beforeAll(async () => { await widths(); sim = opened(); }, G2_READS_FILES_MS);

  it('in every file, at every moving part and every count, the mark of the light behind the items stands under the head and under every item', () => {
    const D = CHEST_SHOW_DEPTHS;
    const all = carried(SCREEN);
    const told: string[] = [];
    let read = 0;
    let bare = 0;
    let itemed = 0;
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const before = read;
      const own = all.filter((c) => c.family === family && c.size === size);
      const fileOf = (moment: string): LayoutFile | null => own.find((c) => c.moment === moment)?.file ?? null;
      for (const n of counts()) {
        const { state, overlay } = chestOfCount(sim, n);
        for (const part of MOVING) {
          const file = fileOf(showMoment(part, overlay));
          if (file === null) continue;
          const at = `${family}${size}, ${part} of ${n}`;
          const elements = structuredClone(file.elements);
          bind(elements, { screen: SCREEN, state: structuredClone(state), ui: { ...freshRunUi(), chestShow: countedAt(part, n) }, file, sibling: fileOf });
          read += FIRST;
          const marks = elements.filter((el) => el.depth === D.under);
          if (marks.length !== FIRST) { told.push(`${at}: the mark is laid ${marks.length} times`); continue; }
          const mark = elements.indexOf(marks[0]!);
          const head = headOf(elements);
          if (head.length <= FIRST) told.push(`${at}: the head is ${head.length} pieces`);
          if (!elements.some((el) => el.depth === D.chest)) bare += FIRST;
          const over = head.filter((el) => elements.indexOf(el) < mark);
          if (over.length > 0) told.push(`${at}: the light lies over ${over.map((el) => el.name).join(', ')}`);
          const items = elements.filter((el) => el.depth !== undefined && el.depth.startsWith(D.place(0).slice(0, -FIRST)));
          if (items.length > 0) itemed += FIRST;
          if (items.some((el) => elements.indexOf(el) < mark)) told.push(`${at}: the light lies over an item`);
        }
      }
      expect(read, `${family}${size}`).toBeGreaterThan(before);
    }
    expect(read).toBeGreaterThan(0);
    // The fault's own ground is read: a show with no chest drawn stands among them.
    expect(bare).toBeGreaterThan(0);
    expect(itemed).toBeGreaterThan(0);
    expect(told.length, `${told.length} of ${read} (${bare} with no chest drawn)\n${told.slice(0, 40).join('\n')}`).toBe(0);
  }, G2_READS_FILES_MS);
});
