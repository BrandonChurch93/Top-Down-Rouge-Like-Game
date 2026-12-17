// THE BOXES OF THE BODY TEST. The plan has one measure for "no body uses the danger colour"
// (game-plan/GAME-PLAN-settings.md, Body test: a body pixel is in the window when its colour stands near the
// danger stroke or fill, and a body passes at no more than a small share of its pixels in the window), run and
// cured by the packer at the cut on every part that says the word (tests/world/bodies/big/danger-word.test.ts).
// One body of this unit carries the colour as his own paint: the Brigand Quarrelmaster's bolts are fletched red,
// three in the quiver on his back and five on the loaded bow, as he stands on the sheet Brandon approved. Left
// to the packer, the frames that come out over the line at the cut are recoloured and the others are not, so
// the fletching would change its colour from key to key. So his part names the fletching, frame by frame, in
// the sheets' builder's form (Dec 12, 2026, 3:09 AM MT): on the frame's own row of part.json,
// `"dangerExclude": [[x0, y0, x1, y1], ...]`, whole numbers from 0 in the pixels of that frame's own source
// picture (the "file", before trim and scale), right and bottom not included; only on a frame of one "file",
// only on a part that says the word. Inside a box the packer neither counts nor recolours.
// A box is the owner's word and is held narrow here: every pixel of a frame's own picture that stands in the
// window lies in a box, every box holds such a pixel, a frame with none carries no box, and the boxes of a frame
// hold a small share of its body. The window is read from the plan's line; nothing here is a number of the game.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { readPng } from '../png';
import type { Picture } from '../png';

/** The limit of a test of this file, in milliseconds: it reads every picture of one body. A limit of the machine's time, not an expect of the game. */
const FILE_LIMIT_MS = 600_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(__dirname, '../../../..');
const text = (file: string): string => readFileSync(join(ROOT, file), 'utf8');
const read = <T>(file: string): T => JSON.parse(text(file)) as T;

const WORD = 'dangerTest';
const BOX = 'dangerExclude';
const PARTS = Object.keys(read<{ parts: Record<string, unknown> }>('src/world/bodies/big/keys.json').parts);
/** The one part of the unit whose folder this painter does not write. */
const NOT_MINE = 'body-la1-fox-plunder-rider';
const MINE = PARTS.filter((p) => p !== NOT_MINE);
/** The body whose own paint holds the colour. */
const QUARRELMASTER = 'body-la1-brigand-quarrelmaster';
const MAKER = `assets-src/${QUARRELMASTER}/make-part.py`;
/** The most of a frame's body its boxes may hold: a limit of this file on how wide an owner's word may reach, not a number of the game. */
const BOXED_MOST = 1 / 20;

type Row = Record<string, unknown> & { name: string };
interface Part { part: string; frames: Row[] }
/** The rows of a part: part.json's, and further.json's where the part holds one (the stronger form, in no pack). */
function rowsOf(part: string): { said: boolean; rows: Row[] } {
  const whole = read<Part & Record<string, unknown>>(`assets-src/${part}/part.json`);
  const aside = `assets-src/${part}/further.json`;
  const more = existsSync(join(ROOT, aside)) ? read<Part>(aside).frames : [];
  return { said: whole[WORD] === true, rows: [...whole.frames, ...more] };
}

