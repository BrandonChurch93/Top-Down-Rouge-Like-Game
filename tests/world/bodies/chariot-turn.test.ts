import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { hold } from '../../../src/world/sheets/pack';
import { bossFixture, enter, hit, rideRound, tick } from '../../sim/boss/helpers';

it('keeps the Chariot on its locked Leap through the wheel-up opening', () => {
  for (const pack of ['common', 'la8']) hold(JSON.parse(readFileSync('public/assets/'+pack+'/pack.json','utf8')));
  const f = bossFixture({ level: 'LA8.3' }), actor = enter(f, 1);
  const scene = new SceneModel(), s = f.state, fight = s.boss!, runner = runnerOwn(fight);
  const seen = new Set<string>();
  for (let i = 0; i < f.ctx.ticks(6); i++) {
    if (runner.phase === 'run' && !seen.size) {
      runner.step = 2; // R3, close enough to overshoot the rider.
      rideRound(f, 2.4, Math.PI);
    }
    tick(f);
    scene.tick(s, f.ctx.takeEvents());
    if (runner.attack !== 'gore' && fight.pose !== 'gored') {
      if (seen.has('open')) break;
      continue;
    }
    const body = scene.list(s, 1).find(q => q.kind === 'enemy' && q.id === actor.id)!;
    const pose = fight.open ? 'open' : runner.phase;
    const firstOpen = fight.open && !seen.has('open');
    let painted = false;
    fieldPainter(body.look)!(body, {
      now: s.clock.tick, add() {},
      picture(key, x, y, w, _h, _rot, _tint, _a, _ax, _ay, _add, _cut, bend) {
        if (key !== 'field-la8/' + body.look + '_' + pose) return;
        painted = true;
        expect(w, pose).toBeLessThan(0);
        expect(x).toBeCloseTo(actor.pos.x);
        expect(y).toBeCloseTo(actor.pos.y);
        if (fight.open) {
          expect(bend).toBeDefined();
          expect(x - actor.hurtRadius).toBeCloseTo(runner.lane.x1);
          expect(x).toBeLessThan(s.rider.pos.x);
        }
        seen.add(pose);
      },
    });
    expect(painted, pose).toBe(true);
    if (firstOpen) {
      expect(hit(f, 1).dealt).toBeCloseTo(1 + f.data.number('open_bonus_boss'));
    }
  }
  expect([...seen]).toEqual(['tell', 'strike', 'open']);
  expect(fight.open).toBe(false);
});
