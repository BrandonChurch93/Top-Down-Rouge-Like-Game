import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { lordBendLA2 } from '../../../src/world/bodies/lord-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordBody, lordFixture, own, rideRound, tick, ticks, toGate, until, untilStep, warn } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from '../marks/raster';

it('transfers weight above the hooves on the cardless W2 approach, never over the locked axe', () => {
  const f = lordFixture({ land: 2 });
  const lord = enter(f);
  until(f, () => {
    rideRound(f, 4.5, Math.PI/2);
    return own(f).step === 'approach' && own(f).card === 'W2';
  }, 'Crooked Axe walk');
  tick(f);
  const model = new SceneModel();
  model.tick(f.state, []);
  const row = model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)!;
  expect(row.state).toBe('approach');
  expect(row.speed).toBeGreaterThan(0);
  const key = 'field-la2/' + row.look;
  const walk = (it = row, cut = key, w = 320, at = f.state.clock.tick) =>
    lordBendLA2(it, recorder(0, at).sink, cut, 0, 0, w, 234, 0);
  const plant = walk()!;
  expect(bendWeight(plant, -40)).toBe(0);
  expect(bendWeight(plant, -150)).toBe(1);
  expect(walk(row, key, -320)!.dx).toBeCloseTo(-plant.dx);
  expect(walk(row, key, 320, f.state.clock.tick + 4)!.dy).not.toBeCloseTo(plant.dy);
  expect(walk({ ...row, speed: 0 })).toBeUndefined();
  expect(walk({ ...row, heldSince: 0 })).toBeUndefined();
  expect(walk({ ...row, flags: FLAG.reduceMotion })).toBeUndefined();
  expect(walk(row, key + '_tell')).toBeUndefined();
  expect(walk(row, key + '_phase2')).toBeUndefined();
  expect(walk(row, key, 320, row.until!)).toBeUndefined();
});

it('raises the Warden at entry, frees the mantle and lowers the crown only in the two safe breaks', () => {
  const f = lordFixture({ land: 2 });
  warn(f);
  const lord = lordBody(f);
  const model = new SceneModel();
  const read = () => {
    model.tick(f.state, []);
    return { ...model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)! };
  };
  for (const phase of [1, 2, 3]) {
    if (phase > 1) toGate(f);
    const start = read();
    expect(start.state).toBe(phase === 1 ? 'entry' : 'break');
    expect(start.picture ?? 1).toBe(phase);
    expect(start.flags & FLAG.untargetable).toBeTruthy();
    const key = 'field-la2/'+start.look+(phase === 1 ? '' : '_phase'+phase);
    const pose = (row = start, w = 320) =>
      lordBendLA2(row, recorder(0, f.state.clock.tick).sink, key, 0, 0, w, 234, 0);
    const first = pose()!;
    expect(bendWeight(first, -12)).toBe(0);
    expect(bendWeight(first, -165)).toBe(1);
    expect(pose({ ...start, flags: start.flags | FLAG.reduceMotion })).toBeUndefined();
    expect(pose({ ...start, deadAt: f.state.clock.tick })).toBeUndefined();
    const step = phase === 1 ? Math.floor((start.until!-start.stateSince!)/2) : f.ctx.ticks(f.data.number('lord_gate_key_every_s'));
    ticks(f, step);
    const middle = read();
    const held = pose(middle)!;
    expect(pose(middle, -320)!.dx).toBeCloseTo(-held.dx);
    if (phase === 1) expect(held.dy).toBeLessThan(first.dy);
    else {
      ticks(f, step);
      const last = pose(read())!;
      if (phase === 2) expect(held.dx).toBeGreaterThan(last.dx);
      else expect(held.dy).toBeLessThan(last.dy);
    }
    expect(hazards(f).some(h => h.phase === 'live')).toBe(false);
    ticks(f, start.until!-f.state.clock.tick);
    expect(pose(start)).toBeUndefined();
    expect(read().flags & FLAG.untargetable).toBe(0);
  }
});

it('snaps the Warden’s wrist on the sole live Root Snare tick, not at strike entry', () => {
  const f = lordFixture({ land: 2 });
  const lord = enter(f);
  toTell(f, 'W3', () => rideRound(f, 4, 0));
  untilStep(f, 'strike', 'W3');
  const model = new SceneModel();
  let snapped = false;
  do {
    model.tick(f.state, []);
    const row = model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)!;
    const key = 'field-la2/' + row.look + '_strike';
    const sink = recorder(0, f.state.clock.tick).sink;
    const bend = (flags: number) => lordBendLA2({ ...row, flags }, sink, key, 0, 0, 320, 234, 0);
    const wrist = bend(row.flags)!;
    if (hazards(f).some(h => h.phase === 'live')) {
      expect(wrist.dy).toBeLessThan(-10);
      expect(bend(row.flags | FLAG.open)).toBeUndefined();
      expect(bend(row.flags | FLAG.reduceMotion)).toBeUndefined();
      snapped = true;
    } else if (!snapped) {
      expect(wrist.dy).toBeGreaterThan(10);
    }
    tick(f);
  } while (!snapped && lord.act?.state === 'strike');
  expect(snapped).toBe(true);
});
