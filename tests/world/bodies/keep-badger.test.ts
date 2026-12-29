import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { buildData } from '../../../src/sim/contract/data';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { BADGER_PART, badgerBody } from '../../../src/world/bodies/big/badger';
import { STRONGER_PICTURE } from '../../../src/world/bodies/big/big';
import { keepBadgerFallback } from '../../../src/world/bodies/keep-badger';
import { drop, frameInfo, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('keeps the first-sheet Badger planted and mirrors the reload and release before command arrives', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const key = 'first-la1/' + BADGER_PART + '/move-1';
  const command = 'command-la1/' + BADGER_PART + '/lob-strike-1';
  const native = BADGER_PART + '/lob-strike-1';
  const raised = 'first-la1/' + BADGER_PART + '/lob-tell-3';
  const body = badgerBody(), gap = ticksOf(bombardierKit(buildData(), 1).lob.gapS);
  function draw(facing: 1 | -1, now: number, frame = key) {
    const { sink, pictures } = recorder();
    const row = item('enemy', { look: body.id, form: 'boss', card: 'Bo1', state: 'tell',
      stateSince: 0, until: gap * 3, x: 2, y: -3, facing, size: body.radiusL });
    const paint = keepBadgerFallback(row.look, row.form);
    expect(paint).not.toBeNull();
    paint!(row, { ...sink, now });
    const f = frameInfo(frame)!;
    const picture = pictures.find(p => p.frame === frame)!;
    expect(picture).toMatchObject({ x: 2, y: -3, sx: facing * f.wL, ax: f.ax, ay: f.ay });
    return picture.rot;
  }
  hold(pack, []);
  try {
    expect(frameInfo(command)).toBeNull();
    expect(frameInfo(native)).toBeNull();
    const loaded = draw(1, gap - 1, raised), release = draw(1, gap);
    expect(loaded).toBeLessThan(0);
    expect(release).toBeGreaterThan(0);
    expect(draw(-1, gap)).toBeCloseTo(-release);
    holdGroup(pack, pack.sheets[pack.frames[command]!.sheet]!.group!);
    expect(draw(1, gap, command)).toBeCloseTo(release);
    holdGroup(pack, BADGER_PART);
    expect(draw(1, gap, native)).toBeCloseTo(release);
  } finally { drop(pack); }
});

it('holds and releases each Powder-Badger keg on its own tick until the native sheet arrives', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const prefix = 'command-la1/' + BADGER_PART + '/';
  const keys = ['move-1', 'lob-tell-3', 'lob-strike-1', 'roll-tell-3', 'roll-strike-1',
    'ring-tell-3', 'barrel-tell-1', 'barrel-run-1', 'death-3'];
  const frames = Object.fromEntries(keys.map(k => [prefix + k, pack.frames[BADGER_PART + '/' + k]!]));
  const command = { ...pack, frames };
  const body = badgerBody(), kit = bombardierKit(buildData(), 1);
  const wind = ticksOf(kit.lob.windupS), gap = ticksOf(kit.lob.gapS);
  const draw = (card: string, state: string, now: number, until: number, key: string, since = 0) => {
    const { sink, pictures } = recorder();
    const row = item('enemy', { look: body.id, form: 'boss', picture: STRONGER_PICTURE, card, state,
      stateSince: since, until, x: 2, y: -3, facing: -1, size: body.radiusL, speed: 1,
      deadAt: state === 'dead' ? 0 : undefined });
    keepBadgerFallback(row.look, row.form)!(row, { ...sink, now });
    const f = frameInfo(key)!;
    expect(pictures.filter(p => p.frame.startsWith(prefix) || p.frame.startsWith(BADGER_PART + '/'))
      .map(p => p.frame)).toContain(key);
    expect(pictures.find(p => p.frame === key)).toMatchObject({ x: 2, y: -3, sx: -f.wL, ax: f.ax, ay: f.ay });
  };
  hold(command);
  try {
    expect(keepBadgerFallback(body.id, 'giant')).toBeNull();
    draw('Bo1', 'windup', wind - 1, wind, prefix + 'lob-tell-3');
    for (let n = 0; n < kit.lob.count; n++) {
      const release = wind + n * gap, end = wind + ticksOf(kit.lob.tellS);
      if (n) draw('Bo1', 'tell', release - 1, end, prefix + 'lob-tell-3', wind);
      draw('Bo1', 'tell', release, end, prefix + 'lob-strike-1', wind);
    }
    const set = ticksOf(kit.barrel.windupS), burst = ticksOf(kit.barrel.tellS);
    draw('Bo4', 'tell', set - 1, burst, prefix + 'barrel-tell-1');
    draw('Bo4', 'tell', set, burst, prefix + 'barrel-run-1');
    draw('', 'dead', body.clips.times.deathHitstop, 0, prefix + 'death-3');
    holdGroup(pack, BADGER_PART);
    draw('Bo1', 'windup', 0, wind, BADGER_PART + '/lob-tell-1');
  } finally { drop(command); drop(pack); }
  expect(keepBadgerFallback(body.id, 'boss')).toBeNull();
});
