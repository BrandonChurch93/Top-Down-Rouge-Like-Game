import { expect, it } from 'vitest';
import type { WorldItem } from '../../src/contracts/world';
import { warlord, warlordOwn } from '../../src/sim/boss/warlord';
import { bankPlaces, clapperOwn, emptyBankClapper } from '../../src/sim/boss/warlord-la3';
import { listBankBells, paintBankBell } from '../../src/world/bank-bells';
import { rideTo, roleFixture, tick, until, untilPhase } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

function captain() {
  const f = roleFixture(frame => warlord(frame, [emptyBankClapper()]), 'Warlord', false, 3);
  f.answer = () => true;
  rideTo(f, f.fight.ring!);
  untilPhase(f, 'recovery', 'roar');
  const bells = (reduce = false) => {
    const out: WorldItem[] = [];
    listBankBells(f.state, (id, x, y, size) => {
      const bell = item('prop', { id, x, y, size });
      out.push(bell);
      return bell;
    }, reduce);
    return out;
  };
  return { f, bells, sign: clapperOwn(f.fight), bag: warlordOwn(f.fight) };
}

function draw(bell: WorldItem) {
  const { parts, sink } = recorder();
  paintBankBell(bell, sink);
  return parts;
}

it('follows both actual guard destinations but only opens the left clapper on the first transfer', () => {
  const { f, bells, sign, bag } = captain();
  expect(bells().map(b => b.form)).toEqual(['idle', 'idle']);
  expect(bells().map(({x,y}) => ({x,y}))).toEqual(bankPlaces(f.ctx, f.fight).reverse());
  until(f, () => sign.tolls === 1, 'right toll');
  const first = bells()[1]!;
  expect(first.form).toBe('toll');
  expect(first.x).toBe(bag.inter!.guardsTo!.x);
  const still = draw(bells(true)[1]!);
  tick(f);
  expect(draw(bells(true)[1]!)).toEqual(still);
  expect(draw(bells()[1]!)).not.toEqual(draw(first));
  until(f, () => sign.window > f.state.clock.tick, 'targetable');
  expect(bells().map(b => b.form)).toEqual(['open', 'transfer']);
  const circle = draw(bells()[0]!).filter(p => p.shape === 'sector');
  expect(circle.length).toBeGreaterThan(1);
  const range = f.data.number('bellcaptain.clapper.range_L');
  for (const arc of circle) expect(arc.sx * (1 + arc.p1) / 2).toBeCloseTo(range);
  until(f, () => sign.tolls === 2, 'left toll');
  expect(bells().map(b => b.form)).toEqual(['toll', 'idle']);
  until(f, () => bag.inter?.part === 'recovery', 'opposite transfer');
  expect(bells().map(b => b.form)).toEqual(['transfer', 'idle']);
  expect(bells().flatMap(draw).some(p => p.shape === 'sector')).toBe(false);
});

it('drops the approach circle on the inside hit, without pointing to a second bank', () => {
  const { f, bells, sign, bag } = captain();
  until(f, () => sign.window > f.state.clock.tick, 'targetable');
  const part = f.state.enemies.find(e => e.id === bag.clapper)!;
  rideTo(f, part.pos);
  part.hp--;
  tick(f);
  expect(sign.rung).toBe(true);
  expect(bells().map(b => b.form)).toEqual(['rung', 'idle']);
  expect(bells().flatMap(draw).some(p => p.shape === 'sector')).toBe(false);
  f.fight.stage = 'dead';
  expect(bells()).toEqual([]);
});
