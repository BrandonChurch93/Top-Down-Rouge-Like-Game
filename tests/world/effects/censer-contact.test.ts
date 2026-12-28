import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { weapons } from '../../../src/sim/weapons/index';
import { censerPainter } from '../../../src/world/effects/index';
import { CENSER_FRAME, CENSER_PART_SETTING } from '../../../src/world/effects/open';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { weaponFixture } from '../../sim/weapons/helper';

const frames: Record<string, FrameFacts> = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
const smoke = censerPainter(key => frames[key]);

it.each(['base', 'evolved'] as const)('centres the full %s smoke on the displayed rider from its first moving tick', form => {
  const { state, ctx, slot } = weaponFixture('censer', form === 'base' ? 1 : 5, form,
    { start: { level: 'LA1.8' }, modules: { rider } });
  const scene = new SceneModel();
  function move(x: number, y: number) {
    state.clock.tick++;
    state.run.gateTick++;
    Object.assign(state.rider.prev, state.rider.pos);
    state.rider.steer = { x, y };
    rider.move(state, ctx);
  }
  // Enter the first smoke tick already at riding speed.
  for (let i = 0; i < ctx.ticks(settingNumber('rider_accel_s')); i++) move(STEER_GRID, 0);
  ctx.takeEvents();
  slot.since = state.clock.tick+1;
  for (const [x, y] of [[STEER_GRID, 0], [0, STEER_GRID], [-STEER_GRID, 0]] as const) {
    move(x, y);
    expect(state.rider.pos).not.toEqual(state.rider.prev);
    weapons.fire(state, ctx);
    scene.tick(state, ctx.takeEvents());
    const circle = state.shapes.find(s => s.weapon === 'censer')!.shape;
    if (circle.kind !== 'circle') throw new Error('missing smoke circle');
    for (const alpha of [0, .5, 1]) {
      const list = scene.list(state, alpha);
      const shown = list.find(i => i.kind === 'rider')!;
      const mark = list.find(i => i.kind === 'shape' && i.look === 'censer' && i.endAt === undefined)!;
      const parts: Parameters<WorldSink['picture']>[] = [];
      smoke(mark, { now: state.clock.tick + alpha, picture: (...p) => { parts.push(p); },
        add: () => { throw new Error('unexpected extra ground mark'); } });
      expect(parts).toHaveLength(1);
      const [key, px, py, w, h, , , opacity, , , additive] = parts[0]!;
      expect(key).toBe(CENSER_FRAME);
      expect([px, py]).toEqual([shown.x, shown.y]);
      const scale = circle.r / settingNumber(CENSER_PART_SETTING);
      expect(w).toBeCloseTo(frames[key]!.wL * scale);
      expect(h).toBeCloseTo(frames[key]!.hL * scale);
      expect(additive).toBe(false);
      expect(opacity).toBeLessThanOrEqual(settingNumber('censer_smoke_alpha_max_outside_mark'));
    }
  }
});
