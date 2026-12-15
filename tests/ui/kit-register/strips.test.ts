// A PICTURE WRITTEN AS THE STRIPS OF ITS BAND (kit/REQUESTS.md R210, line 1; the lead's g3p12 of Dec 9, 2026,
// 9:12 PM MT: "strips (left, top, right, bottom) on a row that keeps every number of the whole picture and ONE
// file"). STATED by the sandbox prober, as the kit's builder hands it on: "a frame's picture is decoded whole
// though its middle is clear; written as strips of its band it holds 13.4 MB less in 12 files".
// A row may carry `strips`, how far each strip of its band reaches in from the picture's edge, in whole px. Its
// file is then the PACK (tests/ui/kit-register/strips.py tells its shape and writes and reads it): the four
// strips alone, the middle they leave not stored. Every other number of the row stays the whole picture's, so a
// screen is laid at the same place with the word as without, and the painter draws the strips as crops.
// Read on a piece laid whole (the two page frames first) and on a frame, whatever its slices: the word tells
// how the picture is STORED, never how it is laid, so a strip may be thinner or thicker than a slice.
// Held on a made register; the made-up sizes and boxes of this file are no number of the game.
import '../fit/limit-files';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { COMMITTED, COMMITTED_FAULTS, REPEATS, STRETCH, STRIP_APRON, framePieces, lay, readRegister, stripBoxes, type FramePiece, type KitRegister, type Piece, type Sides } from '../../../src/ui/kit-register';
import type { Rect } from '../../../src/ui/window-rule';
import { NONE, WRITTEN, madeWrong, mistold } from './written';

