// A TILE NAMED AT THE LORD SHOWS ITS NAME ON THE SIDEWAYS PHONE (the rest of row O471 of the keeper's list;
// game-plan/SCREENS-menus.md l.545: "on the sideways phone no name is drawn under a tile: a tap on a tile, or
// the focus on it, shows its name in the `tooltip` part; LR500").
//
// WHAT STOOD: the Resume panel of a run saved inside a boss fight is the moment `boss_note` (the restart note
// under the build). The lists composed the name plate in the moment `tile_name` alone, so on the sideways phone
// a tile pressed at the lord took the press, was named in the view, and showed nothing: the one shape that
// writes no name under a tile gave the player no name at all there (src/ui/binders/resume_panel.ts, STATED at
// `TILE_NAME` since Dec 3, 2026).
//
// WHAT IS HELD HERE, one clause a thing, on the carried files of the restart note, bound by the panel's own
// binder with the other moments of the family to hand (BindContext.sibling), for a run saved at its lord:
//   1. the files this test stands on;
//   2. a tile named shows a plate with the name of the item on that tile (THE RED CLAUSE);
//   3. for every item on every cell: the name on one line and fitting, the plate inside the design box, above
//      its tile or under it, the pointer between them at the tile's middle, the head's word not covered;
//   4. the plate is the family's own: the pieces, the height, the pointer and the room about the name of the
//      plate its moment `tile_name` holds at the same Text size;
//   5. the plate lies over everything laid before it; of the restart note it covers no line of the words, nor
//      the lead mark, nor a stud (where it reaches the note's plate at all, it lies on the plate's own edge
//      above them; how far is printed);
//   6. with no tile named the note's file is laid as it was, and a name on no tile shows no plate;
//   7. where no other moment is to hand (a file bound by hand, a family that writes its names under the tiles,
//      the page before the file has come) nothing is laid and nothing thrown;
//   8. the other moment's file is not changed by the laying;
//   9. the reducer: at the lord a press on a tile names it and the moment stays the note's; the same press
//      again puts the name away.
// No number of the game and no word of it is typed: the plate, its places and what it says are the files', the
// data's and the binder's own.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { fusions, relics, settingNumber, weapons } from '../../../src/data/index';
import { each, kids } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import type { SavedRun } from '../../../src/ui/binders/fixtures/account';
import { evolvedOf } from '../../../src/ui/binders/codex_armoury';
import { KINDS, TILE_NAME, bind, cellsOf, press, resumeMoment, shownView } from '../../../src/ui/binders/resume_panel';
import type { Kind, ResumeView } from '../../../src/ui/binders/resume_panel';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, widths, wordWidth } from '../../../src/ui/own-words';
import { designBox } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { nameOf } from '../../../src/ui/words';
import { judge } from '../fit/measure';
import { READS_FILES_MS } from '../fit/patience';
import { everyFile, liveControls, said } from './screens3_helpers';
import type { Carried } from './screens3_helpers';

// The table of widths is its own chunk of the game: it is here before anything is measured.
await widths();

const SCREEN = 'resume_panel';
const NOTE = 'boss_note';
const HEAD_WORD = 'panel head word';
const NOTE_PLATE = 'boss note';
const files = everyFile(SCREEN);
const notes = files.filter((c) => c.moment === NOTE);
const tips = files.filter((c) => c.moment === TILE_NAME);
const same = (a: Carried, b: Carried): boolean => a.family === b.family && a.size === b.size;
/** The note's files of a family that names a tile by a plate, each with that family's plate file of its Text size. */
const lords = notes.flatMap((note) => tips.filter((tip) => same(note, tip)).map((tip) => ({ note, tip })));
/** The note's files of a family that holds no plate: the names stand under the tiles. */
const plain = notes.filter((note) => !tips.some((tip) => same(note, tip)));
const siblingOf = (of: Carried) => (moment: string): LayoutFile | null => files.find((c) => c.moment === moment && same(c, of))?.file ?? null;

type Abs = { x: number; y: number; w: number; h: number };
/** Every element with its box in the file's own units. */
function placed(elements: LayoutElement[]): Map<LayoutElement, Abs> {
  const out = new Map<LayoutElement, Abs>();
  const walk = (list: LayoutElement[], x: number, y: number): void => {
    for (const el of list) {
      if (el.box === undefined) continue;
      const [bx, by, w, h] = el.box as [number, number, number, number];
      out.set(el, { x: x + bx, y: y + by, w, h });
      walk(kids(el), x + bx, y + by);
    }
  };
  walk(elements, 0, 0);
  return out;
}
const meet = (a: Abs, b: Abs): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
interface Tip { tip: LayoutElement; plate: LayoutElement; pointer: LayoutElement }
/** The name plate of a list of elements that shows; null where none is laid or the one laid is hidden. */
function tipOf(elements: LayoutElement[]): Tip | null {
  const tip = [...each(elements)].find((el) => el.name.startsWith('tile name, ') && kids(el).length > 0);
  const plate = tip === undefined ? undefined : kids(tip).find((k) => k.name_id !== undefined);
  const pointer = tip === undefined ? undefined : kids(tip).find((k) => k !== plate);
  return tip === undefined || tip.hidden === true || plate === undefined || pointer === undefined ? null : { tip, plate, pointer };
}

