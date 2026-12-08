// A PLATE THAT HOLDS A NAME AND ITS KIND WORD lays them by the rooms its row of the kit's register names
// (src/ui/line-break.ts `platedWords`, called by src/ui/compose.ts; src/ui/kit-register.ts `plateRooms`; the
// lead's order of Dec 5, 2026, 7:55 PM MT, the two-line warning plate; since his order of Dec 6, 2026, 8:19 PM MT
// "the plan as written [...] the four fifths of T50 goes": a name the room holds on one line stands at its size on
// a plate as wide as it asks, another on two lines on the taller plate as wide as the room; the clauses here that
// named four fifths are my own of T50 and are moved by me to that rule). The laying is held here on a register
// of the test's own: the committed register's banner with rooms written on it and a taller row beside it, so
// the clauses stand whatever the kit's own rooms are (tests/ui/warning-plate.test.ts judges those, with every
// name). The names, the kind words and the files are read by name; the stand-in's rooms are shares of the
// picture's own size, no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { views } from '../../src/data/index';
import { byKey } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/boss_warning';
import { freshRunUi } from '../../src/ui/flow';
import { COMMITTED, plateRooms, readRegister, type KitRegister, type Piece, type PlateRooms } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { twoLines } from '../../src/ui/line-break';
import table from '../../src/ui/name-plates.json';
import { lineMeasure } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { runState, warn } from './binders/boss_helpers';
import { layoutsOf, type Held } from './fit/walk';
import { WHOLE_PX, blockOf, bottom, composed, everyName, holds, linesOf, meets, ready, right, roomAbout, within, type Named, type Word } from './warning-walk';

/** The time the walk may take, in ms: the carried files of two screens are read and composed with every name. A test's patience. */
const PLATED_MS = 240_000;
const NAME_KEY = 'run.boss.name_banner';
const BANNER = 'banner.danger';
const TALL = 'banner.danger.test_tall';
/** The tables of a plate that grows with its name (src/ui/name-plates.json): the width it is never shorter than, and the windows where a name may stand at the kind word's size. */
const GROWN = table as unknown as { least?: Record<string, Record<string, number> | undefined>; step?: Record<string, readonly string[] | undefined> };
const SAME = 1e-6;
/** The stand-in's rooms, as shares of the banner's picture: the sides the name keeps clear, the band of the name, the band of the kind word. A test's own shapes. */
const SIDE = 1 / 12;
const NAME_BAND: [number, number] = [0, 9 / 16];
const KIND_BAND: [number, number] = [9 / 16, 1];
/** How much taller the stand-in's taller row is than the banner: room for one line more of any window's name. */
const TALLER = 8 / 5;

/** The committed register with rooms on the banner and a taller row of the same picture beside it. */
function standIn(taller: boolean): KitRegister {
  const raw = structuredClone(COMMITTED) as unknown as { parts: Record<string, Record<string, unknown>> };
  const row = raw.parts[BANNER]!;
  const [w, h] = row.size as [number, number];
  const rooms = (tall: number, lines: number): Record<string, unknown> => {
    // The kind word's band keeps its place from the bottom; the name's band takes what the taller picture adds.
    const kindTop = tall - h + KIND_BAND[0] * h;
    return { lines, name: [SIDE * w, NAME_BAND[0] * h, SIDE * w, tall - (tall - h + NAME_BAND[1] * h)], kind: [SIDE * w, kindTop, SIDE * w, h - KIND_BAND[1] * h], studs: [] };
  };
  row.words = { ...rooms(h, 1), ...(taller ? { taller: TALL } : {}) };
  if (taller) raw.parts[TALL] = { ...row, size: [w, h * TALLER], words: rooms(h * TALLER, 2), asked_by: row.asked_by };
  const read = readRegister({ ...(COMMITTED as unknown as Record<string, unknown>), parts: raw.parts });
  if (read.faults.some((fault) => fault.includes(BANNER))) throw new Error(read.faults.join('; '));
  return read.register;
}

interface Laid { held: Held; one: Named; /** The plates the file draws after the banner's words that are not the banner: the lesson's own. */ others: Rect[]; name: Word; kind: Word; lines: string[]; nameEl: LayoutElement; kindEl: LayoutElement; plate: { rect: Rect; piece: Piece }; rules: Rect[]; unit: number;
  /** In px: the name's full size; what the rule's plate of one line would be wide for the name at its full size and (the step's windows) at the kind word's; the room; the least width. */
  full: number; asks: number; asksStep: number | null; room: number; least: number }

