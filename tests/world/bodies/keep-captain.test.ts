import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { captainBody, CAPTAIN_PART } from '../../../src/world/bodies/big/captain';
import { keepCaptainFallback } from '../../../src/world/bodies/keep-captain';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('keeps the Captain’s warning, hit and release on the rescue cuts without his combat sheet', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const body = captainBody(), prefix = 'rescue-la1/' + CAPTAIN_PART + '/';
  const fallback = () => keepCaptainFallback(body.id, 'namedElite');
  expect(fallback()).toBeNull();
  hold(pack, ['keep-rescue']);
  onTestFinished(() => drop(pack));
  expect(frameInfo(CAPTAIN_PART + '/idle-1')).toBeNull();
  expect(keepCaptainFallback(body.id, 'elite')).toBeNull();
  expect(keepCaptainFallback('enemy_la1_houndmaster', 'namedElite')).toBeNull();
  const paint = fallback()!;
  const draw = (state: string, card: string, now: number, flags = 0) => {
    const rec = recorder(), hits: string[] = [];
    paint(item('enemy', { look: body.id, form: 'namedElite', size: body.radiusL, facing: -1,
      x: 3, y: 4, state, card, flags, until: 101, hitAt: 100 }),
    { ...rec.sink, now, shapeOf: name => { hits.push(name); } });
    return { cut: rec.pictures.find(p => p.frame.startsWith(prefix)), hits };
  };
  for (const attack of body.clips.attacks) {
    const card = attack.names[0]!, tell = attack.prefix + '-tell-4';
    const original = pack.frames[CAPTAIN_PART + '/' + tell]!;
    expect(frameInfo(prefix + tell)?.baked).toBe(true);
    const { cut, hits } = draw('tell', card, 100, FLAG.flash);
    expect(cut).toMatchObject({ frame: prefix + tell, x: 3, y: 4,
      sx: -original.wL, ax: original.ax, ay: original.ay });
    expect(hits).toContain(prefix + tell);
    expect(draw('tell', card, 100.9, FLAG.stunned)).toEqual(draw('tell', card, 100, FLAG.stunned));
    expect(draw('strike', card, 100).cut?.frame).toBe(prefix + attack.prefix + '-strike-1');
    expect(draw('recover', card, 100).cut?.frame).toBe(prefix + 'idle-1');
  }
  drop(pack);
  expect(fallback()).toBeNull();
});
