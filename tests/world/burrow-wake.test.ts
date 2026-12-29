import { expect, it } from 'vitest';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { sandPlungeCollapse, SAND_PLUNGE_BREACH, SAND_PLUNGE_COLLAPSE } from '../../src/sim/boss/runner-la4';
import { burrowWakeOf, paintBurrowWake } from '../../src/world/burrow-wake';
import { at, fightOf, rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { installMarks } from '../../src/world/marks/index';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import pack from '../../public/assets/la4/pack.json';
import { bossFixture, enter, rideTo as move, tick as advance, until as wait } from '../sim/boss/helpers';

it('digs, disappears and breaches on the live ring, but takes the open cut when rushed', ({ onTestFinished }) => {
  const land = pack as unknown as PackJson;
  installMarks();
  hold(land);
  onTestFinished(() => drop(land));
  const { level, fight } = fightOf('Runner', false, 4);
  const f = bossFixture({ level }), thief = enter(f, fight), scene = new SceneModel();
  const bag = runnerOwn(f.state.boss!);
  const base = 'field-la4/enemy_la4_gold_thief_on_a_sand_strider';
  const draw = () => {
    scene.tick(f.state, f.ctx.takeEvents());
    const rows = scene.list(f.state, 1);
    const body = rows.find(r => r.kind === 'enemy' && r.id === thief.id)!;
    const { sink } = recorder(.02, f.state.clock.tick);
    let cut = '';
    sink.picture = key => { if (key.includes('sand_strider')) cut = key; };
    layItem(body, sink);
    return [cut, rows.find(r => r.look === 'burrow' || r.look === 'burrowWake')?.look];
  };
  const dig = () => wait(f, () => {
    move(f, at(thief.pos, bag.head + Math.PI, 3));
    return bag.inter?.name === SAND_PLUNGE_COLLAPSE && bag.inter.part === 'tell';
  }, 'dig');
  dig();
  expect(draw()).toEqual([base + '_tell', 'burrow']);
  wait(f, () => bag.inter?.name === SAND_PLUNGE_BREACH, 'dive');
  expect(draw()).toEqual(['', 'burrowWake']);
  const ridge = () => {
    const row = scene.list(f.state, 1).find(r => r.look === 'burrowWake')!;
    const fallback = recorder();
    paintBurrowWake(row, fallback.sink);
    const sand = fallback.parts.filter(p => p.colour === 0xd6a161);
    const { sink, parts } = recorder();
    let placed = 0;
    layItem(row, { ...sink, part(key, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(key).toBe('floor-la4/grit_0');
      const frame = land.frames[key]!;
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([28, 66]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([7, 45]);
      const old = sand[placed++]!;
      expect([x, y, rot, alpha]).toEqual([old.x, old.y, old.rot, old.alpha]);
      expect(x1 - x0).toBeCloseTo(2 * old.sx);
      expect(y1 - y0).toBeCloseTo(2 * old.sy);
    } });
    expect(placed).toBe(sand.length);
    expect(parts).toEqual(fallback.parts.filter(p => p.colour !== 0xd6a161));
    return placed;
  };
  expect(ridge()).toBe(1);
  wait(f, () => f.state.clock.tick === bag.until - 1, 'end of travel');
  scene.tick(f.state, f.ctx.takeEvents());
  expect(ridge()).toBeGreaterThan(1);
  wait(f, () => f.state.hazards.some(h => h.attack === SAND_PLUNGE_BREACH && h.phase === 'live'), 'breach');
  expect(draw()).toEqual([base + '_strike', undefined]);
  dig();
  move(f, thief.pos);
  advance(f);
  expect(draw()).toEqual([base + '_open', 'burrow']);
  const folded = scene.list(f.state, 1);
  expect(folded.find(r => r.look === 'burrow')?.sandPlunge).toBe('collapse');
  expect(folded.some(r => r.look === 'burrowWake')).toBe(false);
});

it('moves from the dig to the locked breach while the buried body stays put, then clears on contact', () => {
  const f = roleFixture(frame => runner(frame, [sandPlungeCollapse()]), 'Runner', false, 4);
  f.answer = () => true;
  const bag = runnerOwn(f.fight);
  function chaseTo(attack: string) {
    until(f, () => {
      rideTo(f, at(f.body.pos, bag.head + Math.PI, f.kit.gore.withinL / 2));
      return bag.attack === attack;
    }, attack);
  }
  chaseTo(SAND_PLUNGE_COLLAPSE);
  expect(burrowWakeOf(f.state)).toBeUndefined();
  chaseTo(SAND_PLUNGE_BREACH);
  const start = { ...f.body.pos };
  expect(burrowWakeOf(f.state)).toMatchObject(start);
  const end = bag.until;
  const middle = (f.state.clock.tick + end) / 2;
  until(f, () => f.state.clock.tick === Math.floor(middle), 'halfway underground');
  const half = burrowWakeOf(f.state, middle - f.state.clock.tick)!;
  until(f, () => f.state.clock.tick === end - 1, 'last buried tick');
  const ring = f.state.hazards.find(h => h.attack === SAND_PLUNGE_BREACH)!;
  if (ring.shape.kind !== 'circle') throw Error('Expected the locked Landing');
  expect(half.x).toBeCloseTo((start.x + ring.shape.x) / 2);
  expect(half.y).toBeCloseTo((start.y + ring.shape.y) / 2);
  expect(f.body.pos).toEqual(start);
  const wake = burrowWakeOf(f.state, 1)!;
  const { sink, parts } = recorder();
  paintBurrowWake(wake, sink);
  const head = parts.reduce((a, b) => a.sy > b.sy ? a : b);
  expect(head.x).toBeCloseTo(ring.shape.x);
  expect(head.y).toBeCloseTo(ring.shape.y);
  expect(parts.some(p => Math.hypot(p.x - head.x, p.y - head.y) > .4)).toBe(true);
  tick(f);
  expect(ring.phase).toBe('live');
  expect(burrowWakeOf(f.state)).toBeUndefined();
});
