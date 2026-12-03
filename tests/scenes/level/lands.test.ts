// The floors of the lands as stand-ins by code (src/scenes/level/lands.ts): every land of the data after the
// first has one; its ground is the plan's median ground of the land (game-plan/GAME-PLAN-settings.md l.212 to
// l.221), read here from the plan's table a second time and held against the plan's own luminance; the field
// covers the view in the four windows at the widest the camera opens; the pattern is fixed to the world, drawn
// with no random draw, and every mark of it lies whole inside its cell. Every expected number is read from the
// data or from the plan's own cells.
import { describe, expect, it } from 'vitest';
import config from 'virtual:showcase-config';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { viewOf } from '../../../src/sim/contract/index';
import { blankItem } from '../../../src/scenes/level/kinds';
import { FIRST_LAND, LAND_FLOORS, LAND_STAND_INS, hasLandFloor, landCodeOf, landFloor, landFloorParts, mostPartsACell, planGround, toward } from '../../../src/scenes/level/lands';
import { GROUND_TILE_L } from '../../../src/scenes/level/standin-style';
import { STATIC_SHAPES } from '../../../src/scenes/level/table';
import { recorder } from './run';
import type { Part } from './run';

/** The four windows: every window of config/showcase.json. */
const WINDOWS = Object.keys(config.windows).filter((n) => typeof config.windows[n] === 'object' && config.windows[n] !== null);
const P = GROUND_TILE_L;

/** The view of a window in L at the widest the camera opens there (work/CAMERA.md rule 2). */
function widestView(name: string): { w: number; h: number } {
  const px = config.windows[name]!;
  const view = viewOf(px.width / px.height);
  const zoom = px.height > px.width ? settingNumber('boss_camera_phone_portrait_max_zoom_out') : settingNumber('boss_camera_max_zoom_out');
  return { w: view.w * zoom, h: view.h * zoom };
}

function partsAt(code: string, x: number, y: number, w: number, h: number): Part[] {
  const rec = recorder();
  landFloorParts({ ...blankItem(), kind: 'ground', look: code, x, y, x2: w, y2: h }, rec.sink);
  return rec.parts;
}

/** The plan's cell of a land's median ground, found here by the land's code and not through lands.ts. */
function planCell(code: string): string {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.some((h) => h.startsWith('Median ground hex')))!;
  const column = table.header.findIndex((h) => h.startsWith('Median ground hex'));
  return table.rows.find((r) => r[0]!.split(' ')[0] === code)![column]!;
}

