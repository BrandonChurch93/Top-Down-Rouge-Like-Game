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
//   3. No card's lines are set smaller than the file sets them (game-plan/GAME-PLAN-text.md l.34: "A screen
//      answers in this order: a row or card grows in height ... never smaller type"). What then asks more than
//      its page has stands in a window that scrolls (the lead's working pick of Dec 5, 2026, 11:56 PM MT, which
//      changes game-plan/LEAD-RULINGS.md l.653, LR494 (2)(h), in one point: "a chest's cards may scroll at 100
//      percent where a rank of the data brings more lines than the page holds; COLLECT, Redraw, Skip and the gold
//      never scroll; no type goes smaller"):
//      a. `COLLECT`, `Redraw`, `Skip` and the gold stand in no window, where the file has them, whole in the
//         family's reference window;
//      b. a window's last row at rest shows a third of its height or more, or nothing with the window's foot a
//         whole row's foot (LR494 (2)(h): "the last row in the window at rest shows a third of its height or
//         more, or nothing, with no bare band under the last whole row").
//      c. the cards of a page keep their picture fields alike, as the composed files have them, also where the
//         places bring ranks of unlike lists (5).
//   4. The same on the summary as the app lays it before the binder (src/ui/chest-extras.ts `chestFile`): with
//      Redraw owned on a file composed without it, and with the overflow's note under the rows of a chest one of
//      whose places has no rank to give.
//   5. Points 2 and 3 with places of unlike ranks: each row brings another rank of the data, so a card of many
//      lines stands beside a card of few.
// No number of the game is typed: every rank and item is read from src/data.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { each, find, kids } from '../../../src/ui/bind';
import { KEY_COLLECT, KEY_GOLD, KEY_RANK, KEY_REDRAW, bind, chestOf, rewardRows, rewardsOf } from '../../../src/ui/binders/chest';
import { chestFile } from '../../../src/ui/chest-extras';
import { relicTags } from '../../../src/ui/card-lines';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineCount, over, widths, wordWidth } from '../../../src/ui/own-words';
import { sizeAt } from '../../../src/ui/text-size';
import { referenceSize } from '../../../src/ui/window-rule';
import { words } from '../../../src/ui/words';
import { carried } from './g2-kit';
import type { Carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
/** What never scrolls (LR494 (2)(h); the lead's word of Dec 5, 2026, 11:56 PM MT), by its words' key. */
const FIXED = [KEY_COLLECT, KEY_REDRAW, KEY_GOLD, 'run.chest.skip'];
/** The least a window's last row shows at rest, of its height (LR494 (2)(h): "a third of its height or more"): the plan's rule of a page, no number of the game. */
const SHOWS_AT_LEAST = 1 / 3; // eslint-disable-line @typescript-eslint/no-magic-numbers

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
/** Every carried file of the chest, read once. */
const ALL = carried(SCREEN);
interface Summary extends Omit<Carried, 'size'> { set: number }
function summaries(): Summary[] {
  const out: Summary[] = [];
  for (const c of ALL) {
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
  // The cards keep their picture fields alike (a card's field: what holds its picture over its rank words).
  const fields = b.rows.flatMap((row) => {
    const rank = kids(row).find((el) => el.text_key === KEY_RANK);
    const field = rank === undefined ? undefined : kids(row).find((k) => k.hidden !== true && k.text_key === undefined && find([k], (d) => d.picture !== undefined) !== null && bottom(k) <= box(rank)[Y]! + NEAR);
    return field === undefined ? [] : [{ row, high: box(field)[H]! }];
  });
  for (const f of fields) if (Math.abs(f.high - fields[0]!.high) > NEAR) out.push(`${f.row.name}: its picture's field is ${f.high} high, ${fields[0]!.row.name}'s ${fields[0]!.high}`);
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

/** The elements from the page down to `d`, the page's first; empty where the list does not hold it. */
function pathTo(list: LayoutElement[], d: LayoutElement): LayoutElement[] {
  for (const el of list) {
    if (el === d) return [el];
    const below = pathTo(kids(el), d);
    if (below.length > 0) return [el, ...below];
  }
  return [];
}
/** What is wrong with what never scrolls and with the windows that do (point 3); nothing where all hold. `file`, the file as it was bound. */
function windowFaults(b: Bound, file: LayoutFile): string[] {
  const out: string[] = [];
  const page = referenceSize(file.shape);
  for (const d of shownIn(b.elements)) {
    if (d.text_key === undefined || !FIXED.includes(d.text_key)) continue;
    const path = pathTo(b.elements, d);
    const top = path[0]!;
    if (path.some((el) => el.clip !== undefined && el.clip !== false)) out.push(`${d.name} stands in a window`);
    const was = file.elements.find((el) => el.name === top.name);
    if (was === undefined || JSON.stringify(box(was)) !== JSON.stringify(box(top))) out.push(`${top.name} stands at [${box(top).join(', ')}], the file has it at [${was === undefined ? '' : box(was).join(', ')}]`);
    if (box(top)[X]! < -NEAR || box(top)[Y]! < -NEAR || right(top) > page.width + NEAR || bottom(top) > page.height + NEAR) out.push(`${top.name}: [${box(top).join(', ')}] leaves the window of ${page.width} by ${page.height}`);
  }
  for (const pane of shownIn(b.elements)) {
    if (pane.clip !== 'y') continue;
    if (box(pane)[X]! < -NEAR || right(pane) > page.width + NEAR || bottom(pane) > page.height + NEAR) out.push(`${pane.name}: [${box(pane).join(', ')}] leaves the window of ${page.width} by ${page.height}`);
    const rows = b.rows.filter((row) => kids(pane).includes(row)).sort((x, y) => box(x)[Y]! - box(y)[Y]!);
    const high = box(pane)[H]!;
    if (rows.length === 0 || Math.max(...rows.map(bottom)) <= high + NEAR) continue;
    // The first row the window's foot cuts or hides, and the row over it.
    const cut = rows.find((row) => bottom(row) > high + NEAR)!;
    const over = rows.filter((row) => bottom(row) <= high + NEAR).map(bottom);
    const shows = high - box(cut)[Y]!;
    if (shows > NEAR && shows < box(cut)[H]! * SHOWS_AT_LEAST - NEAR) out.push(`${pane.name}: ${cut.name} shows ${shows.toFixed(2)} of its ${box(cut)[H]} at rest`);
    if (shows <= NEAR && over.length > 0 && Math.max(...over) < high - NEAR) out.push(`${pane.name}: a bare band of ${(high - Math.max(...over)).toFixed(2)} under the last whole row at rest`);
  }
  return out;
}
/** A carried file of the chest by its moment, as the app borrows one (src/ui/chest-extras.ts `Borrow`). */
const borrowed = (shape: string) => (moment: string, scale: number): LayoutFile | null => ALL.find((c) => c.moment === moment && c.file.shape === shape && c.file.text_scale === scale)?.file ?? null;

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

  it('every rank the data can pay, on every row of every file whose rows hold stat lines: the lines show, hold and lie on nothing; none is set smaller; what never scrolls stands where the file has it', () => {
    const sim = firstChest();
    const state = structuredClone(sim.state);
    const overlay = chestOf(state)!;
    const pattern = overlay.places.find((p) => p.kind === 'rank')!;
    const all = pays();
    const files = summaries();
    expect(all.length).toBeGreaterThan(0);
    expect(files.length).toBeGreaterThan(0);
    const told: string[] = [];
    let cards = 0;
    for (const { name, file, set } of files) {
      const rows = rewardRows(file.elements).length;
      for (const pay of all) {
        overlay.places = Array.from({ length: rows }, (): ChestPlace => ({ ...pattern, item: pay.item, rank: pay.rank }));
        const b = bindNow(state, file);
        expect(b.rows.length).toBe(rows);
        for (const row of b.rows) {
          cards += 1;
          const stats = statsOf(row);
          const got = stats.map(said);
          if (JSON.stringify(got) !== JSON.stringify(pay.lines)) told.push(`${name}, ${pay.item} to rank ${pay.rank}, ${row.name}: shows ${JSON.stringify(got)}, the rank brings ${JSON.stringify(pay.lines)}`);
          const least = Math.min(...stats.map((el) => el.size ?? 0));
          if (least < set - NEAR) told.push(`${name}, ${pay.item} to rank ${pay.rank}, ${row.name}: a line is set at ${least.toFixed(2)}, the file sets ${set}`);
        }
        for (const fault of [...faults(b, file), ...windowFaults(b, file)]) told.push(`${name}, ${pay.item} to rank ${pay.rank}: ${fault}`);
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
    expect(cards).toBeGreaterThan(0);
  });

  it('places of unlike ranks, each row another rank of the data: the lines show and hold, none is set smaller, the cards keep their fields alike, what never scrolls stands where the file has it', () => {
    const sim = firstChest();
    const state = structuredClone(sim.state);
    const overlay = chestOf(state)!;
    const pattern = overlay.places.find((p) => p.kind === 'rank')!;
    const all = pays();
    const told: string[] = [];
    let unlike = 0;
    for (const { name, file, set } of summaries()) {
      const rows = rewardRows(file.elements).length;
      // Row i brings the rank that stands i shares of the list further on: the list's far ends meet on one page.
      const stride = Math.max(FIRST, Math.floor(all.length / rows));
      for (let k = 0; k < all.length; k++) {
        const mix = Array.from({ length: rows }, (_, i) => all[(k + i * stride) % all.length]!);
        overlay.places = mix.map((pay): ChestPlace => ({ ...pattern, item: pay.item, rank: pay.rank }));
        overlay.count = overlay.places.length;
        const b = bindNow(state, file);
        expect(b.rows.length).toBe(rows);
        const at = `${name}, from ${mix[0]!.item} to rank ${mix[0]!.rank}`;
        if (new Set(mix.map((pay) => pay.lines.length)).size > FIRST) unlike += 1;
        b.rows.forEach((row, i) => {
          const stats = statsOf(row);
          const got = stats.map(said);
          if (JSON.stringify(got) !== JSON.stringify(mix[i]!.lines)) told.push(`${at}, ${row.name}: shows ${JSON.stringify(got)}, the rank brings ${JSON.stringify(mix[i]!.lines)}`);
          const least = Math.min(...stats.map((el) => el.size ?? 0));
          if (least < set - NEAR) told.push(`${at}, ${row.name}: a line is set at ${least.toFixed(2)}, the file sets ${set}`);
        });
        for (const fault of [...faults(b, file), ...windowFaults(b, file)]) told.push(`${at}: ${fault}`);
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
    expect(unlike).toBeGreaterThan(0);
  });

  it('the same on the summary as the app lays it: Redraw owned on a file composed without it, and the overflow\'s note under the rows', () => {
    const sim = firstChest();
    const state = structuredClone(sim.state);
    state.meta.start.purchases.chestRedraw = true;
    const overlay = chestOf(state)!;
    const pattern = overlay.places.find((p) => p.kind === 'rank')!;
    const all = pays();
    const files = summaries().filter((c) => find(c.file.elements, (el) => el.text_key === KEY_COLLECT) !== null);
    expect(files.length).toBeGreaterThan(0);
    const told: string[] = [];
    let laid = 0;
    let notes = 0;
    for (const { name, file, set } of files) {
      const rows = rewardRows(file.elements).length;
      for (const gold of [false, true]) {
        for (const pay of all) {
          const ranks = Array.from({ length: rows }, (): ChestPlace => ({ ...pattern, item: pay.item, rank: pay.rank }));
          // The note is asked by a place with no rank to give: it pays gold and shows on no row.
          overlay.places = gold ? [...ranks.slice(FIRST), { kind: 'gold', item: null, rank: FIRST - FIRST, gold: settingNumber('chest_overflow_gold') }] : ranks;
          overlay.count = overlay.places.length;
          const whole = chestFile(file, state, borrowed(file.shape));
          expect(whole, name).not.toBeNull();
          if (whole !== file) laid += 1;
          const b = bindNow(state, whole!);
          if (gold && [...shownIn(b.elements)].some((el) => el.text_key === 'run.chest.overflow')) notes += 1;
          const at = `${name}${gold ? ' with the note' : ''}, ${pay.item} to rank ${pay.rank}`;
          for (const row of b.rows) {
            const stats = statsOf(row);
            const got = stats.map(said);
            if (JSON.stringify(got) !== JSON.stringify(pay.lines)) told.push(`${at}, ${row.name}: shows ${JSON.stringify(got)}, the rank brings ${JSON.stringify(pay.lines)}`);
            const least = Math.min(...stats.map((el) => el.size ?? 0));
            if (least < set - NEAR) told.push(`${at}, ${row.name}: a line is set at ${least.toFixed(2)}, the file sets ${set}`);
          }
          for (const fault of [...faults(b, whole!), ...windowFaults(b, whole!)]) told.push(`${at}: ${fault}`);
        }
      }
    }
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
    // The walk met the app's laying, and the note.
    expect(laid).toBeGreaterThan(0);
    expect(notes).toBeGreaterThan(0);
  });
});
