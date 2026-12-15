// THE VERDICT OF A WORD ON ITS CONTAINER (tests/ui/words-middle.mjs), one clause a test, on looks made here: the rule of
// the lead's mail of Dec 7, 2026, 1:00 PM MT ("every word judged on a container stands with the middle of its capitals
// body within 2 px of the middle of the painted face of its container, up and down ...; where a plate carries two lines,
// the lines taken together"; "a tail or a comma under the line is not counted"), and his ruling (C) of 1:05 PM MT ("a
// word that shares its plate with a picture stands in the middle of the room the picture leaves"). The page's own check
// is the command tests/ui/words-middle-page-check.mjs; its table of looks is held here to the carried layouts.
// Every number below is the test's own (a made look's boxes and rows), none of the game's; the words are no words of the game.
import './fit/limit-files';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CUT_SAID, MET, MET_SAID, OFF, judge, metWhere, pickBetween, sharedWords, toldFace } from './words-middle.mjs';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import { HAIR_PX, seatIn, type SeatOf } from '../../src/ui/seat';
import { frameRows } from '../../src/ui/strip-words';

/** The time limit of each test here, in milliseconds: they read the kit's register, the table of the plates' edges and the carried layouts' folders. */
const LIMIT_MS = 60_000;
const at = (...parts: string[]): string => new URL(`../../${parts.join('/')}`, import.meta.url).pathname;
const register = JSON.parse(readFileSync(at('public', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).parts as Record<string, { kind?: string }>;
const edges = JSON.parse(readFileSync(at('src', 'ui', 'part-edges.json'), 'utf8')).parts as Record<string, { flat?: number[]; face?: number[]; flat_ends?: number[]; size: number[] }>;
const faces = JSON.parse(readFileSync(at('src', 'ui', 'face-ink.json'), 'utf8')).weights as Record<string, { caps: number; hangs?: Record<string, number>; tails?: Record<string, number> }>;
const config = JSON.parse(readFileSync(at('config', 'showcase.json'), 'utf8')) as { windows: Record<string, unknown> };
const table = JSON.parse(readFileSync(at('tests', 'ui', 'words-middle-looks.json'), 'utf8')) as { looks: Record<string, { screen: string; moment: string; live?: boolean; kinds: string[]; under?: string[] }[]> };
/** The table of the groups: the lines and the picture that one hand lays as one stack or one pair on one plate (tests/ui/words-middle-groups.json). */
interface GroupRow { screen: string; on: string; with: string; as: string; laid_by: string; file: string; drawn_from: { icon?: string; role?: string } }
const together = JSON.parse(readFileSync(at('tests', 'ui', 'words-middle-groups.json'), 'utf8')) as { groups: GroupRow[] };
/** The table of the screens the door from outside opens with no ride, and whose reading stands for each (tests/ui/words-middle-road.json). */
const road = JSON.parse(readFileSync(at('tests', 'ui', 'words-middle-road.json'), 'utf8')) as { no_ride: { screen: string; stands: string }[] };
/** The faces of the frames as the kit's pictures tell them (src/ui/frame-faces.json, made by tests/ui/frame-faces.py). */
const frames = JSON.parse(readFileSync(at('src', 'ui', 'frame-faces.json'), 'utf8')).parts as Record<string, { size: number[]; top: number; foot: number }>;
/** A state of the styles that draws a part's own picture through a filter (src/data/ui/styles.json): a row that cannot be used is drawn so. */
const FILTERED = Object.entries(JSON.parse(readFileSync(at('src', 'data', 'ui', 'styles.json'), 'utf8')).states as Record<string, unknown>).find(([, row]) => typeof (row as { filter?: unknown } | null)?.filter === 'string')![0];
const underShade = JSON.parse(readFileSync(at('tests', 'ui', 'words-middle-looks-shade.json'), 'utf8')) as { looks: Record<string, { screen: string; moment: string; live?: boolean }[]> };

interface Row { text: string; part: string; judged: boolean; off: boolean; down: number; block: boolean; stacked: boolean; shade: boolean; judgedAcross: boolean; offAcross: boolean; across: number; place: string; group?: { as: string; with: string[] } | null }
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
const rowsOf = (things: Parameters<typeof look>[0]): { rows: Row[]; aside: Record<string, number>; dim: Record<string, number> } => judge(look(things), register, edges);
const MIDDLE = BOX.y + BOX.height / 2;
/** A shade: a filled shape that is no piece, part seen through, over the whole window. */
const SHADE = { kind: 'rect', rect: { x: 0, y: 0, width: WINDOW.w, height: WINDOW.h }, fill: { color: 0, alpha: 0.5 }, alpha: 1 };
const asideOf = (aside: Record<string, number>): number => Object.values(aside).reduce((a, b) => a + b, 0);
const BODY = 14;
/** The rows of the bar of a figure with a thin foot, and the rows a round letter runs under the line of its word. */
const BAR = 3;
const OVER = 2;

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

  it('a picture of the game over the lines of a plate that the table names a group for its screen ends the room of the lines, where on a plate it does not name the lines are read on the whole face', () => {
    // A picture of the game is no piece of the kit: the page tells it as `art`.
    const art = { kind: 'rect', rect: { x: 280, y: BOX.y + 4, width: 40, height: 16 }, art: true, alpha: 1 };
    const room = (art.rect.y + art.rect.height + BOX.y + BOX.height) / 2;
    const lines = word('ABC DEF', room - BODY, room + BODY);
    const block = { ...lines, item: { ...lines.item, lines: 2, told: ['ABC', 'DEF'] } };
    const named = judge(look([piece(PLATE, BOX), art, block]), register, edges, null, [PLATE]).rows as Row[];
    expect(named.map((r) => [r.stacked, r.judged, r.off, r.down])).toEqual([[true, true, false, 0]]);
    const other = judge(look([piece(PLATE, BOX), art, block]), register, edges, null, []).rows as Row[];
    expect(other.map((r) => [r.stacked, r.judged, r.off])).toEqual([[false, true, true]]);
    expect(other[0]!.down).toBeGreaterThan(OFF);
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

  // THE LINE OF A LETTER WITH A THIN FOOT (MEASURED on the built page, the computer's window, the level 1 ride at step 10285: the lone "7" of the HUD's dark pill, its
  // ink read on rows 68 to 90 and its line on row 73, the foot of its bar: the last row with the share of its fullest row's ink that the measure asks is the bar's, for
  // the stem under it is thin; its body was read from 68 to 74 and the word said to stand 7.5 px high, where "194" beside it, of the same face and rows, read 0.5).
  // The measure reads the FOOT of the ink too (the last row with the share of ink that the capitals' top is read by), and where the foot, less what the face's table
  // says the word's letters hang under the line (src/ui/face-ink.json `hangs`, `tails`), stands more than a share of a capital's height under the line as read, the
  // line is there.
  const thin = (made: ReturnType<typeof word>, foot = made.ink.ink[3]!) => ({ ...made, ink: { ...made.ink, base: made.ink.cap + BAR, foot } });
  it('a figure with a thin foot, its line read at the foot of its bar, stands on the line its ink ends at: about the middle of its plate it is not off', () => {
    const things = [piece(PLATE, BOX), thin(word('7', MIDDLE - BODY / 2, MIDDLE + BODY / 2))];
    expect(judge(look(things), register, edges, faces).rows.map((r: Row) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('such a figure that stands off the middle of its plate is off, by where its ink ends', () => {
    const by = OFF + 1;
    const things = [piece(PLATE, BOX), thin(word('7', MIDDLE - BODY / 2 + by, MIDDLE + BODY / 2 + by))];
    expect(judge(look(things), register, edges, faces).rows.map((r: Row) => [r.judged, r.off, r.down])).toEqual([[true, true, by]]);
  }, LIMIT_MS);

  it('a word whose letters hang under its line keeps the line as read: the hang the table tells is taken from the foot of its ink', () => {
    const hang = Math.round(faces['700']!.hangs!['J']! * SIZE);
    expect(hang).toBeGreaterThan(OVER);
    const made = word('JAB', MIDDLE - BODY / 2, MIDDLE + BODY / 2, hang);
    const things = [piece(PLATE, BOX), { ...made, ink: { ...made.ink, foot: made.ink.ink[3]! } }];
    // With no hang told for its letters the same look is off: so the line under this one passes by the hang taken, and not by a hang too short to move the line.
    expect(judge(look(things), register, edges, { ...faces, '700': { ...faces['700']!, hangs: {} } }).rows.map((r: Row) => [r.judged, r.off])).toEqual([[true, true]]);
    expect(judge(look(things), register, edges, faces).rows.map((r: Row) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('a round letter that runs a row or two under the line of its word leaves the line as read', () => {
    const made = word('DEF', MIDDLE - BODY / 2, MIDDLE + BODY / 2, OVER);
    const things = [piece(PLATE, BOX), { ...made, ink: { ...made.ink, foot: made.ink.ink[3]! } }];
    expect(judge(look(things), register, edges, faces).rows.map((r: Row) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('ink of another thing far under the word, where the foot of its own ink is its line, leaves the line as read', () => {
    const made = word('SAVED', MIDDLE - BODY / 2, MIDDLE + BODY / 2, BODY);
    const things = [piece(PLATE, BOX), { ...made, ink: { ...made.ink, foot: made.ink.base } }];
    expect(judge(look(things), register, edges, faces).rows.map((r: Row) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('a look measured with no foot of the ink is judged by the line as read', () => {
    const made = word('7', MIDDLE - BODY / 2, MIDDLE + BODY / 2);
    const things = [piece(PLATE, BOX), { ...made, ink: { ...made.ink, base: made.ink.cap + BAR } }];
    expect(judge(look(things), register, edges, faces).rows.map((r: Row) => [r.judged, r.off, r.down])).toEqual([[true, true, -(BODY - BAR) / 2]]);
  }, LIMIT_MS);

  // ONE READING OF A WORD'S CAPITALS, ALONE OR IN ITS BLOCK (row O2130, the third piece): two words of one line each on a plate are judged together, and the first one's
  // body began where its ink began, with the stem, the flag or the edge of its treatment over its capitals, where the same word judged alone begins no higher than a
  // capital of its size and weight (the clause above). MEASURED on the built page, sideways phone, the Main Menu at Text 150: "LEVEL SELECT" over its line on the pale
  // button, the capitals' top read on row 545 alone and on row 544 in its block, the block 2.2 px over the middle by the one reading and 1.7 by the other.
  it('a stem or a flag over the capitals of the first of two words judged together is not counted either: the body of the block begins no higher than a capital of that word stands over its line', () => {
    const capitals = Math.round(faces['700']!.caps * SIZE) + 1;
    const [stem, gap] = [OFF * 3, 4];
    const head = MIDDLE - (capitals + gap + capitals) / 2;
    // The block's body about the middle, and a stem over the first word's capitals.
    const things = [piece(PLATE, BOX), word('Abl', head - stem, head + capitals), word('DEF', head + capitals + gap, head + capitals + gap + capitals)];
    const together = (rows: Row[]): [boolean, boolean, number][] => rows.filter((r) => r.block).map((r) => [r.judged, r.off, r.down]);
    expect(together(judge(look(things), register, edges).rows)).toEqual([[true, true, -stem / 2]]);
    expect(together(judge(look(things), register, edges, faces).rows)).toEqual([[true, false, 0]]);
    // The same word alone on the plate, its capitals where they stood in the block: read from the same row.
    const alone = judge(look([piece(PLATE, BOX), word('Abl', head - stem, head + capitals)]), register, edges, faces).rows.map((r: Row) => r.down);
    expect(alone).toEqual([head + capitals / 2 - MIDDLE]);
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

// A TOOLTIP OVER A ROW (floor reader 9's measure of Dec 10, 2026, 10:35 AM MT, Settings' Save with "Save code copied." shown, the sideways phone as the
// road shows it: the row "Save status" read 6.8 px low with its words in the middle; the ink the measure took for the row's was the tip's own word, inside
// the row's room). A thing drawn after a word that carries a word of its own is no part of the word's plate, however small: where it meets the word's ink
// as read, that ink is not the word's alone, or the word is hidden in part.
describe('the verdict of a word under a smaller thing drawn after it that carries a word of its own', () => {
  const plate = piece(PLATE, BOX);
  const abc = word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2);
  /** A tip: a thing smaller than the plate, drawn after the plate's word, and its own word in its middle. */
  const tip = (x: number) => {
    const box = { x, y: MIDDLE, width: 80, height: 40 };
    return [piece(PLATE, box), word('TIP', box.y + box.height / 2 - BODY / 2, box.y + box.height / 2 + BODY / 2, 0, box.x + 10, box.width - 20)] as const;
  };
  it('a word whose ink a thing drawn after it meets, where that thing carries a word of its own, is set aside as under a thing drawn over it, though the thing is smaller than its container', () => {
    const { rows, aside } = rowsOf([plate, abc, ...tip(abc.ink.ink[0]! + 40)]);
    expect(rows.filter((r) => r.text === 'ABC' && r.judged)).toEqual([]);
    expect(aside['under a thing drawn over them']).toBe(1);
  }, LIMIT_MS);
  it('the same thing clear of the word\'s ink, in its room alone, leaves the word judged as any other', () => {
    const { rows, aside } = rowsOf([plate, abc, ...tip(abc.ink.ink[2]! + 2)]);
    expect(rows.filter((r) => r.text === 'ABC' && r.judged).map((r) => r.off)).toEqual([false]);
    expect(aside['under a thing drawn over them'] ?? 0).toBe(0);
  }, LIMIT_MS);
  it('a smaller thing over the word\'s ink that carries no word of its own (a picture of the plate) leaves the word judged', () => {
    const { rows } = rowsOf([plate, abc, piece(PICTURE, { x: abc.ink.ink[0]! + 40, y: MIDDLE, width: 80, height: 40 })]);
    expect(rows.filter((r) => r.text === 'ABC' && r.judged).length).toBe(1);
  }, LIMIT_MS);
  it('a word that ends at the edge of such a thing is set aside too: what is read of it may not be the whole', () => {
    const { rows } = rowsOf([plate, abc, ...tip(abc.ink.ink[2]!)]);
    expect(rows.filter((r) => r.text === 'ABC' && r.judged)).toEqual([]);
  }, LIMIT_MS);
});

// A CONTAINER WHOSE OWN END IS HIDDEN (the keeper's row O2522, found by the second screens helper with this check: on the upright phone the price of the
// selected row behind a prompt read 5 px low where the prompt's frame lies over the row's foot, and 0 on the look whose prompt ends clear of the row;
// the same row box, the same ink). A word read by the paint alone, in the room a picture leaves, was read to the thing that hides the face's end.
describe('the verdict of a word on a container whose head or foot a thing drawn over it hides', () => {
  /** A picture at the plate's head, over the word; the room it leaves down to the plate's foot; and the word in the middle of that room. */
  const over = { x: 280, y: BOX.y + 4, width: 40, height: 12 };
  const room = (over.y + over.height + BOX.y + BOX.height) / 2;
  /** A thing larger than the plate, drawn after it, whose head lies over the plate's foot, under the word. */
  const cover = { x: 0, y: BOX.y + BOX.height - 10, width: WINDOW.w, height: BOX.height * 5 };
  /** The word as the page reads it: `face` is where the paint about it ends ([left, top, right, foot]); with none, the plate's whole face. */
  const read = (top: number, face?: number[]) => { const w = word('ABC', top, top + BODY); return face === undefined ? w : { ...w, ink: { ...w.ink, face } }; };
  /** The face as the paint is read under the cover: from the word down no further than the cover's head. */
  const footHidden = [BOX.x, BOX.y, BOX.x + BOX.width - 1, cover.y - 1];
  const verdict = (things: Parameters<typeof look>[0]) => { const { rows, aside } = rowsOf(things); return { rows: rows.map((r) => [r.stacked, r.judged, r.off]), aside }; };

  it('the same word with nothing over its plate is judged in the room the picture leaves, and is not off', () => {
    expect(verdict([piece(PLATE, BOX), piece(PICTURE, over), read(room - BODY / 2)])).toEqual({ rows: [[true, true, false]], aside: {} });
  }, LIMIT_MS);

  it('with the plate\'s foot hidden across the word it is set aside and counted by that reason, not judged on what is left of the face', () => {
    expect(verdict([piece(PLATE, BOX), piece(PICTURE, over), read(room - BODY / 2, footHidden), piece(PLATE, cover)])).toEqual({ rows: [[true, false, false]], aside: { [CUT_SAID]: 1 } });
  }, LIMIT_MS);

  it('with the plate\'s head hidden across the word, over a picture at the plate\'s foot, it is set aside by the same reason', () => {
    const under = { x: 280, y: BOX.y + BOX.height - 16, width: 40, height: 12 };
    const top = { x: 0, y: BOX.y + 10 - BOX.height * 5, width: WINDOW.w, height: BOX.height * 5 };
    const headHidden = [BOX.x, top.y + top.height, BOX.x + BOX.width - 1, BOX.y + BOX.height - 1];
    expect(verdict([piece(PLATE, BOX), piece(PICTURE, under), read((BOX.y + under.y) / 2 - BODY / 2, headHidden), piece(PLATE, top)])).toEqual({ rows: [[true, false, false]], aside: { [CUT_SAID]: 1 } });
  }, LIMIT_MS);

  it('a thing over the plate\'s foot beside the word\'s columns hides no end of its room: the word is judged as before', () => {
    const beside = { ...cover, width: 215 };
    expect(verdict([piece(PLATE, BOX), piece(PICTURE, over), read(room - BODY / 2), piece(PLATE, beside)])).toEqual({ rows: [[true, true, false]], aside: {} });
  }, LIMIT_MS);

  it('a word alone on its face keeps the reading by the plate\'s box under such a thing: it is judged, and in the plate\'s middle it is not off', () => {
    expect(verdict([piece(PLATE, BOX), read(MIDDLE - BODY / 2, footHidden), piece(PLATE, cover)])).toEqual({ rows: [[false, true, false]], aside: {} });
  }, LIMIT_MS);

  it('a word alone on its face that stands more than the rule allows off the plate\'s middle is off under such a thing too: nothing is set aside that has another reading', () => {
    const low = MIDDLE - BODY / 2 + OFF + 2;
    expect(verdict([piece(PLATE, BOX), read(low, footHidden), piece(PLATE, cover)])).toEqual({ rows: [[false, true, true]], aside: {} });
  }, LIMIT_MS);
});

// THE WORDS UNDER A SHADE (the lead's order of Dec 7, 2026, 7:43 PM MT: "GO ON with your next as you name it: the words under a shade (pause and confirm)"):
// a screen dimmed under a prompt keeps its words where they stood, and they are judged there as any other.
describe('the verdict of a word under a shade', () => {
  it('a word under a shade alone is judged as any other, and its row says that it stands under one', () => {
    const { rows } = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2), SHADE]);
    expect(rows.map((r) => [r.judged, r.off, r.down, r.shade])).toEqual([[true, false, 0, true]]);
    expect(rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2)]).rows.map((r) => r.shade)).toEqual([false]);
  }, LIMIT_MS);

  it('a word under a shade that stands more than the rule allows off the middle is off', () => {
    const by = OFF + 1;
    const { rows } = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2 + by, MIDDLE + BODY / 2 + by), SHADE]);
    expect(rows.map((r) => [r.judged, r.off, r.down, r.shade])).toEqual([[true, true, by, true]]);
  }, LIMIT_MS);

  it('a thing drawn after the shade over the ink of the word hides it in part: the word is set aside, however small the thing', () => {
    const over = { x: 240, y: MIDDLE, width: 20, height: 2 };
    const { rows, aside } = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2), SHADE, piece(PICTURE, over)]);
    expect(rows).toEqual([]);
    expect(asideOf(aside)).toBe(1);
  }, LIMIT_MS);

  it('a thing drawn after the shade over the head of the word is not met by the ink as read from under it: the word is set aside by where its capitals begin', () => {
    // The head of the word hidden: its ink is read from the row under the thing; a capital of its size and weight begins over that.
    const hidden = 4;
    const over = { x: 240, y: MIDDLE - BODY / 2, width: 20, height: hidden };
    const things = [piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2 + hidden, MIDDLE + BODY / 2), SHADE, piece(PICTURE, over)];
    const { rows, aside } = judge(look(things), register, edges, faces) as { rows: Row[]; aside: Record<string, number> };
    expect(rows).toEqual([]);
    expect(asideOf(aside)).toBe(1);
    // The same thing over the rows over the capitals hides nothing of the word.
    const clear = { ...over, y: MIDDLE - BODY / 2 - hidden * 2, height: hidden };
    const whole = [piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2), SHADE, piece(PICTURE, clear)];
    expect((judge(look(whole), register, edges, faces) as { rows: Row[] }).rows.map((r) => [r.judged, r.shade])).toEqual([[true, true]]);
  }, LIMIT_MS);

  it('a picture drawn after the shade under the word lies on the shade: it is no picture of the word\'s plate, where one drawn before the shade is', () => {
    // Under the room of the word, on its plate.
    const picture = { x: 280, y: BOX.y + BOX.height - 18, width: 40, height: 16 };
    const after = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2), SHADE, piece(PICTURE, picture)]).rows;
    expect(after.map((r) => [r.stacked, r.judged, r.off])).toEqual([[false, true, false]]);
    const before = rowsOf([piece(PLATE, BOX), piece(PICTURE, picture), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2), SHADE]).rows;
    expect(before.map((r) => [r.stacked, r.judged, r.off])).toEqual([[true, true, true]]);
  }, LIMIT_MS);

  it('a word under a shade whose ink is not found is set aside and counted, not judged', () => {
    const dim = word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2);
    const { rows, aside } = rowsOf([piece(PLATE, BOX), { item: dim.item, ink: { none: true } } as unknown as typeof dim, SHADE]);
    expect(rows).toEqual([]);
    expect(asideOf(aside)).toBe(1);
  }, LIMIT_MS);

  it('what is set aside under a shade is counted apart by its reason, and what is set aside under none is not', () => {
    const dimWord = word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2);
    const lost = rowsOf([piece(PLATE, BOX), { item: dimWord.item, ink: { none: true } } as unknown as typeof dimWord, SHADE]);
    expect(asideOf(lost.dim)).toBe(1);
    expect(Object.keys(lost.dim)).toEqual(Object.keys(lost.aside));
    const plain = rowsOf([piece(PLATE, BOX), { item: dimWord.item, ink: { none: true } } as unknown as typeof dimWord]);
    expect([asideOf(plain.aside), asideOf(plain.dim)]).toEqual([1, 0]);
    expect(asideOf(rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2), SHADE]).dim)).toBe(0);
  }, LIMIT_MS);

  it('a thing that is no shade over the word sets it aside, under a shade or not', () => {
    const cover = piece(PLATE, BOX);
    const solid = { kind: 'rect', rect: SHADE.rect, fill: { color: 0, alpha: 1 }, alpha: 1 };
    for (const things of [[cover], [SHADE, cover], [solid]]) {
      const { rows, aside } = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2), ...things]);
      expect(rows).toEqual([]);
      expect(asideOf(aside)).toBe(1);
    }
  }, LIMIT_MS);

  it('a plate whose edge only reaches into the room of the word, beside its ink, hides nothing: the word is judged', () => {
    // Larger than the word's plate, over the first columns of the word's room and none of its ink's, not over the room's middle.
    const beside = { x: 0, y: 0, width: 205, height: BOX.height * 5 };
    const { rows } = rowsOf([piece(PLATE, BOX), word('ABC', MIDDLE - BODY / 2, MIDDLE + BODY / 2), piece(PLATE, beside)]);
    expect(rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('the rows of a plate together are not judged where a word of the plate is hidden by a thing drawn over it: what is left is not the whole', () => {
    const gap = 4;
    const first = word('ABC', MIDDLE - gap / 2 - BODY, MIDDLE - gap / 2, 0, 120, 100);
    const second = word('DEF', MIDDLE + gap / 2, MIDDLE + gap / 2 + BODY, 0, 120, 100);
    const third = word('GHI', MIDDLE - BODY / 2, MIDDLE + BODY / 2, 0, 360, 100);
    expect(rowsOf([piece(PLATE, BOX), first, second, third, SHADE]).rows.filter((r) => r.judged).map((r) => r.block)).toEqual([true]);
    // A thing after the shade over the third word alone.
    const over = { x: 380, y: MIDDLE - BODY, width: 60, height: BODY * 2 };
    expect(rowsOf([piece(PLATE, BOX), first, second, third, SHADE, piece(PICTURE, over)]).rows.filter((r) => r.judged)).toEqual([]);
  }, LIMIT_MS);
  it('of two words side by side on a plate, the one under a picture is read in the room the picture leaves and the other on the face, each for itself', () => {
    const tall = { ...BOX, height: 80 };
    const middle = tall.y + tall.height / 2;
    // The picture over the word at the right alone; that word in the middle of the room under it, the word at the left on the middle of the plate.
    const picture = { x: 380, y: tall.y + 4, width: 60, height: 6 };
    const room = (picture.y + picture.height + tall.y + tall.height) / 2;
    const onTall = (made: ReturnType<typeof word>) => ({ item: made.item, ink: { ...made.ink, face: [tall.x, tall.y, tall.x + tall.width - 1, tall.y + tall.height - 1] } });
    const left = onTall(word('ABC', middle - BODY / 2, middle + BODY / 2, 0, 110, 140));
    const right = onTall(word('DEF', room - BODY / 2, room + BODY / 2, 0, 340, 140));
    const rows = rowsOf([piece(PLATE, tall), piece(PICTURE, picture), left, right]).rows;
    expect(rows.map((r) => [r.text, r.judged, r.stacked, r.off])).toEqual([['ABC', true, false, false], ['DEF', true, true, false]]);
    // Both under the picture (it runs over the two): one row, read as one in the room it leaves.
    const wide = { x: 130, y: tall.y + 4, width: 330, height: 6 };
    const one = rowsOf([piece(PLATE, tall), piece(PICTURE, wide), left, right]).rows;
    expect(one.map((r) => [r.judged, r.stacked])).toEqual([[true, true]]);
  }, LIMIT_MS);
});

// A FRAME THE KIT NAMES A PLATE (row O2142, the lead's order of Dec 9, 2026, 2:35 AM MT). The register's kind `frame` says how a part is laid (by slices, so
// that it may be as wide and as high as a look needs), not what it is to the words on it: a part the kit itself names a plate (the row of a list, the plate of
// a lesson, of a notice) is a plate to them. Before, a word on such a part was judged only where it stood alone on one line in a box no higher than a few times
// its ink; the rows of a list as high as the iPad and the phones lay them, and the rows with two lines, stood in no sum.
describe('the verdict of a word on a frame the kit names a plate', () => {
  /** A part laid by slices that the kit names a plate, and one it names no plate. */
  const NAMED = Object.keys(register).find((part) => register[part]!.kind === 'frame' && part.startsWith('plate.'))!;
  const OTHER = Object.keys(register).find((part) => register[part]!.kind === 'frame' && !part.startsWith('plate.'))!;
  const tall = { ...BOX, height: 120 };
  const middle = tall.y + tall.height / 2;
  const onTall = (made: ReturnType<typeof word>) => ({ item: made.item, ink: { ...made.ink, face: [tall.x, tall.y, tall.x + tall.width - 1, tall.y + tall.height - 1] } });

  it('a word alone on such a frame, many times as high as its ink, is judged on the face: in its middle it is not off', () => {
    const { rows } = rowsOf([piece(NAMED, tall), onTall(word('ABC', middle - BODY / 2, middle + BODY / 2))]);
    expect(rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('a word alone on such a frame that stands more than the rule allows over the middle is off, by as much', () => {
    const by = OFF + 1;
    const { rows } = rowsOf([piece(NAMED, tall), onTall(word('ABC', middle - BODY / 2 - by, middle + BODY / 2 - by))]);
    expect(rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, true, -by]]);
  }, LIMIT_MS);

  it('two lines on such a frame are judged together, from the first capitals top to the last line, and not each alone', () => {
    const gap = 4;
    const first = onTall(word('ABC', middle - gap / 2 - BODY, middle - gap / 2));
    const second = onTall(word('DEF', middle + gap / 2, middle + gap / 2 + BODY));
    const { rows } = rowsOf([piece(NAMED, tall), first, second]);
    expect(rows.filter((r) => r.judged).map((r) => [r.block, r.off, r.down])).toEqual([[true, false, 0]]);
    expect(rows.filter((r) => !r.judged).length).toBe(2);
  }, LIMIT_MS);

  it('two lines on such a frame that holds a plate of the kit too (a bar under them, a button beside them) are not judged together: it is a panel of several things', () => {
    const gap = 4;
    const first = onTall(word('ABC', middle - gap / 2 - BODY, middle - gap / 2));
    const second = onTall(word('DEF', middle + gap / 2, middle + gap / 2 + BODY));
    const under = { x: 200, y: tall.y + tall.height - 24, width: 200, height: 16 };
    const beside = { x: tall.x + tall.width - 60, y: tall.y + 20, width: 40, height: 30 };
    for (const plate of [under, beside]) {
      const { rows, aside } = rowsOf([piece(NAMED, tall), piece(PLATE, plate), first, second]);
      expect(rows.filter((r) => r.judged), JSON.stringify(plate)).toEqual([]);
      expect(asideOf(aside), JSON.stringify(plate)).toBe(3);
    }
    // A picture of the kit on it is no plate: the lines are judged together.
    expect(rowsOf([piece(NAMED, tall), piece(PICTURE, beside), first, second]).rows.filter((r) => r.judged).map((r) => r.block)).toEqual([true]);
  }, LIMIT_MS);

  it('one line on such a frame over a plate of the kit that stands clear under it (the label of a key over its button) is not judged against the whole face: it is a panel; beside the plate on its own rows it is judged', () => {
    const top = tall.y + 10;
    const label = onTall(word('ABC', top, top + BODY, 0, 120, 100));
    const under = { x: 300, y: top + BODY + 20, width: 160, height: 40 };
    const over = rowsOf([piece(NAMED, tall), piece(PLATE, under), label]);
    expect(over.rows.filter((r) => r.judged)).toEqual([]);
    expect(asideOf(over.aside)).toBe(1);
    // The same plate on the rows of the word (a label beside its slider): one line of the frame, judged on its face.
    const mid = onTall(word('ABC', middle - BODY / 2, middle + BODY / 2, 0, 120, 100));
    const beside = { x: 300, y: middle - 20, width: 160, height: 40 };
    expect(rowsOf([piece(NAMED, tall), piece(PLATE, beside), mid]).rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
    // A picture of the kit clear under the word is no plate: the word is read in the room it leaves or on the face, and judged.
    expect(rowsOf([piece(NAMED, tall), piece(PICTURE, under), label]).rows.filter((r) => r.judged).length).toBe(1);
  }, LIMIT_MS);

  it('a line of several on such a frame that holds a plate of the kit too is not judged across, though it is set in the middle of its room: it stands in a column of the panel', () => {
    // Two lines set in the middle of a column at the right of the frame, a plate of the kit at its left; and the same two with a picture there, where each is judged across.
    const first = onTall(word('ABC', middle - 2 - BODY, middle - 2, 0, 340, 140));
    const second = onTall(word('DEF', middle + 2, middle + 2 + BODY, 0, 340, 140));
    const left = { x: tall.x + 20, y: tall.y + 20, width: 120, height: 30 };
    expect(rowsOf([piece(NAMED, tall), piece(PLATE, left), first, second]).rows.filter((r) => r.judgedAcross)).toEqual([]);
    expect(rowsOf([piece(NAMED, tall), piece(PICTURE, left), first, second]).rows.filter((r) => r.judgedAcross).length).toBe(2);
  }, LIMIT_MS);

  it('two lines under a picture on such a frame are judged together in the room the picture leaves, as a word under a picture is, and not against the whole face', () => {
    const picture = { x: 280, y: tall.y + 4, width: 40, height: 20 };
    const room = (picture.y + picture.height + tall.y + tall.height) / 2;
    const gap = 4;
    const lines = (at: number): ReturnType<typeof onTall>[] => [onTall(word('ABC', at - gap / 2 - BODY, at - gap / 2)), onTall(word('DEF', at + gap / 2, at + gap / 2 + BODY))];
    const inRoom = rowsOf([piece(NAMED, tall), piece(PICTURE, picture), ...lines(room)]).rows.filter((r) => r.judged);
    expect(inRoom.map((r) => [r.block, r.stacked, r.off, r.down])).toEqual([[true, true, false, 0]]);
    const onFace = rowsOf([piece(NAMED, tall), piece(PICTURE, picture), ...lines(middle)]).rows.filter((r) => r.judged);
    expect(onFace.map((r) => [r.block, r.stacked, r.off, r.down])).toEqual([[true, true, true, middle - room]]);
  }, LIMIT_MS);

  it('a word alone on a frame the kit names no plate, many times as high as its ink, is set aside as before', () => {
    // The part the search found stands in the register: a frame, and one the kit names no plate. With none found the lines under this one would pass on no frame.
    expect([register[OTHER]?.kind, OTHER?.startsWith('plate.')]).toEqual(['frame', false]);
    const { rows, aside } = rowsOf([piece(OTHER, tall), onTall(word('ABC', middle - BODY / 2, middle + BODY / 2))]);
    expect(rows.filter((r) => r.judged)).toEqual([]);
    expect(asideOf(aside)).toBe(1);
  }, LIMIT_MS);
});

// THE FACE OF A FRAME AS THE KIT TELLS IT (row O2349). The page's walk from a word finds the face's end where the paint steps. A frame drawn in a state's look
// that darkens it (a row that cannot be used) steps less at the inner edge of its band than the walk asks, and the walk runs on into the band. MEASURED on the
// built page of ff0ea0e7, Dec 9, 2026 (upright phone, Settings, Text 125): on the darkened row of the screen shake the walk read the face 3 px in from the box,
// on every lit row 8, where the kit's picture tells 8 of both; the label and the value over the knob, laid in the middle of the room between the face and the
// knob, were read 3 px too low and called off. The kit's table of the frames' faces (src/ui/frame-faces.json, made from the pictures as the walk walks them)
// is handed to the judge (`frames`): a walk that ran past the face the table tells is held to it. No tolerance moves: a walk that stopped inside the face stands.
describe('the face of a frame the kit tells, under a word (row O2349)', () => {
  /** A frame the kit names a plate whose face the table tells, a made scale of its band, and a tall box of it. */
  const TOLD = Object.keys(frames).find((part) => register[part]?.kind === 'frame' && part.startsWith('plate.'))!;
  const PT = 4;
  const tall = { ...BOX, height: 160 };
  const framed = (state?: string) => ({ kind: 'rect', rect: tall, piece: { part: TOLD, pt: PT, ...(state !== undefined ? { state } : {}) }, alpha: 1 });
  /** The face as the composer lays it (src/ui/strip-words.ts `frameRows` of the part as laid): its first row and its last. */
  const faceOf = (part: string, pt: number, rect: typeof BOX, state?: string): { top: number; foot: number } => {
    const piece = { part, pt, ...(state !== undefined ? { state } : {}) };
    const rows = frameRows(lay(COMMITTED, piece, rect), rect)!;
    return { top: Math.round(rows.top), foot: Math.round(rows.foot) - 1 };
  };
  /** A picture of the kit under the word, across its columns: the word is read in the room it leaves, by the paint alone (the ruling (C)). */
  const under = { x: 220, y: tall.y + 110, width: 160, height: 20 };
  /** A word whose capitals' body stands in the middle between the row `top` and the picture, its walk having stopped at the row `read`. */
  const over = (top: number, read: number) => {
    const middle = (top + under.y) / 2;
    const made = word('ABC', middle - BODY / 2, middle + BODY / 2);
    return { item: made.item, ink: { ...made.ink, face: [tall.x, read, tall.x + tall.width - 1, tall.y + tall.height - 1] } };
  };
  const read = (things: Parameters<typeof look>[0], table: typeof frames | null): Row[] => (judge(look(things), register, edges, null, [], [], table) as { rows: Row[] }).rows.filter((r) => r.judged);

  it('the judge tells the face of a frame as the composer lays it, its first row and its last, of every part of the table, lit or in a state of the styles', () => {
    let told = 0;
    for (const part of Object.keys(frames)) for (const pt of [1, 2, PT]) for (const rect of [tall, { x: 7, y: 13.5, width: 300, height: 90 }]) for (const state of [undefined, FILTERED]) {
      const piece = { part, pt, ...(state !== undefined ? { state } : {}) };
      expect(toldFace(piece, rect, register, frames), `${part} ${pt} ${state ?? ''}`).toEqual(faceOf(part, pt, rect, state));
      told += 1;
    }
    expect(told).toBeGreaterThan(0);
    expect(toldFace({ part: PLATE, pt: PT }, tall, register, frames)).toBeNull();
  }, LIMIT_MS);

  it('a word over a picture on such a frame whose walk ran past the face into the band is read against the face the kit tells: in the middle of its room it is not off', () => {
    const face = faceOf(TOLD, PT, tall);
    const past = face.top - tall.y;
    expect(past / 2).toBeGreaterThan(OFF);
    const things = [framed(FILTERED), piece(PICTURE, under), over(face.top, tall.y)];
    expect(read(things, frames).map((r) => [r.stacked, r.off, r.down])).toEqual([[true, false, 0]]);
    // With no table handed, the walk alone: the same word is read too low by half of what the walk ran past, as before.
    expect(read(things, null).map((r) => [r.stacked, r.off, r.down])).toEqual([[true, true, past / 2]]);
  }, LIMIT_MS);

  it('a walk that stopped inside the face the kit tells stands: the word is read against where it stopped, with the table as without', () => {
    const face = faceOf(TOLD, PT, tall);
    const inside = face.top + 2 * (OFF + 1);
    const things = [framed(), piece(PICTURE, under), over(inside, inside)];
    expect(read(things, frames).map((r) => [r.stacked, r.off, r.down])).toEqual([[true, false, 0]]);
    expect(read(things, null).map((r) => [r.stacked, r.off, r.down])).toEqual([[true, false, 0]]);
    // A word laid by the face the kit tells, its walk stopped that far inside it, is off by half of it, too high: no reading is moved toward the table.
    const high = [framed(), piece(PICTURE, under), over(face.top, inside)];
    expect(read(high, frames).map((r) => [r.off, r.down])).toEqual([[true, -(OFF + 1)]]);
  }, LIMIT_MS);
});

// THE LINE OF WORDS SIDE BY SIDE (row O2349). The body of a row of words runs from the highest capitals' top to the lowest line the letters stand on ("a tail
// or a comma under the line is not counted"). Before, the line was taken of the words whose INK ends lowest: beside a larger word, a smaller one with a tail
// under its line (a bracket, a comma) ended lowest, and its higher line was read as the row's. MEASURED on the kept looks of the built page (upright phone,
// Settings, Text 100): the label of the screen shake beside its value in brackets was read with the value's line, 4 px over the label's.
describe('the line of words side by side on a plate (row O2349)', () => {
  it('a tail under the smaller of two words side by side does not make its line the row\'s: the body runs from the higher capitals to the lower line', () => {
    const [large, little, tail] = [24, 12, 10];
    expect(tail - (large - little) / 2).toBeGreaterThan(OFF);
    const left = word('ABC', MIDDLE - large / 2, MIDDLE + large / 2, 0, 110, 140);
    const right = word('(de)', MIDDLE - little / 2, MIDDLE + little / 2, tail, 340, 140);
    const { rows } = rowsOf([piece(PLATE, BOX), left, right]);
    expect(rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);
});

// THE LINES AND THEIR PICTURE AS ONE GROUP (the lead's ruling of Dec 9, 2026, 6:47 AM MT on QUESTION 1 of row O2142: "The lines and a picture that stands over
// them, or beside one of them and taller, are ONE GROUP, and the group is what stands in the middle"; "(a) a group is formed only where one binder lays the
// picture and the lines as one stack or one pair on ONE plate; nearness alone makes no group; (b) the table names each group as a group, so a reader sees which
// words are judged so; (c) the judge reads every group ONE way; (d) what the group reading still leaves off stays off in the table, not set aside, no tolerance
// moved"). The table is tests/ui/words-middle-groups.json; the judge is handed its rows for the look's screen (`together`). Before, by the letter of the rule,
// the lines under a picture were read in the room the picture leaves, and the lines beside a taller picture against the whole face, the picture not counted.
describe('the verdict of the lines on a plate of the kit, read as on a frame the kit names a plate (row O2278)', () => {
  const tall = { ...BOX, height: 120 };
  const middle = tall.y + tall.height / 2;
  const onTall = (made: ReturnType<typeof word>) => ({ item: made.item, ink: { ...made.ink, face: [tall.x, tall.y, tall.x + tall.width - 1, tall.y + tall.height - 1] } });
  const gap = 4;
  const lines = (at: number): ReturnType<typeof onTall>[] => [onTall(word('ABC', at - gap / 2 - BODY, at - gap / 2)), onTall(word('DEF', at + gap / 2, at + gap / 2 + BODY))];

  it('two lines under a picture on a plate of the kit are judged together in the room the picture leaves, and not against the whole face', () => {
    const picture = { x: 280, y: tall.y + 4, width: 40, height: 20 };
    const room = (picture.y + picture.height + tall.y + tall.height) / 2;
    const inRoom = rowsOf([piece(PLATE, tall), piece(PICTURE, picture), ...lines(room)]).rows.filter((r) => r.judged);
    expect(inRoom.map((r) => [r.block, r.stacked, r.off, r.down])).toEqual([[true, true, false, 0]]);
    const onFace = rowsOf([piece(PLATE, tall), piece(PICTURE, picture), ...lines(middle)]).rows.filter((r) => r.judged);
    expect(onFace.map((r) => [r.block, r.stacked, r.off, r.down])).toEqual([[true, true, true, middle - room]]);
  }, LIMIT_MS);

  it('two lines on a plate of the kit that holds a plate of the kit too (a bar under them, a button beside them) are not judged together: it is a panel of several things', () => {
    const under = { x: 200, y: tall.y + tall.height - 24, width: 200, height: 16 };
    const beside = { x: tall.x + tall.width - 60, y: tall.y + 20, width: 40, height: 30 };
    for (const plate of [under, beside]) {
      const { rows, aside } = rowsOf([piece(PLATE, tall), piece(PLATE, plate), ...lines(middle)]);
      expect(rows.filter((r) => r.judged), JSON.stringify(plate)).toEqual([]);
      expect(asideOf(aside), JSON.stringify(plate)).toBe(3);
    }
    // A picture of the kit on it is no plate: the lines are judged together.
    expect(rowsOf([piece(PLATE, tall), piece(PICTURE, beside), ...lines(middle)]).rows.filter((r) => r.judged).map((r) => r.block)).toEqual([true]);
  }, LIMIT_MS);

  it('one line on a plate of the kit over a plate of the kit that stands clear under it is not judged against the whole face: it is a panel; beside the plate on its own rows it is judged', () => {
    const top = tall.y + 10;
    const label = onTall(word('ABC', top, top + BODY, 0, 120, 100));
    const under = { x: 300, y: top + BODY + 20, width: 160, height: 40 };
    const over = rowsOf([piece(PLATE, tall), piece(PLATE, under), label]);
    expect(over.rows.filter((r) => r.judged)).toEqual([]);
    expect(asideOf(over.aside)).toBe(1);
    const mid = onTall(word('ABC', middle - BODY / 2, middle + BODY / 2, 0, 120, 100));
    const beside = { x: 300, y: middle - 20, width: 160, height: 40 };
    expect(rowsOf([piece(PLATE, tall), piece(PLATE, beside), mid]).rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('a line of several on a plate of the kit that holds a plate of the kit too is not judged across: it stands in a column of the panel', () => {
    const first = onTall(word('ABC', middle - 2 - BODY, middle - 2, 0, 340, 140));
    const second = onTall(word('DEF', middle + 2, middle + 2 + BODY, 0, 340, 140));
    const left = { x: tall.x + 20, y: tall.y + 20, width: 120, height: 30 };
    expect(rowsOf([piece(PLATE, tall), piece(PLATE, left), first, second]).rows.filter((r) => r.judgedAcross)).toEqual([]);
    expect(rowsOf([piece(PLATE, tall), piece(PICTURE, left), first, second]).rows.filter((r) => r.judgedAcross).length).toBe(2);
  }, LIMIT_MS);
});

describe('the verdict of the lines and their picture as one group', () => {
  const NAMED = Object.keys(register).find((part) => register[part]!.kind === 'frame' && part.startsWith('plate.'))!;
  const ANOTHER = Object.keys(register).filter((part) => part.startsWith('icon.'))[1]!;
  const high = { ...BOX, height: 200 };
  const middle = high.y + high.height / 2;
  const whole = [high.x, high.y, high.x + high.width - 1, high.y + high.height - 1];
  const onHigh = (made: ReturnType<typeof word>, face = whole) => ({ item: made.item, ink: { ...made.ink, face } });
  type Named = { on: string; with: string; as: string }[];
  const STACK: Named = [{ on: NAMED, with: PICTURE, as: 'stack' }];
  const PAIR: Named = [{ on: NAMED, with: PICTURE, as: 'pair' }];
  const judgedOf = (things: Parameters<typeof look>[0], named: Named): Row[] => (judge(look(things), register, edges, null, [], named) as { rows: Row[] }).rows.filter((r) => r.judged && r.block);
  const TALL = 40;
  const GAP = 6;
  const BETWEEN = 4;
  /** A picture over two lines, its head at `head`; the group runs `STACK_HIGH` rows, to the last line. */
  const STACK_HIGH = TALL + GAP + BODY + BETWEEN + BODY;
  const stack = (head: number, face = whole, picture = PICTURE) => {
    const first = head + TALL + GAP;
    return [piece(picture, { x: 280, y: head, width: 40, height: TALL }), onHigh(word('ABC', first, first + BODY), face), onHigh(word('DEF', first + BODY + BETWEEN, first + BODY + BETWEEN + BODY), face)];
  };
  /** A line over a line that has a taller picture beside it, the first line's capitals at `head`; the group runs `PAIR_HIGH` rows, to the picture's foot. */
  const PAIR_HIGH = BODY + GAP + TALL;
  const pair = (head: number, face = whole, at = { x: 400, width: 60 }, tall = TALL) => {
    const top = head + BODY + GAP;
    const second = top + (TALL - BODY) / 2;
    return [piece(PICTURE, { ...at, y: top - (tall - TALL) / 2, height: tall }), onHigh(word('ABC', head, head + BODY, 0, 120, 200), face), onHigh(word('DEF', second, second + BODY, 0, 300, 100), face)];
  };

  it('a picture over two lines that the table names one stack on the plate: the group, from the picture\'s head to the last line, in the middle of the face is not off, and its row names it a group', () => {
    const rows = judgedOf([piece(NAMED, high), ...stack(middle - STACK_HIGH / 2)], STACK);
    expect(rows.map((r) => [r.off, r.down, r.group?.as, r.group?.with])).toEqual([[false, 0, 'stack', [PICTURE]]]);
  }, LIMIT_MS);

  it('such a stack more than the rule allows over the middle is off, by as much, and is not set aside; as far as the rule allows, and no further, it is not off', () => {
    const by = OFF + 1;
    expect(judgedOf([piece(NAMED, high), ...stack(middle - STACK_HIGH / 2 - by)], STACK).map((r) => [r.off, r.down, r.group?.as])).toEqual([[true, -by, 'stack']]);
    expect(judgedOf([piece(NAMED, high), ...stack(middle - STACK_HIGH / 2 - OFF)], STACK).map((r) => [r.off, r.down, r.group?.as])).toEqual([[false, -OFF, 'stack']]);
  }, LIMIT_MS);

  it('a line over a line with a taller picture beside it that the table names one pair on the plate: the group, from the first capitals to the picture\'s foot, in the middle of the face is not off; more than the rule allows under it, it is off by as much', () => {
    expect(judgedOf([piece(NAMED, high), ...pair(middle - PAIR_HIGH / 2)], PAIR).map((r) => [r.off, r.down, r.group?.as, r.group?.with])).toEqual([[false, 0, 'pair', [PICTURE]]]);
    const by = OFF + 1;
    expect(judgedOf([piece(NAMED, high), ...pair(middle - PAIR_HIGH / 2 + by)], PAIR).map((r) => [r.off, r.down, r.group?.as])).toEqual([[true, by, 'pair']]);
  }, LIMIT_MS);

  it('nearness alone makes no group: the same picture and lines that no row of the table names for the plate are read as before, by the letter', () => {
    const things = { stack: [piece(NAMED, high), ...stack(middle - STACK_HIGH / 2)], pair: [piece(NAMED, high), ...pair(middle - PAIR_HIGH / 2)] };
    const letter = { stack: judgedOf(things.stack, []), pair: judgedOf(things.pair, []) };
    // By the letter: the lines under the picture in the room it leaves, the lines beside the picture against the whole face; both off, neither a group.
    expect(letter.stack.map((r) => [r.stacked, r.off, r.group ?? null])).toEqual([[true, true, null]]);
    expect(letter.pair.map((r) => [r.stacked, r.off, r.group ?? null])).toEqual([[false, true, null]]);
    const others: Named[] = [
      [{ on: NAMED, with: ANOTHER, as: 'stack' }, { on: NAMED, with: ANOTHER, as: 'pair' }],
      [{ on: PLATE, with: PICTURE, as: 'stack' }, { on: PLATE, with: PICTURE, as: 'pair' }],
    ];
    for (const named of others) for (const kind of ['stack', 'pair'] as const) {
      expect(judgedOf(things[kind], named).map((r) => [r.off, r.down, r.group ?? null]), `${kind} ${JSON.stringify(named)}`).toEqual(letter[kind].map((r) => [r.off, r.down, null]));
    }
    // A picture the table names a stack that stands beside a line, and one it names a pair that stands over the lines, are not laid as the table says: no group.
    expect(judgedOf(things.pair, STACK).map((r) => [r.down, r.group ?? null])).toEqual(letter.pair.map((r) => [r.down, null]));
    expect(judgedOf(things.stack, PAIR).map((r) => [r.down, r.group ?? null])).toEqual(letter.stack.map((r) => [r.down, null]));
  }, LIMIT_MS);

  it('a picture the table names a pair makes none where its middle stands off the plate, where it stands on the rows of two lines, and where it is no taller than its line', () => {
    const head = middle - PAIR_HIGH / 2;
    const letter = judgedOf([piece(NAMED, high), ...pair(head)], []).map((r) => [r.down, null]);
    const off = { x: high.x + high.width - 20, width: 60 };
    expect(judgedOf([piece(NAMED, high), ...pair(head, whole, off)], PAIR).map((r) => [r.down, r.group ?? null]), 'off the plate').toEqual(letter);
    expect(judgedOf([piece(NAMED, high), ...pair(head, whole, undefined, TALL * 3)], PAIR).map((r) => [r.down, r.group ?? null]), 'on two lines').toEqual(letter);
    expect(judgedOf([piece(NAMED, high), ...pair(head, whole, undefined, BODY)], PAIR).map((r) => [r.down, r.group ?? null]), 'no taller').toEqual(letter);
  }, LIMIT_MS);

  it('every group is read ONE way, a stack as a pair: its body against the face by the paint and by the box, off only where both say so in one direction, its figure the least', () => {
    // A face whose paint begins `rim` rows under the box's top: its middle by the paint stands half of that under its middle by the box.
    const rim = 6;
    const face = [high.x, high.y + rim, high.x + high.width - 1, high.y + high.height - 1];
    const far = OFF + 2;
    for (const [named, lay, tall] of [[STACK, stack, STACK_HIGH], [PAIR, pair, PAIR_HIGH]] as const) {
      const read = (bodyMiddle: number) => judgedOf([piece(NAMED, high), ...lay(bodyMiddle - tall / 2, face)], named).map((r) => [r.off, r.down]);
      // On the middle by the box (over it by the paint), on the middle by the paint (under it by the box): the readings do not agree that it is off.
      expect(read(middle), named[0]!.as).toEqual([[false, 0]]);
      expect(read(middle + rim / 2), named[0]!.as).toEqual([[false, 0]]);
      // Over both, and under both: off by the lesser.
      expect(read(middle - far), named[0]!.as).toEqual([[true, -far]]);
      expect(read(middle + rim / 2 + far), named[0]!.as).toEqual([[true, far]]);
    }
  }, LIMIT_MS);

  it('where the page\'s walk up from the first line stops at the group\'s own picture, the plate\'s edge stands for the face\'s: a stack under the middle is off, by as much', () => {
    const by = OFF + 1;
    const head = middle - STACK_HIGH / 2 + by;
    const under = [high.x, head + TALL, high.x + high.width - 1, high.y + high.height - 1];
    expect(judgedOf([piece(NAMED, high), ...stack(head, under)], STACK).map((r) => [r.off, r.down])).toEqual([[true, by]]);
  }, LIMIT_MS);

  it('ONE line under a picture the table names is no group: it is read in the room the picture leaves, as before (the ruling (C))', () => {
    const picture = { x: 280, y: high.y + 20, width: 40, height: TALL };
    const room = (picture.y + TALL + high.y + high.height) / 2;
    const { rows } = judge(look([piece(NAMED, high), piece(PICTURE, picture), onHigh(word('ABC', room - BODY / 2, room + BODY / 2))]), register, edges, null, [], STACK) as { rows: Row[] };
    expect(rows.filter((r) => r.judged).map((r) => [r.stacked, r.off, r.down, r.group ?? null])).toEqual([[true, false, 0, null]]);
  }, LIMIT_MS);
});

// A WORD BESIDE A PICTURE OVER A WORD (row O2142): a row's name at its left, its price under its pips at its right. The price stands in the room the pips
// leave (ruling (C)), so its ink need share no row, or under half its rows, with the name's: the two are still side by side, the name beside the pips and the
// price as one, and no two lines of a plate. Before, such a pair that shared under half its rows was read as two lines taken together, which neither is.
describe('the verdict of a word beside a picture over a word', () => {
  const tall = { ...BOX, height: 120 };
  const middle = tall.y + tall.height / 2;
  const onTall = (made: ReturnType<typeof word>) => ({ item: made.item, ink: { ...made.ink, face: [tall.x, tall.y, tall.x + tall.width - 1, tall.y + tall.height - 1] } });
  // The picture over the word at the right alone; that word in the middle of the room under it, sharing no row with the word at the left on the middle of the plate.
  const picture = { x: 380, y: tall.y + 20, width: 60, height: 12 };
  const room = (picture.y + picture.height + tall.y + tall.height) / 2;
  const left = (by = 0): ReturnType<typeof onTall> => onTall(word('ABC', middle - BODY / 2 - by, middle + BODY / 2 - by, 0, 110, 140));
  const right = (by = 0): ReturnType<typeof onTall> => onTall(word('DEF', room - BODY / 2 - by, room + BODY / 2 - by, 0, 340, 140));

  it('the two share no row, as made here', () => {
    expect(left().ink.ink[3]).toBeLessThan(right().ink.ink[1]);
  }, LIMIT_MS);

  it('each is read for itself: the word beside on the face, the word under the picture in the room the picture leaves', () => {
    const rows = rowsOf([piece(PLATE, tall), piece(PICTURE, picture), left(), right()]).rows;
    expect(rows.map((r) => [r.text, r.judged, r.block, r.stacked, r.off, r.down])).toEqual([['ABC', true, false, false, false, 0], ['DEF', true, false, true, false, 0]]);
  }, LIMIT_MS);

  it('the word beside that stands more than the rule allows over the middle of the face is off, and the word under the picture is not', () => {
    const by = OFF + 1;
    const rows = rowsOf([piece(PLATE, tall), piece(PICTURE, picture), left(by), right()]).rows;
    expect(rows.map((r) => [r.text, r.judged, r.off, r.down])).toEqual([['ABC', true, true, -by], ['DEF', true, false, 0]]);
  }, LIMIT_MS);

  it('the word under the picture that stands more than the rule allows over the middle of its room is off, and the word beside is not', () => {
    const by = OFF + 1;
    const rows = rowsOf([piece(PLATE, tall), piece(PICTURE, picture), left(), right(by)]).rows;
    expect(rows.map((r) => [r.text, r.judged, r.off, r.down])).toEqual([['ABC', true, false, 0], ['DEF', true, true, -by]]);
  }, LIMIT_MS);

  it('on a frame the kit names a plate the two are read so too', () => {
    const named = Object.keys(register).find((part) => register[part]!.kind === 'frame' && part.startsWith('plate.'))!;
    const rows = rowsOf([piece(named, tall), piece(PICTURE, picture), left(), right()]).rows;
    expect(rows.map((r) => [r.text, r.judged, r.stacked, r.off])).toEqual([['ABC', true, false, false], ['DEF', true, true, false]]);
  }, LIMIT_MS);

  it('a word beside a plate of the kit that stands under another word (a value beside its slider, the label over the slider) is no word beside a picture: on a frame the kit names a plate the row is a panel, and neither is judged', () => {
    const named = Object.keys(register).find((part) => register[part]!.kind === 'frame' && part.startsWith('plate.'))!;
    const label = onTall(word('ABC', tall.y + 8, tall.y + 8 + BODY, 0, 110, 140));
    const slider = { x: 110, y: tall.y + 70, width: 160, height: 16 };
    const value = onTall(word('DEF', slider.y + 1, slider.y + 1 + BODY, 0, 340, 140));
    const { rows, aside } = rowsOf([piece(named, tall), piece(PLATE, slider), label, value]);
    expect(rows.filter((r) => r.judged).map((r) => [r.text, r.down])).toEqual([]);
    expect(asideOf(aside)).toBeGreaterThanOrEqual(2);
  }, LIMIT_MS);

  it('with no picture over either, two words that share no row are two lines of the plate, judged together as before', () => {
    const rows = rowsOf([piece(PLATE, tall), left(), right()]).rows;
    expect(rows.filter((r) => r.judged).map((r) => r.block)).toEqual([true]);
  }, LIMIT_MS);

  it('a word under a picture and a word over it that lap across are two lines of the plate, judged together as before', () => {
    // The first line over the picture, the second under it, the one over the other.
    const over = onTall(word('ABC', picture.y - 2 - BODY, picture.y - 2, 0, 340, 140));
    const rows = rowsOf([piece(PLATE, tall), piece(PICTURE, picture), over, right()]).rows;
    expect(rows.filter((r) => r.judged).map((r) => r.block)).toEqual([true]);
  }, LIMIT_MS);

  it('a word beside that stands clear over the picture and its word, sharing no row with the two, is no word beside them: the two are lines, as before', () => {
    const clear = onTall(word('ABC', tall.y + 2, tall.y + 2 + BODY, 0, 110, 140));
    const rows = rowsOf([piece(PLATE, tall), piece(PICTURE, picture), clear, right()]).rows;
    expect(rows.filter((r) => r.judged).map((r) => r.block)).toEqual([true]);
  }, LIMIT_MS);
});

// A NAME OVER A PICTURE, A WORD BESIDE THE PICTURE (row O3288; floor reader 9's measure of Dec 11, 2026, 11:06 PM MT on the built page of main e6621f0f: the
// bound Pause's Build on the upright phone at Text 100, the stored ride of seed 20261202 at step 44530). A row of the Build lays its name over its pips and a
// word beside the pips on the pips' own rows. The pips stand under the name, so the name was "a word with a picture" and the word beside the pips one with none;
// where the name was short enough to end left of that word ("Censer") the rule of row O2142 above called the word a word BESIDE the name and its pips, counted
// ONE line and read each for itself (13.3 px and 29 px low), while the row of a longer name ("Greatsword"), the same form with the same readings apart, was read
// as two lines together, at 0. A picture that shares its rows with the bare word as the words of one row do stands on THAT word's row and is no picture of the
// word over or under it: the two are lines of the plate whatever the name's length.
describe('the verdict of a name over a picture with a word beside the picture on its rows', () => {
  const tall = { ...BOX, height: 120 };
  const middle = tall.y + tall.height / 2;
  /** Half the air between the two lines. */
  const AIR = 4;
  const onTall = (made: ReturnType<typeof word>) => ({ item: made.item, ink: { ...made.ink, face: [tall.x, tall.y, tall.x + tall.width - 1, tall.y + tall.height - 1] } });
  /** Where the word beside the picture begins across, and the rooms' own inset of a made word's ink (`word`). */
  const BESIDE_AT = 240;
  const INSET = 20;
  const SHORT = 100;
  const LONG = 220;
  /** The name: the first line, its ink from 130; `wide` is its room. */
  const name = (wide: number, by = 0): ReturnType<typeof onTall> => onTall(word('ABC', middle - AIR - BODY - by, middle - AIR - by, 0, 110, wide));
  /** The word beside the picture: the second line. */
  const second = (by = 0): ReturnType<typeof onTall> => onTall(word('DEF', middle + AIR - by, middle + AIR + BODY - by, 0, BESIDE_AT, 140));
  /** The picture: under the name at the plate's left, on the rows of the second line. */
  const pips = (by = 0): typeof BOX => ({ x: 130, y: middle + AIR + 1 - by, width: 60, height: BODY - 2 });
  const judgedOf = (things: Parameters<typeof look>[0]) => rowsOf(things).rows.filter((r) => r.judged).map((r) => [r.text, r.block, r.off, r.down]);

  it('as made here the short name ends left of the word beside the picture and the long name laps it across', () => {
    expect(name(SHORT).ink.ink[2]).toBeLessThanOrEqual(second().ink.ink[0]);
    expect(name(LONG).ink.ink[2]).toBeGreaterThan(second().ink.ink[0]);
    expect(pips().x + pips().width).toBeLessThanOrEqual(BESIDE_AT + INSET);
  }, LIMIT_MS);

  it('a long name and the word beside the picture are two lines of the plate, read together, as before', () => {
    expect(judgedOf([piece(PLATE, tall), piece(PICTURE, pips()), name(LONG), second()])).toEqual([['ABC / DEF', true, false, 0]]);
  }, LIMIT_MS);

  it('a short name and the word beside the picture are two lines of the plate too, read together', () => {
    expect(judgedOf([piece(PLATE, tall), piece(PICTURE, pips()), name(SHORT), second()])).toEqual([['ABC / DEF', true, false, 0]]);
  }, LIMIT_MS);

  it('the two lines that stand more than the rule allows over the middle of the face are off together, by the same figure under a short name as under a long one', () => {
    const by = OFF + 1;
    const off = (wide: number) => judgedOf([piece(PLATE, tall), piece(PICTURE, pips(by)), name(wide, by), second(by)]);
    expect(off(SHORT)).toEqual([['ABC / DEF', true, true, -by]]);
    expect(off(SHORT)).toEqual(off(LONG));
  }, LIMIT_MS);

  it('a picture over a word that shares under half its rows with the word beside is that word\'s own still: each is read for itself, as before', () => {
    // The form of row O2142 (the pips over a price at the right, the name beside the two on the middle of the plate), with the picture let down until it shares
    // rows with the name, but under half of its own.
    const picture = { x: 380, y: middle - BODY / 2 - 12 + 5, width: 60, height: 12 };
    const room = (picture.y + picture.height + tall.y + tall.height) / 2;
    const left = onTall(word('ABC', middle - BODY / 2, middle + BODY / 2, 0, 110, 140));
    const right = onTall(word('DEF', room - BODY / 2, room + BODY / 2, 0, 340, 140));
    expect(Math.min(picture.y + picture.height, left.ink.ink[3]) - Math.max(picture.y, left.ink.ink[1])).toBeLessThan(picture.height / 2);
    const rows = rowsOf([piece(PLATE, tall), piece(PICTURE, picture), left, right]).rows;
    expect(rows.filter((r) => r.judged).map((r) => [r.text, r.block, r.stacked])).toEqual([['ABC', false, false], ['DEF', false, true]]);
  }, LIMIT_MS);
});

describe('the verdict of a word on its container, across', () => {
  const CENTRE = BOX.x + BOX.width / 2;
  const TOP = MIDDLE - BODY / 2;
  const LINE = MIDDLE + BODY / 2;
  /** The word's own picture: as high as `ICON`, as wide as the kit draws it at that height, `GAP` from the letters. */
  const ICON = 20;
  const GAP = 10;
  const shape = (register[PICTURE] as { size: number[] }).size;
  const ICON_WIDE = (ICON * shape[0]!) / shape[1]!;
  const LETTERS = 100;
  /** A made word whose letters run from `from`, `LETTERS` wide, with what the page reads about it: where the ground ends at its left and its right. */
  const lettersAt = (text: string, from: number, top = TOP, line = LINE, ground: [number, number] = [BOX.x, BOX.x + BOX.width - 1]) => {
    const made = word(text, top, line, 0, from - 20, LETTERS + 40);
    return { item: made.item, ink: { ...made.ink, face: [ground[0], BOX.y, ground[1], BOX.y + BOX.height - 1] } };
  };
  /** The same word with its own picture at its left: the picture's paint from `from`, the letters after the gap. */
  const withPicture = (text: string, from: number, paint?: [number, number]) => {
    const made = lettersAt(text, from + ICON_WIDE + GAP, TOP, LINE, [from + ICON_WIDE - 1, BOX.x + BOX.width - 1]);
    return { item: { ...made.item, icon: { piece: { part: PICTURE }, h: ICON, gap: GAP, side: 'left', alpha: 1 } }, ink: { ...made.ink, ...(paint !== undefined ? { icon: paint } : {}) } };
  };
  const GROUP = ICON_WIDE + GAP + LETTERS;
  /** A picture that is not the word's: at the plate's left end, and at its right end. */
  const SEAL = { x: BOX.x + 10, y: BOX.y + 10, width: 40, height: 40 };
  const CAP = { x: BOX.x + BOX.width - 50, y: BOX.y + 10, width: 40, height: 40 };
  const across = (things: Parameters<typeof look>[0]) => rowsOf(things).rows.filter((r) => !r.block).map((r) => [r.judgedAcross, r.offAcross, r.across]);

  it('a word alone whose letters stand about the middle of its plate is judged across and is not off', () => {
    expect(across([piece(PLATE, BOX), lettersAt('ABC', CENTRE - LETTERS / 2)])).toEqual([[true, false, 0]]);
  }, LIMIT_MS);

  it('a word alone whose letters stand more than the rule allows right of the middle is off across, by as much', () => {
    const by = OFF + 1;
    expect(across([piece(PLATE, BOX), lettersAt('ABC', CENTRE - LETTERS / 2 + by)])).toEqual([[true, true, by]]);
    expect(across([piece(PLATE, BOX), lettersAt('ABC', CENTRE - LETTERS / 2 - by)])).toEqual([[true, true, -by]]);
  }, LIMIT_MS);

  it('a word alone as far off across as the rule allows, and no further, is not off', () => {
    expect(across([piece(PLATE, BOX), lettersAt('ABC', CENTRE - LETTERS / 2 + OFF)])).toEqual([[true, false, OFF]]);
  }, LIMIT_MS);

  it('a word that is off across and right up and down is not off up and down, and the other way about', () => {
    const by = OFF + 1;
    const right = rowsOf([piece(PLATE, BOX), lettersAt('ABC', CENTRE - LETTERS / 2 + by)]).rows;
    expect(right.map((r) => [r.off, r.offAcross])).toEqual([[false, true]]);
    const low = rowsOf([piece(PLATE, BOX), lettersAt('ABC', CENTRE - LETTERS / 2, TOP + by, LINE + by)]).rows;
    expect(low.map((r) => [r.off, r.offAcross])).toEqual([[true, false]]);
  }, LIMIT_MS);

  it('a word and its own picture are one: with the two about the middle the word is not off, though its letters alone stand far from it', () => {
    const rows = rowsOf([piece(PLATE, BOX), withPicture('ABC', CENTRE - GROUP / 2)]).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross, r.across, r.place])).toEqual([[true, false, 0, 'pair']]);
  }, LIMIT_MS);

  it('a word and its own picture that stand as one more than the rule allows from the middle are off across', () => {
    const by = OFF + 1;
    const rows = rowsOf([piece(PLATE, BOX), withPicture('ABC', CENTRE - GROUP / 2 + by)]).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross, r.across, r.place])).toEqual([[true, true, by, 'pair']]);
  }, LIMIT_MS);

  it('the picture of a word is read by its paint where the page tells it, not by its box', () => {
    const from = CENTRE - GROUP / 2;
    const narrow = OFF * 3;
    const rows = rowsOf([piece(PLATE, BOX), withPicture('ABC', from, [from + narrow, from + ICON_WIDE - narrow])]).rows;
    expect(rows.map((r) => [r.offAcross, r.across, r.place])).toEqual([[true, narrow / 2, 'pair']]);
  }, LIMIT_MS);

  it('the paint of a word\'s own picture reaches no further than the picture laid: what the page reads beyond it at its end away from the word (the rim of its plate) is not the picture\'s, at the left of the word and at its right', () => {
    const from = CENTRE - GROUP / 2;
    const rim = OFF * 3;
    const left = rowsOf([piece(PLATE, BOX), withPicture('ABC', from, [from - rim, from + ICON_WIDE])]).rows;
    expect(left.map((r) => [r.judgedAcross, r.offAcross, r.place])).toEqual([[true, false, 'pair']]);
    expect(Math.abs(left[0]!.across)).toBeLessThanOrEqual(1);
    const made = lettersAt('ABC', from, TOP, LINE, [BOX.x, from + LETTERS + GAP]);
    const end = from + LETTERS + GAP;
    const after = { item: { ...made.item, icon: { piece: { part: PICTURE }, h: ICON, gap: GAP, side: 'right', alpha: 1 } }, ink: { ...made.ink, icon: [end, end + ICON_WIDE + rim] } };
    const right = rowsOf([piece(PLATE, BOX), after]).rows;
    expect(right.map((r) => [r.judgedAcross, r.offAcross, r.place])).toEqual([[true, false, 'pair']]);
    expect(Math.abs(right[0]!.across)).toBeLessThanOrEqual(1);
  }, LIMIT_MS);

  it('a thing drawn after the shade over the middle of the own picture of a word hides the two in part: the word is set aside, as where the thing meets its ink', () => {
    const from = CENTRE - GROUP / 2;
    const over = { x: from + ICON_WIDE / 2 - 2, y: MIDDLE - 1, width: 4, height: 2 };
    const { rows, aside } = rowsOf([piece(PLATE, BOX), withPicture('ABC', from), SHADE, piece(PICTURE, over)]);
    expect(rows).toEqual([]);
    expect(asideOf(aside)).toBe(1);
    // The same thing at the picture's far end, clear of its middle and of the letters, hides nothing that is read of the two.
    const clear = { ...over, x: from - 2 };
    expect(rowsOf([piece(PLATE, BOX), withPicture('ABC', from), SHADE, piece(PICTURE, clear)]).rows.map((r) => [r.judgedAcross, r.offAcross, r.place])).toEqual([[true, false, 'pair']]);
  }, LIMIT_MS);

  it('a word beside a picture that is not its own is right in the middle of the room the picture leaves', () => {
    const ground: [number, number] = [SEAL.x + SEAL.width - 1, BOX.x + BOX.width - 1];
    const room = (SEAL.x + SEAL.width + BOX.x + BOX.width) / 2;
    const rows = rowsOf([piece(PLATE, BOX), piece(PICTURE, SEAL), lettersAt('ABC', room - LETTERS / 2, TOP, LINE, ground)]).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross, r.place])).toEqual([[true, false, 'room']]);
    expect(Math.abs(rows[0]!.across)).toBeLessThanOrEqual(OFF);
  }, LIMIT_MS);

  it('a word beside a picture that is not its own is right on the middle of the plate too', () => {
    const ground: [number, number] = [SEAL.x + SEAL.width - 1, BOX.x + BOX.width - 1];
    const rows = rowsOf([piece(PLATE, BOX), piece(PICTURE, SEAL), lettersAt('ABC', CENTRE - LETTERS / 2, TOP, LINE, ground)]).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross, r.across, r.place])).toEqual([[true, false, 0, 'face']]);
  }, LIMIT_MS);

  it('a word beside a picture that stands neither in the room the picture leaves nor on the middle of the plate is off across, by the nearer of the two', () => {
    const ground: [number, number] = [SEAL.x + SEAL.width - 1, BOX.x + BOX.width - 1];
    const by = OFF * 3;
    const rows = rowsOf([piece(PLATE, BOX), piece(PICTURE, SEAL), lettersAt('ABC', CENTRE - LETTERS / 2 - by, TOP, LINE, ground)]).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross, r.across, r.place])).toEqual([[true, true, -by, 'face']]);
  }, LIMIT_MS);

  it('the paint ends at a rule: a word whose ground the page reads on past a rule beside it (a line whose ends fade under the word\'s rows) is read from the rule, and left of the middle of the room the rule leaves by more than the rule of the words allows it is off, by as much', () => {
    // The stats' plates of Defeat on the sideways phone at Text 150 (the lead's order of Dec 8, 2026, 9:26 PM MT): the label and the figure stand over one another right of a rule whose
    // ends fade; the page read the ground of TIME on past the rule to the hourglass, and the word, 5.3 px left of the room's middle with the figure under it, was called right.
    const RULE = { kind: 'rect', rect: { x: SEAL.x + SEAL.width + GAP, y: SEAL.y, width: SEAL.height / SEAL.width, height: SEAL.height }, fill: { color: 0, alpha: 1 }, alpha: 1 };
    const room = (RULE.rect.x + RULE.rect.width + BOX.x + BOX.width) / 2;
    const by = OFF * 3;
    const rows = rowsOf([piece(PLATE, BOX), piece(PICTURE, SEAL), RULE, lettersAt('ABC', room - LETTERS / 2 - by, TOP, LINE, [SEAL.x + SEAL.width - 1, BOX.x + BOX.width - 1])]).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross, r.place])).toEqual([[true, true, 'room']]);
    expect(rows[0]!.across).toBeLessThan(-OFF);
    expect(rows[0]!.across).toBeGreaterThanOrEqual(-by);
  }, LIMIT_MS);

  it('a word with its own picture, beside a picture that is not its own, is right where the two stand as one in the middle of the room the other leaves', () => {
    // The room runs from the plate's flat end (src/ui/part-edges.json `flat_ends`, at the plate's height here) to the other picture.
    const end = BOX.x + ((edges[PLATE]!.flat_ends ?? [edges[PLATE]!.face![0]!])[0]! * BOX.height) / edges[PLATE]!.size[1]!;
    const room = (end + CAP.x) / 2;
    const rows = rowsOf([piece(PLATE, BOX), piece(PICTURE, CAP), withPicture('ABC', room - GROUP / 2)]).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross, r.place])).toEqual([[true, false, 'pairRoom']]);
  }, LIMIT_MS);

  it('a line with no picture under a line that stands beside its picture is right where the two share their middle, and off where they do not', () => {
    const from = CENTRE - GROUP / 2;
    const first = withPicture('ABC', from);
    const gap = 4;
    const upper = { item: { ...first.item, rect: { ...first.item.rect, y: MIDDLE - gap / 2 - BODY - 2 } }, ink: { ...first.ink, ink: [first.ink.ink[0]!, MIDDLE - gap / 2 - BODY, first.ink.ink[2]!, MIDDLE - gap / 2], cap: MIDDLE - gap / 2 - BODY, base: MIDDLE - gap / 2 } };
    const under = (by: number) => lettersAt('DEF', from + ICON_WIDE + GAP + by, MIDDLE + gap / 2, MIDDLE + gap / 2 + BODY);
    const shared = rowsOf([piece(PLATE, BOX), upper, under(0)]).rows.filter((r) => !r.block);
    expect(shared.map((r) => [r.judgedAcross, r.offAcross, r.across, r.place])).toEqual([[true, false, 0, 'pair'], [true, false, 0, 'under']]);
    const by = OFF + 1;
    const apart = rowsOf([piece(PLATE, BOX), upper, under(by)]).rows.filter((r) => !r.block);
    expect(apart.map((r) => [r.offAcross, r.across, r.place])).toEqual([[false, 0, 'pair'], [true, by, 'under']]);
  }, LIMIT_MS);

  it('a word that is not set in the middle across is not judged across', () => {
    const made = lettersAt('ABC', BOX.x + 20);
    const rows = rowsOf([piece(PLATE, BOX), { item: { ...made.item, align: 'left' }, ink: made.ink }]).rows;
    expect(rows.map((r) => [r.judged, r.judgedAcross, r.offAcross])).toEqual([[true, false, false]]);
  }, LIMIT_MS);

  it('two words on one row of a plate are not judged across, each for itself', () => {
    const rows = rowsOf([piece(PLATE, BOX), lettersAt('ABC', BOX.x + 30), lettersAt('DEF', BOX.x + 30 + LETTERS + 60)]).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross])).toEqual([[false, false]]);
  }, LIMIT_MS);

  it('a word beside a word of its row that is set aside is not judged across: it is not the whole of what stands there', () => {
    const lost = lettersAt('DEF', BOX.x + 30 + LETTERS + 60);
    const rows = rowsOf([piece(PLATE, BOX), lettersAt('ABC', BOX.x + 30), { item: lost.item, ink: { none: true } } as unknown as typeof lost]).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross])).toEqual([[false, false]]);
  }, LIMIT_MS);

  it('the rows of a plate taken together are not judged across', () => {
    const gap = 4;
    const rows = rowsOf([piece(PLATE, BOX), lettersAt('ABC', CENTRE - LETTERS / 2, MIDDLE - gap / 2 - BODY, MIDDLE - gap / 2), lettersAt('DEF', CENTRE - LETTERS / 2, MIDDLE + gap / 2, MIDDLE + gap / 2 + BODY)]).rows;
    expect(rows.filter((r) => r.block).map((r) => [r.judged, r.judgedAcross, r.offAcross])).toEqual([[true, false, false]]);
    expect(rows.filter((r) => !r.block).map((r) => [r.judgedAcross, r.offAcross, r.across])).toEqual([[true, false, 0], [true, false, 0]]);
  }, LIMIT_MS);

  // THE END OF A BAR'S FILLING IS NOT THE END OF ITS FACE (MEASURED on the built page, the sideways phone, the level 8 ride at step 14400: "21 / 100" on the HUD's
  // bar.health.track said to stand 2.4 px off across, where "51 / 100" in the same room, 1,200 steps before, read 0.5. The ground left of the ink ended at px 491, the
  // end of the red filling, where it had run to px 453, the end of the level's plate over the track). A filling is what the composer lays in a container as its WELL.
  /** A bar's track of the kit; a piece of the kit's bars that is no plate, for its filling (a bar's own piece is no picture beside the word, as the game's fillings are none). */
  const TRACK = Object.keys(register).find((part) => register[part]!.kind === 'plate' && part.startsWith('bar.') && edges[part] !== undefined)!;
  const FILL = Object.keys(register).find((part) => register[part]!.kind === 'piece' && part.startsWith('bar.'))!;
  /** A filling of the track `BOX` from its left end to `to`, as the composer tells one: with the container it fills as its WELL. */
  const filling = (to: number, well: typeof BOX | null = BOX) => ({ kind: 'rect', rect: { x: BOX.x, y: BOX.y, width: to - BOX.x, height: BOX.height }, piece: { part: FILL }, fill: { color: 0, alpha: 1 }, alpha: 1, ...(well !== null ? { well: { piece: { part: TRACK }, rect: well } } : {}) });
  /** As on the HUD: a picture at the track's left end, and the word left of the middle of the track and of the room the boxes tell, in the middle of the ground as the page reads it where no filling ends in it (`WHOLE`). `CUT`: the same ground ended at the filling. */
  const SHIFT = 20;
  const AT = CENTRE - SHIFT;
  const FROM = AT - LETTERS / 2;
  const WHOLE: [number, number] = [SEAL.x, 2 * AT - 2 - SEAL.x];
  const FILL_END = (SEAL.x + SEAL.width + FROM) / 2;
  const CUT: [number, number] = [FILL_END, WHOLE[1]];
  const onBar = (fill: ReturnType<typeof filling>, ground: [number, number]) => [piece(TRACK, BOX), fill, piece(PICTURE, SEAL), lettersAt('21', FROM, TOP, LINE, ground)];
  it('a word on a bar whose filling ends between the end of its room and the word, where the ground as read ends at the filling, is not judged across: the face\'s end is not read', () => {
    expect(across(onBar(filling(FILL_END), CUT)).map((r) => r[0])).toEqual([false]);
  }, LIMIT_MS);

  it('the same word is judged up and down as it is with no filling beside it', () => {
    const down = (things: Parameters<typeof look>[0]) => rowsOf(things).rows.map((r) => [r.judged, r.off, r.down]);
    // The yardstick is one row, and judged: the line under this one holds the two looks equal, and would pass with no row judged in either.
    expect(down(onBar(filling(AT), WHOLE)).map((r) => r[0])).toEqual([true]);
    expect(down(onBar(filling(FILL_END), CUT))).toEqual(down(onBar(filling(AT), WHOLE)));
  }, LIMIT_MS);

  it('a filling that ends under the word, the ground read on to the ends of the room, leaves the word judged across: in the middle of the ground as read it is not off', () => {
    expect(across(onBar(filling(AT), WHOLE)).map((r) => [r[0], r[1]])).toEqual([[true, false]]);
  }, LIMIT_MS);

  it('a filling that ends beside the word where the ground as read runs on past it leaves the word judged across', () => {
    expect(across(onBar(filling(FILL_END), WHOLE)).map((r) => [r[0], r[1]])).toEqual([[true, false]]);
  }, LIMIT_MS);

  it('a thing that fills no well, ending where the ground as read ends, leaves the word judged across and off', () => {
    expect(across(onBar(filling(FILL_END, null), CUT)).map((r) => [r[0], r[1]])).toEqual([[true, true]]);
  }, LIMIT_MS);

  it('the filling of another container, ending where the ground as read ends, leaves the word judged across and off', () => {
    expect(across(onBar(filling(FILL_END, { ...BOX, y: BOX.y + BOX.height * 2 }), CUT)).map((r) => [r[0], r[1]])).toEqual([[true, true]]);
  }, LIMIT_MS);
});

