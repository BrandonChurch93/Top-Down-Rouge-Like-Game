import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { weaponLines } from '../../../src/world/effects/index';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { checkRows, run, still, weaponFixture } from '../../sim/weapons/helper';

const id = 'blight_curse';
const frames: Record<string, FrameFacts> = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
const paint = weaponLines(name => frames[name]).find(line => line.look === id)!.painter;

it.each(['base', 'evolved'])('shows %s curse contact on the hit tick even when the target dies', form => {
  const row = checkRows(id).find(r => r.form === form)!;
  const f = weaponFixture(id, row.rank, row.form);
  const first = still(f, 2, 0), next = still(f, 3, 0);
  first.body = next.body = 'enemy_la3_marsh_leech';
  first.hp = 1;
  const model = new SceneModel();
  const gap = f.ctx.ticks(settingNumber('w_curse_jump_gap_s'));
  run(f, f.ctx.ticks(settingNumber('w_curse_windup_s')));
  const contacts: number[] = [];
  for (let step = 0; step <= gap + 1; step++) {
    const now = f.state.clock.tick;
    f.modules.weapons.fire(f.state, f.ctx);
    model.tick(f.state, []);
    const shapes = model.list(f.state, 0).filter(i => i.kind === 'shape' && i.look === id && i.stateSince === now);
    const hit = f.hits.find(h => h.tick === now);
    expect(shapes.length).toBe(hit ? 1 : 0);
    if (hit) {
      contacts.push(hit.enemyId);
      const from = step === 0 ? f.state.rider.pos : first.pos;
      const to = step === 0 ? first.pos : next.pos;
      const shown: string[] = [];
      paint(shapes[0]!, { now, add: () => {}, picture(name, x, y, width, _h, _rot, _tint, alpha, _ax, _ay, add) {
        if (add || !alpha) return;
        shown.push(name);
        if (name === 'fx-curse/vine') {
          expect(x - width / 2).toBeCloseTo(from.x);
          expect(x + width / 2).toBeCloseTo(to.x);
        } else expect([x, y]).toEqual([to.x, to.y]);
      } });
      expect(shown).toEqual(['fx-curse/vine', 'fx-curse/strike']);
    }
    if (step === 0) {
      expect(first.gone).toBe(true);
      f.state.enemies.splice(f.state.enemies.indexOf(first), 1);
    }
    if (step === gap) next.pos.x += 0.25;
    f.state.clock.tick++;
  }
  expect(contacts).toEqual(form === 'base' ? [first.id, next.id] : [first.id, next.id, next.id]);
});
