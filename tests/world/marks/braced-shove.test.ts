import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { cardOf } from '../../../src/world/marks/paint';
import { bracedShove } from '../../../src/world/marks/braced-shove';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from './raster';

it.each([
  ['LA1', 'Ogre-Knight'], ['LA2', 'Barkskin Treant'], ['LA3', 'Mire Troll'],
  ['LA4', 'Sandstone Golem'], ['LA5', 'Icebound Huskarl'], ['LA6', 'Obsidian Knight'],
  ['LA7', 'Blackthorn Knight'], ['LA8', 'Marble Praetor'],
] as const)('%s elite %s punches its own shield through the live Braced Shove fan', (land, name) => {
  const bed = makeBed(0, undefined, `${land}.5`);
  const { data, state } = bed;
  const { x, y } = state.rider.pos;
  const knight = bed.put(bodyId(data, land, name), 'elite', { x: x + 1.2, y: y + .2 });
  const model = new SceneModel();
  for (let n = 0; n < 240; n++) {
    bed.step();
    model.tick(state, []);
    const hit = state.hazards.find(h => h.ownerId === knight.id && h.phase === 'live');
    if (!hit) continue;
    const live = model.list(state, 0).find(r => r.id === hit.id && r.kind === 'hazard' && !r.line && !r.edges)!;
    const row = { ...live, contactLand: land };
    const fan = cardOf(row);
    if (fan.kind !== 'wedge') throw new Error('Expected the shield fan');
    const draw = (now: number, item = row, dir = fan.dir) => {
      const { sink, parts } = recorder(0, now);
      bracedShove(item, { ...fan, dir }, sink);
      return parts;
    };
    expect(draw(hit.liveAt - 1)).toHaveLength(0);
    expect(draw(hit.endAt)).toHaveLength(0);
    expect(draw(hit.liveAt, { ...row, line: true })).toHaveLength(0);
    expect(draw(hit.liveAt, { ...row, card: 'Shield Shove, Heavy Shieldbearer' })).toHaveLength(0);
    if (land !== 'LA1') expect(draw(hit.liveAt)).not.toEqual(draw(hit.liveAt, { ...row, contactLand: 'LA1' }));
    for (const dir of [fan.dir, fan.dir + Math.PI]) {
      const poses = new Set<string>();
      for (let tick = hit.liveAt; tick < hit.endAt; tick++) {
        const parts = draw(tick, row, dir);
        expect(parts.length).toBeGreaterThan(0);
        poses.add(JSON.stringify(parts));
        for (const p of parts) {
          const c = Math.cos(p.rot), s = Math.sin(p.rot);
          const scale = p.shape === 'disc' ? 1 : .5;
          for (const u of [-p.sx * scale, p.sx * scale]) for (const v of [-p.sy * scale, p.sy * scale]) {
            const dx = p.x - fan.x + c*u - s*v, dy = p.y - fan.y + s*u + c*v;
            expect(Math.hypot(dx, dy)).toBeLessThan(fan.r);
            expect(dx*Math.cos(dir) + dy*Math.sin(dir)).toBeGreaterThan(Math.hypot(dx, dy)*Math.cos(fan.half));
          }
        }
      }
      expect(poses.size).toBeGreaterThan(1);
    }
    return;
  }
  throw new Error('No live shove');
});
