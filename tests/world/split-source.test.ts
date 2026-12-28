import { expect, it } from 'vitest';
import { behaviourAttackNumber } from '../../src/data/index';
import { enemies } from '../../src/sim/enemies/index';
import { bodyId } from '../../src/sim/enemies/bodies';
import { markTougher } from '../../src/sim/enemies/reads';
import { splitSource } from '../../src/world/split-source';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';

it('keeps one source per Bramble Pod with real birth circles and none for a capped pod', () => {
  const bed = makeBed(1, VIEW_OF_ONE, 'LA2.3');
  const { state, ctx } = bed;
  const body = bodyId(ctx.data, 'LA2', 'Bramble Pod');
  const pods = [3, -3, 6].map(x => bed.put(body, 'regular', { x, y: 0 }));
  markTougher(pods[1]!);
  bed.step();
  for (const pod of pods) enemies.kill(state, ctx, pod.id, null);
  const tells = state.hazards.filter(h => h.own['hand'] === 'splitter.birth');
  expect(tells).toHaveLength(6);
  const sources = () => state.departed.map(d => splitSource(state, d)).filter(source => source !== null);
  const now = state.clock.tick;
  const liveAt = now + ctx.ticks(behaviourAttackNumber('Split, Splitter on death', 'tell_s'));
  const kept = sources();
  expect(kept).toEqual(pods.slice(0, 2).map(pod => ({
    id: pod.id, body, form: 'regular', tough: pod === pods[1], x: pod.pos.x, y: pod.pos.y, tellAt: now, liveAt,
  })));
  bed.step();
  expect(sources()).toEqual([]);
  bed.step(liveAt - state.clock.tick);
  for (const source of kept) expect(state.enemies.filter(e => e.parent === source.id)).toHaveLength(3);
});
