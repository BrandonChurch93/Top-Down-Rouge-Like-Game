import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { marksman, marksmanOwn } from '../../src/sim/boss/marksman';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import pack from '../../public/assets/la2/pack.json';
import { at, rideTo, roleFixture, tick, until, untilPhase } from '../sim/boss/role-helpers';
import type { Shot } from '../../src/sim/boss/marksman';
import { thornOwn, thornStakes } from '../../src/sim/boss/marksman-la2';
import type { BossFight, Ctx, Enemy, State } from '../../src/sim/contract/index';
import { thornString } from '../../src/world/thorn-string';
import { recorder } from './marks/raster';

it('shows both future roots at lock and releases the bow thread on a cross-shot, not on post expiry', () => {
  const f = roleFixture(frame => marksman(frame, [thornStakes()]), 'Marksman', false, 2);
  const ring = f.fight.ring!, scene = new SceneModel();
  const vine = thornOwn(f.fight), loop = marksmanOwn(f.fight);
  f.body.pos = at(ring, 2 / 3, ring.r / 2);
  f.body.prev = { ...f.body.pos };
  rideTo(f, at(ring, 5 / 2, ring.r / 3));
  tick(f);
  const draw = () => {
    scene.tick(f.state, []);
    const body = scene.list(f.state, 1).find(it => it.kind === 'enemy' && it.id === f.body.id)!;
    const { sink, parts } = recorder(.02, f.state.clock.tick);
    const roots: number[][] = [];
    const pictures: string[] = [];
    sink.picture = (key, x, y) => {
      pictures.push(key);
      if (key === 'floor-la2/growth_7') roots.push([x, y]);
    };
    thornString(f.state, sink);
    const vineInk = parts.slice();
    layItem(body, sink);
    return { roots, thread: parts.filter(p => p.colour === 0xe0e6b1), tie: body.thornTie, vineInk, pictures };
  };
  const land = pack as unknown as PackJson;
  hold(land);
  try {
    const lock = draw();
    expect(lock.roots).toHaveLength(2);
    expect(lock.thread).toHaveLength(0);
    untilPhase(f, 'recovery', 'fan');
    expect(lock.roots).toEqual(vine.stakes.map(s => [s.x, s.y]));
    const raised = draw();
    expect(raised.roots).toHaveLength(0);
    expect(raised.thread.length).toBeGreaterThan(0);
    const mid = raised.tie!;
    const dir = Math.atan2(mid.y - f.body.pos.y, mid.x - f.body.pos.x);
    rideTo(f, at(mid, dir, 1));
    until(f, () => loop.attack === 'burst' && loop.phase === 'tell', 'cross-shot lock');
    const first = loop.shots[0]!;
    rideTo(f, at(mid, dir + Math.PI / 2, 1));
    until(f, () => f.state.clock.tick === first.endAt - 1, 'last flying tick');
    const before = draw();
    expect(before.thread.length).toBeGreaterThan(0);
    const crossing = before.vineInk.find(p => p.shape === 'sector')!;
    until(f, () => vine.earned, 'cut');
    expect(f.state.clock.tick).toBeLessThan(vine.until);
    const snapped = draw();
    expect(snapped.thread).toHaveLength(0);
    expect(f.fight.open).toBe(false);
    const ends = snapped.vineInk.filter(p => p.shape === 'box' && p.colour === 0xc6d698);
    expect(ends).toHaveLength(2);
    for (const p of ends) {
      const gap = Math.hypot(p.x - crossing.x, p.y - crossing.y) - p.sx / 2;
      expect(gap).toBeGreaterThan(0);
      expect(gap).toBeLessThan(.5);
    }
    until(f, () => f.fight.open, 'counter after the burst');
    const open = draw();
    expect(open.vineInk).toHaveLength(0);
    expect(open.pictures.some(key => key.endsWith('briar_huntmistress_open'))).toBe(true);
    expect(loop.burst.shown).toBe(f.kit.burst.count);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('huntmistress.stake_open_s')));
  } finally {
    drop(land);
  }
});

