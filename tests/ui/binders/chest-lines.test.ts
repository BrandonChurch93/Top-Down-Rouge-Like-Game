// A chest's card shows the lines of the rank it brings (the lead's row of Dec 5, 2026, 8:30 PM MT, a row of the
// first ten minutes: "a chest's card shows the lines of the rank it brings, as a level-up card does";
// game-plan/SCREENS-run.md l.472, DR-10: "Rank change ... and exact stat-tag lines on each item tile in Moment
// 5"; l.462: "every item, its rank change, and its benefit line"). The lines are the data's own
// (src/ui/card-lines.ts: a weapon's rank card, a relic's stat tags), read here from the data and never from the
// binder.
//   1. The first chest of a first ride (a real ride on the registry of the game, a chest dropped under the
//      rider at the first tick): each card of its summary shows the lines of the rank it brings, in the twelve
//      files of the moment the flow names (the four families at the three Text sizes).
//   2. Every rank the data can pay (each weapon's rank card, each relic's rank that has a tag), on every row of
//      every carried file of the chest whose rows hold stat lines: the row shows those lines, each line holds in
//      its row and its words in its box, no line lies on another, and no row lies on another or over what
//      stands under its frame.
//   3. The count of cards whose lines are set smaller than the file sets them, held by file in
//      chest-lines-smaller.json beside this test (counts of this test's own, made by it; none of the game).
// No number of the game is typed: every rank and item is read from src/data.
import '../fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { each, find, kids } from '../../../src/ui/bind';
import { KEY_RANK, bind, chestOf, rewardRows, rewardsOf } from '../../../src/ui/binders/chest';
import { relicTags } from '../../../src/ui/card-lines';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineCount, over, widths, wordWidth } from '../../../src/ui/own-words';
import { sizeAt } from '../../../src/ui/text-size';
import { words } from '../../../src/ui/words';
import { carried } from './g2-kit';
import type { Carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
const HELD: Record<string, number> = JSON.parse(readFileSync(new URL('./chest-lines-smaller.json', import.meta.url), 'utf8')) as Record<string, number>;

interface Pay { item: DataId; rank: number; lines: string[] }
type RankCard = { weaponId: string; rank: number; lines: { key: string; fills: Record<string, string | number> }[] };
/** Every rank the data can pay with a line to show: the weapons' rank cards, the relics' ranks that have a tag. */
function pays(): Pay[] {
  const out: Pay[] = [];
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) out.push({ item: card.weaponId, rank: card.rank, lines: card.lines.map((l) => words(l.key, l.fills)) });
  for (const item of relics.order as readonly string[]) for (let rank = FIRST + FIRST; rank <= settingNumber('rank_cap'); rank++) {
    const lines = relicTags(item, rank).map((l) => words(l.key, l.vars));
    if (lines.length > 0) out.push({ item, rank, lines });
  }
  return out;
}
/** The lines a rank brings, by the data. */
function linesOf(item: DataId, rank: number): string[] {
  if ((relics.order as readonly string[]).includes(item)) return relicTags(item, rank).map((l) => words(l.key, l.vars));
  const card = (rankCards as unknown as Record<string, RankCard | undefined>)[`card.weapon.${item}.rank${rank}`];
  return card === undefined ? [] : card.lines.map((l) => words(l.key, l.fills));
}

/** A first ride whose first tick drops a chest under the rider: the rules open it. */
function firstChest(): Sim {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  const wait = (): void => { for (let o = sim.state.run.overlay; o !== null && sim.state.run.gateTick < o.inputFrom; o = sim.state.run.overlay) sim.step([]); };
  while (sim.state.run.overlay === null) sim.step([]);
  wait();
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  return sim;
}

const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => box(el)[Y]! + box(el)[H]!;
const right = (el: LayoutElement): number => box(el)[X]! + box(el)[W]!;
const cross = (a: LayoutElement, b: LayoutElement): boolean => box(a)[X]! < right(b) - NEAR && box(b)[X]! < right(a) - NEAR && box(a)[Y]! < bottom(b) - NEAR && box(b)[Y]! < bottom(a) - NEAR;
function* shownIn(list: LayoutElement[]): Generator<LayoutElement> { for (const el of list) if (el.hidden !== true) { yield el; yield* shownIn(kids(el)); } }
/** The stat lines a row shows: its words by a text key other than the rank change's, in reading order. */
const statsOf = (row: LayoutElement): LayoutElement[] => [...shownIn(kids(row))].filter((el) => el.text_key !== undefined && el.text_key !== KEY_RANK && !el.text_key.startsWith('run.chest.'))
  .sort((a, b) => box(a)[Y]! - box(b)[Y]! || box(a)[X]! - box(b)[X]!);
