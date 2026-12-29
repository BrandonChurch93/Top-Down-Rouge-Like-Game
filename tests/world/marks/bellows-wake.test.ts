import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { installMarks, paintNumbers } from '../../../src/world/marks';
import { enter, hazards, lordFixture, own, rideTo, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it('releases the safe ground behind each Bellows Close front, not the waiting second band', () => {
  installMarks();
  const f = lordFixture({ land: 6, rider: false });
  enter(f);
  toPhase(f, 2);
  untilStep(f, 'tell', 'A3');
  const ring = f.state.boss!.ring!;
  const at = (radius: number) => ({ x: ring.x + radius, y: ring.y });
  rideTo(f, at(3.3));
  const scene = new SceneModel();
  const hurt = f.data.number('rider_hurt_radius_L');
  const { palette } = paintNumbers();
  const beats = new Set<string>();
  untilStep(f, 'strike', 'A3');
  while (own(f).step === 'strike') {
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'A3');
    const { sink, parts } = recorder(1 / 64, f.state.clock.tick);
    for (const row of rows) layItem(row, sink);
    const washed = (r: number) => parts.some(p => p.colour === palette.fill && inPart(p, ring.x + r, ring.y));
    const live = hazards(f).find(h => h.phase === 'live' && h.card === 'A3');
    expect(washed(3.3)).toBe(false);
    if (!live) {
      expect(washed(1.6)).toBe(true);
      expect(washed(5)).toBe(false);
      beats.add('gap');
    } else if (live.shape.kind === 'ring') {
      const { rOuter, rInner } = live.shape;
      const mid = (rOuter + rInner) / 2;
      expect(shapeTouchesRider(live.shape, at(mid), at(mid), hurt)).toBe(true);
      expect(washed(mid)).toBe(true);
      if (live.mark?.shape.kind === 'ring') {
        expect(washed((live.mark.shape.rInner + rInner) / 2)).toBe(true);
      }
      const wake = rOuter + hurt + .08;
      if (live.mark?.shape.kind === 'ring' && wake < live.mark.shape.rOuter) {
        expect(shapeTouchesRider(live.shape, at(wake), at(wake), hurt)).toBe(false);
        expect(washed(wake)).toBe(false);
        beats.add(String(live.own['part']));
      }
    }
    tick(f);
  }
  expect([...beats]).toEqual(['outer', 'gap', 'inner']);
});
