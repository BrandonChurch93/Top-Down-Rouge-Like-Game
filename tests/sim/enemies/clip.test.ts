// The clip of a push (BALANCE-build.md l.112; GAME-PLAN-exact-rules.md l.95): along its own line, stopped
// at the wall of a locked ring (ENEMIES-bosses.md l.84), whoever asked the push.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Vec } from '../../../src/sim/contract/index';
import { clipShare } from '../../../src/sim/enemies/clip';
import { bodiesOf, enemies, makeBed } from './driver';
import type { Bed } from './driver';

const probe = makeBed();
const bodies = bodiesOf(probe);
const regular = bodies.find((b) => b.form === 'regular')!;
const elite = bodies.find((b) => b.form === 'elite')!;
const named = bodies.find((b) => b.form === 'namedElite')!;
const cap = settingNumber('control_push_cap_L');
const ringR = settingNumber('boss_arena_radius_L');
const len = (v: Vec | undefined): number => (v ? Math.sqrt(v.x * v.x + v.y * v.y) : 0);

/** A ring fight round the rider, as the boss module leaves it in the state. */
function fightOf(bed: Bed, stage: BossFight['stage'] = 'fight', locked = true): BossFight {
  const at = bed.state.rider.pos;
  const fight: BossFight = {
    fight: 0, last: false, card: '', enemyId: -1, stage, warningUntil: bed.state.clock.tick,
    ring: { x: at.x, y: at.y, r: ringR, locked }, open: false, openUntil: bed.state.clock.tick, own: {},
  };
  bed.state.boss = fight;
  return fight;
}

/** A helper held where it stands (a slow of nought), `out` L from the ring's centre along +x. */
function helperAt(bed: Bed, out: number, side = 0): Enemy {
  const c = bed.state.rider.pos;
  const e = bed.put(regular.body, 'helper', { x: c.x + out, y: c.y + side });
  e.slowMult = 0;
  return e;
}

const out = (bed: Bed, e: Enemy): number => len({ x: e.pos.x - bed.state.boss!.ring!.x, y: e.pos.y - bed.state.boss!.ring!.y });

