import { expect, it } from 'vitest';
import { warlord, warlordOwn } from '../../src/sim/boss/warlord';
import { emptyTheBanner } from '../../src/sim/boss/warlord-la6';
import { emptyBanner, paintEmptyBanner } from '../../src/world/empty-banner';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { at, tick } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('shows one Marshal aura through a real guard pull and smokes only on the earned stand', () => {
  const f = landFixture(frame => warlord(frame, [emptyTheBanner()]), 6, 'Warlord');
  const role = warlordOwn(f.fight);
  const read = () => emptyBanner(f.fight, f.body, f.state.clock.tick);
  expect(read()).toBeUndefined();
  for (let n = 0; !role.guards.length && n < 2000; n++) tick(f);
  const guards = role.guards.map(g => f.state.enemies.find(e => e.id === g.id)!);
  expect(guards.length).toBeGreaterThanOrEqual(2);
  const pull = (d: number) => {
    guards.forEach((g, i) => { g.pos = at(f.body.pos, i, d); g.prev = { ...g.pos }; });
    tick(f);
  };
  pull(1);
  expect(read()).toMatchObject({ aura: 'warm', smoke: false });
  const g = guards[0]!, now = f.state.clock.tick;
  role.hasted.push({ id: g.id, until: now + 1 });
  g.takenMult = .8;
  const buff = emptyBanner(f.fight, g, now);
  expect(buff).toEqual({ haste: true, guarded: true });
  expect(emptyBanner(f.fight, g, now + 1)).toEqual({ haste: false, guarded: true });
  expect(emptyBanner(f.fight, { ...g, id: -1 }, now)).toBeUndefined();
  const { sink, parts } = recorder(0, now);
  const rims = new Set<number>();
  paintEmptyBanner({ ...item('enemy', {}), emptyBanner: buff },
    { ...sink, shapeOf: (_k, _x, _y, _w, _h, _r, rgb) => { rims.add(rgb); } }, 'guard', 0, 0, 1, 1, 0, .5, 1);
  expect(rims.size).toBe(1);
  expect(parts).toHaveLength(0);
  pull(4);
  expect(read()).toMatchObject({ aura: 'ash', smoke: false });
  paintEmptyBanner({ ...item('enemy', { x: 2, y: 3 }), emptyBanner: read() }, sink, 'marshal', 2, 3, 2, 2, 0, .5, 1);
  const arcs = parts.filter(p => p.shape === 'sector');
  expect(arcs.length).toBeGreaterThan(1);
  expect(arcs.every(p => p.x === 2 && p.y === 3 && p.sx === 3 && p.p1 > .9)).toBe(true);
  expect(arcs.reduce((sum, p) => sum + 2 * p.p0, 0)).toBeLessThan(2 * Math.PI);
  // The gate-side Marshal faces inward at x=5.4. The south arc of his
  // aura is outside the arena, so it cannot carry the isolation cue.
  const gate = recorder();
  paintEmptyBanner({ ...item('enemy', { x: 5.4, y: 0 }), emptyBanner: read() },
    gate.sink, 'marshal_tell', 5.4, 0, -1.2, 1.8, 0, .5, 1);
  const flag = gate.parts.find(p => p.shape === 'tri' && p.colour === 0xbab8b5)!;
  expect(flag.x).toBeLessThan(5.4);
  expect(flag.y).toBeLessThan(0);
  expect(Math.hypot(flag.x, flag.y)).toBeLessThan(6);
  pull(1);
  expect(read()).toMatchObject({ aura: 'warm', progress: 0 });
  for (let n = 0; n < f.ctx.ticks(1); n++) pull(4);
  expect(f.fight.open).toBe(true);
  expect(read()).toMatchObject({ smoke: true, progress: 0 });
  guards.slice(1).forEach(guard => { guard.gone = true; });
  pull(4);
  expect(read()).toMatchObject({ aura: 'off', smoke: true });
  const kneel = { ...item('enemy', { stateSince: f.state.clock.tick }), emptyBanner: read() };
  const open = recorder(0, f.state.clock.tick);
  const puffs: { key: string; x: number; y: number }[] = [];
  open.sink.picture = (key, x, y) => { puffs.push({ key, x, y }); };
  // The 214 x 320 cut faces left here: the crossbar is 40 px left of
  // the centre and 246 px above the feet, before the kneeling bend.
  const bend = { from: -80, to: -176, dx: 6, dy: -9 };
  paintEmptyBanner(kneel, open.sink, 'marshal_open', 100, 300, -214, 320, 0, .5, 1, bend);
  expect(open.parts).toHaveLength(0);
  expect(puffs).toHaveLength(4);
  expect(puffs[0]!.key).toBe('fx-steel/puff-3');
  expect(puffs[0]!.x).toBeCloseTo(66);
  expect(puffs[0]!.y).toBeCloseTo(45);
  puffs.length = 0;
  paintEmptyBanner(kneel, open.sink, 'marshal', 0, 0, 2, 2, 0, .5, 1);
  expect(puffs).toHaveLength(4);
  expect(puffs[0]).toEqual({ key: 'fx-steel/puff-3', x: .44, y: -1.78 });
  puffs.length = 0;
  for (let n = 0; n < f.ctx.ticks(1.8); n++) pull(4);
  expect(read()).toBeUndefined();
  paintEmptyBanner({ ...kneel, emptyBanner: read() }, open.sink, 'marshal', 0, 0, 2, 2, 0, .5, 1);
  expect(puffs).toHaveLength(0);
  expect(open.parts).toHaveLength(0);
});
