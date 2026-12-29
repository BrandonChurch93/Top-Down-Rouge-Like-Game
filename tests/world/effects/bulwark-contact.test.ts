import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { makeFixture } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { weapons } from '../../../src/sim/weapons/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { settingNumber } from '../../../src/data/index';
import { bulwarkContact } from '../../../src/world/effects/bulwark-contact';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { stubModules } from '../../../src/sim/contract/index';

const look = 'iron_bulwark';
function paint() {
  const picture = vi.fn<WorldSink['picture']>();
  const wave = vi.fn();
  const draw = bulwarkContact(() => ({ wL: 2, hL: 2, ax: 0.5, ay: 0.5 }),
    () => ({ blood: true, brightness: 1 }), 0.36, 1.75, wave);
  const show = (over: Partial<WorldItem>, flashing = 'on') =>
    draw({ look, x: 1, y: 2, x2: 4, y2: 5, shape: 'circle', state: 'block', t: 0, ...over } as WorldItem,
      { picture, flashing, add: vi.fn() });
  return { picture, wave, show, draw };
}

it('braces on the rear bolt while riding away, then hits outward with the answering wave', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, loadout: { ...start.loadout, mount: 'mount_gryphon' }, level: 'LA1.3', firstRun: false },
    1, 'computer', { ...buildModules(), director: stubModules().director });
  const { state, ctx, modules } = sim;
  state.build.weapons = [];
  modules.cards.grant(state, ctx, look);
  state.build.mutation['Holy'] = 3;
  const model = new SceneModel();
  const { draw, picture } = paint();
  const spawn = (body: string, x: number, y: number) => modules.enemies.spawn(state, ctx, {
    body, form: 'regular', pos: { x, y }, hpMult: 1, hp: 10000, slot: -1 });
  const shooter = spawn('enemy_la1_brigand_crossbowman', -4.4, 0);
  const hp = state.rider.hp;
  let riding = false, target = -1;
  register('shape', look, ANY, draw);
  try {
    for (let i = 0; i < ctx.ticks(5); i++) {
      const previous = state.rider.pos.x;
      const { events } = sim.step([{ type: 'steer', x: riding ? 1000 : 0, y: 0 }]);
      model.tick(state, events);
      const bolt = state.hazards.find(h => h.ownerId === shooter.id && h.attack === 'Single Bolt');
      if (bolt?.shape.kind === 'capsule' && bolt.phase === 'live' && bolt.shape.x1 > -1.5) riding = true;
      const rows = model.list(state, 1);
      for (const event of events) {
        if (event.type === 'weaponFired' && event.weapon === look && event.beat === 'block') {
          expect(state.rider.pos.x).toBeGreaterThan(previous);
          expect(state.rider.hp).toBe(hp);
          const block = rows.find(r => r.look === look && r.state === 'block')!;
          expect(rows.some(r => r.mountId === 'mount_gryphon' && r.look?.includes('holy3'))).toBe(true);
          draw(block, { picture, add: vi.fn() });
          const shield = picture.mock.calls.find(([name]) => name === 'rider/iron_bulwark')!;
          expect(shield).toBeDefined();
          expect(shield[1] + shield[3] / 2).toBeLessThan(block.x2 - 0.75);
          const sparks = picture.mock.calls.filter(([name]) => name.endsWith('guard-1'));
          expect(sparks.length).toBeGreaterThan(0);
          expect(sparks.every(p => p[1] < shield[1] && p[1] > shield[1] - shield[3] / 2)).toBe(true);
          const foe = spawn('enemy_la1_boar_raider', state.rider.pos.x + 1, 1.2);
          foe.stunUntil = state.clock.tick + ctx.ticks(1);
          target = foe.id;
        }
        if (event.type === 'enemyHit' && event.weapon === look && event.id === target) {
          const angle = Math.atan2(event.pos.y - state.rider.pos.y, event.pos.x - state.rider.pos.x);
          expect(rows.find(r => r.kind === 'spark' && r.x === event.pos.x && r.y === event.pos.y)?.angle).toBeCloseTo(angle, 6);
          return;
        }
      }
    }
    throw Error('No bolt block and wave hit');
  } finally {
    unregister('shape', look, ANY);
  }
});