// A WORD THE KIT SEATS (src/ui/seat.ts: a socket and a rule at its plate's left end; the lead's order of Dec 8, 2026, 12:16 AM MT: "the ink's middle of a
// pushed word ... on the middle of the room between rule plus gap and the end of the plate's face"; his ruling of 1:54 AM MT, (b): "THE RIVET ENDS THE ROOM
// AT EVERY TEXT SIZE on a plate whose face bears a picture in the rows of the word").
describe('the verdict of a word the kit seats, across', () => {
  const [SEAT_PART, SEAT_ROW] = Object.entries(register as Record<string, { seat?: { on: string[]; icons: string[] } }>).find(([, row]) => row.seat !== undefined)!;
  const SEAT = SEAT_ROW.seat!;
  /** A plate of the seat's whose table tells where its flat face ends, and one of the seat's icons. */
  const ON = SEAT.on.find((part) => edges[part]?.flat_ends !== undefined)!;
  const ITS_ICON = SEAT.icons[0]!;
  const SBOX = { x: 100, y: 300, width: 600, height: 100 };
  const laid = seatIn(SBOX, { part: SEAT_PART, row: SEAT_ROW, seat: SEAT } as unknown as SeatOf, HAIR_PX);
  const END = SBOX.x + SBOX.width - (edges[ON]!.flat_ends![1]! * SBOX.height) / edges[ON]!.size[1]!;
  const RULE = Math.ceil(laid.rule.x + laid.rule.width);
  /** Letters so wide that the word's own room (the plate's whole width) would lay them over the rule's gap: the painter pushes the word. */
  const LETTERS = SBOX.width - 2 * (laid.from - SBOX.x) + 40;
  const TOP = SBOX.y + SBOX.height / 2 - BODY / 2;
  /** A seated word whose letters run from `from`, `letters` wide, in a room as wide as its plate, with what the page reads about it: the ground from the rule to the face's end, its icon's paint in the socket, and a thing painted on the face in its rows from `stud` on. */
  const seatedAt = (from: number, stud?: number, icon = ITS_ICON, part = ON, letters = LETTERS) => {
    const made = word('ABC', TOP, TOP + BODY, 0, from - 20, letters + 40);
    const item = { ...made.item, rect: { ...made.item.rect, x: SBOX.x, width: SBOX.width }, icon: { piece: { part: icon }, h: 20, gap: 10, side: 'left', alpha: 1 } };
    const ink = { ...made.ink, face: [RULE, SBOX.y, Math.floor(END), SBOX.y + SBOX.height - 1], icon: [laid.seat.x, laid.seat.x + laid.seat.width], ...(stud !== undefined ? { stud } : {}) };
    return [piece(part, SBOX), { item, ink }];
  };
  const verdict = (things: Parameters<typeof look>[0]) => rowsOf(things).rows.map((r) => [r.judgedAcross, r.offAcross, r.across, r.place]);

  it('a seated word in the middle of the room between the rule\'s gap and the end of its plate\'s face is right, in that place', () => {
    expect(verdict(seatedAt((laid.from + END) / 2 - LETTERS / 2))).toEqual([[true, false, 0, 'seat']]);
  }, LIMIT_MS);

  it('a seated word more than the rule allows right of that middle is off across, by as much', () => {
    const by = OFF + 1;
    expect(verdict(seatedAt((laid.from + END) / 2 - LETTERS / 2 + by))).toEqual([[true, true, by, 'seat']]);
  }, LIMIT_MS);

  it('a seated word in the middle between the rule itself and the end of the face (the gap not counted) is off across', () => {
    const rows = rowsOf(seatedAt((RULE + END) / 2 - LETTERS / 2)).rows;
    expect(rows.map((r) => [r.judgedAcross, r.offAcross])).toEqual([[true, true]]);
  }, LIMIT_MS);

  it('where the page reads a thing painted on the face in the word\'s rows, the room ends there: the word in the middle of that room is right', () => {
    const stud = END - 40;
    expect(verdict(seatedAt((laid.from + stud) / 2 - LETTERS / 2, stud))).toEqual([[true, false, 0, 'seat']]);
  }, LIMIT_MS);

  it('a seated word beside such a thing that stands in the middle of the room to the face\'s end is off across, by half of what the thing takes', () => {
    const stud = END - 40;
    expect(verdict(seatedAt((laid.from + END) / 2 - LETTERS / 2, stud))).toEqual([[true, true, (END - stud) / 2, 'seat']]);
  }, LIMIT_MS);

  it('a seated word its own room lays clear of the rule\'s gap is not pushed: it has no such place and is judged as any word beside its picture', () => {
    const short = 100;
    const rows = rowsOf(seatedAt(SBOX.x + SBOX.width / 2 - short / 2, undefined, ITS_ICON, ON, short)).rows as (Row & { places: Record<string, number> })[];
    expect(rows.map((r) => [r.judgedAcross, 'seat' in r.places, 'face' in r.places])).toEqual([[true, false, true]]);
  }, LIMIT_MS);

  // THE LINES OF A SEATED PLATE ARE MOVED TOGETHER (src/ui/seat.ts `lineFrom`, src/ui/paint.ts `stackOn`): where the rule pushes the LINE under the word (the
  // wider of the two) and not the word, the word goes with the line, so it stands in the seat's room as a pushed word does and has that one place.
  const SHORT = 100;
  /** The check writes a reading to a tenth of a pixel. */
  const TENTH = 0.1;
  const [UP, LOW] = [SBOX.y + SBOX.height / 2 - BODY - 4, SBOX.y + SBOX.height / 2 + 4];
  /** A seated word of `SHORT` letters (its own room lays it clear of the gap) and under it a line with no picture, `letters` wide, both in rooms as wide as the plate, the two on one middle `mid`; `stud`: a thing painted on the face in the word's rows from there on. */
  const pairAt = (mid: number, letters = LETTERS, stud?: number) => {
    const upper = word('ABC', UP, UP + BODY, 0, mid - SHORT / 2 - 20, SHORT + 40);
    const under = word('DEF', LOW, LOW + BODY, 0, mid - letters / 2 - 20, letters + 40);
    const ground = [RULE, SBOX.y, Math.floor(END), SBOX.y + SBOX.height - 1];
    const whole = { x: SBOX.x, width: SBOX.width };
    return [
      piece(ON, SBOX),
      { item: { ...upper.item, rect: { ...upper.item.rect, ...whole }, icon: { piece: { part: ITS_ICON }, h: 20, gap: 10, side: 'left', alpha: 1 } }, ink: { ...upper.ink, face: ground, icon: [laid.seat.x, laid.seat.x + laid.seat.width], ...(stud !== undefined ? { stud } : {}) } },
      { item: { ...under.item, rect: { ...under.item.rect, ...whole } }, ink: { ...under.ink, face: ground } },
    ];
  };
  const verdictOf = (things: Parameters<typeof look>[0], text: string) => rowsOf(things).rows.filter((r) => r.text === text).map((r) => [r.judgedAcross, r.offAcross, r.across, r.place]);

  it('a seated word clear of the gap over a line the rule pushes goes with the line: in the middle of the room between the rule\'s gap and the end of the face it is right, in the seat\'s place', () => {
    expect(SBOX.x + SBOX.width / 2 - SHORT / 2).toBeGreaterThan(laid.from);
    expect(SBOX.x + SBOX.width / 2 - LETTERS / 2).toBeLessThan(laid.from);
    expect(verdictOf(pairAt((laid.from + END) / 2), 'ABC')).toEqual([[true, false, 0, 'seat']]);
  }, LIMIT_MS);

  it('such a word more than the rule allows left of that middle is off across, by as much, though it stands in the middle of the room the socket leaves', () => {
    const by = (laid.from - (laid.seat.x + laid.seat.width)) / 2;
    expect(by).toBeGreaterThan(OFF);
    const [row] = rowsOf(pairAt((laid.from + END) / 2 - by)).rows.filter((r) => r.text === 'ABC');
    expect([row!.judgedAcross, row!.offAcross, row!.place]).toEqual([true, true, 'seat']);
    expect(Math.abs(row!.across + by)).toBeLessThanOrEqual(TENTH);
  }, LIMIT_MS);

  it('where the page reads a thing painted on the face in the rows of such a word, the room of the two ends there', () => {
    const stud = END - 40;
    expect(verdictOf(pairAt((laid.from + stud) / 2, LETTERS - 30, stud), 'ABC')).toEqual([[true, false, 0, 'seat']]);
  }, LIMIT_MS);

  // A PLATE GROWN FOR A SECOND LINE UNDER ITS WORD (the keeper's row O3220; src/ui/seat.ts `seatTall`): the seat's lengths along the plate are reckoned from the
  // plate's height less what the lines beyond the first under its word add, so the rule and its gap stand where they stand on the plate without that line.
  const GROWN = 40;
  const GBOX = { ...SBOX, height: SBOX.height + GROWN };
  const GEND = GBOX.x + GBOX.width - (edges[ON]!.flat_ends![1]! * GBOX.height) / edges[ON]!.size[1]!;
  /** On the grown plate: a seated word the rule pushes, its letters from `from`, over two short lines with no picture, the second `GROWN` under the first. */
  const grownAt = (from: number) => {
    const top = GBOX.y + BODY;
    const [first, second] = [top + BODY + BODY, top + BODY + BODY + GROWN];
    const upper = word('ABC', top, top + BODY, 0, from - 20, LETTERS + 40);
    const lines = [word('DEF', first, first + BODY, 0, GBOX.x + GBOX.width / 2 - SHORT / 2 - 20, SHORT + 40), word('GHI', second, second + BODY, 0, GBOX.x + GBOX.width / 2 - SHORT / 2 - 20, SHORT + 40)];
    const ground = [RULE, GBOX.y, Math.floor(GEND), GBOX.y + GBOX.height - 1];
    const whole = { x: GBOX.x, width: GBOX.width };
    return [
      piece(ON, GBOX),
      { item: { ...upper.item, rect: { ...upper.item.rect, ...whole }, icon: { piece: { part: ITS_ICON }, h: 20, gap: 10, side: 'left', alpha: 1 } }, ink: { ...upper.ink, face: ground, icon: [laid.seat.x, laid.seat.x + laid.seat.width] } },
      ...lines.map((line) => ({ item: { ...line.item, rect: { ...line.item.rect, ...whole } }, ink: { ...line.ink, face: ground } })),
    ];
  };

  it('on a plate grown for a second line under its word the seat is that of the plate without the line: the word in the middle of the room between that rule\'s gap and the end of the grown plate\'s face is right, in the seat\'s place', () => {
    expect(seatIn(GBOX, { part: SEAT_PART, row: SEAT_ROW, seat: SEAT } as unknown as SeatOf, HAIR_PX, SBOX.height).from).toBeCloseTo(laid.from, 6);
    expect(seatIn(GBOX, { part: SEAT_PART, row: SEAT_ROW, seat: SEAT } as unknown as SeatOf, HAIR_PX).from - laid.from).toBeGreaterThan(OFF);
    expect(verdictOf(grownAt((laid.from + GEND) / 2 - LETTERS / 2), 'ABC')).toEqual([[true, false, 0, 'seat']]);
  }, LIMIT_MS);

  it('a seated word clear of the gap over a line that is clear of it too has no such place', () => {
    const rows = rowsOf(pairAt(SBOX.x + SBOX.width / 2, SHORT)).rows.filter((r) => r.text === 'ABC') as (Row & { places: Record<string, number> })[];
    expect(rows.map((r) => [r.judgedAcross, 'seat' in r.places, 'face' in r.places])).toEqual([[true, false, true]]);
  }, LIMIT_MS);

  it('a word with an icon that is none of the seat\'s has no such place', () => {
    const rows = rowsOf(seatedAt((laid.from + END) / 2 - LETTERS / 2, undefined, PICTURE)).rows as (Row & { places: Record<string, number> })[];
    expect(rows.map((r) => 'seat' in r.places)).toEqual([false]);
  }, LIMIT_MS);

  it('a word with one of the seat\'s icons on a plate that is none of the seat\'s has no such place', () => {
    const rows = rowsOf(seatedAt((laid.from + END) / 2 - LETTERS / 2, undefined, ITS_ICON, PLATE)).rows as (Row & { places: Record<string, number> })[];
    expect(SEAT.on).not.toContain(PLATE);
    expect(rows.map((r) => 'seat' in r.places)).toEqual([false]);
  }, LIMIT_MS);
});

