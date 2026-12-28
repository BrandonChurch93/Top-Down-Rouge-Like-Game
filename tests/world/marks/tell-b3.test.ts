import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { REDUCE_MOTION_BIT, paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { breathTell } from '../../../src/world/marks/tell-b3';
import { at, enter, lordFixture, rideTo, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

it('B3 singles lead pairs, which keep orbiting after the shared tell clock caps', () => {
  const f = lordFixture({ land: 3 });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, 0, 1));
  untilStep(f, 'tell', 'B3');
  const model = new SceneModel();
  model.tick(f.state, []);
  const rings = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'B3' && !i.edges && !i.line).map(i => {
    // Only at lock: the first geyser is exactly under the rider. Check the
    // scene's mapping when available; supply it locally on the isolated branch.
    const rider = f.state.rider.pos;
    const beat = Math.hypot(i.x - rider.x, i.y - rider.y) < 0.001 ? 1 : 2;
    if (i.strikeBeat !== undefined) expect(i.strikeBeat).toBe(beat);
    return { ...i, strikeBeat: beat };
  });
  expect(rings).toHaveLength(2);
  const n = paintNumbers(true, 'blue_yellow');
  const w = widths(n, 3 / 96.4, true, 1 / 96.4);
  function draw(beat: number, t: number, flags = 0, after = 0) {
    const ring = rings.find(i => i.strikeBeat === beat)!;
    const card = cardOf(ring);
    if (card.kind !== 'round') throw new Error('expected a landing disc');
    const { sink, parts } = recorder(0, ring.liveAt! + after);
    expect(breathTell({ ...ring, t, flags }, card, sink, n, w)).toBe(true);
    for (const p of parts) {
      expect(Math.hypot(p.x - card.x, p.y - card.y) + p.sx).toBeLessThan(card.r);
    }
    const bubbles = parts.filter(p => p.colour === n.palette.bright && p.sx >= 2 * w.pale);
    expect(bubbles).toHaveLength(3 * beat);
    return bubbles;
  }
  function speed(beat: number, t: number) {
    const a = draw(beat, t)[0]!, b = draw(beat, t + 0.01)[0]!;
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  expect(speed(1, 0.3)).toBeGreaterThan(speed(2, 0.3));
  expect(speed(2, 0.95)).toBeGreaterThan(speed(1, 0.95));
  expect(draw(2, 1, 0, 2)).not.toEqual(draw(2, 1));
  for (const beat of [1, 2]) {
    expect(draw(beat, 0, REDUCE_MOTION_BIT)).toEqual(draw(beat, 1, REDUCE_MOTION_BIT, 2));
  }
  const { sink, parts } = recorder();
  const ring = rings[0]!;
  expect(breathTell({ ...ring, strikeBeat: undefined }, cardOf(ring), sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});
