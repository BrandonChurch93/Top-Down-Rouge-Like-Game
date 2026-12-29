import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { STEER_GRID } from '../../src/sim/contract';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { enter, install } from '../../src/world/index';
import { inPart, recorder } from './marks/raster';
import { StandRider } from '../sim/integration/bed';

vi.mock('../../src/world/sheets/load', async real => ({
  ...await real<typeof import('../../src/world/sheets/load')>(),
  canLoad: () => true,
  loadPack: async (pack: string) => ({
    json: JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')),
    textures: new Map(), release() {},
  }),
}));

it('keeps the Mammoth’s spectral Huskarl line and rideable aisle after a real guard falls', async () => {
  install();
  await enter('common');
  await enter('la5');
  const sim = createSim({ ...firstRideStart(), level: 'LA5.9', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA5.9').fights[0]!.atS) - 1;
  const role = () => warlordOwn(state.boss!);
  const rider = new StandRider();
  const step = (x = 0, y = 0) => scene.tick(state, sim.step(state.run.overlay ? rider.inputs(state) : [{
    type: 'steer', x: Math.round(x * STEER_GRID), y: Math.round(y * STEER_GRID),
  }]).events);
  for (let i = 0; i < 1800; i++) {
    if (state.boss?.stage === 'fight' && role().attack === 'muster' && role().phase === 'tell') break;
    state.rider.hp = state.rider.maxHp;
    step();
  }
  expect([role().attack, role().phase]).toEqual(['muster', 'tell']);
  const { aim, gap } = role();
  const ring = state.boss!.ring!;
  const left = { x: Math.sin(aim), y: -Math.cos(aim) };
  const distance = () => gap - (state.rider.pos.x - ring.x) * left.x - (state.rider.pos.y - ring.y) * left.y;
  const guards = state.enemies.filter(e => e.form === 'helper' && e.targetable && !e.gone);
  expect(guards.length).toBeGreaterThan(0);
  for (const guard of guards) expect(modules.enemies.damage(state, ctx, { enemyId: guard.id, amount: guard.hp * 2, weapon: null, crit: false }).killed).toBe(true);
  const hp = state.rider.hp;
  const pictures = new Set<string>();
  let most = 0, crossed = false;
  for (let i = 0; i < 600 && role().attack === 'muster' && role().phase !== 'recovery'; i++) {
    const move = Math.abs(distance()) > .14 ? Math.sign(distance()) : 0;
    step(move * left.x, move * left.y);
    const rows = scene.list(state, .5);
    const figures = rows.filter(q => q.kind === 'enemy' && q.pale !== undefined);
    const { sink, parts } = recorder(1 / 60, state.clock.tick);
    sink.picture = key => { pictures.add(key); };
    most = Math.max(most, figures.length);
    for (const q of figures) layItem(q, sink, undefined, false, state);
    if (role().phase === 'tell') expect(pictures.has('field-la5/enemy_la5_icebound_huskarl_stride')).toBe(false);
    if (role().phase !== 'strike') continue;
    parts.length = 0;
    for (const q of rows) if (q.look === 'muster.band') layItem(q, sink, undefined, false, state);
    const { x, y } = state.rider.pos;
    const covered = (d: number) => parts.some(p => inPart(p, x + d * left.x, y + d * left.y));
    if (covered(-1.5) && covered(1.5)) crossed = true;
    expect(parts.some(p => inPart(p, state.rider.pos.x, state.rider.pos.y))).toBe(false);
  }
  expect(crossed).toBe(true);
  expect(role().phase).toBe('recovery');
  expect(state.rider.hp).toBe(hp);
  expect(most).toBe(6);
  expect(pictures).toEqual(new Set(['field-la5/enemy_la5_icebound_huskarl', 'field-la5/enemy_la5_icebound_huskarl_stride']));
});
