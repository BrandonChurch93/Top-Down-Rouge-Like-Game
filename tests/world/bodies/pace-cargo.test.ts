import { expect, it } from 'vitest';
import { blankItem } from '../../../src/scenes/level/kinds';
import { paceCargo } from '../../../src/world/bodies/pace-cargo';
import { gaitSpeedL } from '../../../src/world/bodies/plan';
import { FLAG } from '../../../src/world/sheets/words';

it.each([
  [2, 'relic_stag', 192, 144, 18, 91],
  [3, 'sunken_peddler', 184, 192, 29, 111],
  [7, 'gilded_hob', 162, 192, 39, 171],
] as const)('keeps LA%i %s feet planted and carries the loot through both cuts', (land, name, w, h, heel, gold) => {
  const look = 'enemy_la' + land + '_' + name;
  const key = 'field-la' + land + '/' + look;
  const item = { ...blankItem(), kind: 'enemy' as const, look, form: 'regular', speed: gaitSpeedL('Run') };
  const bend = (t: number, width: number = w, rot = 0, speed = item.speed) =>
    paceCargo({ ...item, speed }, t < .5 ? key + '_stride' : key, width, h, rot, t)!;
  for (const t of [0, .5]) {
    const plant = bend(t);
    expect(-heel).toBeGreaterThan(plant.from);
    expect(-gold).toBeLessThan(plant.to);
    expect(plant.to).toBeLessThan(plant.from);
    expect(plant.dy).toBeGreaterThan(bend(t + .25).dy);
    const mirror = bend(t, -w, Math.PI / 2);
    expect(mirror.dx).toBeCloseTo(-plant.dy);
    expect(mirror.dy).toBeCloseTo(-plant.dx);
  }
  const travel = (speed: number) => Math.abs(bend(.25, w, 0, speed).dy);
  expect(travel(gaitSpeedL('Walk'))).toBeLessThan(travel(item.speed));
  expect(travel(gaitSpeedL('Sprint'))).toBeGreaterThan(travel(item.speed));
  expect(paceCargo(item, key + '_strike', w, h, 0, .2)).toBeUndefined();
  expect(paceCargo({ ...item, flags: FLAG.reduceMotion }, key, w, h, 0, .7)).toBeUndefined();
});
