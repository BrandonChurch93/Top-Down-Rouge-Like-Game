import { expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { shatterTheHotSlab, SLAB_SHARD } from '../../src/sim/boss/skylord-la6';
import { slabCoals, wyrmCounter } from '../../src/world/wyrm-counter';
import { roleFixture, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it.each([true, false])('waits for the real shards and vents only on a grounding shatter (in reach: %s)', near => {
  const f = roleFixture(frame => skylord(frame, [shatterTheHotSlab()]), 'Skylord', !near, 6);
  f.answer = () => true;
  const loop = skylordOwn(f.fight);
  const draw = (now = f.state.clock.tick) => {
    const { sink, parts } = recorder(.02, now);
    wyrmCounter(f.state, sink);
    return parts;
  };
  until(f, () => loop.blocks.length > 0, 'Molten Slab Drop');
  const block = loop.blocks[0]!;
  // The role fixture has no field renderer to assign a barrier id.
  block.solid ??= block.id;
  const coals = () => {
    const { sink, parts } = recorder(.02, f.state.clock.tick);
    slabCoals(f.state, block.solid!, sink);
    return parts.filter(p => p.shape === 'disc' && p.sy === .12);
  };
  const part = f.state.enemies.find(e => e.id === block.part)!;
  const shards = () => f.state.hazards.filter(h => h.attack === SLAB_SHARD && h.phase !== 'spent');
  expect(shards()).toHaveLength(4);
  expect(coals()).toHaveLength(settingNumber('ember_wyrm.slab_break_hits'));
  expect(draw()).toEqual([]);
  until(f, () => shards().some(h => h.phase === 'live'), 'cardinal shards fire');
  expect(draw()).toEqual([]);
  until(f, () => shards().length === 0, 'lanes clear');
  const reach = settingNumber('ember_wyrm.slab_vent_range_L');
  f.body.pos = { x: block.x + reach + (near ? 0 : .1), y: block.y };
  const hits = settingNumber('ember_wyrm.slab_break_hits');
  for (let left = hits; left > 0; left--) {
    expect(coals()).toHaveLength(left);
    f.role.hit!(f.state, f.ctx, f.fight, part, 1);
  }
  expect(f.fight.open).toBe(near);
  expect(loop.blocks).toHaveLength(0);
  expect(coals()).toEqual([]);
  if (!near) {
    expect(draw()).toEqual([]);
    return;
  }
  const vent = draw();
  expect(vent.some(p => p.shape === 'box')).toBe(true);
  expect(vent.some(p => Math.abs(p.x - f.body.pos.x) < .2 && p.y < f.body.pos.y)).toBe(true);
  expect(draw(f.state.clock.tick + f.ctx.ticks(1))).toEqual([]);
});
