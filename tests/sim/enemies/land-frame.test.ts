// The frame of the land rules that live in files of their own (game-plan/ENEMIES-behaviours.md l.502 to
// l.535): the list (rules.ts) and its three calls (an authored attack ended, a body was killed, once a
// tick), a cast of several hazards as one instance, a footprint of any shape, the site's rest. Every number
// is read from the data or from the bodies' cards.
import { afterEach, describe, expect, it } from 'vitest';
import { addHazard, sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard, State, Vec } from '../../../src/sim/contract/index';
import { eliteAttackNumber, enemyCards } from '../../../src/data/index';
import { legOf } from '../../../src/sim/enemies/charger';
import type { LandRule, RuleEnd } from '../../../src/sim/enemies/frame';
import { bodyDef, bodyId, hostOf } from '../../../src/sim/enemies/index';
import { inView, layRule, onFloor, restSite, ruleCap, ruleInPlay, siteFree } from '../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS, has as hasField, num } from '../../../src/sim/enemies/reads';
import { RULES, anyRuleEnds } from '../../../src/sim/enemies/rules';
import { makeBed } from './driver';
import type { Bed } from './driver';
import { pairAtItsStart } from './pair-start';

const SHARED = 'Triple Briar Lunge, Alpha Dire Wolf';
const HOOK = 'Hook, Swarmer';
const CUT = 'Cut-in, Pack Flanker';
const BOLT = 'Single Bolt, Skirmisher';
const FAN = 'Fan Shot, elite Skirmisher';
const FUSE = 'Lit Fuse, Sapper';
const RAM = 'Ram, Telegraphed Charger';
const TURNBACK = 'Turnback Ram, elite Telegraphed Charger';
const SNAP = 'Shell Snap, Splitter';
const TOAD = 'Acid Glob and Puddle, LA3 Venom Toad';
/** A rule of the test's own, under a cap the data names. */
const RULE = 'A rule of the test';
const CAP = 'LandRule.ShatterShardsCap';

interface Spy { rule: LandRule; ends: { id: number; tick: number; end: RuleEnd; pos: Vec; st: unknown; gone: boolean }[]; died: number[]; ticks: number[] }

/** The riders' doubles and the rules a test put on the list: taken off again after each test. */
const doubled: object[] = [];
let listed = 0;
afterEach(() => {
  (RULES as LandRule[]).splice(RULES.length - listed, listed);
  listed = 0;
  for (const rider of doubled.splice(0)) {
    delete (rider as { wayOut?: unknown }).wayOut;
    delete (rider as { tellWayOut?: unknown }).tellWayOut;
  }
});

/** A rule that notes every call the module makes of it, put on the module's list. */
function spy(bed: Bed): Spy {
  const s: Spy = { rule: { rule: RULE }, ends: [], died: [], ticks: [] };
  s.rule.ended = (state, _ctx, _host, e, end) => void s.ends.push({ id: e.id, tick: state.clock.tick, end: { ...end, at: { ...end.at }, dir: { ...end.dir } }, pos: { ...e.pos }, st: e.ai['st'], gone: e.gone });
  s.rule.died = (_state, _ctx, _host, e) => void s.died.push(e.id);
  s.rule.tick = (state) => void s.ticks.push(state.clock.tick);
  (RULES as LandRule[]).push(s.rule);
  listed += 1;
  void bed;
  return s;
}

function double(bed: Bed, open: () => boolean): { asks: number[]; told: string[] } {
  const way = { asks: [] as number[], told: [] as string[] };
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State, _ctx: unknown, laid: readonly unknown[]) {
      expect(laid.length).toBe(0);
      way.asks.push(state.hazards.filter((h) => h.attack === RULE && h.own['rest'] !== true).length);
      return open() ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: (_state: State, outcome: string) => void way.told.push(outcome),
  });
  return way;
}

