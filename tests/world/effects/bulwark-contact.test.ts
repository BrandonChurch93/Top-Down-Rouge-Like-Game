import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { makeFixture } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { weapons } from '../../../src/sim/weapons/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { settingNumber } from '../../../src/data/index';
import { bulwarkContact } from '../../../src/world/effects/bulwark-contact';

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
