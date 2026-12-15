// THE PICTURE AND THE TURN OF A CHEST'S CARD, A MEASURE AND NO LOOK (the look sample's lines chest.286 and
// chest.287; the lead's word of Dec 10, 2026, 10:44 AM MT, sm31: "Go on with the sample lines").
//
// THE PICK (mine, rule 24, inside the keeping of the sample; no line of the plan): of the lines of
// work/reports/look-sample.md whose proof names no test of the composed page, these two. The stand-in list
// (research/round7/compose/STAND-INS.md) names them: `chest 286`, "The weapon's picture on a card | every card,
// all shapes | the catalogue's picture, small in a low field | art owed, on the art list with no entry"; and
// `chest 287`, "The turn of the outer cards of an arc | `chest_peak_three` on the iPad and the computer;
// `chest_peak_five` on the computer and the sideways phone | arcs flatter than painted [...] | a compose tool
// that reads a tilted line of words in its card's own frame; the painted arc governs the build". The sample says
// both are GONE on the word of the screens' second helper: the card holds the item's own picture of the
// catalogue, and the game turns each card by the file's own `rotate`. Tests under main hold parts of that
// (tests/ui/binders/chest-tile.test.ts, the field and the lying weapon; tests/ui/turned-groups.test.ts, a turned
// piece with what it holds; tests/ui/item-art-cut.test.ts, the larger cut): READ, not taken again. What is
// measured here is the line's own word, each needing no eye:
//   1. THE PICTURES (286): every item a chest can pay a rank of has its one picture in the site, of the size
//      the items' pack says.
//   2. THE CARD (286): a real first chest opened by the rules; in every carried file of the chest whose reward
//      rows hold a picture, bound with a rank of each item the data can pay, every row on show names that
//      item's picture and no other; composed over a ride, the painter is told that item's own file for each
//      such row, at some place of its list's travel: a list that goes over its window is moved a window's
//      height at a time from its top to its end (MEASURED first and red in two files: the war chest's five
//      cards at the largest Text, three or four of them laid with the list at its top. The list's cut and no
//      fault; the clause was mine and wrong, and is the travel now).
//      THE ROWS' OWN PLACES (row O3959): that count takes every picture of the item in the file, and a file
//      that pictures the item outside its reward rows too would make up a row's picture lost. So the file is
//      bound again with another item on every row: what is still told of the first item's file is of no row,
//      and the rest, the rows' own places, are no fewer than the rows on show. Which files tell the item of
//      their turn outside the rows is printed and not held.
//   3. THE TURN (287): in the carried files that turn a card (an element with a `rotate` that holds a picture
//      and other parts), composed over a ride as carried: for each angle the file gives, as many of the
//      card's frames and as many of the items' pictures are told that turn as the file has cards of it, and
//      no frame or picture of an item is told a turn the file does not give.
// PRINTED, not held: the scale an item's picture is drawn at on a card against its file (the line's "small in a
// low field"), and the angles by moment and window.
// What is NOT held: the look; whether a larger painting or flatter arcs are owed (UNKNOWN; the first is the art
// list's); the cards of a peak as the binder lays them in the show (tests/ui/binders/chest-show.test.ts, READ).
//
// No number of the game is typed: items, ranks, sizes and angles are read by name from the data, the pack and
// the carried files. No file of the kit's or of src is touched by this file.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { rankCards, relics, settingNumber } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, DataId, Modules, Sim } from '../../../src/sim/index';
import { each, find, kids } from '../../../src/ui/bind';
import { bind, chestOf, rewardRows } from '../../../src/ui/binders/chest';
import { relicTags } from '../../../src/ui/card-lines';
import type { Composed, Item } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import { ITEMS_AT, itemAddress, itemOf } from '../../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { Rect } from '../../../src/ui/window-rule';
import { carried, composedOf, FAMILIES } from '../../ui/binders/g2-kit';

