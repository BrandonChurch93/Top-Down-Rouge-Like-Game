// A TAG OF THE CHEST'S LIST STANDS ON THE ONE LINE ITS ROW GIVES IT (the fault of Dec 9, 2026, seen on the built
// page: the first chest of the first ride, the sideways phone at the largest Text size; the middle tag of a row
// of three stood on two lines and its second line was cut by the row's foot).
//
// THE CAUSE, READ. The binder lays a tag as wide as its words measure on one line (own-words.ts `wordWidth`),
// rounded up to the layout's half unit. At a Text size over the first the composer asks the record's breaker
// for the lines of every word that grows (src/ui/line-break.ts `linesTold`), whatever `lines` the element has,
// and the painter draws the lines it is told. The breaker lays the words piece by piece, and its sum of the
// pieces can stand a hair over the measure of the whole line: in a box that held the whole line by less than
// that hair it told two lines. `lineCount` (own-words.ts), by which the folder's tests counted, said one.
//
// THE RULE HELD HERE: in every file of the chest that shows a summary, in every window at the three Text
// sizes, for every rank the data can pay, no word of a reward's row is told more lines than its element gives
// it: by the breaker itself, element by element, and as the composer hands the words to the painter.
//
// No number of the game is typed: every rank and item is read from src/data.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, DataId, Modules, Sim, State } from '../../../src/sim/index';
import { each, kids } from '../../../src/ui/bind';
import { KEY_RANK, bind, chestOf, rewardRows } from '../../../src/ui/binders/chest';
import { relicTags } from '../../../src/ui/card-lines';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried, composedOf } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';

interface Pay { item: DataId; rank: number }
type RankCard = { weaponId: string; rank: number };
/** Every rank the data can pay with a line to show: the weapons' rank cards, the relics' ranks that have a tag. */
function pays(): Pay[] {
  const out: Pay[] = [];
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) out.push({ item: card.weaponId, rank: card.rank });
  for (const item of relics.order as readonly string[]) for (let rank = FIRST + FIRST; rank <= settingNumber('rank_cap'); rank++) {
    if (relicTags(item, rank).length > 0) out.push({ item, rank });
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

function* shownIn(list: LayoutElement[]): Generator<LayoutElement> { for (const el of list) if (el.hidden !== true) { yield el; yield* shownIn(kids(el)); } }
const said = (el: LayoutElement): string => words(el.text_key!, el.vars);
/** The files of the chest whose rows hold a stat line as composed. */
const summaries = (): { name: string; family: string; size: string; file: LayoutFile }[] => carried(SCREEN)
  .filter((c) => rewardRows(c.file.elements).some((row) => [...each(kids(row))].some((el) => el.text_key !== undefined && el.text_key !== KEY_RANK)))
  .map((c) => ({ name: c.name, family: c.family, size: c.size, file: c.file }));
/** The page of a file with its rows paid by `mix`, bound as the folder's tests bind (the page binds alike: chest-as-the-page-binds.test.ts). */
function bindNow(state: State, file: LayoutFile): { elements: LayoutElement[]; rows: LayoutElement[] } {
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  bind(elements, { screen: SCREEN, state, ui: freshRunUi(), file });
  return { elements, rows: rows.filter((row) => row.hidden !== true) };
}

describe("a word of the chest's list is told no more lines than its row gives it", () => {
  let sim: Sim;
  beforeAll(async () => { await widths(); sim = firstChest(); }, G2_READS_FILES_MS);

  it('for every rank the data can pay, in every summary of every window at the three Text sizes: the breaker tells no word of a row more lines than its element has, and the composer, asked of every page a fault was found on and of every page that begins a new set of rows, hands the painter no more', () => {
    const state = structuredClone(sim.state);
    const overlay = chestOf(state)!;
    const pattern = overlay.places.find((p) => p.kind === 'rank')!;
    const all = pays();
    const told: string[] = [];
    let asked = 0;
    let answered = 0;
    let composed = 0;
    let handed = 0;
    const files = summaries();
    const lacking = FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => `${family}${size}`)).filter((pair) => !files.some((s) => `${s.family}${s.size}` === pair));
    for (const { name, file } of files) {
      const rows = rewardRows(file.elements).length;
      const stride = Math.max(FIRST, Math.floor(all.length / rows));
      for (let k = 0; k < all.length; k++) {
        const mix = Array.from({ length: rows }, (_, i) => all[(k + i * stride) % all.length]!);
        overlay.places = mix.map((pay): ChestPlace => ({ ...pattern, item: pay.item, rank: pay.rank }));
        overlay.count = overlay.places.length;
        const b = bindNow(state, file);
        const at = `${name}, from ${mix[0]!.item} to rank ${mix[0]!.rank}`;
        let wrong = false;
        for (const row of b.rows) for (const el of shownIn(kids(row))) {
          if (el.text_key === undefined) continue;
          asked += FIRST;
          const lines = linesTold(el, file, said(el));
          if (lines !== null) answered += FIRST;
          const may = el.lines ?? FIRST;
          if (lines !== null && lines.length > may) { wrong = true; told.push(`${at}, ${el.name}: ${JSON.stringify(lines)} in [${(el.box ?? []).join(', ')}], where it may take ${may}`); }
        }
        // As the composer hands them on: every page a fault was found on, and every page that begins a new set of rows.
        if (!wrong && k % rows !== 0) continue;
        composed += FIRST;
        for (const item of composedOf(file, b.elements).items) {
          if (item.kind === 'text' && item.told !== undefined) handed += FIRST;
          if (item.kind !== 'text' || item.told === undefined || item.told.length <= item.lines) continue;
          told.push(`${at}, composed: ${JSON.stringify(item.told)} in a room of ${item.rect.width} by ${item.rect.height} px, where it may take ${item.lines}`);
        }
      }
    }
    console.log(`the chest's list, the lines told: ${asked} words asked of the breaker, ${answered} answered by it, ${composed} pages composed, ${handed} text items told lines by the composer, ${told.length} told more lines than they may take`);
    expect(asked).toBeGreaterThan(0);
    expect(answered).toBeGreaterThan(0);
    expect(composed).toBeGreaterThan(0);
    expect(handed).toBeGreaterThan(0);
    expect(lacking, 'a family at a Text size with no summary').toEqual([]);
    expect(told.length, told.slice(0, 40).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);
});
