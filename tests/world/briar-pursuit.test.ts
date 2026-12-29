import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { summonOf } from '../../src/sim/enemies/summoner';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold } from '../../src/world/sheets/pack';
import { makeBed } from '../sim/enemies/driver';

it('walks a raised Briar Thrall during the harmless pursuit after Ring Call', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const bed = makeBed(4, undefined, 'LA2.4');
  const { state, ctx } = bed, scene = new SceneModel();
  const { x, y } = state.rider.pos;
  const witch = bed.put('enemy_la2_elder_briar_witch', 'namedElite', { x: x - 4, y });
  const feet = new Set<string>();
  for (let i = 0; i < ctx.ticks(12); i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const child = state.enemies.find(e => summonOf(e)?.by === witch.id);
    if (!child) continue;
    const now = state.clock.tick;
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === child.id)!;
    const age = now - child.spawnTick;
    let gait = false;
    fieldPainter(row.look)!(row, { now, add() {}, picture(key, _x, _y, _w, _h, _rot, _tint, _a, _ax, _ay, _add, _cut, bend) {
      if (key.includes('briar_thrall') && bend) {
        feet.add(key);
        gait = true;
      }
    } });
    if (!age) {
      expect(row.raiseRise).toBeLessThan(.7);
      expect(gait).toBe(false);
    } else if (now < summonOf(child)!.graceUntil) {
      expect(child.contact).toBe(false);
      expect(row.speed).toBeGreaterThan(0);
      expect(gait).toBe(true);
    } else {
      expect(feet).toContain('field-la2/enemy_la2_briar_thrall_stride');
      expect(feet).toContain('field-la2/enemy_la2_briar_thrall');
      return;
    }
  }
  throw new Error('Ring Call did not complete a birth');
});
