import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { sharedStatus } from '../../src/sim/contract/index';
import { bodyId } from '../../src/sim/enemies/index';
import { diveBendLA4 } from '../../src/world/bodies/dive-la4';
import { wingBeat } from '../../src/world/bodies/wing-clock';
import { FLAG } from '../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';
import { item, recorder } from './marks/raster';

it('beats above the claws on both free-flight cuts after the actual Dive ends', () => {
  const bed = makeBed(undefined, VIEW_OF_ONE, 'LA4.4');
  const { state, ctx } = bed;
  const rider = state.rider.pos;
  const bird = bed.put(bodyId(bed.data, 'LA4', 'Desert Roc-Chick'), 'regular', { x: rider.x - 2.3, y: rider.y });
  const scene = new SceneModel();
  let recovered = false;
  const strokes: number[] = [];
  for (let i = 0; i < ctx.ticks(12); i++) {
    bed.step();
    state.run.gateTick = state.clock.tick;
    scene.tick(state, bed.events.splice(0));
    if (bird.act) {
      if (strokes.length) break;
      recovered ||= bird.act.state === 'recover';
      continue;
    }
    if (!recovered) continue;
    const row = scene.list(state, .5).find(x => x.id === bird.id && x.kind === 'enemy')!;
    expect(row.state).toBeUndefined();
    expect(row.card).toBeFalsy();
    const now = state.clock.tick + .5;
    const key = 'field-la4/' + row.look;
    const bend = (cut: string, w = 1, flags = row.flags) =>
      diveBendLA4({ ...row, flags }, recorder(0, now).sink, cut, 0, 0, w, 1, 0);
    const cut = wingBeat(row, now).cycle < .5 ? '_stride' : '';
    const pose = bend(key + cut)!;
    expect(pose.from).toBeLessThan(0);
    expect(bend('field-la4-tough/' + row.look + cut, -1)).toEqual({ ...pose, dx: -pose.dx });
    expect(bend(key + '_stride')!.from).toBeGreaterThan(bend(key)!.from);
    expect(bend(key + '_strike')).toBeUndefined();
    expect(bend(key, 1, FLAG.reduceMotion)).toBeUndefined();
    expect(bend(key, 1, FLAG.stunned)).toBeUndefined();
    strokes.push(pose.dy);
    if (strokes.length >= ctx.ticks(1)) break;
  }
  expect(Math.max(...strokes) - Math.min(...strokes)).toBeGreaterThan(.15);
});

it('trails across the edge, turns and keeps beating above the claws while hovering', () => {
  const look = 'enemy_la4_desert_roc_chick';
  const row = item('enemy', { look, form: 'regular', speed: 0, since: 10 });
  const pose = (now: number) => {
    const { cycle, arrival } = wingBeat(row, now);
    const key = 'field-la4/' + look + (cycle < .5 ? '_stride' : '');
    const bend = diveBendLA4(row, recorder(0, now).sink, key, 0, 0, 192, 123, 0)!;
    return { ...bend, arrival, cycle };
  };
  expect(pose(10).dx).toBeLessThan(-14);
  const frames = Array.from({ length: 360 }, (_, n) => pose(10 + n));
  expect(frames.some(p => p.arrival > .4 && p.arrival < .7 && p.dx > 0)).toBe(true);
  const hover = frames.filter(p => p.arrival === 1);
  expect(hover.some(p => p.cycle < .5 && p.dy > 10)).toBe(true);
  expect(hover.some(p => p.cycle >= .5 && p.dy < -10)).toBe(true);
  expect(hover.every(p => p.from < -60 && p.to < p.from)).toBe(true);
});

it.each(['regular', 'helper'] as const)('%s Roc seats the claws on the real hit tick unless rooted', form => {
  for (const root of [false, true]) {
    const bed = makeBed(undefined, VIEW_OF_ONE, 'LA4.4');
    const rider = bed.state.rider.pos;
    const bird = bed.put(bodyId(bed.data, 'LA4', 'Desert Roc-Chick'), form, { x: rider.x - 2.3, y: rider.y });
    for (let n = 0; n < bed.ctx.ticks(8) && !bird.act; n++) bed.step();
    const tell = bird.act!;
    expect(tell?.state).toBe('tell');
    const ring = bed.state.hazards.find(h => h.ownerId === bird.id)!;
    const bend = (now: number, w = 1, flags = 0, fieldRecruit = form === 'helper') => {
      const act = bird.act!, look = 'enemy_la4_desert_roc_chick';
      const cut = act.state === 'recover' ? '' : '_' + act.state;
      const key = (w < 0 ? 'field-la4-tough/' : 'field-la4/') + look + cut;
      const row = { ...item('enemy', { look, form, card: act.card, flags,
        state: act.state, stateSince: act.since, until: act.until }), fieldRecruit };
      return diveBendLA4(row, recorder(0, now).sink, key, 0, 0, w, 1, 0);
    };
    const late = tell.until - 1;
    expect(bend(late)?.dx).toBeLessThan(0);
    expect(bend(late, -1)!.dx).toBeCloseTo(-bend(late)!.dx);
    expect(bend(late, 1, FLAG.reduceMotion)).toBeUndefined();
    expect(bend(late, 1, FLAG.untargetable)).toBeUndefined();
    bed.step(tell.until - bed.state.clock.tick);
    expect(bird.act?.state).toBe('strike');
    bed.step(ring.liveAt - bed.state.clock.tick - 1);
    const airborne = ring.liveAt - 1;
    expect(bend(airborne, 1, FLAG.untargetable, false)).toBeUndefined();
    if (form === 'helper') {
      expect(bend(airborne, 1, FLAG.untargetable)).toEqual(bend(airborne));
      expect(bend(airborne, 1, FLAG.untargetable | FLAG.stunned)).toBeUndefined();
      expect(bend(ring.liveAt, 1, FLAG.untargetable)).toBeUndefined();
    }
    if (root) {
      sharedStatus(bird).rootUntil = ring.liveAt + 1;
      bird.slowMult = 0;
      bed.step();
      expect(bird.act?.state).toBe('recover');
      expect(bed.state.clock.tick).toBe(ring.liveAt);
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
