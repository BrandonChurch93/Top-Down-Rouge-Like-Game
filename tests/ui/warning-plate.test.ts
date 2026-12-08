// SINCE DEC 6, 2026 (the lead's order of 8:19 PM MT: "the plan as written [...] the four fifths of T50 goes"):
// which names stand on one line and which on two is the plan's rule of the room, held with its figures by
// tests/ui/warning-room.test.ts; the two clauses here that named four fifths are stated by what is drawn: a name on
// two lines and a name on one, each at its size on its plate. They are my own clauses of T50, moved by me.
// THE TWO-LINE WARNING PLATE (the lead's order of Dec 5, 2026, 7:55 PM MT, T50; with the kit builder, who makes
// the taller plate and names its rooms in the kit's register):
// "a name whose one-line share would fall under four fifths goes on two lines on the taller plate at its full
// size (your line-break rule chooses the break; never inside a hyphened word where a space is to be had; the two
// lines near equal); every other name stays on the one-line plate as cured tonight; the kind word at one size on
// both plates", and the red test "over the 128 names in four windows (no name under four fifths, no ink within
// half a stud of a stud, the kind word one size)".
// "No name under four fifths" is the second test of tests/ui/warning-names.test.ts (the lead's bound of 7:00 PM
// MT). The clauses here are judged on the composer's own items, as the app composes each carried file of the
// warning with every fight's name of every land (tests/ui/warning-walk.ts). The studs and the rooms are the
// kit's own, read by name from its register (src/ui/kit-register.ts `plateRooms`); the names, the kind words and
// the files are read by name. No word and no number of the game is typed.
// A line is judged by its whole line box, which is more than its ink: where a box stands clear, its ink does.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { strings, views } from '../../src/data/index';
import { byKey } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/boss_warning';
import { freshRunUi } from '../../src/ui/flow';
import { COMMITTED, plateRooms, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import table from '../../src/ui/name-plates.json';
import { sizeAt } from '../../src/ui/text-size';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { runState, warn } from './binders/boss_helpers';
import { layoutsOf, type Held } from './fit/walk';
import { WHOLE_PX, apart, blockOf, composed, everyName, holds, lineBoxes, linesOf, meets, ready, within, type Named, type Word } from './warning-walk';

/** The time the walk may take, in ms: every name is composed in every carried file of the warning. A test's patience, not a number of the game. */
const PLATE_MS = 240_000;
/** The game's little words (the data's `views.lineBreakRules.little`): does a line end on one? */
const LITTLE: ReadonlySet<string> = new Set(views.lineBreakRules.little);
const endsOnLittle = (line: string): boolean => LITTLE.has(line.slice(line.lastIndexOf(' ') + 1).toLowerCase());
const SCREEN = 'boss_warning';
/** The text key of the banner's name (the binder's own, src/ui/binders/boss_warning.ts). */
const NAME_KEY = 'run.boss.name_banner';
/** The keys of the kind words begin so (game-plan/GAME-PLAN-text.md, the rows of Screen 17). */
const KIND_KEYS = 'run.boss.kind_';
/** The windows where a name may stand one step down, at the kind word's size, by plate (src/ui/name-plates.json `step`; game-plan/SCREENS-run.md, Screen 17: "On the iPad alone"). */
const STEP = (table as unknown as { step?: Record<string, readonly string[] | undefined> }).step ?? {};
/** The lead's bound (7:55 PM MT): "no ink within half a stud of a stud". */
const STUD_SHARE = 1 / 2;
/** What a share or a size may differ by and be the same: a sum's rounding. */
const SAME = 1e-6;
/** The lines of a name on the taller plate. */
const TWO = 2;

/** One name in one carried file, as composed. */
interface Row {
  held: Held; one: Named;
  /** The name and the kind word as drawn, and the lines of the name. */
  name: Word; kind: Word; lines: string[];
  nameEl: LayoutElement; kindEl: LayoutElement;
  /** The plate drawn under the name, and the file's own banner (its part, and its box in px as the file lays it). */
  plate: { rect: Rect; piece: Piece }; own: { part: string; rect: Rect };
  /** The name's full size in px, as the file gives it. */
  full: number;
}

describe('the two-line warning plate, for every fight of every land', () => {
  let rows: Row[] = [];
  let names = 0;

  beforeAll(async () => {
    await ready();
    const every = everyName();
    names = every.names.length;
    const state = runState();
    for (const held of layoutsOf(SCREEN)) {
      for (const one of every.names) {
        state.meta.start.level = one.level;
        warn(state, one.fight);
        const file = structuredClone(held.file) as LayoutFile;
        bind(file.elements, { screen: SCREEN, state, ui: freshRunUi(), file });
        const nameEl = byKey(file.elements, NAME_KEY)[0]!;
        const kindEl = byKey(file.elements, one.kind)[0]!;
        const items = composed(file);
        const at = items.findIndex((item) => item.kind === 'text' && item.text === one.name);
        const name = items[at] as Word;
        const kind = items.find((item): item is Word => item.kind === 'text' && item.text === words(one.kind))!;
        let plate: Row['plate'] | null = null;
        for (let i = at - 1; i >= 0 && plate === null; i -= 1) {
          const item = items[i]!;
          if (item.kind !== 'text' && item.piece !== undefined && holds(item.rect, name.rect)) plate = { rect: item.rect, piece: item.piece };
        }
        if (plate === null) throw new Error(`${held.name}: no plate under ${one.name}`);
        // The file's own banner: the piece of its own that holds the middle of the name's box, laid at the scale of the name.
        const middle = (el: LayoutElement): boolean => el.box !== undefined && nameEl.box !== undefined
          && holds({ x: el.box[0]!, y: el.box[1]!, width: el.box[2]!, height: el.box[3]! }, { x: nameEl.box[0]!, y: nameEl.box[1]!, width: nameEl.box[2]!, height: nameEl.box[3]! });
        const banner = held.file.elements.filter((el) => el.part !== undefined && el.hidden !== true && middle(el)).pop();
        if (banner === undefined || name.unit === undefined) throw new Error(`${held.name}: no banner of the file's own under the name`);
        const own = { part: banner.part!, rect: { x: 0, y: 0, width: banner.box![2]! * name.unit, height: banner.box![3]! * name.unit } };
        rows.push({ held, one, name, kind, lines: linesOf(name, nameEl, file), nameEl, kindEl, plate, own, full: sizeAt(byKey(held.file.elements, NAME_KEY)[0]!, held.file) * name.unit });
      }
    }
  }, PLATE_MS);

  const said = (row: Row): string => `${row.held.name}: ${row.one.name}`;
  /** By window, how many names are at fault and the first of them: a list a person can read. */
  const told = (faults: string[]): string[] => faults.slice().sort();

  it('a name on two lines stands at its full size on the taller plate, inside it and clear of the kind word, and no name stands on more lines than two', () => {
    const long = rows.filter((row) => row.lines.length !== 1);
    expect(rows.length).toBe(names * layoutsOf(SCREEN).length);
    expect(long.length).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const row of long) {
      const block = blockOf(row.name, row.nameEl, row.lines);
      const kindBlock = blockOf(row.kind, row.kindEl, linesOf(row.kind, row.kindEl, row.held.file));
      const why: string[] = [];
      if (row.lines.length !== TWO) why.push(`stands on ${row.lines.length} lines`);
      else if (block.fit < 1 - SAME || Math.abs(row.name.sizePx - row.full) > SAME) why.push(`stands on two lines at ${(row.name.sizePx * block.fit).toFixed(1)} px, its size is ${row.full.toFixed(1)}`);
      if (row.plate.piece.part === row.own.part || COMMITTED.parts[row.plate.piece.part] === undefined) why.push(`stands on ${row.plate.piece.part}, the one-line plate`);
      else if (row.plate.rect.height <= row.own.rect.height + WHOLE_PX) why.push(`stands on a plate ${Math.round(row.plate.rect.height)} px tall, no taller than the one-line plate (${Math.round(row.own.rect.height)} px)`);
      if (!within(block.rect, row.plate.rect)) why.push('reaches out of its plate');
      if (meets(block.rect, kindBlock.rect)) why.push('meets the kind word');
      if (why.length > 0) faults.push(`${said(row)} ${why.join('; ')}`);
    }
    console.log(`the two-line plate: ${long.length} of ${rows.length} judged stand on two lines; ${faults.length} of them at fault`);
    expect(told(faults)).toEqual([]);
  }, PLATE_MS);

  it('the two lines break at a space, never inside a hyphened word, and no other space the rule of little words leaves makes the widest line narrower', () => {
    const two = rows.filter((row) => row.lines.length === TWO);
    expect(two.length, 'names that stand on two lines').toBeGreaterThan(0);
    const faults: string[] = [];
    for (const row of two) {
      const wide = (lines: readonly string[]): number => Math.max(...lineBoxes({ ...row.name, rect: { ...row.name.rect, width: 0 } }, row.nameEl, lines).map((box) => box.width));
      if (row.lines.join(' ') !== row.one.name) { faults.push(`${said(row)} is broken ${row.lines.join(' / ')}: not at a space`); continue; }
      const parts = row.one.name.split(' ');
      const ways = parts.slice(1).map((_, i) => [parts.slice(0, i + 1).join(' '), parts.slice(i + 1).join(' ')]);
      // The lead's ruling of Dec 5, 2026, 8:58 PM MT: first no line ends on a little word where another space is
      // to be had (the next test), then the widest line the least: so the ways judged are those the first leaves.
      const kept = ways.filter((way) => !endsOnLittle(way[0]!));
      const best = (kept.length > 0 ? kept : ways).reduce((a, b) => (wide(b) < wide(a) ? b : a));
      if (wide(row.lines) > wide(best) + WHOLE_PX) faults.push(`${said(row)} is broken ${row.lines.join(' / ')} (${Math.round(wide(row.lines))} px wide); ${best.join(' / ')} is ${Math.round(wide(best))} px`);
    }
    expect(told(faults)).toEqual([]);
  }, PLATE_MS);

  it('no line of a two-line name ends on a little word where another space is to be had', () => {
    const two = rows.filter((row) => row.lines.length === TWO);
    expect(two.length, 'names that stand on two lines').toBeGreaterThan(0);
    const faults: string[] = [];
    let could = 0;
    for (const row of two) {
      const parts = row.one.name.split(' ');
      const others = parts.slice(1).map((_, i) => parts.slice(0, i + 1).join(' ')).filter((first) => !endsOnLittle(first));
      if (others.length > 0 && others.length < parts.length - 1) could += 1;
      if (endsOnLittle(row.lines[0]!) && others.length > 0) faults.push(`${said(row)} is broken ${row.lines.join(' / ')}; ${others[0]} / ... ends no line on a little word`);
    }
    console.log(`the two-line plate: ${could} of ${two.length} two-line cases hold a space after a little word; ${faults.length} of them broken there`);
    expect(could, 'two-line names with a space after a little word').toBeGreaterThan(0);
    expect(told(faults)).toEqual([]);
  }, PLATE_MS);

  it('every other name stays on the file\'s own plate, on one line, never set under its size: where the table names a step for the window, at its size or at the kind word\'s', () => {
    const short = rows.filter((row) => row.lines.length === 1);
    expect(short.length).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const row of short) {
      const block = blockOf(row.name, row.nameEl, row.lines);
      const why: string[] = [];
      const stepped = (STEP[row.own.part] ?? []).includes(row.held.file.shape) && Math.abs(row.name.sizePx - row.kind.sizePx) <= SAME;
      if (block.fit < 1 - SAME || (Math.abs(row.name.sizePx - row.full) > SAME && !stepped)) why.push(`is set at ${(row.name.sizePx * block.fit).toFixed(1)} px, its size is ${row.full.toFixed(1)}`);
      if (row.plate.piece.part !== row.own.part) why.push(`stands on ${row.plate.piece.part}, not the file's own ${row.own.part}`);
      if (Math.abs(row.plate.rect.height - row.own.rect.height) > WHOLE_PX) why.push(`stands on a plate ${Math.round(row.plate.rect.height)} px tall, the file's own is ${Math.round(row.own.rect.height)}`);
      if (why.length > 0) faults.push(`${said(row)} ${why.join('; ')}`);
    }
    expect(told(faults)).toEqual([]);
  }, PLATE_MS);

  it('no line of a name stands within half a stud of a stud of its plate', () => {
    const faults: string[] = [];
    const unnamed = new Set<string>();
    let nearest = Infinity;
    for (const row of rows) {
      const rooms = plateRooms(COMMITTED, row.plate.piece, row.plate.rect);
      if (rooms === null || rooms.studs.length === 0) { unnamed.add(row.plate.piece.part); continue; }
      for (const box of lineBoxes(row.name, row.nameEl, row.lines)) {
        for (const stud of rooms.studs) {
          const clear = apart(box, stud);
          nearest = Math.min(nearest, clear / stud.width);
          if (clear < stud.width * STUD_SHARE - SAME) faults.push(`${said(row)} stands ${clear.toFixed(1)} px from a stud ${stud.width.toFixed(1)} px wide`);
        }
      }
    }
    console.log(`the studs: the nearest a line of a name stands to one, in studs' widths: ${Number.isFinite(nearest) ? nearest.toFixed(2) : 'not judged'}`);
    expect([...unnamed].sort().map((part) => `the register's row of ${part} names no studs: no name on it can be judged`)).toEqual([]);
    expect(told(faults)).toEqual([]);
  }, PLATE_MS);

  it('the kind word is one size in a window: every kind word of the data, on both plates, in both files', () => {
    const keys = Object.keys(strings as Record<string, string>).filter((key) => key.startsWith(KIND_KEYS)).sort();
    expect([...new Set(rows.map((row) => row.one.kind))].sort(), 'every kind word of the data is on a fight').toEqual(keys);
    const faults: string[] = [];
    for (const family of [...new Set(rows.map((row) => row.held.file.shape))].sort()) {
      const sizes = new Map<string, { least: number; most: number }>();
      for (const row of rows.filter((one) => one.held.file.shape === family)) {
        const size = row.kind.sizePx * blockOf(row.kind, row.kindEl, linesOf(row.kind, row.kindEl, row.held.file)).fit;
        const was = sizes.get(row.kind.text);
        sizes.set(row.kind.text, { least: Math.min(was?.least ?? size, size), most: Math.max(was?.most ?? size, size) });
      }
      const least = Math.min(...[...sizes.values()].map((one) => one.least));
      const most = Math.max(...[...sizes.values()].map((one) => one.most));
      if (most - least > SAME) faults.push(`${family}: the kind words are set at ${[...sizes].map(([word, one]) => `${word} ${one.least.toFixed(1)}${one.most - one.least > SAME ? ` to ${one.most.toFixed(1)}` : ''} px`).join(', ')}`);
    }
    expect(told(faults)).toEqual([]);
  }, PLATE_MS);
});
