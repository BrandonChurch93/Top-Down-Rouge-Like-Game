// THE VERDICT OF A WORD ON ITS CONTAINER (tests/ui/words-middle.mjs), one clause a test, on looks made here: the rule of
// the lead's mail of Dec 7, 2026, 1:00 PM MT ("every word judged on a container stands with the middle of its capitals
// body within 2 px of the middle of the painted face of its container, up and down ...; where a plate carries two lines,
// the lines taken together"; "a tail or a comma under the line is not counted"), and his ruling (C) of 1:05 PM MT ("a
// word that shares its plate with a picture stands in the middle of the room the picture leaves"). The page's own check
// is the command tests/ui/words-middle-page-check.mjs; its table of looks is held here to the carried layouts.
// Every number below is the test's own (a made look's boxes and rows), none of the game's; the words are no words of the game.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFF, judge } from './words-middle.mjs';

/** The time limit of each test here, in milliseconds: they read the kit's register, the table of the plates' edges and the carried layouts' folders. */
const LIMIT_MS = 60_000;
const at = (...parts: string[]): string => new URL(`../../${parts.join('/')}`, import.meta.url).pathname;
const register = JSON.parse(readFileSync(at('public', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).parts as Record<string, { kind?: string }>;
const edges = JSON.parse(readFileSync(at('src', 'ui', 'part-edges.json'), 'utf8')).parts as Record<string, { flat?: number[]; face?: number[]; size: number[] }>;
const faces = JSON.parse(readFileSync(at('src', 'ui', 'face-ink.json'), 'utf8')).weights as Record<string, { caps: number }>;
const config = JSON.parse(readFileSync(at('config', 'showcase.json'), 'utf8')) as { windows: Record<string, unknown> };
const table = JSON.parse(readFileSync(at('tests', 'ui', 'words-middle-looks.json'), 'utf8')) as { looks: Record<string, { screen: string; moment: string; live?: boolean; kinds: string[] }[]> };

interface Row { text: string; part: string; judged: boolean; off: boolean; down: number; block: boolean; stacked: boolean }
/** A plate of the kit whose table holds a level face from its top to its foot (no deeper shade over or under), and a picture of the kit. */
const PLATE = Object.keys(register).find((part) => register[part]!.kind === 'plate' && edges[part] !== undefined && (edges[part]!.flat ?? [edges[part]!.face?.[1], edges[part]!.face?.[3]])[0] === (edges[part]!.flat ?? [edges[part]!.face?.[1], edges[part]!.face?.[3]])[1])!;
const PICTURE = Object.keys(register).find((part) => part.startsWith('icon.'))!;
const WINDOW = { w: 1000, h: 1000 };
const BOX = { x: 100, y: 100, width: 400, height: 60 };
const SIZE = 20;
/** A made word: its room, and where its ink stands (from the capitals' top to the line; `tail` rows of ink under the line). */
const word = (text: string, top: number, line: number, tail = 0, x = 200, wide = 200) => ({
  item: { kind: 'text', rect: { x, y: top - 2, width: wide, height: line - top + 4 }, text, sizePx: SIZE, weight: 700, align: 'center', valign: 'middle', lines: 1, alpha: 1 },
  ink: { ink: [x + 20, top, x + wide - 20, line + tail], cap: top, base: line, face: [BOX.x, BOX.y, BOX.x + BOX.width - 1, BOX.y + BOX.height - 1] },
});
const piece = (part: string, rect: typeof BOX) => ({ kind: 'rect', rect, piece: { part }, alpha: 1 });
const look = (things: ({ kind: string } | ReturnType<typeof word>)[]) => {
  const items = things.map((t) => ('item' in t ? t.item : t));
  const inks = things.flatMap((t, n) => ('item' in t ? [{ n, ...t.ink }] : []));
  return { items, inks, ...WINDOW };
};
const rowsOf = (things: Parameters<typeof look>[0]): { rows: Row[]; aside: Record<string, number> } => judge(look(things), register, edges);
const MIDDLE = BOX.y + BOX.height / 2;
const BODY = 14;

describe('the verdict of a word on its container', () => {
  it('a word whose capitals stand about the middle of its plate is judged and is not off', () => {
    const { rows } = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2)]);
    expect(rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('a word whose capitals stand more than the rule allows over the middle is off, by as much, too high', () => {
    const by = OFF + 1;
    const { rows } = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2 - by, MIDDLE + BODY / 2 - by)]);
    expect(rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, true, -by]]);
  }, LIMIT_MS);

  it('a word as far off as the rule allows, and no further, is not off', () => {
    const { rows } = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2 + OFF, MIDDLE + BODY / 2 + OFF)]);
    expect(rows.map((r) => [r.off, r.down])).toEqual([[false, OFF]]);
  }, LIMIT_MS);

  it('a tail under the line is not counted: the word is judged by the body of its capitals', () => {
    const tail = OFF * 3;
    const { rows } = rowsOf([piece(PLATE, BOX), word('Abg', MIDDLE - BODY / 2, MIDDLE + BODY / 2, tail)]);
    expect(rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('a word over a picture on its plate is read in the room the picture leaves', () => {
    const picture = { x: 280, y: BOX.y + BOX.height - 20, width: 40, height: 16 };
    const room = (BOX.y + picture.y) / 2;
    const inRoom = rowsOf([piece(PLATE, BOX), piece(PICTURE, picture), word('ABC', room - BODY / 2, room + BODY / 2)]).rows;
    expect(inRoom.map((r) => [r.stacked, r.judged, r.off, r.down])).toEqual([[true, true, false, 0]]);
    const inPlate = rowsOf([piece(PLATE, BOX), piece(PICTURE, picture), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2)]).rows;
    expect(inPlate.map((r) => [r.stacked, r.off])).toEqual([[true, true]]);
    expect(inPlate[0]!.down).toBeGreaterThan(OFF);
  }, LIMIT_MS);

  it('two rows of words on one plate are judged together, from the first capitals top to the last line, and not each alone', () => {
    const gap = 4;
    const first = word('ABC', MIDDLE - gap / 2 - BODY, MIDDLE - gap / 2);
    const second = word('DEF', MIDDLE + gap / 2, MIDDLE + gap / 2 + BODY);
    const { rows } = rowsOf([piece(PLATE, BOX), first, second]);
    expect(rows.filter((r) => r.judged).map((r) => [r.block, r.off, r.down])).toEqual([[true, false, 0]]);
    expect(rows.filter((r) => !r.judged).length).toBe(2);
  }, LIMIT_MS);

  it('a word on no container is set aside and counted, not judged', () => {
    const { rows, aside } = rowsOf([word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2)]);
    expect(rows).toEqual([]);
    expect(Object.values(aside).reduce((a, b) => a + b, 0)).toBe(1);
  }, LIMIT_MS);

  it('a lone capital with a tail is set aside and counted, not judged', () => {
    const { rows, aside } = rowsOf([piece(PLATE, BOX), word('Q', MIDDLE - BODY / 2, MIDDLE + BODY / 2)]);
    expect(rows).toEqual([]);
    expect(Object.values(aside).reduce((a, b) => a + b, 0)).toBe(1);
    expect(rowsOf([piece(PLATE, BOX), word('QA', MIDDLE - BODY / 2, MIDDLE + BODY / 2)]).rows.map((r) => r.judged)).toEqual([true]);
  }, LIMIT_MS);

  it('a stem or a flag that stands over the capitals is not counted: the body is no higher than a capital of the word size and weight', () => {
    const capitals = Math.round(faces['700']!.caps * SIZE) + 1;
    const stem = OFF * 3;
    // The capitals about the middle, and a stem over them: off by the ink's own rows, not off by the capitals' body.
    const things = [piece(PLATE, BOX), word('Abl', MIDDLE - capitals / 2 - stem, MIDDLE + capitals / 2)];
    expect(judge(look(things), register, edges).rows.map((r: Row) => [r.off, r.down])).toEqual([[true, -stem / 2]]);
    expect(judge(look(things), register, edges, faces).rows.map((r: Row) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('a word over a plate of the kit on its container stands on a panel of several rows: it is not judged, where over a picture it is', () => {
    const tall = { ...BOX, height: BOX.height * 3 };
    const under = { x: 200, y: BOX.y + BOX.height * 2, width: 200, height: BOX.height / 2 };
    const over = rowsOf([piece(PLATE, tall), piece(PLATE, under), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2)]).rows;
    expect(over.map((r) => [r.stacked, r.judged])).toEqual([[true, false]]);
    const picture = rowsOf([piece(PLATE, tall), piece(PICTURE, under), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2)]).rows;
    expect(picture.map((r) => [r.stacked, r.judged])).toEqual([[true, true]]);
  }, LIMIT_MS);

  it('a row of a container whose other row was set aside is not judged: half a container is no container', () => {
    const tall = { ...BOX, height: BOX.height * 2 };
    const first = word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2);
    const second = word('DEF', MIDDLE + BOX.height - BODY / 2, MIDDLE + BOX.height + BODY / 2);
    const whole = rowsOf([piece(PLATE, tall), first, second]).rows;
    expect(whole.filter((r) => r.judged).map((r) => r.block)).toEqual([true]);
    // The second row's ink is not found on the picture: it is set aside, and the first is half of what the container carries.
    const half = rowsOf([piece(PLATE, tall), first, { item: second.item, ink: { none: true } } as unknown as typeof second]).rows;
    expect(half.filter((r) => r.judged)).toEqual([]);
  }, LIMIT_MS);

  it('a word with a thing drawn over it is set aside and counted, not judged', () => {
    const { rows, aside } = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2), piece(PLATE, BOX)]);
    expect(rows).toEqual([]);
    expect(Object.values(aside).reduce((a, b) => a + b, 0)).toBe(1);
  }, LIMIT_MS);
});

