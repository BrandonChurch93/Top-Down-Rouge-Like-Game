// THE STACK PIP OF CHILL AS A PICTURE IN THE PACK EVERY LAND LOADS (the lead's pk11 of Dec 9, 2026, 1:51 PM MT:
// "the painted Chill pip, one small picture, asked by the marks painter"; the marks painter's mail of 1:57 PM MT:
// the pip laid by code has hard edges and takes many shapes over a walking foe, "a picture cures it").
//
// THE LOOK IS THE CODE'S (src/world/marks/status.ts, STATUS_PIP and STATUS_MARK: a round blue middle, the marks'
// outline about it; a working look, Brandon's to refuse), drawn by assets-src/status-pip/draw.py with a soft
// edge AT THE FIVE MARKS' OWN PX A L, so it goes into the pack pixel for pixel as they do and no scaler touches
// it. Every measure and both colours are read here from the marks painter's module and his list; none is typed.
//
// PICK: a part of its own, `status-pip`, made by code, and not a sixth frame of `status-mark`: that folder is
// held to the marks painter's five cuts and two references and nothing else (status-marks.test.ts), and a
// frame of it must name a generated original it was made from (pipeline/art/pack.mjs l.284); the pip has none.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
import { ROOT, SHARED_PACK, readPart } from '../../../pipeline/art/pack.mjs';
import { SHARED } from '../../../src/world/index';
import { STATUS_MARK, STATUS_PICTURE, STATUS_PIP } from '../../../src/world/marks/status';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';

/** The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's time, not a number of the game. */
const FILE_LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The part and its one frame. */
const PART = 'status-pip';
const FRAME = `${PART}/pip`;
const FOLDER = `assets-src/${PART}`;
/** The marks painter's list of his five cuts: the size of a mark in L stands there. */
const HIS_LIST = 'assets-src/marks/status/pack.json';

const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const his = JSON.parse(read(HIS_LIST).toString()) as { pxPerL: number; parts: Record<string, { sizeL: number; pxPerL: number }> };
const packFile = (name: string): string => join(ROOT, 'public/assets', SHARED_PACK, name);
const pack = (): PackJson => JSON.parse(readFileSync(packFile('pack.json'), 'utf8')) as PackJson;
/** The pip with its outline, across, in L: twice its middle's radius and the outline's breadth, of the mark's size. */
const acrossL = (): number => 2 * (STATUS_PIP.r + STATUS_MARK.rim) * his.parts[STATUS_PICTURE.part]!.sizeL;
/** The same in pixels of the five marks' cut. */
const acrossPx = (): number => acrossL() * his.pxPerL;
/** The cut picture of the part's folder. */
const cut = (): { width: number; height: number; data: Uint8Array } => decodePng(read(`${FOLDER}/pip.png`), FRAME) as { width: number; height: number; data: Uint8Array };
const rgb = (c: number): number[] => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

describe('the stack pip of Chill: the part\'s folder', () => {
  it('is what its script draws from the marks painter\'s measures: a change of his is seen by the check', () => {
    const out = execFileSync('python3', [join(ROOT, FOLDER, 'draw.py'), '--check'], { cwd: ROOT }).toString();
    expect(out.trim().split('\n').pop()).toBe('draw.py --check: whole');
  });

  it('carries no line number of a file of another owner: a line added to his file moves nothing here (the landing builder, Dec 9, 2026, 6:54 PM MT)', () => {
    // MEASURED by him on the dry join of B2: the marks painter's 3a7372d1 lengthened src/world/marks/status.ts by
    // a line, the pick of part.json said that file's line of STATUS_PIP.r, and `draw.py --check` turned red with
    // nothing of the pip changed. The pick names his words (STATUS_PIP.r, STATUS_MARK, sizeL); the folder's own
    // file keeps its lines.
    const m = JSON.parse(read(`${FOLDER}/part.json`).toString()) as { size: { pick: string } };
    const numbered = [...m.size.pick.matchAll(/([\w./-]+\.(?:ts|json|py|md)) l\.\d+/g)].map((hit) => hit[1]!);
    expect(numbered.filter((file) => !file.startsWith('assets-src/status-mark/'))).toEqual([]);
    for (const word of ['src/world/marks/status.ts', 'STATUS_PIP.r', 'STATUS_MARK', 'assets-src/marks/status/pack.json', 'sizeL']) expect(m.size.pick, word).toContain(word);
  });

  it('is a part made by code of the pack every land loads, at the five marks\' px a L and closer cut, the least square that holds the code\'s pip', () => {
    const m = JSON.parse(read(`${FOLDER}/part.json`).toString()) as { part: string; pack: string; made: string; size: { px: number; L: number; closer: string }; frames: { name: string; file: string }[] };
    const five = JSON.parse(read(`assets-src/${STATUS_PICTURE.part}/part.json`).toString()) as { size: { px: number; L: number; closer: string } };
    expect([m.part, m.made]).toEqual([PART, 'code']);
    expect([m.pack, SHARED_PACK]).toEqual([SHARED, SHARED]);
    expect(m.frames.map((f) => `${PART}/${f.name}`)).toEqual([FRAME]);
    expect([m.frames[0]!.file, m.size.px / m.size.L]).toEqual(['pip.png', his.pxPerL]);
    expect([m.size.px, m.size.L, m.size.closer]).toEqual([five.size.px, five.size.L, five.size.closer]);
    const got = readPart(join(ROOT, FOLDER), ROOT) as { faults: string[] };
    expect(got.faults).toEqual([]);
    // the picture: as wide as high, and not a pixel wider than the round asks
    const png = cut();
    expect(png.width).toBe(png.height);
    expect(png.width).toBeGreaterThanOrEqual(acrossPx());
    expect(png.width - acrossPx()).toBeLessThan(1);
    // and the round in it is as large as the code's pip with its outline: its cover is that round's
    let cover = 0;
    for (let i = 3; i < png.data.length; i += 4) cover += png.data[i]! / 255;
    const round = Math.PI * (acrossPx() / 2) ** 2;
    expect(Math.abs(cover - round) / round).toBeLessThan(0.01);
  });
});

