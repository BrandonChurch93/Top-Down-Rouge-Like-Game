// The parts the slicing record draws by code (the lead's mail of Dec 3, 2026, 9:21 AM MT, point 1; the register's
// `by_code`; research/round7/compose/SCHEMA.md l.458, l.551, l.616; compose.py `ramp_rows`, `dashed`): a bar's
// fill and the spent tool's dashed plate are drawn from the record's own numbers, read by name. The rows of this
// file are made up (their colours and sizes are no number of the game); the size of a pt in each of the four
// windows is read from src/data/ui/rules.json, and the committed register's own rows are read from its file.
import './fit/limit-files';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import type { Item } from '../../src/ui/compose';
import { glyphStrokes } from '../../src/ui/icon-strokes';
import { codeOf, COMMITTED, dashesOf, NO_KIT, rampBands, rampRows, readRegister, REGISTER_FILE, type Dashed, type KitRegister, type Ramp } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import { FAMILIES as WINDOW_FAMILIES, type Rect } from '../../src/ui/window-rule';

const FLAT = 'made_up.fill.flat';
const DULL = 'made_up.fill.dull';
const RAMP = 'made_up.fill.ramp';
const SPENT = 'made_up.spent';
const SQUARE = 'made_up.spent.square';
const BOTH = 'made_up.both';
const NONE = 'made_up.none';
const TOP = '#102030';
const BOTTOM = '#405060';
const GLOSS = '#f0e0d0';
const RAW = {
  version: 1,
  fonts: {},
  parts: { [BOTH]: { file: 'kit/made_up.both.webp', size: [64, 32], kind: 'piece' } },
  by_code: {
    [FLAT]: { kind: 'ramp', top: TOP, bottom: BOTTOM, gloss: GLOSS, flat: true, split: 0.25, gloss_h: 0.2, gloss_at: 0.6, gloss_strength: 1 },
    [DULL]: { kind: 'ramp', top: TOP, bottom: BOTTOM, gloss: GLOSS, flat: true, gloss_strength: 0 },
    [RAMP]: { kind: 'ramp', top: TOP, bottom: BOTTOM, gloss: GLOSS, gloss_h: 0.1, gloss_at: 0.3, gloss_strength: 0.5 },
    [SPENT]: { kind: 'dashed', stroke: GLOSS, face: TOP, face_alpha: 0.5, line_pt: 1.5, dash_pt: 6, gap_pt: 3, radius_pt: 4, content: BOTTOM, painted_as: 'disabled' },
    [SQUARE]: { kind: 'dashed', stroke: GLOSS, face: TOP, face_alpha: 1, line_pt: 0.1, dash_pt: 6, gap_pt: 3, radius_pt: 0 },
    [BOTH]: { kind: 'ramp', top: TOP, bottom: BOTTOM, gloss: GLOSS, flat: true, gloss_strength: 0 },
  },
};
const { register: MADE_UP, faults: MADE_UP_FAULTS } = readRegister(RAW);
const ramp = (name: string): Ramp => MADE_UP.by_code![name] as Ramp;
const dashed = (name: string): Dashed => MADE_UP.by_code![name] as Dashed;
const hex = (colour: string): number => Number.parseInt(colour.slice(1), 16);
const channels = (colour: number): number[] => [colour >> 16, (colour >> 8) & 0xff, colour & 0xff];
const FAMILIES = Object.entries(rules.shapes).map(([family, shape]) => ({ family, pt: shape.scale }));
const BOXES: Rect[] = [{ x: 100, y: 60, width: 900, height: 500 }, { x: 3.5, y: 7.25, width: 211.4, height: 47.3 }, { x: 0, y: 0, width: 64, height: 64 }];
const near = (a: number, b: number): void => expect(Math.abs(a - b)).toBeLessThan(1e-6);
const HEIGHTS = [1, 2, 7, 10, 16, 40, 97];

