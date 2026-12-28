import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureBend } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { lordBendLA7 } from '../../../src/world/bodies/lord-la7';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { hold } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { hit, lordBody, lordFixture, own, tick, toGate, warn } from '../../sim/boss/lords/helpers';
import { recorder } from '../marks/raster';

it('keeps the Queen grounded at arrival and both protected gates', () => {
  for (const pack of ['common', 'la7']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = lordFixture({ land: 7 });
  const scene = new SceneModel();
  warn(f);
  const e = lordBody(f);
  for (const phase of [1, 2, 3]) {
    if (phase > 1) toGate(f);
    const step = phase === 1 ? 'warning' : 'break';
    const key = 'field-la7/' + e.body + (phase > 1 ? '_phase' + phase : '');
    const samples = new Map<number, PictureBend>();
    expect(hit(f, 1).dealt).toBe(0);
    let t = 0;
    while (own(f).step === step) {
      scene.tick(f.state, []);
      const q = scene.list(f.state, 1).find(v => v.kind === 'enemy' && v.id === e.id)!;
      const now = f.state.clock.tick;
      const { sink } = recorder(0, now);
      const draw = (patch: Partial<typeof q> = {}, w = 1) =>
        lordBendLA7({ ...q, ...patch }, sink, key, q.x, q.y, w, 1, 0);
      const bend = draw()!;
      expect(bend.from).toBeLessThan(0);
      expect(bend.to).toBeLessThan(bend.from);
      samples.set(t, bend);
      if (!t) {
        expect(draw({}, -1)!.dx).toBeCloseTo(-bend.dx);
        expect(draw({ flags: 0 })).toBeUndefined();
        expect(draw({ flags: q.flags | FLAG.reduceMotion })).toBeUndefined();
        expect(draw({ pale: .6 })).toBeUndefined();
        expect(draw({ state: 'dying' })).toBeUndefined();
        expect(draw({ state: 'strike' })).toBeUndefined();
        expect(draw({ until: now })).toBeUndefined();
        let shadow = false, painted = false;
        sink.picture = (frame, x, y, _w, _h, _rot, _tint, _alpha, _ax, _ay, _add, _cut, motion) => {
          if (frame === SHADOW_FRAME) shadow = x === q.x && y === q.y && !motion;
          if (frame === key) painted = !!motion;
        };
        fieldPainter(q.look)!(q, sink);
        expect({ shadow, painted }).toEqual({ shadow: true, painted: true });
      }
      tick(f);
      t++;
    }
    const at = (s: number) => samples.get(f.ctx.ticks(s))!;
    if (phase === 1) {
      expect(at(.75).dy).toBeGreaterThan(at(1.5).dy);
      expect(at(2.25).dy).toBeGreaterThan(at(1.5).dy);
    } else {
      expect(at(0).dy).toBeGreaterThan(0);
      expect(at(.85).dy).toBeLessThan(0);
      expect(Math.sign(at(1.7).dy)).toBe(phase === 2 ? -1 : 1);
    }
    expect(Math.abs(samples.get(t - 1)!.dy)).toBeLessThan(.002);
  }
});
