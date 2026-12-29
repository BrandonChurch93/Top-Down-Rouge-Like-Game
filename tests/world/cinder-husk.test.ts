import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../src/scenes/level/table';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { FLAG } from '../../src/world/sheets/words';
import { SceneModel } from '../../src/scenes/level/model';
import { bombardier, bombardierOwn } from '../../src/sim/boss/bombardier';
import { CHAIN_BLAST, chainBlast, chainOwn } from '../../src/sim/boss/bombardier-la4';
import { cinderHuskOf, paintCinderHusk } from '../../src/world/cinder-husk';
import { hazardById, rideTo, roleFixture, tick, until, untilPhase } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';
import { made, step } from '../sim/weapons/made_loop';
import { STEER_GRID } from '../../src/sim';
import { ANY, register, unregister } from '../../src/world';
import { hazard } from '../../src/world/marks/paint';
import { asWorldItem } from '../../src/scenes/level/kinds';

it('hands the live Skitterer to the locked burst and overturned Roller without a second walking shell', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  hold(pack);
  const look = 'enemy_la4_sand_skitterer';
  register('enemy', look, ANY, fieldPainter(look)!);
  onTestFinished(() => { unregister('enemy', look, ANY); drop(pack); });
  const run = made('LA4.3', null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.due.bossWarning = ctx.data.level('LA4.3').fights.findIndex(f => f.card.includes('Dung-Roller'));
  run.modules.boss.warning(state, ctx);
  const ride = (x = 0) => scene.tick(state, step(run, [{ type: 'steer', x, y: 0 }]));
  const lob = () => state.hazards.find(h => h.owner === 'boss' && h.phase === 'tell' && h.shape.kind === 'circle');
  for (let i = 0; i < ctx.ticks(15) && !lob(); i++) ride();
  const first = lob()!;
  const fight = state.boss!;
  const helper = state.enemies.find(e => e.form === 'helper')!;
  const beetle = state.enemies.find(e => e.id === fight.enemyId)!;
  while (state.clock.tick < first.liveAt - 1) ride();
  if (first.shape.kind !== 'circle') throw Error('missing lob');
  helper.pos = { x: first.shape.x, y: first.shape.y };
  for (let i = 0; i < ctx.ticks(2) && !state.hazards.some(h => h.attack === CHAIN_BLAST); i++) ride(STEER_GRID);
  const husk = chainOwn(fight).husks.find(k => k.id === helper.id)!;
  const ring = state.hazards.find(h => h.attack === CHAIN_BLAST && h.shape.kind === 'circle' &&
    h.shape.x === husk.x && h.shape.y === husk.y)!;
  const read = () => scene.list(state, .5);
  while (state.clock.tick < ring.liveAt - 1) {
    const rows = read();
    const lit = rows.find(i => i.kind === 'enemy' && i.id === helper.id)!;
    const floor = rows.find(i => i.kind === 'hazard' && i.id === ring.id && !i.edges && !i.line)!;
    expect(lit.state).toBe('cinderHusk');
    expect(lit.t).toBeCloseTo(floor.t, 1);
    ride(state.rider.pos.x < husk.x + 2 ? STEER_GRID : 0);
  }
  beetle.pos = { x: husk.x, y: husk.y };
  ride();
  const rows = read();
  expect(fight.open).toBe(true);
  const flipped = rows.find(i => i.kind === 'enemy' && i.id === beetle.id)!;
  const pieces: string[] = [];
  const into: PictureSink = { ...recorder(.018, state.clock.tick).sink,
    part(key, _x, _y, _w, height) { if (height < 0) pieces.push(key); } };
  fieldPainter(flipped.look)!(flipped, into);
  expect(pieces).toEqual(['field-la4/enemy_la4_cinder_dung_roller_open']);
  expect(fight.openUntil - state.clock.tick).toBe(ctx.ticks(ctx.data.number('dungroller.overturn_open_s')));
  const burst = rows.find(i => i.state === 'cinderBurst' && i.form === 'live' && !i.line && !i.edges)!;
  const shards: string[] = [];
  const blast: PictureSink = { ...recorder(.018, state.clock.tick).sink,
    part(key, x, y) {
      expect(Math.hypot(x - husk.x, y - husk.y)).toBeLessThan(burst.size);
      shards.push(key);
    } };
  hazard(asWorldItem(burst), blast);
  expect(shards).toEqual(Array(6).fill('field-la4/enemy_la4_cinder_scarab'));
  expect(rows.filter(i => i.kind === 'enemy' && i.id === helper.id).map(i => i.look)).toEqual([]);
});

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
  const helper = { ...rows().find(i => i.kind === 'enemy' && i.id === lit.id)! };
  expect(helper.state).toBe('cinderHusk');
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const { sink, parts } = recorder(.018, f.state.clock.tick);
  const cuts: [number, number, number, number][] = [];
  const paint: PictureSink = { ...sink, part(key, x, y, w, h, _rot, _tint, _alpha, ax, ay, _add, l, top, right, b) {
    expect(key).toBe('field-la4/enemy_la4_cinder_scarab');
    const left = 192*(ax!+(l-x)/w), upper = 174*(ay!+(top-y)/h);
    expect(left).toBeGreaterThan(45);
    expect(upper).toBeGreaterThan(63);
    expect(192*(ax!+(right-x)/w)).toBeLessThan(137);
    expect(174*(ay!+(b-y)/h)).toBeLessThan(125);
    cuts.push([x, y, right-l, b-top]);
  } };
  hold(pack);
  try {
    const body = fieldPainter(helper.look)!;
    body(helper, paint);
    expect(cuts).toHaveLength(3);
    for (const [x, y, width, height] of cuts) {
      expect([x, y]).toEqual([helper.x, helper.y]);
      expect(Math.hypot(width, height)).toBeLessThan(last);
    }
    cuts.length = parts.length = 0;
    body({ ...helper, flags: FLAG.reduceMotion, t: 0 }, paint);
    expect(cuts[1]![2]).toBeCloseTo(.55*.81);
    cuts.length = parts.length = 0;
    // Losing the helper does not cancel the armed tell.
    lit.gone = true;
    const core = { ...ring() };
    lit.gone = false;
    expect(core.state).toBe('cinderCore');
    expect(paintCinderHusk(core, paint)).toBe(false);
    expect(cuts).toHaveLength(6);
    expect(parts.some(p => p.colour === 0xffdc79)).toBe(true);
    for (const [x, y, width, height] of cuts) {
      const d = Math.hypot(x-core.x, y-core.y);
      expect(d).toBeGreaterThan(.2);
      expect(d + Math.hypot(width, height)/2).toBeLessThan(core.size);
    }
    cuts.length = parts.length = 0;
    paintCinderHusk({ ...core, seen: 'spent' }, paint);
    expect([cuts, parts]).toEqual([[], []]);
  } finally { drop(pack); }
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