describe('a word the screen shown between holds too', () => {
  /** A word with no ink read: it stood alike in the picture with the words and in the picture without. */
  const unreadWord = (text: string, x = 200) => { const made = word(text, MIDDLE - BODY / 2, MIDDLE + BODY / 2, 0, x); return { item: made.item, ink: { none: true } as unknown as typeof made.ink }; };
  const readWord = (text: string, x = 200) => word(text, MIDDLE - BODY / 2, MIDDLE + BODY / 2, 0, x);
  const elsewhere = (text: string, more: Record<string, unknown> = {}) => ({ ...readWord(text, 0).item, ...more });
  const judged = (things: Parameters<typeof look>[0], between?: unknown[]) => judge({ ...look(things), between }, register, edges) as { rows: Row[]; aside: Record<string, number>; unread?: { text: string }[] };
  const NOT_READ = 'not read: the screen shown between holds the same word';
  const NO_INK = 'no ink found';

  it('names the words of a look that the other screen holds with the same text, size and weight, wherever they stand there, and no other', () => {
    const things = [piece(PLATE, BOX), readWord('ABC'), readWord('DEF'), readWord('GHI')];
    const other = [elsewhere('ABC'), elsewhere('DEF', { sizePx: SIZE + 1 }), elsewhere('GHI', { weight: 400 }), piece(PLATE, BOX)];
    expect(sharedWords(look(things).items, other)).toEqual([1]);
  }, LIMIT_MS);

  it('names no word where the other screen holds none of the look, and none for a thing that is no word', () => {
    const things = [piece(PLATE, BOX), readWord('ABC')];
    expect(sharedWords(look(things).items, [elsewhere('XYZ'), piece(PLATE, BOX)])).toEqual([]);
    expect(sharedWords(look(things).items, [])).toEqual([]);
  }, LIMIT_MS);

  it('picks, of the screens that may be shown between, the one that holds the fewest words of the look, the first of equals', () => {
    const items = look([piece(PLATE, BOX), readWord('ABC'), readWord('DEF')]).items;
    const both = [elsewhere('ABC'), elsewhere('DEF')];
    const one = [elsewhere('DEF')];
    const none = [elsewhere('XYZ')];
    expect(pickBetween(items, [both, one])).toEqual({ at: 1, shared: [2] });
    expect(pickBetween(items, [both, one, none, [elsewhere('UVW')]])).toEqual({ at: 2, shared: [] });
    expect(pickBetween(items, [one, [elsewhere('ABC')]])).toEqual({ at: 0, shared: [2] });
  }, LIMIT_MS);

  it('a word with no ink that the screen between holds too is set aside as not read, and told', () => {
    const got = judged([piece(PLATE, BOX), unreadWord('ABC')], [elsewhere('ABC')]);
    expect(got.aside).toEqual({ [NOT_READ]: 1 });
    expect(got.unread?.map((u) => u.text)).toEqual(['ABC']);
    expect(got.rows.filter((r) => r.judged)).toEqual([]);
  }, LIMIT_MS);

  it('a word with no ink that the screen between does not hold is set aside as before, and not told as not read', () => {
    const got = judged([piece(PLATE, BOX), unreadWord('ABC')], [elsewhere('XYZ')]);
    expect(got.aside).toEqual({ [NO_INK]: 1 });
    expect(got.unread).toEqual([]);
    expect(judged([piece(PLATE, BOX), unreadWord('ABC')]).unread).toEqual([]);
  }, LIMIT_MS);

  it('a word whose ink was read is judged as any other though the screen between holds it too', () => {
    const got = judged([piece(PLATE, BOX), readWord('ABC')], [elsewhere('ABC')]);
    expect(got.rows.map((r) => [r.judged, r.off])).toEqual([[true, false]]);
    expect(got.unread).toEqual([]);
  }, LIMIT_MS);

  it('a word with no ink under a shade that the screen between holds too is not read, not too dim to read', () => {
    const got = judged([piece(PLATE, BOX), unreadWord('ABC'), SHADE], [elsewhere('ABC')]);
    expect(got.aside).toEqual({ [NOT_READ]: 1 });
    expect(got.unread?.map((u) => u.text)).toEqual(['ABC']);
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
      if (!existsSync(folder) || !readdirSync(folder).some((file) => file.startsWith(`${one.moment}_`)) || one.kinds.length + (one.under?.length ?? 0) === 0) lost.push(`${name}: ${one.screen}/${one.moment}`);
    }
    expect(lost).toEqual([]);
  }, LIMIT_MS);

  it('names, in every judged window, a kind of container under a shade among its looks, once or more', () => {
    for (const name of judged) expect(table.looks[name]!.flatMap((one) => one.under ?? []).length, name).toBeGreaterThan(0);
  }, LIMIT_MS);

  it('reads the screen whose rows its binder lays (Upgrades) LIVE in every judged window, with the row and a state of the row among its kinds, and in no fixed look', () => {
    // The lead's order of Dec 9, 2026, 2:35 AM MT (row O2142): "the look of Upgrades is read LIVE, the screen a player meets, laid by its binder, and not as a fixed look laid with no binder".
    const SCREEN = 'upgrades';
    const ROW = 'plate.row';
    expect(register[ROW]?.kind, 'the row is a part of the kit').toBeDefined();
    for (const name of judged) {
      const looks = table.looks[name]!.filter((one) => one.screen === SCREEN);
      expect(looks.filter((one) => one.live !== true).map((one) => one.moment), `${name}: fixed`).toEqual([]);
      const live = looks.filter((one) => one.live === true);
      expect(live.length, `${name}: live`).toBeGreaterThan(0);
      expect(live.some((one) => one.kinds.includes(ROW)), `${name}: the row`).toBe(true);
      expect(live.some((one) => one.kinds.some((kind) => kind.startsWith(`${ROW}.`))), `${name}: a state of the row`).toBe(true);
    }
  }, LIMIT_MS);

  it('holds, beside every fixed look of the World Map, the look of the same moment as the road shows it, so that the check can say where a word off in the fixed look is met', () => {
    // The lead's order of Dec 9, 2026, 10:17 AM MT: "your page check says of each off row whether it is off as the road shows it or in the fixed look only".
    const SCREEN = 'world_map';
    let fixed = 0;
    for (const name of judged) {
      const looks = table.looks[name]!.filter((one) => one.screen === SCREEN);
      for (const one of looks.filter((look) => look.live !== true)) {
        fixed += 1;
        expect(looks.some((look) => look.live === true && look.moment === one.moment), `${name}: ${one.moment}`).toBe(true);
      }
    }
    expect(fixed).toBeGreaterThan(0);
  }, LIMIT_MS);

  it('names no look twice in a window', () => {
    for (const [name, looks] of Object.entries(table.looks)) {
      const keys = looks.map((one) => `${one.screen}/${one.moment}/${one.live === true}`);
      expect(new Set(keys).size, name).toBe(keys.length);
    }
  }, LIMIT_MS);
});

