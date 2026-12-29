import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { at, enter, lordFixture, rideTo, toPhase } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { avalancheTell } from '../../../src/world/marks/tell-f6';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48);
const deg = Math.PI / 180;
const mid = 172 * deg; // One bank wraps across the angle seam.
const bank = (lo: number, hi: number) => ({
  kind: 'wedge' as const, x: 11, y: -3, r: 6, hole: 3.2,
  dir: mid + (lo + hi) * deg / 2, half: (hi - lo) * deg / 2,
});

function draw(card: Card, t: number, flags = 0) {
  const { sink, parts } = recorder();
  const replaced = avalancheTell(item('hazard', { form: 'tell', t, flags }), card, sink, n, w);
  return { replaced, parts, heads: parts.filter(part => part.shape === 'tri') };
}

describe('F6 Avalanche Gate', () => {
  it('rolls the packed snow with both sets of warning teeth without covering the gate or rider', () => {
    const f = lordFixture({ land: 5 }), scene = new SceneModel();
    enter(f);
    toPhase(f, 2);
    const ring = f.state.boss!.ring!;
    toTell(f, 'F4', () => rideTo(f, ring));
    toTell(f, 'F6', () => rideTo(f, at(ring, 0, 4.6)));
    scene.tick(f.state, f.ctx.takeEvents());
    const rows = scene.list(f.state, 0).filter(row => row.kind === 'hazard' && row.card === 'F6' &&
      row.form === 'tell' && !row.line && !row.edges);
    expect(rows).toHaveLength(2);
    const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
    hold(pack);
    try {
      for (const row of rows) {
        const card = cardOf(row);
        if (card.kind !== 'wedge') throw Error('Expected an F6 bank');
        const paint = (t: number, flags = 0, covered = false) => {
          const { sink } = recorder(1/48, f.state.clock.tick);
          const picture = vi.fn();
          if (covered) sink.riderBox = () => ({ x0: card.x-7, y0: card.y-7, x1: card.x+7, y1: card.y+7 });
          hazard({ ...row, flags, t }, { ...sink, picture });
          return picture.mock.calls;
        };
        expect(paint(.5, 0, true)).toHaveLength(0);
        expect(paint(.01, REDUCE_MOTION_BIT)).toEqual(paint(.02, REDUCE_MOTION_BIT));
        for (const t of [0, .5, 1]) {
          const snow = paint(t);
          expect(snow.length).toBeGreaterThan(0);
          const teeth = draw(card, t).heads.map(p => Math.hypot(p.x-card.x, p.y-card.y));
          const middle = (Math.min(...teeth) + Math.max(...teeth)) / 2;
          for (const [key, cx, cy, sx, sy, rot] of snow) {
            expect(key).toBe('floor-la5/drift');
            expect(Math.hypot(cx-card.x, cy-card.y)).toBeCloseTo(middle);
            for (const u of [-sx/2, sx/2]) for (const v of [-sy/2, sy/2]) {
              const dx = cx-card.x + u*Math.cos(rot) - v*Math.sin(rot);
              const dy = cy-card.y + u*Math.sin(rot) + v*Math.cos(rot);
              expect(Math.hypot(dx, dy)).toBeGreaterThan(card.hole);
              expect(Math.hypot(dx, dy)).toBeLessThan(card.r);
              expect(Math.acos(Math.cos(Math.atan2(dy, dx)-card.dir))).toBeLessThan(card.half);
            }
          }
        }
      }
    } finally { drop(pack); }
  });

  it.each([-18, 0, 18])('keeps both banks and their ink clear of the gate offset by %i degrees', offset => {
    for (const card of [bank(-60, offset - 18), bank(offset + 18, 60)]) {
      for (const t of [0, .5, 1]) {
        const { replaced, parts, heads } = draw(card, t);
        expect(replaced).toBe(true);
        expect(heads.length).toBeGreaterThan(0);
        // Each rounded corner bounds the adjoining straight edges too.
        const corners = parts.filter(p => p.shape === 'disc');
        expect(corners.length).toBe(3 * heads.length);
        for (const p of corners) {
          const x = p.x - card.x;
          const y = p.y - card.y;
          const d = Math.hypot(x, y);
          const angle = Math.atan2(y, x) - card.dir;
          expect(p.colour).toBe(n.edge);
          expect(d - p.sx).toBeGreaterThanOrEqual(card.hole);
          expect(d + p.sx).toBeLessThanOrEqual(card.r + 1e-10);
          expect(Math.acos(Math.cos(angle)) + Math.asin(p.sx / d)).toBeLessThan(card.half);
        }
      }
    }
  });

  it('points and runs every tooth inward together for the entire tell', () => {
    for (const card of [bank(-60, 0), bank(36, 60)]) {
      const distances = (t: number) => draw(card, t).heads.map(p => {
        const x = p.x - card.x;
        const y = p.y - card.y;
        expect(p.colour).toBe(n.palette.bright);
        expect(Math.cos(p.rot - Math.atan2(y, x))).toBeCloseTo(-1);
        return Math.hypot(x, y);
      });
      const start = distances(0);
      const middle = distances(.5);
      const end = distances(1);
      expect(start.length).toBeGreaterThan(0);
      expect(end.length).toBe(start.length);
      start.forEach((r, i) => {
        expect(r).toBeGreaterThan(middle[i]!);
        expect(middle[i]!).toBeGreaterThan(end[i]!);
      });
    }
  });

  it('steps instead of sliding under reduced motion, reaching the same stop', () => {
    const card = bank(18, 60);
    const reduced = (t: number) => draw(card, t, REDUCE_MOTION_BIT).heads;
    expect(reduced(.01)).toEqual(reduced(.02));
    expect(reduced(.01)).not.toEqual(reduced(1));
    expect(reduced(1)).toEqual(draw(card, 1).heads);
  });

  it('falls back without partial paint on an unsuitable or too narrow footprint', () => {
    const card = bank(-60, -18);
    const bad: Card[] = [{ ...card, kind: 'round' }, { ...card, hole: 0 },
      { ...card, half: .001 }, { ...card, r: 3.21 }, { ...card, dir: NaN }];
    for (const shape of bad) {
      expect(draw(shape, .5)).toEqual({ replaced: false, parts: [], heads: [] });
    }
  });
});
