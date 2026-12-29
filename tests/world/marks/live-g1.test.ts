import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { enter, hazards, lordFixture, tick, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it('Thorn Courtesy paints the moving live thorns, not the ground left behind', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  untilStep(f, 'tell', 'G1');
  const model = new SceneModel();
  model.tick(f.state, []);
  untilStep(f, 'strike', 'G1');
  const n = paintNumbers();
  let cleared = false;
  let hooked = false;
  for (let i = 0; i < f.ctx.ticks(.85); i++) {
    const h = hazards(f)[0]!;
    model.tick(f.state, []);
    const row = model.list(f.state, 0).find(r => r.kind === 'hazard' && r.id === h.id && !r.line && !r.edges);
    const live = h.shape;
    if (!row || row.card !== 'G1' || live.kind !== 'sector') throw new Error('missing G1 front');
    const { sink, parts } = recorder(1 / 48, f.state.clock.tick);
    hazard(row, sink);
    if (parts.some(p => p.shape === 'tri' && p.colour === 0xc8ac79)) hooked = true;
    const at = (r: number, angle = live.dir) => parts.some(p => p.colour === n.palette.core &&
      inPart(p, live.x + Math.cos(angle) * r, live.y + Math.sin(angle) * r));
    const mid = (live.rInner + live.rOuter) / 2;
    // The locked fan rim is not the moving contact line. Read both
    // edges away from the central wand bud, across the open flank.
    const edgeAt = (r: number, colour: number) => parts.some(p =>
      p.shape === 'sector' && p.colour === colour && p.alpha === 1 &&
      inPart(p, live.x + Math.cos(live.dir + .6) * r, live.y + Math.sin(live.dir + .6) * r));
    expect(edgeAt(live.rOuter - .005, n.palette.bright)).toBe(true);
    if (live.rInner > .01) {
      expect(edgeAt(live.rInner + .005, n.edge)).toBe(true);
      expect(edgeAt(live.rInner - .005, n.edge)).toBe(false);
    }
    expect(at(mid)).toBe(true);
    expect(at(mid, live.dir + live.halfAngle + .01)).toBe(false);
    expect(at(live.rOuter + .01)).toBe(false);
    if (live.rInner > .01) {
      expect(at(live.rInner - .01)).toBe(false);
      const behind = live.rInner * .5;
      expect(parts.some(p => p.colour === n.palette.fill && inPart(p,
        live.x + Math.cos(live.dir) * behind, live.y + Math.sin(live.dir) * behind))).toBe(false);
      cleared = true;
    }
    tick(f);
  }
  expect(cleared).toBe(true);
  expect(hooked).toBe(true);
});
