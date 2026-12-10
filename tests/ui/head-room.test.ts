// THE TITLE OF A HEADER THAT ENDS AFTER IT stands in the middle of the room between the last thing before it and
// the plate's inner rim (src/ui/head-room.ts; the words rule across, ruling (C); the lead's yes of Dec 8, 2026,
// 6:57 AM MT). Held on every carried file of the three screens of the Codex as their binders lay them, and on made
// headers. The room is reckoned here from the files and the table of the parts' edges, not read from the module.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Binder } from '../../src/ui/bind';
import { bind as achievements } from '../../src/ui/binders/codex_achievements';
import { bind as armoury } from '../../src/ui/binders/codex_armoury';
import { bind as bestiary } from '../../src/ui/binders/codex_bestiary';
import { HEAD_PLATE, HEAD_TITLE, headRoom, titleInRoom } from '../../src/ui/head-room';
import type { LayoutElement } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { referenceSize, type Family } from '../../src/ui/window-rule';
import { READS_FILES_MS } from './fit/patience';
import { boundBy, everyFile, said } from './binders/screens3_helpers';
import { composed, ready } from './warning-walk';

const HALF = 2; // a middle: of two
const BINDERS: Record<string, Binder> = { codex_armoury: armoury, codex_bestiary: bestiary, codex_achievements: achievements };
type Box = [number, number, number, number];
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat_ends?: [number, number] }> }).parts;
const one = (elements: readonly LayoutElement[], name: string): LayoutElement => elements.find((el) => el.name === name)!;
const boxOf = (el: LayoutElement): Box => el.box as Box;
const mid = (box: Box): number => box[0] + box[2] / HALF;
/** The things drawn on a header's plate beside its title: the top pieces of the file whose box stands on the plate. */
const onPlate = (elements: readonly LayoutElement[]): LayoutElement[] => {
  const plate = boxOf(one(elements, HEAD_PLATE));
  return elements.filter((el) => el.name !== HEAD_PLATE && el.name !== HEAD_TITLE && el.box !== undefined && el.hidden !== true
    && (el.part !== undefined || el.picture !== undefined || el.text !== undefined || el.text_key !== undefined)
    && boxOf(el)[0] >= plate[0] && boxOf(el)[0] + boxOf(el)[2] <= plate[0] + plate[2]
    && boxOf(el)[1] + boxOf(el)[3] / HALF >= plate[1] && boxOf(el)[1] + boxOf(el)[3] / HALF <= plate[1] + plate[3]);
};
/** Whether a file's header ends after its title: things before the title on the plate, none after. */
const endsAfter = (elements: readonly LayoutElement[]): boolean => {
  const title = mid(boxOf(one(elements, HEAD_TITLE)));
  const on = onPlate(elements);
  return on.length > 0 && on.every((el) => mid(boxOf(el)) < title);
};
/** The room of the title of such a header, in the file's units: from the last thing before it to the plate's inner rim. */
const roomOf = (elements: readonly LayoutElement[]): [number, number] => {
  const plate = one(elements, HEAD_PLATE);
  const row = EDGES[plate.part!]!;
  const box = boxOf(plate);
  return [Math.max(...onPlate(elements).map((el) => boxOf(el)[0] + boxOf(el)[2])), box[0] + box[2] - (row.flat_ends![1] * box[3]) / row.size[1]];
};
const every = Object.keys(BINDERS).flatMap((screen) => everyFile(screen).map((c) => ({ screen, ...c, laid: boundBy(BINDERS[screen]!, screen, c.file) })));
const short = every.filter((c) => endsAfter(c.file.elements));
const long = every.filter((c) => !endsAfter(c.file.elements));
/** A made header: a plate, the things before the title and the title, as a file of a short header with a seal lays them. */
const made = (): LayoutElement[] => {
  const from = short.find((c) => c.file.elements.some((el) => el.name === 'header seal'))!.file.elements;
  const on = onPlate(from);
  return structuredClone(from.filter((el) => [HEAD_PLATE, HEAD_TITLE].includes(el.name) || on.includes(el)));
};

