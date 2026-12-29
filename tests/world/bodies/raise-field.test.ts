import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished, vi } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { raiseBend } from '../../../src/world/bodies/raise-field';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it.each([
  [2, 'Coven Hexer', 'regular'],
  [4, 'Mirage Priest', 'regular'],
  [4, 'Mirage Priest', 'elite'],
  [6, 'Dread Herald', 'regular'],
  [7, 'Ring-Weaver', 'regular'],
  [7, 'Ring-Weaver', 'elite'],
  [8, 'Gate Prelate', 'regular'],
] as const)('%s %s (%s) snaps the lifted cast down on the actual Raise birth tick', (land, name, form) => {
  const pack = JSON.parse(readFileSync(`public/assets/la${land}/pack.json`, 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const priest = land === 4 && form === 'regular';
  const bed = makeBed(0, VIEW_OF_ONE, priest ? 'LA4.4' : `LA${land}.6`);
  const { state, ctx } = bed;
  const caster = bed.put(bodyId(ctx.data, 'LA' + land, name), form,
    { x: state.rider.pos.x + 4, y: state.rider.pos.y });
  const scene = new SceneModel();
  const pose = (suffix: string) => {
    scene.tick(state, bed.events.splice(0));
    const row = scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === caster.id)!;
    const rec = recorder();
    const picture = vi.fn(rec.sink.picture);
    const sink = { ...rec.sink, picture, now: state.clock.tick };
    expect(layItem(row, sink, undefined, false, state)).toBe(true);
    const cut = rec.pictures.find(p => p.frame.endsWith(caster.body + suffix)
      || (!suffix && p.frame.endsWith(caster.body + '_stride')))!;
    expect(cut).toBeDefined();
    const bend = (flags: number) => raiseBend({ ...row, flags }, sink, cut.frame, cut.x, cut.y, cut.sx, cut.sy, cut.rot);
    expect(bend(row.flags | FLAG.reduceMotion)).toBeUndefined();
    return priest && suffix ? picture.mock.calls.find(args => args[0] === cut.frame)?.[12] : bend(row.flags);
  };
  for (let i = 0; i < ctx.ticks(5) && !caster.act; i++) bed.step();
  expect(caster.act?.state).toBe('tell');
  const birth = caster.act!.until;
  const children = () => state.enemies.filter(e => e.parent === caster.id);
  const spots = state.hazards.filter(h => h.ownerId === caster.id && h.own['hand'] === 'summoner.cue');
  expect(spots.length).toBeGreaterThan(0);
  bed.step(Math.floor((birth - state.clock.tick) / 4));
  const plant = pose('_tell')!;
  bed.step(birth - state.clock.tick - 1);
  expect(children()).toHaveLength(0);
  const high = pose('_tell')!;
  expect(high.dy).toBeLessThan(plant.dy);
  expect(high.dy).toBeLessThan(0);
  expect(bendWeight(high, 0)).toBe(0);
  bed.step();
  expect(children()).toHaveLength(spots.length);
  expect(caster.act?.state).toBe('strike');
  const snap = pose('_strike')!;
  expect(snap.dy).toBeGreaterThan(0);
  expect(bendWeight(snap, 0)).toBe(0);
  if (priest) {
    expect(children()).toHaveLength(3);
    const tip = (pose: typeof high) => pose.pins!.points.filter(p => p.v === 161 / 192);
    expect(tip(high).at(-1)!.dv).toBeLessThan(-.16);
    expect(tip(snap).at(-1)!.dv).toBeGreaterThan(.075);
    expect(tip(snap)[1]!.dv).toBe(0);
  }
  bed.step(caster.act!.until - state.clock.tick);
  expect(caster.act?.state).toBe('recover');
  bed.step(caster.act!.until - state.clock.tick - 1);
  expect(pose('')!.dy).toBeCloseTo(0);
  bed.step();
  expect(pose('')).toBeUndefined();
});
