import { expect, it } from 'vitest';
import { sharedStatus } from '../../src/sim/contract/index';
import { bodyId } from '../../src/sim/enemies/index';
import { diveBendLA4 } from '../../src/world/bodies/dive-la4';
import { FLAG } from '../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';
import { item, recorder } from './marks/raster';

it('banks both Roc cuts, seats the claws on the real live tick and skips a rooted descent', () => {
  for (const root of [false, true]) {
    const bed = makeBed(undefined, VIEW_OF_ONE, 'LA4.4');
    const rider = bed.state.rider.pos;
    const bird = bed.put(bodyId(bed.data, 'LA4', 'Desert Roc-Chick'), 'regular', { x: rider.x - 2.3, y: rider.y });
    for (let n = 0; n < bed.ctx.ticks(8) && !bird.act; n++) bed.step();
    const tell = bird.act!;
    expect(tell?.state).toBe('tell');
    const ring = bed.state.hazards.find(h => h.ownerId === bird.id)!;
    const bend = (now: number, w = 1, flags = 0) => {
      const act = bird.act!, look = 'enemy_la4_desert_roc_chick';
      const cut = act.state === 'recover' ? '' : '_' + act.state;
      const key = (w < 0 ? 'field-la4-tough/' : 'field-la4/') + look + cut;
      const row = item('enemy', { look, form: 'regular', card: act.card, flags,
        state: act.state, stateSince: act.since, until: act.until });
      return diveBendLA4(row, recorder(0, now).sink, key, 0, 0, w, 1, 0);
    };
    const late = tell.until - 1;
    expect(bend(late)?.dx).toBeLessThan(0);
    expect(bend(late, -1)!.dx).toBeCloseTo(-bend(late)!.dx);
    expect(bend(late, 1, FLAG.reduceMotion)).toBeUndefined();
    bed.step(tell.until - bed.state.clock.tick);
    expect(bird.act?.state).toBe('strike');
    if (root) {
      sharedStatus(bird).rootUntil = ring.liveAt + 1;
      bird.slowMult = 0;
      bed.step();
      expect(bird.act?.state).toBe('recover');
      expect(bend(bed.state.clock.tick)).toBeUndefined();
      continue;
    }
    const feet = (now: number) => {
      const b = bend(now)!;
      return b.dy * Math.min(1, Math.max(0, -b.from / (b.to - b.from)));
    };
    expect(feet(ring.liveAt - 1)).toBeLessThan(0);
    expect(feet(ring.liveAt)).toBe(0);
    expect(bend(ring.liveAt)!.dy).toBeGreaterThan(0);
    bed.step(bird.act!.until - bed.state.clock.tick);
    const recovery = bird.act!;
    expect(recovery.state).toBe('recover');
    expect(bend((recovery.since + recovery.until) / 2)!.dy).toBeLessThan(0);
  }
});