describe('the clip of a push at the ring wall', () => {
  it('a helper pushed at the wall stops at it: a weapon\'s push, and the Rise again\'s', () => {
    for (const how of ['weapon', 'rise again'] as const) {
      const bed = makeBed();
      fightOf(bed);
      const e = helperAt(bed, 0);
      const most = ringR - e.radius;
      e.pos = { x: bed.state.rider.pos.x + most - cap / 4, y: bed.state.rider.pos.y };
      const from = { ...e.pos };
      if (how === 'weapon') sharedStatus(e).push = { x: cap, y: 0, tick: bed.state.clock.tick };
      else enemies.push!(bed.state, bed.ctx, bed.state.rider.pos, ringR, cap);
      // What was asked is the whole request: the clip is not in the asking.
      expect(len(sharedStatus(e).push), how).toBeCloseTo(cap);
      bed.step();
      expect(sharedStatus(e).push, how).toBeUndefined();
      expect(out(bed, e), how).toBeCloseTo(most);
      expect(e.pos.x - from.x, how).toBeCloseTo(cap / 4);
      expect(e.pos.y, how).toBe(from.y);
      // Pushed again at the wall it stays on it.
      sharedStatus(e).push = { x: cap, y: 0, tick: bed.state.clock.tick };
      bed.step();
      expect(out(bed, e), how).toBeCloseTo(most);
    }
  });

  it('a body pushed along a line that ends past the wall stops on the line: it does not slide', () => {
    const bed = makeBed();
    fightOf(bed);
    const e = helperAt(bed, 0);
    const most = ringR - e.radius;
    e.pos = { x: bed.state.rider.pos.x + most - cap / 2, y: bed.state.rider.pos.y };
    const from = { ...e.pos };
    const push = { x: cap * Math.SQRT1_2, y: cap * Math.SQRT1_2 };
    // The whole of it would end past the wall.
    expect(len({ x: from.x + push.x - bed.state.rider.pos.x, y: from.y + push.y - bed.state.rider.pos.y })).toBeGreaterThan(most);
    sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
    bed.step();
    const went = { x: e.pos.x - from.x, y: e.pos.y - from.y };
    // On the wall, on the push's own line (no part across it), short of the whole.
    expect(out(bed, e)).toBeCloseTo(most);
    expect(went.x * push.y - went.y * push.x).toBeCloseTo(0);
    expect(went.x).toBeGreaterThan(0);
    expect(len(went)).toBeLessThan(cap);
    // A slide would have carried it on round the wall to the whole length.
    expect(clipShare(bed.state, { ...e, pos: from }, push)).toBeCloseTo(len(went) / cap);
  });

  it('a push that ends inside the wall is taken whole, and so is every push with no locked ring', () => {
    const push = { x: cap * Math.SQRT1_2, y: -cap * Math.SQRT1_2 };
    const run = (set: (bed: Bed) => void, outBy: number): Vec => {
      const bed = makeBed();
      set(bed);
      const e = helperAt(bed, outBy);
      const from = { ...e.pos };
      sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
      bed.step();
      return { x: e.pos.x - from.x, y: e.pos.y - from.y };
    };
    // Inside the ring, far from the wall.
    const inside = run((bed) => void fightOf(bed), 0);
    expect(inside.x).toBeCloseTo(push.x);
    expect(inside.y).toBeCloseTo(push.y);
    // At the wall's place with no fight, with the ring not yet locked (the warning), and after the kill.
    const sets: ((bed: Bed) => void)[] = [() => undefined, (bed) => void fightOf(bed, 'warning', false), (bed) => void fightOf(bed, 'dead')];
    for (const set of sets) {
      const went = run(set, ringR);
      expect(went.x).toBeCloseTo(push.x);
      expect(went.y).toBeCloseTo(push.y);
    }
  });

  it('a helper that stands on the wall as it comes in: pushed outward it stays, pushed inward it goes', () => {
    const bed = makeBed();
    fightOf(bed);
    const e = helperAt(bed, ringR);
    const from = { ...e.pos };
    sharedStatus(e).push = { x: cap, y: 0, tick: bed.state.clock.tick };
    bed.step();
    expect(e.pos).toEqual(from);
    expect(sharedStatus(e).push).toBeUndefined();
    sharedStatus(e).push = { x: -cap, y: 0, tick: bed.state.clock.tick };
    bed.step();
    expect(e.pos.x - from.x).toBeCloseTo(-cap);
    expect(e.pos.y).toBe(from.y);
    // Along the wall from outside it (a line that never comes inside): no farther than the line's nearest point.
    const side = helperAt(bed, ringR);
    const start = { ...side.pos };
    sharedStatus(side).push = { x: 0, y: cap, tick: bed.state.clock.tick };
    bed.step();
    expect(side.pos).toEqual(start);
  });

  it('the share of a push and its count per victim in a tick stand as they were, in a locked ring too', () => {
    const bed = makeBed();
    fightOf(bed);
    const c = bed.state.rider.pos;
    const most = (e: Enemy): number => ringR - e.radius;
    const put = [
      bed.put(regular.body, 'helper', { x: c.x + ringR / 2, y: c.y }),
      bed.put(elite.body, 'elite', { x: c.x - ringR / 2, y: c.y }),
      bed.put(named.body, 'namedElite', { x: c.x, y: c.y + ringR / 2 }),
    ];
    const shares = [1, proseNumber('other_elite_push_share_most'), proseNumber('named_elite_push_share_moving')];
    put.forEach((e, i) => expect(enemies.pushShare!(bed.state, bed.ctx, e), e.form).toBe(shares[i]));
    // Asked twice in a tick the longer stands, never more than control_push_cap_L: the ask knows no wall.
    enemies.push!(bed.state, bed.ctx, c, ringR, cap / 2);
    enemies.push!(bed.state, bed.ctx, c, ringR, cap + cap);
    put.forEach((e, i) => expect(len(sharedStatus(e).push), e.form).toBeCloseTo(Math.min((cap + cap) * shares[i]!, cap)));
    // And what each takes is its ask or less, never past the wall.
    const asked = put.map((e) => len(sharedStatus(e).push));
    const from = put.map((e) => ({ ...e.pos }));
    for (const e of put) e.slowMult = 0;
    bed.step();
    put.forEach((e, i) => {
      const went = len({ x: e.pos.x - from[i]!.x, y: e.pos.y - from[i]!.y });
      expect(went, e.form).toBeLessThanOrEqual(asked[i]! + Number.EPSILON);
      expect(out(bed, e), e.form).toBeLessThanOrEqual(most(e) + cap * Number.EPSILON);
    });
  });
});
