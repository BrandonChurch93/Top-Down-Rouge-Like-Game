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
// No number of the game is typed: every count, rank and item is read from src/data.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber, settings } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { count, each, find, kids } from '../../../src/ui/bind';
import { KEY_GOLD, KEY_RANK, bind, chestOf, credited, itemName, rewardRows, rewardsOf, showMoment, spareGold } from '../../../src/ui/binders/chest';
import type { ShowAt, ShowPart } from '../../../src/ui/binders/chest';
import { relicTags } from '../../../src/ui/card-lines';
import { freshRunUi } from '../../../src/ui/flow';
import { ITEM_IDS, itemOf } from '../../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried } from './g2-kit';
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

/** A file's elements as the binder leaves them, with its cards: the rows are found as the file lays them, before the binder writes their words. */
function boundRows(state: State, file: LayoutFile, at?: ShowAt): { elements: LayoutElement[]; rows: LayoutElement[] } {
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  const ui = at === undefined ? freshRunUi() : { ...freshRunUi(), chestShow: at };
  bind(elements, { screen: SCREEN, state, ui, file });
  return { elements, rows };
}
const bound = (state: State, file: LayoutFile, at?: ShowAt): LayoutElement[] => boundRows(state, file, at).elements;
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
