// The list of a chest (research/round7/compose/look/chest/RULES.md l.105, rule 16: "one list in one frame [...]
// The lines take their own heights. The panel is as high as its lines ask and stands centred in its room"), as
// the binder lays it with the ranks of the game: the lead's row of Dec 6, 2026, 3:56 PM MT ("the faults of the
// upright phone at Text 150 are a row of yours in chest.ts (the picture of the chest not drawn at 125 and 150,
// the figures of the Reliquary a bare line, the bare band under the last row, Plague Mire in two lines)").
//   1. A NAME TAKES THE LINES IT ASKS (RULES.md l.100, rule 11: the name "is never shrunk to its cell; it takes
//      two lines first"): on every line of every file that is a list, with every item the data can pay, the
//      name's room is as many lines as its words ask in the room's width and as high as those lines, whatever
//      the file's sample on that line was; the tags stand under it as close as the file stands them under a
//      name, and never on it. So no name is squeezed into one line and none keeps a bare line under it.
//   2. THE FRAME IS AS HIGH AS ITS LINES ASK: where every line stands whole, the frame ends under the last line
//      by what it keeps over the first; a window ends on the foot of the last thing it shows (RULES.md l.126,
//      rule 37: "never a bare band under the last whole row").
//   3. THE FRAME STANDS CENTRED IN ITS ROOM on a file that holds no chest: between what stands over it and what
//      is SHOWN under it (the gold block without the war chest's pill begins at its plate), as much over as
//      under, to the half of a unit, or it ends as low as the box under it lets it, nearer to that than to
//      what stands over it. Where its lines ask more than the room it is a window that begins as near to what
//      stands over it as it keeps its own lines. Where nothing stands over it (the sideways phone, the rail
//      beside it) and it is no higher than composed, its middle is where the file's was.
// Both as the file is carried, every place a rank, and as the app lays the file before the binder
// (src/ui/chest-extras.ts `chestFile`) for a chest of which one place has no rank to give: the lines of the
// places that rank, and the overflow's note under them, which goes with the frame.
// No number of the game is typed: the items are the data's, the widths the composer's table.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, DataId, Modules, Sim } from '../../../src/sim/index';
import { kids } from '../../../src/ui/bind';
import { bind, chestOf, rewardRows } from '../../../src/ui/binders/chest';
import { chestFile } from '../../../src/ui/chest-extras';
import { relicTags } from '../../../src/ui/card-lines';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, widths } from '../../../src/ui/own-words';
import { G2_READS_FILES_MS, carried } from './g2-kit';

const FIRST = 1;
const SEED = 1;
const SCREEN = 'chest';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-3;
/** The composed boxes stand on halves of a unit: two things a half apart are as near as the files lay them. */
const HALF = FIRST / (FIRST + FIRST);
/** How many faults a failure prints: the count stands beside them (a number of this file's own, none of the game's). */
const SHOWN = 12;

const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => box(el)[Y]! + box(el)[H]!;
const right = (el: LayoutElement): number => box(el)[X]! + box(el)[W]!;
const shown = (el: LayoutElement): boolean => el.hidden !== true;
const isPane = (el: LayoutElement): boolean => el.clip !== undefined && el.clip !== false;

type RankCard = { weaponId: string; rank: number };
/** One rank of every item the data can pay: each weapon's first rank card, each relic's first rank with a tag. */
function pays(): { item: DataId; rank: number }[] {
  const out = new Map<string, number>();
  for (const card of Object.values(rankCards as unknown as Record<string, RankCard>)) if (!out.has(card.weaponId)) out.set(card.weaponId, card.rank);
  for (const item of relics.order as readonly string[]) for (let rank = FIRST + FIRST; rank <= settingNumber('rank_cap') && !out.has(item); rank++) if (relicTags(item, rank).length > 0) out.set(item, rank);
  return [...out].map(([item, rank]) => ({ item, rank }));
}

/** A first ride whose first tick drops a chest under the rider: the rules open it (tests/ui/binders/chest-lines.test.ts). */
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

/** The parts of a list's line: its name, the plate of its rank change, its tags. */
const nameIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => k.name_id !== undefined);
const plateIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => k.picture === undefined && kids(k).some((d) => d.text_key !== undefined));
const tagsIn = (row: LayoutElement): LayoutElement[] => kids(row).filter((k) => k.text_key !== undefined);
/** A file is a list where every row's rank change stands on a plate of its own in the row. */
const isList = (file: LayoutFile): boolean => { const rows = rewardRows(file.elements); return rows.length > 0 && rows.every((row) => plateIn(row) !== undefined); };
const LISTS = carried(SCREEN).filter((c) => isList(c.file));