function until(bed: Bed, stop: () => boolean, most = 2000): number {
  for (let n = 1; n <= most; n++) {
    bed.step();
    if (stop()) return n;
  }
  throw new Error('The bed never came to the stop');
}
const near = (a: Vec, b: Vec): void => {
  expect(a.x).toBeCloseTo(b.x);
  expect(a.y).toBeCloseTo(b.y);
};
const unit = (v: Vec): void => expect(v.x * v.x + v.y * v.y).toBeCloseTo(1);
const put = (bed: Bed, land: string, name: string, form: EnemyForm, dx: number): Enemy => {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, land, name), form, { x: rider.x + dx, y: rider.y });
};
/** A body of the module's own cards where its first card's "When" holds. */
const own = (bed: Bed, name: string, form: EnemyForm): Enemy => {
  const card = bodyDef(bed.data, bodyId(bed.data, 'LA1', name), form).cards[0]!;
  const e = put(bed, 'LA1', name, form, (card.minL + card.rangeL) / 2);
  // A pair is set where its card lets the second cut follow, in its first tell (./pair-start.ts).
  return card.pair ? pairAtItsStart(bed, e) : e;
};
const mid = (h: string): number => (num(h, 'rangeFrom_L') + num(h, 'range_L')) / 2;
/** A Charger in its card's band, held where it stands (a root is a slow of nought) until its tell begins. */
const rammer = (bed: Bed, form: EnemyForm, heading: string): Enemy => {
  const e = put(bed, 'LA1', 'Battering Rammer', form, mid(heading));
  e.slowMult = 0;
  until(bed, () => e.ai['st'] === 'tell');
  e.slowMult = 1;
  return e;
};
/** A far body that comes to no card within a test, and a far place clear of every body. */
const FAR: Vec = { x: 40, y: 40 };
const idle = (bed: Bed): Enemy => put(bed, 'LA1', 'Boar Raider', 'regular', 0 - FAR.x * 8);
const ray = (bed: Bed, e: Enemy, at: Vec, to: Vec, r: number, live = 60): Omit<Hazard, 'id'> => ({
  ownerId: e.id, owner: 'enemies', attack: RULE, class: NEUTRAL_CLASS, phase: 'tell',
  shape: { kind: 'capsule', x0: at.x, y0: at.y, x1: to.x, y1: to.y, r }, liveAt: bed.state.clock.tick + live, endAt: bed.state.clock.tick + live + live, once: true, raw: 0,
  effect: 'none', own: { hand: 'test.ray', stays: true },
});
const disk = (at: Vec, r: number) => ({ kind: 'circle' as const, x: at.x, y: at.y, r });
const laterLevel = (bed: Bed): void => {
  bed.state.meta.level = { ...bed.state.meta.level, level: eliteAttackNumber(SHARED, 'snagCapLaterFromLevel') };
};
const R = (): number => num(BOLT, 'shotDiameter_L') / 2;
const fan = (bed: Bed, e: Enemy, at: Vec = FAR): Omit<Hazard, 'id'>[] => {
  const len = num(BOLT, 'shotReach_L') / 2;
  // Three rays from one point, each with a time of its own.
  return [ray(bed, e, at, { x: at.x + len, y: at.y }, R(), 60), ray(bed, e, at, { x: at.x, y: at.y + len }, R(), 70), ray(bed, e, at, { x: at.x, y: at.y - len }, R(), 80)];
};

