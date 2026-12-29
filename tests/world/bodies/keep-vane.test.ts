import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { keepVaneFallback } from '../../../src/world/bodies/keep-vane';
import { VANE_PART, lordBody } from '../../../src/world/bodies/lord';
import { drop, frameInfo, holdGroup, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from '../marks/raster';

it('keeps Vane’s last reversal distinct from its warning and never raises him after death', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const look = 'enemy_la1_castellan_vane', first = 'first-la1/' + VANE_PART + '/';
  const { deadFade } = lordBody(look, VANE_PART, 1).times;
  showSheet(pack, 0, true);
  onTestFinished(() => drop(pack));
  function draw(state: string, picture: number, now = 0, deadAt?: number) {
    const { sink } = recorder(.01, now);
    const drawn: { key: string; alpha: number }[] = [];
    sink.picture = (key, x, y, w, _h, _rot, _tint, alpha, ax, ay) => {
      if (!key.includes(VANE_PART) || key.includes('/edge-')) return;
      const f = frameInfo(key)!;
      expect([x, y, w, ax, ay]).toEqual([2, -3, -f.wL, f.ax, f.ay]);
      drawn.push({ key, alpha });
    };
    keepVaneFallback(look, 'boss')!(item('enemy', { look, form: 'boss', state, picture, card: 'V5',
      x: 2, y: -3, facing: -1, stateSince: 0, until: 60, deadAt }), sink);
    return drawn;
  }
  for (const phase of [1, 2, 3])
    expect(draw('rest', phase)).toEqual([{ key: first + 'p' + phase + '-guard-1', alpha: 1 }]);
  expect(draw('tell', 3, 59)).toEqual([{ key: first + 'p3-v5-tell-3', alpha: 1 }]);
  expect(draw('strike', 3)).toEqual([{ key: first + 'p3-v5-strike-1', alpha: 1 }]);
  expect(draw('recovery', 3)).toEqual(draw('rest', 3));
  expect(draw('dying', 3)).toEqual([{ key: first + 'death-6', alpha: 1 }]);
  expect(draw('', 1, deadFade / 2, 0)).toEqual([{ key: first + 'death-6', alpha: expect.closeTo(.5, 5) }]);
  expect(draw('', 1, deadFade, 0)).toEqual([]);
  const sheet = (key: string) => pack.frames[VANE_PART + '/' + key]!.sheet;
  showSheet(pack, sheet('p1-guard-1'), true);
  expect(draw('tell', 3)).toEqual([{ key: first + 'p3-v5-tell-3', alpha: 1 }]);
  expect(draw('dying', 3)).toEqual([{ key: VANE_PART + '/death-1', alpha: 1 }]);
  showSheet(pack, sheet('p1-guard-1'), false);
  showSheet(pack, sheet('p3-guard-1'), true);
  expect(draw('tell', 3)).toEqual([{ key: VANE_PART + '/p3-v5-tell-1', alpha: 1 }]);
  expect(draw('dying', 3)).toEqual([{ key: first + 'death-6', alpha: 1 }]);
  holdGroup(pack, VANE_PART);
  expect(draw('tell', 3, 59)).toEqual([{ key: VANE_PART + '/p3-v5-tell-4', alpha: 1 }]);
});
