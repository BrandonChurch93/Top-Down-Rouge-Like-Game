import { assert, expect, it } from 'vitest';
import { warlord, warlordOwn } from '../../src/sim/boss/warlord';
import { betweenTheStilts, stiltsOwn } from '../../src/sim/boss/warlord-la7';
import { HERALD_STILTS, heraldStilts, paintHeraldStilts } from '../../src/world/herald-stilts';
import { rideTo, tick, until } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { inPart, item, recorder } from './marks/raster';

it('the planted tips frame a real crossing; a topple draws them in and spends the glint for this loop', () => {
  const f = landFixture(frame => warlord(frame, [betweenTheStilts()]), 7, 'Warlord', false);
  expect(heraldStilts(f.fight)).toBeNull();
  const plant = (attack: string) => {
    until(f, () => stiltsOwn(f.fight).wide && warlordOwn(f.fight).phase === 'tell'
      && warlordOwn(f.fight).attack === attack, attack);
    const feet = heraldStilts(f.fight);
    if (!feet) return null;
    const { x0, y0, x1, y1 } = feet;
    const { parts, sink } = recorder();
    paintHeraldStilts(item('prop', { look: HERALD_STILTS, x: x0, y: y0, x2: x1, y2: y1, t: +feet.ready }), sink);
    for (const [x, y] of [[x0, y0], [x1, y1]] as const) {
      expect(parts.some(p => p.shape === 'disc' && inPart(p, x, y))).toBe(true);
    }
    return { feet, glint: parts.some(p => p.shape === 'diamond' && inPart(p, (x0 + x1) / 2, (y0 + y1) / 2)) };
  };
  const call = plant('call');
  assert.isNotNull(call);
  expect(call.glint).toBe(true);
  const { x0, y0, x1, y1 } = call.feet;
  const dx = x1 - x0, dy = y1 - y0;
  expect(Math.hypot(dx, dy)).toBeCloseTo(f.data.number('herald.stilt_gap_L'));
  for (const side of [-.02, .02]) rideTo(f, { x: (x0 + x1) / 2 + side * dy, y: (y0 + y1) / 2 - side * dx });
  tick(f);
  rideTo(f, f.state.rider.pos);
  expect(f.fight.open).toBe(true);
  expect(heraldStilts(f.fight)).toBeNull();
  expect(plant('roar')).toBeNull();
  until(f, () => warlordOwn(f.fight).loop === 1, 'next loop');
  const roar = plant('roar');
  assert.isNotNull(roar);
  expect(roar.glint).toBe(true);
});
