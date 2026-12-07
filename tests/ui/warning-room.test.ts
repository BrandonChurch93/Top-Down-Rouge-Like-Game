// THE BANNER OF THE BOSS WARNING BY THE RULE OF THE NAMES (the lead's order of Dec 6, 2026, 7:30 PM MT: "the
// got-away notice and the banner of the boss warning by the same rule, red first"; the rule, his word of 5:41 PM
// MT: the plate as wide as the name and the margin of the carry, a wider name on two lines).
// For the banner the plan has the rule written (game-plan/SCREENS-run.md, Screen 17, the kind word's row; LR345,
// LR496): "the name is never shortened and never under its size; the room grows, then wraps to a second line. On
// the iPad alone a name that misses one line at its size and holds on one line one step down the display face's
// ladder (26 pt, the kind word's size) stands there on one line; a name that step does not hold keeps its two
// lines at full size". The planner's module of the screen (research/round7/compose/screens/boss_warning.py; ruled,
// P2C-143 (c), item 42) says how wide: "the banner as wide as its name asks, never shorter than the bar that
// replaces it, never wider than its room"; and what the room is: on the three wide windows the room of the boss's
// block between the slots, on the upright phone the design box under the slots.
// Until this round the banner kept its file's width and a name was set smaller, down to four fifths (T50).
// WHAT IS JUDGED, on the composer's own items, for every fight's name of every land in every carried file of the
// warning (tests/ui/warning-walk.ts):
//  - THE ROOM, read from the file itself: about the window's middle, inside the design box, clear by the shape's
//    least gap (src/data/ui/rules.json `gap_min`) of every piece pinned to a side of the window that stands in the
//    rows the taller banner takes;
//  - THE SIDE of a plate: from each end of the plate to the end of its corner studs, as the kit's register names
//    them (src/ui/kit-register.ts `plateRooms`, `studs`), and the air the carry keeps between a stud and a name
//    on one line (src/ui/name-plates.json `clear`; the planner's module: "the name stands S.pad_s clear of the
//    corner studs");
//  - the least width: the boss's bar of the window (src/ui/name-plates.json `least`, held here to the carried bars).
// No word and no number of the game is typed.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { byKey } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/boss_warning';
import { freshRunUi } from '../../src/ui/flow';
import { COMMITTED, plateRooms, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import table from '../../src/ui/name-plates.json';
import { lineMeasure } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { TOUCH_FAMILIES, type Family, type Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { runState, warn } from './binders/boss_helpers';
import { layoutsOf, type Held } from './fit/walk';
import { WHOLE_PX, blockOf, composed, everyName, holds, linesOf, ready, roomAbout, type Named, type Word } from './warning-walk';

/** The time the walk may take, in ms: every name is composed in every carried file of the warning. A test's patience, not a number of the game. */
const ROOM_MS = 480_000;
const SCREEN = 'boss_warning';
/** The screen of the boss's bar: its carried files hold the bar the banner is never shorter than. */
const BAR_SCREEN = 'boss_bar';
/** The bar's own part, at the top of a file (src/ui/tail-plates.json `names`: the pieces of the bar begin so). */
const BAR_PART = 'bar.boss.track';
/** The text key of the banner's name (the binder's own, src/ui/binders/boss_warning.ts). */
const NAME_KEY = 'run.boss.name_banner';
/** The carry lays its boxes on the half unit. */
const HALF = 1 / 2;
/** A tenth: the tables are written down to it. */
const TENTH = 10;
/** What a share or a size may differ by and be the same: a sum's rounding. */
const SAME = 1e-6;
const TWO = 2;

const T = table as unknown as {
  clear: Record<string, Partial<Record<Family, number>> | undefined>;
  least?: Record<string, Partial<Record<Family, number>> | undefined>;
  step?: Record<string, readonly string[] | undefined>;
};
const rectOf = (el: LayoutElement): Rect => ({ x: el.box![0]!, y: el.box![1]!, width: el.box![2]!, height: el.box![3]! });

/** The file's own banner: the last piece of its top row that holds the middle of the name's box. */
function bannerOf(file: LayoutFile): LayoutElement {
  const name = byKey(file.elements, NAME_KEY)[0]!;
  const banner = file.elements.filter((el) => el.part !== undefined && el.box !== undefined && el.hidden !== true && holds(rectOf(el), rectOf(name))).pop();
  if (banner === undefined) throw new Error('no banner under the name');
  return banner;
}

/** THE ROOM of a file's banner, in the file's units (tests/ui/warning-walk.ts `roomAbout`): the rows are those of the taller banner of the register. */
function roomOf(file: LayoutFile, banner: LayoutElement): number {
  const b = rectOf(banner);
  return roomAbout(file, banner, plateRooms(COMMITTED, { part: banner.part! } as Piece, { x: 0, y: 0, width: b.width, height: b.height })?.taller?.height ?? b.height);
}

/** How far the corner studs of a plate drawn from 0 reach in from an end of it: the farthest of them. */
const studEnd = (studs: readonly Rect[], wide: number): number => studs.reduce((most, stud) => Math.max(most, stud.x + stud.width / TWO < wide / TWO ? stud.x + stud.width : wide - stud.x), 0);

/** One name in one carried file, as composed; every length in px of the window the file is composed in. */
interface Row {
  held: Held; one: Named; family: Family;
  name: Word; lines: string[]; fit: number;
  plate: { rect: Rect; piece: Piece };
  /** The file's own banner (its part and its box), the room about the window's middle, the bar's width, the studs' end from an end of the plate and the air. */
  own: { part: string; rect: Rect }; room: number; least: number; stud: number; air: number;
  /** What the register's own rooms keep at an end of the file's plate for the name, and what the kind word at its size asks of the plate in the room the register names for it. */
  nameSide: number; kindAsks: number;
  /** The name on one line at its full size, and at the kind word's size; the kind word's row with its two rules; the two sizes. */
  one1: number; oneStep: number; span: number; full: number; step: number;
  /** The plate made for one line more, and what the plate keeps for the name as drawn. */
  taller: string | null; nameRoom: Rect; rulesOut: number;
}

describe('the banner of the boss warning: the plate runs with the name inside its room, and a name the room cannot hold on one line stands on two', () => {
  const rows: Row[] = [];
  let names = 0;

  beforeAll(async () => {
    await ready();
    const every = everyName();
    names = every.names.length;
    const state = runState();
    for (const held of layoutsOf(SCREEN)) {
      const family = held.file.shape as Family;
      const banner = bannerOf(held.file);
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
        if (plate === null || name.unit === undefined) throw new Error(`${held.name}: no plate under ${one.name}`);
        const u = name.unit;
        const b = rectOf(banner);
        const own = { part: banner.part!, rect: { x: b.x * u, y: b.y * u, width: b.width * u, height: b.height * u } };
        const ownRooms = plateRooms(COMMITTED, { ...plate.piece, part: own.part }, { x: 0, y: 0, width: own.rect.width, height: own.rect.height });
        const drawn = plateRooms(COMMITTED, plate.piece, plate.rect);
        if (ownRooms === null || drawn === null) throw new Error(`${held.name}: the banner names no rooms`);
        const measure = lineMeasure(nameEl.style, (nameEl as { weight?: number }).weight, nameEl.tracking_em)!;
        const kindWide = lineMeasure(kindEl.style, (kindEl as { weight?: number }).weight, kindEl.tracking_em)!;
        const full = sizeAt(byKey(held.file.elements, NAME_KEY)[0]!, held.file) * u;
        const step = kind.sizePx;
        // The kind word's row as the file lays it: the word's box, never narrower than the word, and the two rules at their gaps.
        const k = rectOf(byKey(held.file.elements, kindEl.text_key!)[0] ?? kindEl);
        const beside = held.file.elements.filter((el) => el.box !== undefined && el.hidden !== true && el.text_key === undefined && el.children === undefined && el !== banner
          && holds(b, rectOf(el)) && el.box[1]! >= k.y && el.box[1]! + el.box[3]! <= k.y + k.height).map(rectOf);
        const before = beside.filter((r) => r.x + r.width <= k.x).reduce((most, r) => Math.max(most, k.x - r.x), 0);
        const after = beside.filter((r) => r.x >= k.x + k.width).reduce((most, r) => Math.max(most, r.x + r.width - k.x - k.width), 0);
        const span = Math.max(k.width * u, kindWide(kind.text, kind.sizePx)) + (before + after) * u;
        // The rules as drawn: the pieces with no words that stand in the kind word's rows on the plate, wholly to one side of the word.
        const lines = linesOf(name, nameEl, file);
        const kindBlock = blockOf(kind, kindEl, linesOf(kind, kindEl, file)).rect;
        let rulesOut = 0;
        for (const item of items) {
          if (item.kind === 'text' || item === items[at - 1] || item.rect.height > kindBlock.height || !holds(plate.rect, item.rect)) continue;
          if (item.rect.y < kind.rect.y - WHOLE_PX || item.rect.y + item.rect.height > kind.rect.y + kind.rect.height + WHOLE_PX || item.rect.width >= plate.rect.width - WHOLE_PX) continue;
          rulesOut = Math.max(rulesOut, drawn.name.x - item.rect.x, item.rect.x + item.rect.width - drawn.name.x - drawn.name.width);
        }
        rows.push({
          held, one, family, name, lines, fit: blockOf(name, nameEl, lines).fit, plate, own,
          room: roomOf(held.file, banner) * u, least: (T.least?.[own.part]?.[family] ?? Number.NaN) * u,
          stud: studEnd(ownRooms.studs, own.rect.width), air: (T.clear[own.part]?.[family] ?? Number.NaN) * u,
          nameSide: Math.max(ownRooms.name.x, own.rect.width - ownRooms.name.x - ownRooms.name.width),
          kindAsks: kindWide(kind.text, kind.sizePx) + TWO * Math.max(ownRooms.kind.x, own.rect.width - ownRooms.kind.x - ownRooms.kind.width),
          one1: measure(one.name, full), oneStep: measure(one.name, step), span, full, step,
          taller: ownRooms.taller?.part ?? null, nameRoom: drawn.name, rulesOut,
        });
      }
    }
  }, ROOM_MS);

  const said = (row: Row): string => `${row.held.name}: ${row.one.name}`;
  const told = (faults: string[]): string[] => faults.slice().sort();
  const unit = (row: Row): number => row.name.unit!;
  /** The side of a plate of one line: the studs and the air, on the carry's half unit as every box of the carry is (the planner's module, `side`). */
  const side = (row: Row): number => Math.round((row.air + row.stud) / unit(row) / HALF) * HALF * unit(row);
  /**
   * What a name on one line at a size asks of its plate: itself or the kind word's row, and at each end the air and the studs
   * (never less than the register's own room for the name keeps); and never less than the kind word at its size asks in the room
   * the register names for it (tests/ui/warning-plate.test.ts: "the kind word is one size in a window").
   */
  const asks = (row: Row, wide: number): number => Math.max(Math.max(wide, row.span) + TWO * Math.max(side(row), row.nameSide), row.kindAsks);
  const onOne = (row: Row): boolean => asks(row, row.one1) <= row.room + SAME;
  const steps = (row: Row): boolean => !onOne(row) && (T.step?.[row.own.part] ?? []).includes(row.family) && asks(row, row.oneStep) <= row.room + SAME;
  /** The width of the plate of one line: as wide as the name asks, never shorter than the bar, never wider than the room. */
  const oneWide = (row: Row, wide: number): number => Math.min(row.room, Math.max(row.least, asks(row, wide)));

  it('the tables are the carry\'s: the least width is the boss\'s bar of the window, the air is what a carried banner wider than the bar keeps between a stud and its sample, and every carried banner is the rule\'s own for its sample', () => {
    const faults: string[] = [];
    const airs: Partial<Record<Family, number>> = {};
    const bars: Partial<Record<Family, number[]>> = {};
    for (const held of layoutsOf(BAR_SCREEN)) {
      const bar = held.file.elements.find((el) => el.part === BAR_PART && el.box !== undefined);
      if (bar !== undefined) (bars[held.file.shape as Family] ??= []).push(bar.box![2]!);
    }
    for (const held of layoutsOf(SCREEN)) {
      const family = held.file.shape as Family;
      const banner = bannerOf(held.file);
      const nameEl = byKey(held.file.elements, NAME_KEY)[0]!;
      const part = banner.part!;
      const least = T.least?.[part]?.[family];
      const bar = bars[family] ?? [];
      if (least === undefined || bar.length === 0 || bar.some((wide) => wide !== least)) faults.push(`${held.name}: the least width of the table is ${least}, the carried bars are ${[...new Set(bar)].join(', ')} wide`);
      // The file as composed with its own sample: the plate drawn is the file's own to half a unit.
      const items = composed(structuredClone(held.file) as LayoutFile);
      const drawn = items.find((item): item is Exclude<typeof item, { kind: 'text' }> => item.kind !== 'text' && item.piece?.part === part);
      const name = items.find((item): item is Word => item.kind === 'text' && item.unit !== undefined && holds({ x: banner.box![0]! * item.unit, y: banner.box![1]! * item.unit, width: banner.box![2]! * item.unit, height: banner.box![3]! * item.unit }, item.rect) && item.sizePx === sizeAt(nameEl, held.file) * item.unit);
      if (drawn === undefined || name === undefined) { faults.push(`${held.name}: the sample is not drawn on the file's own plate`); continue; }
      if (Math.abs(drawn.rect.width / name.unit! - banner.box![2]!) > HALF + SAME) faults.push(`${held.name}: the rule lays the sample's plate ${(drawn.rect.width / name.unit!).toFixed(1)} wide, the file ${banner.box![2]!}`);
      // The air: on a carried banner wider than the bar, from the end of a corner stud to the sample's end.
      if (least !== undefined && banner.box![2]! > least + HALF) {
        const rooms = plateRooms(COMMITTED, drawn.piece, { x: 0, y: 0, width: banner.box![2]!, height: banner.box![3]! });
        const measure = lineMeasure(nameEl.style, (nameEl as { weight?: number }).weight, nameEl.tracking_em)!;
        if (rooms !== null) airs[family] = Math.min(airs[family] ?? Infinity, (banner.box![2]! - measure(name.text, sizeAt(nameEl, held.file))) / TWO - studEnd(rooms.studs, banner.box![2]!));
      }
    }
    const measured = Object.fromEntries(Object.entries(airs).map(([family, air]) => [family, Math.floor(air * TENTH) / TENTH]));
    console.log(`warning-room: the air a carried banner wider than the bar keeps between a stud and its sample: ${JSON.stringify(measured)}; the table: ${JSON.stringify(T.clear['banner.danger'] ?? null)}`);
    for (const [family, air] of Object.entries(measured)) if (T.clear['banner.danger']?.[family as Family] !== air) faults.push(`${family}: the table's air is ${T.clear['banner.danger']?.[family as Family]}, the carry's ${air}`);
    // A touch window whose carried banners all stand at the bar's width takes the row of the touch window that has one wider.
    const touch: (number | undefined)[] = TOUCH_FAMILIES.filter((family) => measured[family] !== undefined).map((family) => measured[family]);
    for (const family of TOUCH_FAMILIES) if (measured[family] === undefined && !touch.includes(T.clear['banner.danger']?.[family])) faults.push(`${family}: the table's air is ${T.clear['banner.danger']?.[family]}, no touch window's of the carry (${touch.join(', ')})`);
    expect(Object.keys(measured).length).toBeGreaterThan(0);
    expect(told(faults)).toEqual([]);
  }, ROOM_MS);

  it('every name is drawn at its full size, or one step down at the kind word\'s size on one line where the plan gives the window that step, and no name is made smaller to fit', () => {
    expect(rows.length).toBe(names * layoutsOf(SCREEN).length);
    const faults: string[] = [];
    let least = 1;
    for (const row of rows) {
      const share = row.name.sizePx * row.fit / row.full;
      least = Math.min(least, share);
      const stepped = steps(row);
      if (row.fit < 1 - SAME) faults.push(`${said(row)} is made smaller to fit, to ${share.toFixed(3)} of its size`);
      else if (stepped ? Math.abs(row.name.sizePx - row.step) > SAME : Math.abs(row.name.sizePx - row.full) > SAME) faults.push(`${said(row)} is set at ${row.name.sizePx.toFixed(1)} px, not ${(stepped ? row.step : row.full).toFixed(1)}`);
    }
    console.log(`warning-room: ${rows.length} names laid in ${layoutsOf(SCREEN).length} files, ${names} names; the smallest drawn at ${least.toFixed(3)} of its size; ${faults.length} at fault`);
    expect(told(faults).slice(0, TENTH)).toEqual([]);
    expect(faults.length).toBe(0);
  }, ROOM_MS);

  it('a name the room holds on one line stands on one line on the file\'s own plate, as wide as the name asks, never shorter than the bar, never wider than the room, about the file\'s middle', () => {
    const faults: string[] = [];
    const short = rows.filter((row) => onOne(row) || steps(row));
    for (const row of short) {
      const want = oneWide(row, steps(row) ? row.oneStep : row.one1);
      const why: string[] = [];
      if (row.lines.length !== 1) why.push(`stands on ${row.lines.length} lines`);
      if (row.plate.piece.part !== row.own.part) why.push(`stands on ${row.plate.piece.part}`);
      if (row.plate.rect.width < want - SAME || row.plate.rect.width > want + HALF * unit(row) + SAME) why.push(`its plate is ${(row.plate.rect.width / unit(row)).toFixed(1)} wide, the rule's ${(want / unit(row)).toFixed(1)}`);
      if (Math.abs(row.plate.rect.x + row.plate.rect.width / TWO - row.own.rect.x - row.own.rect.width / TWO) > HALF * unit(row) + SAME) why.push('its plate is not about the file\'s middle');
      if (why.length > 0) faults.push(`${said(row)} ${why.join('; ')}`);
    }
    const by = (family: string): string => `${family} ${new Set(short.filter((row) => row.family === family).map((row) => row.one.name)).size} (${new Set(short.filter((row) => row.family === family && steps(row)).map((row) => row.one.name)).size} of them a step down)`;
    console.log(`warning-room: names on one line, by window, of ${names}: ${[...new Set(rows.map((row) => row.family))].sort().map(by).join(', ')}; ${faults.length} at fault`);
    expect(short.length).toBeGreaterThan(0);
    expect(told(faults).slice(0, TENTH)).toEqual([]);
    expect(faults.length).toBe(0);
  }, ROOM_MS);

  it('a name the room does not hold on one line stands on two lines at its full size on the taller plate, as wide as the room, from the same top, about the file\'s middle', () => {
    const faults: string[] = [];
    const long = rows.filter((row) => !onOne(row) && !steps(row));
    for (const row of long) {
      const why: string[] = [];
      if (row.lines.length !== TWO) why.push(`stands on ${row.lines.length} line${row.lines.length === 1 ? '' : 's'}`);
      if (row.taller === null || row.plate.piece.part !== row.taller) why.push(`stands on ${row.plate.piece.part}`);
      if (Math.abs(row.plate.rect.width - row.room) > HALF * unit(row) + SAME) why.push(`its plate is ${(row.plate.rect.width / unit(row)).toFixed(1)} wide, the room ${(row.room / unit(row)).toFixed(1)}`);
      if (Math.abs(row.plate.rect.y - row.own.rect.y) > WHOLE_PX) why.push('its plate does not start at the file\'s top');
      if (Math.abs(row.plate.rect.x + row.plate.rect.width / TWO - row.own.rect.x - row.own.rect.width / TWO) > HALF * unit(row) + SAME) why.push('its plate is not about the file\'s middle');
      if (why.length > 0) faults.push(`${said(row)} ${why.join('; ')}`);
    }
    const by = (family: string): string => `${family} ${new Set(long.filter((row) => row.family === family).map((row) => row.one.name)).size}`;
    console.log(`warning-room: names on two lines, by window, of ${names}: ${[...new Set(rows.map((row) => row.family))].sort().map(by).join(', ')}; ${faults.length} at fault`);
    expect(long.length).toBeGreaterThan(0);
    expect(told(faults).slice(0, TENTH)).toEqual([]);
    expect(faults.length).toBe(0);
  }, ROOM_MS);

  it('no line of a name stands outside the room its plate keeps for the name, and a name on one line keeps the side from each end of its plate: the studs and the carry\'s air, on the carry\'s half unit', () => {
    const faults: string[] = [];
    for (const row of rows) {
      const widest = blockOf(row.name, byKey(row.held.file.elements, NAME_KEY)[0]!, row.lines).rect.width;
      const inRoom = (row.nameRoom.width - widest) / TWO;
      const fromEnd = (row.plate.rect.width - widest) / TWO;
      if (inRoom < -SAME) faults.push(`${said(row)}: ${(-inRoom).toFixed(1)} px out of the name's room at each end, on ${row.lines.length} line${row.lines.length === 1 ? '' : 's'}`);
      else if (row.lines.length === 1 && fromEnd < side(row) - SAME) faults.push(`${said(row)}: ${fromEnd.toFixed(1)} px from an end of the plate to the name, the side is ${side(row).toFixed(1)} (a stud's end ${row.stud.toFixed(1)}, the air ${row.air.toFixed(1)})`);
    }
    expect(told(faults).slice(0, TENTH)).toEqual([]);
    expect(faults.length).toBe(0);
  }, ROOM_MS);

  it('the kind word\'s row, its two rules with it, stands inside the room the plate keeps for the name, on every plate', () => {
    const faults: string[] = [];
    for (const row of rows) if (row.rulesOut > WHOLE_PX) faults.push(`${said(row)}: a rule beside the kind word stands ${row.rulesOut.toFixed(1)} px out of the room`);
    expect(told(faults).slice(0, TENTH)).toEqual([]);
    expect(faults.length).toBe(0);
  }, ROOM_MS);
});
