import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { shatterTheHotSlab, SLAB_SHARD } from '../../src/sim/boss/skylord-la6';
import { slabCoals, wyrmCounter } from '../../src/world/wyrm-counter';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { roleFixture, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it('counts painted cinders on the real slab, then vents only after the four lines clear', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const ember = 'fx-cinder/cinder', puff = 'fx-steel/puff-1';
  const cut = { ...pack, frames: { [ember]: pack.frames[ember]!, [puff]: pack.frames[puff]! } };
  const f = roleFixture(frame => skylord(frame, [shatterTheHotSlab()]), 'Skylord', false, 6);
  f.answer = () => true;
  const loop = skylordOwn(f.fight);
  until(f, () => loop.blocks.length > 0, 'Molten Slab Drop');
  const block = loop.blocks[0]!;
  const solid = block.solid ??= block.id;
  const part = f.state.enemies.find(e => e.id === block.part)!;
  const draw = (coals: boolean, offset = 0) => {
    const images: { name: string; x: number; y: number; alpha: number }[] = [];
    const { sink } = recorder(.02, f.state.clock.tick + offset);
    sink.picture = (name, x, y, _sx, _sy, _rot, _tint, alpha) => images.push({ name, x, y, alpha });
    if (coals) slabCoals(f.state, solid, sink);
    else wyrmCounter({ ...f.state, options: { ...f.state.options, reduceMotion: true } }, sink);
    return images;
  };
  hold(cut);
  try {
    expect(draw(false)).toEqual([]);
    until(f, () => f.state.hazards.some(h => h.attack === SLAB_SHARD && h.phase === 'live'), 'shards');
    expect(draw(false)).toEqual([]);
    until(f, () => !f.state.hazards.some(h => h.attack === SLAB_SHARD && h.phase !== 'spent'), 'clear');
    f.body.pos = { x: block.x + settingNumber('ember_wyrm.slab_vent_range_L'), y: block.y };
    expect(draw(false)[0]).toMatchObject({ name: puff, x: block.x, y: block.y });
    expect(draw(false, 2)).toEqual(draw(false));
    for (let left = settingNumber('ember_wyrm.slab_break_hits'); left; left--) {
      const coals = draw(true);
      expect(coals).toHaveLength(left);
      for (const coal of coals) {
        expect(coal.name).toBe(ember);
        expect(Math.hypot(coal.x - block.x, coal.y - block.y)).toBeLessThan(block.r);
      }
      f.role.hit!(f.state, f.ctx, f.fight, part, 1);
    }
    expect(draw(true)).toEqual([]);
    const vent = draw(false);
    expect(vent.some(p => p.name === ember)).toBe(true);
    expect(vent.some(p => p.name === puff && Math.abs(p.x - f.body.pos.x) < .2 && p.y < f.body.pos.y)).toBe(true);
    expect(draw(false, 4)).toEqual(vent);
    expect(draw(false, f.ctx.ticks(1))).toEqual([]);
  } finally { drop(cut); }
});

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