describe('the register\'s parts drawn by code (by_code)', () => {
  it('reads the made-up rows whole', () => {
    expect(MADE_UP_FAULTS).toEqual([]);
    expect(Object.keys(MADE_UP.by_code ?? {}).sort()).toEqual(Object.keys(RAW.by_code).sort());
    expect(MADE_UP.by_code).toEqual(RAW.by_code);
  });

  it('a register with no part drawn by code holds no by_code, as before', () => {
    expect(Object.keys(readRegister({ ...RAW, by_code: {} }).register)).not.toContain('by_code');
    expect(Object.keys(readRegister({ version: RAW.version, fonts: {}, parts: RAW.parts }).register)).not.toContain('by_code');
    expect(Object.keys(NO_KIT)).not.toContain('by_code');
  });

  it('leaves out a row that does not give every number and colour it is drawn by, and says which: no default of the compose tool is typed here', () => {
    const flat = RAW.by_code[FLAT];
    const spent = RAW.by_code[SPENT];
    const without = <T extends object>(row: T, key: keyof T): Partial<T> => { const copy = { ...row }; delete copy[key]; return copy; };
    const bad: Record<string, unknown> = {
      no_row: 3,
      no_kind: { top: TOP },
      other_kind: { ...flat, kind: 'made_up' },
      short_colour: { ...flat, top: '#123' },
      ...Object.fromEntries((['top', 'bottom', 'gloss', 'gloss_strength', 'gloss_h', 'gloss_at'] as const).map((key) => [`ramp_no_${key}`, without(flat, key)])),
      split_past: { ...flat, split: 2 },
      ...Object.fromEntries((['stroke', 'face', 'face_alpha', 'line_pt', 'dash_pt', 'gap_pt', 'radius_pt'] as const).map((key) => [`dashed_no_${key}`, without(spent, key)])),
      no_dash: { ...spent, dash_pt: 0 },
    };
    const read = readRegister({ ...RAW, by_code: { ...RAW.by_code, ...bad } });
    expect(Object.keys(read.register.by_code ?? {}).sort()).toEqual(Object.keys(RAW.by_code).sort());
    expect(read.faults.map((fault) => fault.split(' ')[0]).sort()).toEqual(Object.keys(bad).sort());
    // A gloss of no strength asks no height and no place; a flat ramp's split is the middle where not given.
    expect(readRegister({ ...RAW, by_code: { [DULL]: RAW.by_code[DULL] } }).faults).toEqual([]);
  });

  it('names a part drawn by code by the part\'s own name, and none where the register has no such row', () => {
    for (const name of Object.keys(RAW.by_code)) expect(codeOf(MADE_UP, { part: name, pt: 1 })).toEqual({ name, row: MADE_UP.by_code![name] });
    expect(codeOf(MADE_UP, { part: NONE, pt: 1 })).toBeNull();
    expect(codeOf(MADE_UP, { part: 'toString', pt: 1 })).toBeNull();
    expect(codeOf(MADE_UP, undefined)).toBeNull();
    expect(codeOf(NO_KIT, { part: FLAT, pt: 1 })).toBeNull();
  });

  it('the committed register\'s rows drawn by code are read whole and each is drawn in the four windows', () => {
    const file = resolve(process.cwd(), REGISTER_FILE);
    const raw = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { by_code?: Record<string, { kind: string }> }) : {};
    const names = Object.keys(raw.by_code ?? {}).sort();
    // The paper holds a row drawn by code, or the lines below hold none against none.
    expect(names.length).toBeGreaterThan(0);
    expect(Object.keys(COMMITTED.by_code ?? {}).sort()).toEqual(names);
    console.log(`by_code: the committed register holds ${names.length}: ${names.map((name) => `${name} (${raw.by_code![name]!.kind})`).join(', ')}`);
    for (const { pt } of FAMILIES) {
      for (const box of BOXES) {
        for (const name of names) {
          const row = COMMITTED.by_code![name]!;
          if (row.kind === 'ramp') {
            const bands = rampBands(row, box);
            expect(bands.length, name).toBeGreaterThan(0);
            near(bands.reduce((sum, band) => sum + band.rect.height, 0), box.height);
          } else if (row.kind === 'glyph') {
            // An icon by strokes (tests/ui/paint-glyph.test.ts): its runs stand inside the box, each a line of some width.
            const strokes = glyphStrokes(row, box);
            expect(strokes, name).not.toBeNull();
            expect(strokes!.length, name).toBeGreaterThan(0);
            for (const stroke of strokes!) {
              expect(stroke.width, name).toBeGreaterThan(0);
              expect(stroke.points.length, name).toBeGreaterThan(1);
              for (const [x, y] of stroke.points) expect(x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height, name).toBe(true);
            }
          } else {
            const dashes = dashesOf(row, pt, box)!;
            expect(dashes.lines.length, name).toBeGreaterThan(0);
            expect(dashes.line, name).toBeGreaterThanOrEqual(1);
          }
        }
      }
    }
  });
});

