import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { bombardier, bombardierOwn } from '../../src/sim/boss/bombardier';
import { CHAIN_BLAST, chainBlast } from '../../src/sim/boss/bombardier-la4';
import { cinderHuskOf, paintCinderHusk } from '../../src/world/cinder-husk';
import { hazardById, rideTo, roleFixture, tick, until, untilPhase } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it('curls only the helper caught by a real lob, swells through its safe ring and breaks at the live tick', () => {
  const f = roleFixture(frame => bombardier(frame, [chainBlast()]), 'Bombardier', false, 4);
  Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null });
  const center = f.fight.ring!;
  rideTo(f, { x: center.x, y: center.y });
  untilPhase(f, 'tell', 'lob');
  const lob = hazardById(f, bombardierOwn(f.fight).blasts.find(b => b.attack === 'lob')!.id);
  if (lob.shape.kind !== 'circle') throw Error('Expected a landing circle');
  const helpers = f.state.enemies.filter(e => e.form === 'helper' && !e.gone);
  const lit = helpers[0]!;
  lit.pos = lit.prev = { x: lob.shape.x, y: lob.shape.y };
  for (const e of helpers.slice(1)) e.pos = { x: center.x, y: center.y + center.r - 1 };
  expect(cinderHuskOf(f.state, lit.id)).toBeUndefined();
  until(f, () => f.state.hazards.some(h => h.attack === CHAIN_BLAST), 'Chain Blast tell');
  const h = f.state.hazards.find(h => h.attack === CHAIN_BLAST)!;
  const model = new SceneModel();
  function rows() {
    model.tick(f.state, []);
    return model.list(f.state, 0);
  }
  function shell() {
    const helper = rows().find(i => i.kind === 'enemy' && i.id === lit.id)!;
    expect(helper.form).toBe('helper');
    const t = cinderHuskOf(f.state, lit.id)!;
    const { parts, sink } = recorder(.018, f.state.clock.tick);
    expect(paintCinderHusk({ ...helper, state: 'cinderHusk', t }, sink)).toBe(true);
    expect(parts.some(p => p.colour === 0xff771c)).toBe(true);
    return Math.max(...parts.map(p => p.sx)) * 2;
  }
  expect(cinderHuskOf(f.state, helpers[1]!.id)).toBeUndefined();
  const first = shell();
  until(f, () => f.state.clock.tick >= h.liveAt - 1, 'last safe tick');
  const last = shell();
  expect(last).toBeGreaterThan(first);
  expect(last).toBeCloseTo(.55, 2);
  expect(h.phase).toBe('tell');
  const ring = () => rows().find(i => i.kind === 'hazard' && i.id === h.id && !i.edges && !i.line)!;
  function pop(row: ReturnType<typeof ring>) {
    const { sink, parts } = recorder(.018, f.state.clock.tick);
    expect(paintCinderHusk({ ...row, state: 'cinderBurst' }, sink)).toBe(false);
    return parts;
  }
  expect(pop(ring())).toEqual([]);
  tick(f);
  expect(lit.gone).toBe(true);
  expect(cinderHuskOf(f.state, lit.id)).toBeUndefined();
  const live = { ...ring() };
  expect(live.form).toBe('live');
  expect(live.size).toBe(1);
  const sparks = pop(live);
  expect(sparks.length).toBeGreaterThan(0);
  for (const p of sparks) expect(Math.hypot(p.x - live.x, p.y - live.y) + p.sx / 2).toBeLessThan(live.size);
  until(f, () => f.state.clock.tick >= h.endAt, 'burst cutoff');
  expect(pop(live)).toEqual([]);
  expect(cinderHuskOf(f.state, lit.id)).toBeUndefined();
});
