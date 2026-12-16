// The icons the kit's register draws by code (its `by_code` rows of kind glyph: icon.arrow and icon.plus, KIT 7;
// the lead's ruling of Dec 3, 2026, 1:31 PM MT: "the reader passes a by_code row of kind glyph without a fault,
// read whole and drawn, with a red control"). The rows of this file are made here from the glyphs of
// src/data/ui/icons.json (the build's copy of the record the register's rows are made from), read by name; the
// boxes and the made-up strokes are no number of the game.
import './fit/limit-files';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { GLYPH_BOX, glyphOf, glyphRuns, glyphStrokes, iconStrokes, STROKED_ICONS, strokesOf } from '../../src/ui/icon-strokes';
import { codeOf, COMMITTED, COMMITTED_FAULTS, LINE_ENDS, LINE_JOINS, NO_KIT, readRegister, REGISTER_FILE, type Glyph, type KitRegister } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const KIND = 'glyph';
const [END, JOIN] = [LINE_ENDS[1], LINE_JOINS[1]];
const PATH = /<path d='([^']*)' fill='none' stroke-width='([^']*)'\/>/g;
/** A row as the kit's register words it, made from the data's glyph of the icon: one stroke a path, with the kit's notes beside. */
const rowOf = (part: string): Record<string, unknown> => {
  const glyph = glyphOf(part)!;
  return { kind: KIND, box: [GLYPH_BOX, GLYPH_BOX], strokes: [...glyph.matchAll(PATH)].map((path) => ({ d: path[1]!, width: Number(path[2]) })), cap: END, join: JOIN, ink: 'a note', glyph, record: 'a note' };
};
const ROWS: Record<string, Record<string, unknown>> = Object.fromEntries(STROKED_ICONS.map((part) => [part, rowOf(part)]));
const RAW = { version: 1, fonts: {}, parts: {}, by_code: ROWS };
const BOXES: Rect[] = [{ x: 100, y: 60, width: 48, height: 48 }, { x: 3.5, y: 7.25, width: 17.3, height: 17.3 }, { x: 0, y: 0, width: 90, height: 30 }, { x: 10, y: 20, width: 30, height: 90 }];

describe('a row of kind glyph in the register\'s by_code', () => {
  it('is read without a fault and whole: the row the reader holds is the row the register gives, its notes too', () => {
    expect(STROKED_ICONS.length).toBeGreaterThan(0);
    for (const part of STROKED_ICONS) expect((ROWS[part]!.strokes as unknown[]).length, part).toBeGreaterThan(0);
    const read = readRegister(RAW);
    expect(read.faults).toEqual([]);
    expect(read.register.by_code).toEqual(ROWS);
    for (const part of STROKED_ICONS) expect(codeOf(read.register, { part, pt: 1 })).toEqual({ name: part, row: ROWS[part] });
  });

  it('RED CONTROL: a glyph that cannot be drawn is left out and said, each by its own name; a row of a kind no painter draws still is', () => {
    const good = ROWS[STROKED_ICONS[0]!]!;
    const strokes = good.strokes as { d: string; width: number }[];
    const without = (key: string): Record<string, unknown> => { const copy = { ...good }; delete copy[key]; return copy; };
    const bad: Record<string, unknown> = {
      ...Object.fromEntries(['box', 'strokes', 'cap', 'join'].map((key) => [`no_${key}`, without(key)])),
      box_of_one: { ...good, box: [GLYPH_BOX] },
      box_of_none: { ...good, box: [0, GLYPH_BOX] },
      strokes_empty: { ...good, strokes: [] },
      strokes_no_list: { ...good, strokes: good.glyph },
      stroke_no_d: { ...good, strokes: [{ width: strokes[0]!.width }] },
      stroke_no_width: { ...good, strokes: [{ d: strokes[0]!.d }] },
      stroke_of_no_width: { ...good, strokes: [{ ...strokes[0]!, width: 0 }] },
      stroke_curved: { ...good, strokes: [...strokes, { d: 'M0 0C1 1 2 2 3 3', width: 1 }] },
      stroke_closed: { ...good, strokes: [{ d: 'M12 3 22 20H2Z', width: 1 }] },
      stroke_a_move_alone: { ...good, strokes: [{ d: 'M0 0', width: 1 }] },
      cap_unknown: { ...good, cap: 'made_up' },
      join_unknown: { ...good, join: 'made_up' },
      other_kind: { ...good, kind: 'made_up' },
    };
    const read = readRegister({ ...RAW, by_code: { ...ROWS, ...bad } });
    expect(Object.keys(read.register.by_code ?? {}).sort()).toEqual(Object.keys(ROWS).sort());
    expect(read.faults.map((fault) => fault.split(' ')[0]).sort()).toEqual(Object.keys(bad).sort());
    // Each fault names what the row lacks, none the same words for two different lacks of one row.
    const said = (name: string): string => read.faults.find((fault) => fault.startsWith(`${name} `))!;
    expect(new Set(['no_box', 'no_strokes', 'stroke_no_d', 'stroke_curved', 'no_cap', 'no_join', 'other_kind'].map((name) => said(name).slice(name.length))).size).toBe(7);
  });

  it('is drawn as the data\'s glyph of the same icon is: the same runs, in the row\'s own box laid as large as the icon\'s box holds, centred', () => {
    const { register } = readRegister(RAW);
    for (const part of STROKED_ICONS) {
      const row = register.by_code![part] as Glyph;
      expect(glyphRuns(row)).toEqual(strokesOf(glyphOf(part)!));
      for (const box of BOXES) {
        const laid = glyphStrokes(row, box)!;
        expect(laid).toEqual(iconStrokes(part, box));
        for (const stroke of laid) for (const [x, y] of stroke.points) expect(x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height).toBe(true);
      }
      expect(glyphStrokes(row, { x: 0, y: 0, width: 0, height: 10 })).toBeNull();
      // A box that is no square: the strokes keep their shape, at the scale of the tighter side.
      const wide: Glyph = { ...row, box: [row.box[0] * 2, row.box[1]] };
      const square = BOXES[0]!;
      const half = glyphStrokes(wide, square)!;
      const full = glyphStrokes(row, square)!;
      half.forEach((stroke, at) => expect(stroke.width * 2).toBeCloseTo(full[at]!.width));
      // The wide row's points by this file's own sum: the scale of the tighter side, the row's box in the middle of the square.
      const scale = Math.min(square.width / wide.box[0], square.height / wide.box[1]);
      const [originX, originY] = [square.x + (square.width - wide.box[0] * scale) / 2, square.y + (square.height - wide.box[1] * scale) / 2];
      const runs = glyphRuns(row)!;
      half.forEach((stroke, at) => stroke.points.forEach(([x, y], p) => expect(Math.abs(x - originX - runs[at]!.points[p]![0] * scale) + Math.abs(y - originY - runs[at]!.points[p]![1] * scale)).toBeCloseTo(0)));
    }
  });

  it('the committed register: every row of kind glyph it gives is held by the reader, and none is among its faults', () => {
    const file = resolve(process.cwd(), REGISTER_FILE);
    const raw = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { by_code?: Record<string, { kind: string }> }) : {};
    const names = Object.entries(raw.by_code ?? {}).filter(([, row]) => row.kind === KIND).map(([name]) => name).sort();
    console.log(`by_code: the committed register gives ${names.length} of kind glyph${names.length > 0 ? `: ${names.join(', ')}` : ''}`);
    // The paper gives a row of the kind: without one the walk below asks nothing (row O4348).
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(COMMITTED.by_code?.[name], name).toEqual(raw.by_code![name]);
      expect(COMMITTED_FAULTS.filter((fault) => fault.startsWith(`${name} `)), name).toEqual([]);
      for (const box of BOXES) expect(glyphStrokes(COMMITTED.by_code![name] as Glyph, box), name).not.toBeNull();
    }
  });
});

