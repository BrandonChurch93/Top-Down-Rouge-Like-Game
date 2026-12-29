import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { at, enter, hazards, lordFixture, rideTo, toPhase, until, untilStep, view } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

it('unthreads only the extended Terrace feathers while the dotted hem stays live under Hinge Line', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  const ring = f.state.boss!.ring!;
  const axis = view(f).gate + Math.PI / 2;
  rideTo(f, at(ring, axis, 4));
  toPhase(f, 3);
  untilStep(f, 'tell', 'R8');
  rideTo(f, at(ring, axis + Math.PI / 2, 5));
  untilStep(f, 'strike', 'R8');
  const kept = hazards(f).find(h => h.own['dotted'] === true)!;
  const model = new SceneModel();
  function read() {
    model.tick(f.state, []);
    const mark = model.list(f.state, 0).find(i => i.kind === 'hazard' && i.id === kept.id && !i.line && !i.edges);
    const { sink, parts } = recorder(1 / 96, f.state.clock.tick);
    if (mark) hazard(mark, sink);
    const dots = parts.filter(p => p.shape === 'disc' && p.colour === paintNumbers().palette.bright);
    const span = parts.reduce((sum, p) => sum + (p.shape === 'diamond' ? p.sx : 0), 0);
    return { dots, span };
  }
  const full = read();
  expect(full.dots.length).toBeGreaterThan(0);
  const initialEnd = kept.endAt;
  until(f, () => f.state.clock.tick === initialEnd - 2, 'paired wings');
  expect(read()).toEqual(full);
  untilStep(f, 'tell', 'R7');
  const end = kept.endAt;
  until(f, () => f.state.clock.tick === end - 6, 'unthreading');
  const late = read();
  expect(late.span).toBeLessThan(full.span);
  until(f, () => f.state.clock.tick === end - 1, 'last live tick');
  const last = read();
  expect(last.span).toBeGreaterThan(0);
  expect(last.span).toBeLessThan(late.span);
  expect(last.dots).toEqual(full.dots);
  until(f, () => f.state.clock.tick === end, 'cutoff');
  expect(read()).toEqual({ dots: [], span: 0 });
});
