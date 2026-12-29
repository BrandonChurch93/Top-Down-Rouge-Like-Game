import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import '../../../src/world';
import { STANDARD_PART } from '../../../src/world/bodies/big/standard';
import { WARCHIEF_PART, warchiefBody } from '../../../src/world/bodies/big/warchief';
import { keepWarchiefFallback } from '../../../src/world/bodies/keep-warchief';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('paints the first Warchief warning from the required sheet before command or native arrival', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const body = warchiefBody(), native = WARCHIEF_PART + '/', first = 'first-la1/' + native;
  const call = body.clips.attacks.find(a => a.prefix === 'call')!;
  const required = { ...pack, frames: {
    ...Object.fromEntries(Object.entries(pack.frames).filter(([k]) => k.startsWith(STANDARD_PART + '/'))),
    ...Object.fromEntries(['rest-1', 'call-tell-3'].map(k =>
      [first + k, { ...pack.frames[native + k]!, baked: true }])),
  } };
  hold(required);
  try {
    const draw = (now: number, state = 'tell', card = 'W1') => {
      const rec = recorder();
      keepWarchiefFallback(body.id, 'boss')!(item('enemy', {
        look: body.id, form: 'boss', x: 2, y: 3, facing: -1, size: body.radiusL,
        state, card, stateSince: 100, until: 100 + call.tell.ticks,
      }), { ...rec.sink, now });
      if (card === 'W2') expect(rec.pictures.some(p => p.frame.startsWith(STANDARD_PART + '/stand-'))).toBe(true);
      return rec.pictures.find(p => p.frame.includes(native) && !p.frame.includes('/edge-'))!;
    };
    const cut = pack.frames[native + 'call-tell-3']!;
    const warning = draw(100);
    expect(warning).toMatchObject({ frame: first + 'call-tell-3', x: 2, y: 3, sx: -cut.wL, ax: cut.ax, ay: cut.ay });
    expect(draw(100 + call.tell.ticks - 1).rot).not.toBe(warning.rot);
    expect(draw(100, 'recovery').frame).toBe(first + 'rest-1');
    expect(draw(100, 'tell', 'W2').frame).toBe(first + 'rest-1');
    hold(pack, ['keep-command']);
    expect(draw(100).frame).toBe('command-la1/' + native + 'call-tell-3');
    hold(pack, [WARCHIEF_PART]);
    expect(draw(100).frame).toBe(native + 'call-tell-1');
  } finally { drop(required); drop(pack); }
});

it('keeps the Warchief on the native combat clock with only command cuts and his separate standard', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const native = WARCHIEF_PART + '/', command = 'command-la1/' + native;
  const cuts = ['rest-1', 'move-2', 'call-tell-3', 'call-strike-1', 'roar-strike-1',
    'reave-tell-3', 'reave-strike-1', 'open-1', 'death-3'];
  const resident = { ...pack, frames: {
    ...Object.fromEntries(Object.entries(pack.frames).filter(([k]) => k.startsWith(STANDARD_PART + '/'))),
    ...Object.fromEntries(cuts.map(k => [command + k, { ...pack.frames[native + k]!, baked: true }])),
  } };
  const body = warchiefBody(), look = body.id;
  const call = body.clips.attacks.find(a => a.prefix === 'call')!;
  const { deathHitstop, deathFall } = body.clips.times;
  hold(resident);
  try {
    expect(keepWarchiefFallback(look, 'part')).toBeNull();
    const draw = (card: string, state: string, age: number, span: number, dead = false) => {
      const rec = recorder();
      keepWarchiefFallback(look, 'boss')!(item('enemy', {
        look, form: 'boss', x: 2, y: 3, facing: -1, size: body.radiusL,
        state, card, stateSince: 100, until: 100 + span, deadAt: dead ? 100 : undefined,
      }), { ...rec.sink, now: 100 + age });
      return rec.pictures;
    };
    const release = draw('W1', 'recovery', 0, call.recovery.ticks);
    const f = pack.frames[native + 'call-strike-1']!;
    expect(release).toMatchObject([{ frame: command + 'call-strike-1', x: 2, y: 3, ax: f.ax, ay: f.ay, sx: -f.wL }]);
    expect(draw('W1', 'tell', 0, call.tell.ticks)[0]?.frame).toBe(command + 'call-tell-3');
    expect(draw('W1', 'recovery', call.recovery.ticks - 1, call.recovery.ticks)[0]?.frame).toBe(command + 'rest-1');
    const roar = draw('W2', 'tell', 0, 60);
    expect(roar.some(p => p.frame.startsWith(STANDARD_PART + '/stand-'))).toBe(true);
    expect(roar.at(-1)?.frame).toBe(command + 'roar-strike-1');
    expect(draw('W3', 'tell', 0, 60)[0]?.frame).toBe(command + 'reave-tell-3');
    expect(draw('W3', 'strike', 0, 12)[0]?.frame).toBe(command + 'reave-strike-1');
    expect(draw('', 'rest', deathHitstop, 60, true)[0]?.frame).toBe(command + 'death-3');
    expect(draw('', 'rest', deathHitstop + deathFall, 60, true)).toHaveLength(0);
    hold(pack, [WARCHIEF_PART]);
    expect(draw('W3', 'tell', 0, 60)[0]?.frame).toBe(native + 'reave-tell-1');
  } finally {
    drop(resident);
    drop(pack);
  }
  expect(keepWarchiefFallback(look, 'boss')).toBeNull();
});
