import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { FLICK_LEG_KIND, FLICK_LEG_LOOK } from '../../../src/scenes/level/flick-leg';
import { SceneModel } from '../../../src/scenes/level/model';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { brambleCutoff } from '../../../src/sim/boss/runner-la2';
import { ANY, register, unregister } from '../../../src/world/index';
import { strayFacts } from '../../../src/world/effects/index';
import { shotPainter } from '../../../src/world/effects/shots';
import { strayPainter } from '../../../src/world/effects/strays';
import { at, rideTo, roleFixture, tick } from './role-helpers';

it('keeps the Reliquary Hart’s flint from the last R2 hand frame into every live lane', () => {
  const f = roleFixture(frame => runner(frame, [brambleCutoff()]), 'Runner', false, 2);
  f.answer = () => true;
  const scene = new SceneModel();
  const hand = strayPainter('flick_leg', () => null, strayFacts);
  const shot = shotPainter();
  const hart = 'enemy_la2_reliquary_hart';
  // Compare the core, not its position, fan rotation or live-only danger rims.
  const marks: [string, number, number, number][] = [];
  const sink: WorldSink = {
    add(shape, _x, _y, w, h, _angle, colour) { marks.push([shape, w, h, colour]); },
    picture(name) { throw new Error('Unexpected missile: ' + name); },
  };
  register(FLICK_LEG_KIND, FLICK_LEG_LOOK, ANY, hand);
  try {
    for (let i = 0; i < f.ctx.ticks(f.data.number('level_length_s')); i++) {
      rideTo(f, at(f.body.pos, runnerOwn(f.fight).head + Math.PI, f.kit.flick.withinL / 2));
      tick(f);
      scene.tick(f.state, []);
      const own = runnerOwn(f.fight);
      if (own.attack !== 'flick' || own.phase !== 'tell' || own.until !== f.state.clock.tick + 1) continue;
      const leg = scene.list(f.state, 0).find(item => item.kind === FLICK_LEG_KIND && item.look === FLICK_LEG_LOOK);
      expect(leg?.by).toBe(hart);
      const radius = leg!.size;
      hand(leg!, sink);
      const flint = marks.slice(-3);
      expect(flint.map(m => m[0])).toEqual(['disc', 'box', 'tri']);
      tick(f);
      scene.tick(f.state, []);
      const lanes = scene.list(f.state, 0).filter(item => item.kind === 'shot' && item.flown === 0);
      expect(lanes).toHaveLength(f.kit.flick.count);
      for (const lane of lanes) {
        expect(lane.by).toBe(hart);
        marks.length = 0;
        shot(lane, sink);
        // A lane clipped short against the wall can have a smaller disk.
        const scale = lane.size / radius;
        expect(marks.slice(-3)).toEqual(flint.map(([shape, w, h, colour]) =>
          [shape, expect.closeTo(w * scale, 8), expect.closeTo(h * scale, 8), colour]));
      }
      return;
    }
    throw new Error('Hart never reached R2 release');
  } finally {
    unregister(FLICK_LEG_KIND, FLICK_LEG_LOOK, ANY);
  }
}, 30_000);
