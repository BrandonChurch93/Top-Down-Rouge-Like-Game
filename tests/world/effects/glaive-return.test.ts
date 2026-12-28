import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { weapons } from '../../../src/sim/weapons/index';
import { GLAIVE_FRAME, GLAIVE_LOOK } from '../../../src/world/effects/glaive';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';
import { checkRows, ridden } from '../../sim/weapons/helper';
import { fixtureOn, stand, stillAt, walledLevels } from '../../sim/weapons/wall_bed';

const rows = checkRows(GLAIVE_LOOK);
const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
const paint = weaponLines(key => pack.frames[key] ?? null).find(line => line.look === GLAIVE_LOOK)!.painter;

it.each([rows[0]!, rows.at(-1)!])('$label: turning at the LA5 wall does not invent a trail past the face', row => {
  const courtyard = walledLevels().find(w => w.shape === WALLED_COURTYARD)!;
  const fx = fixtureOn(GLAIVE_LOOK, row, `LA5.${Number(courtyard.level.split('.')[1])}`);
  const { state, ctx, bounds } = fx;
  const wall = bounds.x1!;
  stand(fx, { x: wall - 1.9, y: 0 }, { x: 1, y: 0 });
  const target = stillAt(fx, { x: wall, y: 0 });
  target.body = 'enemy_la5_glacial_ram';
  const scene = new SceneModel();
  let turned = false, shed = false;
  for (let tick = 0; tick < 120; tick++, state.clock.tick++) {
    weapons.fire(state, ctx);
    scene.tick(state, ctx.takeEvents());
    const shots = state.shapes.filter(s => s.weapon === GLAIVE_LOOK && s.flight);
    if (!shots.length) continue;
    const items = scene.list(state, 1);
    for (const shot of shots) {
      if (shot.shape.kind !== 'circle') throw new Error('expected a glaive');
      const item = items.find(o => o.kind === 'shape' && o.id === shot.id)!;
      const draw = () => {
        const rec = recorder();
        paint(item, { ...rec.sink, now: state.clock.tick });
        return [rec.parts, rec.pictures] as const;
      };
      const [parts, pictures] = draw();
      expect(pictures.map(p => p.frame)).toEqual([GLAIVE_FRAME]);
      if (Math.abs(shot.shape.x - state.rider.pos.x) > 1) expect(pictures[0]!.x).toBeCloseTo(shot.shape.x);
      if (shot.shape.x <= state.rider.pos.x) continue;
      ridden(fx, 0, 1);
      if (item.size2 > 0 && Math.cos(item.angle) < 0) {
        expect(draw()).toEqual([parts, pictures]);
        expect(parts.filter(p => p.shape === 'tri' && p.x > wall + item.size)).toHaveLength(0);
        turned = true;
        if (parts.some(p => p.shape === 'tri')) shed = true;
      }
    }
    if (turned && shed && !shots.some(s => s.shape.kind === 'circle' && s.shape.x > state.rider.pos.x + .5)) break;
  }
  expect(turned).toBe(true);
  expect(shed).toBe(true);
  expect(fx.hits.filter(hit => hit.enemyId === target.id && hit.kind !== 'status')).toHaveLength(2);
});