describe('the looks of the page check of the words on their containers', () => {
  const judged = Object.entries(config.windows).filter(([, w]) => typeof w === 'object').map(([name]) => name);

  it('holds looks for every judged window and for none other', () => {
    expect(Object.keys(table.looks).sort()).toEqual([...judged].sort());
    for (const name of judged) expect(table.looks[name]!.length, name).toBeGreaterThan(0);
  }, LIMIT_MS);

  it('names in every look a moment that a carried layout of its screen holds, and a kind of container', () => {
    const lost: string[] = [];
    for (const [name, looks] of Object.entries(table.looks)) for (const one of looks) {
      const folder = at('src', 'ui', 'layouts', one.screen);
      if (!existsSync(folder) || !readdirSync(folder).some((file) => file.startsWith(`${one.moment}_`)) || one.kinds.length === 0) lost.push(`${name}: ${one.screen}/${one.moment}`);
    }
    expect(lost).toEqual([]);
  }, LIMIT_MS);

  it('names no look twice in a window', () => {
    for (const [name, looks] of Object.entries(table.looks)) {
      const keys = looks.map((one) => `${one.screen}/${one.moment}/${one.live === true}`);
      expect(new Set(keys).size, name).toBe(keys.length);
    }
  }, LIMIT_MS);
});
