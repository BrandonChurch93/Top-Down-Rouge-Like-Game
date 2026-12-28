import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { enter, hazards, lordFixture, own, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { reader, recorder } from './raster';

// The ink admits a rider centre up to .47 L beyond a collision face. Scan
// past the longest printed branch so a full-lane strike cannot pass as a head.
const clearance = .47;
const step = .01;

it.each(['W1', 'W6'])('%s live ground follows the moving collision box, not its warning lane', code => {
  const f = lordFixture({ land: 2 });
  enter(f);
  if (code === 'W6') {
    toPhase(f, 3);
    toTell(f, code, () => inRange(f));
  }
  untilStep(f, 'strike', code);
  const model = new SceneModel();
  const duration = own(f).until - own(f).from;
  const samples = new Set([0, Math.floor(duration / 2), Math.floor(duration * .75), duration - 1]);
  const seen = new Set<string>();
  const misses: string[] = [];
  for (let t = 0; t < duration; t++) {
    if (t) tick(f);
    model.tick(f.state, []);
    if (!samples.has(t)) continue;
    const items = model.list(f.state, 0);
    const live = hazards(f).filter(h => h.phase === 'live' && h.shape.kind === 'box');
    expect(live.length, `${code} +${t}`).toBeGreaterThan(0);
    for (const h of live) {
      const s = h.shape;
      if (s.kind !== 'box') throw new Error('expected a moving box');
      const part = String(h.own['part']);
      seen.add(part);
      const label = `+${t} ${part}`;
      const ground = items.find(i => i.kind === 'hazard' && i.id === h.id && !i.edges && !i.line);
      expect(ground?.form, label).toBe('live');
      const { sink, parts } = recorder();
      hazard(ground!, sink);
      const ink = reader(parts);
      const half = Math.hypot(s.hx, s.hy);
      const ux = s.hx / half, uy = s.hy / half;
      // Start on the collision face and measure the outermost ink, including
      // a detached rim. Both side faces matter: the inward one bounds the notch.
      for (const [face, dx, dy, reach] of [
        ['front', ux, uy, half], ['back', -ux, -uy, half],
        ['left', uy, -ux, s.w], ['right', -uy, ux, s.w],
      ] as const) {
        let extra = -Infinity;
        for (let k = 0; k <= 550; k++) {
          const distance = reach + k * step;
          if (ink(s.x + dx * distance, s.y + dy * distance)) extra = k * step;
        }
        if (Math.abs(extra - clearance) > step + 1e-8) {
          misses.push(`${label} ${face}: ${extra.toFixed(2)} L beyond box, expected ${clearance} L`);
        }
      }
    }
  }
  expect([...seen].sort()).toEqual(code === 'W1' ? ['left', 'right', 'strip'] : ['left', 'right']);
  expect(misses).toEqual([]);
});
