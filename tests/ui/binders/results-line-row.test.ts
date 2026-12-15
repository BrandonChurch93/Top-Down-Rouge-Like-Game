// Damage by weapon on the results: the row of a thing that has no picture of its own (K5, the lead's order of
// Dec 5, 2026, 4:54 AM MT: on Victory and on Defeat "the list Damage by weapon shows a mutation line's row ...
// with an EMPTY DARK BOX for its picture"). The rules count a mutation line's damage under an id of its own
// (src/sim/weapons/frame.ts, mutationId), and no item of that id has a picture (src/ui/item-art.ts, ITEM_IDS);
// the binder named the row's picture by that id all the same, so the composer laid the stand-in plate of a
// picture and no picture came.
// The row of such a thing shows no picture and no plate in the picture's place; it holds the parts the file
// gives it, and its rule, its name and its damage stand where the weapon's row has them (the lead's ruling of
// Dec 5, 2026, 5:35 AM MT: "the row's rule, name and total stand where the others' do"; the rows are laid about
// their own words, tests/ui/binders/results-own-rows.test.ts); a weapon's row keeps its picture.
// TURNED with the cure of row O1487 (the floor reader's yes of Dec 11, 2026, 3:42 PM MT; the lead's order of
// Dec 5, 2026, 6:08 AM MT: "the mark in the picture's place of the line's row"): the picture's place of a line's
// row is no longer empty, it holds the mark of the line's element (tests/ui/binders/results-line-mark.test.ts
// holds where it stands). What K5 ruled out stays ruled out and is held here: no picture of an item, and under
// the mark no dark box, no plate and no ring: taking the marks out of the bound file takes the marks' own pieces
// out of the page and nothing else.
// No number of the game is typed: the lines are the data's, the weapon the ride's own, the damage a count of
// the test.
import '../fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { composed, layoutFile, makeCore, windowOf, WINDOW_NAMES as NAMED, toDefeat } from '../../app/helpers';
import type { Core } from '../../../src/app/core';
import showcase from '../../../config/showcase.json';
import { bound } from '../../../src/ui/bound';
import { compose } from '../../../src/ui/compose';
import type { LayoutFile } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import { nameOf as shownName } from '../../../src/ui/words';
import { RIDES_LOOP_MS } from '../fit/patience';
import { dataTableIds } from '../../../src/data/index';
import type { State } from '../../../src/sim/contract/index';
import { mutationId } from '../../../src/sim/weapons/frame';
import { each, kids } from '../../../src/ui/bind';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import { ITEM_IDS, composedPicture, itemAddress } from '../../../src/ui/item-art';
import type { LayoutElement } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import { layoutsOf } from '../fit/walk';
import { composedOf, totalReads } from './g2-kit';

/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/**
 * The stored ride of the build that takes every card (replays/README.md): the one committed ride in which the
 * mount's mutation lines deal damage. It is played here by the app's own core, as the page plays one.
 */
const RIDE = 'la1-1-all-seed-0.json';
interface Stored { seed: number; capRow: string; steps: number; start: unknown; inputs: { type: string }[] }
const stored = (): Stored => JSON.parse(readFileSync(new URL(`../../../replays/${RIDE}`, import.meta.url), 'utf8')) as Stored;
/** The test's own patience, not a number of the game: the stored ride is played twice, once to each end. */
const TWO_RIDES_MS = RIDES_LOOP_MS + RIDES_LOOP_MS;
const isLine = (id: string): boolean => dataTableIds('mutations').some((line) => mutationId(line) === id);
/** The run's list as the binder orders it: the most damage first. */
const dealtOf = (state: State): [string, number][] => Object.entries(state.stats.damageByWeapon).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));

/** The app's core in the first window, the stored ride begun and its inputs queued (the views are the app's own to tell). */
function playing(): { core: Core; ride: Stored } {
  const ride = stored();
  const core = makeCore(WINDOW_NAMES[0]!, ride.seed);
  core.startRun(structuredClone(ride.start) as Parameters<Core['startRun']>[0], ride.seed, ride.capRow as Parameters<Core['startRun']>[2], '');
  core.queueInputs(ride.inputs.filter((i) => i.type !== 'view') as unknown as Parameters<Core['queueInputs']>[0]);
  return { core, ride };
}

/**
 * The results that stand, in each window: what the page composes is what the bound file composes with the
 * marks of its lines' rows taken out of it and the marks' own pieces beside, and each line's word and total are
 * among the words drawn.
 * Where the ride's list is longer than the file's places and a line stands under them, the ride's weapons of
 * least damage are taken out of the list until every line stands in a place (SAID PLAINLY: entries are taken
 * out, no figure is changed); how many were taken is given back.
 */
