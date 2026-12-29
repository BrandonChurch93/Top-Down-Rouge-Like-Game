import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { levels } from '../../src/data/index';
import { asWorldItem, blankItem } from '../../src/scenes/level/kinds';
import { ettinHeads, ettinSide, paintEttinSide } from '../../src/world/ettin-side';
import { recoilChart } from '../../src/scenes/level/recoil';
import { at, bossBody, bossFixture, enter, own, planNumber, rideTo, tick, until } from '../sim/boss/helpers';

it('tracks the locked left flank through a broken hold, pending Smash and actual once-per-loop quarrel', () => {
  const lv = levels.find(l => l.number === 5)!.levels.find(l => l.fights.some(x => x.role === 'Breaker'))!;
  const f = bossFixture({ level: `LA5.${lv.level}` });
  enter(f, lv.fights.findIndex(x => x.role === 'Breaker'));
  const fight = f.state.boss!;
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' &&
    own(f).until - f.state.clock.tick <= 1, 'rest before Smash');
  const b = bossBody(f);
  const origin = { x: fight.ring!.x, y: fight.ring!.y };
  b.pos = { ...origin };
  b.prev = { ...origin };
  const front = at(origin, 0, f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L'));
  rideTo(f, front);
  tick(f);
  expect(own(f).attack).toBe('smash');
  const draw = (pos = b.pos) => {
    const strokes: Parameters<WorldSink['add']>[] = [];
    paintEttinSide({ ...asWorldItem(blankItem()), ...pos, look: 'enemy_la5_avalanche_ettin',
      form: 'boss', facing: -1, ettinSide: ettinSide(fight) }, {
      add: (...args) => strokes.push(args), picture: () => { throw Error('not a body'); },
    });
    return strokes.filter(a => a[6] !== 0x111c2c);
  };
  const inner = f.data.number('ettin.blind_from_L'), outer = f.data.number('ettin.blind_to_L');
  const flank = at(origin, -Math.PI / 2, (inner + outer) / 2);
  rideTo(f, flank);
  tick(f);
  const first = draw();
  const heads = () => ettinHeads({ ...asWorldItem(blankItem()), look: 'enemy_la5_avalanche_ettin',
    form: 'boss', ettinSide: ettinSide(fight) }, 'field-la5/enemy_la5_avalanche_ettin_tell', f.state.clock.tick);
  expect(first.length).toBeGreaterThan(0);
  const half = f.data.number('ettin.blind_arc_deg') * Math.PI / 360;
  for (const [shape, x, y, , , , colour] of first) {
    expect(shape).toBe('box');
    expect(colour).toBe(0x83d5ff);
    const r = Math.hypot(x - origin.x, y - origin.y);
    const angle = Math.abs(Math.atan2(y - origin.y, x - origin.x) + Math.PI / 2);
    expect(r).toBeGreaterThan(inner);
    if (r < outer - 1e-6) expect(angle).toBeCloseTo(half);
    else {
      expect(r).toBeCloseTo(outer);
      expect(angle).toBeLessThan(half);
    }
  }
  rideTo(f, front);
  tick(f);
  expect(draw().every(a => a[6] === 0x899fb5)).toBe(true);
  expect(heads()).toBeUndefined();
  rideTo(f, flank);
  const duration = f.ctx.ticks(f.data.number('ettin.blind_hold_s'));
  const limit = fight.ring!.r - f.data.number('rider_body_radius_L');
  const edge = at(origin, -Math.PI / 2, limit - (inner + outer) / 2);
  for (let i = 1; i <= duration; i++) {
    tick(f);
    if (i === duration / 2) {
      const marks = draw(edge);
      const distances = marks.map(([, x, y]) => Math.hypot(x - origin.x, y - origin.y));
      expect(Math.max(...distances)).toBeCloseTo(limit, 5);
      expect(marks.filter(a => a[6] === 0xf8ffff)).toHaveLength(Math.floor(marks.length / 2));
      // Mirrored tell: the blind jaw dips, the helmet rises, and the club stays put.
      const { positions, uvs, indices } = recoilChart(heads()!, -284, 320, 0, .5, 1);
      const shift = (x: number, y: number) => {
        for (const j of indices) {
          if (Math.round(uvs[j*2]! * 284) === x && Math.round(uvs[j*2+1]! * 320) === y)
            return positions[j*2+1]! - (y-320);
        }
        throw Error('Missing painted pin');
      };
      expect(shift(140, 98)).toBeGreaterThan(0);
      expect(shift(174, 98)).toBeLessThan(0);
      expect(shift(140, 72)).toBeCloseTo(0);
    }
    expect(draw().filter(a => a[6] === 0xf8ffff)).toHaveLength(Math.floor(i / duration * first.length));
  }
  expect(own(f).attack).toBe('smash');
  expect(ettinSide(fight)?.progress).toBe(1);
  expect(draw(edge).every(a => a[6] === 0xf8ffff)).toBe(true);
  until(f, () => fight.pose === 'quarrel', 'the actual stagger after Smash recovery');
  expect(fight.open).toBe(true);
  expect(fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('ettin.quarrel_open_s')));
  expect(draw()).toEqual([]);
  until(f, () => !fight.open, 'quarrel over');
  expect(draw()).toEqual([]);
}, 60_000);