describe('the painter draws a glyph of the register', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');
  interface Drawn { action: string; data: { style: { color: number; alpha: number; width: number; cap: string; join: string }; path: { instructions: { action: string; data: number[] }[] } } }

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const INK = { color: 0x123456, alpha: 0.8 };
  const ALPHA = 0.5;
  const BOX = BOXES[0]!;
  const box = (part: string): Item => ({ kind: 'rect', rect: BOX, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: ALPHA, piece: { part, pt: 1 } });
  const ring = (): Item => ({ kind: 'ring', rect: BOX, fill: null, stroke: INK, strokeW: 2, radius: 0, alpha: ALPHA });
  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const drawnOf = (g: unknown): Drawn[] => (g as { context: { instructions: Drawn[] } }).context.instructions;
  const shown = (register: KitRegister, items: Item[]) => {
    const painter = new paint.ScreenPainter(kitOf(register));
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  const MADE_UP = 'icon.made_up';
  // A glyph the data does not have, its ends and joins not the data's: what is drawn can only be the register's row.
  const OWN: Record<string, unknown> = { kind: KIND, box: [10, 20], strokes: [{ d: 'M1 2 9 2v16', width: 2 }, { d: 'M1 18h8', width: 1 }], cap: LINE_ENDS[0], join: LINE_JOINS[0] };

  it('by the row\'s own strokes, ends and joins, in the ink of the stand-in ring on its box (the ring left out) or the colour told on the box', () => {
    const { register, faults } = readRegister({ version: 1, fonts: {}, parts: {}, by_code: { [MADE_UP]: OWN, [STROKED_ICONS[0]!]: OWN } });
    expect(faults).toEqual([]);
    const TOLD = { color: 0x654321, alpha: 0.6 };
    // The made-up icon has no glyph in the data; the first stroked icon has one, and the register's row comes first.
    for (const part of [MADE_UP, STROKED_ICONS[0]!]) {
      const strokes = glyphStrokes(register.by_code![part] as Glyph, BOX)!;
      expect(strokes.length).toBe(2);
      expect(strokes).not.toEqual(iconStrokes(part, BOX));
      for (const [items, ink] of [[[box(part), ring()], INK], [[{ ...box(part), ink: TOLD }], TOLD]] as [Item[], typeof INK][]) {
        const painter = shown(register, items);
        expect(painter.root.children.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Graphics, part]]);
        const drawn = drawnOf(painter.root.children[0]);
        expect(drawn.map((d) => [d.action, d.data.style.color, d.data.style.alpha, d.data.style.width, d.data.style.cap, d.data.style.join])).toEqual(strokes.map((s) => ['stroke', ink.color, ink.alpha * ALPHA, s.width, LINE_ENDS[0], LINE_JOINS[0]]));
        drawn.forEach((d, s) => {
          const path = d.data.path.instructions.filter((i) => i.action === 'lineTo' || i.action === 'moveTo');
          const points = strokes[s]!.points;
          expect(path.slice(-points.length).map((i) => [i.action, ...i.data])).toEqual(points.map(([x, y], at) => [at === 0 ? 'moveTo' : 'lineTo', x, y]));
        });
        painter.destroy();
      }
    }
  });

  it('RED CONTROL: with no such row the made-up icon is not drawn by strokes; with no colour told and no ring the row draws nothing; a picture of the same name comes first', () => {
    const none = shown(NO_KIT, [box(MADE_UP), ring()]);
    expect(none.root.children.map((kid) => kid.label)).not.toContain(MADE_UP);
    none.destroy();
    const { register } = readRegister({ version: 1, fonts: {}, parts: {}, by_code: { [MADE_UP]: OWN } });
    const blind = shown(register, [box(MADE_UP)]);
    expect(blind.root.children.map((kid) => kid.label)).not.toContain(MADE_UP);
    blind.destroy();
    const both = readRegister({ version: 1, fonts: {}, parts: { [MADE_UP]: { file: 'kit/made_up.icon.webp', size: [64, 64], kind: 'piece' } }, by_code: { [MADE_UP]: OWN } }).register;
    const painter = shown(both, [box(MADE_UP), ring()]);
    expect(painter.root.children[0]!.constructor).toBe(pixi.Sprite);
    // And no thing on the root is the icon drawn by strokes under that name.
    expect(painter.root.children.map((kid) => [kid.constructor, kid.label])).not.toContainEqual([pixi.Graphics, MADE_UP]);
    painter.destroy();
  });
});
