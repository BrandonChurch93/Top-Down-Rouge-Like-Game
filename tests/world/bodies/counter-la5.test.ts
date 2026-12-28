import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { counterLA5 } from '../../../src/world/bodies/counter-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, lordFixture, rideTo, ticks, toPhase, until } from '../../sim/boss/lords/helpers';
import { recorder } from '../marks/raster';

it('breathes and rises on each real Winter Sovereign opening without lifting the boots or the F7 grip', () => {
  const f = lordFixture({ land: 5 }), scene = new SceneModel();
  const body = enter(f), fight = f.state.boss!, ring = fight.ring!;
  for (const [phase, card] of [[1, 'F4'], [2, 'F6'], [3, 'F7']] as const) {
    toPhase(f, phase);
    until(f, () => {
      rideTo(f, { x: ring.x + (phase === 2 ? 4.6 : 0), y: ring.y + (phase === 3 ? ring.r - 1 : 0) });
      return fight.open && body.act?.card === card;
    }, card + ' opening');
    const start = f.state.clock.tick, span = fight.openUntil - start;
    const key = 'field-la5/enemy_la5_the_winter_sovereign' + (phase === 1 ? '' : '_phase' + phase) + '_open';
    function sample(share: number) {
      const now = start + share*span;
      ticks(f, Math.floor(now) - f.state.clock.tick);
      scene.tick(f.state, f.ctx.takeEvents());
      const row = scene.list(f.state, now % 1).find(r => r.kind === 'enemy' && r.id === body.id)!;
      const draw = (w = 320, flags = row.flags) =>
        counterLA5({ ...row, flags }, recorder(0, now).sink, key, 0, 0, w, 272, 0);
      if (share === 1) {
        expect(fight.open).toBe(false);
        expect(draw()).toBeUndefined();
        return;
      }
      expect(row.state).toBe('recovery');
      expect(row.flags & FLAG.open).toBeTruthy();
      const bend = draw()!;
      expect(bend).toBeDefined();
      expect(bendWeight(bend, -24)).toBe(0);
      if (card === 'F7') expect(bendWeight(bend, 272*(240/432 - 1))).toBe(0);
      expect(draw(-320)!.dx).toBeCloseTo(-bend.dx);
      expect(draw(320, row.flags & ~FLAG.open)).toBeUndefined();
      expect(draw(320, row.flags | FLAG.stunned)).toBeUndefined();
      expect(draw(320, row.flags | FLAG.reduceMotion)).toBeUndefined();
      return bend;
    }
    const spent = sample(0)!, breath = sample(.55)!, guard = sample(.9)!;
    expect(breath.dx).not.toBeCloseTo(spent.dx);
    expect(guard.dy).toBeLessThan(breath.dy);
    expect(guard.dy).toBeLessThan(spent.dy);
    sample(1);
  }
});
