import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { installMarks, paintNumbers } from '../../../src/world/marks';
import { enter, hazards, lordFixture, own, rideTo, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it('clears each Last Draught funnel behind its own front without losing the second warning', () => {
  installMarks();
  const f = lordFixture({ land: 6, rider: false });
  enter(f);
  toPhase(f, 3);
  const hub = f.state.boss!.ring!;
  rideTo(f, { x: hub.x + 5, y: hub.y });
  untilStep(f, 'tell', 'A7');
  const scene = new SceneModel();
  const hurt = f.data.number('rider_hurt_radius_L');
  const { palette } = paintNumbers();
  const cleared = new Set<number>();
  const notches = new Set<number>();
  let gap = false;
  while (own(f).step === 'tell' || own(f).step === 'strike') {
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'A7' && !i.edges && !i.line);
    for (const row of rows) {
      const h = hazards(f).find(h => h.id === row.id)!;
      const print = h.mark!.shape;
      if (print.kind !== 'sector' || h.shape.kind !== 'sector') throw new Error('Missing tapered funnel');
      const at = (r: number, side = 0) => {
        const angle = print.dir + side * print.halfAngle / 4;
        return { x: print.x + r * Math.cos(angle), y: print.y + r * Math.sin(angle) };
      };
      const { sink, parts } = recorder(1 / 64, f.state.clock.tick);
      layItem(row, sink);
      const tint = parts.filter(p => p.colour === palette.fill);
      const washed = (r: number) => tint.some(p => inPart(p, at(r).x, at(r).y));
      expect(tint.some(p => inPart(p, hub.x, hub.y))).toBe(false);
      if (h.phase === 'tell') {
        expect(washed((print.rInner + print.rOuter) / 2)).toBe(true);
        const arcs = parts.filter(p => p.shape === 'sector' && p.colour === palette.bright && p.p0 < print.halfAngle / 2);
        expect(arcs).toHaveLength(h.strikeBeat!);
        notches.add(arcs.length);
        if (own(f).step === 'strike' && rows.length === 1 && h.strikeBeat === 2) {
          expect(hazards(f).some(mark => mark.card === 'A7' && mark.phase === 'live')).toBe(false);
          gap = true;
        }
        continue;
      }
      const { rInner, rOuter } = h.shape;
      const mid = (rInner + rOuter) / 2;
      expect(shapeTouchesRider(h.shape, at(mid), at(mid), hurt)).toBe(true);
      // The tapered wash is triangulated along its axis. Sample inside
      // each half rather than on a shared triangle edge.
      for (const side of [-1, 1]) {
        const point = at(mid, side);
        expect(shapeTouchesRider(h.shape, point, point, hurt)).toBe(true);
        expect(tint.some(p => inPart(p, point.x, point.y))).toBe(true);
      }
      const wake = rOuter + hurt + .08;
      if (wake < print.rOuter) {
        expect(shapeTouchesRider(h.shape, at(wake), at(wake), hurt)).toBe(false);
        expect(washed(wake)).toBe(false);
        cleared.add(h.strikeBeat!);
      }
    }
    tick(f);
  }
  scene.tick(f.state, []);
  expect(scene.list(f.state, 0).some(i => i.kind === 'hazard' && i.card === 'A7')).toBe(false);
  expect([...notches]).toEqual([1, 2]);
  expect(gap).toBe(true);
  expect([...cleared]).toEqual([1, 2]);
});
