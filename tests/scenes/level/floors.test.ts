// The floors of the screen at the camera's largest zoom (work/CAMERA.md): a mark's line is never thinner
// than the plan's least border, a damage number's digit never shorter than the floor the scene picked, and
// a boss's ring reads in its warning (the band alone, at a third of its strength, no wall) and locked (the
// band whole, with the wall). Every expected number is read from the data or from the plan's own values.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import planValues from '../../../src/scenes/test/plan-values.json';
import { FLAG, blankItem, hazardLook, lineFloorPt, numberFloorPt, pickupSize } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { ALPHA, LINE_SHARE, RATIO } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { recorder } from './run';
import type { Part } from './run';

interface PlanWindow { widthPx: number; heightPx: number; deviceScale: number; pxPerL: number; visibleWidthL: number; visibleHeightL: number }
const WINDOWS = planValues.windows as unknown as Record<string, PlanWindow>;
const NAMES = Object.keys(WINDOWS);

/** The widest the camera opens in a window: the plan's cap, and none on the upright phone. */
function largestZoom(w: PlanWindow): number {
  return w.heightPx > w.widthPx ? settingNumber('boss_camera_phone_portrait_max_zoom_out') : settingNumber('boss_camera_max_zoom_out');
}

/** One point of the screen in L, at a window and a zoom: what the view hands the table. */
function pointL(w: PlanWindow, zoom: number): number {
  return w.deviceScale / (w.pxPerL / zoom);
}

function item(kind: ItemKind, more: Partial<DrawItem>): DrawItem {
  return { ...blankItem(), kind, size: 1, ...more };
}

function partsOf(it: DrawItem, point: number): Part[] {
  const rec = recorder();
  rowOf(it.kind).parts(it, point > 0 ? { add: rec.sink.add, pointL: point } : rec.sink);
  return rec.parts;
}

/** The width in L of a ring part's line. */
function lineOf(p: Part): number {
  if (p.shape === 'annulus') return p.sx * (1 - p.p0);
  if (p.shape === 'edge' || p.shape === 'edgeThin' || p.shape === 'arena') return p.sx * LINE_SHARE[p.shape];
  throw new Error(`"${p.shape}" is not a ring's line`);
}

/** The sizes of marks the rules lay: a fodder's body, a pickup, a rider's reach of a few L, a boss's ring. */
type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;

// PixiJS only wants a `navigator` to be imported under Node (as in view.test.ts): nothing here draws.
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

const RADII = [
  settingNumber('enemy_fodder_body_radius_L'),
  settingNumber('enemy_fodder_body_radius_L') * 2,
  settingNumber('boss_arena_radius_L') / 4,
  settingNumber('boss_arena_radius_L'),
];

