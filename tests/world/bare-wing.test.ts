import { expect, it, onTestFinished } from 'vitest';
import { readFileSync } from 'node:fs';
import type { PictureSink } from '../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import type { WorldSink } from '../../src/contracts/world';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { bareWingVolley, volleyOwn } from '../../src/sim/boss/skylord-la2';
import { bareWing } from '../../src/world/bare-wing';
import { at, rideTo, roleFixture, until } from '../sim/boss/role-helpers';

it.each([1, -1])('marks only the locked wing (%i) between the quills and interrupt or expiry', side => {
  const key = 'field-la2/enemy_la2_hollowmoon_owl';
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!, cut = { ...pack, frames: { [key]: frame } };
  hold(cut);
  onTestFinished(() => drop(cut));
  const f = roleFixture(frame => skylord(frame, [bareWingVolley()]), 'Skylord', side < 0, 2);
  f.answer = () => true;
  const loop = skylordOwn(f.fight), owl = volleyOwn(f.fight);
  const draw = (id = f.body.id, part?: PictureSink['part']) => {
    const calls: Parameters<WorldSink['add']>[] = [];
    bareWing({ kind: 'enemy', id, ...f.body.pos, size: f.body.radius }, f.fight,
      { now: f.state.clock.tick, add: (...args) => calls.push(args), part });
    return calls;
  };
  until(f, () => loop.inter?.name === 'Bare-Wing Volley', 'second Swoop perch');
  expect(draw()).toEqual([]);
  const flank = (s: number) => at(f.body.pos, owl.face - s * Math.PI / 4, f.fight.ring!.r / 4);
  rideTo(f, flank(side));
  until(f, () => loop.inter?.part === 'strike', 'quills fly');
  expect(owl.stripped).toBe(side);
  expect(draw()).toEqual([]);
  rideTo(f, flank(-side));
  until(f, () => loop.inter?.part === 'recovery', 'quills finish');
  const first = draw();
  expect(draw(-1)).toEqual([]);
  const aim = owl.face - side * Math.PI / 2;
  expect(first[0]![5]).toBeCloseTo(aim);
  const roots = first.filter(c => c[0] === 'boxCut');
  expect(roots.length).toBeGreaterThan(0);
  for (const [, x, y] of roots) {
    expect((x - f.body.pos.x) * Math.cos(aim) + (y - f.body.pos.y) * Math.sin(aim)).toBeGreaterThan(0);
  }
  const strips: number[][] = [];
  const part: NonNullable<PictureSink['part']> = (name, x, y, sx, sy, a, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) => {
    const j = strips.length % 3;
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx))))
      .toEqual([expect.closeTo(0), 44 - 5*j]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([48 + 5*j, 53 + 5*j]);
    const ink = roots[2 * Math.floor(strips.length / 3)]!;
    expect([x, y, a, alpha]).toEqual([ink[1], ink[2], ink[5], 1]);
    expect(x1 - x).toBeLessThan(ink[3] * (.5 - .28 * (.5 + (y1 - y) / ink[4])));
    strips.push([x, y, a, x0, y0, x1, y1]);
  };
  expect(draw(f.body.id, part)).toEqual([...first.slice(0, 3), roots[0], roots[2], roots[4]]);
  const locked = strips.splice(0);
  expect(locked).toHaveLength(9);
  until(f, () => !f.fight.open, 'normal perch closes');
  expect(draw(f.body.id, part).slice(0, 3)).toEqual(draw().slice(0, 3));
  expect(strips.splice(0)).toEqual(locked);
  expect(draw()[2]![8]).toBeLessThan(first[2]![8]!);
  f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
  expect(draw().length).toBeGreaterThan(0);
  if (side > 0) {
    rideTo(f, flank(side));
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
    expect(f.fight.open).toBe(true);
  } else {
    const end = loop.until;
    until(f, () => f.state.clock.tick >= end, 'counter expires');
  }
  expect(draw()).toEqual([]);
  expect(draw(f.body.id, part)).toEqual([]);
  expect(strips).toEqual([]);
});
