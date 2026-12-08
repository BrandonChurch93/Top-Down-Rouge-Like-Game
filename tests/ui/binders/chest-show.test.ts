// The chest's show can be drawn (the lead's row of Dec 5, 2026, 8:30 PM MT, ROW 2: "Carry the five with their
// binders so that the chest's show can be drawn"; kit/addenda/030-the-chests-show.md). Its moving moments are
// composed files of their own (research/round7/compose/layouts/chest: chest_open, chest_burst, chest_lock_in,
// chest_peak_one, chest_peak_three, beside the carried chest_lands and chest_peak_five), and the binder shows
// the open chest on each: its own items, never the sample's, and the gold figure.
//   1. Every part of the show has its composed moment carried, in the four families at the three Text sizes,
//      for a chest of every count the data names.
//   2. The stream (chest_burst): one riser for each rank the chest brings, in the places' order, each the
//      item's own picture, inside the window.
//   3. The locks (chest_lock_in): one tile for each such place, in order; the places that have begun to lock
//      stand framed and the others unframed; no tile lies on another, on the head, on Skip or on the gold.
//   4. The peak: one card for each rank, with the item's name and its rank change; the peak of one shows the
//      lines of the rank too (RULES.md l.114, rule 25: "keeps the summary's card with its rank change and
//      every stat line").
//   5. The gold: nothing counted before the locks, the share the app's count gives through them, the chest's
//      whole gold on the peak; with no word of the app a file shows its moment at its end.
//   6. A chest with a change ready shows no item before the choice (addendum 030, rule 6).
//   7. No riser lies on another (the lead's ruling of Dec 6, 2026, 10:49 PM MT, F11: "the three items of the burst
//      do not lie over one another, spread them along the layouts own places so each picture is told apart at
//      the bursts end"), in every family, for a chest of every count.
//   8. The depths of the show's paint (src/ui/chest-show-look.ts `CHEST_SHOW_DEPTHS`), laid only while the app
//      counts a show: the chest, the mark over it, each item by its place, the counter and its coin, the mark
//      over the counter and under Skip; the composer tells each with its box.
//   9. The half-open lid (the same ruling, F10: "take the half-open lid when the kit builder has one, else as it
//      is"): it stands in the open chest's own box, on the lid's first share alone, and only where the kit has cut it.
//  10. The lock's own cut of the well (the lead's row of Dec 7, 2026, 6:25 PM MT, the kit builder's line for
//      kit/REQUESTS.md: "where the show draws chest_lock_in, a tile whose part is well.art.chosen is given the name
//      well.art.chosen.lock where the register holds that row, the name exported"): a framed tile of the lock's
//      file is named by the kit's small cut where the kit has cut it, and by the file's own well where it has not;
//      its box and all else stand, and nothing but such a tile is renamed. The cut's name stands whole in the
//      binder's code, so the kit's watches, which read the code for whole names, see who draws it.
// No number of the game is typed: every count, rank and item is read from src/data.
import '../fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber, settings } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { count, each, find, kids } from '../../../src/ui/bind';
import { HALF_OPEN_CHEST, KEY_GOLD, KEY_RANK, KEY_SKIP, LOCK_WELL, bind, chestOf, credited, itemName, layHalfLid, layLockWell, rewardRows, rewardsOf, showMoment, spareGold } from '../../../src/ui/binders/chest';
import type { ShowAt, ShowPart } from '../../../src/ui/binders/chest';
import { relicTags } from '../../../src/ui/card-lines';
import { CHEST_SHOW_DEPTHS, LOOK, chestShowPlaces } from '../../../src/ui/chest-show-look';
import type { ChestShowShares } from '../../../src/ui/chest-show-look';
import { standInPart } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import { ITEM_IDS, itemOf } from '../../../src/ui/item-art';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried, composedOf } from './g2-kit';
import type { Carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const HALF = FIRST / (FIRST + FIRST);
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
const EVERY_PART: readonly ShowPart[] = ['lands', 'lid', 'rise', 'lock', 'peak', 'calm'];
const OF_CHEST = 'run.chest.';

type RankCard = { weaponId: string; rank: number; lines: { key: string; fills: Record<string, string | number> }[] };
/** The lines a rank brings, by the data. */
function linesOf(item: DataId, rank: number): string[] {
  if ((relics.order as readonly string[]).includes(item)) return relicTags(item, rank).map((l) => words(l.key, l.vars));
  const card = (rankCards as unknown as Record<string, RankCard | undefined>)[`card.weapon.${item}.rank${rank}`];
  return card === undefined ? [] : card.lines.map((l) => words(l.key, l.fills));
}
/** The counts of places a chest may hold, by the data, rising. */
const counts = (): number[] => Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
/** As many ranks the data can pay as asked, each of another item: the weapons' rank cards in the data's order. */
function ranks(n: number): { item: DataId; rank: number }[] {
  const out: { item: DataId; rank: number }[] = [];
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) {
    if (out.length < n && !out.some((o) => o.item === card.weaponId)) out.push({ item: card.weaponId, rank: card.rank });
  }
  return out;
}