describe('the title of a header that ends after it', () => {
  it('the Codex has such headers and headers that go on after the title, in every one of its three screens', () => {
    for (const screen of Object.keys(BINDERS)) {
      expect(short.some((c) => c.screen === screen)).toBe(true);
      expect(long.some((c) => c.screen === screen)).toBe(true);
    }
    const by = (set: typeof every): string => [...new Set(set.map((c) => `${c.family}${c.size}`))].join(', ');
    console.log(`THE HEADERS OF THE CODEX, MEASURED\nends after its title: ${short.length} files (${by(short)})\ngoes on after it: ${long.length} files (${by(long)})`);
  }, READS_FILES_MS);

  it('stands, as its binder lays it, with the middle of its box within half a unit of the middle of its room', () => {
    const moved = new Map<string, number>();
    for (const c of short) {
      const [from, to] = roomOf(c.laid);
      const title = boxOf(one(c.laid, HEAD_TITLE));
      expect(Math.abs(mid(title) - (from + to) / HALF), `${c.screen}/${c.moment} ${c.family}${c.size}`).toBeLessThanOrEqual(1 / HALF);
      const key = `${c.family}${c.size}: from ${boxOf(one(c.file.elements, HEAD_TITLE))[0]} to ${title[0]} (the room ${from} to ${to.toFixed(2)})`;
      moved.set(key, (moved.get(key) ?? 0) + 1);
    }
    console.log(`THE TITLE'S LEFT EDGE, in the file's units, MEASURED\n${[...moved].map(([key, n]) => `${key}: ${n} files`).join('\n')}`);
  }, READS_FILES_MS);

  it('keeps its width, its height and its rows, stands on a whole unit and inside its room', () => {
    for (const c of short) {
      const [from, to] = roomOf(c.laid);
      const was = boxOf(one(c.file.elements, HEAD_TITLE));
      const title = boxOf(one(c.laid, HEAD_TITLE));
      expect(title.slice(1)).toEqual(was.slice(1));
      expect(Number.isInteger(title[0])).toBe(true);
      expect(title[0]).toBeGreaterThanOrEqual(from);
      expect(title[0] + title[2]).toBeLessThanOrEqual(to);
    }
  }, READS_FILES_MS);

  it('moves nothing else of the header: the plate and the things before the title stand as the file lays them', () => {
    for (const c of short) {
      for (const el of [one(c.file.elements, HEAD_PLATE), ...onPlate(c.file.elements)]) expect(one(c.laid, el.name).box, `${c.screen}/${c.moment} ${c.family}${c.size} ${el.name}`).toEqual(el.box);
    }
  }, READS_FILES_MS);

  it('is left as the file lays it where a thing stands after it on the plate (the long header: the title with its seal, the wallet at the end)', () => {
    for (const c of long) {
      expect(one(c.laid, HEAD_TITLE).box, `${c.screen}/${c.moment} ${c.family}${c.size}`).toEqual(one(c.file.elements, HEAD_TITLE).box);
      expect(headRoom(c.file.elements)).toBeNull();
    }
  }, READS_FILES_MS);

  it('the room told is from the last thing before the title to the plate\'s inner rim', () => {
    for (const c of short) {
      const told = headRoom(c.file.elements);
      expect(told).not.toBeNull();
      expect([told!.from, told!.to]).toEqual(roomOf(c.file.elements));
      expect(told!.title.name).toBe(HEAD_TITLE);
    }
  }, READS_FILES_MS);

  it('a made header: the title is moved into the middle of its room once, and laid again it stays', () => {
    const elements = made();
    const was = boxOf(one(elements, HEAD_TITLE)).slice() as Box;
    titleInRoom(elements);
    const once = boxOf(one(elements, HEAD_TITLE)).slice() as Box;
    const [from, to] = roomOf(elements);
    expect(once[0]).not.toBe(was[0]);
    expect(once[0]).toBe(Math.round((from + to) / HALF - was[2] / HALF));
    titleInRoom(elements);
    expect(boxOf(one(elements, HEAD_TITLE))).toEqual(once);
  }, READS_FILES_MS);

  it('a made header is left as laid: a title not set in the middle of its box; a plate the table has no rim of; a title hidden; a room too short for the box', () => {
    const left = (change: (elements: LayoutElement[]) => void, room = false): void => {
      const elements = made();
      change(elements);
      const was = structuredClone(elements);
      titleInRoom(elements);
      expect(elements).toEqual(was);
      expect(headRoom(elements) !== null).toBe(room);
    };
    left((elements) => { one(elements, HEAD_TITLE).align = 'left'; });
    left((elements) => { one(elements, HEAD_PLATE).part = Object.keys(EDGES).find((part) => EDGES[part]!.flat_ends === undefined)!; });
    left((elements) => { one(elements, HEAD_TITLE).hidden = true; });
    // A room too short for the box is a room all the same: the title is left where the file lays it.
    left((elements) => { const title = boxOf(one(elements, HEAD_TITLE)); const [from, to] = roomOf(elements); title[2] = Math.ceil(to - from) + 1; }, true);
    // And with nothing before the title on the plate: a word alone is the composer's.
    const alone = made().filter((el) => [HEAD_PLATE, HEAD_TITLE].includes(el.name));
    const was = structuredClone(alone);
    titleInRoom(alone);
    expect(alone).toEqual(was);
    expect(headRoom(alone)).toBeNull();
  }, READS_FILES_MS);
});

