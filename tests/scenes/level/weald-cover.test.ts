import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { solidSeenThroughShare } from '../../../src/scenes/level/kinds';
import { bodyId } from '../../../src/sim/enemies';
import { ANY, frameInfo, register, unregister } from '../../../src/world';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { made } from '../../sim/weapons/made_loop';

it('keeps the Thorn Archer’s snag visible behind a Blackwood courtyard stone after the rider clears it', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  hold(pack);
  const key = 'props-la2/pillar';
  const f = frameInfo(key)!;
  register('solid', 'pillar', ANY, (item, sink) =>
    sink.picture(key, item.x, item.y, f.wL, f.hL, 0, 0xffffff, 1, f.ax, f.ay));
  try {
    const { sim, modules } = made('LA2.3', null);
    const { state, ctx } = sim;
    const model = new SceneModel();
    const stone = state.field.solids!.find(s => s.class === 'pillar' && s.shape.y > 0)!;
    const { x, y } = stone.shape;
    Object.assign(state.rider.pos, { x, y: y - 2 });
    const archer = modules.enemies.spawn(state, ctx, {
      body: bodyId(ctx.data, 'LA2', 'Thorn Archer'), form: 'regular',
      pos: { x, y: y - 6.2 }, hpMult: 1, hp: null, slot: -1,
    });
    const snag = () => state.hazards.find(h => h.ownerId === archer.id && h.effect === 'slow');
    function step(dx: number) {
      model.tick(state, sim.step([{ type: 'steer', x: dx, y: 0 }]).events);
    }
    for (let i = 0; i < ctx.ticks(5) && !snag(); i++) step(0);
    const h = snag()!;
    expect(h?.phase).toBe('tell');
    while (state.clock.tick < h.liveAt - 1) step(1000);
    const list = model.list(state, 0);
    const pillar = list.find(it => it.kind === 'solid' && it.look === 'pillar' && it.id === stone.id);
    if (h.shape.kind !== 'circle') throw new Error('Expected snag disk');
    expect(Math.abs(h.shape.x - x)).toBeLessThan(f.wL / 2);
    expect(y - h.shape.y).toBeGreaterThan(stone.shape.r);
    expect(y - h.shape.y).toBeLessThan(f.hL * f.ay);
    expect(state.rider.pos.x - x).toBeGreaterThan(f.wL);
    expect(list.find(it => it.kind === 'warning' && it.id === h.id)?.look).toBe('neutral');
    expect(pillar?.gives?.under[0]).toBeCloseTo(solidSeenThroughShare());
    step(1000);
    expect(h.phase).toBe('live');
    const live = model.list(state, 0).find(it => it.kind === 'solid' && it.id === stone.id && it.look === 'pillar');
    expect(live?.gives?.under[0]).toBeCloseTo(solidSeenThroughShare());
  } finally {
    unregister('solid', 'pillar', ANY);
    drop(pack);
  }
});
