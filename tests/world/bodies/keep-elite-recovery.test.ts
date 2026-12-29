import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { bodyLines, keepEliteFallback } from '../../../src/world/bodies';
import { bodyOfPlan, drawnLengthL, ELITE_CLASS } from '../../../src/world/bodies/plan';
import { drop, frameInfo, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('keeps the elite Crossbowman painted through the fourth Fan Shot windup key without his elite atlas', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const look = 'enemy_la1_brigand_crossbowman';
  const paint = bodyLines().find(line => line.look === look && line.form === 'elite')!.painter(frameInfo);
  const body = item('enemy', { look, form: 'elite', card: 'Fan Shot, elite Skirmisher',
    state: 'tell', until: 101, facing: -1, x: 4, y: 5 });
  const draw = (painter = paint) => {
    const rec = recorder(), rims: string[] = [];
    painter(body, { ...rec.sink, now: 100, shapeOf: name => { rims.push(name); } });
    return { cut: rec.pictures.find(p => p.frame.startsWith('body-la1-')), rims };
  };
  const elite = 'body-la1-brigand-crossbowman-elite/windup-4';
  const regular = 'body-la1-brigand-crossbowman/windup-3';
  expect(draw().cut?.frame).toBe(elite);
  const slot = pack.frames[elite]!.sheet;
  showSheet(pack, slot, false);
  const { cut, rims } = draw();
  const f = frameInfo(regular)!;
  expect(cut).toMatchObject({ frame: regular, x: 4, y: 5, ax: f.ax, ay: f.ay });
  expect(cut!.sx).toBeCloseTo(-f.wL * drawnLengthL(ELITE_CLASS) / drawnLengthL(bodyOfPlan(look).drawnClass));
  expect(new Set(rims)).toEqual(new Set([regular]));
  expect(draw(keepEliteFallback(look)!)).toEqual({ cut, rims });
  showSheet(pack, f.sheet, false);
  expect(keepEliteFallback(look)).toBeNull();
  showSheet(pack, f.sheet, true);
  showSheet(pack, slot, true);
  expect(draw().cut?.frame).toBe(elite);
});
