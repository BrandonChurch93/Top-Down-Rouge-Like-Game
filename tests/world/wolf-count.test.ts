import { expect, it } from 'vitest';
import { warlord, warlordOwn } from '../../src/sim/boss/warlord';
import { BROKEN_HUNT_COUNT, brokenHuntCount } from '../../src/sim/boss/warlord-la2';
import { huntHand, paintWolfCount, wolfCount } from '../../src/world/wolf-count';
import { roleFixture, standing, tick, until } from '../sim/boss/role-helpers';
import { SceneModel } from '../../src/scenes/level/model';
import { inCircle } from '../../src/sim/weapons/frame';
import { layItem } from '../../src/scenes/level/table';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import pack from '../../public/assets/la2/pack.json';
import { item, recorder } from './marks/raster';

it('holds the Thane’s glove through the lunge, lights it only for the counter and drops it on a hit', () => {
  const f = roleFixture(frame => warlord(frame, [brokenHuntCount()]), 'Warlord', false, 2);
  f.answer = () => true;
  const scene = new SceneModel();
  const lane = () => standing(f).find(h => h.attack === BROKEN_HUNT_COUNT);
  const draw = () => {
    scene.tick(f.state, []);
    const body = scene.list(f.state, 1).find(it => it.kind === 'enemy' && it.id === f.body.id)!;
    const { sink, parts } = recorder(.02, f.state.clock.tick);
    let key = '';
    let glove: { x: number; y: number } | undefined;
    sink.picture = (k, x, y, w, h, rot, _tint, _alpha, _ax, _ay, _add, _cut, bend) => {
      if (!k.includes('wolfmother')) return;
      key = k;
      if (!body.huntHand) return;
      const wolf = f.state.enemies.find(e => e.id === first)!;
      const aim = Math.atan2(wolf.pos.y - body.y, wolf.pos.x - body.x);
      const pin = bend?.pins?.points.find(p => p.u === 195/423 && p.v === 310/510);
      expect(pin).toBeDefined();
      const dx = pin!.du*w, dy = pin!.dv*h;
      if (body.huntHand === 'held')
        expect(Math.atan2(dy*Math.cos(rot) + dx*Math.sin(rot), dx*Math.cos(rot) - dy*Math.sin(rot))).toBeCloseTo(aim);
      const u = (pin!.u - .5)*w + dx, v = (pin!.v - 1)*h + dy;
      glove = { x: x + u*Math.cos(rot) - v*Math.sin(rot), y: y + u*Math.sin(rot) + v*Math.cos(rot) };
    };
    layItem(body, sink);
    const marks = parts.filter(p => p.colour === 0xfff1ce);
    if (marks.length) {
      expect(inCircle(f.body, glove!.x, glove!.y, 0)).toBe(true);
      expect(marks.reduce((sum, p) => sum + p.x, 0)/marks.length).toBeCloseTo(glove!.x);
      expect(marks.reduce((sum, p) => sum + p.y, 0)/marks.length).toBeCloseTo(glove!.y);
    }
    return [key, marks.length];
  };
  let first: number;
  const land = pack as unknown as PackJson;
  hold(land);
  try {
    until(f, () => warlordOwn(f.fight).loop === 1 && lane()?.phase === 'live', 'first lunge');
    first = lane()!.ownerId;
    const pounce = () => scene.list(f.state, 1).find(it => it.kind === 'enemy' && it.id === first)!;
    const base = 'field-la2/enemy_la2_wolfmother_thane';
    expect(draw()).toEqual([base + '_tell', 0]);
    const bearing = pounce().angle;
    until(f, () => !lane(), 'safe recovery');
    draw();
    const skid = pounce();
    expect(skid.state).toBe('recover');
    expect(skid.angle).toBeCloseTo(bearing);
    expect(skid.until).toBe(warlordOwn(f.fight).until);
    expect(skid.wolfCount).toBeUndefined();
    expect(skid.liveBox).toBeUndefined();
    const { sink } = recorder(.02, f.state.clock.tick);
    let tucked = false;
    sink.picture = (key, _x, _y, _w, _h, _rot, _tint, _alpha, _ax, _ay, _add, _cut, bend) => {
      if (key.includes('dire_wolf') && bend) tucked = true;
    };
    layItem(skid, sink);
    expect(tucked).toBe(true);
    // A high reach used to put the marked palm outside weapon contact.
    const wolf = f.state.enemies.find(e => e.id === first)!;
    wolf.pos = { x: f.body.pos.x, y: f.body.pos.y - 2 };
    expect(draw()).toEqual([base + '_tell', 4]);
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
    tick(f);
    expect(draw()).toEqual([base + '_open', 0]);
    until(f, () => {
      expect(lane()).toBeUndefined();
      return !f.fight.open;
    }, 'interrupted opening ends');
  } finally {
    drop(land);
  }
});

it('marks the two actual Cut-in owners in sequence, with no count during the recovery gap', () => {
  const f = roleFixture(frame => warlord(frame, [brokenHuntCount()]), 'Warlord', false, 2);
  f.answer = () => true;
  const lane = () => standing(f).find(h => h.attack === BROKEN_HUNT_COUNT);
  const shown = () => f.state.enemies.flatMap(e => {
    const count = wolfCount(f.state, e);
    return count ? [[e.id, count]] : [];
  });
  // Two calls have left enough living wolves by the second loop.
  until(f, () => warlordOwn(f.fight).loop === 1 && !!lane(), 'second loop wolf');
  const first = lane()!.ownerId;
  expect(shown()).toEqual([[first, 1]]);
  until(f, () => lane()?.phase === 'live', 'first lunge');
  expect(shown()).toEqual([[first, 1]]);
  until(f, () => !lane(), 'first recovery');
  expect(shown()).toEqual([]);
  until(f, () => !!lane(), 'second wolf');
  expect(huntHand(f.fight)).toBe('held');
  expect(lane()!.ownerId).not.toBe(first);
  expect(shown()).toEqual([[lane()!.ownerId, 2]]);
  until(f, () => !lane(), 'second recovery');
  expect(huntHand(f.fight)).toBe('held');
  expect(shown()).toEqual([]);
});

it('draws distinct pale four-toed tracks on the trailing side of either facing', () => {
  for (const facing of [-1, 1] as const) for (const count of [1, 2] as const) {
    const { sink, parts } = recorder(.02);
    const wolf = { ...item('enemy', { look: 'enemy_la2_dire_wolf', facing }), wolfCount: count };
    paintWolfCount(wolf, sink, 1.2, .8);
    const pale = parts.filter(p => p.colour === 0xfff1ce);
    expect(pale).toHaveLength(5 * count);
    expect(pale.filter(p => p.sx > p.sy)).toHaveLength(count);
    expect(parts.every(p => p.x * facing + Math.max(p.sx, p.sy) < -.6)).toBe(true);
    parts.length = 0;
    paintWolfCount({ ...wolf, deadAt: 0 }, sink, 1.2, .8);
    expect(parts).toEqual([]);
  }
});
