import { describe, expect, it } from 'vitest';
import { views, settingNumber } from '../../../src/data/index';
import { isShot } from '../../../src/scenes/level/footprint';
import { drawnAt, shotFacts } from '../../../src/world/effects/shots';
import { solarOrb, solarPause } from '../../../src/world/effects/solar-orb';
import { FLAG } from '../../../src/world/sheets/words';
import { elites } from '../../../src/sim/enemies/elites/index';
import { makeEliteBed, runOut, start } from '../../sim/enemies/elites/bed';
import { item, recorder } from '../marks/raster';

const card = 'Sunburst Split-Orb, Sun-Priestess';
const sizes = views.eliteAttacks.cards[card].numbers;
// Isolate the solid geometry from the shared shadow and tail passes.
const flight = {
  drawnAt, layShadow() {}, layTail() {}, heldBack: () => 0,
  lineWidths: () => ({ bright: 0.02, dark: 0.03 }),
};

describe('Sunburst Split-Orb', () => {
  it('fades at the stop if the way out closed during flight', () => {
    const bed = makeEliteBed('Sun-Priestess', true, true);
    bed.rider(sizes.range_L!, 0);
    const at = start(bed, card);
    const stop = bed.hazards()[0]!.endAt;
    bed.out = () => false;
    expect(runOut(bed, at).laid).toHaveLength(1);
    expect(bed.asked.at(-1)?.tick).toBe(stop);
    expect(bed.asked.at(-1)?.laid).toHaveLength(4);
    expect(bed.hits).toEqual([]);
  });

  it.each(['tell', 'live', 'finish'])('leaves the wall-side diagonal safe through %s', phase => {
    const bed = makeEliteBed('Sun-Priestess', true, true);
    bed.state.field.solids = [{ id: 1, class: 'wall', shape: { kind: 'circle', x: 3, y: 2, r: .5 } }];
    bed.rider(sizes.range_L!, 0);
    start(bed, card);
    bed.step(bed.hazards()[0]!.endAt - bed.state.clock.tick);
    const rays = bed.hazards();
    expect(rays).toHaveLength(4);
    expect(rays.some(h => h.shape.kind === 'capsule' && Math.abs(h.shape.y1 - 1.4) < .001)).toBe(true);
    const ray = rays[0]!;
    const warning = ray.liveAt - bed.state.clock.tick;
    if (phase !== 'tell') for (let i = 1; i <= warning; i++) {
      const t = i / warning;
      bed.rider(sizes.range_L! * (1 - t) + 4 * t, t);
      bed.step();
    }
    if (phase === 'finish') bed.step(ray.endAt - bed.state.clock.tick);
    else {
      expect(ray.phase).toBe(phase);
      bed.e.hp = 0;
      elites.died!(bed.state, bed.ctx, bed.e, bed.host, null);
      bed.leave();
      expect(bed.bag().later).toEqual([]);
    }
    expect(bed.hazards().filter(h => h.phase !== 'spent')).toEqual([]);
    expect(bed.hits).toEqual([]);
  });

  it.each([false, true])('holds one sun for the real split group, veteran=%s', veteran => {
    const bed = makeEliteBed('Sun-Priestess', false, veteran);
    bed.rider(sizes.range_L!, 0);
    const at = start(bed, card);
    expect(bed.hazards().map(solarPause).filter(Boolean)).toHaveLength(0);
    const bodies = new Map<number, string>();
    let held = 0;
    runOut(bed, at, () => {
      const hazards = bed.hazards();
      const pauses = hazards.map(solarPause).filter(p => p !== null);
      if (pauses.length) {
        expect(pauses).toHaveLength(1);
        expect(pauses[0]!.x).toBeCloseTo(sizes.travel_L!);
        expect(pauses[0]!.cross).toBe(veteran);
        if (!held) {
          const { parts, sink } = recorder();
          const sun = item('shot', { ...pauses[0]!, card, form: 'tell', t: .9, flags: veteran ? FLAG.veteran : 0 });
          solarOrb(sun, sink, null, flight);
          expect(parts.filter(p => p.shape === 'box')).toHaveLength(veteran ? 4 : 2);
        }
        expect(hazards.some(isShot)).toBe(false);
        held++;
      }
      for (const h of hazards) {
        const s = h.shape;
        if (!isShot(h) || s.kind !== 'capsule' || bodies.has(h.id)) continue;
        const shot = item('shot', { card: h.card, form: h.phase, size: s.r, x: s.x1, y: s.y1, x2: s.x0, y2: s.y0 });
        const { sink, parts } = recorder();
        expect(solarOrb(shot, { ...sink, markPalette: 'red_green' }, shotFacts(shot), flight)).toBe(true);
        expect(parts[0]!.colour).toBe(0x0a1633);
        expect(parts[1]!.colour).toBe(0xa6e9ff);
        expect(parts[0]!.y).toBeCloseTo(shot.y - settingNumber('shot_flight_height_L'));
        bodies.set(h.id, parts[0]!.shape);
      }
    });
    expect(held).toBe(bed.ctx.ticks(sizes.pause_s!));
    expect([...bodies.values()]).toEqual(['disc', ...Array(veteran ? 4 : 2).fill('box')]);
  });

  it('opens once across the actual split bearing and leaves other shots alone', () => {
    const sun = item('shot', { card, form: 'tell', angle: Math.PI / 2, size: sizes.shot_L! / 2 });
    const keys = [0, 0.5, 0.9].map(t => {
      const { parts, sink } = recorder();
      solarOrb({ ...sun, t }, sink, null, flight);
      return parts;
    });
    expect(keys.map(k => k.filter(p => p.shape === 'box').length)).toEqual([0, 2, 2]);
    const pair = keys[2]!.slice(-2);
    expect(pair[0]!.y).toBeLessThan(pair[1]!.y);
    expect(pair[0]!.x).toBeCloseTo(pair[1]!.x);
    const { sink, parts } = recorder();
    expect(solarOrb({ ...sun, card: 'Solar Standard, Sun-Priestess' }, sink, null, flight)).toBe(false);
    expect(parts).toHaveLength(0);
  });
});
