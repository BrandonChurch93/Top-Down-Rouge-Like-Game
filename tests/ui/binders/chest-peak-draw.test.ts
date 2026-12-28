// THE CHEST IS DRAWN FROM THE LANDING'S SIZE TO ITS PEAK'S BOX, NEVER IN ONE STEP (the lead's ruling of Dec 9,
// 2026, 10:08 AM MT, s2l (5): "The change from the landing size to the files box is a drawn move within the
// cards rise, never in one step; under Reduce Motion your pick, named in the mail").
//
// HOW. The binder lays a mark of no paint at the peak (`CHEST_SHOW_DEPTHS.from`) whose box is the chest's box
// on the part before it (the lock's: the open piece at the landing's width on the one foot line); the composer tells its place as it tells the chest's; the look's drawer
// (src/ui/chest-show-look.ts, shares in, moves out) moves the chest's own depth from that place to the piece
// as it stands in the file's box, over the peak's first share (`LOOK.peak.draw`), and lays the mouth's light
// and the pillar on the chest as it is drawn on that step.
// PICK (the ruling: "within the cards rise"; the show draws no rise of the cards on the peak, they stand with
// its file on its first step): the move takes the peak's first share, the look's own figure.
// PICK (the ruling: "under Reduce Motion your pick"): nothing is drawn moving; the chest stands in its file's
// box from the peak's first step.
//
// No number of the game is typed: the counts are the data's, the boxes the files', the look's page made up.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, settings } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { each } from '../../../src/ui/bind';
import { bind, chestOf, showMoment } from '../../../src/ui/binders/chest';
import type { ShowAt, ShowPart } from '../../../src/ui/binders/chest';
import { CHEST_SHOW_DEPTHS, LOOK, chestShowLook, chestShowPlaces } from '../../../src/ui/chest-show-look';
import type { ChestShowMove, ChestShowPlaces, ChestShowShares } from '../../../src/ui/chest-show-look';
import { freshRunUi } from '../../../src/ui/flow';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import type { Rect } from '../../../src/ui/window-rule';
import { referenceSize } from '../../../src/ui/window-rule';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried, composedOf } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const PEAK: ShowPart = 'peak';
const BEFORE_PEAK: readonly ShowPart[] = ['lands', 'lid', 'rise', 'lock'];
/** The part before the peak: its chest is the open piece at the landing's size. */
const LOCK: ShowPart = 'lock';
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
/** A made-up length of a moment in steps and a made-up window: the test's own, not the game's. */
const STEPS = 40;
const WINDOW = { width: 1600, height: 900 };
const HALF = 2;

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
const counted = (part: ShowPart, n: number, more: Partial<ChestShowShares> = {}): Given => ({
  ...freshRunUi(), chestShow: { locked: n, gold: null, part, step: 0, steps: STEPS, place: null, count: n, sinceFlash: null, rays: false, steady: false, ...more },
});
const marks = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.depth === CHEST_SHOW_DEPTHS.from);
const chestOf1 = (elements: LayoutElement[]): LayoutElement | null => elements.find((el) => el.depth === CHEST_SHOW_DEPTHS.chest) ?? null;

