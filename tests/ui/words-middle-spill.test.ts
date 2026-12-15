// WHAT OF ANOTHER WORD'S LINES STANDS OUTSIDE ITS ROOM (row O2967; tests/ui/words-middle-inpage.js `spillOf`), clause by clause, on pictures made here as
// floor reader 9's test makes them (tests/ui/words-middle-others-ink.test.ts: the page's measure run in a made window with no browser, its two pictures
// handed to it as it asks the canvas for them). That file holds the fault itself (the name on two lines under and over the plate); this one holds the
// rule's own clauses: a word whose ink TOUCHES such ink is set aside and not judged; the over-reach is laid by the word's `valign`; a word of many lines
// that the painter shrinks into its room has none. Every number below is the test's own; none is the game's.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { judge } from './words-middle.mjs';

/** The time limit of each test here: it reads the kit's register and the edges' table. */
const MS = 60_000;
const at = (...parts: string[]): string => new URL(`../../${parts.join('/')}`, import.meta.url).pathname;
const register = JSON.parse(readFileSync(at('public', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).parts as Record<string, { kind?: string }>;
const edges = JSON.parse(readFileSync(at('src', 'ui', 'part-edges.json'), 'utf8')).parts as Record<string, { flat?: number[]; face?: number[] }>;
const INPAGE = readFileSync(at('tests', 'ui', 'words-middle-inpage.js'), 'utf8');

interface Box { x: number; y: number; width: number; height: number }
type Ink = [number, number, number, number];
type Shade = [number, number, number];
interface Read { n: number; ink?: number[]; cap?: number; base?: number; edge?: boolean; touched?: boolean }
interface Look { items: { kind: string; text?: string }[]; inks: Read[]; same: boolean; w: number; h: number }
interface Row { text: string; judged: boolean; off: boolean; down: number }
interface Told { told: string[]; valign?: 'top' | 'middle' | 'bottom'; lines?: number; lineHeight?: number }

const W = 400;
const H = 300;
const GROUND: Shade = [12, 12, 16];
const FACE: Shade = [60, 70, 90];
const LIGHT: Shade = [220, 220, 220];
const GOLD: Shade = [255, 236, 156];

const flatOf = (part: string): (number | undefined)[] => edges[part]!.flat ?? [edges[part]!.face?.[1], edges[part]!.face?.[3]];
const PLATE = Object.keys(register).find((part) => register[part]!.kind === 'plate' && edges[part] !== undefined && flatOf(part)[0] === flatOf(part)[1])!;

const picture = (shade: Shade): Uint8ClampedArray => {
  const d = new Uint8ClampedArray(W * H * 4);
  for (let p = 0; p < d.length; p += 4) { d[p] = shade[0]; d[p + 1] = shade[1]; d[p + 2] = shade[2]; d[p + 3] = 255; }
  return d;
};
/** Paints [left, top, right, bottom): the far ends are the first px not painted. */
const fill = (d: Uint8ClampedArray, [x0, y0, x1, y1]: Ink, shade: Shade): void => {
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { const p = (y * W + x) * 4; d[p] = shade[0]; d[p + 1] = shade[1]; d[p + 2] = shade[2]; }
};
/** A word as the composer tells one. */
const word = (text: string, rect: Box, sizePx: number, color: number, more: Told = { told: [text] }) => ({
  kind: 'text', rect, text, color: { color, alpha: 1 }, sizePx, weight: 700, align: 'center', valign: 'middle', lines: 1, lineHeight: 1.2, alpha: 1, unit: 1, caps: true, ...more,
});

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

/** The plate and the word that is read: its room is the plate's; its ink, where a case lays none of its own, stands in the middle of the plate's face. */
const BOX: Box = { x: 100, y: 120, width: 200, height: 56 };
const BADGE_INK: Ink = [120, 137, 280, 159];
const badge = word('Abcde', BOX, 32, 0xdcdcdc);
const plate = { kind: 'rect', rect: BOX, piece: { part: PLATE }, alpha: 1 };

/** The look of a case: the plate, the badge word with `ink`, one other word with its ink. What is read of the badge word, the judge's rows of it and what it set aside. */
async function read(other: ReturnType<typeof word>, otherInk: Ink[], ink: Ink = BADGE_INK): Promise<{ read: Read; rows: Row[]; aside: Record<string, number> }> {
  const noWords = picture(GROUND);
  fill(noWords, [BOX.x, BOX.y, BOX.x + BOX.width, BOX.y + BOX.height], FACE);
  const withWords = Uint8ClampedArray.from(noWords);
  fill(withWords, ink, LIGHT);
  for (const one of otherInk) fill(withWords, one, GOLD);
  const look = await measure([plate, badge, other], withWords, noWords);
  const verdict = judge(look, register, edges) as { rows: Row[]; aside: Record<string, number> };
  return { read: look.inks.find((one) => one.n === 1)!, rows: verdict.rows.filter((r) => r.text === badge.text), aside: verdict.aside };
}
const OWN = [...BADGE_INK];

/** A room one line high (40 px) that begins where the plate ends: under it, or over it. */
const UNDER: Box = { x: 60, y: BOX.y + BOX.height, width: 280, height: 40 };
const OVER: Box = { x: 60, y: BOX.y - 40, width: 280, height: 40 };

describe("what of another word's told lines stands outside its room is not this word's ink, and is not guessed at (row O2967)", () => {
  it("a word whose ink touches the ink of another word's line outside that word's room is set aside, by a line of its own, and not judged", async () => {
    // A name of 40 px on two lines (48 px a line): its first line's em begins 24 px over its room, on the plate, 7 px over the foot of the badge word's ink.
    const name = word('Fghij Klmno', UNDER, 40, 0xffec9c, { told: ['Fghij', 'Klmno'] });
    const got = await read(name, [[130, UNDER.y - 16, 270, UNDER.y + 12], [150, UNDER.y + 32, 250, UNDER.y + 60]]);
    expect(got.read.touched).toBe(true);
    expect(got.rows).toEqual([]);
    const whys = Object.keys(got.aside).filter((why) => why.includes("another word's lines"));
    expect(whys.length).toBe(1);
    expect(got.aside[whys[0]!]).toBe(1);
  }, MS);

  it('the same name with air between its first line and the badge word: the badge word is read as its own, judged, and nothing is set aside for it', async () => {
    const name = word('Fghij Klmno', UNDER, 28, 0xffec9c, { told: ['Fghij', 'Klmno'] });
    const got = await read(name, [[130, UNDER.y - 7, 270, UNDER.y + 13], [150, UNDER.y + 27, 250, UNDER.y + 47]]);
    expect(got.read.touched).toBe(false);
    expect(got.read.ink).toEqual(OWN);
    expect(got.rows.map((r) => [r.judged, r.off, r.down])).toEqual([[true, false, 0]]);
    expect(Object.keys(got.aside).filter((why) => why.includes("another word's lines"))).toEqual([]);
  }, MS);

  it("a name set at its room's TOP over the plate: all of its over-reach stands under its room, and its last line there is not the badge word's ink", async () => {
    // 20 px on two lines of 24 px in a room of 40 px: from the room's top the lines end 6 px under it; set in the middle they would end 2 px under it.
    const lines: Ink[] = [[130, OVER.y + 7, 270, OVER.y + 21], [150, OVER.y + 31, 250, OVER.y + 45]];
    const top = await read(word('Fghij Klmno', OVER, 20, 0xffec9c, { told: ['Fghij', 'Klmno'], valign: 'top' }), lines);
    expect(top.read.ink).toEqual(OWN);
    expect(top.read.touched).toBe(false);
    // The same pictures of a name said to stand in the MIDDLE of its room: no painter lays its ink 5 px under its room, and it is not left to the name.
    const middle = await read(word('Fghij Klmno', OVER, 20, 0xffec9c, { told: ['Fghij', 'Klmno'] }), lines);
    expect(middle.read.ink).toEqual([BADGE_INK[0], BOX.y + 2, BADGE_INK[2], BADGE_INK[3]]);
  }, MS);

  it("a name set at its room's FOOT under the plate: all of its over-reach stands over its room, and its first line there is not the badge word's ink", async () => {
    const lines: Ink[] = [[130, UNDER.y - 5, 270, UNDER.y + 9], [150, UNDER.y + 19, 250, UNDER.y + 33]];
    const foot = await read(word('Fghij Klmno', UNDER, 20, 0xffec9c, { told: ['Fghij', 'Klmno'], valign: 'bottom' }), lines);
    expect(foot.read.ink).toEqual(OWN);
    expect(foot.read.touched).toBe(false);
    // The same pictures of a name said to stand in the MIDDLE of its room: its lines begin 2 px over it, and what stands higher is not left to the name.
    const middle = await read(word('Fghij Klmno', UNDER, 20, 0xffec9c, { told: ['Fghij', 'Klmno'] }), lines);
    expect(middle.read.ink).toEqual([BADGE_INK[0], BADGE_INK[1], BADGE_INK[2], UNDER.y - 2]);
  }, MS);

  it('a word of many lines that the painter shrinks into its room spills nothing: ink of the badge word that stands low on its plate stays its own', async () => {
    // Three told lines of 20 px at 30 px a line in a room of 40 px for two lines: drawn no taller than the room. Unshrunk they would reach 20 px onto the plate.
    const LOW: Ink = [120, 137, 280, 170];
    const lines: Ink[] = [[130, UNDER.y + 3, 270, UNDER.y + 9], [150, UNDER.y + 16, 250, UNDER.y + 22], [150, UNDER.y + 29, 250, UNDER.y + 35]];
    const got = await read(word('Fghij Klmno Prstu', UNDER, 20, 0xffec9c, { told: ['Fghij', 'Klmno', 'Prstu'], lines: 2, lineHeight: 1.5 }), lines, LOW);
    expect(got.read.ink).toEqual([...LOW]);
    expect(got.read.touched).toBe(false);
  }, MS);

  it('a word whose lines the composer did not tell (the page breaks it) is left as it was: no reach is known of it, and none is made up', async () => {
    const lines: Ink[] = [[130, UNDER.y - 7, 270, UNDER.y + 13], [150, UNDER.y + 27, 250, UNDER.y + 47]];
    const { told: _none, ...untold } = word('Fghij Klmno', UNDER, 28, 0xffec9c);
    const got = await read(untold as ReturnType<typeof word>, lines);
    expect(got.read.touched).toBe(false);
    expect(got.read.ink).toEqual([BADGE_INK[0], BADGE_INK[1], BADGE_INK[2], UNDER.y]);
  }, MS);
});