describe('The land rules\' list: the rules in files of their own', () => {
  it('holds the six rules of lands 2, 3, 4, 5, 7 and 8 by the names of their cards, in the plan\'s order (Briar Snags and Lingering Bile for their giant alone, ENEMIES-bosses.md l.612; Cinder Fall is the kill\'s)', () => {
    const names = ['Briar Snags', 'Lingering Bile', 'Sand Ridges', 'Shatter Shards', 'Fae Glamour', 'Geometric Formation'];
    expect(RULES.map((r) => r.rule)).toEqual(names);
    for (const name of names) expect(enemyCards.filter((c) => c.heading.split(',')[0] === name).length).toBe(1);
  });

  it('a rule on the list is called once a tick before the bodies think, whether bodies stand or none', () => {
    const bed = makeBed();
    const s = spy(bed);
    bed.step(3);
    expect(s.ticks.length).toBe(3);
    expect(s.ticks).toEqual([s.ticks[0]!, s.ticks[0]! + 1, s.ticks[0]! + 2]);
    expect(s.ticks[2]).toBe(bed.state.clock.tick);
    // Set down at the far end of its first card's reach: outside the touch, where a body still walks (O969: the chase ends at touch).
    const e = put(bed, 'LA1', 'Boar Raider', 'regular', bodyDef(bed.data, bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular').cards[0]!.rangeL);
    const seen: number[] = [];
    s.rule.tick = (state) => void seen.push(state.enemies.find((o) => o.id === e.id)!.pos.x);
    const before = e.pos.x;
    bed.step();
    // The body had not moved yet when the rule was called on the tick.
    expect(seen).toEqual([before]);
    expect(e.pos.x).not.toBe(before);
  });
});

describe('The land rules\' list: an authored attack ended', () => {
  it('a Hook: once, on the tick its strike ends, at the fan\'s tip along its locked bearing', () => {
    const bed = makeBed();
    const s = spy(bed);
    const e = own(bed, 'Boar Raider', 'regular');
    const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
    let locked: Vec | undefined;
    until(bed, () => {
      if (e.ai['st'] === 'strike') locked = { x: e.ai['ox'] as number, y: e.ai['oy'] as number };
      return s.ends.length > 0;
    });
    const got = s.ends[0]!;
    expect([got.id, got.st, got.end.card, got.end.blocked]).toEqual([e.id, 'recover', HOOK, false]);
    unit(got.end.dir);
    near(got.end.at, { x: locked!.x + got.end.dir.x * card.reachL, y: locked!.y + got.end.dir.y * card.reachL });
    bed.step(bed.ctx.ticks(card.recoveryS));
    expect(s.ends.length).toBe(1);
  });

  it('a Cut-in: once, at the stopped feet; a rooted rush is told as blocked where it stopped', () => {
    for (const rooted of [false, true]) {
      const bed = makeBed();
      const s = spy(bed);
      const e = own(bed, 'Gargoyle Hound', 'regular');
      const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
      // Where the rush began: the feet of its tell.
      let from = { ...e.pos };
      until(bed, () => {
        if (e.ai['st'] === 'tell') from = { ...e.pos };
        return e.ai['st'] === 'strike';
      });
      bed.step();
      if (rooted) sharedStatus(e).rootUntil = bed.state.clock.tick + bed.ctx.ticks(card.strikeS + card.recoveryS);
      until(bed, () => s.ends.length > 0);
      const got = s.ends[0]!;
      expect([got.st, got.end.card, got.end.blocked]).toEqual(['recover', CUT, rooted]);
      expect(got.end.at).toEqual(got.pos);
      unit(got.end.dir);
      const went = Math.sqrt((got.pos.x - from.x) * (got.pos.x - from.x) + (got.pos.y - from.y) * (got.pos.y - from.y));
      if (rooted) expect(went).toBeLessThan(card.reachL);
      else expect(went).toBeCloseTo(card.reachL);
      bed.step(bed.ctx.ticks(card.recoveryS) + 1);
      expect(s.ends.length).toBe(1);
    }
  });

  it('an elite\'s pair: once, after the last completed movement alone', () => {
    for (const name of ['Boar Raider', 'Gargoyle Hound']) {
      const bed = makeBed();
      const s = spy(bed);
      const e = own(bed, name, 'elite');
      const card = bodyDef(bed.data, e.body, 'elite').cards[0]!;
      expect(card.pair).toBe(true);
      let cuts = 0;
      let was = '';
      until(bed, () => {
        if (e.ai['st'] === 'strike' && was !== 'strike') cuts += 1;
        was = e.ai['st'] as string;
        return s.ends.length > 0 || (cuts > 0 && was === 'move');
      });
      expect(s.ends.length, name).toBe(1);
      // Both cuts ran (the rider stands in reach): the end is told when the second cut's strike is over.
      expect(cuts, name).toBe(2);
      expect(s.ends[0]!.end.card).toBe(card.heading);
      until(bed, () => e.ai['st'] === 'move');
      expect(s.ends.length, name).toBe(1);
    }
  });

  it('a pair\'s first rush that a root stopped and no second followed: told at its recovery\'s end, as blocked', () => {
    const bed = makeBed();
    const s = spy(bed);
    const e = own(bed, 'Gargoyle Hound', 'elite');
    const card = bodyDef(bed.data, e.body, 'elite').cards[0]!;
    until(bed, () => e.ai['st'] === 'strike');
    bed.step();
    // Rooted, and the rider gone out of the second cut's reach, so that none follows.
    sharedStatus(e).rootUntil = bed.state.clock.tick + bed.ctx.ticks(card.strikeS + card.recoveryS);
    bed.step();
    expect(e.ai['st']).toBe('recover');
    expect(e.ai['cutShort']).toBe(1);
    expect(s.ends).toEqual([]);
    bed.state.rider.pos = { x: e.pos.x + card.rangeL * 4, y: e.pos.y + card.rangeL * 4 };
    until(bed, () => e.ai['st'] === 'move');
    expect(s.ends.map((x) => [x.end.blocked, x.end.card])).toEqual([[true, card.heading]]);
    expect(s.ends[0]!.end.at).toEqual(s.ends[0]!.pos);
    expect(e.ai['cutShort']).toBeUndefined();
  });

  it('a Skirmisher\'s shot: once where it ended, on its own bearing; of a fan the centre ray alone; none for a shot whose shooter fell', () => {
    for (const [form, heading] of [['regular', BOLT], ['elite', FAN]] as const) {
      const bed = makeBed();
      const s = spy(bed);
      const e = put(bed, 'LA1', 'Brigand Crossbowman', form, mid(heading));
      let end: Vec | undefined;
      let dir: Vec | undefined;
      let last = -1;
      until(bed, () => {
        const shots = bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule');
        const shot = shots[0];
        if (shot && !end) {
          expect(shots.length).toBe(hasField(heading, 'rays') ? num(heading, 'rays') : 1);
          const ticks = bed.ctx.ticks(num(heading, 'shotTravel_s'));
          const step = Math.sqrt((shot.own['vx'] as number) * (shot.own['vx'] as number) + (shot.own['vy'] as number) * (shot.own['vy'] as number));
          end = { x: shot.prev!.x + (shot.own['vx'] as number) * ticks, y: shot.prev!.y + (shot.own['vy'] as number) * ticks };
          dir = { x: (shot.own['vx'] as number) / step, y: (shot.own['vy'] as number) / step };
          last = shot.endAt;
          // The rider leaves the line, so that every ray flies its whole reach.
          bed.state.rider.pos = { x: shot.prev!.x, y: shot.prev!.y + num(heading, 'shotReach_L') * 4 };
        }
        return s.ends.length > 0;
      });
      expect(bed.state.clock.tick).toBe(last);
      bed.step(2);
      expect(s.ends.length, heading).toBe(1);
      const got = s.ends[0]!;
      expect([got.id, got.end.card, got.end.blocked]).toEqual([e.id, heading, false]);
      near(got.end.at, end!);
      near(got.end.dir, dir!);
    }
    // A Venom Toad's glob is told by the Toad's own card.
    const marsh = makeBed();
    const t = spy(marsh);
    const toad = put(marsh, 'LA3', 'Venom Toad', 'regular', mid(BOLT));
    until(marsh, () => t.ends.length > 0);
    expect([t.ends[0]!.id, t.ends[0]!.end.card]).toEqual([toad.id, TOAD]);
    const bed = makeBed();
    const s = spy(bed);
    const e = put(bed, 'LA1', 'Brigand Crossbowman', 'regular', mid(BOLT));
    until(bed, () => bed.state.hazards.some((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule'));
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
    bed.step(bed.ctx.ticks(num(BOLT, 'shotTravel_s')) + 1);
    expect(s.ends).toEqual([]);
  });

  it('a Lit Fuse: once at the live blast\'s centre, before the Sapper leaves; a Dead Fuse is a death and no end', () => {
    const bed = makeBed();
    const s = spy(bed);
    const e = put(bed, 'LA1', 'Siege Sapper', 'regular', num(FUSE, 'range_L') / 2);
    until(bed, () => s.ends.length > 0);
    const got = s.ends[0]!;
    expect([got.id, got.end.card, got.end.blocked]).toEqual([e.id, FUSE, false]);
    expect(got.end.at).toEqual(got.pos);
    unit(got.end.dir);
    expect(got.end.dir).toEqual({ x: e.ai['fx'], y: e.ai['fy'] });
    // Told while the body still stood (the place it holds may pass to a follow-up), and then it left.
    expect(got.gone).toBe(false);
    expect(e.gone).toBe(true);
    // The blast is no kill by the rider or by another body: the rule's `died` is not called for it.
    expect(s.died).toEqual([]);
    bed.step(3);
    expect(s.ends.length).toBe(1);

    const dead = makeBed();
    const t = spy(dead);
    const f = put(dead, 'LA1', 'Siege Sapper', 'regular', num(FUSE, 'range_L') / 2);
    until(dead, () => f.ai['st'] === 'tell');
    dead.ctx.modules.enemies.kill(dead.state, dead.ctx, f.id, null);
    dead.step(dead.ctx.ticks(num(FUSE, 'tell_s') + num(FUSE, 'strike_s')) + 2);
    expect(t.ends).toEqual([]);
    expect(t.died).toEqual([f.id]);
  });

  it('a Shell Snap: once, on the tick its strike ends, at the middle of its box\'s far side', () => {
    const bed = makeBed();
    const s = spy(bed);
    const e = put(bed, 'LA4', 'Sand Wraith', 'regular', num(SNAP, 'range_L') / 2);
    until(bed, () => s.ends.length > 0);
    const got = s.ends[0]!;
    expect([got.id, got.st, got.end.card, got.end.blocked]).toEqual([e.id, 'recover', SNAP, false]);
    unit(got.end.dir);
    expect(got.end.dir).toEqual({ x: e.ai['dx'], y: e.ai['dy'] });
    const len = num(SNAP, 'boxLength_L');
    near(got.end.at, { x: got.pos.x + got.end.dir.x * len, y: got.pos.y + got.end.dir.y * len });
    bed.step(bed.ctx.ticks(num(SNAP, 'recovery_s')) + 1);
    expect(s.ends.length).toBe(1);
  });

  it('a Ram: once at the stopped feet when its travel ends; a rooted Ram is told as blocked', () => {
    for (const rooted of [false, true]) {
      const bed = makeBed();
      const s = spy(bed);
      const e = rammer(bed, 'regular', RAM);
      const from = { ...e.pos };
      until(bed, () => e.ai['st'] === 'strike');
      bed.step();
      if (rooted) sharedStatus(e).rootUntil = bed.state.clock.tick + bed.ctx.ticks(num(RAM, 'strike_s'));
      until(bed, () => s.ends.length > 0);
      const got = s.ends[0]!;
      expect([got.id, got.st, got.end.card, got.end.blocked]).toEqual([e.id, 'recover', RAM, rooted]);
      expect(got.end.at).toEqual(got.pos);
      expect(got.end.dir).toEqual({ x: e.ai['dx'], y: e.ai['dy'] });
      unit(got.end.dir);
      // A Ram that nothing stopped went its lane's whole length, and no step more.
      const went = Math.sqrt((got.pos.x - from.x) * (got.pos.x - from.x) + (got.pos.y - from.y) * (got.pos.y - from.y));
      const lane = legOf(bed.state, bed.ctx, e, 0).len;
      if (rooted) expect(went).toBeLessThan(lane);
      else expect(went).toBeCloseTo(lane);
      bed.step(bed.ctx.ticks(num(RAM, 'recovery_s')) + 1);
      expect(s.ends.length).toBe(1);
    }
  });

  it('an elite\'s Turnback Ram: once, after its return; or after its first leg when no return follows, blocked as that leg was', () => {
    const bed = makeBed();
    const s = spy(bed);
    const e = rammer(bed, 'elite', TURNBACK);
    const legs: number[] = [];
    let was = '';
    until(bed, () => {
      if (e.ai['st'] === 'strike' && was !== 'strike') legs.push(bed.state.clock.tick);
      was = e.ai['st'] as string;
      return was === 'move' && legs.length > 0;
    });
    expect(s.ends.length).toBe(1);
    expect(s.ends[0]!.end.card).toBe(TURNBACK);
    expect(s.ends[0]!.end.blocked).toBe(false);
    // The return ran (the rider stands in its range): the end is told after the second leg's travel.
    expect(legs.length).toBe(2);
    expect(s.ends[0]!.tick).toBeGreaterThan(legs[1]!);
    expect(s.ends[0]!.tick).toBeLessThan(bed.state.clock.tick);

    const short = makeBed();
    const t = spy(short);
    const f = rammer(short, 'elite', TURNBACK);
    until(short, () => f.ai['st'] === 'strike');
    short.step();
    sharedStatus(f).rootUntil = short.state.clock.tick + short.ctx.ticks(num(TURNBACK, 'strike_s'));
    short.step();
    expect(f.ai['st']).toBe('recover');
    expect((f.ai['charger'] as { short?: number }).short).toBe(1);
    expect(t.ends).toEqual([]);
    // The rider is gone out of the return's range: no return follows.
    short.state.rider.pos = { x: f.pos.x + num(TURNBACK, 'range_L') * 4, y: f.pos.y + num(TURNBACK, 'range_L') * 4 };
    until(short, () => f.ai['st'] === 'move');
    expect(t.ends.map((x) => [x.end.blocked, x.end.card, x.st, x.tick])).toEqual([[true, TURNBACK, 'recover', short.state.clock.tick]]);
    expect(t.ends[0]!.end.at).toEqual(t.ends[0]!.pos);
    expect((f.ai['charger'] as { short?: number }).short).toBeUndefined();
    // The bearing is the leg's own as it was locked, not the way the body turned after its travel.
    expect(t.ends[0]!.end.dir).toEqual({ x: f.ai['dx'], y: f.ai['dy'] });
    expect(t.ends[0]!.end.dir).not.toEqual({ x: f.ai['fx'], y: f.ai['fy'] });
  });
});

describe('The land rules\' list: a body was killed', () => {
  it('a kill and a death by another body\'s blast are told once each; a removal of any kind is not', () => {
    const bed = makeBed();
    const s = spy(bed);
    const a = idle(bed);
    bed.step();
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, a.id, null);
    expect(s.died).toEqual([a.id]);
    for (const how of ['clearedOnScreen', 'silent', 'withdrawn', 'faded'] as const) {
      const b = idle(bed);
      bed.step();
      bed.ctx.modules.enemies.remove(bed.state, bed.ctx, b.id, how);
    }
    expect(s.died).toEqual([a.id]);
    // A Sapper's live blast kills the body beside it: a real death.
    const sapper = put(bed, 'LA1', 'Siege Sapper', 'regular', num(FUSE, 'range_L') / 2);
    const by = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: sapper.pos.x, y: sapper.pos.y + sapper.radius * 2 });
    by.hp = Number.MIN_VALUE;
    until(bed, () => sapper.gone);
    expect(by.gone).toBe(true);
    expect(s.died).toEqual([a.id, by.id]);
  });
});

describe('The land rules\' frame: a cast of several hazards is one instance', () => {
  it('layRule lays the cast with the rule\'s name, the place on the first and the cast\'s number on all; the cap counts it once while any of it stands', () => {
    const bed = makeBed();
    laterLevel(bed);
    const way = double(bed, () => true);
    const e = idle(bed);
    bed.step();
    const host = hostOf(bed.state, bed.ctx);
    const laid = layRule(bed.state, bed.ctx, host, e, CAP, fan(bed, e))!;
    expect(laid.length).toBe(3);
    expect(laid.map((h) => [h.own['rule'], h.own['place'], h.own['part'], h.own['cast'], h.own['hand'], h.own['stays']])).toEqual([
      [RULE, true, undefined, laid[0]!.id, 'test.ray', true], [RULE, undefined, true, laid[0]!.id, 'test.ray', true], [RULE, undefined, true, laid[0]!.id, 'test.ray', true],
    ]);
    // The way out was asked once, with all three on the ground, and told as begun.
    expect(way.asks).toEqual([3]);
    expect(way.told).toEqual(['begun']);
    expect(ruleInPlay(bed.state, RULE)).toBe(1);
    laid[0]!.phase = 'spent';
    expect(ruleInPlay(bed.state, RULE)).toBe(1);
    laid[1]!.phase = 'spent';
    expect(ruleInPlay(bed.state, RULE)).toBe(1);
    laid[2]!.phase = 'spent';
    expect(ruleInPlay(bed.state, RULE)).toBe(0);
  });

  it('a second cast is a second instance, and the rule\'s cap refuses the one past it', () => {
    const bed = makeBed();
    laterLevel(bed);
    const e = idle(bed);
    bed.step();
    const host = hostOf(bed.state, bed.ctx);
    const cap = ruleCap(bed.state, bed.ctx, CAP);
    const reach = num(BOLT, 'shotReach_L');
    for (let i = 0; i < cap; i++) {
      expect(layRule(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, CAP, [ray(bed, e, { x: FAR.x + reach * 2 * i, y: FAR.y }, { x: FAR.x + reach * 2 * i, y: FAR.y + reach / 2 }, R()), ray(bed, e, { x: FAR.x + reach * 2 * i, y: FAR.y - reach }, { x: FAR.x + reach * 2 * i, y: FAR.y - reach / 2 }, R())]), `${i}`).not.toBeNull();
      expect(ruleInPlay(bed.state, RULE)).toBe(i + 1);
      // The land's place of the cast before is given back for the test's sake: the cap alone is asked.
      for (const h of bed.state.hazards) delete h.own['place'];
    }
    const before = bed.state.hazards.length;
    expect(layRule(bed.state, bed.ctx, host, e, CAP, fan(bed, e, { x: FAR.x, y: FAR.y + reach * 4 }))).toBeNull();
    expect(bed.state.hazards.length).toBe(before);
  });

  it('a cast with no way out is taken off whole: nothing laid, no rest, told as cancelled; one with no init is nothing', () => {
    const bed = makeBed();
    const way = double(bed, () => false);
    const e = idle(bed);
    bed.step();
    const host = hostOf(bed.state, bed.ctx);
    const before = bed.state.hazards.map((h) => h.id);
    expect(layRule(bed.state, bed.ctx, host, e, CAP, fan(bed, e))).toBeNull();
    expect(bed.state.hazards.map((h) => h.id)).toEqual(before);
    expect(way.asks).toEqual([3]);
    expect(way.told).toEqual(['cancelled']);
    expect(layRule(bed.state, bed.ctx, host, e, CAP, [])).toBeNull();
    expect(way.asks).toEqual([3]);
  });

  it('a cast takes one place of the land, held by its first hazard; with none free it is not laid', () => {
    const bed = makeBed();
    laterLevel(bed);
    const e = idle(bed);
    bed.step();
    const reach = num(BOLT, 'shotReach_L');
    const budget = bed.state.hazards.length;
    let n = 0;
    // Casts of other rules' names, so that the land's places alone say no.
    for (; n < 64; n++) {
      const at = { x: FAR.x + reach * 2 * n, y: FAR.y };
      const inits = fan(bed, e, at).map((init) => ({ ...init, attack: `${RULE} ${n}` }));
      if (!layRule(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, CAP, inits)) break;
      bed.step();
    }
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(64);
    // Each cast that was laid holds one place, on its first hazard.
    expect(bed.state.hazards.filter((h) => h.own['place'] === true).length).toBe(n);
    expect(bed.state.hazards.filter((h) => h.own['part'] === true).length).toBe(n * 2);
    expect(budget).toBe(0);
  });

  it('a bed\'s host with no cast lays the hazards as they are given', () => {
    const bed = makeBed();
    const e = idle(bed);
    bed.step();
    const host = { ...hostOf(bed.state, bed.ctx) };
    delete host.cast;
    delete host.follow;
    expect(layRule(bed.state, bed.ctx, host, e, CAP, fan(bed, e))!.length).toBe(3);
    const one = layRule(bed.state, bed.ctx, host, e, CAP, [{ ...ray(bed, e, { x: 0 - FAR.x, y: FAR.y }, { x: 0 - FAR.x, y: FAR.y + 1 }, R()), attack: `${RULE} 2` }])!;
    expect(one.length).toBe(1);
    // One hazard is no cast: it carries the rule and the place, and no cast's number.
    expect([one[0]!.own['rule'], one[0]!.own['place'], one[0]!.own['part'], one[0]!.own['cast']]).toEqual([`${RULE} 2`, true, undefined, undefined]);
  });

  it('a cast one of whose shapes lies on a standing footprint is not laid at all', () => {
    const bed = makeBed();
    laterLevel(bed);
    const way = double(bed, () => true);
    const e = idle(bed);
    bed.step();
    const len = num(BOLT, 'shotReach_L') / 2;
    // Another rule's patch on the far end of the third ray alone.
    addHazard(bed.state, { ...ray(bed, e, FAR, FAR, R()), shape: disk({ x: FAR.x, y: FAR.y - len }, R()), attack: 'Another rule', own: { rule: 'Another rule' } });
    const before = bed.state.hazards.length;
    expect(layRule(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, CAP, fan(bed, e))).toBeNull();
    expect(bed.state.hazards.length).toBe(before);
    expect(way.asks).toEqual([]);
  });
});

describe('The land rules\' frame: a footprint of any shape and the site\'s rest', () => {
  it('each hazard of a cast leaves its site at rest from the end of its own time, carrying the cast\'s first number', () => {
    const bed = makeBed();
    const e = idle(bed);
    bed.step();
    const laid = layRule(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, CAP, fan(bed, e))!;
    const rests = bed.state.hazards.filter((h) => h.own['rest'] === true);
    expect(rests.length).toBe(3);
    const rest = bed.ctx.ticks(eliteAttackNumber(SHARED, 'snagSiteRest_s'));
    rests.forEach((r, i) => {
      expect([r.own['of'], r.own['rule'], r.attack, r.effect, r.raw, r.endAt, r.own['stays']]).toEqual([laid[0]!.id, RULE, RULE, 'none', 0, laid[i]!.endAt + rest, true]);
      expect(r.own['site']).toEqual(laid[i]!.shape);
      expect(r.shape).toEqual({ kind: 'circle', x: FAR.x, y: FAR.y, r: 0 });
    });
    // A rest is no instance of the rule.
    for (const h of laid) h.phase = 'spent';
    expect(ruleInPlay(bed.state, RULE)).toBe(0);
    // The site is taken while it rests: a disk on the far end of a ray; free beside it; free when the rest is over.
    const tip = laid[0]!.shape as { x1: number; y1: number };
    const on = disk({ x: tip.x1 + R(), y: tip.y1 }, R());
    const off = disk({ x: tip.x1 + R() * 4, y: tip.y1 }, R());
    expect(siteFree(bed.state, on)).toBe(false);
    expect(siteFree(bed.state, off)).toBe(true);
    for (const r of rests) r.phase = 'spent';
    expect(siteFree(bed.state, on)).toBe(true);
  });

  it('restSite lays the rest of any shape for the shared rest time after the end it is given', () => {
    const bed = makeBed();
    const e = idle(bed);
    const shape = { kind: 'box' as const, x: FAR.x, y: FAR.y, hx: 2, hy: 0, w: 1 };
    const end = bed.state.clock.tick + 7;
    const r = restSite(bed.state, bed.ctx, e, RULE, HOOK, shape, end, 5);
    expect([r.endAt, r.liveAt, r.card, r.own['of'], r.ownerId, r.owner]).toEqual([end + bed.ctx.ticks(eliteAttackNumber(SHARED, 'snagSiteRest_s')), r.endAt, HOOK, 5, e.id, 'enemies']);
    expect(r.own['site']).toEqual(shape);
    expect(restSite(bed.state, bed.ctx, e, RULE, undefined, shape, end, 5).card).toBeUndefined();
  });

  it('siteFree reads a capsule and a box against a rule\'s footprint, and a disk against a capsule\'s', () => {
    const bed = makeBed();
    const e = idle(bed);
    const r = R();
    addHazard(bed.state, { ...ray(bed, e, FAR, FAR, r), shape: disk(FAR, r), own: { rule: RULE } });
    // A capsule whose middle passes over the disk, far from both of its ends.
    const across = (dy: number) => ({ kind: 'capsule' as const, x0: FAR.x - r * 20, y0: FAR.y + dy, x1: FAR.x + r * 21, y1: FAR.y + dy, r });
    expect(siteFree(bed.state, across(0))).toBe(false);
    expect(siteFree(bed.state, across(r * 1.5))).toBe(false);
    expect(siteFree(bed.state, across(r * 3))).toBe(true);
    // A capsule that ends short of the disk.
    expect(siteFree(bed.state, { kind: 'capsule', x0: FAR.x - r * 20, y0: FAR.y, x1: FAR.x - r * 3, y1: FAR.y, r })).toBe(true);
    // A box: its long side over the disk, its corner on the disk, and clear of it.
    const box = (x: number, y: number) => ({ kind: 'box' as const, x, y, hx: r * 10, hy: 0, w: r });
    expect(siteFree(bed.state, box(FAR.x + r * 3, FAR.y + r * 1.5))).toBe(false);
    expect(siteFree(bed.state, box(FAR.x + r * 10.5, FAR.y + r * 1.5))).toBe(false);
    expect(siteFree(bed.state, box(FAR.x + r * 12, FAR.y + r * 1.5))).toBe(true);
    expect(siteFree(bed.state, box(FAR.x, FAR.y + r * 3))).toBe(true);
    // End on: its short side a half radius clear of the disk's rim.
    expect(siteFree(bed.state, box(FAR.x + r * 11.5, FAR.y))).toBe(true);
    expect(siteFree(bed.state, box(FAR.x + r * 10.9, FAR.y))).toBe(false);
    // A box that stands on end.
    expect(siteFree(bed.state, { kind: 'box', x: FAR.x, y: FAR.y + r * 6, hx: 0, hy: r * 5, w: r })).toBe(false);
    expect(siteFree(bed.state, { kind: 'box', x: FAR.x, y: FAR.y + r * 7, hx: 0, hy: r * 5, w: r })).toBe(true);
    // A box of no length is its own middle only, as the rider's reader has it (the lead, Dec 3, 2026, 4:12 PM
    // MT): its width has no way to lie. With its middle off the disk it is free, though a width above or
    // below would reach the disk; with its middle on the disk it is barred.
    expect(siteFree(bed.state, { kind: 'box', x: FAR.x + r / 2, y: FAR.y + r * 1.5, hx: 0, hy: 0, w: r })).toBe(true);
    expect(siteFree(bed.state, { kind: 'box', x: FAR.x + r * 1.5, y: FAR.y + r / 2, hx: 0, hy: 0, w: r })).toBe(true);
    expect(siteFree(bed.state, { kind: 'box', x: FAR.x + r / 2, y: FAR.y + r / 2, hx: 0, hy: 0, w: r })).toBe(false);
    // And a standing mark that is a box of no length bars a site by its middle alone.
    const dot = addHazard(bed.state, { ...ray(bed, e, FAR, FAR, r), shape: { kind: 'box', x: FAR.x + r * 40, y: FAR.y, hx: 0, hy: 0, w: r }, own: { rule: RULE } });
    expect(siteFree(bed.state, disk({ x: FAR.x + r * 40, y: FAR.y + r * 1.5 }, r))).toBe(true);
    expect(siteFree(bed.state, disk({ x: FAR.x + r * 40, y: FAR.y + r / 2 }, r))).toBe(false);
    expect(dot.shape.kind).toBe('box');
    // A footprint that is no disk, capsule or box is refused aloud.
    expect(() => siteFree(bed.state, { kind: 'ring', x: 0, y: 0, rInner: 1, rOuter: 2 })).toThrow(/ring/);
    // A capsule's footprint, read by a disk.
    const other = makeBed();
    const f = idle(other);
    addHazard(other.state, { ...ray(other, f, FAR, { x: FAR.x + r * 20, y: FAR.y }, r), own: { rule: RULE } });
    expect(siteFree(other.state, disk({ x: FAR.x + r * 10, y: FAR.y + r * 1.5 }, r))).toBe(false);
    expect(siteFree(other.state, disk({ x: FAR.x + r * 10, y: FAR.y + r * 3 }, r))).toBe(true);
  });

  it('inView: a disk is visible until the whole of it lies outside the camera rectangle; onFloor: where the field moves nothing', () => {
    const bed = makeBed();
    const v = bed.state.view;
    const r = R();
    expect(inView(bed.state, { x: v.x, y: v.y }, r)).toBe(true);
    expect(inView(bed.state, { x: v.x + v.w / 2 + r / 2, y: v.y }, r)).toBe(true);
    expect(inView(bed.state, { x: v.x + v.w / 2 + r * 2, y: v.y }, r)).toBe(false);
    expect(inView(bed.state, { x: v.x, y: v.y - v.h / 2 - r / 2 }, r)).toBe(true);
    expect(inView(bed.state, { x: v.x, y: v.y - v.h / 2 - r * 2 }, r)).toBe(false);
    const field = bed.ctx.modules.field as { freePlace?: unknown };
    const was = field.freePlace;
    try {
      field.freePlace = (_s: State, _c: unknown, at: Vec) => ({ x: at.x, y: at.y });
      expect(onFloor(bed.state, bed.ctx, FAR, r)).toBe(true);
      field.freePlace = (_s: State, _c: unknown, at: Vec) => ({ x: at.x + r, y: at.y });
      expect(onFloor(bed.state, bed.ctx, FAR, r)).toBe(false);
      field.freePlace = (_s: State, _c: unknown, at: Vec) => ({ x: at.x, y: at.y - r });
      expect(onFloor(bed.state, bed.ctx, FAR, r)).toBe(false);
      delete field.freePlace;
      expect(onFloor(bed.state, bed.ctx, FAR, r)).toBe(true);
    } finally {
      field.freePlace = was;
    }
  });

  it('the list listens for an attack\'s end when a rule of it does', () => {
    const before = anyRuleEnds();
    const bed = makeBed();
    spy(bed);
    expect(anyRuleEnds()).toBe(true);
    (RULES as LandRule[]).pop();
    listed -= 1;
    expect(anyRuleEnds()).toBe(before);
  });
});