describe('the binder lays the landing\'s box at a peak the show counts, for the look to draw the chest from', () => {
  let sim: Sim;
  beforeAll(async () => { await widths(); sim = opened(); }, G2_READS_FILES_MS);

  it('keeps reward cards off the moving lid, not only its final box (upright sample still4)', () => {
    const files = carried(SCREEN);
    const faults: string[] = [];
    const checked = new Set<string>();
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const sibling = (moment: string) => files.find(c => c.family === family && c.size === size && c.moment === moment)?.file ?? null;
      for (const n of counts()) {
        const { state, overlay } = chestOfCount(sim, n);
        const page = (part: ShowPart, step: number) => {
          const file = sibling(showMoment(part, overlay))!;
          const elements = structuredClone(file.elements);
          const at: ChestShowShares = { part, step, steps: STEPS, place: part === LOCK ? n - 1 : null, count: n, sinceFlash: null, rays: false, steady: false };
          bind(elements, { screen: SCREEN, state, ui: counted(part, n, at), file, sibling });
          const ref = referenceSize(file.shape);
          const places = chestShowPlaces(composedOf(file, elements).depths ?? [], { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt });
          return { places, at };
        };
        const { places: scene, at } = page(PEAK, 0);
        if (!scene.chest || !scene.from) continue;
        expect(scene.items).toHaveLength(n);
        checked.add(family);
        const { chest, from } = scene;
        const fit = Math.min(chest.width / from.width, chest.height / from.height);
        const rect = { x: chest.x + (chest.width - from.width * fit) / HALF, y: chest.y + (chest.height - from.height * fit) / HALF, width: from.width * fit, height: from.height * fit };
        const lock = page(LOCK, STEPS - 1);
        const painted = (r: Rect, moves: ChestShowMove[], depth: string) => {
          const m = moves.find(move => move.depth === depth);
          if (!m) return r;
          return { x: m.about.x + (r.x - m.about.x) * m.sx + m.dx, y: m.about.y + (r.y - m.about.y) * m.sy + m.dy, width: r.width * m.sx, height: r.height * m.sy };
        };
        const last = painted(lock.places.chest!, chestShowLook(lock.at, lock.places).moves, CHEST_SHOW_DEPTHS.chest);
        for (let step = 0; step <= Math.ceil(LOOK.peak.draw * STEPS); step++) {
          const { moves } = chestShowLook({ ...at, step }, scene);
          const lid = painted(rect, moves, CHEST_SHOW_DEPTHS.chest);
          if (step === 0) for (const key of ['x', 'y', 'width', 'height'] as const)
            expect(lid[key], `${family}${size} x${n}: jump in ${key} from last lock to peak`).toBeCloseTo(last[key], 3);
          for (const item of scene.items) {
            const card = painted(item.rect, moves, CHEST_SHOW_DEPTHS.place(item.place));
            expect(card).toEqual(item.rect);
            const overlap = Math.min(card.x + card.width, lid.x + lid.width) - Math.max(card.x, lid.x);
            if (overlap > NEAR && card.y + card.height > lid.y + NEAR && card.y < lid.y + lid.height - NEAR)
              faults.push(`${family}${size} x${n} step ${step} card ${item.place}: bottom ${card.y + card.height}, lid ${lid.y}`);
          }
        }
      }
    }
    expect([...checked]).toEqual([...FAMILIES]);
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('in every window at the three Text sizes, for every count: a peak whose chest is drawn holds one mark of no paint with the box the chest has on the part before it; a still, a peak with no chest and every part before the peak hold none', () => {
    const all = carried(SCREEN);
    const told: string[] = [];
    let [laid, none] = [0, 0];
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const own = all.filter((c) => c.family === family && c.size === size);
      const fileOf = (moment: string): LayoutFile | null => own.find((c) => c.moment === moment)?.file ?? null;
      for (const n of counts()) {
        const { state, overlay } = chestOfCount(sim, n);
        const at = `${family}${size || ' at Text 100'}, a chest of ${n}`;
        const page = (part: ShowPart, ui: RunUi): LayoutElement[] => {
          const file = fileOf(showMoment(part, overlay))!;
          const elements = structuredClone(file.elements);
          bind(elements, { screen: SCREEN, state: structuredClone(state), ui, file, sibling: fileOf });
          return elements;
        };
        for (const part of BEFORE_PEAK) if (marks(page(part, counted(part, n))).length > 0) told.push(`${at}: the part ${part} holds the mark`);
        if (marks(page(PEAK, freshRunUi())).length > 0) told.push(`${at}: a still of the peak holds the mark`);
        const landing = chestOf1(page(LOCK, counted(LOCK, n)));
        for (const steady of [false, true]) {
          const peak = page(PEAK, counted(PEAK, n, { steady }));
          const chest = chestOf1(peak);
          const from = marks(peak);
          if (chest === null || chest.hidden === true) {
            none += FIRST;
            if (from.length > 0) told.push(`${at}: no chest is drawn and the mark is laid`);
            continue;
          }
          laid += FIRST;
          if (from.length !== FIRST) { told.push(`${at}: ${from.length} marks`); continue; }
          const mark = from[0]!;
          if (Object.keys(mark).some((key) => !['name', 'depth', 'box'].includes(key))) told.push(`${at}: the mark holds ${Object.keys(mark).join(', ')}`);
          if (landing === null || landing.box === undefined) { told.push(`${at}: the part before the peak holds no chest`); continue; }
          if (mark.box === undefined || mark.box.some((v, i) => Math.abs(v - landing.box![i]!) > NEAR)) told.push(`${at}: the mark's box ${JSON.stringify(mark.box)} is not the box of the part before, ${JSON.stringify(landing.box)}`);
        }
      }
    }
    console.log(`the landing's box at the peak: ${laid} peaks with a chest hold it, ${none} with no chest hold none; ${told.length} faults`);
    expect(laid).toBeGreaterThan(0);
    expect(none).toBeGreaterThan(0);
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);
});

describe('the look draws the chest from the landing\'s box to its peak\'s, over the peak\'s first share', () => {
  const rect = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height });
  /** A made-up page: the peak's box low in the middle, the landing's larger and higher, of another shape than the box; three cards over them. */
  const side = WINDOW.width / (HALF + HALF + HALF + HALF);
  const from = rect(WINDOW.width / HALF - side * HALF, WINDOW.height - side * (HALF + HALF), side * (HALF + HALF), side * (HALF + FIRST));
  const chest = rect(WINDOW.width / HALF - side, WINDOW.height - side * (HALF + FIRST) / HALF, side * HALF, side);
  const places: ChestShowPlaces & { from?: Rect | null } = {
    chest, from,
    items: [0, FIRST, HALF].map((place) => ({ place, rect: rect(side * (place + HALF), side / HALF, side, side) })),
    coin: rect(WINDOW.width - side, WINDOW.height - side / HALF, side / HALF, side / HALF),
    window: WINDOW,
  };
  /** The piece as the painter lays it in the peak's box: whole, centred, of the landing's shape. */
  const k = Math.min(chest.width / from.width, chest.height / from.height);
  const rest = rect(chest.x + (chest.width - from.width * k) / HALF, chest.y + (chest.height - from.height * k) / HALF, from.width * k, from.height * k);
  const shares = (step: number, more: Partial<ChestShowShares> = {}): ChestShowShares => ({ part: 'peak', step, steps: STEPS, place: null, count: places.items.length, sinceFlash: null, rays: false, steady: false, ...more });
  const moveOf = (step: number, more: Partial<ChestShowShares> = {}, on: ChestShowPlaces = places): ChestShowMove | undefined => chestShowLook(shares(step, more), on).moves.find((m) => m.depth === CHEST_SHOW_DEPTHS.chest);
  /** Where a move draws a rect: scaled about its point, then moved. */
  const drawn = (r: Rect, m: ChestShowMove | undefined): Rect => (m === undefined ? r : rect(m.about.x + (r.x - m.about.x) * m.sx + m.dx, m.about.y + (r.y - m.about.y) * m.sy + m.dy, r.width * m.sx, r.height * m.sy));
  const near = (a: Rect, b: Rect): boolean => Math.abs(a.x - b.x) < NEAR && Math.abs(a.y - b.y) < NEAR && Math.abs(a.width - b.width) < NEAR && Math.abs(a.height - b.height) < NEAR;
  /** The steps of the peak's first share. */
  const drawing = Math.ceil(LOOK.peak.draw * STEPS);

  it('the composer\'s depths give the place back: the mark\'s name is its own, and a page with none has none', () => {
    const names = [CHEST_SHOW_DEPTHS.chest, CHEST_SHOW_DEPTHS.under, CHEST_SHOW_DEPTHS.mid, CHEST_SHOW_DEPTHS.over, CHEST_SHOW_DEPTHS.coin, CHEST_SHOW_DEPTHS.place(0)];
    expect(names).not.toContain(CHEST_SHOW_DEPTHS.from);
    const read = chestShowPlaces([{ name: CHEST_SHOW_DEPTHS.chest, rect: chest }, { name: CHEST_SHOW_DEPTHS.from, rect: from }], WINDOW) as ChestShowPlaces & { from?: Rect | null };
    expect(read.from).toEqual(from);
    expect((chestShowPlaces([{ name: CHEST_SHOW_DEPTHS.chest, rect: chest }], WINDOW) as ChestShowPlaces & { from?: Rect | null }).from ?? null).toBeNull();
  });

  it('on the peak\'s first step the chest is drawn where the landing\'s stood, of one shape; it is at rest in its box as the share ends and after; no step takes more than the half of the way', () => {
    expect(drawing).toBeGreaterThan(HALF);
    expect(drawing).toBeLessThan(STEPS);
    const first = moveOf(0)!;
    expect(first).toBeDefined();
    expect(Math.abs(first.sx - first.sy)).toBeLessThan(NEAR);
    expect(first.alpha).toBe(1);
    expect(near(drawn(rest, first), from), JSON.stringify([drawn(rest, first), from])).toBe(true);
    let wide = from.width;
    for (let step = FIRST; step < STEPS; step++) {
      const now = drawn(rest, moveOf(step));
      // It only draws in, about the middle of its foot, and never by more than the half of the whole way a step.
      expect(now.width).toBeLessThanOrEqual(wide + NEAR);
      expect(wide - now.width).toBeLessThanOrEqual((from.width - rest.width) / HALF + NEAR);
      wide = now.width;
      if (step >= drawing) expect(near(now, rest), `step ${step}`).toBe(true);
    }
    expect(near(drawn(rest, moveOf(STEPS - FIRST)), rest)).toBe(true);
  });

  it('the light stands on the chest as it is drawn: the look of the first step with the landing\'s box named is not the look without it, and the two are one when the move has ended', () => {
    const bare: ChestShowPlaces = { chest: rest, items: places.items, coin: places.coin, window: WINDOW };
    const lit = (step: number, on: ChestShowPlaces): string => { const l = chestShowLook(shares(step), on); return JSON.stringify([l.back, l.front, l.top]); };
    expect(lit(0, places)).not.toBe(lit(0, bare));
    expect(lit(STEPS - FIRST, places)).toBe(lit(STEPS - FIRST, bare));
  });

  it('Reduce Motion\'s word: nothing is drawn moving, the chest stands in its box from the first step; and a peak with no landing named moves no chest', () => {
    for (let step = 0; step < STEPS; step++) {
      expect(moveOf(step, { steady: true })).toBeUndefined();
      expect(moveOf(step, {}, { chest, items: places.items, coin: places.coin, window: WINDOW })).toBeUndefined();
    }
  });
});