/** Whether python3 with Pillow answers here (the script that writes and reads a pack needs both). */
const PILLOW = spawnSync('python3', ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;
const SCRIPT_DIR = fileURLToPath(new URL('.', import.meta.url));
const [MIRRORED] = REPEATS;
const SIDES = ['left', 'top', 'right', 'bottom'] as const;
/** A made picture, wider than high, and strips of four thicknesses, so that no two are taken for each other. */
const SIZE: [number, number] = [200, 120];
const REACH: Sides = { left: 12, top: 8, right: 14, bottom: 10 };
const BLEED: Sides = { left: 3, top: 5, right: 7, bottom: 9 };
/** A made frame's slices: its strips are these. */
const SLICE: Sides = { left: 30, top: 20, right: 40, bottom: 10 };
/** Strips thicker than the slices at the left and the bottom, thinner at the top and the right. */
const MIXED: Sides = { left: SLICE.left + REACH.left, top: REACH.top, right: REACH.right, bottom: SLICE.bottom + REACH.bottom };
const plus = (a: Sides, b: Sides): Sides => ({ left: a.left + b.left, top: a.top + b.top, right: a.right + b.right, bottom: a.bottom + b.bottom });
const BLED_SIZE: [number, number] = [SIZE[0] + BLEED.left + BLEED.right, SIZE[1] + BLEED.top + BLEED.bottom];
const whole = (more: Record<string, unknown>): Record<string, unknown> => ({ file: 'kit/made.png', size: SIZE, kind: 'piece', ...more });
const frame = (more: Record<string, unknown>): Record<string, unknown> => ({ file: 'kit/made.frame.png', size: SIZE, kind: 'frame', slice: SLICE, slice_pt: SLICE.top, ...more });
/** The rows that are read, each beside the same row with no word. */
const GOOD: Record<string, Record<string, unknown>> = {
  'page.strips': whole({ strips: REACH }),
  'page.whole': whole({}),
  'stretch.strips': whole({ kit_kind: STRETCH, strips: REACH }),
  'stretch.whole': whole({ kit_kind: STRETCH }),
  'bled.strips': whole({ size: BLED_SIZE, bleed: BLEED, strips: plus(REACH, BLEED) }),
  'bled.whole': whole({ size: BLED_SIZE, bleed: BLEED }),
  'rails.strips': whole({ strips: { ...REACH, left: 0, right: 0 } }),
  'frame.strips': frame({ strips: SLICE }),
  'frame.whole': frame({}),
  'frame.mirror.strips': frame({ strips: SLICE, repeat: MIRRORED }),
  'frame.mirror.whole': frame({ repeat: MIRRORED }),
  'frame.bled.strips': frame({ size: BLED_SIZE, bleed: BLEED, strips: plus(SLICE, BLEED) }),
  'frame.bled.whole': frame({ size: BLED_SIZE, bleed: BLEED }),
  // Strips thinner than the slices (a corner then lies in two strips), and thicker (a strip then reaches into the slices' middle).
  'frame.thin.strips': frame({ strips: REACH }),
  'frame.thin.whole': frame({}),
  'frame.thick.strips': frame({ strips: plus(SLICE, REACH) }),
  'frame.thick.whole': frame({}),
  'frame.thin.mirror.strips': frame({ strips: REACH, repeat: MIRRORED }),
  'frame.thin.mirror.whole': frame({ repeat: MIRRORED }),
  // Thicker on two sides and thinner on the two others: a mirrored length of a run then lies in two strips, in parts.
  'frame.mixed.mirror.strips': frame({ strips: MIXED, repeat: MIRRORED }),
  'frame.mixed.mirror.whole': frame({ repeat: MIRRORED }),
};
/** The rows whose word cannot be laid: the file of such a row is a pack, so the row is left out and said, never drawn as if it were whole. */
const ILL: Record<string, Record<string, unknown>> = {
  'ill.half': whole({ strips: { ...REACH, top: REACH.top + 1 / 2 } }),
  'ill.three': whole({ strips: { left: REACH.left, top: REACH.top, right: REACH.right } }),
  'ill.under': whole({ strips: { ...REACH, left: -1 } }),
  'ill.none': whole({ strips: { left: 0, top: 0, right: 0, bottom: 0 } }),
  'ill.wide': whole({ strips: { ...REACH, left: SIZE[0] - REACH.right + 1 } }),
  'ill.high': whole({ strips: { ...REACH, top: SIZE[1] - REACH.bottom + 1 } }),
  'ill.word': whole({ strips: true }),
  'ill.plate': { file: 'kit/made.plate.png', size: SIZE, kind: 'plate', caps: [SLICE.left, SLICE.right], strips: REACH },
  'ill.turned': whole({ turned: true, strips: REACH }),
  'ill.floor': whole({ px_per_pt: 2, strips: REACH }),
  'ill.ink': whole({ ink: true, ink_colour: '#FFFFFF', strips: REACH }),
};
/** Each row with a file of its own, by its name: a file is a pack for every row that names it or for none (the rows of SHARED). */
const apart = (rows: Record<string, Record<string, unknown>>): Record<string, Record<string, unknown>> =>
  Object.fromEntries(Object.entries(rows).map(([name, row]) => [name, { ...row, file: `kit/${name}.png` }]));
const READ = readRegister({ version: 1, fonts: {}, parts: apart({ ...GOOD, ...ILL }) });
/** Rows that name one file between them: the same strips on both (read), strips on one and none on the other, other strips on each (left out). */
const SHARED = {
  same: { 'same.piece': whole({ file: 'kit/same.png', strips: SLICE }), 'same.frame': frame({ file: 'kit/same.png', strips: SLICE }) },
  mixed: {
    'half.strips': whole({ file: 'kit/half.png', strips: REACH }),
    'half.whole': whole({ file: 'kit/half.png' }),
    'other.reach': whole({ file: 'kit/other.png', strips: REACH }),
    'other.slice': frame({ file: 'kit/other.png', strips: SLICE }),
  },
};
const READ_SHARED = readRegister({ version: 1, fonts: {}, parts: { ...SHARED.same, ...SHARED.mixed } });
const MADE: KitRegister = READ.register;
const piece = (part: string, more: Partial<Piece> = {}): Piece => ({ part, pt: 1, ...more });
const box = (width: number, height: number): Rect => ({ x: 11, y: 13, width, height });
/** The boxes a made picture is laid on: its own shape, wider, higher, and larger both ways. */
const BOXES: readonly Rect[] = [box(SIZE[0], SIZE[1]), box(SIZE[0] * 3, SIZE[1]), box(SIZE[0], SIZE[1] * 3), box(SIZE[0] * 2.5, SIZE[1] * 1.75)];
/** A box no higher than a made frame's two corners: it leaves no run down. */
const FLAT: Rect = box(SIZE[0] * 2, SLICE.top + SLICE.bottom);
/** The two runs of one way: the top and the foot, or the two sides. */
const PAIR = 2;
/** Less than this of a px is the arithmetic's own. */
const NEAR = 1e-9;
const near = (a: number, b: number): boolean => Math.abs(a - b) < NEAR * (1 + Math.abs(b));
const area = (r: Rect): number => r.width * r.height;
/** Whether two boxes share more than an edge. */
const laps = (a: Rect, b: Rect): boolean => a.x + a.width > b.x + NEAR && b.x + b.width > a.x + NEAR && a.y + a.height > b.y + NEAR && b.y + b.height > a.y + NEAR;
const inside = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - NEAR && inner.y >= outer.y - NEAR && inner.x + inner.width <= outer.x + outer.width + NEAR && inner.y + inner.height <= outer.y + outer.height + NEAR;
const sameBox = (a: Rect, b: Rect): boolean => near(a.x, b.x) && near(a.y, b.y) && near(a.width, b.width) && near(a.height, b.height);
/** A row laid on a box, which is laid whole or by its slices. */
const laid = (part: string, on: Rect) => {
  const out = lay(MADE, piece(part), on);
  if (out.kind !== 'whole' && out.kind !== 'slices') throw new Error(`${part} is laid ${out.kind}`);
  return out;
};
/** The pack of a made picture as this file's own words tell it (the head of strips.py), strip by strip: its box in the whole, its box in the pack, whether it lies turned. */
function told(size: readonly [number, number], reach: Sides): { pack: [number, number]; strips: { of: Rect; source: Rect; turned: boolean }[] } {
  const [w, h] = size;
  const { left: l, top: t, right: r, bottom: b } = reach;
  const s = h - t - b;
  const a = STRIP_APRON;
  return {
    pack: [Math.max(w, s) + a + a, t + b + l + r + a * (SIDES.length + SIDES.length)],
    strips: [
      { of: { x: 0, y: 0, width: w, height: t }, source: { x: a, y: a, width: w, height: t }, turned: false },
      { of: { x: 0, y: h - b, width: w, height: b }, source: { x: a, y: t + a * 3, width: w, height: b }, turned: false },
      { of: { x: 0, y: t, width: l, height: s }, source: { x: a, y: t + b + a * 5, width: s, height: l }, turned: true },
      { of: { x: w - r, y: t, width: r, height: s }, source: { x: a, y: t + b + l + a * 7, width: s, height: r }, turned: true },
    ],
  };
}
/** The place on the canvas of a box of the whole picture, for a picture laid whole. */
const placed = (of: Rect, at: { x: number; y: number; width: number; height: number }, size: readonly [number, number]): Rect => {
  const [sx, sy] = [at.width / size[0], at.height / size[1]];
  return { x: at.x + of.x * sx, y: at.y + of.y * sy, width: of.width * sx, height: of.height * sy };
};

/** The middle of a px, and how far apart the px that are followed stand: every third one, across and down. */
const HALF_PX = 0.5;
const STEP = 3;
/** Where a crop draws a point of its file: across and down the crop as read (a crop that lies turned is read a quarter back), mirrored where the crop is. */
function drawnAt(p: FramePiece, at: { x: number; y: number }): { x: number; y: number } {
  let [u, v] = p.turned === true
    ? [(at.y - p.source.y) / p.source.height, (p.source.width - (at.x - p.source.x)) / p.source.width]
    : [(at.x - p.source.x) / p.source.width, (at.y - p.source.y) / p.source.height];
  if (p.flipX) u = 1 - u;
  if (p.flipY) v = 1 - v;
  return { x: p.rect.x + u * p.rect.width, y: p.rect.y + v * p.rect.height };
}
/** Every place a list of crops draws a point of their file at, in order across and then down. */
const places = (crops: readonly FramePiece[], at: { x: number; y: number }): { x: number; y: number }[] =>
  crops.filter((p) => at.x > p.source.x && at.x < p.source.x + p.source.width && at.y > p.source.y && at.y < p.source.y + p.source.height)
    .map((p) => drawnAt(p, at))
    .sort((a, b) => (near(a.x, b.x) ? a.y - b.y : a.x - b.x));
/**
 * A row with no word as the crops that draw it: a piece the one whole picture on its place; a frame with `repeat`
 * its own crops; any other frame its nine slices, the corners at the scale, the runs and the middle drawn out.
 */
function drawnWhole(at: ReturnType<typeof laid>, size: readonly [number, number]): FramePiece[] {
  const still = { flipX: false, flipY: false };
  if (at.kind === 'whole') return [{ source: { x: 0, y: 0, width: size[0], height: size[1] }, rect: { x: at.x, y: at.y, width: at.width, height: at.height }, ...still }];
  if (at.runs !== undefined) return framePieces(at, size);
  const { cut, scale } = at;
  const way = (first: number, last: number, whole: number, long: number, origin: number): { from: number; long: number; at: number; over: number }[] => [
    { from: 0, long: first, at: origin, over: first * scale },
    { from: first, long: whole - first - last, at: origin + first * scale, over: (long - first - last) * scale },
    { from: whole - last, long: last, at: origin + (long - last) * scale, over: last * scale },
  ];
  const out: FramePiece[] = [];
  for (const d of way(cut.top, cut.bottom, size[1], at.height, at.y)) {
    for (const a of way(cut.left, cut.right, size[0], at.width, at.x)) {
      if (a.long > 0 && d.long > 0 && a.over > 0 && d.over > 0) out.push({ source: { x: a.from, y: d.from, width: a.long, height: d.long }, rect: { x: a.at, y: d.at, width: a.over, height: d.over }, ...still });
    }
  }
  return out;
}

describe('a picture written as the strips of its band (R210)', () => {
  it('THE WORD IS READ on a piece laid whole and on a frame, whatever its slices: four whole lengths in from the picture\'s edges; nothing is said of such a row', () => {
    for (const name of Object.keys(GOOD)) {
      expect(MADE.parts[name], name).toBeDefined();
      expect(MADE.parts[name]!.strips, name).toEqual(GOOD[name]!.strips);
      expect(READ.faults.filter((f) => f.startsWith(`${name} `)), name).toEqual([]);
    }
  });

  it('A WORD THAT CANNOT BE LAID LEAVES ITS ROW OUT AND IS SAID (its file is a pack and is never drawn as if it were whole): no four whole lengths, none of any thickness, wider or higher than the picture, on a plate, a turned row, a floor, a row in one ink', () => {
    for (const name of Object.keys(ILL)) {
      expect(MADE.parts[name], name).toBeUndefined();
      const said = READ.faults.filter((f) => f.startsWith(`${name} `));
      expect(said.length, name).toBe(1);
      expect(said[0], name).toContain('strips');
      expect(lay(MADE, piece(name), BOXES[0]!).kind, name).toBe('stand_in');
    }
  });

  it('NO WORD, NOTHING MOVES: a row with no word is laid with no strips and has no crops, and the rows of the committed register that carry the word are the kit\'s own list of its packs, no more and no fewer', () => {
    for (const name of Object.keys(GOOD).filter((n) => GOOD[n]!.strips === undefined && GOOD[n]!.repeat === undefined)) {
      for (const on of BOXES) {
        const out = laid(name, on);
        expect(out.strips, name).toBeUndefined();
        expect(framePieces(out, MADE.parts[name]!.size), name).toEqual([]);
      }
    }
    // The kit on hand ships as packs the rows its own list names (pipeline/art/ui_kit.mjs `WRITTEN_AS_STRIPS`, read in
    // ./written.ts) and no other: every other row carries no word, as every row did before the kit shipped a pack. (A listed row
    // whose word could not be laid is left out by the reader, and is then named here as one without the word.)
    expect(mistold(COMMITTED.parts, WRITTEN)).toEqual(NONE);
    for (const [name, row] of Object.entries(COMMITTED.parts)) if (!WRITTEN.includes(name)) expect(row.strips, name).toBeUndefined();
    // The judge on what it must fail: a row with the word outside the list, and a listed row without it.
    const wrong = madeWrong(COMMITTED.parts, WRITTEN, REACH);
    expect(wrong.length).toBeGreaterThan(1);
    for (const { what, got, want } of wrong) expect(got, what).toEqual(want);
  });

  it('THE PACK: the top strip and the bottom one upright over the picture\'s whole width, the left and the right one between them lying turned, one under the other from the pack\'s top, each an apron in from the pack\'s edge and two aprons from the next; the pack as wide as its longest strip and as high as the four', () => {
    for (const [size, reach] of [[SIZE, REACH], [BLED_SIZE, plus(REACH, BLEED)], [[SIZE[1], SIZE[0]], REACH], [SIZE, { ...REACH, left: 0, right: 0 }]] as const) {
      const got = stripBoxes(size, reach);
      const want = told(size, reach);
      expect(got.pack).toEqual(want.pack);
      expect(got.strips).toEqual(want.strips);
      const full: Rect = { x: 0, y: 0, width: got.pack[0], height: got.pack[1] };
      got.strips.forEach((s, i) => {
        expect(inside({ x: s.source.x - STRIP_APRON, y: s.source.y - STRIP_APRON, width: s.source.width + STRIP_APRON * 2, height: s.source.height + STRIP_APRON * 2 }, full), `strip ${i} with its apron in the pack`).toBe(true);
        // A turned strip lies with its length across.
        expect([s.source.width, s.source.height]).toEqual(s.turned ? [s.of.height, s.of.width] : [s.of.width, s.of.height]);
        got.strips.slice(i + 1).forEach((o, j) => expect(o.source.y - (s.source.y + s.source.height), `strips ${i} and ${i + 1 + j}`).toBeGreaterThanOrEqual(STRIP_APRON * 2));
      });
    }
  });

  it('THE STRIPS COVER THE BAND ONCE AND LEAVE THE MIDDLE: side by side with no lap in the whole picture, all of the picture but the box they leave between them', () => {
    for (const [size, reach] of [[SIZE, REACH], [BLED_SIZE, plus(REACH, BLEED)], [SIZE, { ...REACH, left: 0, right: 0 }]] as const) {
      const { strips } = stripBoxes(size, reach);
      const middle: Rect = { x: reach.left, y: reach.top, width: size[0] - reach.left - reach.right, height: size[1] - reach.top - reach.bottom };
      strips.forEach((s, i) => {
        expect(inside(s.of, { x: 0, y: 0, width: size[0], height: size[1] }), `strip ${i}`).toBe(true);
        if (area(s.of) > 0) expect(laps(s.of, middle), `strip ${i} and the middle`).toBe(false);
        strips.slice(i + 1).forEach((o, j) => { if (area(s.of) > 0 && area(o.of) > 0) expect(laps(s.of, o.of), `strips ${i} and ${i + 1 + j}`).toBe(false); });
      });
      expect(strips.reduce((sum, s) => sum + area(s.of), 0)).toBe(size[0] * size[1] - area(middle));
    }
  });

  it.skipIf(!PILLOW)('THE SCRIPT THAT WRITES A PACK AND `stripBoxes` TELL ONE SHAPE: the same boxes; a made picture packed and read again is the picture px for px; a side strip lies turned with the clock (its top end at the right of the pack, its left side at the top); the px beside a strip stands in its apron, and beyond the picture\'s edge the edge\'s own px again (what a picture drawn whole reads beyond its edge); a middle that is not clear is refused', () => {
    const code = [
      'import json, random, sys',
      `sys.path.insert(0, ${JSON.stringify(SCRIPT_DIR)})`,
      'import strips',
      'from PIL import Image',
      'size, reach = json.loads(sys.argv[1]), json.loads(sys.argv[2])',
      'w, h = size',
      'random.seed(1)',
      'im = Image.new("RGBA", (w, h), (0, 0, 0, 0))',
      'band = lambda x, y: x < reach["left"] or x >= w - reach["right"] or y < reach["top"] or y >= h - reach["bottom"]',
      'for y in range(h):',
      '    for x in range(w):',
      '        if band(x, y): im.putpixel((x, y), tuple(random.randrange(1, 256) for _ in range(4)))',
      'rows, pack_size = strips.boxes(size, reach)',
      'packed = strips.pack(im, reach)',
      'back = strips.unpack(packed, size, reach)',
      'left = [r for r in rows if r[0] == "left"][0]',
      '(x, y, bw, bh), (px, py, pw, ph) = left[1], left[2]',
      'top = [r for r in rows if r[0] == "top"][0]',
      'refused = False',
      'spoiled = im.copy(); spoiled.putpixel((w // 2, h // 2), (1, 2, 3, 4))',
      'try: strips.pack(spoiled, reach)',
      'except ValueError: refused = True',
      'print(json.dumps({',
      '  "apron": strips.APRON, "pack": list(pack_size), "packed": list(packed.size),',
      '  "strips": [{"of": list(r[1]), "source": list(r[2]), "turned": r[3]} for r in rows],',
      '  "same": back.tobytes() == im.tobytes() and back.size == im.size,',
      '  "top_end_right": packed.getpixel((px + pw - 1, py)) == im.getpixel((x, y)),',
      '  "left_side_top": packed.getpixel((px, py)) == im.getpixel((x, y + bh - 1)),',
      '  "apron_under_top": packed.getpixel((top[2][0], top[2][1] + top[2][3])) == im.getpixel((0, reach["top"])),',
      '  "apron_over_top": [packed.getpixel((top[2][0] + dx, top[2][1] - 1)) for dx in (-1, 0, w - 1, w)] == [im.getpixel((cx, 0)) for cx in (0, 0, w - 1, w - 1)],',
      '  "apron_out_of_left": packed.getpixel((px + pw - 1, py - 1)) == im.getpixel((x, y)),',
      '  "refused": refused,',
      '}))',
    ].join('\n');
    for (const [size, reach] of [[SIZE, REACH], [[SIZE[1], SIZE[0]], REACH]] as const) {
      const ran = spawnSync('python3', ['-c', code, JSON.stringify(size), JSON.stringify(reach)], { encoding: 'utf8' });
      expect(ran.status, ran.stderr).toBe(0);
      const py = JSON.parse(ran.stdout) as { apron: number; pack: number[]; packed: number[]; strips: { of: number[]; source: number[]; turned: boolean }[]; same: boolean; top_end_right: boolean; left_side_top: boolean; apron_under_top: boolean; apron_over_top: boolean; apron_out_of_left: boolean; refused: boolean };
      const ts = stripBoxes(size, reach);
      const four = (r: Rect): number[] => [r.x, r.y, r.width, r.height];
      expect(py.apron).toBe(STRIP_APRON);
      expect(py.pack).toEqual(ts.pack);
      expect(py.packed).toEqual(ts.pack);
      expect(py.strips).toEqual(ts.strips.map((s) => ({ of: four(s.of), source: four(s.source), turned: s.turned })));
      expect({ same: py.same, top_end_right: py.top_end_right, left_side_top: py.left_side_top, apron_under_top: py.apron_under_top, apron_over_top: py.apron_over_top, apron_out_of_left: py.apron_out_of_left, refused: py.refused }).toEqual({ same: true, top_end_right: true, left_side_top: true, apron_under_top: true, apron_over_top: true, apron_out_of_left: true, refused: true });
    }
  });

  it('A PIECE WITH THE WORD IS LAID WHERE THE SAME PIECE WITH NONE IS: the same place and size on every box, whole at its own shape, stretched over the box, and with a bleed about it', () => {
    for (const name of ['page', 'stretch', 'bled']) {
      for (const on of BOXES) {
        const [a, b] = [laid(`${name}.strips`, on), laid(`${name}.whole`, on)];
        expect(a.kind, name).toBe('whole');
        expect(sameBox(a, b), `${name} on ${on.width} by ${on.height}`).toBe(true);
        expect(a.strips, name).toEqual({ size: MADE.parts[`${name}.strips`]!.size, reach: MADE.parts[`${name}.strips`]!.strips });
      }
    }
  });

  it('THE CROPS OF A PIECE: one a strip, its box in the pack and its place on the canvas where that strip of the whole picture lies, a side strip told turned, none mirrored; a strip of no thickness has no crop', () => {
    for (const name of ['page.strips', 'stretch.strips', 'bled.strips', 'rails.strips']) {
      const row = MADE.parts[name]!;
      const want = told(row.size, row.strips!).strips.filter((s) => area(s.of) > 0);
      for (const on of BOXES) {
        const at = laid(name, on);
        // The size handed is the pack's (the painter's texture): the whole picture's own is the row's and rides on what is laid.
        const got = framePieces(at, stripBoxes(row.size, row.strips!).pack);
        expect(got.length, name).toBe(want.length);
        got.forEach((p: FramePiece, i) => {
          expect(p.source, `${name} crop ${i}`).toEqual(want[i]!.source);
          expect(p.turned === true, `${name} crop ${i}`).toBe(want[i]!.turned);
          expect([p.flipX, p.flipY]).toEqual([false, false]);
          expect(sameBox(p.rect, placed(want[i]!.of, at, row.size)), `${name} crop ${i} on ${on.width} by ${on.height}`).toBe(true);
        });
      }
    }
    expect(framePieces(laid('rails.strips', BOXES[0]!), SIZE).some((p) => p.turned === true)).toBe(false);
  });

  it('A FILE IS A PACK FOR EVERY ROW THAT NAMES IT OR FOR NONE: two rows that name one file with the same strips are both read; where one tells strips and the other none, or each tells others, every row of the file is left out and said (a whole picture is never read as a pack, nor a pack as whole)', () => {
    for (const name of Object.keys(SHARED.same)) {
      expect(READ_SHARED.register.parts[name], name).toBeDefined();
      expect(READ_SHARED.faults.filter((f) => f.startsWith(`${name} `)), name).toEqual([]);
    }
    for (const name of Object.keys(SHARED.mixed)) {
      expect(READ_SHARED.register.parts[name], name).toBeUndefined();
      const said = READ_SHARED.faults.filter((f) => f.startsWith(`${name} `));
      expect(said.length, name).toBe(1);
      expect(said[0], name).toContain('strips');
      expect(lay(READ_SHARED.register, piece(name), BOXES[0]!).kind, name).toBe('stand_in');
    }
    // The kit on hand: no file of it is told two ways.
    expect(COMMITTED_FAULTS.filter((f) => f.includes('strips'))).toEqual([]);
  });

  it('A FRAME WITH THE WORD IS LAID WHERE THE SAME FRAME WITH NONE IS, by the same slices at the same scale, and each run that names no `repeat` in one length, as before', () => {
    for (const name of ['frame', 'frame.bled', 'frame.mirror', 'frame.thin', 'frame.thick', 'frame.thin.mirror', 'frame.mixed.mirror']) {
      for (const on of BOXES) {
        const [a, b] = [laid(`${name}.strips`, on), laid(`${name}.whole`, on)];
        if (a.kind !== 'slices' || b.kind !== 'slices') throw new Error(`${name} is laid ${a.kind}`);
        expect(sameBox(a, b), `${name} on ${on.width} by ${on.height}`).toBe(true);
        expect([a.cut, a.scale]).toEqual([b.cut, b.scale]);
        expect(a.strips, name).toEqual({ size: MADE.parts[`${name}.strips`]!.size, reach: MADE.parts[`${name}.strips`]!.strips });
        if (MADE.parts[`${name}.strips`]!.repeat !== undefined) expect(a.runs, name).toEqual(b.runs);
        else for (const run of [a.runs?.across, a.runs?.down]) expect(run === null || run === undefined || run.length === 1, name).toBe(true);
      }
    }
  });

  it('THE CROPS OF A FRAME WHOSE STRIPS ARE ITS SLICES: its four corners and its runs and NO MIDDLE (the middle is not in the pack); the crops of the top and the foot upright out of the top and the bottom strip, each side run turned out of its side strip, every crop inside the box of its strip', () => {
    for (const name of ['frame.strips', 'frame.bled.strips']) {
      const row = MADE.parts[name]!;
      const { pack, strips } = stripBoxes(row.size, row.strips!);
      for (const on of [...BOXES, FLAT]) {
        const at = laid(name, on);
        const got = framePieces(at, pack);
        // Four corners, and a run a side where the box leaves one: a box no higher than its corners has no run down.
        const down = on === FLAT ? 0 : PAIR;
        expect(got.length, `${name} on ${on.width} by ${on.height}`).toBe(SIDES.length + PAIR + down);
        const [top, bottom, left, right] = strips;
        for (const p of got) {
          const home = [top!, bottom!, left!, right!].filter((s) => inside(p.source, s.source));
          expect(home.length, `${name}: a crop in one strip`).toBe(1);
          expect(p.turned === true).toBe(home[0]!.turned);
        }
        expect(got.filter((p) => p.turned === true).length).toBe(down);
      }
    }
  });

  it('EVERY PX OF THE BAND IS DRAWN WHERE THE SAME ROW WITH NO WORD DRAWS IT, as often and mirrored alike, and no px of the middle the strips leave is drawn: a piece whole and stretched and with a bleed, a frame whose strips are its slices, thinner than they, thicker than they, with a bleed, with `repeat` beside the word', () => {
    for (const name of ['page', 'stretch', 'bled', 'frame', 'frame.bled', 'frame.mirror', 'frame.thin', 'frame.thick', 'frame.thin.mirror', 'frame.mixed.mirror']) {
      const row = MADE.parts[`${name}.strips`]!;
      const [w, h] = row.size;
      const reach = row.strips!;
      const { pack, strips } = stripBoxes(row.size, reach);
      for (const on of [...BOXES, FLAT]) {
        const packed = framePieces(laid(`${name}.strips`, on), pack);
        const plain = drawnWhole(laid(`${name}.whole`, on), row.size);
        for (const p of packed) expect(strips.filter((strip) => inside(p.source, strip.source)).length, `${name}: a crop reads one strip`).toBe(1);
        for (let y = HALF_PX; y < h; y += STEP) {
          for (let x = HALF_PX; x < w; x += STEP) {
            const strip = strips.find((st) => x > st.of.x && x < st.of.x + st.of.width && y > st.of.y && y < st.of.y + st.of.height);
            const want = places(plain, { x, y });
            if (strip === undefined) continue;
            // The px at its place in the pack: upright as in the whole; in a strip that lies turned with the clock, as far from the strip's right end as from its top in the whole.
            const there = strip.turned
              ? { x: strip.source.x + strip.of.height - (y - strip.of.y), y: strip.source.y + (x - strip.of.x) }
              : { x: strip.source.x + (x - strip.of.x), y: strip.source.y + (y - strip.of.y) };
            const got = places(packed, there);
            expect(got.length, `${name} on ${on.width} by ${on.height}: the px (${x}, ${y}) is drawn as often`).toBe(want.length);
            got.forEach((at, i) => expect(near(at.x, want[i]!.x) && near(at.y, want[i]!.y), `${name} on ${on.width} by ${on.height}: the px (${x}, ${y}) at (${at.x}, ${at.y}), without the word at (${want[i]!.x}, ${want[i]!.y})`).toBe(true));
          }
        }
      }
    }
  });

  it('A CROP OF A PART OF A STRIP IS READ AT ITS PLACE IN THE PACK: upright as far in from the strip\'s corner as in the whole picture; turned, as far from the strip\'s right end as from its top in the whole, and as far from its top as from its left', () => {
    const row = MADE.parts['frame.strips']!;
    const { pack, strips } = stripBoxes(row.size, row.strips!);
    const [top, bottom, left, right] = strips;
    const got = framePieces(laid('frame.strips', BOXES[3]!), pack);
    const at = (source: Rect): FramePiece | undefined => got.find((p) => sameBox(p.source, source));
    // The four corners: the ends of the top and of the bottom strip.
    expect(at({ x: top!.source.x, y: top!.source.y, width: SLICE.left, height: SLICE.top }), 'the top left corner').toBeDefined();
    expect(at({ x: top!.source.x + SIZE[0] - SLICE.right, y: top!.source.y, width: SLICE.right, height: SLICE.top }), 'the top right corner').toBeDefined();
    expect(at({ x: bottom!.source.x, y: bottom!.source.y, width: SLICE.left, height: SLICE.bottom }), 'the bottom left corner').toBeDefined();
    expect(at({ x: bottom!.source.x + SIZE[0] - SLICE.right, y: bottom!.source.y, width: SLICE.right, height: SLICE.bottom }), 'the bottom right corner').toBeDefined();
    // The runs: the top one between its corners, each side one its whole strip.
    expect(at({ x: top!.source.x + SLICE.left, y: top!.source.y, width: SIZE[0] - SLICE.left - SLICE.right, height: SLICE.top }), 'the top run').toBeDefined();
    expect(at(left!.source)?.turned, 'the left run').toBe(true);
    expect(at(right!.source)?.turned, 'the right run').toBe(true);
  });
});
