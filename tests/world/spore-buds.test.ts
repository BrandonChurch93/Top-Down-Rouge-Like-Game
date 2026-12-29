import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { SceneModel } from '../../src/scenes/level/model';
import { bombardier } from '../../src/sim/boss/bombardier';
import { trampleOwn, trampleTheBuds } from '../../src/sim/boss/bombardier-la7';
import { paintSporeBud, sporeBuds, SPORE_BUD } from '../../src/world/spore-buds';
import { rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';
import { inPart, item, recorder } from './marks/raster';

it('grows just the Duchess hand cap within the trample dots and removes it for every outcome', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'field-la7/enemy_la7_spore_duchess';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const bud = item('prop', { look: SPORE_BUD, x: 2, y: 3, size: .6, t: .2 });
  const { sink, parts } = recorder();
  const sizes: number[] = [];
  sink.picture = (name, x, y, w, h, _rot, tint, _alpha, _ax, _ay, _add, _foot, bend) => {
    expect(name).toBe(key);
    expect(bend?.pins?.columns).toBe(2);
    for (const p of bend!.pins!.points) {
      expect(p.u * 265).toBeGreaterThanOrEqual(243);
      expect(p.v * 320).toBeLessThanOrEqual(80);
      const dx = x - bud.x + (p.u + p.du - .5)*w, dy = y - bud.y + (p.v + p.dv - .5)*h;
      expect(Math.hypot(dx, dy)).toBeLessThan(.8 * bud.size);
    }
    if (tint === 0xffffff) sizes.push(w);
  };
  hold(cut);
  try {
    for (const t of [0, .5, .99]) {
      parts.length = 0;
      paintSporeBud({ ...bud, t }, sink);
      expect(parts.filter(p => p.colour === 0xc1aabd)).toHaveLength(16);
      expect(parts.some(p => p.shape === 'tri')).toBe(t > .66);
      expect(parts.some(p => p.colour === 0xdea340)).toBe(false);
    }
    expect(sizes).toHaveLength(3);
    expect(sizes[0]!).toBeLessThan(sizes[1]!);
    expect(sizes[1]!).toBeLessThan(sizes[2]!);
    sink.picture = () => { throw Error('bud remained after removal'); };
    for (const state of ['crushed', 'withered', 'bloom', 'fallen']) paintSporeBud({ ...bud, state }, sink);
    paintSporeBud({ ...bud, t: 1 }, sink);
  } finally { drop(cut); }
  parts.length = 0;
  paintSporeBud(bud, sink);
  expect(parts.some(p => p.colour === 0xdea340)).toBe(true);
});

it('trampling the missed volley trades its dots for harmless puffs, then clears on defeat', () => {
  const f = roleFixture(frame => bombardier(frame, [trampleTheBuds(frame)]), 'Bombardier', false, 7);
  const scene = new SceneModel(), own = trampleOwn(f.fight), ring = f.fight.ring!;
  until(f, () => {
    const count = f.state.hazards.filter(h => h.ownerId === f.body.id).length;
    rideTo(f, { x: ring.x, y: ring.y + (count - 1.5) * ring.r * .35 });
    return own.buds.length === 3;
  }, 'three misses');
  const puffs = () => scene.list(f.state, 0).filter(q => q.look === SPORE_BUD && q.state === 'crushed');
  const hp = f.state.rider.hp;
  for (const b of [...own.buds]) {
    const start = f.ctx.events.length;
    rideTo(f, { x: b.x + .8 * b.r, y: b.y });
    tick(f);
    scene.tick(f.state, f.ctx.events.slice(start));
    const puff = puffs().find(q => q.x === b.x && q.y === b.y)!;
    expect(puff.size).toBe(b.r);
    const { sink, parts } = recorder();
    paintSporeBud(puff, sink);
    expect(parts.some(p => p.colour === 0xdea340)).toBe(true);
    expect(parts.some(p => p.colour === 0xc1aabd)).toBe(false);
    expect(f.state.hazards.some(h => h.phase !== 'spent')).toBe(false);
  }
  expect(f.state.rider.hp).toBe(hp);
  expect(puffs()).toHaveLength(3);
  expect(own.buds).toHaveLength(0);
  f.fight.stage = 'dying';
  scene.tick(f.state, []);
  expect(puffs()).toHaveLength(0);
});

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
  const scene = new SceneModel();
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
    scene.tick(f.state, []);
    dodge();
    tick(f);
  }
  scene.tick(f.state, []);
  const bloom = scene.list(f.state, 0).find(p => p.look === SPORE_BUD && p.state === 'bloom')!;
  expect([bloom.x, bloom.y]).toEqual([first.x, first.y]);
  const hatch = recorder();
  paintSporeBud(bloom, hatch.sink);
  expect(hatch.parts.some(p => p.colour === 0xffe2a0)).toBe(true);
  expect(hatch.parts.some(p => p.colour === 0xc1aabd)).toBe(false);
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
