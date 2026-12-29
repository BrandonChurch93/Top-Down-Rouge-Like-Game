import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { settingNumber } from '../../../src/data';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { BATTLEMENT, battlementTimes } from '../../../src/world/bodies/battlement';
import { keepBattlementFallback } from '../../../src/world/bodies/keep-battlement';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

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