describe('the stack pip of Chill: in the pack every land loads', () => {
  const json = pack();
  afterAll(() => drop(json));

  it('is held by its name at the px a L of the five marks, the pixels of its cut', () => {
    const f = json.frames[FRAME];
    expect(f, FRAME).toBeDefined();
    const part = json.parts[PART]!;
    const five = json.parts[STATUS_PICTURE.part]!;
    expect(part.pxPerL).toBeCloseTo(five.pxPerL, 5);
    expect(part.closer).toBe(five.closer);
    const png = cut();
    expect([f!.w, f!.h]).toEqual([png.width, png.height]);
    expect(f!.wL).toBeCloseTo(png.width / his.pxPerL, 4);
  });

  it('shows in the sheet as it ships the code\'s look: the blue middle, the marks\' outline about it, clear corners, a soft edge', () => {
    const f = json.frames[FRAME]!;
    const file = json.sheets[f.sheet]!.file;
    expect(existsSync(packFile(file)), file).toBe(true);
    const bytes = readFileSync(packFile(file));
    const sheet = (file.endsWith('.png') ? decodePng(bytes, file) : decodeWebp(bytes)) as { width: number; height: number; data: Uint8Array };
    const at = (x: number, y: number): number[] => { const i = ((f.y + y) * sheet.width + f.x + x) * 4; return [...sheet.data.subarray(i, i + 4)]; };
    // pixel for pixel the cut: every pixel that shows, and its alpha everywhere (under a clear pixel the pack keeps no colour)
    const png = cut();
    let other = 0;
    for (let y = 0; y < png.height; y += 1) for (let x = 0; x < png.width; x += 1) {
      const a = (y * png.width + x) * 4;
      const got = at(x, y);
      const alpha = png.data[a + 3]!;
      if (!(alpha === got[3] && (alpha === 0 || (png.data[a] === got[0] && png.data[a + 1] === got[1] && png.data[a + 2] === got[2])))) other += 1;
    }
    expect(other).toBe(0);
    const half = f.w / 2;
    const mid = Math.floor(half);
    // the middle: the pip's blue, whole
    expect(at(mid, mid)).toEqual([...rgb(STATUS_PIP.blue), 255]);
    // the outline: halfway through its breadth, to the left of the middle, on the middle's row
    const ring = (acrossPx() / 2) * (STATUS_PIP.r + STATUS_MARK.rim / 2) / (STATUS_PIP.r + STATUS_MARK.rim);
    expect(at(Math.floor(half - ring), mid)).toEqual([...rgb(STATUS_MARK.outline), 255]);
    // the four corners are clear, and the round reaches each side
    for (const [x, y] of [[0, 0], [f.w - 1, 0], [0, f.h - 1], [f.w - 1, f.h - 1]] as const) expect(at(x, y)[3], `corner ${x},${y}`).toBe(0);
    for (const [x, y] of [[mid, 0], [mid, f.h - 1], [0, mid], [f.w - 1, mid]] as const) expect(at(x, y)[3], `side ${x},${y}`).toBeGreaterThan(0);
    // the soft edge the code's pip lacks: pixels neither clear nor whole
    let soft = 0;
    for (let y = 0; y < f.h; y += 1) for (let x = 0; x < f.w; x += 1) { const a = at(x, y)[3]!; if (a > 0 && a < 255) soft += 1; }
    expect(soft).toBeGreaterThan(0);
  });

  it('is found by the game\'s register once the pack is held, and not before', () => {
    expect(frameInfo(FRAME)).toBeNull();
    hold(json);
    const f = frameInfo(FRAME);
    expect(f).not.toBeNull();
    expect([f!.w, f!.h]).toEqual([json.frames[FRAME]!.w, json.frames[FRAME]!.h]);
  });
});