// THE TABLE OF THE GROUPS (tests/ui/words-middle-groups.json), held to the kit and to the carried files: "a group is formed only where one binder lays the picture
// and the lines as one stack or one pair on ONE plate" (the lead's ruling of Dec 9, 2026, 6:47 AM MT, (a)).
describe('the table of the groups of the page check of the words on their containers', () => {
  interface El { box?: number[]; part?: string; icon?: string; role?: string; text_key?: string; text?: string; children?: El[] }
  interface Laid { el: El; x: number; y: number; w: number; h: number }
  /** The elements of a carried file, each with its box in the file's own points from the file's corner. */
  const laid = (els: El[], ox = 0, oy = 0): Laid[] => els.flatMap((el) => {
    const [x, y, w, h] = (el.box ?? [0, 0, 0, 0]) as [number, number, number, number];
    return [{ el, x: ox + x, y: oy + y, w, h }, ...laid(el.children ?? [], ox + x, oy + y)];
  });
  const WAYS = ['stack', 'pair'];

  it('names, in every row, a screen with carried layouts, a frame the kit names a plate, a part of the kit that is no plate, a way the two are laid, and who lays them; no group twice', () => {
    expect(together.groups.length).toBeGreaterThan(0);
    for (const row of together.groups) {
      const said = `${row.screen} ${row.on} ${row.with}`;
      expect(existsSync(at('src', 'ui', 'layouts', row.screen)), said).toBe(true);
      expect([register[row.on]?.kind, row.on.startsWith('plate.')], said).toEqual(['frame', true]);
      expect(register[row.with]?.kind !== undefined && register[row.with]!.kind !== 'plate' && register[row.with]!.kind !== 'frame', said).toBe(true);
      expect(WAYS.includes(row.as), said).toBe(true);
      expect(row.laid_by.length, said).toBeGreaterThan(0);
    }
    const keys = together.groups.map((row) => `${row.screen} ${row.on} ${row.with} ${row.as}`);
    expect(new Set(keys).size).toBe(keys.length);
  }, LIMIT_MS);

  it('names, in every row, a carried file of its screen that lays the picture and two lines or more on ONE plate of the row\'s part, as the row says: a stack or a pair', () => {
    for (const row of together.groups) {
      const said = `${row.screen} ${row.on} ${row.with}: ${row.file}`;
      expect(row.file.startsWith(`${row.screen}/`), said).toBe(true);
      expect(existsSync(at('src', 'ui', 'layouts', row.file)), said).toBe(true);
      const all = laid((JSON.parse(readFileSync(at('src', 'ui', 'layouts', row.file), 'utf8')) as { elements: El[] }).elements);
      const isPicture = (a: Laid): boolean => (row.drawn_from.icon !== undefined && a.el.icon === row.drawn_from.icon) || (row.drawn_from.role !== undefined && a.el.role === row.drawn_from.role);
      const so = all.filter((plate) => plate.el.part === row.on).some((plate) => {
        const on = all.filter((a) => a !== plate && a.x + a.w / 2 >= plate.x && a.x + a.w / 2 <= plate.x + plate.w && a.y + a.h / 2 >= plate.y && a.y + a.h / 2 <= plate.y + plate.h);
        const lines = on.filter((a) => a.el.text_key !== undefined || a.el.text !== undefined);
        if (lines.length < 2) return false;
        return on.filter(isPicture).some((p) => {
          if (row.as === 'stack') return lines.every((l) => p.x < l.x + l.w && p.x + p.w > l.x && (p.y + p.h <= l.y || p.y >= l.y + l.h));
          const beside = lines.filter((l) => p.y < l.y + l.h && p.y + p.h > l.y);
          return beside.length === 1 && (p.x >= beside[0]!.x + beside[0]!.w || p.x + p.w <= beside[0]!.x);
        });
      });
      expect(so, said).toBe(true);
    }
  }, LIMIT_MS);
});