describe('the floors of the screen at the camera\'s largest zoom', () => {
  it('reads four windows of the plan, and the cap of the zoom is above 1 somewhere', () => {
    expect(NAMES.length).toBeGreaterThan(0);
    expect(NAMES.some((n) => largestZoom(WINDOWS[n]!) > 1)).toBe(true);
    for (const n of NAMES) expect(pointL(WINDOWS[n]!, 1)).toBeGreaterThan(0);
  });

  it('holds the line of every mark at the plan\'s least border, in each window, at zoom 1 and at the largest', () => {
    for (const n of NAMES) {
      const w = WINDOWS[n]!;
      for (const zoom of [1, largestZoom(w)]) {
        const point = pointL(w, zoom);
        const floor = lineFloorPt() * point;
        for (const r of RADII) {
          const marks: [string, DrawItem, (p: Part) => boolean][] = [
            ['a hit circle', item('hazard', { look: hazardLook('circle', 'Hit'), form: 'tell', t: 0.5, size: r }), (p) => p.sx === r && p.shape !== 'discBig' && p.shape !== 'disc'],
            ['a warning circle', item('warning', { look: 'circle', form: 'tell', t: 0.5, size: r }), (p) => p.sx === r && p.shape !== 'discBig' && p.shape !== 'disc'],
            ['a locked wall', item('arena', { flags: FLAG.set, form: 'fight', t: 1, size: r }), (p) => p.sx === r],
          ];
          for (const [what, it0, isLine] of marks) {
            const lines = partsOf(it0, point).filter(isLine);
            expect(lines.length, `${what} of ${r} L has a line (${n}, zoom ${zoom})`).toBeGreaterThan(0);
            for (const p of lines) expect(lineOf(p), `${what} of ${r} L in ${n} at zoom ${zoom}: its line`).toBeGreaterThanOrEqual(floor - 1e-9);
          }
          // A warning lane: its two edge lines are boxes as long as the lane.
          const lane = partsOf(item('warning', { look: 'capsule', form: 'tell', t: 0.5, x: 0, y: 0, x2: 0, y2: r * 8, size: r }), point).filter((p) => p.shape === 'box' && p.sx === r * 8 && p.alpha === ALPHA.warningEdge);
          expect(lane.length).toBe(2);
          for (const p of lane) expect(p.sy, `a warning lane of ${r} L in ${n} at zoom ${zoom}`).toBeGreaterThanOrEqual(floor - 1e-9);
        }
      }
    }
  });

  it('keeps the shape\'s own line where it is wide enough, and draws the same picture when no screen is told', () => {
    const big = item('warning', { look: 'circle', form: 'tell', t: 0.5, size: settingNumber('boss_arena_radius_L') });
    const w = WINDOWS[NAMES[0]!]!;
    expect(partsOf(big, pointL(w, largestZoom(w)))).toEqual(partsOf(big, 0));
    expect(partsOf(big, 0).map((p) => p.shape)).toContain('edge');
  });

  it('holds a damage number\'s digit at its floor, and its stroke at the least border', () => {
    for (const n of NAMES) {
      const w = WINDOWS[n]!;
      const point = pointL(w, largestZoom(w));
      for (const flags of [0, FLAG.big]) {
        const parts = partsOf(item('number', { value: 18, size: pickupSize(), flags }), point);
        expect(parts.length).toBeGreaterThan(0);
        for (const p of parts) {
          expect(p.sy, `a digit's height in ${n}`).toBeGreaterThanOrEqual(numberFloorPt() * point - 1e-9);
          expect(p.sy * RATIO.digitStroke, `a digit's stroke in ${n}`).toBeGreaterThanOrEqual(lineFloorPt() * point - 1e-9);
        }
      }
    }
  });

  it('draws a number in the field at the size the app hands for the window, in points of the screen, and at its own ratio where none is handed', () => {
    // Two sizes for the check, made of the plan's floors so that neither is typed: both stand over the floor,
    // and the big one over the plain one.
    const sizes = { plain: numberFloorPt() + lineFloorPt(), big: numberFloorPt() + numberFloorPt() };
    expect(sizes.big).toBeGreaterThan(sizes.plain);
    for (const n of NAMES) {
      const w = WINDOWS[n]!;
      for (const zoom of [1, largestZoom(w)]) {
        const point = pointL(w, zoom);
        for (const flags of [0, FLAG.big]) {
          const it = item('number', { value: 18, size: pickupSize(), flags });
          const rec = recorder();
          rowOf('number').parts(it, { add: rec.sink.add, pointL: point, numbersPt: sizes });
          expect(rec.parts.length).toBeGreaterThan(0);
          // The same height on the screen at every zoom of the camera: the size in points, times a point.
          for (const p of rec.parts) expect(p.sy, `a digit's height in ${n}`).toBeCloseTo((flags === FLAG.big ? sizes.big : sizes.plain) * point, 12);
          // None handed: the scene's own ratio of the pickup's reach, or the floor where that is less.
          const ratio = partsOf(it, 0)[0]!.sy;
          expect(ratio / pickupSize() / (flags === FLAG.big ? RATIO.digitBig : RATIO.digit)).toBeCloseTo(partsOf(item('number', { value: 18, size: pickupSize(), flags: FLAG.big - flags }), 0)[0]!.sy / pickupSize() / (flags === FLAG.big ? RATIO.digit : RATIO.digitBig), 12);
          for (const p of partsOf(it, point)) expect(p.sy).toBeCloseTo(Math.max(ratio, numberFloorPt() * point), 12);
          // A list drawn for no screen has no point to measure by: the ratio stands, whatever is handed.
          const none = recorder();
          rowOf('number').parts(it, { add: none.sink.add, numbersPt: sizes });
          for (const p of none.parts) expect(p.sy).toBeCloseTo(ratio, 12);
        }
      }
    }
    // A size under the floor is held at the floor.
    const w = WINDOWS[NAMES[0]!]!;
    const point = pointL(w, largestZoom(w));
    const small = recorder();
    rowOf('number').parts(item('number', { value: 18, size: pickupSize() }), { add: small.sink.add, pointL: point, numbersPt: { plain: lineFloorPt(), big: lineFloorPt() } });
    expect(lineFloorPt()).toBeLessThan(numberFloorPt());
    for (const p of small.parts) expect(p.sy).toBeCloseTo(numberFloorPt() * point, 12);
  });

  it('draws a boss\'s ring in its warning as the band alone at the plan\'s share of its strength, locked as the band whole with the wall rising, and dead as the band fading', () => {
    const r = settingNumber('boss_arena_radius_L');
    const band = proseNumber('boss_arena_band_L');
    const share = proseNumber('boss_arena_warning_band_strength_share');
    for (const n of NAMES) {
      const w = WINDOWS[n]!;
      const point = pointL(w, largestZoom(w));
      const warning = partsOf(item('arena', { size: r, form: 'warning' }), point);
      expect(warning.length, 'the warning draws the band and nothing else').toBe(1);
      const faint = warning[0]!;
      expect(faint.shape).toBe('annulus');
      expect(faint.sx).toBeCloseTo(r + band, 12);
      expect(faint.sx * faint.p0, 'the band lies outside the ring').toBeLessThanOrEqual(r);
      expect(faint.sx * faint.p0).toBeGreaterThan(r - lineFloorPt() * point);
      expect(faint.alpha).toBeCloseTo(ALPHA.arenaBand * share, 12);
      // Locked: the band whole; the wall's line from nothing to its whole strength as it rises.
      for (const t of [0, 0.5, 1]) {
        const locked = partsOf(item('arena', { size: r, form: 'fight', flags: FLAG.set, t }), point);
        expect(locked.find((p) => p.shape === 'annulus' && p.sx === faint.sx)!.alpha).toBe(ALPHA.arenaBand);
        const wall = locked.filter((p) => p.sx === r);
        expect(wall.length, 'the locked ring has its wall').toBe(1);
        expect(wall[0]!.alpha).toBeCloseTo(ALPHA.arena * t, 12);
      }
      // Dead: no wall, the band from whole to nothing.
      for (const t of [0, 0.5, 1]) {
        const dead = partsOf(item('arena', { size: r, form: 'dead', flags: FLAG.set, t }), point);
        expect(dead.length).toBe(1);
        expect(dead[0]!.sx).toBe(faint.sx);
        expect(dead[0]!.alpha).toBeCloseTo(ALPHA.arenaBand * (1 - t), 12);
      }
    }
  });

  it('the view hands the table a point of the screen from its canvas, its camera and the pixels of a point', () => {
    for (const n of NAMES) {
      const w = WINDOWS[n]!;
      const zoom = largestZoom(w);
      const dev = demoScene(w.widthPx / w.heightPx);
      dev.state.view.w = w.visibleWidthL * zoom;
      dev.state.view.h = w.visibleHeightL * zoom;
      const view = new viewModule.LevelView();
      view.resize(w.widthPx, w.heightPx, w.deviceScale);
      view.tick(dev.state, dev.events);
      view.draw(dev.state, 1);
      const k = Math.max(w.widthPx / dev.state.view.w, w.heightPx / dev.state.view.h);
      expect(view.pointL()).toBeCloseTo(w.deviceScale / k, 12);
      // A device pixel in L (kit/REQUESTS.md R11): the canvas's pixels over the view, whatever a point is.
      expect(view.pixelL()).toBeCloseTo(1 / k, 12);
      expect(view.pixelL() * w.deviceScale).toBeCloseTo(view.pointL(), 12);
      // The plan's own scale, to its printed figure.
      expect(Math.abs(k * zoom - w.pxPerL)).toBeLessThan(0.1);
      view.destroy();
    }
    // Absent, a point is one pixel (src/contracts/level-scene.ts, resize); a point of no pixels is refused.
    const w = WINDOWS[NAMES[0]!]!;
    const dev = demoScene(w.widthPx / w.heightPx);
    const view = new viewModule.LevelView();
    view.resize(w.widthPx, w.heightPx, w.deviceScale + 1);
    view.resize(w.widthPx, w.heightPx);
    view.tick(dev.state, dev.events);
    view.draw(dev.state, 1);
    expect(view.pointL() * Math.max(w.widthPx / dev.state.view.w, w.heightPx / dev.state.view.h)).toBeCloseTo(1, 12);
    expect(() => view.resize(w.widthPx, w.heightPx, 0)).toThrow(/point/);
    // The two sizes of a number in the field: kept as handed, dropped where a later call hands none, refused at 0.
    const sizes = { plain: numberFloorPt() + lineFloorPt(), big: numberFloorPt() + numberFloorPt() };
    expect(view.fieldNumbersPt()).toBeNull();
    view.resize(w.widthPx, w.heightPx, w.deviceScale, sizes);
    expect(view.fieldNumbersPt()).toEqual(sizes);
    view.resize(w.widthPx, w.heightPx, w.deviceScale);
    expect(view.fieldNumbersPt()).toBeNull();
    expect(() => view.resize(w.widthPx, w.heightPx, w.deviceScale, { plain: sizes.plain, big: 0 })).toThrow(/size above 0 points/);
    view.destroy();
  });
});