describe('a plate that names the rooms of its words lays the name and the kind word by them', () => {
  let kit: KitRegister;
  let every: Named[] = [];
  const state = runState();
  const roomsOf = (register: KitRegister) => (piece: Piece, rect: Rect): PlateRooms | null => plateRooms(register, piece, rect);

  function lay(held: Held, one: Named, register: KitRegister | null): Laid {
    state.meta.start.level = one.level;
    warn(state, one.fight);
    const file = structuredClone(held.file) as LayoutFile;
    bind(file.elements, { screen: 'boss_warning', state, ui: freshRunUi(), file });
    const nameEl = byKey(file.elements, NAME_KEY)[0]!;
    const kindEl = byKey(file.elements, one.kind)[0]!;
    const before = JSON.stringify(file);
    const items = composed(file, register === null ? () => null : roomsOf(register));
    expect(JSON.stringify(file), 'the carried file is not changed').toBe(before);
    const at = items.findIndex((item) => item.kind === 'text' && item.text === one.name);
    const name = items[at] as Word;
    const kind = items.find((item): item is Word => item.kind === 'text' && item.text === words(one.kind))!;
    const plateAt = items.findIndex((item) => item.kind !== 'text' && item.piece !== undefined && item.piece.part.startsWith(BANNER));
    const plate = items[plateAt]!;
    const unit = name.unit!;
    const banner = file.elements.find((el) => el.part === BANNER)!;
    // The stand-in's plate has no studs: a name on one line asks itself and, at each end, what the register's room for the name keeps.
    const own = register === null ? null : plateRooms(register, { part: BANNER, pt: 1 }, { x: 0, y: 0, width: banner.box![2]! * unit, height: banner.box![3]! * unit })!;
    const side = own === null ? 0 : banner.box![2]! * unit - own.name.width;
    const measure = lineMeasure(nameEl.style, (nameEl as { weight?: number }).weight, nameEl.tracking_em)!;
    const full = sizeAt(byKey(held.file.elements, NAME_KEY)[0]!, held.file) * unit;
    const stepped = (GROWN.step?.[BANNER] ?? []).includes(file.shape);
    // The rules: the plain faces drawn after the plate that stand level with the kind word.
    const rules = items.slice(plateAt + 1).filter((item) => item.kind !== 'text' && item.rect.height <= WHOLE_PX * unit && holds(plate.rect, item.rect)).map((item) => item.rect);
    const others = items.slice(plateAt + 1).filter((item) => item.kind !== 'text' && item.piece !== undefined && !item.piece.part.startsWith(BANNER) && item.rect.width > plate.rect.width / 2).map((item) => item.rect);
    return { held, one, others, name, kind, lines: linesOf(name, nameEl, file), nameEl, kindEl, plate: { rect: plate.rect, piece: (plate as { piece: Piece }).piece }, rules, unit,
      full, asks: measure(one.name, full) + side, asksStep: stepped ? measure(one.name, kind.sizePx) + side : null,
      room: roomAbout(held.file, banner, (own?.taller?.height ?? banner.box![3]! * unit) / unit) * unit, least: (GROWN.least?.[BANNER]?.[file.shape] ?? Number.NaN) * unit };
  }

  beforeAll(async () => {
    await ready();
    kit = standIn(true);
    every = everyName().names;
  }, PLATED_MS);

  it('the stand-in holds: the banner\'s rooms are read, and the taller row is as tall at the banner\'s scale as its picture says', () => {
    const rect = { x: 0, y: 0, width: 4 * 100, height: 100 };
    const rooms = plateRooms(kit, { part: BANNER, pt: 1 }, rect)!;
    expect(rooms.lines).toBe(1);
    expect(rooms.taller).toEqual({ part: TALL, height: rect.height * TALLER });
    expect(rooms.name.width).toBeCloseTo(rect.width - 2 * SIDE * (COMMITTED.parts[BANNER]!.size[0] * rect.height / COMMITTED.parts[BANNER]!.size[1]));
    expect(plateRooms(COMMITTED, { part: 'no.such.part', pt: 1 }, rect)).toBeNull();
  }, PLATED_MS);

  it('a name the room holds on one line stands on the file\'s own plate at the file\'s height, at its size (where the table names a step: or at the kind word\'s), in the room the record names: the plate never narrower than the bar, never wider than the room, about the file\'s middle', () => {
    let seen = 0;
    let stepped = 0;
    for (const held of layoutsOf('boss_warning')) {
      for (const one of every) {
        const laid = lay(held, one, kit);
        const down = laid.asks > laid.room + SAME && laid.asksStep !== null && laid.asksStep <= laid.room + SAME;
        if (laid.asks > laid.room + SAME && !down) continue;
        seen += 1;
        if (down) stepped += 1;
        const said = `${held.name}: ${one.name}`;
        const banner = held.file.elements.find((el) => el.part === BANNER)!;
        const before = lay(held, one, null).plate.rect;
        expect(laid.plate.piece.part, said).toBe(BANNER);
        expect(Math.abs(laid.plate.rect.height - banner.box![3]! * laid.unit), said).toBeLessThanOrEqual(WHOLE_PX);
        expect(laid.plate.rect.width, said).toBeGreaterThanOrEqual(laid.least - WHOLE_PX);
        expect(laid.plate.rect.width, said).toBeLessThanOrEqual(laid.room + WHOLE_PX);
        expect(Math.abs(laid.plate.rect.x + laid.plate.rect.width / 2 - (before.x + before.width / 2)), said).toBeLessThanOrEqual(laid.unit / 2 + SAME);
        expect(laid.lines, said).toEqual([one.name]);
        const block = blockOf(laid.name, laid.nameEl, laid.lines);
        expect(block.fit, said).toBeGreaterThanOrEqual(1 - SAME);
        expect(laid.name.sizePx, said).toBeCloseTo(down ? laid.kind.sizePx : laid.full, 6);
        expect(within(block.rect, plateRooms(kit, laid.plate.piece, laid.plate.rect)!.name), `${said} in the name's room`).toBe(true);
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(stepped, 'names a step down').toBeGreaterThan(0);
  }, PLATED_MS);

  it('a name the room holds on no one line stands on two lines at its full size on the taller plate: the same top, the same middle, as wide as the room', () => {
    let seen = 0;
    for (const held of layoutsOf('boss_warning')) {
      for (const one of every) {
        const laid = lay(held, one, kit);
        if (laid.asks <= laid.room + SAME || (laid.asksStep !== null && laid.asksStep <= laid.room + SAME)) continue;
        seen += 1;
        const said = `${held.name}: ${one.name}`;
        const banner = held.file.elements.find((el) => el.part === BANNER)!;
        const before = lay(held, one, null).plate.rect;
        expect(laid.plate.piece.part, said).toBe(TALL);
        expect(laid.plate.rect.height, said).toBeCloseTo(banner.box![3]! * laid.unit * TALLER, 0);
        expect(Math.abs(laid.plate.rect.y - before.y), said).toBeLessThanOrEqual(WHOLE_PX);
        expect(Math.abs(laid.plate.rect.x + laid.plate.rect.width / 2 - (before.x + before.width / 2)), said).toBeLessThanOrEqual(laid.unit / 2 + SAME);
        expect(Math.abs(laid.plate.rect.width - laid.room), said).toBeLessThanOrEqual(WHOLE_PX);
        const measure = lineMeasure(laid.nameEl.style, (laid.nameEl as { weight?: number }).weight, laid.nameEl.tracking_em)!;
        expect(laid.lines, said).toEqual(twoLines(one.name, (line) => measure(line, laid.name.sizePx))!.lines);
        const block = blockOf(laid.name, laid.nameEl, laid.lines);
        const rooms = plateRooms(kit, laid.plate.piece, laid.plate.rect)!;
        expect(block.fit, said).toBeGreaterThanOrEqual(1 - SAME);
        expect(laid.name.sizePx, said).toBeCloseTo(laid.full, 6);
        expect(block.rect.x, said).toBeGreaterThanOrEqual(rooms.name.x - WHOLE_PX);
        expect(right(block.rect), said).toBeLessThanOrEqual(right(rooms.name) + WHOLE_PX);
        expect(within(block.rect, laid.plate.rect), `${said} in its plate`).toBe(true);
        expect(meets(block.rect, blockOf(laid.kind, laid.kindEl, [laid.kind.text]).rect), `${said} meets the kind word`).toBe(false);
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, PLATED_MS);

  it('the kind word is one size, in its room, and the two rules keep their length and their gap to it', () => {
    for (const held of layoutsOf('boss_warning')) {
      const sizes = new Set<string>();
      for (const one of every) {
        const laid = lay(held, one, kit);
        const said = `${held.name}: ${one.name}`;
        const block = blockOf(laid.kind, laid.kindEl, [laid.kind.text]);
        sizes.add((laid.kind.sizePx * block.fit).toFixed(3));
        const rooms = plateRooms(kit, laid.plate.piece, laid.plate.rect)!;
        expect(within(block.rect, rooms.kind), `${said}: the kind word in its room`).toBe(true);
        const was = lay(held, one, null);
        expect(laid.rules.length, said).toBe(was.rules.length);
        expect(laid.rules.length, said).toBe(2);
        const [a, b] = laid.rules.slice().sort((p, q) => p.x - q.x) as [Rect, Rect];
        const [wa, wb] = was.rules.slice().sort((p, q) => p.x - q.x) as [Rect, Rect];
        expect(a.width, said).toBeCloseTo(wa.width, 3);
        expect(b.width, said).toBeCloseTo(wb.width, 3);
        // The gap of each rule to the kind word's box, as the file gives it.
        expect(laid.kind.rect.x - right(a), said).toBeCloseTo(was.kind.rect.x - right(wa), 3);
        expect(b.x - right(laid.kind.rect), said).toBeCloseTo(wb.x - right(was.kind.rect), 3);
        // Level with the kind word as the file has them.
        expect(a.y - laid.kind.rect.y - laid.kind.rect.height / 2, said).toBeCloseTo(wa.y - was.kind.rect.y - was.kind.rect.height / 2, 3);
        expect(bottom(a), said).toBeLessThanOrEqual(bottom(laid.plate.rect));
      }
      expect([...sizes], held.name).toHaveLength(1);
    }
  }, PLATED_MS);

  it('the lesson of the first boss, which stands over the same banner, is laid as the warning is, and its own plate stays clear of the taller banner', () => {
    const lessons = layoutsOf('teach_captions').filter((held) => held.file.elements.some((el) => el.part === BANNER));
    expect(lessons.length).toBeGreaterThan(0);
    let tall = 0;
    let below = 0;
    for (const held of lessons) {
      for (const one of every) {
        const laid = lay(held, one, kit);
        const said = `${held.name}: ${one.name}`;
        const two = laid.asks > laid.room + SAME && !(laid.asksStep !== null && laid.asksStep <= laid.room + SAME);
        expect(laid.plate.piece.part, said).toBe(two ? TALL : BANNER);
        expect(laid.lines.length, said).toBe(two ? 2 : 1);
        expect(within(blockOf(laid.name, laid.nameEl, laid.lines).rect, laid.plate.rect), `${said} in its plate`).toBe(true);
        if (two) tall += 1;
        // A piece under the banner keeps the gap the file gives it; one that stands elsewhere stays where it stood.
        const was = lay(held, one, null);
        expect(laid.others.length, said).toBe(was.others.length);
        laid.others.forEach((other, i) => {
          expect(meets(other, laid.plate.rect), `${said}: a piece of the file's meets the banner`).toBe(false);
          const under = was.others[i]!.y >= bottom(was.plate.rect) && was.others[i]!.y < bottom(laid.plate.rect) + WHOLE_PX;
          expect(other.y - (under ? bottom(laid.plate.rect) : 0), `${said}: the piece under the banner`).toBeCloseTo(was.others[i]!.y - (under ? bottom(was.plate.rect) : 0), 3);
          if (under) below += 1;
        });
      }
    }
    expect(tall).toBeGreaterThan(0);
    expect(below, 'a lesson that hangs under the banner').toBeGreaterThan(0);
  }, PLATED_MS);

  it('a banner with rooms and no taller plate keeps every name on one line of the file\'s own plate', () => {
    const only = standIn(false);
    for (const held of layoutsOf('boss_warning').filter((one) => one.file.text_scale === 1)) {
      for (const one of every) {
        const laid = lay(held, one, only);
        expect(laid.plate.piece.part, `${held.name}: ${one.name}`).toBe(BANNER);
        expect(laid.lines, `${held.name}: ${one.name}`).toEqual([one.name]);
      }
    }
  }, PLATED_MS);

  it('breaks a name in two at a space alone: never in a hyphened word, the widest line the least, and a name of one word not at all', () => {
    const wide = (line: string): number => line.length;
    expect(twoLines('AA-BBBBBB CC', wide)!.lines).toEqual(['AA-BBBBBB', 'CC']);
    expect(twoLines('A BB CCC DDDDD', wide)!.lines).toEqual(['A BB CCC', 'DDDDD']);
    // Two spaces that leave the same: the first.
    expect(twoLines('A BB CCC DDDD', wide)!.lines).toEqual(['A BB', 'CCC DDDD']);
    expect(twoLines('AAAA BBB CC D', wide)!.lines).toEqual(['AAAA', 'BBB CC D']);
    expect(twoLines('AA-BB', wide)).toBeNull();
    for (const one of every) {
      const two = twoLines(one.name, wide);
      if (two !== null) expect(two.lines.join(' '), one.name).toBe(one.name);
    }
  }, PLATED_MS);

  it('ends no line of the two on a little word where another space is to be had, and only then takes the widest line the least', () => {
    // The lead's ruling of Dec 5, 2026, 8:58 PM MT: the game's own rule of little words holds here as everywhere.
    const wide = (line: string): number => line.length;
    for (const little of views.lineBreakRules.little) {
      const word = little.toUpperCase();
      // The space after the little word leaves the two lines nearest equal; the space before it is taken.
      expect(twoLines(`AAAAAA ${word} BBB CCC`, wide)!.lines, word).toEqual(['AAAAAA', `${word} BBB CCC`]);
      // No other space is to be had: the name is broken there all the same.
      expect(twoLines(`${word} AAAA`, wide)!.lines, word).toEqual([word, 'AAAA']);
    }
  }, PLATED_MS);
});