/** A first ride whose first tick drops a chest under the rider: the rules open it, and its show stands (the stage `reveal`). */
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

const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => box(el)[Y]! + box(el)[H]!;
const right = (el: LayoutElement): number => box(el)[X]! + box(el)[W]!;
const cross = (a: LayoutElement, b: LayoutElement): boolean => box(a)[X]! < right(b) - NEAR && box(b)[X]! < right(a) - NEAR && box(a)[Y]! < bottom(b) - NEAR && box(b)[Y]! < bottom(a) - NEAR;
const shown = (list: LayoutElement[]): LayoutElement[] => list.filter((el) => el.hidden !== true);
const itemAt = (el: LayoutElement): string | null => {
  const id = el.picture === undefined ? null : itemOf(el.picture);
  return id !== null && ITEM_IDS.has(id) ? id : null;
};
/** What stands on the page for an item of the show: a picture by itself (a riser), or a frame that holds nothing but one (a tile). A slot of the HUD is pinned and a card has a name. */
interface Stand { el: LayoutElement; item: string; framed: boolean; tile: boolean }
function stands(elements: LayoutElement[]): Stand[] {
  const out: Stand[] = [];
  for (const el of shown(elements)) {
    if (el.pin !== undefined) continue;
    const own = itemAt(el);
    if (own !== null) { out.push({ el, item: own, framed: false, tile: false }); continue; }
    const inside = shown(kids(el));
    const held = inside.length === FIRST ? itemAt(inside[0]!) : null;
    if (held !== null) out.push({ el, item: held, framed: el.part !== undefined, tile: true });
  }
  return out;
}
/** The window of a file: the layer that dims the run under the chest fills it. */
function windowOf(elements: LayoutElement[]): LayoutElement {
  const dim = elements.find((el) => el.dim !== undefined && el.dim !== false);
  if (dim === undefined) throw new Error('The file holds no dim layer');
  return dim;
}
/** What of the chest stands on the page with words of its own: the head, Skip, the gold. */
const worded = (elements: LayoutElement[]): LayoutElement[] => shown(elements).filter((el) => find([el], (d) => d.text_key?.startsWith(OF_CHEST) === true && d.name_id === undefined) !== null && rewardRows([el]).length === 0);
const goldOf = (elements: LayoutElement[]): string[] => [...each(elements)].filter((el) => el.text_key === KEY_GOLD).map((el) => String(el.vars?.amount));

/** Where the app's count stands, with the shares the look reads beside it (src/ui/chest-show-look.ts). */
type Counted = ShowAt & Partial<ChestShowShares>;
/** A made-up length of a moment in steps: the test's own, not the game's. */
const STEPS = 40;
/** The count as the app gives it on a step of a part: the first of `STEPS` unless said. */
const countedAt = (part: ShowPart, n: number, step = 0): Counted => ({ locked: part === 'lock' || part === 'peak' ? n : 0, gold: null, part, step, steps: STEPS, place: part === 'lock' ? n - FIRST : null, count: n, sinceFlash: null, rays: false, steady: part === 'calm' });
/** A file's elements as the binder leaves them, with its cards: the rows are found as the file lays them, before the binder writes their words. */
function boundRows(state: State, file: LayoutFile, at?: Counted): { elements: LayoutElement[]; rows: LayoutElement[] } {
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  const ui = at === undefined ? freshRunUi() : { ...freshRunUi(), chestShow: at };
  bind(elements, { screen: SCREEN, state, ui, file });
  return { elements, rows };
}
const bound = (state: State, file: LayoutFile, at?: Counted): LayoutElement[] => boundRows(state, file, at).elements;
const filesOf = (moment: string): Carried[] => carried(SCREEN).filter((c) => c.moment === moment);
/**
 * THE LOCK'S MOMENT IS OUT OF THE CARRY (the lead's question of Dec 6, 2026, 4:16 AM MT): its tiles name a
 * picture the kit holds for the menus (`well.art.chosen`), and a carried file of a ride's screen that names it
 * moves it to the base. No road of the app shows the moment yet. While none of its files is carried the lock is
 * no part of the lists here and its two cases are skipped, said so by the run; they hold again, with no line
 * changed, the day src/ui/layouts/CARRY.json names the moment.
 */
