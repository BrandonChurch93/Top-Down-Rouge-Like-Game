import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { HOUNDMASTER_PART, houndmasterBody } from '../../../src/world/bodies/big/houndmaster';
import { keepHoundmasterFallback } from '../../../src/world/bodies/keep-houndmaster';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('keeps the Houndmaster’s two attacks and fall distinct with only six command cuts', () => {
  const native = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const body = houndmasterBody(), prefix = 'command-la1/' + HOUNDMASTER_PART + '/';
  const keys = ['idle-1', 'kennel-tell-4', 'kennel-strike-2', 'lash-tell-4', 'lash-strike-2', 'death-3'];
  const pack: PackJson = { ...native,
    parts: { 'command-la1': { ...native.parts[HOUNDMASTER_PART]!, edge: 'baked' } },
    frames: Object.fromEntries(keys.map(k => [prefix + k, native.frames[HOUNDMASTER_PART + '/' + k]!])),
  };
  expect(keepHoundmasterFallback(body.id, 'namedElite')).toBeNull();
  hold(pack);
  onTestFinished(() => drop(pack));
  const paint = keepHoundmasterFallback(body.id, 'namedElite')!;
  const draw = (card: string, state: string, now: number, until: number) => {
    const rec = recorder();
    paint(item('enemy', { look: body.id, form: 'namedElite', size: body.radiusL, facing: -1,
      x: 3, y: 4, state, card, until, ...(state === 'dying' ? { deadAt: 100 } : {}) }),
      { ...rec.sink, now });
    return rec;
  };
  for (const attack of body.clips.attacks) {
    const card = attack.names[0]!, end = 100 + attack.strike.ticks;
    const tell = draw(card, 'tell', 99, 100);
    expect(tell.pictures[0]?.frame).toBe(prefix + attack.prefix + '-tell-4');
    const strike = prefix + attack.prefix + '-strike-2', f = pack.frames[strike]!;
    const hit = draw(card, 'strike', end - 1, end);
    expect(hit.pictures[0]).toMatchObject({ frame: strike, x: 3, y: 4, sx: -f.wL, ax: f.ax, ay: f.ay });
    expect(hit.parts.some(p => p.shape === 'annulus')).toBe(attack.prefix === 'lash');
    expect(draw(card, 'recover', end, end + attack.recovery.ticks).pictures[0]?.frame).toBe(prefix + 'idle-1');
  }
  expect(draw('', 'dying', 100, 100).pictures[0]?.frame).toBe(prefix + 'death-3');
  expect(draw('', 'dying', 100 + body.clips.death.ticks, 100).pictures).toHaveLength(0);
});