it('shows usable charges without impact sparks, including the lockout after the first block', () => {
  const { state, ctx } = makeFixture({ modules: { rider, weapons } });
  const gap = ctx.ticks(settingNumber('w_bulwark_block_gap_s'));
  const own = { charges: 2, blockAt: -gap };
  state.build.weapons = [{ item: look, rank: 5, form: 'evolved', since: 0, own }];
  const model = new SceneModel();
  const { draw, picture, wave } = paint();
  const edges = () => {
    picture.mockClear();
    model.tick(state, []);
    for (const item of model.list(state, 1)) {
      if (item.kind === 'shape' && item.look === look) draw(item, { picture, add: vi.fn() });
    }
    expect(wave).not.toHaveBeenCalled();
    expect(picture.mock.calls.some(c => c[0].endsWith('guard-1') || c[10])).toBe(false);
    return picture.mock.calls.filter(c => c[6] === 0xffffff || c[6] === 0xffcd83).length;
  };
  register('shape', look, ANY, draw);
  try {
    expect(edges()).toBe(4);
    own.blockAt = state.clock.tick;
    own.charges = 1;
    state.clock.tick += gap - 1;
    expect(edges()).toBe(0);
    state.clock.tick++;
    expect(edges()).toBe(2);
    own.charges = 0;
    state.clock.tick += gap;
    expect(edges()).toBe(0);
    own.charges = 1;
    state.clock.tick++;
    expect(edges()).toBe(2);
  } finally {
    unregister('shape', look, ANY);
  }
});

it.each(['base', 'evolved'] as const)('%s: only a spent shield reports a contact, not safety or a landed hit', (form) => {
  const { state, ctx } = makeFixture({ modules: { rider, weapons } });
  state.build.weapons = [{ item: look, rank: 5, form, since: 0, own: {} }];
  weapons.rebuild(state, ctx);
  ctx.takeEvents();
  const { show, picture, wave } = paint();
  const strike = () => rider.hurt(state, ctx, { class: 'Hit', raw: 10, attack: 'shot', from: -1, contact: false });
  const blocks = () => ctx.takeEvents().flatMap(e =>
    e.type === 'weaponFired' && e.weapon === look && e.beat === 'block' ? [e] : []);
  state.clock.tick++;
  const hp = state.rider.hp;
  for (let i = 0; i < (form === 'base' ? 1 : 2); i++) {
    expect(strike().blocked).toBe(true);
    expect(state.rider.hp).toBe(hp);
    const events = blocks();
    expect(events).toHaveLength(1);
    const event = events[0]!;
    show({ state: event.beat, form: event.form, look: event.weapon });
    const rims = picture.mock.calls.filter(([name]) => name.endsWith('crescent-1'));
    expect(rims.filter(c => c[6] === 0xffffff)).toHaveLength(2);
    expect(rims.filter(c => c[6] === 0xffcd83)).toHaveLength(form === 'base' ? 0 : 2);
    expect(rims.every(c => c[1] > 3)).toBe(true);
    expect(picture.mock.calls.some(c => c[10])).toBe(true);
    expect(wave).not.toHaveBeenCalled();
    picture.mockClear();
    expect(strike().blocked).not.toBe(true);
    expect(blocks()).toHaveLength(0);
    state.clock.tick += ctx.ticks(1);
  }
  expect(strike().landed).toBe(true);
  expect(blocks()).toHaveLength(0);
});

it('retains the ordinary wave, ends the brace and drops additive light under reduced and off', () => {
  const { show, picture, wave } = paint();
  show({ state: 'live' });
  show({ t: 1 });
  expect(wave).toHaveBeenCalledOnce();
  expect(picture).not.toHaveBeenCalled();
  for (const setting of ['reduced', 'off']) {
    show({}, setting);
    expect(picture.mock.calls.some(c => c[0].endsWith('guard-1'))).toBe(true);
    expect(picture.mock.calls.some(c => c[10])).toBe(false);
    picture.mockClear();
  }
});
