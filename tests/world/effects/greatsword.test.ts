// The Greatsword's cut: the piece is chosen by the sector's arc, sized to its radius, turned to its middle,
// mirrored for the other sense, and keyed by the share of the cut's life alone.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { PACK, arcsOfTheData, swingPaintedForL } from '../../../src/world/effects/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { PART, SWING, greatswordCut, keyAt, lightAt, pieceArc } from '../../../src/world/effects/greatsword';
import { FLARE, paintUnder } from '../../../src/world/effects/flare';
import part from '../../../assets-src/fx-greatsword/part.json';
import pieces from '../../../assets-src/fx-greatsword/pieces/index.json';

// Every test of this file reads a carried file, the pack's register or the data: its time limit is a named number of its own (the lead's
// rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean };
function sink(): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return {
    laid,
    sink: {
      now: 0,
      add: () => { throw new Error('the cut lays no stand-in shape'); },
      picture: (frame, x, y, sx, sy, rot, _tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, alpha, add: add === true }); },
    },
  };
}
const DEG = Math.PI / 180;
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.5 });
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const arcs = arcsOfTheData();
const radius = settingNumbers('w_greatsword_radius_L')[0]!;
const item = (over: Partial<WorldItem>): WorldItem => ({
  kind: 'trace', id: 1, x: 5, y: 6, x2: 0, y2: 0, size: radius, size2: 0, angle: 0, arc: (arcs[0]! * DEG) / 2, facing: 1,
  look: 'greatsword', form: '', t: 0, value: 0, flags: 0, ...over,
} as WorldItem);
const painter = (s: () => EffectSettings = bright, book: FrameBook = every) => greatswordCut(book, s, arcs, swingPaintedForL());
const one = (over: Partial<WorldItem>, s?: () => EffectSettings): Laid => {
  const k = sink();
  painter(s)(item(over), k.sink);
  // the piece twice in one place: as paint, then as light
  expect(k.laid.length).toBe(2);
  const [paint, light] = [k.laid[0]!, k.laid[1]!];
  expect(paint.add).toBe(false);
  expect(light.add).toBe(true);
  expect({ ...paint, add: true, alpha: light.alpha }).toEqual(light);
  // with Flashing on the light is laid at its share and the paint raised by what the light gave up (flare.ts, FLARE; tests/world/effects/flare-share.test.ts)
  const whole = light.alpha / FLARE.share;
  expect(paint.alpha).toBeCloseTo(paintUnder((whole / SWING.glow) * SWING.body, whole, FLARE.share), 12);
  return light;
};

describe('the pieces of assets-src/fx-greatsword', () => {
  it('hold a key for every arc the data names and every share of the sweep, each from the tool\'s own file', () => {
    const want = new Set([...settingNumbers('w_greatsword_arc_deg'), settingNumber('w_greatsword_arc_deg_evolved')]);
    expect([...arcs].sort()).toEqual([...want].sort());
    const frames = new Set(part.frames.map((f) => f.name));
    for (const a of arcs) for (let k = 1; k <= SWING.keys; k++) expect(frames.has(`cut-${a}-${k}`), `cut-${a}-${k}`).toBe(true);
    expect(frames.size).toBe(arcs.length * SWING.keys);
    for (const f of part.frames) expect(f.from).toBe('original/t1_swing.png');
    for (const [name, p] of Object.entries(pieces)) expect(frames.has(name) && p.sweptShare > 0 && p.sweptShare <= 1, name).toBe(true);
    // the last key is the whole arc
    for (const a of arcs) expect((pieces as Record<string, { sweptShare: number }>)[`cut-${a}-${SWING.keys}`]!.sweptShare).toBe(1);
    expect(part.part).toBe(PART);
    expect(part.pack).toBe(PACK);
  });
  it('are sized by a setting of the data, the one the painter is given', () => {
    expect(part.size.setting).toBe('w_greatsword_radius_L_evolved');
    expect(swingPaintedForL()).toBe(settingNumber('w_greatsword_radius_L_evolved'));
  });
});

