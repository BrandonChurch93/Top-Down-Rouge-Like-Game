import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { frameInfo, lookFor } from '../../../src/world/index';
import { attackOf } from '../../../src/world/bodies/big/big';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../src/world/bodies/big/quarrelmaster';
import { keepQuarrelmasterFallback } from '../../../src/world/bodies/keep-quarrelmaster';
import { drop, hold, holdGroup, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from '../marks/raster';

it('plants the resumed Quarrelmaster and aims the first bow until command arrives', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const body = quarrelmasterBody(), fan = attackOf(body.clips, 'fan')!;
  const part = QUARRELMASTER_PART + '/', first = 'first-la1/' + part;
  showSheet(pack, 0, true);
  onTestFinished(() => drop(pack));
  const tell = fan.tell.ticks, end = tell + fan.strike.ticks;
  function draw(now: number, angle: number) {
    const { sink } = recorder(.01, now);
    const cuts: { key: string; x: number; y: number; width: number; rot: number }[] = [];
    sink.picture = (key, x, y, width, _height, rot) => {
      if (key.includes(part) && !key.includes('/edge-')) cuts.push({ key, x, y, width, rot });
    };
    lookFor('enemy', body.id, 'boss')!(item('enemy', { look: body.id, form: 'boss', card: 'M1',
      x: 2, y: 3, facing: -1, angle, size: body.radiusL, state: 'strike', stateSince: tell, until: end }), sink);
    return cuts;
  }
  const level = draw(tell, Math.PI), down = draw(tell, Math.PI / 2);
  expect(down.map(p => p.key)).toEqual([first + 'brace-1', first + 'bowdown-1']);
  expect(level.map(p => p.key)).toEqual(['brace-1', 'bow-1', 'hood-1'].map(k => first + k));
  expect(down[0]).toMatchObject({ x: 2, y: 3 });
  expect(down.every(p => p.width < 0)).toBe(true);
  expect(draw(end - 1, Math.PI)[1]!.rot).toBeGreaterThan(level[1]!.rot);
  holdGroup(pack, 'keep-command');
  expect(draw(tell, Math.PI / 2)).toEqual(down.map(p => ({ ...p, key: p.key.replace('first-la1/', 'command-la1/') })));
});

it('keeps the Quarrelmaster armed through Fan Volley, then drops the bow layer on death', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const body = quarrelmasterBody(), fan = attackOf(body.clips, 'fan')!;
  const part = QUARRELMASTER_PART + '/', prefix = 'command-la1/' + part;
  const cuts = ['brace-1', 'hood-1', 'bow-1', 'bow-3', 'bowdown-1', 'rest-1', 'open-1', 'death-3'];
  const atlas = { ...pack, frames: Object.fromEntries(cuts.map(k =>
    [prefix + k, pack.frames[prefix + k] ?? pack.frames[part + k]!])) };
  const lookup = () => keepQuarrelmasterFallback(body.id, 'boss');
  expect(lookup()).toBeNull();
  hold(atlas);
  expect(frameInfo(prefix + 'bow-1')).not.toBeNull();
  onTestFinished(() => { drop(atlas); drop(pack); });
  expect(keepQuarrelmasterFallback(body.id, 'regular')).toBeNull();
  const tell = fan.tell.ticks, fire = fan.strike.ticks;
  function draw(now: number, angle: number, deadAt?: number) {
    const { sink } = recorder(.01, now);
    const pictures: { key: string; x: number; y: number; rot: number }[] = [];
    sink.picture = (key, x, y, _w, _h, rot) => {
      if (key.includes(part) && !key.includes('/edge-')) pictures.push({ key, x, y, rot });
    };
    lookup()!(item('enemy', { look: body.id, form: 'boss', card: 'M1', angle, size: body.radiusL,
      state: now < tell ? 'tell' : 'strike', stateSince: now < tell ? 0 : tell,
      until: now < tell ? tell : tell + fire, deadAt }), sink);
    return pictures;
  }
  const aimed = draw(tell - 1, 0), release = draw(tell, 0);
  expect(release.map(p => p.key)).toEqual(['brace-1', 'bow-1', 'hood-1'].map(k => prefix + k));
  expect(release[1]!.rot).toBeCloseTo(aimed[1]!.rot);
  expect(draw(tell + fire - 1, 0)[1]!.rot).toBeLessThan(release[1]!.rot);
  expect(draw(tell, Math.PI/2).map(p => p.key)).toEqual([prefix + 'brace-1', prefix + 'bowdown-1']);
  expect(draw(tell + body.clips.times.deathHitstop, 0, tell).map(p => p.key)).toEqual([prefix + 'death-3']);
  holdGroup(pack, QUARRELMASTER_PART);
  const full = draw(tell, 0);
  expect(full[1]).toEqual({ ...release[1], key: part + 'bow-1' });
  drop(pack);
  drop(atlas);
  expect(lookup()).toBeNull();
}, 30000);
