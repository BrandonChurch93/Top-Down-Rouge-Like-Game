// A word in its treatment (src/ui/treatment.ts and the painter; G's mail of Dec 3, 2026, 11:24 AM MT, point 2:
// "the record draws a dark outline round the numerals, the page none"). The styles' treatments with a `fill`
// are three copies of the word (compose.py l.1500 to 1511): the base under, the edge, the fill on top. The
// rows are read from src/data/ui/styles.json by name; what a row gives is compared with the row, not with a
// typed number. The made-up rows, boxes, sizes and colours of this file are no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import styles from '../../src/data/ui/styles.json';
import type { Item } from '../../src/ui/compose';
import { parsePaint } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import { dressOf, layoutShadowOf, rampDown, rampOf, shadowOf, treatmentDress, treatmentShadow, TREATMENTS } from '../../src/ui/treatment';
import type { Rect } from '../../src/ui/window-rule';

const st = styles as unknown as { styles: Record<string, { treatment: string }>; treatments: Record<string, Record<string, unknown>> };

describe('the styles\' shadows and ramps as CSS writes them', () => {
  it('a shadow is its x, y and blur in em and its colour; a length in another unit, a missing length or no colour is no shadow', () => {
    expect(shadowOf('0 .05em .05em rgba(0,0,0,.85)')).toEqual({ dx: 0, dy: 0.05, blur: 0.05, color: { color: 0, alpha: 0.85 } });
    expect(shadowOf('-0.1em 0.2em 0 #102030')).toEqual({ dx: -0.1, dy: 0.2, blur: 0, color: { color: 0x102030, alpha: 1 } });
    for (const css of ['0 1px 1px #000', '0 .05em rgba(0,0,0,.85)', '0 .05em .05em', '0 .05em -.05em #000', '0 5 .05em #000', '']) expect(shadowOf(css), css).toBeNull();
  });

  it('a ramp down a line is its colours at their shares; a stop with no share stands evenly between its neighbours, the first at the top, the last at the foot', () => {
    expect(rampOf('linear-gradient(180deg,#102030 15%,#405060 55%,#708090 95%)')).toEqual([{ at: 0.15, color: 0x102030 }, { at: 0.55, color: 0x405060 }, { at: 0.95, color: 0x708090 }]);
    expect(rampOf('linear-gradient(180deg,#102030,#405060)')).toEqual([{ at: 0, color: 0x102030 }, { at: 1, color: 0x405060 }]);
    expect(rampOf('linear-gradient(180deg, #000 20%, #111, #222, #333 80%, rgb(4,5,6))')!.map((stop) => stop.at)).toEqual([0.2, 0.4, 0.6000000000000001, 0.8, 1]);
  });

  it('is no ramp in another direction, with one colour, with a colour that is not whole, or with a share that falls back or leaves the line', () => {
    for (const css of ['linear-gradient(90deg,#102030,#405060)', 'linear-gradient(#102030,#405060)', 'linear-gradient(180deg,#102030)', 'linear-gradient(180deg,rgba(0,0,0,.5),#405060)', 'linear-gradient(180deg,#102030 60%,#405060 40%)', 'linear-gradient(180deg,#102030 -5%,#405060)', 'radial-gradient(#102030,#405060)', '#102030']) expect(rampOf(css), css).toBeNull();
  });
});

