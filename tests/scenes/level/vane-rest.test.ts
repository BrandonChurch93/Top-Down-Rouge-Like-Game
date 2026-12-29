import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { blankItem, type DrawItem } from '../../../src/scenes/level/kinds';
import { layItem, type PictureSink } from '../../../src/scenes/level/table';
import { register, unregister } from '../../../src/world/index';
import { dropGroup, frameInfo, holdGroup, showSheet, type PackJson } from '../../../src/world/sheets/pack';

it('keeps Vane at his feet with the surviving outlined rest until his painter returns', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const group = 'body-la1-castellan-vane';
  const item: DrawItem = { ...blankItem(), kind: 'enemy', look: 'enemy_la1_castellan_vane', form: 'boss',
    x: 1, y: -3, size: 1, facing: -1, picture: 1, state: 'rest' };
  const draws: string[] = [];
  let shapes = 0;
  const sink: PictureSink = {
    add() { shapes++; },
    picture(name, x, y, w, h, _rot, _tint, _alpha, ax, ay) {
      const f = pack.frames[name]!;
      expect([x, y, w, h, ax, ay]).toEqual([item.x, item.y, -f.wL, f.hL, f.ax, f.ay]);
      draws.push(name);
    },
  };
  holdGroup(pack, group);
  try {
    showSheet(pack, 15, false);
    expect(frameInfo(group + '/p1-rest-1')).toBeNull();
    expect(layItem(item, sink)).toBe(true);
    expect(draws.splice(0)).toEqual([group + '/p3-rest-1', group + '/edge-p3-rest-1']);
    expect(shapes).toBe(0);
    expect(layItem(item, sink, undefined, true)).toBe(false);
    expect(shapes).toBeGreaterThan(0);
    showSheet(pack, 15, true);
    register('enemy', item.look, item.form, () => { draws.push('normal'); });
    expect(layItem(item, sink)).toBe(true);
    expect(draws).toEqual(['normal']);
  } finally {
    unregister('enemy', item.look, item.form);
    dropGroup(pack, group);
  }
});