/** The test's own patience, not a number of the game: every file of the chest is bound with every item. */
const WALK_MS = 240_000;
/** The look sample's lines measured here. */
const PICTURE_LINE = 'chest.286';
const TURN_LINE = 'chest.287';
const SCREEN = 'chest';
/** The site's folder and the items' pack in it. */
const SITE = 'public/';
const PACK = `${SITE}${ITEMS_AT}pack.json`;
/** What the composing tool's name of its field begins with. */
const FIELD = 'the field (stand-in';
const FIRST = 1;
const SEED = 1;
/** A count of nothing. */
const NONE = 0;
const here = (path: string): URL => new URL(`../../../${path}`, import.meta.url);
const PACKED = new Map<string, { file: string; width: number; height: number }>((JSON.parse(readFileSync(here(PACK), 'utf8')) as { sheets: { file: string; width: number; height: number }[] }).sheets.map((s) => [`${ITEMS_AT}${s.file}`, s] as const));

type RankCard = { weaponId: string; rank: number };
/** One rank of every item the data can pay: each weapon's first rank card, each relic's first rank with a tag (as tests/ui/binders/chest-tile.test.ts reads them). */
function pays(): { item: DataId; rank: number }[] {
  const out = new Map<string, number>();
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) if (!out.has(card.weaponId)) out.set(card.weaponId, card.rank);
  for (const item of relics.order as readonly string[]) for (let rank = FIRST + FIRST; rank <= settingNumber('rank_cap') && !out.has(item); rank++) if (relicTags(item, rank).length > NONE) out.set(item, rank);
  return [...out].map(([item, rank]) => ({ item, rank }));
}
/** A first ride whose first tick drops a chest under the rider: the rules open it (as tests/ui/binders/chest-tile.test.ts does). */
function firstChest(): Sim {
  const base = buildModules();
  const modules: Modules = { ...base, enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } } };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  const wait = (): void => { for (let o = sim.state.run.overlay; o !== null && sim.state.run.gateTick < o.inputFrom; o = sim.state.run.overlay) sim.step([]); };
  while (sim.state.run.overlay === null) sim.step([]);
  wait();
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  return sim;
}
/** The picture a reward row holds, or null. */
const artIn = (row: LayoutElement): LayoutElement | null => find(kids(row), (el) => el.picture !== undefined);
/** A file's copy bound with one rank of one item on every row, and the rows on show that hold a picture. */
function boundWith(file: LayoutFile, sim: Sim, item: DataId, rank: number): { elements: LayoutElement[]; arts: LayoutElement[] } {
  const state = structuredClone(sim.state);
  const overlay = chestOf(state)!;
  const pattern = overlay.places.find((p) => p.kind === 'rank')!;
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  overlay.places = Array.from({ length: rows.length }, (): ChestPlace => ({ ...pattern, item, rank }));
  overlay.count = overlay.places.length;
  bind(elements, { screen: SCREEN, state, ui: freshRunUi(), file });
  const hidden = new Set<LayoutElement>();
  const mark = (list: LayoutElement[], under: boolean): void => { for (const el of list) { const off = under || el.hidden === true; if (off) hidden.add(el); mark(kids(el), off); } };
  mark(elements, false);
  return { elements, arts: rows.filter((row) => !hidden.has(row)).flatMap((row) => { const art = artIn(row); return art === null || hidden.has(art) ? [] : [art]; }) };
}
const touches = (a: Rect, b: Rect): boolean => a.y < b.y + b.height && a.y + a.height > b.y && a.x < b.x + b.width && a.x + a.width > b.x;
/**
 * The places a picture is told at over the travel of a file's lists: each list that goes over its window is
 * moved a window's height at a time to its end. A place of a list is told by the list's name and where it
 * stands in the list's own length; a place of no list by where it is laid.
 */
