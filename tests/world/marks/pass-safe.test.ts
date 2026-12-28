import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { at, enter, hazards, lordFixture, own, rideTo, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder, sidesOf } from './raster';

it('marks both lips of the locked Crown of Rime exit and leaves a ride through both strikes', () => {
  const f = lordFixture({ land: 5, rider: true });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, 0, 3.3));
  toPhase(f, 3);
  untilStep(f, 'tell', 'F7');
  const model = new SceneModel();
  model.tick(f.state, []);
  const bands = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'F7' && !i.line && !i.edges);
  expect(bands).toHaveLength(2);
  for (const band of bands) {
    const s = hazards(f).find(h => h.id === band.id)!.shape;
    if (s.kind !== 'sector') throw new Error('Expected a locked Crown band');
    const { sink, parts } = recorder(.02, f.state.clock.tick);
    hazard(band, sink);
    const lips = new Set<number>();
    for (const p of parts.filter(p => p.shape === 'tri' && p.colour === 0x74b3da)) {
      for (const { ax, ay } of sidesOf(p).sides) {
        const r = Math.hypot(ax - s.x, ay - s.y);
        const angle = Math.atan2(ay - s.y, ax - s.x) - s.dir;
        const delta = Math.atan2(Math.sin(angle), Math.cos(angle));
        expect(r).toBeGreaterThan(s.rInner);
        expect(r).toBeLessThan(s.rOuter);
        expect(Math.abs(delta)).toBeLessThan(s.halfAngle);
        expect(r * Math.sin(s.halfAngle - Math.abs(delta))).toBeLessThan(.6);
        lips.add(Math.sign(delta));
      }
    }
    expect(lips).toEqual(new Set([-1, 1]));
    const path = at(s, s.dir + Math.PI, (s.rInner + s.rOuter) / 2);
    expect(parts.some(p => inPart(p, path.x, path.y) || inPart(p, s.x, s.y))).toBe(false);
  }
  const shape = hazards(f)[0]!.shape;
  if (shape.kind !== 'sector') throw new Error('Expected a Crown sector');
  const exit = shape.dir + Math.PI;
  rideTo(f, at(shape, exit, 5));
  const before = f.state.stats.hitsTaken;
  untilStep(f, 'strike', 'F7');
  const seen = new Set();
  for (let i = 0; i < f.ctx.ticks(2) && own(f).step === 'strike'; i++) {
    for (const h of hazards(f)) if (h.phase === 'live') seen.add(h.own['part']);
    rideTo(f, at(shape, exit, Math.max(1, 5 - 3 * i / f.ctx.ticks(1))));
    tick(f);
  }
  expect(seen).toEqual(new Set(['outer', 'inner']));
  expect(own(f).step).toBe('recovery');
  expect(f.state.stats.hitsTaken).toBe(before);
});