/** What holds the rows at the file's top, and the frame about them: the holder itself, or what stands before a window. */
interface Framed { holder: LayoutElement; frame: LayoutElement }
function framed(elements: LayoutElement[], rows: LayoutElement[]): Framed | null {
  const holder = elements.find((el) => rows.some((row) => kids(el).includes(row)));
  if (holder === undefined) return null;
  if (!isPane(holder)) return { holder, frame: holder };
  const frame = elements[elements.indexOf(holder) - FIRST];
  return frame === undefined ? null : { holder, frame };
}
/** The highest thing shown of an element, on the page: itself, or the highest of what it holds that is shown. */
function shownTop(el: LayoutElement): number {
  const under = kids(el).filter(shown);
  return under.length === 0 || el.part !== undefined || el.fill !== undefined ? box(el)[Y]! : box(el)[Y]! + Math.min(...under.map(shownTop));
}
const acrossOf = (a: LayoutElement, b: LayoutElement): boolean => box(a)[X]! < right(b) - NEAR && box(b)[X]! < right(a) - NEAR;
/** What stands over the file's frame and under it, across it, at the file's top: the lowest foot over it, the highest shown top under it. */
interface Room { over: number | null; under: number | null; box: number | null; note: LayoutElement | undefined }
function roomOf(elements: LayoutElement[], frame: LayoutElement, holder: LayoutElement, was: number[]): Room {
  const note = elements.find(isNote);
  const rest = elements.filter((el) => el !== frame && el !== holder && el !== note && shown(el) && el.pin === undefined && el.box !== undefined && acrossOf(el, { box: was } as LayoutElement));
  const over = rest.filter((el) => bottom(el) <= was[Y]! + NEAR).map(bottom);
  const under = rest.filter((el) => box(el)[Y]! >= was[Y]! + was[H]! - NEAR);
  return { over: over.length > 0 ? Math.max(...over) : null, under: under.length > 0 ? Math.min(...under.map(shownTop)) : null, box: under.length > 0 ? Math.min(...under.map((el) => box(el)[Y]!)) : null, note };
}
/** The overflow's note at a file's top (the app lays it under the frame; in a window it stands among the lines). */
const KEY_NOTE = 'run.chest.overflow';
const isNote = (el: LayoutElement): boolean => shown(el) && (el.text_key === KEY_NOTE || kids(el).some((k) => k.text_key === KEY_NOTE));
/** A file holds a chest where an element at its top is a picture and no part. */
const holdsChest = (file: LayoutFile): boolean => file.elements.some((el) => el.pin === undefined && el.part === undefined && el.picture !== undefined);

/** Every carried file of the chest, by its moment, family and Text size: what the app's laying takes its note from. */
const ALL = carried(SCREEN);
const borrowed = (shape: string) => (moment: string, scale: number): LayoutFile | null => ALL.find((c) => c.moment === moment && c.file.shape === shape && c.file.text_scale === scale)?.file ?? null;

interface Bound { elements: LayoutElement[]; rows: LayoutElement[]; names: (LayoutElement | undefined)[]; file: LayoutFile }
/** A file bound with a rank of one item on every row; `gold`: the last place has no rank to give, and the file is the app's laying of it. */
function boundWith(carriedFile: LayoutFile, sim: Sim, item: DataId, rank: number, gold = false): Bound {
  const state = structuredClone(sim.state);
  const overlay = chestOf(state)!;
  const pattern = overlay.places.find((p) => p.kind === 'rank')!;
  const ranks = Array.from({ length: rewardRows(carriedFile.elements).length }, (): ChestPlace => ({ ...pattern, item, rank }));
  overlay.places = gold ? [...ranks.slice(FIRST), { kind: 'gold', item: null, rank: FIRST - FIRST, gold: settingNumber('chest_overflow_gold') }] : ranks;
  overlay.count = overlay.places.length;
  const file = gold ? chestFile(carriedFile, state, borrowed(carriedFile.shape))! : carriedFile;
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  const names = rows.map(nameIn);
  bind(elements, { screen: SCREEN, state, ui: freshRunUi(), file });
  return { elements, rows, names, file };
}
/** The ways a file is bound here: every place a rank; one place with no rank to give, where the file holds more lines than one. */
const waysOf = (file: LayoutFile): boolean[] => (rewardRows(file.elements).length > FIRST ? [false, true] : [false]);