function linesOnThePage(core: Core, at: string): { lines: number; taken: number; marks: number } {
  const state = core.state()!;
  expect(state.run.end, at).not.toBeNull();
  const screen = core.screen();
  expect(screens as readonly string[], at).toContain(screen.id);
  let lines = 0;
  let taken = 0;
  let drawnMarks = 0;
  for (const window of WINDOW_NAMES) {
    core.setWindow(windowOf(window));
    const lay = core.layout();
    const file = layoutFile(screen.id, screen.moment ?? screen.id, lay.family, textScales()[0]!);
    const places = [...each(file.elements)].filter(isRow).length;
    expect(places, `${at} ${window}`).toBeGreaterThan(0);
    for (;;) {
      const dealt = dealtOf(state);
      const under = dealt.findIndex(([id], i) => isLine(id) && i >= places);
      if (under < 0) break;
      const least = dealt.filter(([id]) => !isLine(id)).pop();
      expect(least, `${at} ${window}: a weapon to take out`).toBeDefined();
      delete state.stats.damageByWeapon[least![0]];
      taken += 1;
    }
    const dealt = dealtOf(state).slice(0, places);
    const mine = dealt.flatMap(([id], i) => (isLine(id) ? [i] : []));
    expect(mine.length, `${at} ${window}: lines among the places`).toBeGreaterThan(0);
    lines = Math.max(lines, mine.length);
    const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, lay.family, textScales()[0]!); } catch { return null; } };
    const laid = bound(screen.id, file, state, core.ui(), !core.fixed(), sibling, core.view());
    const rows = [...each(laid.elements)].filter(isRow);
    for (const i of mine) rows[i]!.children = unmarked(rows[i]!);
    const how = { overScene: true, words, nameOf: shownName, deviceScale: core.window().deviceScale, shut: core.shut };
    // Where the results stand in a list that scrolls (the phones), the page is read at each stand of each list:
    // its top, then a window of the list further each time, to its end.
    const stands: Record<string, number>[] = [{}];
    for (const list of composed(core).scrolls) {
      const window = list.axis === undefined ? list.rect.height : list.rect.width;
      for (let moved = Math.min(window, list.over); moved > 0 && window > 0; moved = moved < list.over ? Math.min(moved + window, list.over) : 0) stands.push({ [list.name]: moved });
    }
    const said: string[] = [];
    let marks = 0;
    for (const scroll of stands) {
      const page = composed(core, scroll).items;
      // The marks' own pieces, and the ring that stands in for an icon where the composer is told of no kit (this
      // test's compose and the helper's: src/ui/compose.ts, "every other icon is a ring until the kit's icons are
      // cut"; the page tells the kit, the first test holds that road): each ring in its mark's own square.
      const pieces = page.filter(isMarkPiece);
      const sameRect = (a: Drawn, b: Drawn): boolean => a.rect.x === b.rect.x && a.rect.y === b.rect.y && a.rect.width === b.rect.width && a.rect.height === b.rect.height;
      const rest = page.filter((item) => !isMarkPiece(item) && !(item.kind === 'ring' && pieces.some((piece) => sameRect(piece, item))));
      marks += pieces.length;
      expect(rest, `${at} ${window} ${JSON.stringify(scroll)}`).toEqual(compose(laid, lay, { ...how, scroll }).items);
      said.push(...page.flatMap((item) => (item.kind === 'text' ? [item.text] : [])));
    }
    for (const i of mine) {
      // A line's row says that it is the mount's (tests/ui/binders/results-mount-row.test.ts); a total reads as addendum 040 writes it (./g2-kit, totalReads).
      const line = dataTableIds('mutations').find((id) => mutationId(id) === dealt[i]![0]);
      expect(said, `${at} ${window}: ${dealt[i]![0]}`).toContain(line === undefined ? shownName(dealt[i]![0]) : words('run.result.damage_mount', { element: words(`card.element.${line}`) }));
      expect(said, `${at} ${window}: ${dealt[i]![0]}`).toContain(totalReads(dealt[i]![1]));
    }
    drawnMarks += marks;
  }
  return { lines, taken, marks: drawnMarks };
}

