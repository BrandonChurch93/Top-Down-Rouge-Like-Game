import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { counterLA8 } from '../../../src/world/bodies/counter-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, lordFixture, rideTo, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from '../marks/raster';

it('raises guard inside each real Archon opening, not the plain second Procession', () => {
  const f = lordFixture({ land: 8 }), scene = new SceneModel();
  const actor = enter(f), ring = f.state.boss!.ring!;
  rideTo(f, { x: ring.x+ring.r/3, y: ring.y });
  function draw() {
    scene.tick(f.state, []);
    const body = scene.list(f.state, 1).find(o => o.kind === 'enemy' && o.id === actor.id)!;
    const key = 'field-la8/'+body.look+(body.picture ? '_phase'+body.picture : '')+'_open';
    const sink = recorder(0, f.state.clock.tick).sink;
    const pose = (flags = body.flags, w = 1, cut = key) =>
      counterLA8({ ...body, flags }, sink, cut, body.x, body.y, w, 1, 0);
    const bend = pose();
    if (bend) {
      expect(bendWeight(bend, -.13)).toBe(0);
      expect(pose(body.flags, -1)!.dx).toBeCloseTo(-bend.dx);
      expect(pose(body.flags | FLAG.reduceMotion)).toBeUndefined();
      expect(pose(body.flags, 1, key.slice(0, -5))).toBeUndefined();
    }
    return bend;
  }
  for (const [phase, card] of [[1, 'R3'], [2, 'R5'], [3, 'R6']] as const) {
    toPhase(f, phase);
    if (phase === 2) {
      untilStep(f, 'recovery', 'R3');
      expect(draw()).toBeUndefined();
    }
    untilStep(f, 'recovery', card);
    const poses = [];
    while (f.state.boss!.open) {
      if (phase === 3 && poses.length === 4) {
        actor.stunUntil = f.state.clock.tick+2;
        tick(f);
        expect(draw()).toBeUndefined();
        tick(f);
      }
      poses.push(draw()!);
      tick(f);
    }
    expect(draw()).toBeUndefined();
    const start = poses[0]!, mid = poses[Math.round(poses.length*.55)]!;
    const guard = poses[Math.round(poses.length*.9)]!;
    expect(mid.dx).not.toBeCloseTo(start.dx);
    expect(mid.dy > start.dy).toBe(phase === 2);
    expect(guard.dy).toBeLessThan(mid.dy);
    expect(poses.at(-1)!.dy).toBeGreaterThan(guard.dy);
  }
});
