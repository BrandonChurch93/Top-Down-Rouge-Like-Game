import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { settingNumber } from '../../../src/data';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { lookFor } from '../../../src/world/index';
import { BATTLEMENT, battlementTimes } from '../../../src/world/bodies/battlement';
import { keepBattlementFallback } from '../../../src/world/bodies/keep-battlement';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('resumes a mirrored Gargoyle swoop on the required sheet until command arrives', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const root = BATTLEMENT.part + '/', first = 'first-la1/' + root, command = 'command-la1/' + root;
  const base = pack.frames[command+'move-1']!;
  const shadow = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames[SHADOW_FRAME];
  const resident = { ...pack, frames: { [first+'move-1']: { ...base, sheet: 0 },
    [first+'swoop-tell-2']: { ...pack.frames[command+'swoop-tell-2']!, sheet: 0 }, [SHADOW_FRAME]: shadow } };
  hold(resident);
  onTestFinished(() => drop(resident));
  const tell = ticksOf(battlementTimes().tellS.swoop);
  const draw = (now: number) => {
    const { pictures, sink } = recorder();
    const paint = lookFor('enemy', BATTLEMENT.id, 'boss');
    expect(paint).not.toBeNull();
    paint!(item('enemy', { look: BATTLEMENT.id, form: 'boss', x: 2, y: 3, facing: -1,
      size: settingNumber('enemy_boss_body_radius_L'), card: 'S1', state: now < tell ? 'tell' : 'strike',
      stateSince: now < tell ? 0 : tell, until: now < tell ? tell : tell+12 }), { ...sink, now });
    return pictures;
  };
  const climb = draw(0);
  expect(climb[0]).toMatchObject({ frame: SHADOW_FRAME, x: 2, y: 3 });
  expect(climb[1]?.frame).toBe(first+'swoop-tell-2');
  expect(climb.at(-1)!.y).toBeLessThan(3);
  expect(draw(Math.ceil(tell/2)).map(p => p.frame)).toEqual([SHADOW_FRAME]);
  expect(draw(tell-1).at(-1)!.alpha).toBeLessThan(1);
  expect(draw(tell).at(-1)).toMatchObject({ frame: first+'move-1', x: 2, y: 3, alpha: 1,
    sx: -base.wL, sy: base.hL, ax: base.ax, ay: base.ay });
  const ready = { ...pack, frames: { [command+'move-1']: base,
    [command+'swoop-strike-1']: pack.frames[command+'swoop-strike-1']! } };
  hold(ready);
  onTestFinished(() => drop(ready));
  expect(draw(tell).at(-1)).toMatchObject({ frame: command+'swoop-strike-1', x: 2, y: 3 });
});

it('keeps the Gargoyle shadow through the climb and lands a mirrored dive without the dedicated sheet', () => {
  const read = (land: string): PackJson => JSON.parse(readFileSync('public/assets/'+land+'/pack.json', 'utf8'));
  const native = read('la1'), root = BATTLEMENT.part+'/', prefix = 'command-la1/'+root;
  const keys = ['move-1','move-3','block','swoop-tell-2','swoop-strike-1','drop-tell-1',
    'drop-strike-1','call-tell-3','call-strike-1','death-4'];
  const frames = Object.fromEntries(keys.map(k => [prefix+k, native.frames[root+k]!]));
  const backup = { ...native, frames: { ...frames, [SHADOW_FRAME]: read('common').frames[SHADOW_FRAME]! } };
  hold(backup);
  onTestFinished(() => drop(backup));
  const paint = keepBattlementFallback(BATTLEMENT.id, 'boss')!;
  const clock = battlementTimes(), tell = ticksOf(clock.tellS.swoop);
  const draw = (state: string, now: number, card = 'S1', deadAt?: number) => {
    const { pictures, sink } = recorder();
    paint(item('enemy', { look: BATTLEMENT.id, form: 'boss', x: 2, y: 3, facing: -1,
      size: settingNumber('enemy_boss_body_radius_L'), state, card, deadAt,
      stateSince: state === 'tell' ? 0 : tell, until: state === 'tell' ? tell : tell+12 }), { ...sink, now });
    return pictures;
  };
  const climb = draw('tell', 0);
  expect(climb.map(p => p.frame)).toEqual([SHADOW_FRAME, prefix+'block', prefix+'swoop-tell-2']);
  expect(climb[1]!.x).toBeGreaterThan(2);
  const spot = draw('tell', Math.ceil(tell/2));
  expect(spot.map(p => p.frame)).toEqual([SHADOW_FRAME]);
  expect(spot[0]!.sx).toBeLessThan(climb[0]!.sx);
  expect(draw('tell', tell-1).at(-1)!.alpha).toBeLessThan(1);
  const dive = draw('strike', tell);
  const f = native.frames[root+'swoop-strike-1']!;
  expect(dive).toHaveLength(2);
  expect(dive[1]).toMatchObject({ frame: prefix+'swoop-strike-1', x: 2, y: 3, alpha: 1,
    sx: -f.wL, sy: f.hL, ax: f.ax, ay: f.ay });
  expect(draw('strike', tell, 'S2').map(p => p.frame)).toEqual([SHADOW_FRAME, prefix+'drop-strike-1']);
  expect(draw('strike', tell+clock.big.deathHitstop, 'S1', tell).at(-1)?.frame).toBe(prefix+'death-4');
});