/** A ride ended by a death (`toDefeat` of tests/app/helpers.ts): a state with its end, for the binder. */
function ended(): { state: State; ui: ReturnType<ReturnType<typeof makeCore>['ui']> } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}
const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const nameIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage name /.test(k.name));
const damageIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage (?!art |row |name |rule |per second )/.test(k.name) && k.text !== undefined);
/** The head of the kit's rows of the elements' marks, and the mark of a line (public/assets/ui/kit/register.json). */
const HEAD = 'icon.element.';
const markOf = (line: string): string => `${HEAD}${line}`;
/** A part of a row that names a mark of an element. */
const isMark = (el: LayoutElement): boolean => (el.icon ?? '').startsWith(HEAD);
/** A row without the marks of its lines. */
const unmarked = (row: LayoutElement): LayoutElement[] => kids(row).filter((k) => k.picture === undefined && !isMark(k));
/** The kit's parts as the page tells them to the composer (src/app/game.ts, `cut`): the shipped register's rows. */
const SHIPPED = (JSON.parse(readFileSync(new URL('../../../public/assets/ui/kit/register.json', import.meta.url), 'utf8')) as { parts: Record<string, unknown> }).parts;
const cut = (part: string): boolean => SHIPPED[part] !== undefined;
type Drawn = ReturnType<typeof composedOf>['items'][number];
/** A drawn thing that is the piece of an element's mark. */
const isMarkPiece = (item: Drawn): boolean => item.kind !== 'text' && (item.piece?.part ?? '').startsWith(HEAD);
/** The pictures of a row that show. */
const picturesIn = (row: LayoutElement): LayoutElement[] => kids(row).filter((k) => k.picture !== undefined && k.hidden !== true);
/** A row with no hidden mark, no picture and no words: its boxes and the rest, for the holding of "stands where the file has it". */
const heldAs = (el: LayoutElement | undefined): unknown => (el === undefined ? null : [el.name, el.hidden === true]);
const [X, W] = [0, 2] as const;
const ruleIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage rule /.test(k.name));
const side = (el: LayoutElement | undefined): unknown => (el?.box === undefined ? null : [el.box[X], el.box[W]]);
const edge = (el: LayoutElement | undefined): number | null => (el?.box === undefined ? null : el.align === 'right' ? el.box[X]! + el.box[W]! : el.box[X]!);

