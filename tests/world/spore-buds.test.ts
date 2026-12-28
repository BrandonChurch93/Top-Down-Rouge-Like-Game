import { expect, it } from 'vitest';
import { bombardier } from '../../src/sim/boss/bombardier';
import { trampleOwn, trampleTheBuds } from '../../src/sim/boss/bombardier-la7';
import { paintSporeBud, sporeBuds, SPORE_BUD } from '../../src/world/spore-buds';
import { rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';
import { inPart, item, recorder } from './marks/raster';

it('missed Cap Lob buds grow in three steps inside a fixed dotted rim and vanish on crush or hatch', () => {
  const f = roleFixture(frame => bombardier(frame, [trampleTheBuds(frame)]), 'Bombardier', false, 7);
  const buds = () => sporeBuds(f.fight, f.state.clock.tick);
  const own = trampleOwn(f.fight);
  expect(buds()).toHaveLength(0);
  const ring = f.fight.ring!;
  // Dodge each new throw to a distinct spot, then leave a helper slot
  // free so the first bud hatches rather than withering at the cap.
  const dodge = () => {
    const count = f.state.hazards.filter(h => h.ownerId === f.body.id).length;
    rideTo(f, { x: ring.x, y: ring.y + (count - 1.5) * ring.r * .35 });
  };
  until(f, () => { dodge(); return buds().length > 0; }, 'missed cap');
  for (const e of f.state.enemies) if (e.form === 'helper') e.gone = true;
  const first = own.buds[0]!;
  const sizes = new Set<number>();
  while (f.state.clock.tick < first.grows) {
    const b = buds().find(p => p.x === first.x && p.y === first.y)!;
    const { sink, parts } = recorder();
    paintSporeBud(item('prop', { look: SPORE_BUD, x: b.x, y: b.y, size: b.r, t: b.grown }), sink);
    const at = (r: number, a: number) => parts.some(p => inPart(p, b.x + r * Math.cos(a), b.y + r * Math.sin(a)));
    expect(at(first.r, 0)).toBe(true);
    expect(at(first.r, Math.PI / 16)).toBe(false);
    expect(at(first.r * .8, 0)).toBe(false);
    sizes.add(Math.max(...parts.map(p => p.sx)));
    dodge();
    tick(f);
  }
  expect(sizes.size).toBe(3);
  expect(own.grew).toBeGreaterThan(0);
  expect(buds().some(p => p.x === first.x && p.y === first.y)).toBe(false);
  until(f, () => buds().length > 0, 'second missed cap');
  const next = buds()[0]!;
  rideTo(f, next);
  const crushed = own.crushed;
  tick(f);
  expect(own.crushed).toBeGreaterThan(crushed);
  expect(buds().some(p => p.x === next.x && p.y === next.y)).toBe(false);
  expect(sporeBuds({ ...f.fight, stage: 'dying' }, f.state.clock.tick)).toHaveLength(0);
});