// THE SAME HEADER IN A LOOK NO BINDER LAYS (row O2130, the second piece; the lead's order of Dec 9, 2026, 11:14 AM MT: "fixed and by the road alike"). The check's table shows
// each moment of a screen twice: as the road lays it, by its binder, and as the carried file alone is composed. The binders of the Codex lay the title in its room; the file
// alone was composed with the title where the file has it: 2.6 px right of the middle of its room on the sideways phone at Text 100 and 5.6 px at Text 125 and 150 (MEASURED
// Dec 9, 2026 on the built page of 20e698f7a by tests/ui/words-middle-page-check.mjs: 18 looks a size). Held here: the composer lays the title of such a header of a screen of
// the Codex itself, so both looks stand alike.
describe('the title of a header that ends after it, in the look no binder lays', () => {
  beforeAll(async () => { await ready(); }, READS_FILES_MS);
  /** Where the title of a file stands across as the file is composed in its family's own window: the left edge of its word's box, in px. */
  const across = (file: (typeof short)[number]['file'], elements: LayoutElement[] = file.elements): number => {
    const word = said(one(file.elements, HEAD_TITLE));
    const titles = composed({ ...file, elements }).filter((item) => item.kind === 'text' && item.text === word);
    expect(titles.length).toBe(1);
    return titles[0]!.rect.x;
  };
  const pxOf = (c: (typeof short)[number]): number => referenceSize(c.file.shape as Family).pxPerPt;

  it('composed with no binder, the title stands where the look its binder lays stands it', () => {
    const off = new Map<string, number>();
    for (const c of short) {
      const by = across(c.file) - across(c.file, c.laid);
      if (by !== 0) off.set(`${c.family}${c.size}: ${by} px`, (off.get(`${c.family}${c.size}: ${by} px`) ?? 0) + 1);
    }
    console.log(`THE TITLE OF A SHORT HEADER, the file alone against its binder's look, MEASURED over ${short.length} files\n${off.size === 0 ? 'alike in every file' : [...off].map(([key, n]) => `${key}: ${n} files`).join('\n')}`);
    expect([...off.keys()]).toEqual([]);
  }, READS_FILES_MS);

  it('is the rule of the screens of the Codex: the same header in a file of another screen is composed as that file lays it', () => {
    const other = everyFile('world_map')[0]!.file.screen_id;
    for (const c of short) {
      expect(Object.keys(BINDERS)).not.toContain(other);
      const moved = (boxOf(one(c.laid, HEAD_TITLE))[0] - boxOf(one(c.file.elements, HEAD_TITLE))[0]) * pxOf(c);
      expect(moved, `${c.screen}/${c.moment} ${c.family}${c.size}`).not.toBe(0);
      expect(across(c.file) - across({ ...c.file, screen_id: other }), `${c.screen}/${c.moment} ${c.family}${c.size}`).toBeCloseTo(moved, 6);
    }
  }, READS_FILES_MS);

  it('a long header is composed with its title as the file lays it', () => {
    for (const c of long) expect(across(c.file), `${c.screen}/${c.moment} ${c.family}${c.size}`).toBe(across(c.file, c.laid));
  }, READS_FILES_MS);
});
