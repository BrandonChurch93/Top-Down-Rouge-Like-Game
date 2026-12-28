import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem } from '../../../src/scenes/level/kinds';
import { paceLA5 } from '../../../src/world/bodies/pace-la5';
import { FLAG } from '../../../src/world/sheets/words';

it.each([
  ['frost_draugr', 4], ['snow_stalker', 4], ['icebound_huskarl', 6], ['glacial_ram', 6],
  ['frost_giant_jarl', 6], ['blizzard_caller', 6],
  ['rime_javelineer', 4], ['shatter_wisp', 4], ['frost_revenant', 4],
  ['runecarver', 4], ['ice_burrower', 4],
] as const)('%s transfers weight above its anchor and closes the pursuit loop', (body, beats) => {
  const named = body === 'frost_giant_jarl' || body === 'blizzard_caller';
  const item = { ...blankItem(), kind: 'enemy' as const, look: 'enemy_la5_' + body,
    form: named ? 'namedElite' : 'regular', speed: 1 };
  const base = (named ? 'field-la5-veteran/' : 'field-la5-tough/') + item.look;
  const pose = (t: number, w = 1) => paceLA5(item, base + (!named && t < .5 ? '_stride' : ''), w, 1, 0, t)!;
  const keys = beats === 4 ? [0, .25, .5, .75] : [0, .125, .25, .5, .625, .75];
  const offsets = keys.map(t => {
    const p = pose(t);
    expect(p).toBeDefined();
    expect(bendWeight(p, -.1)).toBe(0);
    expect(pose(t, -1).dx).toBeCloseTo(-p.dx);
    return [p.dx, p.dy].join(',');
  });
  expect(new Set(offsets).size).toBe(beats);
  expect(pose(1)).toEqual(pose(0));
  if (beats === 6) for (const t of [0, .5]) {
    expect(pose(t + .125).dy).toBeGreaterThan(pose(t).dy);
    expect(pose(t + .25).dy).toBeLessThan(pose(t).dy);
  }
  for (const stop of [{ state: 'tell' }, { card: 'Cut-in, Pack Flanker' }, { pose: 'air' },
    { pose: 'under' }, { flags: FLAG.reduceMotion }])
    expect(paceLA5({ ...item, ...stop }, base, 1, 1, 0, .25)).toBeUndefined();
});
