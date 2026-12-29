import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { xpNeed } from '../../../src/sim/cards/xp';
import { mutationLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';
import { start } from '../../sim/integration/bed';
import { firstOf, made, put, step } from '../../sim/weapons/made_loop';

it('paints the wider back of the first Blazing Hooves turn after a Fireball pick on the War Bear', () => {
  const run = made('LA1.5', { id: 'fireball', rank: 2, form: 'base' },
    { loadout: { ...start.loadout, mount: 'mount_war_bear' }, poolUnlocks: ['fireball'] });
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  const fire = 'mutation_fire';
  const stamps = () => state.shapes.filter(s => s.weapon === fire);
  const ride = (x = 0, y = 0) => {
    const events = step(run, x || y ? [{ type: 'steer', x, y }] : []);
    scene.tick(state, events);
    return events;
  };
  ride(STEER_GRID, 0);
  const old = stamps()[0]!;
  const due = old.from + ctx.ticks(settingNumbers('mutation_fire_trail_cadence')[1]!);
  state.xp.held = 'fireball';
  ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: xpNeed(1) });
  for (let i = 0; !state.run.overlay && i < 10; i++) ride();
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw Error('no hand');
  const position = hand.cards.findIndex(c => c.item === 'fireball');
  expect(position).toBeGreaterThanOrEqual(0);
  while (state.run.gateTick < hand.inputFrom) ride();
  scene.tick(state, step(run, [{ type: 'pick', position }]));
  expect(state.build.mutation['Fire']).toBe(2);
  ride(0, STEER_GRID);
  while (stamps().length < 2 && state.clock.tick < due) ride();
  const fresh = stamps()[1]!;
  const a = old.shape, b = fresh.shape;
  if (a.kind !== 'capsule' || b.kind !== 'capsule') throw Error('no trail');
  expect(b.r).toBeGreaterThan(a.r);
  expect([b.x0, b.y0]).toEqual([a.x1, a.y1]);
  const length = Math.hypot(b.x1 - b.x0, b.y1 - b.y0);
  const dx = (b.x1 - b.x0) / length, dy = (b.y1 - b.y0) / length;
  const dist = (a.r + b.r) / 2;
  const foe = put(run, firstOf('Swarmer').body, { x: b.x0 - dist * dx, y: b.y0 - dist * dy }, 100);
  foe.stunUntil = old.until;
  const hits = [];
  while (state.clock.tick < due) hits.push(...ride().filter(e =>
    e.type === 'enemyHit' && e.id === foe.id && e.weapon === fire && e.kind !== 'status'));
  expect(hits).toHaveLength(1);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = mutationLines(k => frames[k]).find(l => l.look === fire)!.painter;
  const rec = recorder();
  const items = scene.list(state, 1);
  expect(items.some(q => q.mountId === 'mount_war_bear')).toBe(true);
  expect(items.some(q => q.look === fire && q.id === fresh.id)).toBe(true);
  for (const q of items) {
    if (q.look !== fire) continue;
    const from = rec.pictures.length;
    paint(q, rec.sink);
    if (q.id === old.id) expect(rec.pictures).toHaveLength(from);
    if (q.id !== fresh.id) continue;
    const back = Math.min(...rec.pictures.slice(from).filter(p => !p.add && p.alpha > 0)
      .map(p => (p.x - b.x0) * dx + (p.y - b.y0) * dy + p.sx * ((p.sx < 0 ? 1 : 0) - p.ax!)));
    expect(back).toBeLessThan(-dist);
  }
  while (state.clock.tick <= old.until) ride();
  expect(stamps()).toContainEqual(fresh);
  expect(scene.list(state, 1).some(q => q.look === fire && q.id === old.id && q.endAt === undefined)).toBe(false);
});
