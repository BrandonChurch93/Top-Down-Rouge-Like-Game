import { expect, it } from 'vitest';
import { cardBox } from '../../../src/sim/enemies/hand';
import { turnbackRam } from '../../../src/world/marks/turnback-ram';
import { inPart, item, recorder } from './raster';

it('keeps the Ram point on the moving edge when the short launch box changes axes', () => {
  const lane = { kind: 'lane', square: true, x: 0, y: 0, x2: 3.2, y2: 0, r: .375 } as const;
  for (const depth of [.097, .847]) {
    const liveBox = cardBox(2, 3, 2 - .6*depth, 3 + .8*depth, .375);
    const hit = item('hazard', { card: 'Ram, Telegraphed Charger', mark: 'lane', form: 'live',
      liveAt: 10, endAt: 43, liveBox });
    const { sink, parts } = recorder(0, 10);
    turnbackRam(hit, lane, sink);
    const lit = (u: number, v: number) => parts.some(p => inPart(p, 2 - .6*u - .8*v, 3 + .8*u - .6*v));
    expect(lit(.95*depth, 0)).toBe(true);
    expect(lit(.05*depth, 0)).toBe(false);
    for (const p of parts) {
      const dx = p.x - liveBox.x, dy = p.y - liveBox.y;
      const scale = p.shape === 'disc' ? 1 : .5;
      expect(Math.abs(-.6*dx + .8*dy) + scale*p.sx).toBeLessThanOrEqual(depth/2);
      expect(Math.abs(-.8*dx - .6*dy) + scale*p.sy).toBeLessThanOrEqual(.375);
    }
    parts.length = 0;
    for (const other of [{ form: 'tell' }, { seen: 'spent' }, { mark: undefined }, { liveBox: undefined },
      { endAt: 10 }, { rushLand: 'LA1' }, { contactLand: 'LA4' },
      { card: 'Turnback Ram, elite Telegraphed Charger' }] as const)
      turnbackRam({ ...hit, ...other }, lane, sink);
    expect(parts).toHaveLength(0);
  }
});
