// A CARD OF THE CHEST'S SUMMARY IS AS HIGH AS ITS WORDS ASK (the lead's row of Dec 7, 2026, 8:06 PM MT: "the
// summarys parchment is yours ... The cure is your pick (the parchment as tall as its words want, or the words
// set in its middle)"; seen on the sheets of that evening: the rank change and one effect's line at the top of a
// parchment that stood half empty under them, on the upright phone, the computer and the iPad, while the same
// cards scrolled).
// The composed files lay the cards of a row one size, as high as the sample's card of most lines asks
// (research/round7/compose/look/chest/RULES.md l.100, rule 11: "cards of one set are one size"; l.113, rule 24:
// "the foot one line, the rank change, with no empty parchment"). A rank of the game brings other lines than
// the sample's: where it brings more the card grows (tests/ui/binders/chest-lines.test.ts); where the cards of
// a row all bring fewer, the row is as high as its card of most lines asks, and that card ends the file's own
// room under its last line. PICK (the lead's word above leaves the cure to the builder): the parchment as tall
// as its words want, by rows, since the cards of a row stay one size.
//   1. Every rank the data can pay, the same on every card, on every carried file of the chest whose cards
//      stand on a parchment: the cards of a row are one height, and the card of most lines keeps under its last
//      line what the file keeps under its fullest card's, no more.
//   2. The same with places of unlike ranks, a card of many lines beside a card of few.
//   3. The first chest of a first ride, in the files of the moment the flow names.
// A window that scrolls keeps the rule of its last row at rest (game-plan/LEAD-RULINGS.md l.653, LR494 (2)(h):
// "the rows grow by the same amount till the window's foot is a whole row's foot"), which makes its rows
// higher: a row of such a window is counted and not measured here.
// No number of the game is typed: every rank and item is read from src/data.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { each, kids } from '../../../src/ui/bind';
import { KEY_RANK, bind, chestOf, rewardRows } from '../../../src/ui/binders/chest';
import { relicTags } from '../../../src/ui/card-lines';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const [Y, H] = [1, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;

interface Pay { item: DataId; rank: number; lines: number }
type RankCard = { weaponId: string; rank: number; lines: unknown[] };
/** Every rank the data can pay with a line to show: the weapons' rank cards, the relics' ranks that have a tag. */
function pays(): Pay[] {
  const out: Pay[] = [];
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) out.push({ item: card.weaponId, rank: card.rank, lines: card.lines.length });
  for (const item of relics.order as readonly string[]) for (let rank = FIRST + FIRST; rank <= settingNumber('rank_cap'); rank++) {
    const lines = relicTags(item, rank).length;
    if (lines > 0) out.push({ item, rank, lines });
  }
  return out;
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
/** The words a card shows on its face: the rank change and the lines under it. */
const wordsOf = (row: LayoutElement): LayoutElement[] => kids(row).filter((k) => k.hidden !== true && k.text_key !== undefined);
/** The parchment of a card: what reaches under its rank words with no words of its own; none on a list's line. */
function parchment(row: LayoutElement): LayoutElement[] {
  const rank = kids(row).find((k) => k.text_key !== undefined && (k.text_key === KEY_RANK || k.text_key.startsWith('run.chest.choice_badge_')));
  return rank === undefined ? [] : kids(row).filter((k) => k.hidden !== true && k.text_key === undefined && k.name_id === undefined && bottom(k) > bottom(rank) + NEAR);
}
/** What a card keeps bare under its last line, to its parchment's end; null where it stands on no parchment. */
function bare(row: LayoutElement): number | null {
  const faces = parchment(row);
  const said = wordsOf(row);
  return faces.length === 0 || said.length === 0 ? null : Math.max(...faces.map(bottom)) - Math.max(...said.map(bottom));
}
/** The carried files of the chest whose cards stand on a parchment, each with the least its cards keep bare as composed. */
const ALL = carried(SCREEN);
interface Cards { name: string; moment: string; file: LayoutFile; keeps: number }
function cardFiles(): Cards[] {
  const out: Cards[] = [];
  for (const c of ALL) {
    const rows = rewardRows(c.file.elements).filter((row) => [...each(kids(row))].some((el) => el.text_key !== undefined && el.text_key !== KEY_RANK));
    const rooms = rows.map(bare).filter((v): v is number => v !== null);
    if (rooms.length > 0) out.push({ name: c.name, moment: c.moment, file: c.file, keeps: Math.max(0, Math.min(...rooms)) });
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
interface Seen { faults: string[]; measured: number; scrolling: number }
/** What is wrong with the heights of a bound file's cards, row by row; `keeps`, what the file keeps under its fullest card's last line. */
function heights(b: Bound, keeps: number): Seen {
  const seen: Seen = { faults: [], measured: 0, scrolling: 0 };
  const holders = new Set(b.rows.map((row) => [...each(b.elements)].find((el) => kids(el).includes(row))));
  for (const holder of holders) {
    const mine = b.rows.filter((row) => (holder === undefined ? b.elements.includes(row) : kids(holder).includes(row))).sort((a, c) => box(a)[Y]! - box(c)[Y]!);
    const scrolls = holder !== undefined && holder.clip !== undefined && holder.clip !== false && Math.max(...mine.map(bottom)) > box(holder)[H]! + NEAR;
    // The rows of cards as they stand: the cards of one top.
    const groups: LayoutElement[][] = [];
    for (const row of mine) {
      const last = groups.at(-1);
      if (last !== undefined && Math.abs(box(last[0]!)[Y]! - box(row)[Y]!) < NEAR) last.push(row); else groups.push([row]);
    }
    for (const group of groups) {
      for (const card of group) if (Math.abs(box(card)[H]! - box(group[0]!)[H]!) > NEAR) seen.faults.push(`${card.name} is ${box(card)[H]} high beside ${group[0]!.name} of ${box(group[0]!)[H]}`);
      const rooms = group.map(bare).filter((v): v is number => v !== null);
      if (rooms.length === 0) continue;
      if (scrolls) { seen.scrolling += 1; continue; }
      seen.measured += 1;
      const least = Math.min(...rooms);
      if (least > keeps + NEAR) seen.faults.push(`the row of ${group.map((card) => card.name).join(', ')}: its fullest card keeps ${least.toFixed(2)} bare under its last line, the file keeps ${keeps.toFixed(2)}`);
      if (least < -NEAR) seen.faults.push(`the row of ${group.map((card) => card.name).join(', ')}: a line ends ${(-least).toFixed(2)} under its parchment`);
    }
  }
  return seen;
}

describe('a card of the chest\'s summary is as high as its words ask', () => {
  beforeAll(async () => { await widths(); });

  it('every rank the data can pay, the same on every card: the cards of a row are one height and the fullest keeps under its last line what the file keeps, no more', () => {
    const sim = firstChest();
    const state = structuredClone(sim.state);
    const overlay = chestOf(state)!;
    const pattern = overlay.places.find((p) => p.kind === 'rank')!;
    const all = pays();
    const files = cardFiles();
    expect(all.length).toBeGreaterThan(0);
    expect(files.length).toBeGreaterThan(0);
    const told: string[] = [];
    let measured = 0;
    for (const { name, file, keeps } of files) {
      const rows = rewardRows(file.elements).length;
      for (const pay of all) {
        overlay.places = Array.from({ length: rows }, (): ChestPlace => ({ ...pattern, item: pay.item, rank: pay.rank }));
        overlay.count = overlay.places.length;
        const seen = heights(bindNow(state, file), keeps);
        measured += seen.measured;
        for (const fault of seen.faults) told.push(`${name}, ${pay.item} to rank ${pay.rank}: ${fault}`);
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
    expect(measured).toBeGreaterThan(0);
  });

  it('places of unlike ranks, a card of many lines beside a card of few: the row is as high as its fullest card asks', () => {
    const sim = firstChest();
    const state = structuredClone(sim.state);
    const overlay = chestOf(state)!;
    const pattern = overlay.places.find((p) => p.kind === 'rank')!;
    const all = pays();
    const told: string[] = [];
    let measured = 0;
    let unlike = 0;
    for (const { name, file, keeps } of cardFiles()) {
      const rows = rewardRows(file.elements).length;
      const stride = Math.max(FIRST, Math.floor(all.length / rows));
      for (let k = 0; k < all.length; k++) {
        const mix = Array.from({ length: rows }, (_, i) => all[(k + i * stride) % all.length]!);
        overlay.places = mix.map((pay): ChestPlace => ({ ...pattern, item: pay.item, rank: pay.rank }));
        overlay.count = overlay.places.length;
        if (new Set(mix.map((pay) => pay.lines)).size > FIRST) unlike += 1;
        const seen = heights(bindNow(state, file), keeps);
        measured += seen.measured;
        for (const fault of seen.faults) told.push(`${name}, from ${mix[0]!.item} to rank ${mix[0]!.rank}: ${fault}`);
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
    expect(measured).toBeGreaterThan(0);
    expect(unlike).toBeGreaterThan(0);
  });

  it('the first chest of a first ride, in the files of its moment: no card of a row that does not scroll keeps a parchment half bare', () => {
    const sim = firstChest();
    const now = runScreen(sim.state, freshRunUi());
    const files = cardFiles().filter((c) => c.moment === now.moment);
    expect(files.length).toBeGreaterThan(0);
    const told: string[] = [];
    let measured = 0;
    for (const { name, file, keeps } of files) {
      const seen = heights(bindNow(sim.state, file), keeps);
      measured += seen.measured;
      for (const fault of seen.faults) told.push(`${name}: ${fault}`);
    }
    expect(told).toEqual([]);
    expect(measured).toBeGreaterThan(0);
  });
});
