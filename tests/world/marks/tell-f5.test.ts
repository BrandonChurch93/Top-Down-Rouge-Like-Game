import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, lordFixture, rideTo, toPhase } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { laneOf } from '../../../src/scenes/level/footprint';
import { laneBox } from '../../../src/sim/boss/lords/geometry';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import { laneFrame } from '../../../src/world/marks/shapes';
import { faultsTell } from '../../../src/world/marks/tell-f5';
import { item, outline, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 24, true, 1 / 48);
const x = 2, y = -3, r = .45;

function arm(angle: number, t: number, faultSide?: 1 | -1, form = 'tell', flags = 0, reach = 4) {
  const from = { x: x - Math.cos(angle) * r, y: y - Math.sin(angle) * r };
  const lane = laneOf(laneBox(from, angle, reach + r, 2 * r))!;
  const mark = { ...item('hazard', { card: 'F5', mark: 'boltLine', look: 'capsule.Crushing', flags, t, form,
    x: lane.x0, y: lane.y0, x2: lane.x1, y2: lane.y1, size: r, size2: lane.half ?? 0, angle }), faultSide };
  const { sink, parts } = recorder();
  const claimed = faultsTell(mark, cardOf(mark), sink, n, w);
  return { claimed, parts };
}

it('joins the two F5 boxes at lock and assembles from each clipped tip toward that same elbow', () => {
  for (const angle of [.37, .37 + Math.PI / 2]) {
    const u = Math.cos(angle), v = Math.sin(angle);
    for (const t of [0, .25, .75, 1]) {
      const { claimed, parts } = arm(angle, t, 1, 'tell', 0, 2.8);
      expect(claimed).toBe(true);
      expect(parts.some(p => p.colour === n.palette.bright && Math.hypot(p.x - x, p.y - y) < 1e-6)).toBe(true);
      for (const point of parts.flatMap(p => outline(p))) {
        const a = (point.x - x) * u + (point.y - y) * v;
        const b = (point.y - y) * u - (point.x - x) * v;
        expect(a).toBeGreaterThanOrEqual(-r);
        expect(a).toBeLessThanOrEqual(2.8);
        expect(Math.abs(b)).toBeLessThanOrEqual(r + 1e-8);
      }
      if (t > 0) {
        const core = parts.find(p => p.colour === n.palette.core)!;
        const mid = (core.x - x) * u + (core.y - y) * v;
        expect(mid + core.sx / 2).toBeCloseTo(2.8 - r);
        expect(mid - core.sx / 2).toBeCloseTo((2.8 - r) * (1 - t));
      }
    }
  }
});

it('keeps only the inward dots over the ordinary live front through F2, on either turn', () => {
  for (const side of [1, -1] as const) {
    for (const [angle, sign] of [[0, side], [side * Math.PI / 2, -side]] as const) {
      const inward = sign > 0 ? 1 : -1;
      const dots = arm(angle, .3, inward).parts.filter(p => p.shape === 'disc');
      expect(dots.length).toBeGreaterThan(2);
      expect(dots.every(p => ((p.y - y) * Math.cos(angle) - (p.x - x) * Math.sin(angle)) * sign > 0)).toBe(true);
      expect(arm(angle, .9, inward, 'live').parts).toEqual(dots);
    }
  }
  expect(arm(0, .3).parts.some(p => p.shape === 'disc')).toBe(false);
  expect(arm(0, .3, undefined, 'live')).toEqual({ claimed: false, parts: [] });
});

it('steps instead of sliding in reduced motion and leaves collapsed lanes to the normal painter', () => {
  expect(arm(0, .05, 1, 'tell', REDUCE_MOTION_BIT)).toEqual(arm(0, .06, 1, 'tell', REDUCE_MOTION_BIT));
  expect(arm(0, .5, 1, 'tell', 0, .2)).toEqual({ claimed: false, parts: [] });
});

it('turns the packed ridge tips toward the F5 elbow without crossing the growing front or hold dots', () => {
  const f = lordFixture({ land: 5 }), scene = new SceneModel();
  enter(f);
  toPhase(f, 2);
  const ring = f.state.boss!.ring!;
  toTell(f, 'F4', () => rideTo(f, ring));
  toPhase(f, 3);
  toTell(f, 'F5', () => rideTo(f, ring));
  scene.tick(f.state, f.ctx.takeEvents());
  const rows = scene.list(f.state, 0).filter(row => row.kind === 'hazard' && row.card === 'F5' &&
    row.form === 'tell' && !row.line && !row.edges);
  expect(rows).toHaveLength(2);
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    for (const row of rows) {
      const card = cardOf(row);
      if (card.kind !== 'lane') throw Error('Expected an F5 ridge');
      const { len, turn } = laneFrame(card), u = Math.cos(turn), v = Math.sin(turn);
      const draw = (t: number, flags = 0) => {
        const part = vi.fn(), rec = recorder(1/24, f.state.clock.tick);
        const sink = { ...rec.sink, part };
        hazard({ ...row, t, flags }, sink);
        return part.mock.calls;
      };
      expect(draw(0)).toHaveLength(0);
      expect(draw(.05, REDUCE_MOTION_BIT)).toEqual(draw(.06, REDUCE_MOTION_BIT));
      for (const t of [.02, .5, 1]) {
        const calls = draw(t);
        expect(calls).toHaveLength(1);
        const [key, cx, cy, , , rot, , , , , , left, top, right, bottom] = calls[0]!;
        expect(key).toBe('field-la5/enemy_la5_the_winter_sovereign_phase2_strike');
        expect(Math.cos(rot-turn)).toBeCloseTo(-1);
        const along = (cx-card.x)*u + (cy-card.y)*v;
        const across = (cy-card.y)*u - (cx-card.x)*v;
        expect(along - (right-left)/2).toBeCloseTo(len*(1-t));
        expect(along + (right-left)/2).toBeLessThanOrEqual(len + 1e-8);
        const { sink, parts } = recorder();
        const part = vi.fn();
        faultsTell({ ...row, t }, card, { ...sink, part,
          riderBox: () => ({ x0: left, y0: top, x1: right, y1: bottom }) }, n, w);
        expect(part).not.toHaveBeenCalled();
        const dots = parts.filter(p => p.shape === 'disc');
        expect(dots.length).toBeGreaterThan(0);
        const clear = Math.min(...dots.map(d => Math.abs((d.y-card.y)*u - (d.x-card.x)*v) - d.sx));
        expect(Math.abs(across) + (bottom-top)/2).toBeLessThanOrEqual(clear + 1e-8);
      }
    }
  } finally { drop(pack); }
});