describe('the results: the row of a thing with no picture of its own (K5)', () => {
  it('every carried file of the results: a mutation line\'s row shows no picture of an item and lays no plate, no dark box and no ring in the picture\'s place: the mark of its element alone (row O1487), its rule, name and damage standing where the weapon\'s row has them; the weapon\'s row keeps its own picture', () => {
    const { state, ui } = ended();
    const weapon = state.build.weapons[0]!.item;
    const lines = dataTableIds('mutations');
    expect(lines.length).toBeGreaterThan(0);
    expect(ITEM_IDS.has(weapon)).toBe(true);
    for (const line of lines) expect(ITEM_IDS.has(mutationId(line)), line).toBe(false);
    // The six words the rows read as: each line's own element word, no two alike and none the shown name of an item.
    const read = lines.map((line) => shownName(mutationId(line)));
    expect(read).toEqual(lines.map((line) => words(`card.element.${line}`)));
    expect(new Set(read).size).toBe(lines.length);
    const items = new Set([...ITEM_IDS].map((id) => shownName(id)));
    for (const word of read) expect(items.has(word), word).toBe(false);
    let files = 0;
    let lineRows = 0;
    let told = 0;
    let marks = 0;
    for (const screen of screens) for (const { file, name } of layoutsOf(screen)) {
      const places = [...each(file.elements)].filter(isRow);
      // A file whose rows hold no picture at all has nothing to show here.
      if (places.length === 0 || !places.some((row) => kids(row).some((k) => k.picture !== undefined))) continue;
      files += 1;
      // The weapon first, then as many lines as the file has places left, each with less damage than the one before.
      const ids = [weapon, ...lines.map(mutationId)].slice(0, places.length);
      expect(ids.length, name).toBeGreaterThan(1);
      state.stats.damageByWeapon = Object.fromEntries(ids.map((id, i) => [id, ids.length - i]));
      const elements = structuredClone(file.elements);
      bindResults(elements, { screen, state, ui, file });
      const rows = [...each(elements)].filter(isRow);
      ids.forEach((id, i) => {
        const row = rows[i]!;
        const was = places[i]!;
        const at = `${name}: row ${i}, ${id}`;
        expect(row.hidden, at).not.toBe(true);
        expect(damageIn(row)?.text, at).toBe(totalReads(state.stats.damageByWeapon[id]!));
        if (i === 0) {
          expect(picturesIn(row).map((k) => k.picture), at).toEqual(picturesIn(was).map(() => composedPicture(weapon)));
          return;
        }
        lineRows += 1;
        const line = lines[i - 1]!;
        // The row says that it is the mount's (the lead's order of Dec 6, 2026, 7:54 AM MT; tests/ui/binders/results-mount-row.test.ts).
        expect(nameIn(row)?.text, at).toBe(words('run.result.damage_mount', { element: words(`card.element.${line}`) }));
        // The damage per second is not told of a thing the build holds in no slot: its place shows nothing.
        const perSecond = kids(row).filter((k) => k.text_key !== undefined);
        expect(perSecond.every((k) => k.hidden === true), at).toBe(true);
        expect(perSecond.length, at).toBe(kids(was).filter((k) => k.text_key !== undefined).length);
        // No picture of the row shows; each picture's place of the file holds the mark of the line's element, in
        // sight and under the place's own name, and nothing else of the row is hidden for it.
        expect(picturesIn(row).map((k) => k.picture), at).toEqual([]);
        expect(kids(row).filter(isMark).map((k) => [k.name, k.icon, k.hidden === true, k.part, k.fill, k.stroke]), at).toEqual(kids(was).filter((k) => k.picture !== undefined).map((k) => [k.name, markOf(line), false, undefined, undefined, undefined]));
        expect(kids(row).filter((k) => !isMark(k) && k.text_key === undefined).map(heldAs), at).toEqual(kids(was).filter((k) => k.picture === undefined && k.text_key === undefined).map(heldAs));
        // Its rule, its name and its damage stand where the weapon's row has them: the rule at its left edge and
        // of its width, the name from its left edge, the damage to the edge it is aligned to.
        const first = rows[0]!;
        expect(side(ruleIn(row)), at).toEqual(side(ruleIn(first)));
        expect(nameIn(row)?.box?.[X], at).toBe(nameIn(first)?.box?.[X]);
        expect(damageIn(row)?.align, at).toBe(damageIn(first)?.align);
        expect(edge(damageIn(row)), at).toBe(edge(damageIn(first)));
      });
      // The page, the kit told as the page tells it (`cut`): composing the bound file lays what it lays with the
      // lines' marks taken out of it, and the marks' own pieces beside: each a piece of the kit with no fill and
      // no line of its own (no dark box, no plate and no ring in a picture's place). The weapon's own picture is
      // told where its row stands in sight (a list that scrolls keeps a row under its box out of what is laid).
      const without = structuredClone(elements);
      [...each(without)].filter(isRow).slice(1, ids.length).forEach((row) => { row.children = unmarked(row); });
      const laid = composedOf(file, elements, { cut }).items;
      const pieces = laid.filter(isMarkPiece);
      expect(laid.filter((item) => !isMarkPiece(item)), name).toEqual(composedOf(file, without, { cut }).items);
      for (const piece of pieces) expect(piece.kind === 'text' ? null : [piece.kind, piece.fill, piece.stroke, piece.strokeW], name).toEqual(['rect', null, null, 0]);
      marks += pieces.length;
      told += laid.filter((item) => item.kind !== 'text' && item.art?.address === itemAddress(weapon)).length;
    }
    expect(files).toBeGreaterThan(0);
    expect(lineRows).toBeGreaterThan(0);
    expect(told).toBeGreaterThan(0);
    expect(marks, 'marks of an element drawn in a picture\'s place').toBeGreaterThan(0);
    console.log(`results-line-row: ${marks} marks of an element drawn, each its kit's piece alone`);
    console.log(`results-line-row: the lines read as ${read.join(', ')}; ${items.size} shown names of items, none of them a line's word`);
    console.log(`results-line-row: ${files} files of the results whose damage rows hold a picture, ${lineRows} rows of a mutation line bound`);
  });

  it('the page, a ride that dealt damage by a mutation line: on Defeat (the ride ended at the first step a line has dealt damage) and on Victory (the ride played to its Clear) the picture\'s place of a line\'s row holds the mark of its element and nothing else, in each window', () => {
    const seen: string[] = [];
    // Defeat: the stored ride to the first step at which a line has dealt damage, then a death (`toDefeat`).
    const left = playing();
    let steps = 0;
    while (steps < left.ride.steps && !Object.keys(left.core.state()!.stats.damageByWeapon).some(isLine)) { left.core.step(); steps += 1; }
    expect(Object.keys(left.core.state()!.stats.damageByWeapon).some(isLine), 'a line dealt damage in the stored ride').toBe(true);
    toDefeat(left.core);
    seen.push(left.core.screen().id);
    const lost = linesOnThePage(left.core, `after ${steps} steps, ended`);
    // Victory: the stored ride to its Clear.
    const won = playing();
    for (let i = 0; i < won.ride.steps && won.core.state()!.run.end === null; i += 1) won.core.step();
    seen.push(won.core.screen().id);
    const cleared = linesOnThePage(won.core, 'at the Clear');
    expect([...seen].sort()).toEqual([...screens].sort());
    expect(lost.marks + cleared.marks, 'marks of an element drawn on the two results').toBeGreaterThan(0);
    console.log(`results-line-row: Defeat after ${steps} steps, ${lost.lines} line rows, ${lost.taken} weapons taken out of its list; Victory at the Clear, ${cleared.lines} line rows, ${cleared.taken} weapons taken out of its list`);
  }, TWO_RIDES_MS);
});