describe('a bar\'s fill made by code (kind ramp)', () => {
  it('flat: the top colour down to the split, the bottom colour below it, the gloss a band of its height at its place; a row an edge crosses takes its share of each', () => {
    const row = ramp(FLAT);
    for (const n of HEIGHTS) {
      const rows = rampRows(row, n);
      expect(rows.length).toBe(n);
      const split = row.split! * n;
      const lo = (row.gloss_at! - row.gloss_h! / 2) * n;
      const hi = (row.gloss_at! + row.gloss_h! / 2) * n;
      rows.forEach((colour, i) => {
        const inGloss = Math.max(0, Math.min(1, Math.min(i + 1, hi) - Math.max(i, lo)));
        const upper = Math.max(0, Math.min(1, split - i));
        if (inGloss === 1) expect(colour, `row ${i} of ${n}`).toBe(hex(GLOSS));
        else if (inGloss === 0 && upper === 1) expect(colour, `row ${i} of ${n}`).toBe(hex(TOP));
        else if (inGloss === 0 && upper === 0) expect(colour, `row ${i} of ${n}`).toBe(hex(BOTTOM));
        else if (inGloss === 0) {
          // The split crosses this row: its share of each colour, channel by channel.
          expect(channels(colour)).toEqual(channels(hex(TOP)).map((c, at) => Math.floor(c * upper + channels(hex(BOTTOM))[at]! * (1 - upper))));
        } else {
          // An edge of the gloss crosses this row (SCHEMA.md l.616): the gloss's share over the share of the two colours, channel by channel.
          const share = inGloss * row.gloss_strength;
          const under = channels(hex(TOP)).map((c, at) => c * upper + channels(hex(BOTTOM))[at]! * (1 - upper));
          expect(channels(colour), `row ${i} of ${n}`).toEqual(under.map((c, at) => Math.floor(c * (1 - share) + channels(hex(GLOSS))[at]! * share)));
        }
      });
    }
    // Ten rows, the split at two and a half: the third row is half of each.
    const third = channels(rampRows(row, 10)[2]!);
    expect(third).toEqual(channels(hex(TOP)).map((c, at) => Math.floor((c + channels(hex(BOTTOM))[at]!) / 2)));
  });

  it('flat with a gloss of no strength: no row is glossed, and the split is the middle where the row gives none', () => {
    const row = ramp(DULL);
    expect(row.split).toBeUndefined();
    for (const n of HEIGHTS.filter((h) => h % 2 === 0)) {
      const rows = rampRows(row, n);
      expect(rows.length).toBe(n);
      expect(rows.slice(0, n / 2).every((colour) => colour === hex(TOP))).toBe(true);
      expect(rows.slice(n / 2).every((colour) => colour === hex(BOTTOM))).toBe(true);
    }
  });

  it('not flat: a ramp from the top colour to the bottom colour, the gloss strongest at its place and never past its strength', () => {
    const row = ramp(RAMP);
    const n = 40;
    const rows = rampRows(row, n).map(channels);
    const plain = rampRows({ ...row, gloss_strength: 0 }, n).map(channels);
    // With no gloss each channel goes one way from the top's to the bottom's.
    for (let c = 0; c < 3; c += 1) {
      const steps = plain.map((colour) => colour[c]!);
      expect(steps[0]).toBeGreaterThanOrEqual(channels(hex(TOP))[c]!);
      expect(steps[n - 1]).toBeLessThanOrEqual(channels(hex(BOTTOM))[c]!);
      for (let i = 1; i < n; i += 1) expect(steps[i]).toBeGreaterThanOrEqual(steps[i - 1]!);
    }
    // How far each row is moved toward the gloss: most at the row that holds the gloss's place, none far from it.
    const moved = rows.map((colour, i) => Math.abs(colour[0]! - plain[i]![0]!));
    const at = Math.floor(row.gloss_at! * n);
    expect(moved.indexOf(Math.max(...moved))).toBeGreaterThanOrEqual(at - 1);
    expect(moved.indexOf(Math.max(...moved))).toBeLessThanOrEqual(at);
    expect(moved[0]).toBe(0);
    expect(moved[n - 1]).toBe(0);
    plain.forEach((colour, i) => {
      const most = Math.abs(channels(hex(GLOSS))[0]! - colour[0]!) * row.gloss_strength + 1;
      expect(moved[i]).toBeLessThanOrEqual(most);
    });
  });

  it('lies over its box in bands that follow one another with no gap, each as wide as the box; the look does not depend on the fill\'s length', () => {
    for (const name of [FLAT, DULL, RAMP]) {
      for (const box of BOXES) {
        const bands = rampBands(ramp(name), box);
        const rows = rampRows(ramp(name), Math.max(1, Math.round(box.height)));
        let y = box.y;
        bands.forEach((band, i) => {
          near(band.rect.y, y);
          expect([band.rect.x, band.rect.width]).toEqual([box.x, box.width]);
          expect(band.rect.height).toBeGreaterThan(0);
          if (i > 0) expect(band.color).not.toBe(bands[i - 1]!.color);
          // The band's colour is the colour of the rows it holds.
          const row = Math.round(((band.rect.y - box.y) / box.height) * rows.length);
          expect(band.color).toBe(rows[row]);
          y += band.rect.height;
        });
        near(y, box.y + box.height);
        const short = rampBands(ramp(name), { ...box, width: box.width / 3 });
        expect(short.map((band) => [band.color, band.rect.y, band.rect.height])).toEqual(bands.map((band) => [band.color, band.rect.y, band.rect.height]));
      }
      expect(rampBands(ramp(name), { x: 0, y: 0, width: 0, height: 10 })).toEqual([]);
      expect(rampBands(ramp(name), { x: 0, y: 0, width: 10, height: 0 })).toEqual([]);
    }
    // A flat fill is a few bands whatever its height: the top, the gloss, the bottom, and the rows their edges cross.
    expect(rampBands(ramp(FLAT), BOXES[0]!).length).toBeLessThanOrEqual(7);
    expect(rampBands(ramp(DULL), BOXES[0]!).length).toBe(2);
  });
});

