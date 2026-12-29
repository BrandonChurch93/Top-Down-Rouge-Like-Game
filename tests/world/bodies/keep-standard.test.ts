import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import '../../../src/world';
import { STANDARD_PART, standardBody } from '../../../src/world/bodies/big/standard';
import { WARCHIEF_PART, warchiefBody } from '../../../src/world/bodies/big/warchief';
import { keepStandardFallback } from '../../../src/world/bodies/keep-standard';
import { keepWarchiefFallback } from '../../../src/world/bodies/keep-warchief';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('keeps a single painted standard on the ground and in either Warchief’s fist before its own sheet arrives', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const pole = standardBody(STANDARD_PART), chief = warchiefBody();
  const base = STANDARD_PART + '/', first = 'first-la1/' + base;
  const cuts = ['stand-1', 'lie-1', 'dreadstand-1', 'dreadlie-1'].map(k => base + k);
  cuts.push(WARCHIEF_PART + '/rest-1');
  const required = { ...pack, frames: Object.fromEntries(cuts.map(k =>
    ['first-la1/' + k, { ...pack.frames[k]!, baked: true }])) };
  hold(required);
  try {
    const draw = (how: 'planted' | 'lie' | 'held', picture: number, now: number) => {
      const rec = recorder(), sink = { ...rec.sink, now };
      const at = { look: chief.id, x: 3, y: 4, picture, facing: -1 as const };
      keepStandardFallback(chief.id, 'part')!(item('enemy', { ...at, form: 'part', size: pole.radiusL,
        stand: { how, since: 0, fall: 1 } }), sink);
      if (how === 'held') {
        expect(rec.pictures).toHaveLength(0);
        keepWarchiefFallback(chief.id, 'boss')!(item('enemy', { ...at, form: 'boss', size: chief.radiusL,
          state: 'tell', card: 'W2', stateSince: now - 5, until: now + 45 }), sink);
      }
      return rec.pictures.filter(p => p.frame.includes(base) && !p.frame.includes('/edge-'));
    };
    expect(draw('planted', 1, 30)).toMatchObject([{ frame: first + 'stand-1', x: 3 - pole.radiusL }]);
    expect(draw('lie', 1, 40)).toMatchObject([{ frame: first + 'lie-1', x: 3 + pole.radiusL }]);
    expect(draw('planted', 2, 50)).toMatchObject([{ frame: first + 'dreadstand-1' }]);
    expect(draw('lie', 2, 60)).toMatchObject([{ frame: first + 'dreadlie-1' }]);
    expect(draw('held', 2, 70)).toMatchObject([{ frame: first + 'dreadstand-1' }]);
    hold(pack, [WARCHIEF_PART]);
    expect(draw('held', 2, 80)).toMatchObject([{ frame: first + 'dreadstand-1' }]);
    hold(pack, [STANDARD_PART]);
    expect(draw('held', 2, 90)).toMatchObject([{ frame: expect.stringMatching(/^body-la1-warchief-standard\/dreadstand-/) }]);
  } finally { drop(required); drop(pack); }
});
