import { expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { item } from './marks/raster';
import type { WorldItem, WorldSink } from '../../src/contracts/world';
import { bombardier, bombardierOwn } from '../../src/sim/boss/bombardier';
import { chainOf, snagOwn, snagTheChain } from '../../src/sim/boss/bombardier-la8';
import { chainSnagOf, snagCenser, unburdened } from '../../src/world/chain-snag';
import { FLAG } from '../../src/world/sheets/words';
import { rideTo, roleFixture, tick, until, untilPhase } from '../sim/boss/role-helpers';

it.each([false, true])('swings the painted Lattice bowl on compass fuse beats, not facing (Dread %s)', strong => {
  const f = roleFixture(frame => bombardier(frame, [snagTheChain()]), 'Bombardier', strong, 8);
  untilPhase(f, 'tell', 'ring');
  const own = bombardierOwn(f.fight);
  const look = 'enemy_la8_smoke_chain_bearer';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    const paint = fieldPainter(look)!;
    const draw = (now: number, facing: 1 | -1, flags = 0) => {
      const part = vi.fn(), add = vi.fn(), picture = vi.fn();
      paint(item('enemy', { look, form: 'boss', size: f.body.radius, card: 'Bo3', picture: strong ? 2 : 1,
        state: own.phase, stateSince: own.from, until: own.until, facing, flags }),
      { now, part, add, picture } as unknown as WorldSink);
      return { cuts: part.mock.calls, links: add.mock.calls.filter(c => c[0] === 'annulus'), picture };
    };
    const span = own.until - own.from;
    for (const facing of [-1, 1] as const) {
      for (let k = 0; k < 4; k++) {
        const { cuts, links } = draw(own.from + Math.floor(k*span/4), facing);
        expect(cuts).toHaveLength(3);
        expect(cuts[2]![0]).toBe('field-la8' + (strong ? '-dread' : '') + '/' + look + '_tell');
        const angle = links[0]![5];
        expect(Math.cos(angle)).toBeCloseTo([0, 1, 0, -1][k]!);
        expect(Math.sin(angle)).toBeCloseTo([-1, 0, 1, 0][k]!);
      }
      const reduced = draw(own.from, facing, FLAG.reduceMotion);
      expect(reduced.cuts).toHaveLength(0);
      expect(reduced.picture).toHaveBeenCalled();
    }
    untilPhase(f, 'strike', 'ring');
    expect(draw(f.state.clock.tick, 1).cuts).toHaveLength(0);
  } finally { drop(pack); }
});

it.each([false, true])('uses the real Bo2 segment and releases the prop on a snag (Dread %s)', strong => {
  const f = roleFixture(frame => bombardier(frame, [snagTheChain()]), 'Bombardier', strong, 8);
  const now = () => f.state.clock.tick;
  const current = () => chainSnagOf(f.fight, now());
  const lane = () => bombardierOwn(f.fight).roll;
  const side = (off: number) => {
    const l = lane();
    return { x: (l.x0 + l.x1) / 2 - off * (l.y1 - l.y0) / l.length,
      y: (l.y0 + l.y1) / 2 + off * (l.x1 - l.x0) / l.length };
  };
  until(f, () => {
    if (lane().length > 0) return true;
    rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
    return false;
  }, 'Bo2 tell');
  expect(current()).toBeNull();
  const part = vi.fn(), add = vi.fn();
  const sink = { part, add } as unknown as WorldSink;
  const row = () => ({ ...current(), look: 'keg_roll', size: 0.5, flags: FLAG.reduceMotion,
    x: lane().fx, y: lane().fy, flown: 1, angle: 0 }) as WorldItem;
  until(f, () => {
    rideTo(f, side(1));
    return now() === lane().endAt - 1;
  }, 'last outward step');
  expect(current()?.form).toBe('censer-out');
  expect(snagCenser(row(), sink)).toBe(true);
  expect(add.mock.calls.some(call => call[0] === 'annulus')).toBe(true);
  const cut = part.mock.calls[0]!;
  expect(cut[0]).toBe('field-la8' + (strong ? '-dread' : '') + '/enemy_la8_smoke_chain_bearer_tell');
  // The bronze rim, not the pivot, reaches the damage front.
  const radius = cut[3] * 25 / 198;
  expect(cut[1] + radius * Math.cos(lane().heading)).toBeCloseTo(lane().fx);
  expect(cut[2] + radius * Math.sin(lane().heading)).toBeCloseTo(lane().fy);
  expect(cut[5]).toBe(0);
  expect(cut[14] - cut[12]).toBeCloseTo(cut[4] * 65 / 320);
  tick(f);
  expect(current()?.form).toBe('censer-out');
  tick(f);
  const chain = chainOf(f.fight)!;
  expect(current()).toMatchObject({ form: 'censer-haul', x2: chain.x0, y2: chain.y0 });
  add.mockClear();
  expect(snagCenser(row(), sink)).toBe(true);
  expect(add.mock.calls.some(call => call[0] === 'annulus')).toBe(false);
  rideTo(f, side(-1));
  tick(f);
  expect(snagOwn(f.fight).snags).toBe(1);
  expect(current()).toBeNull();
  expect(snagCenser(row(), sink)).toBe(false);
});

it('removes only the carried censer from the signed cut while it is out', () => {
  const part = vi.fn();
  const sink = { part } as unknown as WorldSink;
  const body = { look: 'enemy_la8_smoke_chain_bearer', censerOut: true } as unknown as WorldItem;
  for (const w of [-2, 2]) {
    part.mockClear();
    expect(unburdened(body, sink, 0, 0, w, 3, 0, 0xffffff, 1)).toBe(true);
    expect(part).toHaveBeenCalledTimes(2);
    for (const c of part.mock.calls) {
      expect(c[11]).toBeLessThan(c[13]);
      expect(c[14]).toBe(0);
      expect(c[12] > -2.3 || c[11] > w / 3 || c[13] < w / 3).toBe(true);
    }
  }
  expect(snagCenser({ look: 'keg_roll', form: '' } as WorldItem, sink)).toBe(false);
});
