import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { firstLightTicks } from '../../../src/world/marks/first-light-ticks';
import { widths } from '../../../src/world/marks/paint';
import { at, enter, hazards, lordFixture, rideTo, tick, toPhase, untilStep, view } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

it('points from the refuge along each locked First Light axis and clears both pairs on a boundary resume', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  const ring = f.state.boss!.ring!;
  rideTo(f, at(ring, view(f).gate+Math.PI/4, 4));
  toPhase(f, 3);
  untilStep(f, 'tell', 'R6');
  const scene = new SceneModel(), n = paintNumbers();
  function ground() {
    scene.tick(f.state, []);
    return scene.list(f.state, 0).filter(o => o.kind === 'hazard' && o.card === 'R6' && !o.line && !o.edges);
  }
  const marks = hazards(f).filter(h => h.card === 'R6');
  const axes = new Map<number, number>();
  for (const row of ground()) {
    const shape = marks.find(h => h.id === row.id)!.shape;
    if (shape.kind !== 'sector') throw new Error('Expected a First Light sector');
    axes.set(row.id, shape.dir);
    const { sink, parts } = recorder(.015, f.state.clock.tick);
    firstLightTicks(row, { kind: 'wedge', x: row.x, y: row.y, dir: row.angle,
      half: row.arc, hole: row.size2, r: row.size }, sink, n, widths(n, sink.pointL));
    const first = row.strikeBeat === 1;
    const ticks = parts.filter(p => p.colour === n.palette.bright && p.shape === (first ? 'tri' : 'annulus'));
    expect(ticks.length).toBeGreaterThan(0);
    const radius = (p: typeof ticks[number]) => Math.hypot(p.x-ring.x, p.y-ring.y);
    for (const p of ticks) {
      const angle = Math.atan2(p.y-ring.y, p.x-ring.x);
      expect(Math.cos(angle-p.rot)).toBeCloseTo(1);
      expect(Math.cos(angle-shape.dir)).toBeGreaterThan(Math.cos(shape.halfAngle));
      expect(radius(p)-p.sx).toBeGreaterThan(shape.rInner);
    }
    if (!first) {
      ticks.sort((a,b) => radius(a)-radius(b));
      expect(ticks[0]!.sx).toBeLessThan(ticks[ticks.length-1]!.sx);
      expect(ticks.every(p => p.p0 > 0)).toBe(true);
    }
  }
  expect(axes.size).toBe(4);
  rideTo(f, { x: ring.x, y: ring.y });
  const first = marks.find(h => h.strikeBeat === 1)!;
  const second = marks.find(h => h.strikeBeat === 2)!;
  while (f.state.clock.tick < second.liveAt) {
    tick(f);
    if (f.state.clock.tick !== second.liveAt && f.state.clock.tick !== first.liveAt) continue;
    const landed = ground().filter(o => o.form === 'live');
    expect(landed).toHaveLength(2);
    for (const row of landed) {
      expect(Math.cos(row.angle-axes.get(row.id)!)).toBeCloseTo(1);
      expect(row.size2).toBeCloseTo(1.5);
    }
  }
  const saved = structuredClone(f.state);
  f.modules.boss.resumed!(saved, f.ctx);
  expect(saved.clock.held).toBe('warning');
  expect(saved.hazards.some(h => h.card === 'R6' && h.phase !== 'spent')).toBe(false);
});