describe('the dress a row of treatments gives', () => {
  const FILL = 'linear-gradient(180deg,#102030,#405060)';
  it('a row with a fill is its base, its edge and its ramp; no shift and no stroke where the row writes none', () => {
    expect(dressOf({ base: '#010203', base_dy_em: 0.05, base_stroke_em: 0.09, base_shadow: '0 .05em .05em rgba(0,0,0,.85)', edge: '#ffffff', edge_dy_em: -0.022, fill: FILL })).toEqual({
      base: { color: { color: 0x010203, alpha: 1 }, dy: 0.05, stroke: 0.09, shadow: { dx: 0, dy: 0.05, blur: 0.05, color: { color: 0, alpha: 0.85 } } },
      edge: { color: { color: 0xffffff, alpha: 1 }, dy: -0.022 },
      fill: [{ at: 0, color: 0x102030 }, { at: 1, color: 0x405060 }], perLine: true,
    });
    expect(dressOf({ base: 'rgba(255,240,180,.75)', edge: '#ffffff', fill: FILL })).toEqual({ base: { color: { color: 0xfff0b4, alpha: 0.75 }, dy: 0, stroke: 0, shadow: null }, edge: { color: { color: 0xffffff, alpha: 1 }, dy: 0 }, fill: [{ at: 0, color: 0x102030 }, { at: 1, color: 0x405060 }], perLine: true });
    expect(dressOf({ fill: FILL })).toEqual({ base: null, edge: null, fill: [{ at: 0, color: 0x102030 }, { at: 1, color: 0x405060 }], perLine: true });
  });

  it('a row with no fill is a word in one colour: no dress', () => {
    for (const row of [{ color: '#f4ecd8', shadow: '0 1px 1px #000' }, { color: '#070100' }, {}, null, 'gold']) expect(dressOf(row)).toBeNull();
  });

  it('a row that cannot be read whole is no dress: a word is never half dressed', () => {
    const whole = { base: '#010203', base_dy_em: 0.05, base_stroke_em: 0.09, base_shadow: '0 .05em .05em #000', edge: '#ffffff', edge_dy_em: -0.022, fill: FILL };
    expect(dressOf(whole)).not.toBeNull();
    for (const [key, bad] of [['fill', 'linear-gradient(90deg,#102030,#405060)'], ['base', 'dark'], ['base_shadow', '0 1px 1px #000'], ['base_dy_em', '0.05'], ['base_stroke_em', -1], ['edge', 7], ['edge_dy_em', 'up']] as const) {
      expect(dressOf({ ...whole, [key]: bad }), key).toBeNull();
    }
  });

  it('the styles: every treatment with a fill reads whole, every one without is a word in one colour; which styles are dressed', () => {
    const dressed: string[] = [], plain: string[] = [];
    for (const name of TREATMENTS) {
      const row = st.treatments[name]!;
      const dress = treatmentDress(name);
      if (row.fill === undefined) { expect(dress, name).toBeNull(); plain.push(name); continue; }
      expect(dress, `${name} has a fill and is read whole`).not.toBeNull();
      // What is read is the row's own: its colours, its shifts, its stroke.
      expect(dress!.base?.color ?? null, name).toEqual(row.base !== undefined ? parsePaint(row.base as string) : null);
      expect(dress!.base?.stroke ?? 0, name).toBe(row.base_stroke_em ?? 0);
      expect(dress!.base?.dy ?? 0, name).toBe(row.base_dy_em ?? 0);
      expect(dress!.base?.shadow !== null && dress!.base?.shadow !== undefined, name).toBe(row.base_shadow !== undefined);
      expect(dress!.edge?.color ?? null, name).toEqual(row.edge !== undefined ? parsePaint(row.edge as string) : null);
      expect(dress!.edge?.dy ?? 0, name).toBe(row.edge_dy_em ?? 0);
      expect(dress!.fill[0]!.color, name).toBe(parsePaint(row.fill as string)!.color);
      dressed.push(`${name} (${[dress!.base !== null ? `base${dress!.base.stroke > 0 ? ' stroked' : ''}${dress!.base.shadow !== null ? ' with a shadow' : ''}` : '', dress!.edge !== null ? 'edge' : '', `${dress!.fill.length} stops`].filter((part) => part !== '').join(', ')})`);
    }
    const using = Object.entries(st.styles).filter(([, style]) => treatmentDress(style.treatment) !== null).map(([name]) => name);
    console.log(`treatments: the styles hold ${TREATMENTS.length}; ${dressed.length} with a fill, each read whole: ${dressed.join('; ')}; ${plain.length} in one colour: ${plain.join(', ')}; ${using.length} of ${Object.keys(st.styles).length} styles name a dressed treatment`);
    expect(treatmentDress(undefined)).toBeNull();
    expect(treatmentDress('no such treatment')).toBeNull();
    expect(treatmentDress('toString')).toBeNull();
  });
});