/** Every item a run may carry on a tile: the weapons, their evolved forms and the fusions; the relics. */
const carried: Record<Kind, string[]> = {
  weapons: [...new Set([...Object.keys(weapons), ...Object.keys(weapons).map(evolvedOf).filter((id) => id !== ''), ...Object.keys(fusions)])],
  relics: [...relics.order],
};
/** A run saved at its lord that fills every cell of a file, each item at a rank that differs from its neighbour's. */
function lordRun(file: LayoutFile): SavedRun {
  const cap = settingNumber('rank_cap');
  const rank = (i: number): number => cap - (i % cap);
  const base = shownView().run as SavedRun;
  return {
    ...base,
    atBoss: true,
    weapons: Object.keys(weapons).slice(0, cellsOf(file.elements, 'weapons').size).map((id, i) => ({ id, rank: rank(i) })),
    relics: relics.order.slice(0, cellsOf(file.elements, 'relics').size).map((id, i) => ({ id, rank: rank(i + 1) })),
  };
}
/** `run` with `id` on the cell `n` of its kind (the item that stood there takes the place `id` had, if it had one). */
function withAt(run: SavedRun, kind: Kind, n: number, id: string): SavedRun {
  const row = run[kind].map((item) => ({ ...item }));
  const had = row.findIndex((item) => item.id === id);
  if (had >= 0) row[had]!.id = row[n - 1]!.id;
  row[n - 1]!.id = id;
  return { ...run, [kind]: row };
}
/** How high the restart note's plate of a file is, in the file's own units. */
const noteHigh = (file: LayoutFile): number => { const [, , , high] = [...each(file.elements)].find((el) => el.name === NOTE_PLATE)!.box as [number, number, number, number]; return high; };
const viewOf = (run: SavedRun, named?: string): ResumeView => ({ ...shownView(), run, ...(named === undefined ? {} : { named }) });
/** The note's file laid by the panel's own binder for a view, with the family's other moments to hand or with none. */
function laid(file: LayoutFile, view: ResumeView, sibling?: BindContext['sibling']): LayoutElement[] {
  const elements = structuredClone(file.elements);
  bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file, view, ...(sibling === undefined ? {} : { sibling }) });
  return elements;
}
/** Every case of a file: each cell of each kind with each item a run may carry on it. */
function* cases(file: LayoutFile): Generator<{ kind: Kind; n: number; id: string; run: SavedRun }> {
  const run = lordRun(file);
  for (const kind of KINDS) for (const n of cellsOf(file.elements, kind).keys()) for (const id of carried[kind]) yield { kind, n, id, run: withAt(run, kind, n, id) };
}