const LOCK_MOMENT = 'chest_lock_in';
const LOCK_WAITS = filesOf(LOCK_MOMENT).length === 0;
const PARTS: readonly ShowPart[] = EVERY_PART.filter((part) => part !== 'lock' || !LOCK_WAITS);
/** The chest's whole gold as Collect credits it: its base, and what its places pay where no rank is legal. */
function wholeGold(state: State, overlay: ChestOverlay): number {
  const chest = state.field.chests.find((c) => c.id === overlay.chestId)!;
  const spare = spareGold(overlay);
  return credited(state, chest.baseGold) + (spare > 0 ? credited(state, spare) : 0);
}

describe('the chest\'s show', () => {
  let sim: Sim;
  beforeAll(async () => { await widths(); sim = opened(); }, G2_READS_FILES_MS);

  it('the chest opened on a first ride stands in its show with the places the rules drew', () => {
    const overlay = chestOf(sim.state)!;
    expect(overlay.stage).toBe('reveal');
    expect(overlay.places.length).toBe(settingNumber('first_chest_rank_count'));
    expect(counts()).toContain(overlay.count);
  });

  it('every part of the show has its composed moment carried for a chest of every count, in the four families at the three Text sizes', () => {
    const told: string[] = [];
    for (const n of counts()) {
      const { overlay } = chestOfCount(sim, n);
      for (const part of PARTS) {
        const moment = showMoment(part, overlay);
        const names = filesOf(moment).map((c) => `${c.family}${c.size}`).sort();
        const want = FAMILIES.flatMap((f) => TEXT_SIZES.map((s) => `${f}${s}`)).sort();
        if (JSON.stringify(names) !== JSON.stringify(want)) told.push(`${part} of ${n}: ${moment} is carried as ${JSON.stringify(names)}`);
      }
    }
    expect(told).toEqual([]);
    // The peaks are three files, one for each count; the parts before them one file each for every count.
    const peaks = new Set(counts().map((n) => showMoment('peak', chestOfCount(sim, n).overlay)));
    expect(peaks.size).toBe(counts().length);
    expect(showMoment('calm', chestOf(sim.state)!)).toBe(showMoment('lid', chestOf(sim.state)!));
  }, G2_READS_FILES_MS);

  it('the stream: one riser for each rank the chest brings, in order, each the item\'s own picture, inside the window', () => {
    const told: string[] = [];
    for (const n of counts()) {
      const { state, overlay } = chestOfCount(sim, n);
      const want = rewardsOf(state, overlay).map((r) => r.item);
      expect(want.length).toBe(n);
      for (const { name, file } of filesOf(showMoment('rise', overlay))) {
        const elements = bound(state, file);
        const got = stands(elements);
        if (JSON.stringify(got.map((s) => s.item)) !== JSON.stringify(want)) told.push(`${name}, ${n}: shows ${JSON.stringify(got.map((s) => s.item))}, the chest brings ${JSON.stringify(want)}`);
        if (got.some((s) => s.tile)) told.push(`${name}, ${n}: a riser stands framed`);
        const win = windowOf(elements);
        for (const s of got) if (box(s.el)[X]! < box(win)[X]! - NEAR || right(s.el) > right(win) + NEAR || box(s.el)[Y]! < box(win)[Y]! - NEAR || bottom(s.el) > bottom(win) + NEAR) told.push(`${name}, ${n}: ${s.el.name} [${box(s.el).join(', ')}] leaves the window`);
        // In reading order: from the left to the right, as the places stand.
        got.forEach((s, i) => { if (i > 0 && box(s.el)[X]! <= box(got[i - FIRST]!.el)[X]!) told.push(`${name}, ${n}: ${s.el.name} does not stand right of ${got[i - FIRST]!.el.name}`); });
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);

  it.skipIf(LOCK_WAITS)('the locks: one tile for each place, in order; those that have begun to lock framed, the others not; no tile on another or on the chest\'s words', () => {
    const told: string[] = [];
    for (const n of counts()) {
      const { state, overlay } = chestOfCount(sim, n);
      const want = rewardsOf(state, overlay).map((r) => r.item);
      for (const { name, file } of filesOf(showMoment('lock', overlay))) {
        for (let locked = 0; locked <= n; locked++) {
          const elements = bound(state, file, { locked, gold: locked / n });
          const got = stands(elements);
          const at = `${name}, ${locked} of ${n}`;
          if (JSON.stringify(got.map((s) => s.item)) !== JSON.stringify(want)) told.push(`${at}: shows ${JSON.stringify(got.map((s) => s.item))}, the chest brings ${JSON.stringify(want)}`);
          if (got.some((s) => !s.tile)) told.push(`${at}: a place is no tile`);
          const framed = got.map((s) => s.framed);
          if (JSON.stringify(framed) !== JSON.stringify(want.map((_, i) => i < locked))) told.push(`${at}: framed ${JSON.stringify(framed)}`);
          const win = windowOf(elements);
          for (const s of got) if (box(s.el)[X]! < box(win)[X]! - NEAR || right(s.el) > right(win) + NEAR || box(s.el)[Y]! < box(win)[Y]! - NEAR || bottom(s.el) > bottom(win) + NEAR) told.push(`${at}: ${s.el.name} [${box(s.el).join(', ')}] leaves the window`);
          got.forEach((s, i) => { for (const other of got.slice(i + FIRST)) if (cross(s.el, other.el)) told.push(`${at}: ${s.el.name} lies on ${other.el.name}`); });
          for (const s of got) for (const el of worded(elements)) if (cross(s.el, el)) told.push(`${at}: ${s.el.name} lies on ${el.name}`);
          // A tile's picture holds in its tile.
          for (const s of got) for (const k of shown(kids(s.el))) if (box(k)[X]! < -NEAR || box(k)[Y]! < -NEAR || right(k) > box(s.el)[W]! + NEAR || bottom(k) > box(s.el)[H]! + NEAR) told.push(`${at}: ${k.name} leaves its tile`);
        }
        // With no word of the app the file shows its moment at its end: every place locked.
        const still = stands(bound(state, file));
        if (still.length !== n || still.some((s) => !s.framed)) told.push(`${name}, ${n}, at rest: ${still.filter((s) => s.framed).length} of ${still.length} framed`);
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);

  it.skipIf(LOCK_WAITS)('a place that pays gold locks as any does and shows no item: the tiles are the ranks\', framed by their own places', () => {
    const told: string[] = [];
    const most = Math.max(...counts());
    const { state, overlay } = chestOfCount(sim, most);
    // The second place pays gold (no rank was legal for it).
    overlay.places[FIRST] = { kind: 'gold', item: null, rank: 0, gold: settingNumber('chest_overflow_gold') };
    const want = rewardsOf(state, overlay).map((r) => r.item);
    expect(want.length).toBe(most - FIRST);
    for (const { name, file } of filesOf(showMoment('lock', overlay))) {
      // The first two places have begun to lock: the first rank's tile is framed, the second rank's (the third place) is not.
      const got = stands(bound(state, file, { locked: FIRST + FIRST, gold: HALF }));
      if (JSON.stringify(got.map((s) => s.item)) !== JSON.stringify(want)) told.push(`${name}: shows ${JSON.stringify(got.map((s) => s.item))}`);
      if (JSON.stringify(got.map((s) => s.framed)) !== JSON.stringify(want.map((_, i) => i < FIRST))) told.push(`${name}: framed ${JSON.stringify(got.map((s) => s.framed))}`);
    }
    expect(told).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the peak: one card for each rank with its name and its rank change; the peak of one shows the lines of its rank', () => {
    const told: string[] = [];
    const least = Math.min(...counts());
    for (const n of counts()) {
      const { state, overlay } = chestOfCount(sim, n);
      const rewards = rewardsOf(state, overlay);
      for (const { name, file } of filesOf(showMoment('peak', overlay))) {
        const rows = shown(boundRows(state, file).rows);
        if (rows.length !== n) { told.push(`${name}: ${rows.length} cards for ${n} ranks`); continue; }
        rows.forEach((row, i) => {
          const reward = rewards[i]!;
          const texts = [...each(shown(kids(row)))].filter((el) => el.hidden !== true);
          const named = texts.find((el) => el.text === itemName(reward.item));
          if (named === undefined) told.push(`${name}: ${row.name} does not name ${reward.item}`);
          const rank = texts.find((el) => el.text_key === KEY_RANK);
          if (rank === undefined || rank.vars?.from !== reward.from || rank.vars?.to !== reward.to) told.push(`${name}: ${row.name} says ${JSON.stringify(rank?.vars)} for ${reward.from} to ${reward.to}`);
          const art = texts.map(itemAt).filter((id) => id !== null);
          if (JSON.stringify(art) !== JSON.stringify([reward.item])) told.push(`${name}: ${row.name} shows ${JSON.stringify(art)} for ${reward.item}`);
          if (n !== least) return;
          const lines = texts.filter((el) => el.text_key !== undefined && !el.text_key.startsWith(OF_CHEST)).sort((a, b) => box(a)[Y]! - box(b)[Y]! || box(a)[X]! - box(b)[X]!).map((el) => words(el.text_key!, el.vars));
          if (JSON.stringify(lines) !== JSON.stringify(linesOf(reward.item, reward.to))) told.push(`${name}: ${row.name} shows ${JSON.stringify(lines)}, the rank brings ${JSON.stringify(linesOf(reward.item, reward.to))}`);
        });
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);

  it('the gold: nothing counted before the locks, the app\'s share through them, the whole on the peak; at rest each file shows its moment\'s end', () => {
    const told: string[] = [];
    for (const n of counts()) {
      const { state, overlay } = chestOfCount(sim, n);
      const whole = wholeGold(state, overlay);
      expect(whole).toBeGreaterThan(0);
      const none = count(0);
      const all = count(whole);
      expect(all).not.toBe(none);
      // Before the count: on every part's file, said by the app (null) and at rest on the parts before the locks.
      for (const part of PARTS) for (const { name, file } of filesOf(showMoment(part, overlay))) {
        const got = goldOf(bound(state, file, { locked: 0, gold: null }));
        if (got.length === 0 || got.some((g) => g !== none)) told.push(`${name}, ${n}, before the count: ${JSON.stringify(got)}`);
        const half = goldOf(bound(state, file, { locked: 0, gold: HALF }));
        if (half.length === 0 || half.some((g) => g !== count(whole * HALF))) told.push(`${name}, ${n}, at the half: ${JSON.stringify(half)} for ${count(whole * HALF)}`);
        const full = goldOf(bound(state, file, { locked: n, gold: FIRST }));
        if (full.length === 0 || full.some((g) => g !== all)) told.push(`${name}, ${n}, whole: ${JSON.stringify(full)} for ${all}`);
        const rest = goldOf(bound(state, file));
        const end = part === 'lock' || part === 'peak' ? all : none;
        if (rest.length === 0 || rest.some((g) => g !== end)) told.push(`${name}, ${n}, at rest: ${JSON.stringify(rest)} for ${end}`);
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);

  it('no riser lies on another, for a chest of every count in every family', () => {
    const told: string[] = [];
    for (const n of counts()) {
      const { state, overlay } = chestOfCount(sim, n);
      for (const { name, file } of filesOf(showMoment('rise', overlay))) {
        const elements = bound(state, file);
        const got = stands(elements);
        got.forEach((s, i) => { for (const other of got.slice(i + FIRST)) if (cross(s.el, other.el)) told.push(`${name}, ${n}: ${s.el.name} [${box(s.el).join(', ')}] lies on ${other.el.name} [${box(other.el).join(', ')}]`); });
        // Each keeps the file's own shape: no riser is made wider than tall or taller than wide by the spreading.
        const made = file.elements.find((el) => el.pin === undefined && itemAt(el) !== null)!;
        for (const s of got) if (Math.abs(box(s.el)[W]! * box(made)[H]! - box(s.el)[H]! * box(made)[W]!) > NEAR * box(made)[W]! * box(made)[H]!) told.push(`${name}, ${n}: ${s.el.name} lost its shape`);
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);

  it('the depths of the show\'s paint: laid while the app counts a show and not otherwise; the composer tells the chest, each item by its place, the counter\'s coin, and the three marks in their order', () => {
    const told: string[] = [];
    const D = CHEST_SHOW_DEPTHS;
    const CUT = { cut: (): boolean => true };
    for (const n of counts()) {
      const { state, overlay } = chestOfCount(sim, n);
      for (const part of PARTS) {
        for (const { name, file } of filesOf(showMoment(part, overlay))) {
          const at = `${name}, ${part} of ${n}`;
          // With no word of the app the file is a still: no depth is named.
          // The kit's pieces are told as cut, as the app tells them of its register: the chest's stand-in is its piece.
          if (composedOf(file, bound(state, file), CUT).depths !== undefined) told.push(`${at}: a still names depths`);
          const elements = bound(state, file, countedAt(part, n));
          const depths = composedOf(file, elements, CUT).depths ?? [];
          const named = (word: string): typeof depths => depths.filter((d) => d.name === word);
          for (const word of [D.under, D.mid, D.over, D.coin]) if (named(word).length !== FIRST) told.push(`${at}: ${word} is named ${named(word).length} times`);
          const holdsChest = shown(elements).some((el) => el.pin === undefined && standInPart(el.picture, () => true) !== undefined);
          if (named(D.chest).length !== (holdsChest ? FIRST : 0)) told.push(`${at}: the chest is named ${named(D.chest).length} times`);
          const places = chestShowPlaces(depths, { width: FIRST, height: FIRST });
          const want = part === 'rise' || part === 'lock' || part === 'peak' ? n : 0;
          if (JSON.stringify(places.items.map((item) => item.place)) !== JSON.stringify(Array.from({ length: want }, (_, i) => i))) told.push(`${at}: the places named are ${JSON.stringify(places.items.map((item) => item.place))}`);
          if (holdsChest && !(places.chest !== null && places.chest.width > 0 && places.chest.height > 0)) told.push(`${at}: the chest has no box`);
          if (!(places.coin !== null && places.coin.width > 0 && places.coin.height > 0)) told.push(`${at}: the coin has no box`);
          for (const item of places.items) if (!(item.rect.width > 0 && item.rect.height > 0)) told.push(`${at}: place ${item.place} has no box`);
          // A piece that is moved is one depth with all it holds: something is drawn in it. A mark draws nothing.
          for (const d of depths) {
            const mark = d.name === D.under || d.name === D.over;
            if (mark ? d.to !== d.from : d.to <= d.from) told.push(`${at}: ${d.name} holds ${d.to - d.from} drawn things`);
          }
          // The order of the picture: the chest, the light over it, the items, the counter, the light over the counter.
          const order = [...named(D.chest), ...named(D.under), ...depths.filter((d) => places.items.some((item) => D.place(item.place) === d.name)), ...named(D.mid), ...named(D.over)].map((d) => d.at);
          if (order.some((v, i) => i > 0 && v < order[i - FIRST]!)) told.push(`${at}: the depths stand out of order: ${JSON.stringify(order)}`);
          const [chest] = named(D.chest);
          const [under] = named(D.under);
          if (chest !== undefined && under !== undefined && under.at !== chest.to) told.push(`${at}: the light is not straight over the chest`);
          // Skip, and all that is laid after it, stands over the last mark.
          const skip = elements.findIndex((el) => find([el], (d) => d.text_key === KEY_SKIP) !== null);
          const over = elements.findIndex((el) => el.depth === D.over);
          if (skip >= 0 && !(over >= 0 && over < skip)) told.push(`${at}: the last mark does not stand under Skip`);
        }
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
  }, G2_READS_FILES_MS * (FIRST + FIRST));

  it('the half-open lid stands in the open chest\'s own box on the lid\'s first share alone, and only where the kit has cut it', () => {
    const { state, overlay } = chestOfCount(sim, counts()[0]!);
    const cutAll = (): boolean => true;
    const cutNone = (): boolean => false;
    const early = countedAt('lid', overlay.count, 0);
    const late = countedAt('lid', overlay.count, Math.ceil(STEPS * LOOK.lid.half) + FIRST);
    for (const { name, file } of filesOf(showMoment('lid', overlay))) {
      // As bound today the kit holds no such piece, or holds it: either way the chest's box is one through the lid.
      const first = bound(state, file, early).find((el) => el.depth === CHEST_SHOW_DEPTHS.chest)!;
      const after = bound(state, file, late).find((el) => el.depth === CHEST_SHOW_DEPTHS.chest)!;
      expect(first.box, name).toEqual(after.box);
      expect(after.part, name).toBeUndefined();
      // The swap itself: the kit's piece named by its own name (a name of the kit may hold an underscore, which no
      // stand-in's file name can say: src/ui/compose.ts `standInPart`), on the first share alone, where the piece
      // is cut; the box, the picture the chest is known by and all else stand.
      const made = structuredClone(after);
      layHalfLid(made, early, cutAll);
      expect(made.part, name).toBe(HALF_OPEN_CHEST);
      expect(composedOf(file, [made], { cut: cutAll }).items.map((item) => (item.kind === 'text' ? null : item.piece?.part)), name).toEqual([HALF_OPEN_CHEST]);
      const { part: _named, ...rest } = made;
      expect(rest, name).toEqual(after);
      for (const [at, cut] of [[late, cutAll], [early, cutNone], [countedAt('rise', overlay.count), cutAll], [countedAt('calm', overlay.count), cutAll], [{ locked: 0, gold: null }, cutAll]] as const) {
        const kept = structuredClone(after);
        layHalfLid(kept, at, cut);
        expect(kept, name).toEqual(after);
      }
    }
    // The closed chest of the landing is never swapped.
    for (const { name, file } of filesOf(showMoment('lands', overlay))) {
      const chest = bound(state, file, countedAt('lands', overlay.count)).find((el) => el.depth === CHEST_SHOW_DEPTHS.chest)!;
      const kept = structuredClone(chest);
      layHalfLid(kept, early, cutAll);
      expect(kept, name).toEqual(chest);
    }
  }, G2_READS_FILES_MS);

  it.skipIf(LOCK_WAITS)('the locked tile wears the lock\'s own cut of its well, by the cut\'s own name, only where the kit has cut it', () => {
    const cutAll = (): boolean => true;
    const cutNone = (): boolean => false;
    /** The name the tiles of this tree wear: the small cut where the register holds its row, else the file's own. */
    const held = COMMITTED.parts[LOCK_WELL] !== undefined;
    let tiles = 0;
    for (const n of counts()) {
      const { state, overlay } = chestOfCount(sim, n);
      for (const { name, file } of filesOf(showMoment('lock', overlay))) {
        // The well the file's own tiles name: the picture the kit holds for the menus.
        const wells = new Set(stands(structuredClone(file.elements)).filter((s) => s.tile).map((s) => s.el.part));
        expect(wells.size, name).toBe(FIRST);
        const [well] = [...wells] as [string];
        expect(LOCK_WELL.startsWith(`${well}.`), name).toBe(true);
        // Every place locked: every tile framed, by the one name this tree's register gives.
        const all = stands(bound(state, file, countedAt('lock', n)));
        expect(all.length, name).toBe(rewardsOf(state, overlay).length);
        expect(all.map((s) => s.el.part), name).toEqual(all.map(() => (held ? LOCK_WELL : well)));
        // None locked yet: no tile is framed, and none is named.
        const none = stands(bound(state, file, { ...countedAt('lock', n), locked: 0 }));
        expect(none.map((s) => s.el.part), name).toEqual(none.map(() => undefined));
        for (const { el } of all) {
          tiles += FIRST;
          const plain = { ...structuredClone(el), part: well };
          // The swap itself: the name alone, where the kit has cut the piece; the box and all else stand.
          const made = structuredClone(plain);
          layLockWell(made, cutAll);
          expect(made.part, name).toBe(LOCK_WELL);
          expect({ ...made, part: well }, name).toEqual(plain);
          expect(composedOf(file, [{ ...made, children: [] }], { cut: cutAll }).items.map((item) => (item.kind === 'text' ? null : item.piece?.part)), name).toEqual([LOCK_WELL]);
          const kept = structuredClone(plain);
          layLockWell(kept, cutNone);
          expect(kept, name).toEqual(plain);
          // A tile that wears no frame yet, and a piece of another name, are not renamed.
          const { part: _bare, ...rest } = structuredClone(plain);
          const bare: LayoutElement = rest;
          layLockWell(bare, cutAll);
          expect(bare.part, name).toBeUndefined();
        }
        const chest = bound(state, file, countedAt('lock', n)).find((el) => el.depth === CHEST_SHOW_DEPTHS.chest)!;
        const other = structuredClone(chest);
        layLockWell(other, cutAll);
        expect(other, name).toEqual(chest);
      }
    }
    expect(tiles).toBeGreaterThan(0);
  }, G2_READS_FILES_MS * (FIRST + FIRST));

  it.skipIf(LOCK_WAITS)('the page of the lock never lays the menus\' large picture of the well where the kit holds the lock\'s cut: in every file, for every count of the chest and every count of locks, the composed tiles name the cut alone', () => {
    // THE HELD PROOF for the kit (the lead's word of Dec 8, 2026, 1:56 AM MT: "your probe of (3) as a test, YES,
    // the kit builders held proof"): the carried files of the lock name the large picture on their tiles, and no
    // piece the composer lays from them, as the binder leaves them, is that picture where the register holds the
    // cut's row. Where it holds none the tiles wear the well their file names, as before.
    const held = COMMITTED.parts[LOCK_WELL] !== undefined;
    const cut = (part: string): boolean => COMMITTED.parts[part] !== undefined;
    let [large, small, laid] = [FIRST - FIRST, FIRST - FIRST, FIRST - FIRST];
    for (const n of counts()) {
      const { state, overlay } = chestOfCount(sim, n);
      for (const { name, file } of filesOf(showMoment('lock', overlay))) {
        const [well] = [...new Set(stands(structuredClone(file.elements)).filter((s) => s.tile).map((s) => s.el.part))] as [string];
        expect(LOCK_WELL.startsWith(`${well}.`), name).toBe(true);
        for (let locked = FIRST - FIRST; locked <= n; locked += FIRST) {
          const parts = composedOf(file, bound(state, file, { ...countedAt('lock', n), locked }), { cut }).items.map((item) => (item.kind === 'text' ? null : item.piece?.part));
          laid += parts.length;
          large += parts.filter((part) => part === well).length;
          small += parts.filter((part) => part === LOCK_WELL).length;
        }
      }
    }
    expect(laid).toBeGreaterThan(FIRST - FIRST);
    if (held) { expect(large, 'the large picture laid on the lock\'s page').toBe(FIRST - FIRST); expect(small).toBeGreaterThan(FIRST - FIRST); }
    else { expect(small).toBe(FIRST - FIRST); expect(large).toBeGreaterThan(FIRST - FIRST); }
    console.log(`chest-show: the lock's page, ${counts().join(', ')} places and every count of locks: ${laid} pieces laid, the large well ${large} times, the lock's cut ${small} times`);
  }, G2_READS_FILES_MS * (FIRST + FIRST));

  it('the lock\'s cut is named whole where the binder writes it, so a watch that reads the code for whole names sees it', () => {
    // The kit's watches see a name only where it is written whole (pipeline/art/ui_kit.mjs: "NOT SEEN BY ANY OF
    // THIS: a name a painter builds from pieces at a ride's own moment"; the lead's word of Dec 7, 2026, 9:13 PM
    // MT: "YES your pick: the name of the lock written whole in chest.ts, in the sha of the lock row").
    const code = readFileSync(new URL('../../../src/ui/binders/chest.ts', import.meta.url), 'utf8');
    const whole = ['\'', '"', '`'].some((mark) => code.includes(`${mark}${LOCK_WELL}${mark}`));
    expect(whole, `${LOCK_WELL} stands whole between quotes in src/ui/binders/chest.ts`).toBe(true);
  });

  it('a chest with a change ready shows no item before the choice', () => {
    const told: string[] = [];
    const { state, overlay } = chestOfCount(sim, Math.max(...counts()));
    // As the rules open it (src/sim/chests/index.ts: `places: recipes.length > 0 ? [] : ...`): a choice, no place yet.
    overlay.choices = [overlay.places[0]!.item!];
    overlay.places = [];
    for (const part of PARTS) {
      if (part === 'peak') continue;
      for (const { name, file } of filesOf(showMoment(part, overlay))) {
        const { elements, rows } = boundRows(state, file, { locked: 0, gold: null });
        if (stands(elements).length > 0) told.push(`${name}: shows ${JSON.stringify(stands(elements).map((s) => s.item))}`);
        if (shown(rows).length > 0) told.push(`${name}: shows a card`);
      }
    }
    expect(told).toEqual([]);
  }, G2_READS_FILES_MS);
});