describe('the painter lays a word in its treatment', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let Painter: Paint['ScreenPainter'];
  // Node has no canvas to measure a word on: the word is made unmeasured and told a size, a place and a scale.
  const AT = { x: 140, y: 70 };
  const SIZE = { width: 120, height: 22 };
  const FIT = 0.8;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = `word:${item.text}`;
        Object.defineProperties(made, { width: { value: SIZE.width }, height: { value: SIZE.height } });
        made.position.set(AT.x, AT.y);
        made.scale.set(FIT);
        made.alpha = item.alpha * item.color.alpha;
        return made;
      }
    };
  });

  const ROOM: Rect = { x: 100, y: 60, width: 400, height: 80 };
  const SIZE_PX = 40;
  const ALPHA = 0.5;
  const kit = (): Kit => ({ register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: [] }) as unknown as Kit;
  const word = (text: string, treatment: string | undefined, more: object = {}): Item => ({ kind: 'text', rect: ROOM, text, color: { color: 0xabcdef, alpha: 1 }, sizePx: SIZE_PX, weight: 700, align: 'center', valign: 'middle', lines: 1, lineHeight: 1, alpha: ALPHA, ...(treatment !== undefined ? { treatment } : {}), ...more }) as Item;
  type Kid = { constructor: unknown; label: string; text: string; x: number; y: number; alpha: number; scale: { x: number; y: number }; style: { fill: unknown; stroke: { color: number; width: number } | null; dropShadow: { color: number; alpha: number; blur: number; distance: number; angle: number } | null; padding: number; fontSize: number }; children: Kid[] };
  const shown = (items: Item[]) => {
    const painter = new Painter(kit());
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  const kids = (painter: { root: unknown }): Kid[] => (painter.root as Kid).children;
  const near = (a: number, b: number, what: string): void => expect(Math.abs(a - b), what).toBeLessThan(1e-9);
  const colourOf = (v: unknown): number => new pixi.Color(v as number).toNumber();

  it('a dressed treatment: the base, the edge, the word, in that order; each copy the same letters at the word\'s scale, shifted by the row\'s em of the word\'s size', () => {
    let seen = 0;
    for (const name of TREATMENTS) {
      const dress = treatmentDress(name);
      if (dress === null) continue;
      seen += 1;
      const painter = shown([word('Made up', name)]);
      const all = kids(painter);
      const copies = (dress.base !== null ? 1 : 0) + (dress.edge !== null ? 1 : 0);
      expect(all.length, name).toBe(copies + 1);
      for (const kid of all) { expect(kid.constructor, name).toBe(pixi.Text); expect(kid.text, name).toBe('Made up'); expect([kid.scale.x, kid.scale.y], name).toEqual([FIT, FIT]); }
      const top = all[all.length - 1]!;
      expect(top.label, name).toBe('word:Made up');
      expect([top.x, top.y], name).toEqual([AT.x, AT.y]);
      const em = SIZE_PX * FIT;
      let at = 0;
      if (dress.base !== null) {
        const base = all[at]!; at += 1;
        const stroke = dress.base.stroke * SIZE_PX;
        // A stroked copy is drawn half its stroke in from its corner: laid half a stroke out, its letters lie on the word's.
        near(base.x, AT.x - (stroke / 2) * FIT, `${name} base x`);
        near(base.y, AT.y - (stroke / 2) * FIT + dress.base.dy * em, `${name} base y`);
        near(base.alpha, ALPHA * dress.base.color.alpha, `${name} base alpha`);
        expect(colourOf(base.style.fill), name).toBe(dress.base.color.color);
        expect(base.style.fontSize, name).toBe(SIZE_PX);
        if (stroke > 0) { near(base.style.stroke!.width, stroke, `${name} stroke`); expect(colourOf(base.style.stroke!.color), name).toBe(dress.base.color.color); }
        const shadow = dress.base.shadow;
        if (shadow === null) expect(base.style.dropShadow ?? null, name).toBeNull();
        else {
          const soft = base.style.dropShadow!;
          near(soft.blur, shadow.blur * SIZE_PX, `${name} blur`);
          near(Math.cos(soft.angle) * soft.distance, shadow.dx * SIZE_PX, `${name} shadow x`);
          near(Math.sin(soft.angle) * soft.distance, shadow.dy * SIZE_PX, `${name} shadow y`);
          expect([colourOf(soft.color), soft.alpha], name).toEqual([shadow.color.color, shadow.color.alpha]);
          expect(base.style.padding, name).toBeGreaterThanOrEqual(soft.blur + soft.distance);
        }
      }
      if (dress.edge !== null) {
        const edge = all[at]!;
        near(edge.x, AT.x, `${name} edge x`);
        near(edge.y, AT.y + dress.edge.dy * em, `${name} edge y`);
        near(edge.alpha, ALPHA * dress.edge.color.alpha, `${name} edge alpha`);
        expect(colourOf(edge.style.fill), name).toBe(dress.edge.color.color);
        expect(edge.style.stroke ?? null, name).toBeNull();
      }
      painter.destroy();
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('no treatment told, a name the styles do not hold, a treatment in one colour: the word alone, as before', () => {
    const plain = TREATMENTS.filter((name) => treatmentDress(name) === null);
    for (const name of [undefined, 'no such treatment', ...plain]) {
      const painter = shown([word('Made up', name)]);
      expect(kids(painter).map((kid) => kid.label), String(name)).toEqual(['word:Made up']);
      painter.destroy();
    }
  });

  it('a dressed word that is cut lies with its copies in the one window; drawn again, the copies come from the pool', () => {
    const name = TREATMENTS.find((one) => { const dress = treatmentDress(one); return dress !== null && dress.base !== null && dress.edge !== null; })!;
    const painter = shown([word('Made up', name, { clip: { x: 100, y: 60, width: 50, height: 80 } })]);
    const [cut] = kids(painter);
    expect(kids(painter).length).toBe(1);
    const inside = cut!.children.filter((kid) => kid.constructor === pixi.Text);
    expect(inside.length).toBe(['base', 'edge', 'word'].length);
    const [base, edge] = inside;
    painter.show({ items: [word('Made up', name), word('Another', undefined)], controls: [], scrolls: [] }, null, null);
    const again = kids(painter);
    expect(again.length).toBe(['base', 'edge', 'word', 'another'].length);
    expect(again[0]).toBe(base);
    expect(again[1]).toBe(edge);
    painter.destroy();
  });

  it('the fill\'s ramp runs down the box it is told, in the canvas\'s own pixels, with the row\'s stops; one a treatment, box and count of lines', () => {
    const box = { top: 3, height: 40 };
    const lower = { top: 5, height: 40 };
    for (const name of TREATMENTS) {
      const dress = treatmentDress(name);
      if (dress === null) continue;
      const ramp = paint.rampFill(name, dress, box, 1);
      expect(paint.rampFill(name, dress, { ...box }, 1)).toBe(ramp);
      expect(paint.rampFill(name, dress, lower, 1)).not.toBe(ramp);
      expect([ramp.type, ramp.textureSpace, ramp.start.x, ramp.start.y, ramp.end.x, ramp.end.y]).toEqual(['linear', 'global', 0, box.top, 0, box.top + box.height]);
      expect(ramp.colorStops.map((stop) => [stop.offset, colourOf(stop.color)])).toEqual(dress.fill.map((stop) => [stop.at, stop.color]));
      // Two lines: the ramp of a row that fills each line is laid twice down the box; one that does not, once.
      const twice = paint.rampFill(name, dress, box, 2);
      expect(twice.colorStops.map((stop) => [stop.offset, colourOf(stop.color)])).toEqual(rampDown(dress.fill, 2).map((stop) => [stop.at, stop.color]));
      const once = paint.rampFill(name, { ...dress, perLine: false }, box, 2);
      expect(once.colorStops.length).toBe(dress.fill.length);
    }
  });
});

describe('a ramp on each line of a word', () => {
  const stops = [{ at: 0.2, color: 0x111111 }, { at: 0.9, color: 0x999999 }];

  it('one line is the ramp as it is', () => {
    expect(rampDown(stops, 1)).toEqual(stops);
    expect(rampDown(stops, 0)).toEqual(stops);
  });

  it('more lines: each line holds the whole ramp in its share; a line ends in the last colour and the next begins in the first, at the one place', () => {
    const two = rampDown(stops, 2);
    expect(two).toEqual([
      { at: 0.1, color: 0x111111 }, { at: 0.45, color: 0x999999 }, { at: 0.5, color: 0x999999 },
      { at: 0.5, color: 0x111111 }, { at: 0.6, color: 0x111111 }, { at: 0.95, color: 0x999999 },
    ]);
    for (const lines of [2, 3, 5]) {
      const down = rampDown(stops, lines);
      expect(down.length).toBe(stops.length * lines + (lines - 1) * 2);
      for (let i = 1; i < down.length; i += 1) expect(down[i]!.at).toBeGreaterThanOrEqual(down[i - 1]!.at);
    }
  });

  it('a row fills each line unless it writes fill_per_line false; another word there is no dress', () => {
    const row = { fill: 'linear-gradient(180deg,#111111 20%,#999999 90%)' };
    expect(dressOf(row)?.perLine).toBe(true);
    expect(dressOf({ ...row, fill_per_line: false })?.perLine).toBe(false);
    expect(dressOf({ ...row, fill_per_line: 'no' })).toBeNull();
  });
});

describe('a word stands where the page lays its lines', () => {
  let paint: typeof import('../../src/ui/paint');
  beforeAll(async () => {
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    paint = await import('../../src/ui/paint');
  });
  const line = 40;
  // Made-up measures of a face: the canvas's four letters rise 38 and fall 12; the face itself rises 36 and falls 16.
  const laid = { ascent: 38, content: 50 };
  const face = { rise: 36, fall: 16 };

  it('the lines begin where the page centres the face on them: the baseline half the line and half of rise less fall under the line\'s top', () => {
    // Letters taller than the line: the canvas lays them from its top, the baseline `ascent` under it.
    const box = paint.lineBox(line, 1, laid, face);
    expect(box.top + line / 2 + (face.rise - face.fall) / 2).toBe(laid.ascent);
    expect(box.height).toBe(line);
    // A line taller than the letters: the canvas centres its letters on the line, the baseline lower by half the rest.
    const tall = 60;
    const roomy = paint.lineBox(tall, 1, laid, face);
    expect(roomy.top + tall / 2 + (face.rise - face.fall) / 2).toBe(laid.ascent + (tall - laid.content) / 2);
    // More lines: the same first line, each line one more height.
    expect(paint.lineBox(line, 3, laid, face)).toEqual({ top: box.top, height: line * 3 });
  });

  it('a face told in the layout\'s points: the baseline lies where the browser lays it in points, shown larger: half of what the line is taller than the rise and fall, floored to a whole point, and the rise, times the pixels of a point', () => {
    // Made up: 2 px a point; at the word's size in points the face rises 15 and falls 8, both whole (the browser rounds them).
    const inPoints = { rise: 15, fall: 8, unit: 2 };
    const under = (lineHigh: number): number => (Math.floor((lineHigh / inPoints.unit - (inPoints.rise + inPoints.fall)) / 2) + inPoints.rise) * inPoints.unit;
    const box = paint.lineBox(line, 1, laid, inPoints);
    expect(box.top + under(line)).toBe(laid.ascent);
    expect(box.height).toBe(line);
    // Not the face centred to the fraction of a pixel: that baseline lies lower.
    expect(under(line)).toBeLessThan(line / 2 + ((inPoints.rise - inPoints.fall) * inPoints.unit) / 2);
    // A line taller than the letters: the canvas centres its letters on the line, the baseline lower by half the rest.
    const tall = 60;
    expect(paint.lineBox(tall, 1, laid, inPoints).top + under(tall)).toBe(laid.ascent + (tall - laid.content) / 2);
    // More lines: the same first line, each line one more height.
    expect(paint.lineBox(line, 3, laid, inPoints)).toEqual({ top: box.top, height: line * 3, base: under(line), unit: inPoints.unit });
    // The baseline is told with the box, for the place; a face not told in points tells none.
    expect(box.base).toBe(under(line));
    expect(paint.lineBox(line, 1, laid, face).base).toBeUndefined();
  });

  it('a box that tells its baseline: the baseline is put on a whole POINT as the browser puts it, then the canvas as near as a whole pixel lets it', () => {
    const rect = { x: 100, y: 200, width: 300, height: 100 };
    // Made up: three pixels a point; the baseline 27 px under the lines' top, which the room's middle puts between two points; the canvas's own baseline 12.8 + 27 under its top.
    const unit = 3;
    const box = { top: 12.8, height: line + 1.2, base: 27, unit };
    const lineTop = rect.y + (rect.height - box.height) / 2;
    const baseline = Math.round((lineTop + box.base) / unit) * unit;
    expect(baseline % unit).toBe(0);
    expect(paint.wordPlace(rect, 'left', 'middle', 120, box, 1).y).toBe(Math.round(baseline - (box.top + box.base)));
    // Not the baseline on a whole pixel only, nor the canvas rounded alone: either puts these letters a pixel off.
    expect(paint.wordPlace(rect, 'left', 'middle', 120, box, 1).y).not.toBe(Math.round(Math.round(lineTop + box.base) - (box.top + box.base)));
    expect(paint.wordPlace(rect, 'left', 'middle', 120, box, 1).y).not.toBe(Math.round(lineTop - box.top));
    // With no baseline told: as before.
    expect(paint.wordPlace(rect, 'left', 'middle', 120, { top: box.top, height: box.height }, 1).y).toBe(Math.round(lineTop - box.top));
  });

  it('the canvas draws its letters on a whole row of its own, a half going down: the canvas is put by the row its baseline is drawn on', () => {
    // MEASURED Dec 3, 2026 in the build's browser: a word filled at 60.5 down a canvas has its last row of ink on row 60, at 60.375 on row 59.
    const rect = { x: 100, y: 200, width: 300, height: line };
    // Made up: one pixel a point; the canvas's own baseline 27.5 under its top (0.5 + 27), which it draws on row 28.
    const box = { top: 0.5, height: line, base: 27, unit: 1 };
    const drawn = Math.round(box.top + box.base);
    expect(drawn).toBe(box.top + box.base + 0.5);
    expect(paint.wordPlace(rect, 'left', 'top', 120, box, 1).y).toBe(rect.y + box.base - drawn);
    // Not the canvas put by its baseline as counted: that leaves the letters a row low.
    expect(paint.wordPlace(rect, 'left', 'top', 120, box, 1).y).not.toBe(Math.round(rect.y + box.base - (box.top + box.base)));
  });

  it('with no face to measure the lines are the canvas\'s own box, from its top', () => {
    expect(paint.lineBox(line, 1, laid, null)).toEqual({ top: 0, height: laid.content });
    expect(paint.lineBox(line, 2, laid, null)).toEqual({ top: 0, height: laid.content + line });
    expect(paint.lineBox(line + 20, 2, laid, null)).toEqual({ top: 0, height: (line + 20) * 2 });
  });

  it('the canvas is put so the lines stand at the room\'s top, middle or foot and the word at its left, middle or right, at the scale it is drawn', () => {
    const rect = { x: 100, y: 200, width: 300, height: 100 };
    const box = { top: 6, height: line };
    expect(paint.wordPlace(rect, 'left', 'top', 120, box, 1)).toEqual({ x: rect.x, y: rect.y - box.top });
    expect(paint.wordPlace(rect, 'center', 'middle', 120, box, 1)).toEqual({ x: rect.x + (rect.width - 120) / 2, y: rect.y + (rect.height - line) / 2 - box.top });
    expect(paint.wordPlace(rect, 'right', 'bottom', 120, box, 1)).toEqual({ x: rect.x + rect.width - 120, y: rect.y + rect.height - line - box.top });
    // Drawn at half its size: the lines and their start are half as large.
    expect(paint.wordPlace(rect, 'center', 'middle', 60, box, 0.5)).toEqual({ x: rect.x + (rect.width - 60) / 2, y: rect.y + (rect.height - line / 2) / 2 - box.top / 2 });
    // Lines that begin over the canvas's top: the canvas is put lower.
    expect(paint.wordPlace(rect, 'left', 'top', 120, { top: -4, height: line }, 1).y).toBe(rect.y + 4);
  });
});

describe('a word of a treatment in one colour wears its row\'s shadow', () => {
  let paint: typeof import('../../src/ui/paint');
  beforeAll(async () => {
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    paint = await import('../../src/ui/paint');
  });

  it('a shadow in px is its x, y and blur and its colour; one in em, a missing length or no colour is none', () => {
    expect(layoutShadowOf('0 2px 3px #102030')).toEqual({ dx: 0, dy: 2, blur: 3, color: { color: 0x102030, alpha: 1 } });
    expect(layoutShadowOf('-1.5px 0 0 rgba(0,0,0,.5)')).toEqual({ dx: -1.5, dy: 0, blur: 0, color: { color: 0, alpha: 0.5 } });
    for (const css of ['0 .05em .05em #000', '0 2px #000', '0 2px 3px', '0 2px -3px #000', '0 2 3px #000', '']) expect(layoutShadowOf(css), css).toBeNull();
  });

  it('the styles: a row with no fill that writes a shadow gives it, read whole; a row with a fill, a row that writes none and a name the styles do not hold give none', () => {
    const names = Object.keys(st.treatments);
    const shadowed = names.filter((name) => st.treatments[name]!.fill === undefined && typeof st.treatments[name]!.shadow === 'string');
    expect(shadowed.length).toBeGreaterThan(0);
    for (const name of names) {
      const row = st.treatments[name]!;
      if (shadowed.includes(name)) {
        // Every shadow the styles write on a one-colour row reads: none is dropped unseen.
        expect(treatmentShadow(name), name).toEqual(layoutShadowOf(row.shadow as string));
        expect(treatmentShadow(name), name).not.toBeNull();
      } else expect(treatmentShadow(name), name).toBeNull();
    }
    expect(treatmentShadow(undefined)).toBeNull();
    expect(treatmentShadow(names.join(''))).toBeNull();
    // A dressed row's shadow is its base's, in em: never the px one.
    for (const name of TREATMENTS) if (treatmentDress(name) !== null) expect(treatmentShadow(name), name).toBeNull();
  });

  it('the canvas casts it at the layout\'s unit: its lengths times the unit, its reach and the way it falls; twice the unit, twice the lengths', () => {
    const shadow = { dx: 3, dy: 4, blur: 2, color: { color: 0x102030, alpha: 0.5 } };
    const unit = 1.5;
    expect(paint.softOf(shadow, unit)).toEqual({ color: 0x102030, alpha: 0.5, blur: 2 * unit, distance: Math.hypot(3, 4) * unit, angle: Math.atan2(4, 3) });
    const twice = paint.softOf(shadow, unit * 2)!;
    expect(twice.blur).toBe(2 * unit * 2);
    expect(twice.distance).toBe(Math.hypot(3, 4) * unit * 2);
    // Straight down, as the styles' shadows fall: a quarter turn from the right.
    expect(paint.softOf({ ...shadow, dx: 0 }, unit)!.angle).toBe(Math.PI / 2);
    expect(paint.softOf(null, unit)).toBeNull();
  });
});

describe('a word whose lines are told, and its letter spacing', () => {
  let paint: typeof import('../../src/ui/paint');
  beforeAll(async () => {
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    paint = await import('../../src/ui/paint');
  });
  const item = { text: 'a b c', lines: 2, sizePx: 20 };
  const laying = { wrap: true, many: true, spacing: 0, drawn: item.text };
  it('the page wraps a word of more lines than one by its room, a told one never', () => {
    expect(paint.layingOf(item)).toEqual(laying);
    expect(paint.layingOf({ ...item, told: [item.text] })).toEqual({ ...laying, wrap: false });
    expect(paint.layingOf({ ...item, lines: 1 })).toEqual({ ...laying, wrap: false, many: false });
  });
  it('a word told its lines as a list is drawn as those lines, a line end between them; its text stays the words as given', () => {
    const told = item.text.split(' ');
    const word = { ...item, told };
    expect(paint.layingOf(word)).toEqual({ ...laying, wrap: false, drawn: told.join('\n') });
    expect(word.text).toBe(item.text);
  });
  it('the letter spacing is the word\'s tracking, in em of its size', () => {
    const tracking = 1 / 32;
    expect(paint.layingOf({ ...item, tracking }).spacing).toBe(tracking * item.sizePx);
    expect(paint.layingOf({ ...item, sizePx: item.sizePx * 2, tracking }).spacing).toBe(tracking * item.sizePx * 2);
  });
});