describe('the spent tool\'s plate made by code (kind dashed), in the four windows', () => {
  it('has the four windows', () => {
    expect(FAMILIES.map(({ family }) => family).sort()).toEqual([...WINDOW_FAMILIES].sort());
    expect(FAMILIES.every(({ pt }) => pt > 0)).toBe(true);
  });

  it('each straight side takes a whole number of dashes as near the row\'s dash and gap as that number lets them be, half a gap at each end; each corner is one dash, its quarter turn', () => {
    const row = dashed(SPENT);
    for (const { family, pt } of FAMILIES) {
      for (const box of BOXES) {
        const dashes = dashesOf(row, pt, box)!;
        const line = Math.max(1, row.line_pt * pt);
        near(dashes.line, line);
        // The face and the line's middle lie half the line inside the box.
        const face = dashes.face.rect;
        near(face.x, box.x + line / 2);
        near(face.y, box.y + line / 2);
        near(face.width, box.width - line);
        near(face.height, box.height - line);
        expect([dashes.face.color, dashes.face.alpha, dashes.stroke]).toEqual([row.face, row.face_alpha, row.stroke]);
        const radius = Math.min(row.radius_pt * pt, (Math.min(box.width, box.height) - line) / 2);
        near(dashes.face.radius, radius);
        const sides = [
          { across: true, fixed: face.y, from: face.x + radius, to: face.x + face.width - radius },
          { across: true, fixed: face.y + face.height, from: face.x + radius, to: face.x + face.width - radius },
          { across: false, fixed: face.x, from: face.y + radius, to: face.y + face.height - radius },
          { across: false, fixed: face.x + face.width, from: face.y + radius, to: face.y + face.height - radius },
        ];
        let seen = 0;
        for (const side of sides) {
          const mine = dashes.lines.filter((l) => (side.across ? l.y1 === side.fixed && l.y2 === side.fixed : l.x1 === side.fixed && l.x2 === side.fixed));
          const spans = mine.map((l) => (side.across ? [l.x1, l.x2] : [l.y1, l.y2]) as [number, number]).sort((a, b) => a[0] - b[0]);
          const length = side.to - side.from;
          const count = Math.max(1, Math.round(length / ((row.dash_pt + row.gap_pt) * pt)));
          expect(spans.length, `${family} ${JSON.stringify(box)}`).toBe(count);
          seen += spans.length;
          const per = length / count;
          const drawn = spans[0]![1] - spans[0]![0];
          // The dash and the gap keep the row's share of one another.
          near(drawn / per, row.dash_pt / (row.dash_pt + row.gap_pt));
          const gap = per - drawn;
          near(spans[0]![0] - side.from, gap / 2);
          near(side.to - spans[count - 1]![1], gap / 2);
          spans.forEach((span, i) => {
            near(span[1] - span[0], drawn);
            if (i > 0) near(span[0] - spans[i - 1]![1], gap);
          });
          // As near the row's dash as the whole number lets it be: within the share one dash more or fewer would change it by.
          expect(Math.abs(drawn - row.dash_pt * pt)).toBeLessThanOrEqual((row.dash_pt * pt) / Math.max(1, count - 0.5) + 1e-9);
        }
        expect(seen).toBe(dashes.lines.length);
        expect(dashes.arcs.map((arc) => arc.quarter).sort()).toEqual([0, 1, 2, 3]);
        for (const arc of dashes.arcs) {
          near(arc.radius, radius);
          // Each corner's centre is a radius in from two sides of the face, and its quarter turn ends on the two sides it joins.
          const ends = [arc.quarter, arc.quarter + 1].map((q) => [arc.x + radius * Math.cos((q * Math.PI) / 2), arc.y + radius * Math.sin((q * Math.PI) / 2)] as const);
          for (const [x, y] of ends) {
            const onEdge = [Math.abs(x - face.x), Math.abs(x - face.x - face.width), Math.abs(y - face.y), Math.abs(y - face.y - face.height)];
            expect(Math.min(...onEdge)).toBeLessThan(1e-6);
          }
        }
      }
    }
  });

  it('a line is never under a pixel wide; a plate with no radius has no corner dash; a side with no straight run has no dash; no box, no plate', () => {
    const square = dashed(SQUARE);
    for (const { pt } of FAMILIES) {
      const dashes = dashesOf(square, pt, BOXES[0]!)!;
      expect(dashes.line).toBe(Math.max(1, square.line_pt * pt));
      expect(dashes.arcs).toEqual([]);
      expect(dashes.face.radius).toBe(0);
      // A box as high as its two corners: only the top and the foot hold dashes.
      const row = dashed(SPENT);
      const line = Math.max(1, row.line_pt * pt);
      const low = dashesOf(row, pt, { x: 0, y: 0, width: 400, height: line + row.radius_pt * pt * 2 })!;
      expect(low.lines.length).toBeGreaterThan(0);
      expect(low.lines.every((l) => l.y1 === l.y2)).toBe(true);
      expect(dashesOf(row, pt, { x: 0, y: 0, width: 0, height: 10 })).toBeNull();
    }
    expect(dashesOf(square, 0, BOXES[0]!)).toBeNull();
  });
});