describe('the Greatsword\'s cut', () => {
  it('lays one piece on the sector\'s centre, as paint and as light, its rim on the sector\'s radius', () => {
    for (const r of [radius, radius * 1.5]) {
      const l = one({ size: r, t: 1 });
      expect(l.add).toBe(true);
      expect([l.x, l.y]).toEqual([5, 6]);
      // the book's frame is 1 L wide for the painted radius: a wider reach is as much wider
      expect(l.sx).toBeCloseTo(r / swingPaintedForL(), 12);
      expect(Math.abs(l.sy)).toBeCloseTo((2 * r) / swingPaintedForL(), 12);
    }
  });
  it('takes the piece bent for the sector\'s own arc', () => {
    for (const a of arcs) {
      expect(one({ arc: (a * DEG) / 2, t: 1 }).frame).toBe(`${PART}/cut-${a}-${SWING.keys}`);
      expect(pieceArc(arcs, (a * DEG) / 2)).toBe(a);
    }
  });
  it('is turned to the sector\'s middle and mirrored top to bottom for the other sense', () => {
    for (const angle of [0, 0.7, -2.1]) {
      const cw = one({ angle, facing: 1, t: 1 }), ccw = one({ angle, facing: -1, t: 1 });
      expect(cw.rot).toBe(angle);
      expect(ccw.rot).toBe(angle);
      expect(cw.sy).toBeGreaterThan(0);
      expect(ccw.sy).toBe(-cw.sy);
      expect(ccw.sx).toBe(cw.sx);
    }
  });
  it('shows the sweep by its keys in order, the whole crescent from the named share on, and is never dark while the cut is live', () => {
    let last = 0;
    for (let i = 0; i <= 100; i++) {
      const t = i / 100, k = keyAt(t);
      expect(k).toBeGreaterThanOrEqual(last);
      expect(k >= 1 && k <= SWING.keys).toBe(true);
      last = k;
      if (t >= SWING.wholeFrom) expect(k).toBe(SWING.keys);
      const l = one({ t });
      expect(l.frame.endsWith(`-${k}`)).toBe(true);
      expect(l.alpha).toBe(lightAt(t) * SWING.glow * FLARE.share);
      expect(lightAt(t)).toBeGreaterThanOrEqual(SWING.fadeTo);
    }
    expect(keyAt(0)).toBe(1);
    expect(last).toBe(SWING.keys);
    expect(lightAt(1)).toBe(SWING.fadeTo);
  });
  it('is dimmed by vfx_brightness_pct and gone at none', () => {
    expect(one({ t: 0.2 }, () => ({ blood: true, brightness: 0.5 })).alpha).toBeCloseTo(0.5 * SWING.glow * FLARE.share, 12);
    const k = sink();
    painter(() => ({ blood: true, brightness: 0 }))(item({ t: 0.2 }), k.sink);
    expect(k.laid.length).toBe(0);
  });
  it('carries the widest piece round with the blade where the sector is a whole circle', () => {
    const widest = Math.max(...arcs), half = (widest * DEG) / 2;
    for (const facing of [1, -1] as const) {
      for (const t of [0.4, 0.5, 0.75, 1]) {
        const l = one({ arc: Math.PI, angle: 0.3, facing, t });
        expect(l.frame).toBe(`${PART}/cut-${widest}-${SWING.keys}`);
        // the flare (the piece's clockwise end, or the other with the sense) is where the blade is
        expect(l.rot + facing * half).toBeCloseTo(0.3 + facing * t * Math.PI * 2, 12);
        expect(l.alpha).toBe(SWING.glow * FLARE.share);
      }
      // before the blade has gone the piece's own arc: the keys of the sweep, their tail on the start
      let last = 0;
      for (let i = 0; i * 0.01 * 360 < widest; i++) {
        const l = one({ arc: Math.PI, angle: 0.3, facing, t: i * 0.01 });
        const k = Number(l.frame.slice(-1));
        expect(k).toBeGreaterThanOrEqual(last);
        last = k;
        expect(l.rot - facing * half).toBeCloseTo(0.3, 12);
      }
      expect(one({ arc: Math.PI, angle: 0.3, facing, t: 0 }).frame).toBe(`${PART}/cut-${widest}-1`);
    }
  });
  it('reads nothing but its item: the same item, the same picture, whatever was drawn before', () => {
    const p = painter();
    const a = sink(), b = sink();
    p(item({ t: 0.4, id: 9 }), a.sink);
    p(item({ t: 0.9, id: 2, angle: 1 }), b.sink);
    p(item({ t: 0.4, id: 9 }), b.sink);
    expect(b.laid.slice(2)).toEqual(a.laid);
  });
  it('lays nothing where the pack holds no such frame, or the item is no sector', () => {
    const k = sink();
    painter(bright, () => null)(item({ t: 0.5 }), k.sink);
    painter()(item({ size: 0 }), k.sink);
    painter()(item({ arc: 0 }), k.sink);
    expect(k.laid.length).toBe(0);
  });
});
