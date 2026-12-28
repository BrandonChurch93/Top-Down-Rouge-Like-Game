import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { weapons } from '../../../src/sim/weapons/index';
import { bellCast } from '../../../src/world/effects/bell-contact';
import { BELL_PART_SETTING } from '../../../src/world/effects/open';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { bodiesOf, enemies } from '../../sim/enemies/driver';
import { weaponFixture } from '../../sim/weapons/helper';
import { item } from '../marks/raster';

const frames: Record<string, FrameFacts> = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
const bell = 'thunder_bell';

it.each(['base', 'chain', 'return', 'gone'] as const)('matches Bell pictures to actual %s damage', mode => {
  const base = mode === 'base';
  // Keep the exact origin sent to guard resolution, including no origin for a return.
  const origins: WorldItem['from'][] = [];
  const observed: typeof enemies = {
    ...enemies,
    damage(state, ctx, hit) {
      if (hit.weapon === bell) origins.push(hit.from);
      return enemies.damage(state, ctx, hit);
    },
  };
  const fx = weaponFixture(bell, base ? 1 : 5, base ? 'base' : 'evolved',
    { start: { level: 'LA1.8' }, modules: { enemies: observed } });
  const { state, ctx } = fx;
  const body = bodiesOf(fx).find(e => e.form === 'regular')!.body;
  const spawn = (x: number, y: number) => enemies.spawn(state, ctx, {
    body, form: 'regular', pos: { x: state.rider.pos.x+x, y: state.rider.pos.y+y },
    hpMult: 1, hp: 1000, slot: -1,
  });
  const first = spawn(1, 0);
  if (base || mode === 'chain') {
    for (const y of [-1.4, 1.4]) for (const x of [1, 2.5, 4]) spawn(x, y);
  }
  const paint = bellCast(key => frames[key], () => ({ brightness: 1, blood: false }),
    settingNumber(BELL_PART_SETTING), ctx.ticks(settingNumber('w_bell_hit_s')));
  function draw(fields: Partial<WorldItem>) {
    const pics: Parameters<WorldSink['picture']>[] = [];
    paint(item('shape', { look: bell, form: fx.slot.form, shape: 'circle', ...fields }), {
      flashing: 'off', picture: (...args) => { pics.push(args); },
      add: () => { throw new Error('unexpected primitive'); },
    });
    return pics.map(([key, x, y]) => [key, x, y]);
  }
  const step = () => {
    origins.length = 0;
    state.clock.tick++;
    weapons.fire(state, ctx);
    return ctx.takeEvents();
  };
  let events = step();
  for (let n = 0; n < ctx.ticks(1) && !events.some(e => e.type === 'weaponFired' && e.beat === 'land'); n++) events = step();
  const hits = () => events.flatMap(e => e.type === 'enemyHit' && e.weapon === bell && e.amount > 0 ? [e.pos] : []);
  const bolts = state.shapes.flatMap(({ weapon, shape }) => weapon === bell && shape.kind === 'circle'
    ? draw({ x: shape.x, y: shape.y, size: shape.r }).filter(([key]) => key === 'fx-bell/bolt') : []);
  expect(bolts).toHaveLength(base ? 2 : 5);
  expect(bolts).toEqual(hits().map(({ x, y }) => ['fx-bell/bolt', x, y]));
  if (mode === 'gone') enemies.remove(state, ctx, first.id, 'faded');
  if (mode === 'return') first.pos.y += .5;
  const gap = ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
  for (let age = 1; age <= gap+1; ++age) {
    events = step();
    let index = 0;
    const jumps = events.flatMap(e => {
      if (e.type !== 'weaponFired' || e.weapon !== bell || e.beat !== 'jump') return [];
      const from = origins[index++];
      expect(!!from).toBe(mode === 'chain');
      expect(e.from).toEqual(from ?? first.pos);
      expect(e.from).not.toBe(from ?? first.pos);
      expect(e.returning).toBe(mode === 'return' ? true : undefined);
      const contact = { state: e.beat, stateSince: e.tick, x: e.pos.x, y: e.pos.y,
        from: e.from, what: e.returning ? 'return' : undefined };
      expect(draw({ ...contact, t: 1 })).toEqual([]);
      const pics = draw(contact);
      if (!from) expect(pics).toHaveLength(1);
      return pics.filter(([key]) => key === 'fx-bell/strike');
    });
    expect(jumps).toHaveLength(age === gap && (mode === 'chain' || mode === 'return') ? 5 : 0);
    expect(jumps).toEqual(hits().map(({ x, y }) => ['fx-bell/strike', x, y]));
    if (age === gap && mode === 'return') expect(hits()).toEqual(Array(5).fill(first.pos));
  }
});