describe('the Resume panel of a run saved at its lord names a tile on the sideways phone (game-plan/SCREENS-menus.md l.545, LR500; the rest of row O471)', () => {
  it('1. stands on its files: the restart note is carried in every family and at every Text size, the name plate\'s moment in some family, and that family carries the note at each Text size of its plate; no file of the note holds a plate of its own', () => {
    expect(notes.length).toBeGreaterThan(0);
    expect(tips.length).toBeGreaterThan(0);
    expect(lords.length).toBe(tips.length);
    expect(plain.length).toBeGreaterThan(0);
    for (const { file, family, size } of notes) expect(tipOf(file.elements), `${family}${size}`).toBeNull();
    for (const { tip } of lords) expect(tipOf(tip.file.elements), `${tip.family}${tip.size}`).not.toBeNull();
  }, READS_FILES_MS);

  it('2. a tile named at the lord shows a plate, and the plate says the name of the item on that tile: the first cell and the last of each kind, at each Text size', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const { note } of lords) {
      const run = lordRun(note.file);
      for (const kind of KINDS) {
        const size = cellsOf(note.file.elements, kind).size;
        for (const n of new Set([[run].length, size])) {
          const id = run[kind][n - 1]!.id;
          const shown = tipOf(laid(note.file, viewOf(run, id), siblingOf(note)));
          seen += 1;
          if (shown === null) faults.push(`${note.family}${note.size}: ${kind} ${n}, ${id}: no plate`);
          else if (said(shown.plate) !== nameOf(id)) faults.push(`${note.family}${note.size}: ${kind} ${n}, ${id}: the plate says "${said(shown.plate)}"`);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(faults, `${faults.length} faults of ${seen} tiles named`).toEqual([]);
  }, READS_FILES_MS);

  it('3. for every item on every cell: its name on one line and fitting, the plate inside the design box, above its tile or under it, the pointer between them at the tile\'s middle and turned to it, the head\'s word not covered', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const { note, tip } of lords) {
      const box = designBox(note.family as Family);
      const was = tipOf(tip.file.elements)!;
      const lines = needOf(was.plate, tip.file)!.lines;
      for (const { kind, n, id, run } of cases(note.file)) {
        const at = `${note.family}${note.size}: ${id} on ${kind} ${n}`;
        const elements = laid(note.file, viewOf(run, id), siblingOf(note));
        const shown = tipOf(elements);
        seen += 1;
        if (shown === null) { faults.push(`${at}: no plate`); continue; }
        const where = placed(elements);
        const [p, a, tile] = [where.get(shown.plate)!, where.get(shown.pointer)!, where.get(cellsOf(elements, kind).get(n)!.tile!)!];
        if (said(shown.plate) !== nameOf(id)) faults.push(`${at}: says "${said(shown.plate)}"`);
        if (!judge(shown.plate, note.file, said(shown.plate)).fits) faults.push(`${at}: the name does not fit its plate`);
        if (needOf(shown.plate, note.file)!.lines !== lines) faults.push(`${at}: ${needOf(shown.plate, note.file)!.lines} lines`);
        if (!(p.x >= box.x && p.y >= box.y && p.x + p.w <= box.x + box.width && p.y + p.h <= box.y + box.height)) faults.push(`${at}: outside the design box`);
        const above = p.y + p.h <= tile.y;
        if (!above && !(p.y >= tile.y + tile.h)) faults.push(`${at}: the plate lies on its tile`);
        if (above ? !(a.y + a.h <= tile.y && a.y >= p.y) : !(a.y >= tile.y + tile.h && a.y + a.h <= p.y + p.h)) faults.push(`${at}: the pointer is not between the plate and the tile`);
        if (Math.abs(a.x + a.w / 2 - (tile.x + tile.w / 2)) > Number.EPSILON * box.width) faults.push(`${at}: the pointer's middle is not the tile's`);
        if ((shown.pointer.rotate === undefined) !== above) faults.push(`${at}: the pointer is turned away from its tile`);
        for (const [el, h] of where) if (el.name === HEAD_WORD && meet(h, p)) faults.push(`${at}: the head's word is covered`);
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, KINDS.length), `${faults.length} faults of ${seen} cases`).toEqual([]);
  }, READS_FILES_MS);

  it('4. the plate is the family\'s own: the pieces, the height, the pointer\'s size and the room about the name of the plate its own moment holds at the same Text size', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const { note, tip } of lords) {
      const was = tipOf(tip.file.elements)!;
      const [, , wasWide, wasHigh] = was.plate.box as [number, number, number, number];
      const [, , wasPw, wasPh] = was.pointer.box as [number, number, number, number];
      const room = wasWide - Math.ceil(wordWidth(was.plate, tip.file)!);
      for (const { kind, n, id, run } of cases(note.file)) {
        const at = `${note.family}${note.size}: ${id} on ${kind} ${n}`;
        const shown = tipOf(laid(note.file, viewOf(run, id), siblingOf(note)));
        seen += 1;
        if (shown === null) { faults.push(`${at}: no plate`); continue; }
        const [, , wide, high] = shown.plate.box as [number, number, number, number];
        const [, , pw, ph] = shown.pointer.box as [number, number, number, number];
        if (shown.plate.part !== was.plate.part || shown.pointer.part !== was.pointer.part) faults.push(`${at}: the pieces ${shown.plate.part}, ${shown.pointer.part}`);
        if (high !== wasHigh) faults.push(`${at}: ${high} high, the family's ${wasHigh}`);
        if (pw !== wasPw || ph !== wasPh) faults.push(`${at}: the pointer ${pw} by ${ph}, the family's ${wasPw} by ${wasPh}`);
        if (wide - Math.ceil(wordWidth(shown.plate, note.file)!) !== room) faults.push(`${at}: ${wide - Math.ceil(wordWidth(shown.plate, note.file)!)} about the name, the family's ${room}`);
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, KINDS.length), `${faults.length} faults of ${seen} cases`).toEqual([]);
  }, READS_FILES_MS);

  it('5. the plate lies over everything laid before it; of the restart note it covers no line of the words, nor the lead mark, nor a stud: where it reaches the note\'s plate at all it lies on the plate\'s own edge above them', () => {
    const faults: string[] = [];
    const reached: string[] = [];
    let seen = 0;
    for (const { note } of lords) {
      let [reach, deepest] = [0, 0];
      for (const { kind, n, id, run } of cases(note.file)) {
        const at = `${note.family}${note.size}: ${id} on ${kind} ${n}`;
        const elements = laid(note.file, viewOf(run, id), siblingOf(note));
        const shown = tipOf(elements);
        seen += 1;
        if (shown === null) { faults.push(`${at}: no plate`); continue; }
        if (elements[elements.length - 1] !== shown.tip) faults.push(`${at}: the plate is not the last laid`);
        const where = placed(elements);
        const p = where.get(shown.tip)!;
        const plate = [...where.keys()].find((el) => el.name === NOTE_PLATE);
        if (plate === undefined) { faults.push(`${at}: no restart note`); continue; }
        // What a player reads of the note: its studs and its lead mark by their own boxes, its words by the room
        // their lines take, which stand about the middle of their box (src/ui/compose.ts: no `valign`, the middle).
        for (const part of kids(plate)) {
          const box = where.get(part)!;
          const high = part.text_key === undefined ? box.h : needOf(part, note.file)!.height;
          const read = { ...box, y: box.y + (box.h - high) / 2, h: high };
          if (meet(read, p)) faults.push(`${at}: the plate covers "${part.name}" of the restart note`);
        }
        const whole = where.get(plate)!;
        if (meet(whole, p)) { reach += 1; deepest = Math.max(deepest, p.y + p.h - whole.y); }
      }
      reached.push(`${note.family}${note.size}: ${reach} cases reach the note's plate, at most ${deepest} of its ${noteHigh(note.file)} units down`);
    }
    console.log(['resume, the name plate at the lord: how far it reaches the restart note\'s plate, by Text size', ...reached].join('\n'));
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, KINDS.length), `${faults.length} faults of ${seen} cases`).toEqual([]);
  }, READS_FILES_MS);

  it('6. with no tile named the note\'s file is laid as it is with no other moment to hand; a name that is on no tile shows no plate', () => {
    for (const { note } of lords) {
      const run = lordRun(note.file);
      expect(laid(note.file, viewOf(run), siblingOf(note)), `${note.family}${note.size}`).toEqual(laid(note.file, viewOf(run)));
      const off = carried.weapons.find((id) => !run.weapons.some((item) => item.id === id))!;
      // ROW O4162 (the keeper's; sweep sheet 041): the premise of the next line, that the run leaves an item on no tile of it.
      expect(off, `${note.family}${note.size}: an item on no tile of the run`).toBeDefined();
      expect(tipOf(laid(note.file, viewOf(run, off), siblingOf(note))), `${note.family}${note.size}: ${off}`).toBeNull();
    }
  }, READS_FILES_MS);

  it('7. where no other moment is to hand nothing is laid and nothing thrown: a file bound by hand, a family that writes its names under its tiles, the page before the file has come', () => {
    for (const note of notes) {
      const run = lordRun(note.file);
      const id = run.weapons[0]!.id;
      const bare = laid(note.file, viewOf(run));
      expect(laid(note.file, viewOf(run, id)), `${note.family}${note.size}, by hand`).toEqual(bare);
      expect(laid(note.file, viewOf(run, id), () => null), `${note.family}${note.size}, not come`).toEqual(bare);
    }
    for (const note of plain) {
      const run = lordRun(note.file);
      expect(laid(note.file, viewOf(run, run.weapons[0]!.id), siblingOf(note)), `${note.family}${note.size}`).toEqual(laid(note.file, viewOf(run)));
    }
  }, READS_FILES_MS);

  it('8. the other moment\'s file is not changed by the laying', () => {
    for (const { note, tip } of lords) {
      const before = structuredClone(tip.file);
      const run = lordRun(note.file);
      for (const kind of KINDS) laid(note.file, viewOf(run, run[kind][run[kind].length - 1]!.id), siblingOf(note));
      expect(tip.file, `${tip.family}${tip.size}`).toEqual(before);
    }
  }, READS_FILES_MS);

  it('9. the reducer at the lord: the tiles of the note are live controls in the four windows, a press on one names an item and the moment stays the note\'s, the same press again puts the name away', () => {
    const view = viewOf({ ...(shownView().run as SavedRun), atBoss: true });
    let seen = 0;
    for (const { note } of lords) {
      const held = [...new Set(files.filter((c) => same(c, note)).map((c) => c.moment))];
      expect(resumeMoment(view, false, held)).toBe(NOTE);
      for (const control of liveControls(bind, SCREEN, NOTE)) {
        const step = press(view, control);
        if (step === null || step.view.named === undefined) continue;
        expect(step.kind, control).toBe('stay');
        expect(resumeMoment(step.view, false, held), control).toBe(NOTE);
        expect(press(step.view, control)!.view.named, control).toBeUndefined();
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, READS_FILES_MS);
});
