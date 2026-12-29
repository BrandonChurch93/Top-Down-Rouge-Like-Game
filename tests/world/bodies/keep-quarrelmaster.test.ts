import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { frameInfo } from '../../../src/world/index';
import { attackOf } from '../../../src/world/bodies/big/big';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../src/world/bodies/big/quarrelmaster';
import { keepQuarrelmasterFallback } from '../../../src/world/bodies/keep-quarrelmaster';
import { drop, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from '../marks/raster';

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