function toldOver(file: LayoutFile, elements: LayoutElement[], address: string): { atTop: Item[]; met: number; stops: number } {
  const at = (scroll: Record<string, number>): Composed => composedOf(file, elements, { overScene: true, scroll });
  const top = at({});
  const lists = top.scrolls.filter((list) => list.axis === undefined);
  const listOf = (rect: Rect): string | undefined => lists.find((list) => touches(rect, list.rect))?.name;
  const met = new Set<string>();
  const meet = (made: Composed, only: string | null, moved: number): void => {
    for (const item of made.items) {
      const list = listOf(item.rect);
      if (artOf(item) !== address || (only !== null && list !== only)) continue;
      met.add(`${list ?? 'no list'} ${Math.round(item.rect.x)} ${Math.round(item.rect.y + (list === undefined ? NONE : moved))}`);
    }
  };
  meet(top, null, NONE);
  let stops = 1;
  for (const list of lists) {
    if (list.over <= NONE || list.rect.height <= NONE) continue;
    for (let moved = Math.min(list.rect.height, list.over); ; moved = Math.min(moved + list.rect.height, list.over)) {
      meet(at({ [list.name]: moved }), list.name, moved);
      stops += 1;
      if (moved >= list.over) break;
    }
  }
  return { atTop: top.items.filter((item) => artOf(item) === address), met: met.size, stops };
}
const isField = (el: LayoutElement): boolean => typeof el.name === 'string' && el.name.startsWith(FIELD);
const artOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.art?.address);
const turnOf = (item: Item): number => item.turn ?? NONE;
const tally = <T>(list: T[]): Map<T, number> => { const out = new Map<T, number>(); for (const one of list) out.set(one, (out.get(one) ?? NONE) + 1); return out; };
const sorted = (m: Map<number, number>): [number, number][] => [...m].sort(([a], [b]) => a - b);
const fix = (n: number): string => n.toFixed(3);
const span = (ns: number[]): string => (ns.length === NONE ? 'none' : `${fix(Math.min(...ns))} to ${fix(Math.max(...ns))}`);

const FILES = carried(SCREEN);
/** The files whose reward rows hold a picture. */
const CARDS = FILES.filter((c) => rewardRows(c.file.elements).some((row) => artIn(row) !== null));
/** A card that is turned: an element outside the field with a `rotate` that holds a picture and other parts. */
const turnedCards = (file: LayoutFile): LayoutElement[] => [...each(file.elements.filter((el) => !isField(el)))].filter((el) => el.rotate !== undefined && el.rotate !== NONE && el.part !== undefined && kids(el).length > NONE && find(kids(el), (d) => d.picture !== undefined && itemOf(d.picture) !== null) !== null);
const TURNED = FILES.filter((c) => turnedCards(c.file).length > NONE);