const said = (el: LayoutElement): string => words(el.text_key!, el.vars);
/** The files of the chest whose rows hold stat lines as composed, with the size the file sets a stat line at. */
interface Summary extends Omit<Carried, 'size'> { set: number }
function summaries(): Summary[] {
  const out: Summary[] = [];
  for (const c of carried(SCREEN)) {
    const sizes = rewardRows(c.file.elements).flatMap((row) => [...each(kids(row))].filter((el) => el.text_key !== undefined && el.text_key !== KEY_RANK).map((el) => el.size ?? 0));
    if (sizes.length > 0) out.push({ name: c.name, moment: c.moment, family: c.family, file: c.file, set: Math.max(...sizes) });
  }
  return out;
}
interface Bound { elements: LayoutElement[]; rows: LayoutElement[] }
function bindNow(state: State, file: LayoutFile): Bound {
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  bind(elements, { screen: SCREEN, state, ui: freshRunUi(), file });
  return { elements, rows: rows.filter((row) => row.hidden !== true) };
}
/** What is wrong with the lines of a bound file's rows; nothing where all hold. */
function faults(b: Bound, file: LayoutFile): string[] {
  const out: string[] = [];
  for (const row of b.rows) {
    const stats = statsOf(row);
    const inRow: LayoutElement = { name: row.name, box: [0, 0, box(row)[W]!, box(row)[H]!] };
    for (const el of stats) {
      // A line holds in its row (a tag of the list stands in the row itself; a card's line on the card's face).
      if (box(el)[X]! < -NEAR || box(el)[Y]! < -NEAR || right(el) > right(inRow) + NEAR || bottom(el) > bottom(inRow) + NEAR) out.push(`${el.name}: [${box(el).join(', ')}] leaves its row of ${box(row)[W]} by ${box(row)[H]}`);
      const may = el.lines ?? FIRST;
      const takes = lineCount(said(el), el.style, sizeAt(el, file), box(el)[W]!) ?? FIRST;
      if (takes > may) out.push(`${el.name}: "${said(el)}" takes ${takes} lines where it may take ${may}`);
      if (may === FIRST && over(wordWidth(el, file)!, box(el)[W]!)) out.push(`${el.name}: "${said(el)}" is ${wordWidth(el, file)!.toFixed(2)} wide in ${box(el)[W]}`);
      const tall = may * sizeAt(el, file) * (el.line_height ?? FIRST);
      if (tall > box(el)[H]! + FIRST / (FIRST + FIRST)) out.push(`${el.name}: ${may} lines ask ${tall.toFixed(2)} of height in ${box(el)[H]}`);
    }
    stats.forEach((a, i) => { for (const other of stats.slice(i + FIRST)) if (cross(a, other)) out.push(`${a.name} lies on ${other.name}`); });
    // The face a card's lines stand on (the parchment under its rank words) holds them.
    const rank = find(kids(row), (el) => el.text_key === KEY_RANK);
    const faces = rank === null || !kids(row).includes(rank) ? [] : kids(row).filter((k) => k.hidden !== true && k.text_key === undefined && k.name_id === undefined && bottom(k) > bottom(rank) + NEAR);
    for (const el of stats) if (faces.length > 0 && bottom(el) > Math.max(...faces.map(bottom)) + NEAR) out.push(`${el.name} ends at ${bottom(el)} under its face's end ${Math.max(...faces.map(bottom))}`);
  }
  // No row lies on another row of its frame, and a frame that is no window (it does not scroll) holds its rows.
  const holders = new Set(b.rows.map((row) => [...each(b.elements)].find((el) => kids(el).includes(row))));
  for (const holder of holders) {
    const rows = b.rows.filter((row) => holder === undefined ? b.elements.includes(row) : kids(holder).includes(row));
    rows.forEach((a, i) => { for (const other of rows.slice(i + FIRST)) if (cross(a, other)) out.push(`${a.name} lies on ${other.name}`); });
    if (holder === undefined) continue;
    if (holder.clip === undefined || holder.clip === false) for (const row of rows) if (bottom(row) > box(holder)[H]! + NEAR) out.push(`${row.name} ends at ${bottom(row)} in a frame ${box(holder)[H]} high`);
  }
  // What stands on the page with words of its own (the foot's buttons, the gold, the note) is not lain on by a row's frame.
  const tops = b.elements.filter((el) => el.hidden !== true);
  const frames = tops.filter((el) => b.rows.some((row) => el === row || find([el], (d) => d === row) !== null));
  const worded = tops.filter((el) => !frames.includes(el) && find([el], (d) => d.text_key !== undefined && d.text_key.startsWith('run.chest.') && d.text_key !== 'run.chest.title') !== null);
  for (const frame of frames) for (const el of worded) if (cross(frame, el)) out.push(`${frame.name} lies on ${el.name}`);
  return out;
}

