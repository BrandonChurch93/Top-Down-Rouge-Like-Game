// THE INK OF ANOTHER WORD IS NOT THIS WORD'S (row O2967), on pictures made here: the page's measure of the words
// (tests/ui/words-middle-inpage.js, `inksOf`) leaves the ink of another word out of a word's reading only INSIDE that
// other word's own room, and not at all inside this word's own room. A word whose ink runs past its room into the room
// of the next word (a name told on two lines in a room one line high; a word wider than its room) is so read as the ink
// of the word it reaches, and the judge (tests/ui/words-middle.mjs) says of a word that stands in the middle of its
// plate that it stands off. The case that showed it: the evolution and fusion choice (evolve_fuse_choice), the badge
// word "Evolution" said 17 px low by the ink of the card's name (the record of the screens helper 3, piece 19, "THE
// JUDGE'S OWN FAULT"). NOT HELD HERE: two rooms with air between them (the judge sets such a word aside by its own line,
// "ink outside its room where another word's ink stands", and says nothing false of it).
// The measure is run as the page runs it, in a made window with no browser: its two pictures (with the words, and with
// none) are handed to it as it asks the canvas for them. Every number below is the test's own; none is the game's.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { judge } from './words-middle.mjs';

const at = (...parts: string[]): string => new URL(`../../${parts.join('/')}`, import.meta.url).pathname;
const register = JSON.parse(readFileSync(at('public', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).parts as Record<string, { kind?: string }>;
const edges = JSON.parse(readFileSync(at('src', 'ui', 'part-edges.json'), 'utf8')).parts as Record<string, { flat?: number[]; face?: number[] }>;
const INPAGE = readFileSync(at('tests', 'ui', 'words-middle-inpage.js'), 'utf8');

interface Box { x: number; y: number; width: number; height: number }
type Ink = [number, number, number, number];
type Shade = [number, number, number];
interface Read { n: number; ink?: number[]; cap?: number; base?: number; edge?: boolean }
interface Look { items: { kind: string; text?: string }[]; inks: Read[]; same: boolean; w: number; h: number }
interface Row { text: string; part: string; judged: boolean; off: boolean; down: number; judgedAcross: boolean; offAcross: boolean; across: number }

const W = 400;
const H = 300;
/** The window's ground, the plate's face, the ink of the word that is read and the ink of the other word. */
const GROUND: Shade = [12, 12, 16];
const FACE: Shade = [60, 70, 90];
const LIGHT: Shade = [220, 220, 220];
const GOLD: Shade = [255, 236, 156];

/** A plate of the kit whose table holds a level face from its top to its foot, as the judge's own test takes one. */
const flatOf = (part: string): (number | undefined)[] => edges[part]!.flat ?? [edges[part]!.face?.[1], edges[part]!.face?.[3]];
const PLATE = Object.keys(register).find((part) => register[part]!.kind === 'plate' && edges[part] !== undefined && flatOf(part)[0] === flatOf(part)[1])!;

const picture = (shade: Shade): Uint8ClampedArray => {
  const d = new Uint8ClampedArray(W * H * 4);
  for (let p = 0; p < d.length; p += 4) { d[p] = shade[0]; d[p + 1] = shade[1]; d[p + 2] = shade[2]; d[p + 3] = 255; }
  return d;
};
/** Paints [left, top, right, bottom) (the far ends are the first px not painted, as the measure tells an ink). */
const fill = (d: Uint8ClampedArray, [x0, y0, x1, y1]: Ink, shade: Shade): void => {
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { const p = (y * W + x) * 4; d[p] = shade[0]; d[p + 1] = shade[1]; d[p + 2] = shade[2]; }
};
/** A word as the composer tells one (the fields of a text item of the page's `__composed.items`). */
const word = (text: string, rect: Box, sizePx: number, color: number, told: string[] = [text]) => ({
  kind: 'text', rect, text, color: { color, alpha: 1 }, sizePx, weight: 700, align: 'center', valign: 'middle', lines: 1, lineHeight: 1.2, alpha: 1, unit: 1, caps: true, told,
});

/**
 * The page's measure, run on made pictures: `withWords` is what the canvas holds when the words are drawn, `noWords`
 * what it holds when the measure has switched them off (`__noWords`). The window is the least the script asks for.
 */
async function measure(items: object[], withWords: Uint8ClampedArray, noWords: Uint8ClampedArray): Promise<Look> {
  const pen = function (): void {} as unknown as { prototype: Record<string, unknown> };
  pen.prototype.fillText = (): void => {};
  pen.prototype.strokeText = (): void => {};
  const box: Record<string, unknown> = { __composed: { items }, __noWords: false, CanvasRenderingContext2D: pen };
  box.window = box;
  box.document = {
    getElementById: () => ({ width: W, height: H }),
    createElement: () => ({ width: 0, height: 0, getContext: () => ({ clearRect: (): void => {}, drawImage: (): void => {}, getImageData: () => ({ width: W, height: H, data: box.__noWords === true ? noWords : withWords }) }) }),
  };
  box.game = { openLive: (): void => {}, openScreen: (): void => {}, draw: async (): Promise<void> => {}, screen: () => ({ id: 'made', moment: 'made' }) };
  box.fetch = async () => ({ json: async () => ({ parts: {} }) });
  vm.createContext(box);
  vm.runInContext(INPAGE, box);
  return (box.__measure as (id: string, moment: string, live: boolean, other: string[], before: null) => Promise<Look>)('made', 'made', false, ['other', 'other'], null);
}

/** The plate, and the word that is read: its room is the plate's, its ink (capitals 22 px high) stands in the middle of the plate's face. */
const BOX: Box = { x: 100, y: 120, width: 200, height: 56 };
const BADGE_INK: Ink = [120, 137, 280, 159];
const badge = word('Evolution', BOX, 32, 0xdcdcdc);
const plate = { kind: 'rect', rect: BOX, piece: { part: PLATE }, alpha: 1 };

/** The look: the plate, the badge word, and one other word with its ink where the case lays it. What is read of the badge word, and the judge's rows of it. */
async function read(other: ReturnType<typeof word>, otherInk: Ink[]): Promise<{ same: boolean; read: object; verdict: object[] }> {
  const noWords = picture(GROUND);
  fill(noWords, [BOX.x, BOX.y, BOX.x + BOX.width, BOX.y + BOX.height], FACE);
  const withWords = Uint8ClampedArray.from(noWords);
  fill(withWords, BADGE_INK, LIGHT);
  for (const ink of otherInk) fill(withWords, ink, GOLD);
  const look = await measure([plate, badge, other], withWords, noWords);
  const k = look.inks.find((one) => one.n === 1)!;
  const rows = (judge(look, register, edges).rows as Row[]).filter((r) => r.text === badge.text);
  return {
    same: look.same,
    read: { ink: k.ink, cap: k.cap, base: k.base, edge: k.edge },
    verdict: rows.map((r) => ({ judged: r.judged, off: r.off, down: r.down, judgedAcross: r.judgedAcross, offAcross: r.offAcross, across: r.across })),
  };
}

/** What the badge word's reading holds when it is its own (its ink's box, its capitals' top, its line), and the judge's one row of it: judged, in the middle. */
const OWN = {
  read: { ink: [...BADGE_INK], cap: BADGE_INK[1], base: BADGE_INK[3], edge: false },
  verdict: [{ judged: true, off: false, down: 0, judgedAcross: true, offAcross: false, across: 0 }],
};

/** The name's room, one line high (40 px for a 28 px word at 1.2), that begins where the plate ends: under the plate, or over it. */
const UNDER: Box = { x: 60, y: BOX.y + BOX.height, width: 280, height: 40 };
const OVER: Box = { x: 60, y: BOX.y - 40, width: 280, height: 40 };
/** One line of it, inside its room (capitals 20 px high, in the room's middle). */
const oneLine = (room: Box): Ink[] => [[110, room.y + 10, 290, room.y + 30]];
/**
 * Its two lines, as a block of two lines stands about the middle of the room (each line 34 px, its capitals 20 px): the first
 * line begins 7 px over the room, the last ends 7 px under it. Between the badge word's ink and the name's there are 10 px of the plate's face.
 */
const twoLines = (room: Box): Ink[] => [[130, room.y - 7, 270, room.y + 13], [150, room.y + 27, 250, room.y + 47]];
/** A word beside the plate, its room beginning where the plate ends, wider than its room: 12 px of its ink stand on the plate, 8 px of the face from the badge word's. */
const BESIDE: Box = { x: BOX.x + BOX.width, y: BOX.y, width: 40, height: BOX.height };
const BESIDE_INK: Ink = [288, 137, 352, 159];

describe("the measure of a word's ink where another word's ink reaches past that word's own room into this word's (row O2967)", () => {
  it('reads the made pictures as they are made: with the name on one line inside its room, the badge word has its own ink and is judged in the middle', async () => {
    for (const room of [UNDER, OVER]) {
      const got = await read(word('Sunderlance Reborn', room, 28, 0xffec9c), oneLine(room));
      expect(got.same).toBe(true);
      expect({ read: got.read, verdict: got.verdict }).toEqual(OWN);
    }
  });

  it('the name under the plate, told on two lines in its room of one line: its first line, over its room, is not the ink of the badge word', async () => {
    const got = await read(word('Sunderlance Reborn', UNDER, 28, 0xffec9c, ['Sunderlance', 'Reborn']), twoLines(UNDER));
    expect({ read: got.read, verdict: got.verdict }).toEqual(OWN);
  });

  it('the name over the plate, told on two lines in its room of one line: its last line, under its room, is not the ink of the badge word', async () => {
    const got = await read(word('Sunderlance Reborn', OVER, 28, 0xffec9c, ['Sunderlance', 'Reborn']), twoLines(OVER));
    expect({ read: got.read, verdict: got.verdict }).toEqual(OWN);
  });

  it('a word beside the plate, wider than its room: its ink that runs past its room onto the plate is not the ink of the badge word', async () => {
    const got = await read(word('Rank 12', BESIDE, 32, 0xffec9c), [BESIDE_INK]);
    expect({ read: got.read, verdict: got.verdict }).toEqual(OWN);
  });
});
