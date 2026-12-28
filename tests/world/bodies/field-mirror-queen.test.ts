import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { blankItem } from '../../../src/scenes/level/kinds';
import { FIGURE_ID, figureStrength } from '../../../src/scenes/level/row-figures';
import { layItem } from '../../../src/scenes/level/table';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('washes the Queen’s false figures without a shadow or rim, keeping the real Queen grounded', () => {
  const pack = (name: string) => JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8')) as PackJson;
  const land = pack('la7'), common = pack('common');
  const look = 'enemy_la7_the_gloaming_queen', key = 'field-la7/' + look;
  const cuts = { ...land, frames: { [key]: land.frames[key]!, [SHADOW_FRAME]: common.frames[SHADOW_FRAME]! } };
  const item = Object.assign(blankItem(), { kind: 'enemy' as const, form: 'boss', look, size: 0.72, id: FIGURE_ID });
  const draw = () => {
    const pictures: string[] = [], washes: string[] = [];
    layItem(item, { now: 20, add: () => { throw new Error('stand-in'); },
      picture: name => { pictures.push(name); }, shapeOf: name => { washes.push(name); } });
    return { pictures, washes };
  };
  hold(cuts);
  try {
    item.pale = figureStrength();
    expect(draw()).toEqual({ pictures: [key], washes: [key] });
    item.pale = undefined;
    item.id = 41;
    expect(draw()).toEqual({ pictures: [SHADOW_FRAME, key], washes: [] });
  } finally { drop(cuts); }
});