describe(`the picture and the turn of a chest's card (the look sample's lines ${PICTURE_LINE} and ${TURN_LINE})`, () => {
  const all = pays();

  it(`${PICTURE_LINE}, the pictures: every item a chest can pay a rank of has its one picture in the site, of the size the items' pack says`, () => {
    expect(all.length).toBeGreaterThan(NONE);
    for (const { item } of all) {
      const address = itemAddress(item);
      expect(existsSync(here(`${SITE}${address}`)), `${item}: ${address} is in the site`).toBe(true);
      const row = PACKED.get(address);
      expect(row, `${item}: a row of ${PACK}`).toBeDefined();
      expect(sizeOf(readFileSync(here(`${SITE}${address}`)), address), `${item}: the size of ${address}`).toEqual([row!.width, row!.height]);
    }
  }, WALK_MS);

  it(`${PICTURE_LINE}, the card: bound with a rank of each item the data can pay, every reward row on show names that item's picture and no other, and composed over a ride the painter is told that item's own file for each`, () => {
    const sim = firstChest();
    expect(chestOf(sim.state)?.stage).toBe('summary');
    expect(CARDS.length).toBeGreaterThan(NONE);
    const faults: string[] = [];
    const lost: string[] = [];
    const outside: string[] = [];
    const scales = new Map<string, number[]>(FAMILIES.map((family) => [family, []]));
    let shown = NONE;
    let travelled = NONE;
    let cutAtTop = NONE;
    CARDS.forEach((c, n) => {
      for (const [k, pay] of all.entries()) {
        const { elements, arts } = boundWith(c.file, sim, pay.item, pay.rank);
        shown += arts.length;
        for (const art of arts) if (itemOf(art.picture!) !== pay.item) faults.push(`${c.name}: a row paid ${pay.item} shows ${art.picture}`);
        // Composed once a file, with the item whose turn it is: every file is composed, and every item in some file.
        if (k !== n % all.length) continue;
        const told = toldOver(c.file, elements, itemAddress(pay.item));
        if (told.met < arts.length) faults.push(`${c.name}: ${arts.length} rows on show hold ${pay.item}, and the painter is told its file at ${told.met} places over the travel of ${told.stops}`);
        // The rows' own places: what is told of this item's file while every row holds another item is of no row.
        const other = all[(k + FIRST) % all.length]!;
        const beside = toldOver(c.file, boundWith(c.file, sim, other.item, other.rank).elements, itemAddress(pay.item)).met;
        if (beside > NONE) outside.push(`${c.name} (${pay.item}, ${beside})`);
        if (told.met - beside < arts.length) lost.push(`${c.name}: ${arts.length} rows on show hold ${pay.item}, and the painter is told its file at ${told.met - beside} places of the rows' own (${told.met} in all, ${beside} of them told still while the rows hold ${other.item})`);
        if (told.stops > 1) { travelled += 1; if (told.atTop.length < arts.length) cutAtTop += 1; }
        const cut = PACKED.get(itemAddress(pay.item))!;
        for (const item of told.atTop) scales.get(c.family)!.push(Math.min(item.rect.width / cut.width, item.rect.height / cut.height));
      }
    });
    console.log(`THE LOOK SAMPLE, ${PICTURE_LINE}, MEASURED: ${CARDS.length} files of the chest hold a picture in a reward row; ${all.length} items can be paid a rank; ${shown} rows on show were bound, each naming its item's picture; ${travelled} files hold a list that goes over its window, and in ${cutAtTop} of them fewer pictures are laid at the list's top than rows are on show. The scale an item's picture is told at against its file (the whole picture in its box; every picture of the item in the file, the HUD's too; the lists at their top), printed and not held:\n${FAMILIES.map((family) => `${family}: ${scales.get(family)!.length} places at ${span(scales.get(family)!)}`).join('\n')}`);
    expect(shown).toBeGreaterThan(NONE);
    expect(travelled, 'a list of the chest goes over its window, so the travel is taken').toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
    console.log(`THE LOOK SAMPLE, ${PICTURE_LINE}, MEASURED (row O3959): ${outside.length} of the ${CARDS.length} files tell the file of the item of their turn at places that are of no reward row (the file, the item, the places): ${outside.length > NONE ? outside.join('; ') : 'none'}`);
    expect(all.length, 'another item to bind the rows with').toBeGreaterThan(FIRST);
    expect(lost).toEqual([]);
  }, WALK_MS);

  it(`${TURN_LINE}, the turn: in the carried files that turn a card, composed over a ride, as many frames and as many items' pictures are told each angle as the file has cards of it, and none is told an angle the file does not give`, () => {
    expect(TURNED.length).toBeGreaterThan(NONE);
    const faults: string[] = [];
    const lines: string[] = [];
    for (const c of TURNED) {
      const cards = turnedCards(c.file);
      const parts = new Set(cards.map((card) => card.part!));
      const gives = tally(cards.map((card) => card.rotate!));
      const items = composedOf(c.file, c.file.elements, { overScene: true }).items;
      const frames = tally(items.filter((item) => item.kind !== 'text' && item.piece !== undefined && parts.has(item.piece.part) && turnOf(item) !== NONE).map(turnOf));
      const pictures = tally(items.filter((item) => { const address = artOf(item); return address !== undefined && PACKED.has(address) && turnOf(item) !== NONE; }).map(turnOf));
      lines.push(`${c.name}: ${cards.length} turned cards, by ${sorted(gives).map(([angle, count]) => `${angle} (${count})`).join(', ')} degrees`);
      if (JSON.stringify(sorted(frames)) !== JSON.stringify(sorted(gives))) faults.push(`${c.name}: the file turns cards ${JSON.stringify(sorted(gives))}, the frames told ${JSON.stringify(sorted(frames))}`);
      if (JSON.stringify(sorted(pictures)) !== JSON.stringify(sorted(gives))) faults.push(`${c.name}: the file turns cards ${JSON.stringify(sorted(gives))}, the items' pictures told ${JSON.stringify(sorted(pictures))}`);
    }
    console.log(`THE LOOK SAMPLE, ${TURN_LINE}, MEASURED: ${TURNED.length} files of the chest turn a card:\n${lines.join('\n')}`);
    expect(faults).toEqual([]);
  }, WALK_MS);
});