describe('the list of a chest: its names, its frame, its place', () => {
  const sim = firstChest();
  const all = pays();
  beforeAll(async () => { await widths(); });

  it('the data and the carried files give what this file reads: lists on both phones, a frame about each, as high as its lines and no higher', () => {
    expect(all.length).toBeGreaterThan(0);
    expect(new Set(LISTS.map((c) => c.family)).size).toBeGreaterThan(FIRST);
    expect(LISTS.some((c) => !holdsChest(c.file))).toBe(true);
    expect(LISTS.some((c) => rewardRows(c.file.elements).some((row) => (nameIn(row)?.lines ?? FIRST) > FIRST))).toBe(true);
    for (const c of LISTS) {
      const rows = rewardRows(c.file.elements);
      const f = framed(c.file.elements, rows);
      expect(f, c.name).not.toBeNull();
      for (const row of rows) {
        const name = nameIn(row)!;
        const need = needOf(name, c.file);
        expect(need, `${c.name}, ${row.name}`).not.toBeNull();
        expect(name.lines ?? FIRST, `${c.name}, ${row.name}`).toBe(need!.lines);
        expect(Math.abs(box(name)[H]! - need!.height), `${c.name}, ${row.name}`).toBeLessThanOrEqual(NEAR);
      }
    }
  }, G2_READS_FILES_MS);

  it('a name takes the lines its words ask, on every line of every list: none squeezed into one, none with a bare line under it', () => {
    const told: string[] = [];
    let seen = 0;
    let two = 0;
    for (const c of LISTS) {
      const sample = rewardRows(c.file.elements);
      // As close as the file stands tags under a name, and as far: its own rows say.
      const gaps = sample.map((row) => Math.min(...tagsIn(row).map((t) => box(t)[Y]!)) - bottom(nameIn(row)!)).filter(Number.isFinite);
      for (const pay of all) {
        const { rows, names } = boundWith(c.file, sim, pay.item, pay.rank);
        rows.forEach((row, i) => {
          const name = names[i];
          if (!shown(row) || name === undefined) return;
          const at = `${c.name}, ${pay.item}, ${row.name}`;
          const need = needOf(name, c.file);
          if (need === null) { told.push(`${at}: the name's lines are not known`); return; }
          seen += FIRST;
          if (need.lines > FIRST) two += FIRST;
          if ((name.lines ?? FIRST) !== need.lines) told.push(`${at}: the name asks ${need.lines} lines in ${box(name)[W]}, its room is of ${name.lines ?? FIRST}`);
          else if (Math.abs(box(name)[H]! - need.height) > NEAR) told.push(`${at}: the name's lines are ${need.height} high, its room ${box(name)[H]}`);
          const tags = tagsIn(row);
          if (tags.length === 0) return;
          const gap = Math.min(...tags.map((t) => box(t)[Y]!)) - bottom(name);
          if (gap < Math.min(...gaps) - NEAR || gap > Math.max(...gaps) + NEAR) told.push(`${at}: the tags begin ${gap} under the name; the file's lines keep ${Math.min(...gaps)} to ${Math.max(...gaps)}`);
          const plate = plateIn(row);
          if (plate !== undefined && right(name) > box(plate)[X]! + NEAR && box(name)[Y]! < bottom(plate) - NEAR && box(plate)[Y]! < bottom(name) - NEAR) told.push(`${at}: the name lies on the plate of its rank change`);
          if (bottom(name) > box(row)[H]! + NEAR || Math.max(...tags.map(bottom)) > box(row)[H]! + NEAR) told.push(`${at}: the line is ${box(row)[H]} high and its words end lower`);
        });
      }
    }
    console.info(`[chest-list] names: ${seen} names on ${LISTS.length} lists, ${two} that ask two lines; ${told.length} faults`);
    expect(seen).toBeGreaterThan(0);
    expect(two).toBeGreaterThan(0);
    expect(told.slice(0, SHOWN), `${told.length} faults`).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the frame is as high as its lines ask: under the last line what it keeps over the first, and a window ends on the foot of the last thing it shows', () => {
    const told: string[] = [];
    let whole = 0;
    let scrolls = 0;
    for (const c of LISTS) for (const pay of all) for (const gold of waysOf(c.file)) {
      const { elements, rows } = boundWith(c.file, sim, pay.item, pay.rank, gold);
      const lines = rows.filter(shown);
      const f = framed(elements, lines);
      const at = `${c.name}${gold ? ', a place that pays gold' : ''}, ${pay.item}`;
      if (f === null) { told.push(`${at}: no frame`); continue; }
      const { holder, frame } = f;
      if (holder === frame) {
        whole += FIRST;
        const [over, under] = [Math.min(...lines.map((r) => box(r)[Y]!)), box(frame)[H]! - Math.max(...lines.map(bottom))];
        if (Math.abs(over - under) > NEAR) told.push(`${at}: the frame keeps ${over} over its first line and ${under} under its last`);
        continue;
      }
      const [over, under] = [box(holder)[Y]! - box(frame)[Y]!, bottom(frame) - bottom(holder)];
      if (Math.abs(over - under) > NEAR) told.push(`${at}: the frame keeps ${over} over its window and ${under} under it`);
      const last = Math.max(...kids(holder).filter(shown).map(bottom));
      if (last > box(holder)[H]! + NEAR) { scrolls += FIRST; continue; }
      whole += FIRST;
      if (last < box(holder)[H]! - NEAR) told.push(`${at}: a bare band of ${(box(holder)[H]! - last).toFixed(2)} under the last thing the window shows, all of it whole`);
    }
    console.info(`[chest-list] frames: ${whole} with every line whole, ${scrolls} that scroll; ${told.length} faults`);
    expect(whole).toBeGreaterThan(0);
    expect(scrolls).toBeGreaterThan(0);
    expect(told.slice(0, SHOWN), `${told.length} faults`).toEqual([]);
  }, G2_READS_FILES_MS);

  it('on a file that holds no chest the frame stands centred in its room, and is a window from the room\'s top where its lines ask more', () => {
    const told: string[] = [];
    let between = 0;
    let low = 0;
    let full = 0;
    let kept = 0;
    let noted = 0;
    for (const c of LISTS.filter((l) => !holdsChest(l.file))) for (const pay of all) for (const gold of waysOf(c.file)) {
      const { elements, rows, file } = boundWith(c.file, sim, pay.item, pay.rank, gold);
      // The frame as the binder was given it: the carried file's, or the app's laying of it.
      const was = box(framed(file.elements, rewardRows(file.elements))!.frame);
      const lines = rows.filter(shown);
      const f = framed(elements, lines);
      const at = `${c.name}${gold ? ', a place that pays gold' : ''}, ${pay.item}`;
      if (f === null) { told.push(`${at}: no frame`); continue; }
      const { holder, frame } = f;
      const room = roomOf(elements, frame, holder, box(framed(c.file.elements, rewardRows(c.file.elements))!.frame));
      // The frame and the note under it are one thing in the room.
      const foot = room.note === undefined ? bottom(frame) : Math.max(bottom(frame), bottom(room.note));
      if (room.note !== undefined) {
        noted += FIRST;
        if (box(room.note)[Y]! < bottom(frame) - NEAR) told.push(`${at}: the note lies on the frame`);
      }
      const scrolls = holder !== frame && Math.max(...kids(holder).filter(shown).map(bottom)) > box(holder)[H]! + NEAR;
      if (room.over === null || room.under === null || room.box === null) {
        // Nothing over it: where it is no higher than it was given, its middle is where it was given.
        if (scrolls || room.note !== undefined || box(frame)[H]! > was[H]! + NEAR) continue;
        kept += FIRST;
        const [mid, stood] = [box(frame)[Y]! + box(frame)[H]! / (FIRST + FIRST), was[Y]! + was[H]! / (FIRST + FIRST)];
        if (Math.abs(mid - stood) > HALF + NEAR) told.push(`${at}: the frame's middle is at ${mid}, the file's at ${stood}`);
        continue;
      }
      const [over, under, inset] = [box(frame)[Y]! - room.over, room.under - foot, holder === frame ? Math.min(...lines.map((r) => box(r)[Y]!)) : box(holder)[Y]! - box(frame)[Y]!];
      if (over < inset - NEAR || room.box - foot < inset - NEAR) { told.push(`${at}: the frame keeps ${inset} of its lines, ${over} of what stands over it and ${room.box - foot} of the box under it`); continue; }
      if (scrolls) {
        full += FIRST;
        // The room is taken from its top: the window begins as near to what stands over it as it keeps its lines.
        if (Math.abs(over - inset) > NEAR) told.push(`${at}: a window that scrolls begins ${over} under what stands over it; it keeps ${inset} of its lines`);
        continue;
      }
      if (Math.abs(over - under) <= HALF + NEAR) { between += FIRST; continue; }
      // Not centred: only where the box under it lets it end no lower.
      if (over < under && Math.abs(room.box - foot - inset) <= NEAR) { low += FIRST; continue; }
      told.push(`${at}: ${over} over the frame and ${under} under it, ${room.box - foot} over the box under it`);
    }
    console.info(`[chest-list] rooms: ${between} frames centred between two things, ${low} as low as the box under them lets, ${full} that scroll, ${kept} with nothing over them, ${noted} with the note; ${told.length} faults`);
    expect(between).toBeGreaterThan(0);
    expect(kept).toBeGreaterThan(0);
    expect(noted).toBeGreaterThan(0);
    expect(told.slice(0, SHOWN), `${told.length} faults`).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the words of a line stand at the line\'s middle and the line is no higher than they ask, as every composed line of the files has them', () => {
    // The lead's row of Dec 6, 2026, 6:12 PM MT: "the second line of the list some 4 units higher than the others".
    // What a line says: its name, the plate of its rank change, its tags; and beside them its picture.
    const wordsIn = (row: LayoutElement, name: LayoutElement | undefined): LayoutElement[] => [name, plateIn(row), ...tagsIn(row)].filter((el): el is LayoutElement => el !== undefined && shown(el));
    const tileIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => k !== plateIn(row) && (k.picture !== undefined || kids(k).some((d) => d.picture !== undefined)));
    /** Off the middle: by a half of a unit or more (the boxes stand on halves; a thing is as near the middle as a half lets it). */
    const off = (over: number, under: number): boolean => Math.abs(over - under) * HALF >= HALF;
    /**
     * What is wrong with a line whose file's lowest line is `least` high: nothing where it stands as the files' own lines do.
     * `grown`: a line of a window, which the window's rest may make higher than its words ask (LR494 (2)(h)).
     */
    const wrong = (row: LayoutElement, name: LayoutElement | undefined, least: number, grown = false): string[] => {
      const out: string[] = [];
      const said = wordsIn(row, name);
      const high = box(row)[H]!;
      const [over, foot] = [Math.min(...said.map((el) => box(el)[Y]!)), Math.max(...said.map(bottom))];
      const under = high - foot;
      if (off(over, under)) out.push(`its words stand ${over} under its top and ${under} over its foot`);
      if (!grown && high > Math.max(least, foot - over) + NEAR) out.push(`it is ${high} high; its words ask ${foot - over} and the file's lowest line is ${least}`);
      const tile = tileIn(row);
      if (tile !== undefined && off(box(tile)[Y]!, high - bottom(tile))) out.push(`its picture stands ${box(tile)[Y]} under its top and ${high - bottom(tile)} over its foot`);
      return out;
    };
    // The files' own lines: every one stands so (the rule is theirs, read here, not typed).
    let composed = 0;
    for (const c of LISTS) {
      const rows = rewardRows(c.file.elements);
      const least = Math.min(...rows.map((row) => box(row)[H]!));
      for (const row of rows) { composed += FIRST; expect([c.name, row.name, wrong(row, nameIn(row), least)]).toEqual([c.name, row.name, []]); }
    }
    const told: string[] = [];
    let seen = 0;
    let moved = 0;
    let windows = 0;
    for (const c of LISTS) {
      const sample = rewardRows(c.file.elements);
      const least = Math.min(...sample.map((row) => box(row)[H]!));
      for (const way of waysOf(c.file)) {
        for (const pay of all) {
          const { elements, rows, names } = boundWith(c.file, sim, pay.item, pay.rank, way);
          const holder = framed(elements, rows)?.holder;
          const grown = holder !== undefined && isPane(holder);
          if (grown) windows += FIRST;
          rows.forEach((row, i) => {
            if (!shown(row) || names[i] === undefined) return;
            seen += FIRST;
            // A line that is not as its sample was: other lines of tags, or another count of the name's lines.
            if (Math.abs(box(row)[H]! - box(sample[i]!)[H]!) > NEAR || tagsIn(row).length !== tagsIn(sample[i]!).length) moved += FIRST;
            for (const fault of wrong(row, names[i], least, grown)) told.push(`${c.name}${way ? ', a place that pays gold' : ''}, ${pay.item}, ${row.name}: ${fault}`);
          });
        }
      }
    }
    const by = new Map<string, number>();
    for (const line of told) { const file = line.slice(0, line.indexOf(',')); by.set(file, (by.get(file) ?? 0) + FIRST); }
    console.info(`[chest-list] lines: ${composed} composed lines stand so; ${seen} bound lines, ${moved} not as their sample was, ${windows} lists in a window; ${told.length} faults${[...by].map(([file, n]) => `; ${file} ${n}`).join('')}`);
    expect(moved).toBeGreaterThan(0);
    expect(told.slice(0, SHOWN), `${told.length} faults`).toEqual([]);
  }, G2_READS_FILES_MS);
});
