import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem, type PictureSink } from '../../../src/scenes/level/table';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { burstLA4 } from '../../../src/world/bodies/burst-la4';
import { recorder as raster } from '../marks/raster';

it('keeps Scarab debris compact through flight, then fades the landed pieces in place', () => {
  const h = .81;
  function draw(t: number, fade: number, tough: boolean) {
    const { sink, parts } = raster();
    burstLA4(sink, 3, -2, h, t, fade, tough);
    return parts;
  }
  for (const tough of [false, true]) {
    const landed = draw(1, 1, tough);
    expect(landed.some(p => p.colour === (tough ? 0xffffff : 0xff9a24))).toBe(true);
    expect(draw(0, 1, tough)).not.toEqual(landed);
    for (let i = 0; i <= 16; i++) {
      for (const p of draw(i/16, 1, tough)) {
        const radius = p.shape === 'disc' ? Math.max(p.sx, p.sy) : Math.hypot(p.sx, p.sy)/2;
        expect(Math.hypot(p.x - 3, p.y + 2) + radius).toBeLessThan(.7*h);
      }
    }
    expect(draw(1, .35, tough)).toEqual(landed.map(p => ({ ...p, alpha: .35 })));
    expect(draw(1, 0, tough)).toHaveLength(0);
  }
});

it('breaks a regular Cinder Scarab into four shell cuts during Lit Fuse, then leaves smoke', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, VIEW_OF_ONE, 'LA4.3');
  const { state, ctx } = bed, scene = new SceneModel();
  const bug = bed.put(bodyId(ctx.data, 'LA4', 'Cinder Scarab'), 'regular',
    { x: state.rider.pos.x - 2, y: state.rider.pos.y });
  const step = (n = 1) => bed.step(n, () => scene.tick(state, bed.events.splice(0)));
  const draw = () => {
    const row = scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === bug.id)!;
    expect(row.card).toBe('Lit Fuse, Sapper');
    const cuts: Parameters<NonNullable<PictureSink['part']>>[] = [];
    const sink: PictureSink = { ...recorder().sink, now: state.clock.tick, part: (...args) => { cuts.push(args); } };
    layItem(row, sink, undefined, false, state);
    return cuts;
  };
  for (let i = 0; i < ctx.ticks(6) && !bug.act; i++) step();
  step(bug.act!.until - state.clock.tick);
  const blast = state.departed.find(d => d.enemyId === bug.id)!.blast!;
  expect(draw()).toHaveLength(0);
  step(2);
  const shards = draw();
  expect(shards).toHaveLength(4);
  expect(new Set(shards.map(c => c[8])).size).toBe(4);
  for (const [key,x,y,w,h,,,alpha,ax,ay,,x0,y0,x1,y1] of shards) {
    expect(key).toBe('field-la4/enemy_la4_cinder_scarab');
    expect(alpha).toBe(1);
    expect((ax! + (x0-x)/w)*192).toBeGreaterThan(40);
    expect((ax! + (x1-x)/w)*192).toBeLessThan(172);
    expect((ay! + (y0-y)/h)*174).toBeGreaterThan(57);
    expect((ay! + (y1-y)/h)*174).toBeLessThan(124);
  }
  step(blast.recoverUntil - state.clock.tick - 1);
  expect(draw()).toHaveLength(0);
});
