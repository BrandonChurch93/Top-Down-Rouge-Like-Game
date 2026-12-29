import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../../src/scenes/level/model';
import { STEER_GRID } from '../../../../src/sim/contract/index';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { ogreBody, OGRE_PART } from '../../../../src/world/bodies/big/ogre';
import { recorder } from '../../../scenes/level/run';
import { bossFixture, enter, hit, own, rideTo, tickWithWall, untilPhase } from '../../../sim/boss/helpers';

it('shows the two shuffle steps before Wrong Foot opens on a pass along the wall', () => {
  const f = bossFixture({ rider: true });
  const { state, ctx } = f;
  const boss = enter(f, 1);
  untilPhase(f, 'recovery', 'smash');
  const ring = state.boss!.ring!;
  boss.pos = { x: ring.x, y: ring.y + ring.r - boss.radius };
  rideTo(f, { x: boss.pos.x - 2, y: boss.pos.y - 1.5 });
  untilPhase(f, 'rest', 'smash');
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const paint = bigPainter(ogreBody(), k => frames[k]);
  ctx.takeEvents();
  f.modules.rider.steer(state, ctx, { type: 'steer', tick: state.clock.tick, x: STEER_GRID, y: 0 });
  const steps = [];
  const opened = new Set<string | undefined>();
  let ticks = 0;
  for (let i = 0; i < ctx.ticks(4); i++) {
    tickWithWall(f);
    const events = ctx.takeEvents();
    scene.tick(state, events);
    const item = scene.list(state, .5).find(o => o.look === boss.body)!;
    const rec = recorder();
    paint(item, { ...rec.sink, now: state.clock.tick + .5 });
    const frame = rec.pictures.find(p => p.frame.startsWith(OGRE_PART + '/wrongfoot-'))?.frame;
    if (events.some(e => e.type === 'bossBeat' && e.moment === 'B016')) {
      steps.push([frame, item.facing, state.boss!.open]);
    }
    if (state.boss!.pose === 'wrongFoot') {
      if (!opened.has(frame) && frame === OGRE_PART + '/wrongfoot-4') {
        expect(hit(f, 10).dealt).toBe(10 * (1 + ctx.data.number('open_bonus_boss')));
      }
      opened.add(frame);
      ticks++;
    } else if (ticks) break;
  }
  expect(steps).toEqual([
    [OGRE_PART + '/wrongfoot-1', -1, false],
    [OGRE_PART + '/wrongfoot-2', 1, false],
    [OGRE_PART + '/wrongfoot-3', 1, true],
  ]);
  expect([...opened]).toEqual([3, 4, 5].map(k => OGRE_PART + '/wrongfoot-' + k));
  expect(ticks).toBe(ctx.ticks(ctx.data.number('ogre.wrongfoot_open_s')));
  expect(own(f).phase).toBe('tell');
});