/** The plan's window, from its own line: the alpha a body pixel stands over, the distance, the two colours. */
function planWindow(): { over: number; under: number; colours: number[][] } {
  const line = text('game-plan/GAME-PLAN-settings.md').split('\n').find((l) => l.startsWith('- Body test, the one measure'));
  if (line === undefined) throw new Error('game-plan/GAME-PLAN-settings.md holds no line of the body test');
  const over = /body = alpha over (\d+)/.exec(line);
  const near = /dE76 is under (\d+) \(strictly less\) from the default core stroke `#([0-9A-Fa-f]{6})` or fill `#([0-9A-Fa-f]{6})`/.exec(line);
  if (over === null || near === null) throw new Error('the line of the body test is not written as this file reads it');
  const rgb = (hex: string): number[] => [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return { over: Number(over[1]), under: Number(near[1]), colours: [rgb(near[2]!), rgb(near[3]!)] };
}

/** CIELAB of an sRGB colour, D65: the standard's own numbers, none of the game. */
function lab(r: number, g: number, b: number): [number, number, number] {
  const lin = (c: number): number => { const v = c / 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const f = (t: number): number => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  const x = f((0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047);
  const y = f(0.2126729 * R + 0.7151522 * G + 0.072175 * B);
  const z = f((0.0193339 * R + 0.119192 * G + 0.9503041 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

const WINDOW = planWindow();
const NEAR = WINDOW.colours.map(([r, g, b]) => lab(r!, g!, b!));
/** Is this colour in the plan's window. */
function inWindow(r: number, g: number, b: number): boolean {
  const p = lab(r, g, b);
  return NEAR.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < WINDOW.under);
}
type Box = [number, number, number, number];
/** What a picture holds: its body pixels, those in the window, and of both how many lie in the boxes. */
function measure(p: Picture, boxes: Box[]): { body: number; inside: number; boxedBody: number; outside: number; empty: number } {
  const held = boxes.map(() => 0);
  let body = 0;
  let inside = 0;
  let boxedBody = 0;
  let outside = 0;
  for (let y = 0; y < p.height; y++) {
    for (let x = 0; x < p.width; x++) {
      const i = (y * p.width + x) * 4;
      if (p.rgba[i + 3]! <= WINDOW.over) continue;
      body += 1;
      const at = boxes.map(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1);
      if (at.includes(true)) boxedBody += 1;
      if (!inWindow(p.rgba[i]!, p.rgba[i + 1]!, p.rgba[i + 2]!)) continue;
      inside += 1;
      if (!at.includes(true)) outside += 1;
      at.forEach((a, k) => { if (a) held[k]! += 1; });
    }
  }
  return { body, inside, boxedBody, outside, empty: held.filter((n) => n === 0).length };
}
/** Is this the form of a list of boxes on a picture of this size. */
function formed(value: unknown, width: number, height: number): value is Box[] {
  return Array.isArray(value) && value.length > 0 && value.every((b) => Array.isArray(b) && b.length === 4 && b.every((n) => Number.isInteger(n))
    && b[0] >= 0 && b[0] < b[2] && b[2] <= width && b[1] >= 0 && b[1] < b[3] && b[3] <= height);
}

describe('the boxes of the body test in the big bodies\' parts', () => {
  it('reads the plan\'s window, and tells a colour in it from one out of it', () => {
    expect(WINDOW.colours.length).toBe(2);
    expect(WINDOW.under).toBeGreaterThan(0);
    for (const [r, g, b] of WINDOW.colours) expect(inWindow(r!, g!, b!)).toBe(true);
    expect(inWindow(0, 0, 0)).toBe(false);
    expect(inWindow(255, 255, 255)).toBe(false);
    const [r, g, b] = WINDOW.colours[0]!;
    expect(inWindow(g!, r!, b!), 'the stroke with red and green changed over').toBe(false);
  });

  it('CONTROL: measures a picture made here, a box that holds the colour and a box that holds none', () => {
    const [r, g, b] = WINDOW.colours[1]!;
    const solid = WINDOW.over + 1;
    // four pixels in a row: the colour, a grey, the colour too faint to be body, a grey
    const p: Picture = { width: 4, height: 1, rgba: new Uint8Array([r!, g!, b!, solid, 90, 90, 90, solid, r!, g!, b!, WINDOW.over, 90, 90, 90, solid]) };
    expect(measure(p, [])).toEqual({ body: 3, inside: 1, boxedBody: 0, outside: 1, empty: 0 });
    expect(measure(p, [[0, 0, 1, 1]])).toEqual({ body: 3, inside: 1, boxedBody: 1, outside: 0, empty: 0 });
    expect(measure(p, [[1, 0, 4, 1]])).toEqual({ body: 3, inside: 1, boxedBody: 2, outside: 1, empty: 1 });
    expect(formed([[0, 0, 1, 1]], 4, 1)).toBe(true);
    expect(formed([], 4, 1)).toBe(false);
    expect(formed([[0, 0, 5, 1]], 4, 1), 'past the right edge').toBe(false);
    expect(formed([[1, 0, 1, 1]], 4, 1), 'no width').toBe(false);
    expect(formed([[0, 0, 1.5, 1]], 4, 1), 'not whole').toBe(false);
    expect(formed([[0, 0, 1]], 4, 1), 'three numbers').toBe(false);
    expect(formed('0,0,1,1', 4, 1)).toBe(false);
  });

  it('finds every box in the sheets\' form: on a frame of one file, in a part that says the word, whole numbers inside the frame\'s own picture', () => {
    const wrong: string[] = [];
    for (const part of MINE) {
      const { said, rows } = rowsOf(part);
      for (const row of rows) {
        if (!(BOX in row)) continue;
        if (!said) wrong.push(`${part} ${row.name}: a box in a part that does not say the word`);
        if (typeof row['file'] !== 'string' || 'sheet' in row) { wrong.push(`${part} ${row.name}: a box on a frame that is not of one file`); continue; }
        const p = readPng(join(ROOT, 'assets-src', part, row['file']));
        if (!formed(row[BOX], p.width, p.height)) wrong.push(`${part} ${row.name}: ${JSON.stringify(row[BOX])} on a picture of ${p.width} by ${p.height}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('finds a box on no other body of this painter: a box is said of one body\'s own paint', () => {
    const others = MINE.filter((p) => p !== QUARRELMASTER).filter((p) => rowsOf(p).rows.some((row) => BOX in row));
    expect(others).toEqual([]);
  });

  it('finds every pixel of the Quarrelmaster\'s own pictures that stands in the window inside a box, and no box wider than his fletching', () => {
    const { said, rows } = rowsOf(QUARRELMASTER);
    expect(said).toBe(true);
    const open: string[] = [];
    const wide: string[] = [];
    let boxed = 0;
    for (const row of rows) {
      const p = readPng(join(ROOT, 'assets-src', QUARRELMASTER, row['file'] as string));
      const boxes = BOX in row && formed(row[BOX], p.width, p.height) ? row[BOX] : [];
      const m = measure(p, boxes);
      expect(m.body, row.name).toBeGreaterThan(0);
      if (m.outside > 0) open.push(`${row.name}: ${m.outside} of its ${m.inside} pixels in the window lie in no box`);
      if (m.empty > 0) wide.push(`${row.name}: ${m.empty} of its ${boxes.length} boxes hold no pixel in the window`);
      if (m.boxedBody > BOXED_MOST * m.body) wide.push(`${row.name}: its boxes hold ${m.boxedBody} of its ${m.body} body pixels`);
      if (boxes.length > 0) boxed += 1;
    }
    expect(open).toEqual([]);
    expect(wide).toEqual([]);
    expect(boxed).toBeGreaterThan(0);
  });

  it('has the boxes written by the Quarrelmaster\'s own maker, from the plan\'s line', () => {
    const maker = text(MAKER);
    expect(maker.includes(`'${BOX}'`), `${MAKER} names ${BOX}`).toBe(true);
    expect(maker.includes('Body test, the one measure'), `${MAKER} reads the plan's line of the body test`).toBe(true);
    // CONTROL: the reading tells a maker without the box from one with it
    expect(`part = {'${WORD}': True}`.includes(`'${BOX}'`)).toBe(false);
    expect(`BOX_KEY = '${BOX}'`.includes(`'${BOX}'`)).toBe(true);
  });
});