describe('where a word that is off is met: as the road shows it, or in the fixed look only', () => {
  /** A made off word: of a screen and a moment, of a fixed look or of one as the road shows it, off up and down or across, with its text, its part and its box. */
  const offAt = (screen: string, moment: string, live: boolean, across = false, text = 'ABC', part = PLATE, box = [100, 100, 200, 40]) => ({ screen, moment, live, across, text, part, box });
  const lookOf = (screen: string, moment: string, live: boolean) => ({ screen, moment, live });
  const BOTH = [lookOf('a', 'one', false), lookOf('a', 'one', true)];
  const AWAY = [300, 300, 200, 40];

  it('a word off in a look as the road shows it is met on the road', () => {
    const one = offAt('a', 'one', true);
    expect(metWhere(one, [one], BOTH, [])).toBe(MET.road);
  }, LIMIT_MS);

  it('a word off in a fixed look, with the same word off in the look of the same moment as the road shows it, is met on the road too: the same by its text, by its part or by its place', () => {
    const one = offAt('a', 'one', false);
    for (const twin of [offAt('a', 'one', true, false, 'ABC', PICTURE, AWAY), offAt('a', 'one', true, false, 'DEF', PLATE, AWAY), offAt('a', 'one', true, false, 'DEF', PICTURE, [150, 110, 200, 40])]) {
      expect(metWhere(one, [one, twin], BOTH, []), JSON.stringify(twin)).toBe(MET.both);
    }
  }, LIMIT_MS);

  it('a word off in a fixed look that the road shows in the middle, the same text on a container that meets its own, in the same moment and direction, is off in the fixed look only', () => {
    const one = offAt('a', 'one', false);
    const middle = offAt('a', 'one', true, false, 'ABC', PICTURE, [150, 110, 200, 40]);
    expect(metWhere(one, [one], BOTH, [], [middle])).toBe(MET.fixed);
    // Another word off on the road, of another text, part and place, takes nothing from that.
    expect(metWhere(one, [one, offAt('a', 'one', true, false, 'DEF', PICTURE, AWAY)], BOTH, [], [middle])).toBe(MET.fixed);
    // The same word off on the road in another look of the moment outweighs it: what is off on the road is said so.
    expect(metWhere(one, [one, offAt('a', 'one', true)], BOTH, [], [middle])).toBe(MET.both);
  }, LIMIT_MS);

  it('a word off in a fixed look whose moment the road shows with no such word judged in the middle is NOT said to be off in the fixed look only: the road\'s look holds no such word, and a doubt never falls to the fixed look alone', () => {
    const one = offAt('a', 'one', false);
    const looks = [...BOTH, lookOf('a', 'two', true), lookOf('b', 'one', true)];
    expect(metWhere(one, [one], looks, [], [])).toBe(MET.absent);
    // In the middle on the road, but another text at the same place; the same text at another place; the other direction; another moment; another screen.
    for (const other of [offAt('a', 'one', true, false, 'DEF'), offAt('a', 'one', true, false, 'ABC', PLATE, AWAY), offAt('a', 'one', true, true), offAt('a', 'two', true), offAt('b', 'one', true)]) {
      expect(metWhere(one, [one], looks, [], [other]), JSON.stringify(other)).toBe(MET.absent);
    }
  }, LIMIT_MS);

  it('the same word off on the road in the other direction, or in another moment or screen, makes the fixed look\'s word none met on the road', () => {
    const one = offAt('a', 'one', false);
    const looks = [...BOTH, lookOf('a', 'two', true), lookOf('b', 'one', true)];
    for (const other of [offAt('a', 'one', true, true), offAt('a', 'two', true), offAt('b', 'one', true)]) {
      expect(metWhere(one, [one, other], looks, [], []), JSON.stringify(other)).toBe(MET.absent);
    }
  }, LIMIT_MS);

  it('a word off in a fixed look whose moment the table holds no look of the road for is not said to be off in the fixed look only: it is not shown', () => {
    const one = offAt('a', 'one', false);
    expect(metWhere(one, [one], [lookOf('a', 'one', false)], [])).toBe(MET.unshown);
    // A look of the road of another moment of the screen shows nothing of this one.
    expect(metWhere(one, [one], [lookOf('a', 'one', false), lookOf('a', 'two', true)], [])).toBe(MET.unshown);
  }, LIMIT_MS);

  it('a word off on a screen the door opens with no ride is said so, in its fixed look and in the look the door shows: this check reads no look of the road of it', () => {
    const fixed = offAt('a', 'one', false);
    const shown = offAt('a', 'one', true);
    expect(metWhere(fixed, [fixed, shown], BOTH, ['a'])).toBe(MET.noRide);
    expect(metWhere(shown, [fixed, shown], BOTH, ['a'])).toBe(MET.noRide);
    expect(metWhere(fixed, [fixed], BOTH, ['b'], [shown])).toBe(MET.fixed);
  }, LIMIT_MS);

  it('the kinds are six, each a word of its own', () => {
    expect(new Set(Object.values(MET)).size).toBe(Object.keys(MET).length);
    expect(Object.keys(MET).sort()).toEqual(['absent', 'both', 'fixed', 'noRide', 'road', 'unshown']);
  }, LIMIT_MS);

  it('the check has plain words for each kind, no two the same', () => {
    const said = Object.values(MET).map((kind) => (MET_SAID as Record<string, string>)[kind]);
    expect(said.every((words) => typeof words === 'string' && words.length > 0)).toBe(true);
    expect(new Set(said).size).toBe(said.length);
  }, LIMIT_MS);
});

describe('the table of the screens the door opens with no ride', () => {
  it('names, in every row, a screen with carried layouts, once, and whose reading stands for it', () => {
    expect(road.no_ride.length).toBeGreaterThan(0);
    for (const row of road.no_ride) {
      expect(existsSync(at('src', 'ui', 'layouts', row.screen)), row.screen).toBe(true);
      expect(row.stands.length, row.screen).toBeGreaterThan(0);
    }
    expect(new Set(road.no_ride.map((row) => row.screen)).size).toBe(road.no_ride.length);
  }, LIMIT_MS);

  it('names no screen that a table of looks of the page check shows as the road shows it: such a look would be read as a look of the road and is none', () => {
    const named = road.no_ride.map((row) => row.screen);
    for (const looks of [table.looks, underShade.looks]) {
      // The table in hand holds a look as the road shows it: with none, the line under the next would pass on nothing of it.
      expect(Object.values(looks).flat().some((look) => look.live === true)).toBe(true);
      const shown = Object.values(looks).flat().filter((look) => look.live === true && named.includes(look.screen)).map((look) => `${look.screen}/${look.moment}`);
      expect(shown).toEqual([]);
    }
  }, LIMIT_MS);
});