/** WCAG 2.1's relative luminance of a colour (the standard's own figures, as the plan's check uses them: GAME-PLAN-settings.md l.205). */
function luminance(colour: number): number {
  const linear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const r = linear(((colour >> 16) & 0xff) / 0xff);
  const g = linear(((colour >> 8) & 0xff) / 0xff);
  const b = linear((colour & 0xff) / 0xff);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Half the width and half the height a part takes up, whichever way it is turned. */
function halfExtent(p: Part): { hx: number; hy: number } {
  const unit: Record<string, [number, number]> = { box: [0.5, 0.5], disc: [1, 1], edgeThin: [1, 1], diamond: [0.36, 0.5], tile0: [0.5, 0.5], tile1: [0.5, 0.5], tile2: [0.5, 0.5] };
  const u = unit[p.shape];
  if (!u) throw new Error(`The test knows no extent for the shape "${p.shape}"`);
  const hx = Math.abs(p.sx) * u[0];
  const hy = Math.abs(p.sy) * u[1];
  if (p.rot === 0) return { hx, hy };
  const r = Math.hypot(hx, hy);
  return { hx: r, hy: r };
}

const cellOf = (p: Part): string => `${Math.floor(p.x / P)},${Math.floor(p.y / P)}`;

describe('the floors of the lands', () => {
  it('give every land of the data after the first a floor, and the first none', () => {
    expect(levels.length).toBeGreaterThan(1);
    expect(LAND_FLOORS.map((f) => f.land)).toEqual(levels.slice(1).map((l) => l.code));
    expect(FIRST_LAND).toBe(levels[0]!.code);
    expect(hasLandFloor(FIRST_LAND)).toBe(false);
    expect(() => landFloor(FIRST_LAND)).toThrow(FIRST_LAND);
    for (const land of levels) expect(landCodeOf(land.number)).toBe(land.code);
    expect(() => landCodeOf(levels.length + 1)).toThrow(String(levels.length + 1));
  });

  it('take the ground of each land from the plan: its median ground, at the plan\'s own luminance', () => {
    for (const land of levels) {
      const code = land.code!;
      const cell = planCell(code);
      const hex = /#([0-9a-fA-F]{6})/.exec(cell)![1]!;
      const lum = /\(([0-9.]+)\)/.exec(cell)![1]!;
      const ground = planGround(code);
      expect(ground.colour, code).toBe(parseInt(hex, 16));
      // The plan writes the luminance to so many places: the colour read gives the same figure at those places.
      const places = lum.split('.')[1]!.length;
      expect(luminance(ground.colour).toFixed(places), code).toBe(lum);
      expect(ground.luminance, code).toBe(Number(lum));
      if (hasLandFloor(code)) {
        expect(landFloor(code).base, code).toBe(ground.colour);
        expect(landFloor(code).planLuminance, code).toBe(Number(lum));
      }
    }
    expect(() => planGround('no land')).toThrow('no land');
  });

  it('give no two lands the same ground or the same pattern', () => {
    expect(new Set(LAND_FLOORS.map((f) => f.base)).size).toBe(LAND_FLOORS.length);
    const sign = (code: string): string => partsAt(code, 0, 0, P * 3, P * 3).slice(1).map((p) => `${p.shape} ${p.colour.toString(16)}`).sort().join('|');
    expect(new Set(LAND_FLOORS.map((f) => sign(f.land))).size).toBe(LAND_FLOORS.length);
    for (const f of LAND_FLOORS) expect(f.marks.length, f.land).toBeGreaterThan(0);
  });

  it('cover the view in the four windows at the widest zoom, with the ground first and whole', () => {
    expect(WINDOWS.length).toBeGreaterThan(0);
    for (const name of WINDOWS) {
      const { w, h } = widestView(name);
      for (const f of LAND_FLOORS) {
        const parts = partsAt(f.land, P / 3, -P / 5, w, h);
        const first = parts[0]!;
        expect(first.shape).toBe('box');
        expect(first.colour).toBe(f.base);
        expect(first.alpha).toBe(1);
        expect(first.rot).toBe(0);
        expect([first.x, first.y]).toEqual([P / 3, -P / 5]);
        expect(first.sx).toBeGreaterThanOrEqual(w);
        expect(first.sy).toBeGreaterThanOrEqual(h);
        // Every cell the view touches wears the pattern: the cells that hold a part reach each edge of the view.
        const xs = parts.slice(1).map((p) => Math.floor(p.x / P));
        const ys = parts.slice(1).map((p) => Math.floor(p.y / P));
        expect(Math.min(...xs)).toBe(Math.floor((P / 3 - w / 2) / P));
        expect(Math.max(...xs)).toBe(Math.floor((P / 3 + w / 2) / P));
        expect(Math.min(...ys)).toBe(Math.floor((-P / 5 - h / 2) / P));
        expect(Math.max(...ys)).toBe(Math.floor((-P / 5 + h / 2) / P));
        // No more parts than the cells in view can hold: the picture's count has a bound.
        const cells = (Math.max(...xs) - Math.min(...xs) + 1) * (Math.max(...ys) - Math.min(...ys) + 1);
        expect(parts.length, `${f.land} ${name}`).toBeLessThanOrEqual(1 + cells * mostPartsACell(f));
      }
    }
  });

  it('lay every mark from a shape the view has, whole inside its own cell, faint or opaque and never clear', () => {
    for (const f of LAND_FLOORS) {
      const parts = partsAt(f.land, 0, 0, P * 9, P * 7).slice(1);
      expect(parts.length, f.land).toBeGreaterThan(0);
      for (const p of parts) {
        expect(STATIC_SHAPES as readonly string[], `${f.land} ${p.shape}`).toContain(p.shape);
        expect(p.alpha).toBeGreaterThan(0);
        expect(p.alpha).toBeLessThanOrEqual(1);
        const { hx, hy } = halfExtent(p);
        const ix = Math.floor(p.x / P);
        const iy = Math.floor(p.y / P);
        const slack = P * Number.EPSILON * 64;
        expect(p.x - hx, `${f.land} ${p.shape} left`).toBeGreaterThanOrEqual(ix * P - slack);
        expect(p.x + hx, `${f.land} ${p.shape} right`).toBeLessThanOrEqual((ix + 1) * P + slack);
        expect(p.y - hy, `${f.land} ${p.shape} top`).toBeGreaterThanOrEqual(iy * P - slack);
        expect(p.y + hy, `${f.land} ${p.shape} bottom`).toBeLessThanOrEqual((iy + 1) * P + slack);
      }
    }
  });

  it('fix the pattern to the world: the same cell wears the same marks wherever the view stands, and twice the same', () => {
    for (const f of LAND_FLOORS) {
      const w = P * 6;
      const h = P * 4;
      const a = partsAt(f.land, 0, 0, w, h);
      expect(partsAt(f.land, 0, 0, w, h)).toEqual(a);
      const b = partsAt(f.land, P * 1.5, -P * 2.25, w, h);
      const byCell = (parts: Part[]): Map<string, Part[]> => {
        const out = new Map<string, Part[]>();
        for (const p of parts.slice(1)) out.set(cellOf(p), [...(out.get(cellOf(p)) ?? []), p]);
        return out;
      };
      const ca = byCell(a);
      const cb = byCell(b);
      let shared = 0;
      for (const [key, parts] of ca) {
        const other = cb.get(key);
        if (!other) continue;
        shared++;
        expect(other, `${f.land} cell ${key}`).toEqual(parts);
      }
      expect(shared, f.land).toBeGreaterThan(0);
      // And the cells differ among themselves: the pattern is no one tile laid over and over.
      const signs = new Set([...ca.values()].map((parts) => parts.map((p) => `${p.shape} ${(p.x % P).toFixed(3)} ${(p.y % P).toFixed(3)} ${p.rot.toFixed(3)}`).join('|')));
      expect(signs.size, f.land).toBeGreaterThan(1);
    }
  });

  it('name one stand-in a land, with what it stands for and what ends it', () => {
    expect(LAND_STAND_INS.map((s) => s.id)).toEqual(LAND_FLOORS.map((f) => f.standIn));
    expect(new Set(LAND_STAND_INS.map((s) => s.id)).size).toBe(LAND_STAND_INS.length);
    LAND_STAND_INS.forEach((s, i) => {
      const land = levels[i + 1]!;
      expect(s.id).toBe(`level.ground.${land.code}`);
      expect(s.what).toContain(land.name);
      expect(s.what).toContain(land.code!);
      expect(s.endsWhen).toContain(land.code!);
      expect(s.what).not.toContain('|');
      expect(s.endsWhen).not.toContain('|');
    });
  });

  it('mix a colour toward another by a share', () => {
    const [a, b] = [LAND_FLOORS[0]!.base, LAND_FLOORS[1]!.base];
    expect(toward(a, b, 0)).toBe(a);
    expect(toward(a, b, 1)).toBe(b);
  });
});