it('withdraws both sprouts on an intercepted outer dart before the fan finishes, not on a middle hit', () => {
  const f = roleFixture(frame => marksman(frame, [thornStakes()]), 'Marksman', false, 2);
  const ring = f.fight.ring!, loop = marksmanOwn(f.fight);
  f.body.pos = at(ring, 2 / 3, ring.r / 2);
  f.body.prev = { ...f.body.pos };
  rideTo(f, at(ring, 5 / 2, ring.r / 3));
  tick(f);
  const outer = loop.shots[0]!, inner = loop.shots[1]!;
  until(f, () => f.state.clock.tick === outer.liveAt, 'fan release');
  const sprouts = () => {
    const { sink } = recorder(.02);
    let count = 0;
    sink.picture = () => { count++; };
    thornString(f.state, sink);
    return count;
  };
  f.state.hazards.find(h => h.id === inner.id)!.phase = 'spent';
  expect(sprouts()).toBe(2);
  const dart = f.state.hazards.find(h => h.id === outer.id)!;
  dart.phase = 'spent';
  expect(sprouts()).toBe(0);
  f.state.hazards.splice(f.state.hazards.indexOf(dart), 1);
  expect(sprouts()).toBe(0);
});

const burst: Shot = {
  id: 35, attack: 'burst', nth: 1, x0: 2, y0: -3, x1: 2, y1: 6,
  liveAt: 130, endAt: 145, wideL: 0.4,
};
function setup(...shots: Shot[]) {
  const fight = { stage: 'fight', own: {
    marksman: { shots },
    'marksman.la2': { stakes: [{ x: -3, y: 0, solid: -1 }, { x: 7, y: 4, solid: -2 }], tether: true, until: 150, earned: false },
  } } as unknown as BossFight;
  const state = { boss: fight, clock: { tick: 109 } } as State;
  const draw = () => {
    const { sink, parts } = recorder(0.02);
    thornString(state, sink);
    return parts;
  };
  return { fight, state, draw, vine: thornOwn(fight) };
}

it('spans the real post centres in the rest, not the offered sprouts or leftover solids', () => {
  const { vine, state, draw } = setup();
  const parts = draw();
  expect(parts).toHaveLength(2);
  for (const p of parts) {
    expect([p.shape, p.x, p.y]).toEqual(['box', 2, 2]);
    expect(p.sx * Math.cos(p.rot)).toBeCloseTo(10);
    expect(p.sx * Math.sin(p.rot)).toBeCloseTo(4);
  }
  state.clock.tick = vine.until;
  expect(draw()).toEqual([]);
  state.clock.tick = 109;
  vine.tether = false;
  vine.reserved = true;
  expect(draw()).toEqual([]);
});

it('marks only the first locked shot that finishes across the string before expiry', () => {
  const late = { ...burst, x0: 4, x1: 4, endAt: 148 };
  const { draw, state } = setup(late, burst);
  const marks = draw().filter(p => p.shape === 'sector');
  expect(marks).toHaveLength(4);
  for (const p of marks) expect([p.x, p.y]).toEqual([2, 2]);
  state.clock.tick = 144;
  expect(draw().filter(p => p.shape === 'sector')).toEqual(marks);
  expect(setup({ ...burst, endAt: 150 }).draw()).toHaveLength(2);
  expect(setup({ ...burst, attack: 'fan' }).draw()).toHaveLength(2);
});

it('agrees with real flown() on endpoints, hits, collinear travel, and a near miss', () => {
  for (const shot of [burst, { ...burst, x0: 7, x1: 7 }, { ...burst, x0: 7.01, x1: 7.01 },
    { ...burst, x0: -3, y0: 0, x1: 7, y1: 4 }, { ...burst, y1: 1.99 }]) {
    const { draw, state, fight, vine } = setup(shot);
    const marked = draw().some(p => p.shape === 'sector');
    state.clock.tick = shot.endAt;
    thornStakes().seams.flown!(state, { emit() {} } as unknown as Ctx, fight,
      { id: 1, body: 'enemy_la2_briar_huntmistress' } as Enemy, { ...shot, hit: true });
    expect(marked).toBe(vine.earned);
    const after = draw();
    if (vine.earned) {
      expect(after.some(p => p.colour === 0xffdfa0)).toBe(true);
      expect(after.every(p => p.sx < Math.hypot(10, 4))).toBe(true);
      state.clock.tick = vine.until;
      expect(draw()).toHaveLength(0);
    } else expect(after).toHaveLength(2);
  }
});
