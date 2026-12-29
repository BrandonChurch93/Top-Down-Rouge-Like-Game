import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { deathTicks } from '../../../src/world/bodies/big/big';
import { FOX_PART, foxBody, saddlesOf } from '../../../src/world/bodies/big/fox';
import { keepFoxFallback } from '../../../src/world/bodies/keep-fox';
import { drop, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('rides the required Fox saddle on cold Resume until the command sheet can take over', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  hold(pack, []);
  onTestFinished(() => drop(pack));
  const fox = foxBody();
  const draw = (state: string, card = '', facing: 1 | -1 = -1) => {
    const rec = recorder();
    keepFoxFallback(fox.id, 'boss')!(item('enemy', { look: fox.id, form: 'boss', size: fox.radiusL,
      x: 2, y: 3, facing, state, card, stateSince: 923, until: 983 }), { ...rec.sink, now: 938 });
    return rec.pictures.filter(p => p.frame.includes(FOX_PART));
  };
  const prefix = 'first-la1/' + FOX_PART + '/';
  const ride = [prefix + 'move-1', prefix + 'rider-ride-1'];
  const entry = draw('entry');
  expect(entry.map(p => p.frame)).toEqual(ride);
  expect(entry[0]).toMatchObject({ x: 2, y: 3, sx: -pack.frames[prefix + 'move-1']!.wL });
  const stretch = entry[0]!.sy / pack.frames[prefix + 'move-1']!.hL;
  expect(Math.hypot(entry[1]!.x - 2, entry[1]!.y - 3)).toBeCloseTo(saddlesOf(FOX_PART).down['move-1']! * stretch, 6);
  expect(draw('tell', 'R2', 1).map(p => Math.sign(p.sx))).toEqual([-1, -1]);
  expect(draw('tell', 'R3').map(p => p.frame)).toEqual([prefix + 'gore-tell-3']);
  expect(draw('strike', 'R3').map(p => p.frame)).toEqual(ride);
  holdGroup(pack, 'keep-command');
  expect(draw('tell', 'R2').map(p => p.frame)).toEqual(['move-1', 'rider-knife-tell-3']
    .map(k => 'command-la1/' + FOX_PART + '/' + k));
});

it('keeps the Fox on the command saddle through rear throws, Gore contact and the final fall', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const keys = ['move-1', 'rider-ride-1', 'rider-knife-tell-3', 'rider-knife-strike-1',
    'rider-caltrop-tell-3', 'rider-caltrop-strike-1', 'gore-tell-3', 'gore-strike-1', 'open-1', 'death-4'];
  const prefix = 'command-la1/' + FOX_PART + '/';
  const native = (key: string) => pack.frames[FOX_PART + '/' + key]!;
  const mock: PackJson = { ...pack,
    parts: { 'command-la1': { ...pack.parts[FOX_PART]!, edge: 'baked' } },
    frames: Object.fromEntries(keys.map(key => [prefix + key, native(key)])) };
  const fox = foxBody();
  expect(keepFoxFallback(fox.id, 'boss')).toBeNull();
  hold(mock);
  onTestFinished(() => drop(mock));
  expect(keepFoxFallback(fox.id, 'giant')).toBeNull();
  const paint = keepFoxFallback(fox.id, 'boss')!;
  const draw = (state: string, card: string, now = 100, flags = 0, deadAt?: number) => {
    const rec = recorder();
    paint(item('enemy', { look: fox.id, form: 'boss', size: fox.radiusL, x: 2, y: 3, facing: 1,
      state, card, stateSince: 100, until: 130, flags, deadAt }), { ...rec.sink, now });
    return rec.pictures.filter(p => p.frame.startsWith(prefix));
  };
  const names = (cuts: ReturnType<typeof draw>) => cuts.map(c => c.frame.slice(prefix.length));
  const knife = draw('tell', 'R2', 100, FLAG.stunned);
  expect(names(knife)).toEqual(['move-1', 'rider-knife-tell-3']);
  expect(draw('tell', 'R2', 100.8, FLAG.stunned)).toEqual(knife);
  const rider = native('rider-knife-tell-3');
  expect(knife[1]).toMatchObject({ sx: -rider.wL, ax: rider.ax, ay: rider.ay });
  expect(Math.hypot(knife[1]!.x - 2, knife[1]!.y - 3)).toBeCloseTo(saddlesOf(FOX_PART).down['move-1']!, 6);
  expect(names(draw('strike', 'R2'))).toEqual(['move-1', 'rider-knife-strike-1']);
  expect(names(draw('tell', 'R1'))).toEqual(['move-1', 'rider-caltrop-tell-3']);
  expect(names(draw('spilled', 'R1'))).toEqual(['move-1', 'rider-caltrop-strike-1']);
  expect(names(draw('spilled', 'R1', 129))).toEqual(['move-1', 'rider-ride-1']);
  expect(names(draw('tell', 'R3'))).toEqual(['gore-tell-3']);
  expect(names(draw('strike', 'R3'))).toEqual(['gore-strike-1']);
  expect(names(draw('opening', 'R3', 100, FLAG.open, 100))).toEqual(['open-1']);
  expect(names(draw('opening', 'R3', 100 + fox.clips.times.deathHitstop, FLAG.open, 100))).toEqual(['death-4']);
  expect(draw('opening', 'R3', 100 + deathTicks(fox.clips), FLAG.open, 100)).toEqual([]);
  drop(mock);
  expect(keepFoxFallback(fox.id, 'boss')).toBeNull();
});
