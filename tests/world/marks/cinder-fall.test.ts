import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { CINDER_CARRIERS, cinderMeasures, PULSE } from '../../../src/sim/enemies/landrule';
import { cinderFall } from '../../../src/world/marks/cinder-fall';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from './raster';

it('gathers three embers over a real LA6 death and spends one pulse inside the landing rims', () => {
  const bed = makeBed(1, undefined, 'LA6.1');
  const { state, ctx } = bed;
  const { radius } = cinderMeasures();
  const feet = { x: state.rider.pos.x + 3 * radius, y: state.rider.pos.y };
  const body = bed.put(bodyId(bed.data, 'LA6', CINDER_CARRIERS[0]!), 'regular', feet);
  const model = new SceneModel();
  model.tick(state, []);
  ctx.modules.enemies.kill(state, ctx, body.id, null);
  const h = state.hazards.find(v => v.own.hand === PULSE)!;
  expect(h).toMatchObject({ shape: { kind: 'circle', ...feet, r: radius }, clip: 'walls', phase: 'tell' });
  const row = () => {
    model.tick(state, []);
    return model.list(state, 0).find(v => v.kind === 'hazard' && v.card === h.card && !v.line && !v.edges)!;
  };
  const n = paintNumbers(true);
  const w = widths(n, .026);
  function draw(item: WorldItem, now = state.clock.tick) {
    const { parts, sink } = recorder(.026, now);
    cinderFall(item, { ...sink, highlightAttacks: true });
    for (const p of parts) {
      const d = Math.hypot(p.x - feet.x, p.y - feet.y);
      const bound = p.shape === 'tri' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy);
      expect(d + bound).toBeLessThan(Math.min(radius, radius + n.outsetL - w.dark - w.pale));
    }
    return parts;
  }
  const tell = { ...row() };
  const coals = (t: number) => draw({ ...tell, t }).filter(p => p.shape === 'disc' && p.colour === n.palette.bright);
  const first = coals(0), last = coals(.99);
  expect(first).toHaveLength(3);
  expect(last).toHaveLength(3);
  expect(last[1]!.y).toBeGreaterThan(first[1]!.y);
  expect(last[2]!.x - last[0]!.x).toBeLessThan(first[2]!.x - first[0]!.x);
  const calm = { ...tell, flags: REDUCE_MOTION_BIT };
  expect(draw({ ...calm, t: .1 })).toEqual(draw({ ...calm, t: .4 }));
  expect(draw({ ...tell, card: 'A5' })).toEqual([]);
  expect(draw({ ...tell, line: true })).toEqual([]);
  bed.step(h.liveAt - state.clock.tick);
  const hit = { ...row() };
  expect(hit.form).toBe('live');
  const impact = draw(hit);
  expect(impact[0]).toMatchObject({ shape: 'disc', ...feet, alpha: 1 });
  expect(draw(hit, h.endAt - 1)[0]!.alpha).toBeLessThan(1);
  const quiet = { ...hit, flags: REDUCE_MOTION_BIT };
  expect(draw(quiet)).toEqual(draw(quiet, h.endAt - 1));
  expect(draw({ ...hit, seen: 'spent' })).toEqual([]);
  expect(draw(hit, h.endAt)).toEqual([]);
  expect(draw(tell)).toEqual([]);
});