describe('the lines of a chest\'s card', () => {
  beforeAll(async () => { await widths(); });

  it('the first chest of a first ride: each card shows the lines of the rank it brings, in every file of its moment', () => {
    const sim = firstChest();
    const overlay = chestOf(sim.state)!;
    expect(overlay.stage).toBe('summary');
    expect(overlay.places.length).toBe(settingNumber('first_chest_rank_count'));
    const rewards = rewardsOf(sim.state, overlay);
    expect(rewards.length).toBeGreaterThan(0);
    const want = rewards.map((r) => linesOf(r.item, r.to));
    // The chest tells something: a first chest whose ranks bring no line would hold this test up.
    expect(want.flat().length).toBeGreaterThan(0);
    const now = runScreen(sim.state, freshRunUi());
    const files = carried(now.id).filter((c) => c.moment === now.moment);
    expect(files.length).toBeGreaterThan(0);
    const told: string[] = [];
    for (const { name, file } of files) {
      const b = bindNow(sim.state, file);
      const got = b.rows.map((row) => statsOf(row).map(said));
      if (JSON.stringify(got) !== JSON.stringify(want)) told.push(`${name}: shows ${JSON.stringify(got)}, the ranks bring ${JSON.stringify(want)}`);
      for (const fault of faults(b, file)) told.push(`${name}: ${fault}`);
    }
    expect(told).toEqual([]);
  });

  it('every rank the data can pay, on every row of every file whose rows hold stat lines: the lines show, hold and lie on nothing; the cards set smaller are the counted ones', () => {
    const sim = firstChest();
    const state = structuredClone(sim.state);
    const overlay = chestOf(state)!;
    const pattern = overlay.places.find((p) => p.kind === 'rank')!;
    const all = pays();
    const files = summaries();
    expect(all.length).toBeGreaterThan(0);
    expect(files.length).toBeGreaterThan(0);
    const told: string[] = [];
    const smaller: Record<string, number> = {};
    let cards = 0;
    for (const { name, file, set } of files) {
      const rows = rewardRows(file.elements).length;
      smaller[name] = 0;
      for (const pay of all) {
        overlay.places = Array.from({ length: rows }, (): ChestPlace => ({ ...pattern, item: pay.item, rank: pay.rank }));
        const b = bindNow(state, file);
        expect(b.rows.length).toBe(rows);
        for (const row of b.rows) {
          cards += 1;
          const stats = statsOf(row);
          const got = stats.map(said);
          if (JSON.stringify(got) !== JSON.stringify(pay.lines)) told.push(`${name}, ${pay.item} to rank ${pay.rank}, ${row.name}: shows ${JSON.stringify(got)}, the rank brings ${JSON.stringify(pay.lines)}`);
          if (stats.some((el) => (el.size ?? 0) < set - NEAR)) smaller[name] += 1;
        }
        for (const fault of faults(b, file)) told.push(`${name}, ${pay.item} to rank ${pay.rank}: ${fault}`);
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
    expect(cards).toBeGreaterThan(0);
    expect(smaller).toEqual(HELD);
  });
});