describe('the painter draws the parts made by code', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Drawn = { action: string; data: { style: { color: number; alpha: number; width?: number }; path: { instructions: { action: string; data: number[] }[] } } };
  let pixi: Pixi;
  let paint: Paint;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const ALPHA = 0.5;
  const rect = (part: string, box: Rect, pt = 1): Item => ({ kind: 'rect', rect: box, fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: ALPHA, piece: { part, pt } });
  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  /** The name a part made by code is drawn under; a stand-in has none of this file's. */
  const named = (kid: { label: string }): string => (kid.label.startsWith('made_up') ? kid.label : '');
  const drawnOf = (g: unknown): Drawn[] => (g as { context: { instructions: Drawn[] } }).context.instructions;

  it('a bar\'s fill is its bands at the item\'s alpha, under the part\'s name, in the items\' order', () => {
    const painter = new paint.ScreenPainter(kitOf(MADE_UP));
    const box = BOXES[1]!;
    painter.show({ items: [rect(NONE, BOXES[0]!), rect(FLAT, box), rect(NONE, BOXES[0]!), rect(RAMP, box)], controls: [], scrolls: [] }, null, null);
    const kids = painter.root.children;
    expect(kids.map((kid) => kid.constructor)).toEqual([pixi.Graphics, pixi.Graphics, pixi.Graphics, pixi.Graphics]);
    expect(kids.map(named)).toEqual(['', FLAT, '', RAMP]);
    for (const [at, name] of [[1, FLAT], [3, RAMP]] as const) {
      const bands = rampBands(ramp(name), box);
      const drawn = drawnOf(kids[at]);
      expect(drawn.map((d) => [d.action, d.data.style.color, d.data.style.alpha])).toEqual(bands.map((band) => ['fill', band.color, ALPHA]));
      expect(drawn.map((d) => d.data.path.instructions.find((i) => i.action === 'rect')!.data.slice(0, 4))).toEqual(bands.map((band) => [band.rect.x, band.rect.y, band.rect.width, band.rect.height]));
    }
    painter.destroy();
  });

  it('the spent tool\'s plate is its face under its dashes: one fill, one stroke of the line\'s width', () => {
    for (const { pt } of FAMILIES) {
      const painter = new paint.ScreenPainter(kitOf(MADE_UP));
      const box = BOXES[1]!;
      painter.show({ items: [rect(SPENT, box, pt)], controls: [], scrolls: [] }, null, null);
      const [plate] = painter.root.children;
      expect(plate!.label).toBe(SPENT);
      const dashes = dashesOf(dashed(SPENT), pt, box)!;
      const drawn = drawnOf(plate);
      expect(drawn.map((d) => d.action)).toEqual(['fill', 'stroke']);
      expect([drawn[0]!.data.style.color, drawn[0]!.data.style.alpha]).toEqual([hex(dashes.face.color), dashes.face.alpha * ALPHA]);
      expect([drawn[1]!.data.style.color, drawn[1]!.data.style.alpha, drawn[1]!.data.style.width]).toEqual([hex(dashes.stroke), ALPHA, dashes.line]);
      const path = drawn[1]!.data.path.instructions.map((i) => i.action);
      expect(path.filter((action) => action === 'lineTo').length).toBe(dashes.lines.length);
      expect(path.filter((action) => action === 'arc').length).toBe(dashes.arcs.length);
      expect(path.filter((action) => action === 'moveTo').length).toBe(dashes.lines.length + dashes.arcs.length);
      painter.destroy();
    }
  });

  it('a picture of the same name comes first; with no row the part is its stand-in, and so is every part with the register of no pack', () => {
    const painter = new paint.ScreenPainter(kitOf(MADE_UP));
    painter.show({ items: [rect(BOTH, BOXES[0]!), rect(NONE, BOXES[0]!)], controls: [], scrolls: [] }, null, null);
    expect(painter.root.children.map((kid) => [kid.constructor, named(kid)])).toEqual([[pixi.Sprite, BOTH], [pixi.Graphics, '']]);
    painter.destroy();
    const bare = new paint.ScreenPainter(kitOf(NO_KIT));
    bare.show({ items: [rect(FLAT, BOXES[0]!), rect(SPENT, BOXES[0]!)], controls: [], scrolls: [] }, null, null);
    expect(bare.root.children.map((kid) => [kid.constructor, named(kid)])).toEqual([[pixi.Graphics, '']]);
    bare.destroy();
  });

  it('a fill of no width draws nothing', () => {
    const painter = new paint.ScreenPainter(kitOf(MADE_UP));
    painter.show({ items: [rect(FLAT, { ...BOXES[0]!, width: 0 })], controls: [], scrolls: [] }, null, null);
    expect(painter.root.children.flatMap((kid) => drawnOf(kid))).toEqual([]);
    painter.destroy();
  });
});
