import { expect, it } from 'vitest';
import type { LaidBox, WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, hazard, strikesNow, widths } from '../../../src/world/marks/paint';
import { SceneModel } from '../../../src/scenes/level/model';
import { enter, hazards, lordFixture, rideTo, tick, untilStep } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { shardsStrike } from '../../../src/world/marks/strike-shards';
import { faultsTell } from '../../../src/world/marks/tell-f5';
import { inPart, item, outline, recorder, sidesOf, type Part } from './raster';

it('arms the clipped F2 ring on impact, not when the ice starts falling, then hits a rider crossing back in', () => {
  const f = lordFixture({ land: 5, rider: true });
  enter(f);
  const { state, ctx } = f;
  const ring = state.boss!.ring!;
  const x = ring.x + ring.r - .5;
  state.rider.steer.y = 1;
  toTell(f, 'F2', () => rideTo(f, { x, y: ring.y }));
  const disks = hazards(f).filter(h => h.card === 'F2');
  expect(disks).toHaveLength(2);
  const target = disks.find(h => h.shape.kind === 'circle' && h.shape.x === x)!;
  rideTo(f, { x, y: ring.y - 1.4 });
  untilStep(f, 'strike', 'F2');
  const scene = new SceneModel();
  const draw = () => {
    scene.tick(state, ctx.takeEvents());
    const row = scene.list(state, .5).find(i => i.kind === 'hazard' && i.id === target.id && !i.line && !i.edges)!;
    const { sink, parts } = recorder(1 / 64, state.clock.tick + .5);
    hazard(row, sink);
    const points = recorder(1 / 64, sink.now);
    shardsStrike(row, cardOf(row), points.sink, n, w);
    const height = Math.max(0, ...points.parts.filter(p => p.shape === 'tri').map(p => p.sx));
    return { row, accent: strikesNow(row, sink), height, core: parts.filter(p => p.colour === n.palette.core) };
  };
  const falling = draw();
  expect(falling.row.form).toBe('tell');
  expect(falling.accent).toBe(false);
  expect(falling.core).toHaveLength(0);
  for (let i = 0; i < ctx.ticks(.22); i++) tick(f);
  const impact = draw();
  expect(impact.row.form).toBe('live');
  expect(impact.accent).toBe(true);
  expect(impact.row.endAt).toBe(target.liveAt + ctx.ticks(.76));
  expect(impact.core.some(p => inPart(p, x, ring.y))).toBe(true);
  expect(impact.core.some(p => inPart(p, ring.x + ring.r + .15, ring.y))).toBe(false);
  for (let i = 0; i < ctx.ticks(.32); i++) tick(f);
  const breaking = draw();
  expect(breaking.accent).toBe(false);
  expect(breaking.height).toBeLessThan(impact.height);
  expect(breaking.core.some(p => inPart(p, x, ring.y))).toBe(true);
  for (let i = 0; i < 10; i++) {
    state.rider.prev = { ...state.rider.pos };
    state.rider.pos.y += .05;
    tick(f);
  }
  expect(ctx.takeEvents().filter(e => e.type === 'riderHit' && e.attack === target.attack)).toHaveLength(1);
});

const n = paintNumbers(), w = widths(n, 1 / 24, true, 1 / 48);
const disk = item('hazard', { card: 'F2', lordMark: true, form: 'live', look: 'circle.Hit', size: .85, x: 2, y: -1 });
function strike(mark: WorldItem, box: LaidBox | null = null) {
  const { sink, parts } = recorder();
  shardsStrike(mark, cardOf(mark), { ...sink, riderBox: () => box }, n, w);
  return parts;
}
function vertices(p: Part) {
  return p.shape === 'disc' ? outline(p) : sidesOf(p).sides.map(s => ({ x: s.ax, y: s.ay }));
}

it('grounds the dark pointed shafts at the actual F2 impact, inside its rim', () => {
  const parts = strike(disk);
  const shadows = parts.filter(p => p.shape === 'disc' && p.sx > p.sy && p.alpha < 1);
  const shafts = parts.filter(p => p.shape === 'tri' && p.colour === n.edge && p.rot === Math.PI / 2);
  expect(shafts.length).toBeGreaterThan(1);
  for (const shaft of shafts) {
    const tip = vertices(shaft)[0]!;
    expect(shadows.some(p => p.x === shaft.x && Math.abs(p.y - tip.y) < p.sy)).toBe(true);
  }
  const limit = Math.min(disk.size, disk.size + n.outsetL - w.dark - w.pale);
  for (const p of parts.flatMap(vertices)) expect(Math.hypot(p.x - disk.x, p.y - disk.y)).toBeLessThan(limit);
  expect(strike(disk, { x0: 1, x1: 3, y0: -2, y1: 0 })).toEqual([]);
});

it('keeps the broken F5 skyline inside both rotated arms and short of the live dot surrounds', () => {
  for (const sign of [1, -1] as const) {
    const angle = .41 + sign * Math.PI / 2, u = Math.cos(angle), v = Math.sin(angle);
    const arm = item('hazard', { card: 'F5', mark: 'boltLine', lordMark: true, form: 'live',
      look: 'capsule.Crushing', x2: 2 * u, y2: 2 * v, angle, size: .45, size2: 1.45, faultSide: sign });
    const dots = recorder();
    faultsTell(arm, cardOf(arm), dots.sink, n, w);
    const edge = Math.min(...dots.parts.map(p => sign * (p.y * u - p.x * v) - p.sx));
    expect(edge).toBeLessThan(arm.size);
    const parts = strike(arm);
    expect(new Set(parts.filter(p => p.colour === n.edge).map(p => p.sx)).size).toBeGreaterThan(1);
    for (const p of parts.flatMap(vertices)) {
      expect(Math.abs(p.y * u - p.x * v)).toBeLessThan(edge);
      expect(p.x * u + p.y * v).toBeGreaterThanOrEqual(-1e-8);
      expect(p.x * u + p.y * v).toBeLessThanOrEqual(2 + 1e-8);
    }
  }
});

it('does not add ice to tells, spent strikes, unrelated cards or non-lord marks', () => {
  expect(strike({ ...disk, form: 'tell' })).toEqual([]);
  expect(strike({ ...disk, seen: 'spent' })).toEqual([]);
  expect(strike({ ...disk, card: 'F3' })).toEqual([]);
  expect(strike({ ...disk, lordMark: undefined })).toEqual([]);
});
