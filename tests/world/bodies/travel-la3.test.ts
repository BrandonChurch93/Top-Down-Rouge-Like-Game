import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { travelBendLA3 } from '../../../src/world/bodies/travel-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideTo, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

const mire = levels.find(l => l.number === 3)!;
const roles = ['Breaker', 'Marksman', 'Bombardier', 'Warlord', 'Runner'];
it.each(roles.flatMap(role => [false, true].map(dread => ({ role, dread }))))(
  '$role moves between attacks without dragging the wrong end of the cut (Dread: $dread)', ({ role, dread }) => {
    const match = (fight: typeof mire.levels[number]['fights'][number]) =>
      fight.role === role && !!fight.strongerForm === dread;
    const level = mire.levels.find(l => l.fights.some(match))!;
    const f = bossFixture({ level: `LA3.${level.level}` });
    const boss = enter(f, level.fights.findIndex(match));
    const scene = new SceneModel();
    for (let i = 0; i < f.ctx.ticks(15); i++) {
      if (role === 'Warlord') rideTo(f, { x: boss.pos.x + 1.6, y: boss.pos.y });
      tick(f);
      if (boss.act?.state !== 'move' || !Math.hypot(boss.vel.x, boss.vel.y)) continue;
      scene.tick(f.state, []);
      const body = scene.list(f.state, 0).find(it => it.kind === 'enemy' && it.id === boss.id)!;
      const key = (dread ? 'field-la3-dread/' : 'field-la3/') + body.look;
      const draw = (more: Partial<typeof body> = {}, elapsed = 0, face = 1, frame = key) =>
        travelBendLA3({ ...body, ...more }, recorder(0, f.state.clock.tick + elapsed).sink, frame, 0, 0, face, 1, 0);
      const moving = draw()!;
      expect(moving).toBeDefined();
      const low = role === 'Marksman' || role === 'Warlord';
      expect(bendWeight(moving, -.04)).toBe(low ? 1 : 0);
      expect(bendWeight(moving, -.85)).toBe(low ? 0 : 1);
      expect(draw({}, 5)).not.toEqual(moving);
      expect(draw({ heldTicks: 5 }, 5)).toEqual(moving);
      expect(draw({}, 0, -1)!.dx).toBeCloseTo(-moving.dx);
      for (const flags of [FLAG.stunned, FLAG.open, FLAG.leaving, FLAG.untargetable, FLAG.reduceMotion])
        expect(draw({ flags })).toBeUndefined();
      for (const state of ['entry', 'tell', 'strike', 'recovery', 'opening', 'beat'])
        expect(draw({ state })).toBeUndefined();
      expect(draw({ speed: 0 })).toBeUndefined();
      expect(draw({ card: 'M3' })).toBeUndefined();
      expect(draw({ pose: 'under' })).toBeUndefined();
      expect(draw({}, 0, 1, key + '_strike')).toBeUndefined();
      return;
    }
    throw new Error('No uncommitted travel');
  });
