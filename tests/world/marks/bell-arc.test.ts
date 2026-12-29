import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { bellArc } from '../../../src/world/marks/bell-arc';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { makeEliteBed, runOut, start } from '../../sim/enemies/elites/bed';
import { recorder } from './raster';

it('sends the packed twin rings through both live pulses without moving the crests or entering the safe notch', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const key = 'field-la8/chime_staff', frame = pack.frames[key]!;
  const loaded = { ...pack, frames: { [key]: frame } };
  const bed = makeEliteBed('Chime Caller', false, true);
  bed.rider(3.6, 0);
  const card = start(bed, 'Resonant Chime-Staff, Chime Caller');
  const model = new SceneModel();
  const pulses = new Set<number>();
  hold(loaded);
  try {
    runOut(bed, card, () => {
      const tick = bed.state.clock.tick;
      const h = bed.hazards().find(h => h.phase === 'live');
      if (!h || h.shape.kind !== 'sector') return;
      const s = h.shape, t = (tick - h.liveAt)/(h.endAt - h.liveAt);
      const reply = s.halfAngle < Math.PI/2;
      const distance = s.rOuter * ((reply ? .145 : .21) + .42*(1-(1-t)**2) - .031);
      model.tick(bed.state, []);
      const mark = model.list(bed.state, 0).find(i => i.kind === 'hazard' && i.id === h.id && !i.line && !i.edges)!;
      const bare = recorder(1/96, tick), painted = recorder(1/96, tick);
      let copies = 0;
      const out: PictureSink = { ...painted.sink, part(name, x, y, sx, sy, angle, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
        if (name !== key) throw new Error(name);
        expect(frame.w*(ax!+(x0-x)/sx)).toBeCloseTo(0);
        expect(frame.w*(ax!+(x1-x)/sx)).toBeCloseTo(54);
        expect(frame.h*(ay!+(y0-y)/sy)).toBeCloseTo(0);
        expect(frame.h*(ay!+(y1-y)/sy)).toBeCloseTo(79);
        expect(Math.hypot(x-s.x, y-s.y)).toBeCloseTo(distance);
        expect(alpha).toBeCloseTo(Math.min(1, 4*(1-t)));
        for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
          const dx = x-s.x + u*Math.cos(angle) - v*Math.sin(angle);
          const dy = y-s.y + u*Math.sin(angle) + v*Math.cos(angle);
          expect(Math.hypot(dx,dy)).toBeLessThan(s.rOuter);
          expect(Math.cos(Math.atan2(dy,dx)-s.dir)).toBeGreaterThan(Math.cos(s.halfAngle));
        }
        copies++;
      } };
      hazard(mark, bare.sink);
      hazard(mark, out);
      expect(copies).toBe(reply ? 2 : 4);
      expect(painted.parts).toEqual(bare.parts.filter(p => p.colour !== 0x0e0c13 && p.colour !== 0xefb75d));
      pulses.add(h.id);
    });
    expect(pulses.size).toBe(2);
    const draw = (loaded: boolean) => {
      const { sink, parts } = recorder();
      const out: PictureSink = loaded ? { ...sink, part() { throw new Error('uncut imprint'); } } : sink;
      bellArc(cutSink(out, lessOf([[1,0,0]]), .001), 0, 0, Math.PI, 2, Math.PI/3, .5);
      return parts;
    };
    expect(draw(true)).toEqual(draw(false));
  } finally { drop(loaded); }
});
