// A word in its treatment (src/ui/treatment.ts and the painter; G's mail of Dec 3, 2026, 11:24 AM MT, point 2:
// "the record draws a dark outline round the numerals, the page none"). The styles' treatments with a `fill`
// are three copies of the word (compose.py l.1500 to 1511): the base under, the edge, the fill on top. The
// rows are read from src/data/ui/styles.json by name; what a row gives is compared with the row, not with a
// typed number. The made-up rows, boxes, sizes and colours of this file are no number of the game.
import { beforeAll, describe, expect, it } from 'vitest';
import styles from '../../src/data/ui/styles.json';
import type { Item } from '../../src/ui/compose';
import { parsePaint } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import { dressOf, rampOf, shadowOf, treatmentDress, TREATMENTS } from '../../src/ui/treatment';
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
      fill: [{ at: 0, color: 0x102030 }, { at: 1, color: 0x405060 }],
    });
    expect(dressOf({ base: 'rgba(255,240,180,.75)', edge: '#ffffff', fill: FILL })).toEqual({ base: { color: { color: 0xfff0b4, alpha: 0.75 }, dy: 0, stroke: 0, shadow: null }, edge: { color: { color: 0xffffff, alpha: 1 }, dy: 0 }, fill: [{ at: 0, color: 0x102030 }, { at: 1, color: 0x405060 }] });
    expect(dressOf({ fill: FILL })).toEqual({ base: null, edge: null, fill: [{ at: 0, color: 0x102030 }, { at: 1, color: 0x405060 }] });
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

  it('the fill\'s ramp runs from the top of a line to its foot with the row\'s stops, one a treatment', () => {
    for (const name of TREATMENTS) {
      const dress = treatmentDress(name);
      if (dress === null) continue;
      const ramp = paint.rampFill(name, dress.fill);
      expect(paint.rampFill(name, dress.fill)).toBe(ramp);
      expect([ramp.type, ramp.textureSpace, ramp.start.x, ramp.start.y, ramp.end.x, ramp.end.y]).toEqual(['linear', 'local', 0, 0, 0, 1]);
      expect(ramp.colorStops.map((stop) => [stop.offset, colourOf(stop.color)])).toEqual(dress.fill.map((stop) => [stop.at, stop.color]));
    }
  });
});
