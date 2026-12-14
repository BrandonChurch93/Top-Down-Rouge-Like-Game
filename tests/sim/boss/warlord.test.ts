// The Warlord (game-plan/ENEMIES-bosses.md, section 2.5): one test a kit card and more, W1 Call to Arms, W2
// Rallying Roar, W3 Scimitar Reave, W4 Muster Line, and the loop that holds them. Every expected number is
// read from the data (the settings `warlord.*`, the kit cards' named measures and words), never from the
// role's own kit.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossHelperCap, kitCard, kitCardDurationS, kitCardNumber } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import { harmlessAt, sentStrays, sentTo } from '../../../src/sim/contract/index';
import type { Enemy, HazardShape, Shape, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { NEAR, at, events, hazardById, inside, phaseLog, rawOfClass, rideTo, roleFixture, standing, tick, ticks, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { radians } from './helpers';

type F = RoleFixture<WarlordKit>;

const fixture = (strong = false): F => roleFixture(warlord, 'Warlord', strong);
const own = (f: F) => warlordOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
/** The extra of a first loop's tell (l.146). */
const extra = (f: F) => n(f, 'boss_first_loop_extra_tell_s');
/** The one measure of a unit a field of a card holds (the data names it not yet). */
const measureOf = (code: KitCardCode, field: string, unit: string): number => {
  const found = kitCard(code).fields[field]!.measures.filter((m) => m.unit === unit);
  expect(found).toHaveLength(1);
  return found[0]!.value;
};
/** The words the plan counts with, as this test reads them: no number of the game. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
/** A count a card writes as a word, by the words round it. */
const countOf = (code: KitCardCode, field: string, before: string, after: string): number => {
  const raw = kitCard(code).fields[field]!.raw;
  const from = raw.indexOf(before);
  expect(from).toBeGreaterThanOrEqual(0);
  const rest = raw.slice(from + before.length);
  const word = rest.slice(0, rest.indexOf(after)).trim().toLowerCase();
  const count = WORDS.indexOf(word);
  expect(count).toBeGreaterThan(0);
  return count;
};
const slow = (f: F) => n(f, 'speed_slow') * n(f, 'knight_ride_speed_L_s');
const run = (f: F) => n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s');
const restTicks = (f: F) => f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
/** The guards in the order of the helpers' rule (ENEMIES-bosses.md l.105), by the roster's word for the behaviour of each. */
const GUARDS = ['Swarmer', 'Pack Flanker', 'Heavy Shieldbearer'];

/** The rider rides to a place near the Warlord, in front of it: nearer than the Reave's range. */
function rideNear(f: F): Vec {
  const to = at(f.body.pos, Math.PI, kitCardNumber('W3', 'When', 'within_L') / 2);
  rideTo(f, to);
  return to;
}

describe('card W1, Call to Arms (l.487 to l.495)', () => {
  it('is the first of the loop: it plants the banner and shows entry marks at the card\'s count of points of the ring wall, clear of the rider, for the card\'s time; no danger is laid', () => {
    const f = fixture();
    const rider = { ...f.state.rider.pos };
    const ring = f.fight.ring!;
    tick(f);
    const o = own(f);
    expect(o.phase).toBe('tell');
    expect(o.attack).toBe('call');
    expect(o.until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('W1', 'Tell', 'time_s') + extra(f)));
    expect(kitCardNumber('W1', 'Tell', 'time_s')).toBe(kitCardDurationS('W1', 'Wind-up'));
    expect(o.banner).toEqual(f.body.pos);
    // The marks: on the wall, the card's count of them, evenly round it, each the card's length from the rider or more.
    const count = countOf('W1', 'Tell', 'at ', ' points');
    expect(o.marks).toHaveLength(count);
    const angles = o.marks.map((m) => Math.atan2(m.y - ring.y, m.x - ring.x)).sort((a, b) => a - b);
    for (const m of o.marks) {
      expect(Math.hypot(m.x - ring.x, m.y - ring.y)).toBeCloseTo(ring.r, 9);
      expect(Math.hypot(m.x - rider.x, m.y - rider.y)).toBeGreaterThanOrEqual(measureOf('W1', 'Tell', 'L'));
    }
    for (let k = 1; k < count; k++) expect(angles[k]! - angles[k - 1]!).toBeCloseTo((2 * Math.PI) / count, 9);
    // "not the danger colour" (l.490), "No damage" (l.492): no hazard, in the tell or after it.
    expect(standing(f)).toHaveLength(0);
    // The marks are locked (l.152).
    const before = structuredClone(o.marks);
    rideTo(f, at(rider, 1, 1));
    ticks(f, 3);
    expect(own(f).marks).toEqual(before);
    // The guards hold while the Warlord tells (l.485).
    expect(own(f).guardsHeldUntil).toBe(own(f).until);
  });

  it('strikes when the tell ends: up to the card\'s count of guards step in at the marks, the fewest kind first, and nothing hurts', () => {
    const f = fixture();
    tick(f);
    const marks = structuredClone(own(f).marks);
    until(f, () => own(f).phase !== 'tell', 'the tell ends');
    const count = countOf('W1', 'Strike', 'p to ', ' guards');
    expect(f.calls.helpers).toHaveLength(count);
    expect(f.calls.helpers.map((h) => h.mark)).toEqual(marks.slice(0, count));
    expect(f.calls.helpers.map((h) => h.behaviour)).toEqual([GUARDS[0], GUARDS[1], GUARDS[2], GUARDS[0]].slice(0, count));
    expect(own(f).guards).toHaveLength(count);
    expect(f.state.enemies.filter((e) => e.form === 'helper')).toHaveLength(count);
    expect(standing(f)).toHaveLength(0);
    expect(f.state.hazards).toHaveLength(0);
  });

  it('recovers for the card\'s time, then rests the land\'s rest', () => {
    const f = fixture();
    untilPhase(f, 'recovery', 'call');
    const log = phaseLog(f, () => own(f).phase === 'tell');
    expect(log.map((l) => l.phase)).toEqual(['recovery', 'rest']);
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardDurationS('W1', 'Recovery')));
    expect(log[1]!.ticks).toBe(restTicks(f));
    expect(own(f).attack).toBe('roar');
  });

  it('brings no more guards than the cap leaves room for, no more of a kind than its share, and is skipped when the cap is full (l.489)', () => {
    const f = fixture();
    const cap = bossHelperCap('Warlord');
    // The first loop, the rider far off: two Calls to Arms.
    const first = phaseLog(f, () => own(f).loop === 1);
    expect(first.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['call', 'roar', 'call']);
    expect(f.state.enemies.filter((e) => e.form === 'helper')).toHaveLength(cap);
    for (const kind of GUARDS) expect(own(f).guards.filter((g) => g.kind === kind)).toHaveLength(cap / GUARDS.length);
    // The second loop: the cap is full, so the card is skipped and the rest after it is the loop's first phase.
    const asked = f.calls.helpers.length;
    const second = phaseLog(f, () => own(f).loop === 2);
    expect(second.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['roar']);
    expect(second[0]!.phase).toBe('rest');
    expect(second[0]!.ticks).toBe(restTicks(f));
    // The second Call to Arms is skipped too: the opening follows the rest after the Roar.
    expect(second.map((l) => l.phase)).toEqual(['rest', 'tell', 'strike', 'recovery', 'rest', 'opening']);
    expect(f.calls.helpers).toHaveLength(asked);
  });

  it('calls again the kinds that fell', () => {
    const f = fixture();
    phaseLog(f, () => own(f).loop === 1);
    const fallen = own(f).guards.filter((g) => g.kind === GUARDS[1]);
    for (const g of fallen) f.state.enemies.find((e) => e.id === g.id)!.gone = true;
    const asked = f.calls.helpers.length;
    until(f, () => f.calls.helpers.length === asked + fallen.length, 'the fallen guards are called again');
    expect(f.calls.helpers.slice(asked).map((h) => h.behaviour)).toEqual(fallen.map(() => GUARDS[1]));
    expect(own(f).guards).toHaveLength(bossHelperCap('Warlord'));
  });
});

describe('card W2, Rallying Roar (l.497 to l.505)', () => {
  it('winds up for the card\'s time with nothing on the floor, then a gust grows from the banner to the card\'s length over the strike and hurts nobody', () => {
    const f = fixture();
    untilPhase(f, 'tell', 'roar');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('W2', 'Tell', 'time_s') + extra(f)));
    expect(kitCardNumber('W2', 'Tell', 'time_s')).toBe(kitCardDurationS('W2', 'Wind-up'));
    expect(own(f).gust).toBe(0);
    untilPhase(f, 'strike', 'roar');
    const strike = f.ctx.ticks(kitCardDurationS('W2', 'Strike'));
    const to = kitCardNumber('W2', 'Tell', 'to_L');
    const from = kitCardNumber('W2', 'Tell', 'from_L');
    let last = from;
    for (let k = 1; k <= strike; k++) {
      expect(own(f).phase).toBe('strike');
      expect(own(f).gust).toBeCloseTo(from + ((to - from) * k) / strike, 9);
      expect(own(f).gust).toBeGreaterThan(last);
      last = own(f).gust;
      // "It does not hurt the knight" (l.502): no hazard stands at any moment of it.
      expect(f.state.hazards).toHaveLength(0);
      tick(f);
    }
    expect(last).toBeCloseTo(to, 9);
    expect(to).toBe(n(f, 'boss_arena_radius_L'));
    expect(own(f).phase).toBe('recovery');
    expect(own(f).gust).toBe(0);
  });

  it('hastes every guard its front passes for warlord.roar_haste_s, the nearer the banner the sooner, and starts a haste again without stacking it', () => {
    const f = fixture();
    untilPhase(f, 'tell', 'roar');
    const guards = f.state.enemies.filter((e) => e.form === 'helper');
    expect(guards.length).toBeGreaterThan(1);
    const banner = own(f).banner;
    const away = (id: number) => {
      const e = f.state.enemies.find((x) => x.id === id)!;
      return Math.hypot(e.pos.x - banner.x, e.pos.y - banner.y);
    };
    // One guard is hasted already, by an older roar, with a little of its time left.
    const old = guards[0]!.id;
    own(f).hasted.push({ id: old, until: f.state.clock.tick + f.ctx.ticks(kitCardDurationS('W2', 'Wind-up')) + f.ctx.ticks(kitCardDurationS('W2', 'Strike')) });
    expect(own(f).hasted).toHaveLength(1);
    untilPhase(f, 'strike', 'roar');
    const haste = f.ctx.ticks(n(f, 'warlord.roar_haste_s'));
    const passedAt = new Map<number, number>();
    while (own(f).phase === 'strike') {
      for (const id of own(f).passed) {
        if (passedAt.has(id)) continue;
        passedAt.set(id, f.state.clock.tick);
        // The front has reached it and not before: it was beyond the front a tick ago.
        expect(away(id)).toBeLessThanOrEqual(own(f).gust);
        expect(own(f).hasted.filter((h) => h.id === id)).toEqual([{ id, until: f.state.clock.tick + haste }]);
      }
      tick(f);
    }
    // Every guard inside the card's length of the banner was passed, in the order of its distance.
    const inReach = guards.filter((g) => away(g.id) <= kitCardNumber('W2', 'Tell', 'to_L'));
    expect(inReach.length).toBeGreaterThan(0);
    expect([...passedAt.keys()].sort((a, b) => a - b)).toEqual(inReach.map((g) => g.id).sort((a, b) => a - b));
    const order = [...passedAt.keys()];
    for (let k = 1; k < order.length; k++) expect(away(order[k]!) + NEAR).toBeGreaterThanOrEqual(away(order[k - 1]!));
    // One haste a guard: the old one was started again, not added to.
    expect(own(f).hasted.filter((h) => h.id === old).length).toBeLessThanOrEqual(1);
    // A haste runs out: its last tick is the one before `until`.
    const one = own(f).hasted[0]!;
    until(f, () => f.state.clock.tick === one.until - 1, 'the last tick of a haste');
    expect(own(f).hasted.some((h) => h.id === one.id)).toBe(true);
    tick(f);
    expect(own(f).hasted.some((h) => h.id === one.id)).toBe(false);
  });

  it('recovers for the card\'s time and plants the banner again where the Warlord stands, then rests', () => {
    const f = fixture();
    untilPhase(f, 'strike', 'roar');
    // The Warlord stands elsewhere than where it planted the banner.
    const moved = at(f.body.pos, Math.PI, 1);
    f.body.pos.x = moved.x;
    f.body.pos.y = moved.y;
    untilPhase(f, 'recovery', 'roar');
    expect(own(f).banner).toEqual(f.body.pos);
    const log = phaseLog(f, () => own(f).phase === 'tell' || own(f).phase === 'opening');
    expect(log.map((l) => l.phase)).toEqual(['recovery', 'rest']);
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardDurationS('W2', 'Recovery')));
    expect(log[1]!.ticks).toBe(restTicks(f));
  });
});

describe('card W3, Scimitar Reave (l.507 to l.515)', () => {
  /** Run to the Reave's tell with the rider in its range, and give its hazard. */
  function toReave(f: F) {
    rideNear(f);
    untilPhase(f, 'tell', 'reave');
    expect(own(f).hazards).toHaveLength(1);
    return hazardById(f, own(f).hazards[0]!);
  }

  it('is played in the loop\'s last place when the rider is within the card\'s range: a cone of the card\'s angle and reach from the front edge of its body, on the rider, for warlord.reave.tell_s', () => {
    const f = fixture();
    const rider = rideNear(f);
    const h = toReave(f);
    expect(h.attack).toBe('Scimitar Reave');
    expect(h.owner).toBe('boss');
    expect(h.ownerId).toBe(f.body.id);
    expect(h.phase).toBe('tell');
    expect(h.class).toBe('Heavy');
    expect(h.raw).toBe(rawOfClass(f, 'Heavy'));
    const aim = Math.atan2(rider.y - f.body.pos.y, rider.x - f.body.pos.x);
    const origin = at(f.body.pos, aim, f.body.hurtRadius);
    const shape = h.shape as Shape & { kind: 'sector' };
    expect(shape.kind).toBe('sector');
    expect(shape.x).toBeCloseTo(origin.x, 9);
    expect(shape.y).toBeCloseTo(origin.y, 9);
    expect(shape.rInner).toBe(0);
    expect(shape.rOuter).toBe(kitCardNumber('W3', 'Tell', 'reach_L'));
    expect(shape.dir).toBeCloseTo(aim, 9);
    expect(shape.halfAngle).toBeCloseTo(radians(measureOf('W3', 'Tell', 'degree')) / 2, 9);
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'warlord.reave.tell_s') + extra(f)));
    // Locked: it does not turn with the rider (l.152).
    const before = structuredClone(h.shape);
    rideTo(f, at(f.body.pos, 1, 1));
    ticks(f, 3);
    expect(h.shape).toEqual(before);
  });

  it('strikes for the card\'s time, Heavy, in the cone and not behind the Warlord or beyond its reach', () => {
    const f = fixture();
    const h = toReave(f);
    const shape = structuredClone(h.shape) as Shape & { kind: 'sector' };
    untilPhase(f, 'strike', 'reave');
    expect(f.state.clock.tick).toBe(h.liveAt);
    expect(h.phase).toBe('live');
    expect(h.endAt - h.liveAt).toBe(Math.max(1, f.ctx.ticks(kitCardDurationS('W3', 'Strike'))));
    const origin = { x: shape.x, y: shape.y };
    expect(inside(h.shape, at(origin, shape.dir, shape.rOuter - NEAR))).toBe(true);
    expect(inside(h.shape, at(origin, shape.dir, shape.rOuter + NEAR))).toBe(false);
    expect(inside(h.shape, at(origin, shape.dir + shape.halfAngle - NEAR, shape.rOuter / 2))).toBe(true);
    expect(inside(h.shape, at(origin, shape.dir + shape.halfAngle + NEAR, shape.rOuter / 2))).toBe(false);
    // "ride round behind it" (l.514).
    expect(inside(h.shape, at(f.body.pos, shape.dir + Math.PI, f.body.hurtRadius))).toBe(false);
    until(f, () => own(f).phase !== 'strike', 'the strike ends');
    expect(f.state.clock.tick).toBe(h.endAt);
    expect(h.phase).toBe('spent');
  });

  it('recovers for the card\'s time, then steps back the card\'s length toward the banner at Slow, and the opening follows', () => {
    const f = fixture();
    toReave(f);
    untilPhase(f, 'recovery', 'reave');
    // The banner stands away from the Warlord, farther than the step.
    const back = measureOf('W3', 'Recovery', 'L');
    const banner = at(f.body.pos, 2, back + back);
    own(f).banner = { ...banner };
    const from = { ...f.body.pos };
    const log = phaseLog(f, () => own(f).phase === 'opening');
    expect(log.map((l) => l.phase)).toEqual(['recovery', 'back']);
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardDurationS('W3', 'Recovery')));
    // The step: straight at the banner, the card's length, at its walk.
    const to = at(from, 2, back);
    expect(f.body.pos.x).toBeCloseTo(to.x, 9);
    expect(f.body.pos.y).toBeCloseTo(to.y, 9);
    expect(log[1]!.ticks).toBe(Math.ceil(back / (slow(f) / f.data.stepHz) - NEAR));
    expect(f.fight.open).toBe(true);
  });

  it('steps back no farther than the banner', () => {
    const f = fixture();
    toReave(f);
    untilPhase(f, 'recovery', 'reave');
    const banner = at(f.body.pos, 2, measureOf('W3', 'Recovery', 'L') / 2);
    own(f).banner = { ...banner };
    untilPhase(f, 'opening');
    expect(f.body.pos.x).toBeCloseTo(banner.x, 9);
    expect(f.body.pos.y).toBeCloseTo(banner.y, 9);
  });

  it('with the rider beyond its range a second Call to Arms is played in its place (l.481)', () => {
    const f = fixture();
    const within = kitCardNumber('W3', 'When', 'within_L');
    rideTo(f, at(f.body.pos, Math.PI, within + NEAR));
    const log = phaseLog(f, () => own(f).loop === 1);
    expect(log.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['call', 'roar', 'call']);
    const g = fixture();
    rideTo(g, at(g.body.pos, Math.PI, within - NEAR));
    const other = phaseLog(g, () => own(g).loop === 1);
    expect(other.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['call', 'roar', 'reave']);
  });

  it('with no way out of its cone, the plain attack is played in its place (l.144), or the rest when the guard cap is full (l.145)', () => {
    const f = fixture();
    rideNear(f);
    f.answer = () => false;
    const log = phaseLog(f, () => own(f).loop === 1);
    expect(log.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['call', 'roar', 'call']);
    expect(f.calls.wayOut).toHaveLength(1);
    expect(f.calls.wayOut[0]!.marks[0]!.kind).toBe('sector');
    expect(f.state.hazards).toHaveLength(0);
    // The second loop: every guard stands, so the Reave with no way out gives the rest.
    expect(f.state.enemies.filter((e) => e.form === 'helper')).toHaveLength(bossHelperCap('Warlord'));
    const second = phaseLog(f, () => own(f).loop === 2);
    expect(second.map((l) => l.phase)).toEqual(['rest', 'tell', 'strike', 'recovery', 'rest', 'rest', 'opening']);
    expect(second[5]!.ticks).toBe(restTicks(f));
  });
});

describe('card W4, Muster Line (the stronger form; l.519 to l.528)', () => {
  /** A place of the ring by how far it is along the march and along the row, to the left of the march. */
  function place(f: F, aim: number, along: number, across: number): Vec {
    const ring = f.fight.ring!;
    return at(at(ring, aim, along), aim - Math.PI / 2, across);
  }
  /** Where along the row the rider is. */
  function riderAcross(f: F, aim: number): number {
    const ring = f.fight.ring!;
    const r = f.state.rider.pos;
    return (r.x - ring.x) * Math.cos(aim - Math.PI / 2) + (r.y - ring.y) * Math.sin(aim - Math.PI / 2);
  }
  function toMuster(f: F, loop = 0) {
    until(f, () => own(f).loop === loop && own(f).phase === 'tell' && own(f).attack === 'muster', 'the Muster Line');
    expect(own(f).hazards).toHaveLength(2);
    return own(f).hazards.map((id) => hazardById(f, id));
  }
  const hurts = (hs: { shape: HazardShape }[], p: Vec) => hs.some((h) => inside(h.shape, p));
  const gapL = () => kitCardNumber('W4', 'Tell', 'wide_L');
  const deepL = () => kitCardNumber('W4', 'Tell', 'deep_L');

  it('is not in the plain form\'s loop', () => {
    const f = fixture();
    const log = phaseLog(f, () => own(f).loop === 2);
    expect(log.some((l) => l.attack === 'muster')).toBe(false);
  });

  it('is slotted after the Rallying Roar: the ring\'s floor on both sides of one aisle of the card\'s width, its middle warlord.muster.gap_offset_L to the left of the march from the rider, for warlord.muster.tell_s', () => {
    const f = fixture(true);
    const log = phaseLog(f, () => own(f).attack === 'muster');
    expect(log.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['call', 'roar']);
    expect(log[log.length - 1]!.phase).toBe('rest');
    const hs = toMuster(f);
    const rider = f.state.rider.pos;
    const aim = Math.atan2(rider.y - f.body.pos.y, rider.x - f.body.pos.x);
    for (const h of hs) {
      expect(h.attack).toBe('Muster Line');
      expect(h.phase).toBe('tell');
      expect(h.class).toBe('Hit');
      expect(h.raw).toBe(rawOfClass(f, 'Hit'));
      expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'warlord.muster.tell_s') + extra(f)));
    }
    // The first loop is odd: the gap to the left of the march (l.522).
    const gap = riderAcross(f, aim) + n(f, 'warlord.muster.gap_offset_L');
    expect(own(f).gap).toBeCloseTo(gap, 9);
    const ring = f.fight.ring!;
    // The aisle is clear from the start wall to the far wall; the floor beside it is marked on both sides.
    for (const along of [-ring.r / 2, 0, ring.r / 2]) {
      expect(hurts(hs, place(f, aim, along, gap))).toBe(false);
      expect(hurts(hs, place(f, aim, along, gap + gapL() / 2 - NEAR))).toBe(false);
      expect(hurts(hs, place(f, aim, along, gap - gapL() / 2 + NEAR))).toBe(false);
      expect(inside(hs[0]!.shape, place(f, aim, along, gap + gapL() / 2 + NEAR))).toBe(true);
      expect(inside(hs[1]!.shape, place(f, aim, along, gap - gapL() / 2 - NEAR))).toBe(true);
    }
    // The rider stands in the mark: he has to ride to the gap (l.527).
    expect(hurts(hs, rider)).toBe(true);
    // Every place of the floor outside the aisle is marked, out to the wall.
    for (let k = 0; k < 24; k++) {
      const p = at(ring, (k * Math.PI) / 12, ring.r - NEAR);
      const across = (p.x - ring.x) * Math.cos(aim - Math.PI / 2) + (p.y - ring.y) * Math.sin(aim - Math.PI / 2);
      expect(hurts(hs, p)).toBe(Math.abs(across - gap) > gapL() / 2);
    }
    // The way-out check took the first place tried.
    expect(f.calls.wayOut).toHaveLength(1);
    expect(f.calls.wayOut[0]!.marks).toEqual(hs.map((h) => h.shape));
  });

  it('puts the gap to the right of the march in the second loop', () => {
    const f = fixture(true);
    const hs = toMuster(f, 1);
    const rider = f.state.rider.pos;
    const aim = Math.atan2(rider.y - f.body.pos.y, rider.x - f.body.pos.x);
    expect(own(f).gap).toBeCloseTo(riderAcross(f, aim) - n(f, 'warlord.muster.gap_offset_L'), 9);
    expect(hurts(hs, place(f, aim, 0, own(f).gap))).toBe(false);
    // The second loop tells plain (l.146).
    expect(hs[0]!.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'warlord.muster.tell_s')));
  });

  it('marches the row from the wall behind the Warlord to the far wall at Run: the row hurts, Hit, the card\'s depth deep, and the gap does not', () => {
    const f = fixture(true);
    const hs = toMuster(f);
    const rider = f.state.rider.pos;
    const aim = Math.atan2(rider.y - f.body.pos.y, rider.x - f.body.pos.x);
    const ring = f.fight.ring!;
    const gap = own(f).gap;
    untilPhase(f, 'strike', 'muster');
    expect(f.state.clock.tick).toBe(hs[0]!.liveAt);
    const march = Math.max(1, f.ctx.ticks((2 * ring.r) / run(f)));
    for (const h of hs) {
      expect(h.phase).toBe('live');
      expect(h.endAt - h.liveAt).toBe(march);
    }
    // Beside the aisle, the card's depth from its edge: a place on the row on each side of the gap.
    const left = gap + gapL() / 2 + deepL();
    const right = gap - gapL() / 2 - deepL();
    // TURNED by the lead's ruling of Dec 8, 2026, 6:12 AM MT, (a) and (b) (l.522 "reaches from wall to wall
    // of the ring wherever it stands"), which changes his word under BUILD-36, 3 ("cut at the wall"): the
    // row stands whole at the wall behind the Warlord until the march's front has come the card's depth
    // from it, then marches (before: it grew out of that wall); and it hurts on its middle line wherever
    // that line lies inside the wall (before: the STAND-IN's round end touched the wall from inside and a
    // place was asked only half the band's depth or more inside it). A place at the row's front or back is
    // still asked to hurt where it stands half the band's depth or more inside the wall, and a place beyond
    // the wall not to hurt.
    // TURNED by the lead's order br196 of Dec 11, 2026, 7:54 AM MT (the keeper's row O2045): the row is a
    // box from the aisle's edge to the wall, the STAND-IN capsule gone. A box that holds the row's whole
    // floor ends on the wall on the row's line nearest the ring's middle, where its floor is longest
    // (`inner`), so on the middle line it reaches a little beyond the round wall, where no body stands.
    // What is asked not to hurt is a place of the middle line beyond the wall on THAT line (before: beyond
    // the wall on the middle line itself); that the row hurts into its corners is held place by place in
    // tests/sim/boss/warlord-muster-row.test.ts (clause 6).
    let stood = 0;
    let reached = 0;
    for (let k = 1; k <= march; k++) {
      expect(own(f).phase).toBe('strike');
      // The band along the march: its front no nearer the wall behind the Warlord than the card's depth.
      const front = Math.max(-ring.r + (2 * ring.r * k) / march, deepL() - ring.r);
      const back = front - deepL();
      const mid = (front + back) / 2;
      const half = (front - back) / 2;
      const onFloor = (across: number) => Math.hypot(mid, across) <= ring.r - half;
      const within = (across: number) => Math.hypot(mid, across) <= ring.r - NEAR;
      const inner = Math.min(Math.max(0, back), front);
      const beyond = (across: number) => Math.hypot(inner, across) > ring.r + NEAR;
      // The gap: clear on its middle and just inside its two edges, wherever the row is.
      expect(hurts(hs, place(f, aim, mid, gap))).toBe(false);
      expect(hurts(hs, place(f, aim, mid, gap + gapL() / 2 - NEAR))).toBe(false);
      expect(hurts(hs, place(f, aim, mid, gap - gapL() / 2 + NEAR))).toBe(false);
      // The row: on both sides of the gap, from its front to its back and no farther.
      if (onFloor(left)) {
        stood += 1;
        expect(inside(hs[0]!.shape, place(f, aim, mid, left))).toBe(true);
        expect(hurts(hs, place(f, aim, front - NEAR, left))).toBe(true);
      }
      if (onFloor(right)) {
        stood += 1;
        expect(inside(hs[1]!.shape, place(f, aim, mid, right))).toBe(true);
        expect(hurts(hs, place(f, aim, back + NEAR, right))).toBe(true);
      }
      // On its middle line the row reaches the wall.
      if (within(left)) {
        reached += 1;
        expect(inside(hs[0]!.shape, place(f, aim, mid, left))).toBe(true);
      }
      if (within(right)) {
        reached += 1;
        expect(inside(hs[1]!.shape, place(f, aim, mid, right))).toBe(true);
      }
      if (beyond(left)) expect(hurts(hs, place(f, aim, mid, left))).toBe(false);
      if (beyond(right)) expect(hurts(hs, place(f, aim, mid, right))).toBe(false);
      expect(hurts(hs, place(f, aim, front + NEAR, left))).toBe(false);
      expect(hurts(hs, place(f, aim, back - NEAR, right))).toBe(false);
      tick(f);
    }
    // Both places stood on the floor for the greater part of the march: the checks above were asked.
    expect(stood).toBeGreaterThan(march);
    // And on some step a place lay on the row's middle line nearer the wall than that: the wall's reach was asked.
    expect(reached).toBeGreaterThan(stood);
    // It fades at the far wall; the recovery follows, the card's time long, and the banner is planted.
    for (const h of hs) expect(h.phase).toBe('spent');
    expect(own(f).phase).toBe('recovery');
    expect(own(f).banner).toEqual(f.body.pos);
    const log = phaseLog(f, () => own(f).phase !== 'recovery');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardDurationS('W4', 'Recovery')));
    expect(own(f).phase).toBe('rest');
  });

  it('tries the aisle on the other side, then nearer the rider by the card\'s steps on each side, at the last through his own place (LR471 (5))', () => {
    const f = fixture(true);
    until(f, () => own(f).phase === 'rest' && own(f).step === 1, 'the rest before the Muster Line');
    const asked = f.calls.wayOut.length;
    const offset = n(f, 'warlord.muster.gap_offset_L');
    const step = Number(/in steps of ([\d.]+) L/.exec(kitCard('W4').fields['Tell']!.raw)![1]);
    const steps = Math.ceil(offset / step - NEAR);
    // Every place is refused but the last.
    let tried = 0;
    f.answer = () => {
      tried += 1;
      return tried > 2 * steps;
    };
    const hs = toMuster(f);
    const rider = f.state.rider.pos;
    const aim = Math.atan2(rider.y - f.body.pos.y, rider.x - f.body.pos.x);
    const mine = riderAcross(f, aim);
    // Where each aisle tried had its middle: half way between the near edges of its two sides.
    const middles = f.calls.wayOut.slice(asked).map((c) => {
      const [a, b] = c.marks as (Shape & { kind: 'capsule' })[];
      const ring = f.fight.ring!;
      const across = (s: Shape & { kind: 'capsule' }) => (s.x0 - ring.x) * Math.cos(aim - Math.PI / 2) + (s.y0 - ring.y) * Math.sin(aim - Math.PI / 2);
      return (across(a!) - a!.r + across(b!) + b!.r) / 2;
    });
    const want: number[] = [];
    for (let k = 0; k < steps; k++) want.push(mine + (offset - k * step), mine - (offset - k * step));
    want.push(mine);
    expect(middles).toHaveLength(want.length);
    middles.forEach((m, k) => expect(m).toBeCloseTo(want[k]!, 9));
    expect(own(f).gap).toBeCloseTo(mine, 9);
    expect(hurts(hs, rider)).toBe(false);
  });

  it('with no aisle in reach at all, the plain attack is played in its place (l.144)', () => {
    const f = fixture(true);
    until(f, () => own(f).phase === 'rest' && own(f).step === 1, 'the rest before the Muster Line');
    f.answer = () => false;
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(own(f).attack).toBe('call');
    expect(standing(f)).toHaveLength(0);
  });
});

describe('the Warlord\'s loop (l.481, l.483)', () => {
  it('plays Call to Arms, rest, Rallying Roar, rest, Scimitar Reave, opening with the rider near', () => {
    const f = fixture();
    rideNear(f);
    const log = phaseLog(f, () => own(f).loop === 1);
    // It stands at its banner, so the step back after the Reave takes no time here (card W3's own test).
    expect(own(f).banner).toEqual(f.body.pos);
    expect(log.map((l) => `${l.phase} ${l.attack}`.trim()).filter((p) => p !== 'start')).toEqual([
      'tell call', 'recovery call', 'rest',
      'tell roar', 'strike roar', 'recovery roar', 'rest',
      'tell reave', 'strike reave', 'recovery reave',
      'opening',
    ]);
  });

  it('is open for boss_opening_s at the loop\'s end and not after it; the second loop tells plain', () => {
    const f = fixture();
    rideNear(f);
    untilPhase(f, 'opening');
    expect(f.fight.open).toBe(true);
    expect(events(f, 'bossOpen')).toMatchObject([{ type: 'bossOpen', fight: f.fight.fight, open: true }]);
    const log = phaseLog(f, () => own(f).phase !== 'opening');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(n(f, 'boss_opening_s')));
    expect(f.fight.open).toBe(false);
    expect(own(f).loop).toBe(1);
    expect(own(f).attack).toBe('call');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('W1', 'Tell', 'time_s')));
  });

  it('the stronger form plays the Muster Line and a rest between the Roar\'s rest and the last place', () => {
    const f = fixture(true);
    const log = phaseLog(f, () => own(f).loop === 1);
    expect(log.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['call', 'roar', 'muster', 'call']);
    const phases = log.map((l) => `${l.phase} ${l.attack}`.trim());
    const at4 = phases.indexOf('tell muster');
    expect(phases.slice(at4 - 1, at4 + 5)).toEqual(['rest', 'tell muster', 'strike muster', 'recovery muster', 'rest', 'tell call']);
  });

  it('stays inside the ring wall through two loops, and writes a bag that can be saved', () => {
    const f = fixture(true);
    rideNear(f);
    const ring = f.fight.ring!;
    for (let i = 0; own(f).loop < 2; i++) {
      tick(f);
      expect(Math.hypot(f.body.pos.x - ring.x, f.body.pos.y - ring.y)).toBeLessThanOrEqual(ring.r - f.body.radius + NEAR);
      if (i % 7 === 0) expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    }
  });

  it('at a Rise again spends its marks, closes its opening, rests the seconds given and starts the loop again with plain tells', () => {
    const f = fixture(true);
    until(f, () => own(f).attack === 'muster' && own(f).phase === 'strike', 'the row marches');
    expect(standing(f)).toHaveLength(2);
    const seconds = n(f, 'revive_boss_rest_s');
    f.role.rest(f.state, f.ctx, f.fight, f.body, seconds);
    expect(standing(f)).toHaveLength(0);
    const guards = own(f).guards.length;
    const log = phaseLog(f, () => own(f).phase !== 'rest');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(seconds));
    expect(own(f).attack).toBe('call');
    expect(own(f).loop).toBe(0);
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('W1', 'Tell', 'time_s')));
    // Its guards stay.
    expect(own(f).guards).toHaveLength(guards);
    // An opening closes at a Rise again.
    const g = fixture();
    rideNear(g);
    untilPhase(g, 'opening');
    g.role.rest(g.state, g.ctx, g.fight, g.body, seconds);
    expect(g.fight.open).toBe(false);
  });

  it('a Freeze holds its opening, which is longer by the hold, and holds no tell (LR67)', () => {
    const f = fixture();
    rideNear(f);
    untilPhase(f, 'tell', 'reave');
    const h = hazardById(f, own(f).hazards[0]!);
    const liveAt = h.liveAt;
    f.body.stunUntil = f.state.clock.tick + 5;
    untilPhase(f, 'strike', 'reave');
    expect(f.state.clock.tick).toBe(liveAt);
    untilPhase(f, 'opening');
    const hold = 9;
    // The ticks after this one and before the freeze's end are held.
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    const log = phaseLog(f, () => own(f).phase !== 'opening');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(n(f, 'boss_opening_s')) + hold);
  });

  // What waits (work/reports/boss_roles_builder.md): each is a line of the plan this role cannot play yet.
  it('hangs back at Slow in its rest, keeping warlord.keep_L from the rider (l.477)', () => {
    const f = fixture();
    untilPhase(f, 'rest');
    const keep = n(f, 'warlord.keep_L');
    // The Warlord in the ring's middle, where no wall holds its step, and the rider at half that length from it.
    const ring = f.fight.ring!;
    f.body.pos = { x: ring.x, y: ring.y };
    const u = { x: 1, y: 0 };
    rideTo(f, { x: f.body.pos.x + (u.x * keep) / 2, y: f.body.pos.y + (u.y * keep) / 2 });
    const far = () => Math.hypot(f.body.pos.x - f.state.rider.pos.x, f.body.pos.y - f.state.rider.pos.y);
    const before = far();
    tick(f);
    expect(own(f).phase).toBe('rest');
    const stride = slow(f) / f.data.stepHz;
    // It steps straight away from him, a stride of Slow.
    expect(far() - before).toBeCloseTo(stride, 9);
    expect(f.body.pos.y).toBe(ring.y);
    // A rider farther than that length: it stands.
    rideTo(f, { x: f.body.pos.x + u.x * keep * 2, y: f.body.pos.y + u.y * keep * 2 });
    const stood = { ...f.body.pos };
    tick(f);
    expect(own(f).phase).toBe('rest');
    expect(f.body.pos).toEqual(stood);
  });

  it.each<[string, (share: number) => number, number]>([
    ['over 1', (share) => 1 + share, 0],
    ['under 0', (share) => -share, 1],
    ['no number (NaN)', () => Number.NaN, 1],
  ])('warlord.banner_guard_share of %s (the lead\'s order of Dec 4, 2026, 2:02 PM MT): what is left of a hit on a guard at the banner is a share of it, never under nothing and never over the whole', (_name, of, left) => {
    const f = fixture();
    const real = f.ctx.data;
    const share = of(n(f, 'warlord.banner_guard_share'));
    (f.ctx as { data: typeof real }).data = { ...real, number: (asked) => (asked === 'warlord.banner_guard_share' ? share : real.number(asked)) };
    until(f, () => own(f).guards.length > 1, 'the first guards');
    const o = own(f);
    expect(o.planted).toBe(true);
    const near = f.state.enemies.find((e) => e.id === o.guards[0]!.id)!;
    near.pos = { x: o.banner.x + n(f, 'warlord.banner_radius_L') / 2, y: o.banner.y };
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(near.takenMult ?? 1).toBe(left);
  });

  it('guards inside warlord.banner_radius_L of the planted banner take the damage less warlord.banner_guard_share; a guard farther off, and every guard in the Warlord\'s opening, takes it whole (l.477, l.483; Enemy.takenMult)', () => {
    const f = fixture();
    until(f, () => own(f).guards.length > 1, 'the first guards');
    const o = own(f);
    expect(o.planted).toBe(true);
    const guards = o.guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!);
    const radius = n(f, 'warlord.banner_radius_L');
    const [near, off] = guards;
    near!.pos = { x: o.banner.x + radius / 2, y: o.banner.y };
    off!.pos = { x: o.banner.x + radius * 2, y: o.banner.y };
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(near!.takenMult).toBe(1 - n(f, 'warlord.banner_guard_share'));
    expect(off!.takenMult).toBeUndefined();
    // "The guards' glow fades while it leans" (l.483).
    untilPhase(f, 'opening');
    near!.pos = { x: o.banner.x + radius / 2, y: o.banner.y };
    tick(f);
    expect(o.phase).toBe('opening');
    expect(near!.takenMult).toBeUndefined();
    // The Warlord dies: nothing of it stays on a guard.
    untilPhase(f, 'rest');
    near!.pos = { x: o.banner.x + radius / 2, y: o.banner.y };
    tick(f);
    if (o.planted) expect(near!.takenMult).toBe(1 - n(f, 'warlord.banner_guard_share'));
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    expect(guards.every((g) => g.takenMult === undefined && g.holdAttackUntil === undefined)).toBe(true);
  });

  /**
   * The holds a set of guards carries on this tick, by whose they are: `free`, none at all, so a card may
   * begin at the guard's next step; `turn`, the turn's (l.485 "Only one guard attack is allowed at a time";
   * `turnOf` of warlord.ts): the tick after that step and no further; `other`, any hold beside these.
   * Where no card of a guard is under way and no hold of the bag's stands, one guard is free and every
   * other carries the turn's.
   */
  const holds = (f: F, guards: readonly Enemy[]) => {
    const now = f.state.clock.tick;
    return {
      free: guards.filter((g) => g.holdAttackUntil === undefined).map((g) => g.id),
      turn: guards.filter((g) => g.holdAttackUntil === now + 2).map((g) => g.id),
      other: guards.filter((g) => g.holdAttackUntil !== undefined && g.holdAttackUntil !== now + 2).map((g) => g.id),
    };
  };
  /** True when no hold of a tell, a pause or a grace stands on these guards: one is free, the others wait their turn. */
  const turnAlone = (f: F, guards: readonly Enemy[]) => {
    const h = holds(f, guards);
    return h.other.length === 0 && h.free.length === 1 && h.turn.length === guards.length - 1;
  };

  it('guards begin no attack in the Warlord\'s own tells: each living guard holds to the tell\'s end, and the hold of the tell is taken off after it: what stands then is the turn\'s alone (l.485; Enemy.holdAttackUntil)', () => {
    const f = fixture();
    until(f, () => own(f).guards.length > 0, 'the first guards');
    const o = own(f);
    const guards = () => o.guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!);
    untilPhase(f, 'rest');
    tick(f);
    // Before the turns (Dec 7, 2026): no guard carried a hold in a rest. Now none carries a hold of a
    // tell: one guard is free and each other waits its turn, a step.
    expect(holds(f, guards()).other).toEqual([]);
    expect(turnAlone(f, guards())).toBe(true);
    untilPhase(f, 'tell', 'roar');
    expect(guards().length).toBeGreaterThan(0);
    expect(guards().every((g) => g.holdAttackUntil === o.until)).toBe(true);
    until(f, () => o.phase !== 'tell', 'the tell\'s end');
    // The hold of the tell is off every guard on the tick the tell ended.
    expect(guards().every((g) => g.holdAttackUntil !== o.until)).toBe(true);
    expect(holds(f, guards()).other).toEqual([]);
    expect(turnAlone(f, guards())).toBe(true);
  });

  it.todo('a hasted guard moves one speed step faster (l.502): the rally\'s link is the enemies\' own bag; the contract has no word by which a boss lays it (CONTRACT 3, E7 (a), words only)');
  // THE GUARDS' KEEP (l.485 "During the Warlord's own tells, guards keep their distance (2 L) and do not
  // attack"; the lead's rulings of Dec 7, 2026, 3:08 AM MT, from the KNIGHT, and 3:11 AM MT, harmless by
  // touch as a sent guard is). What was a todo here ("a guard's walk ... no word of the contract") is held
  // in two halves since OWED O297 gave the word (Enemy.goTo): the words the role writes, here; that the
  // bodies they are written on walk out and stand, in the real loop, in
  // tests/sim/boss/warlord-guards-keep.test.ts.
  /** The Warlord's living guards and the keep of the data, with the fight stepped to a rest after the first guards. */
  const kept = (f: F) => {
    until(f, () => own(f).guards.length > 1, 'the first guards');
    untilPhase(f, 'rest');
    tick(f);
    const o = own(f);
    const guards = (): Enemy[] => o.guards.map((g) => f.state.enemies.find((e) => e.id === g.id && !e.gone)!);
    return { o, guards, keep: n(f, 'warlord.guard_keep_L'), ring: f.fight.ring! };
  };
  const said = (e: Enemy) => ['goTo' in e, 'harmlessUntil' in e];
  const away = (a: Vec, b: Vec) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

  it('in the Warlord\'s own tells each living guard carries, on every tick, the place warlord.guard_keep_L from the knight on its own side of him, a pair of its own (Enemy.goTo), and a touch that deals nothing on that tick (Enemy.harmlessUntil, a tick ahead); the place follows a knight who rides; a guard on the knight\'s own place takes the side of the ring\'s middle; and the tick the tell ends both words are taken off, never nulled (l.485)', () => {
    const f = fixture();
    const { o, guards, keep, ring } = kept(f);
    // In a rest no guard carries a word of a sending.
    for (const e of guards()) expect(said(e)).toEqual([false, false]);
    // The knight a keep off the ring's middle; a guard nearer him than the keep, one farther, and where
    // there is a third, one on his own place.
    const k = { x: ring.x + keep, y: ring.y };
    rideTo(f, k);
    const [near, off, on] = guards();
    near!.pos = { x: k.x + keep / 2, y: k.y };
    off!.pos = { x: k.x, y: k.y - keep * 2 };
    if (on !== undefined) on.pos = { ...k };
    untilPhase(f, 'tell');
    expect(guards().length).toBeGreaterThan(1);
    let stood = 0;
    let rode = false;
    until(f, () => {
      if (o.phase !== 'tell') return true;
      const now = f.state.clock.tick;
      const knight = f.state.rider.pos;
      for (const e of guards()) {
        const place = sentTo(e)!;
        expect(place).toBeDefined();
        const far = away(e.pos, knight);
        // Its own side of him; a guard on his place, the side of the ring's middle.
        const side = far > 0 ? { x: (e.pos.x - knight.x) / far, y: (e.pos.y - knight.y) / far } : { x: (ring.x - knight.x) / away(ring, knight), y: (ring.y - knight.y) / away(ring, knight) };
        expect(place.x).toBeCloseTo(knight.x + side.x * keep, 9);
        expect(place.y).toBeCloseTo(knight.y + side.y * keep, 9);
        expect(away(place, knight)).toBeCloseTo(keep, 9);
        expect(e.harmlessUntil).toBe(now + 1);
        expect(harmlessAt(e, now)).toBe(true);
        // The hold of the tell, to its end. On the tell's last tick the guards' next step is the first
        // after it: the guard whose turn it is carries the tell's hold still, which refuses nothing there,
        // and each other the turn's, a step past the tell's end (l.485, `turnOf`).
        expect(e.holdAttackUntil === o.until || (now + 1 === o.until && e.holdAttackUntil === o.until + 1)).toBe(true);
        expect('pausedUntil' in e).toBe(false);
      }
      expect(guards().filter((e) => e.holdAttackUntil === o.until)).toHaveLength(now + 1 === o.until ? 1 : guards().length);
      // A pair of its own: no two guards are handed one pair.
      const pairs = guards().map((e) => e.goTo);
      expect(new Set(pairs).size).toBe(pairs.length);
      expect(sentStrays(f.state.enemies)).toEqual([]);
      stood += 1;
      // The knight rides once in the tell: the places of the next tick are read from where he stands then.
      if (!rode) {
        rideTo(f, { x: k.x - keep / 2, y: k.y + keep / 2 });
        rode = true;
      }
      return false;
    }, 'the tell\'s end');
    expect(stood).toBeGreaterThan(1);
    for (const e of guards()) expect(said(e)).toEqual([false, false]);
    // The hold of the tell is off every guard: one is free and each other waits its turn (l.485, `turnOf`).
    expect(guards().every((e) => e.holdAttackUntil !== o.until)).toBe(true);
    expect(turnAlone(f, guards())).toBe(true);
  });

  it('a guard whose side of the knight ends at the ring\'s wall nearer than warlord.guard_keep_L is sent to the wall, where its body meets it, and no farther (l.485; the ring is the fight\'s ground)', () => {
    const f = fixture();
    const { o, guards, keep, ring } = kept(f);
    const k = { x: ring.x + ring.r - keep / 2, y: ring.y };
    rideTo(f, k);
    const [outer, inner] = guards();
    outer!.pos = { x: k.x + keep / 4, y: k.y };
    inner!.pos = { x: k.x - keep / 4, y: k.y };
    untilPhase(f, 'tell');
    tick(f);
    expect(o.phase).toBe('tell');
    const wall = sentTo(outer!)!;
    expect(wall.x).toBeCloseTo(ring.x + ring.r - outer!.radius, 9);
    expect(wall.y).toBeCloseTo(ring.y, 9);
    expect(away(wall, k)).toBeLessThan(keep);
    expect(away(wall, ring)).toBeLessThanOrEqual(ring.r - outer!.radius + NEAR);
    // The guard on his other side has the whole keep.
    const free = sentTo(inner!)!;
    expect(free.x).toBeCloseTo(k.x - keep, 9);
    expect(free.y).toBeCloseTo(k.y, 9);
  });

  it('a Rise again in a tell and the Warlord\'s death in it each take the keep\'s place and the harmless touch off its guards at once (l.485; Enemy.goTo, Enemy.harmlessUntil)', () => {
    for (const how of ['a Rise again', 'the death'] as const) {
      const f = fixture();
      const { o, guards } = kept(f);
      untilPhase(f, 'tell');
      tick(f);
      expect(o.phase, how).toBe('tell');
      const all = guards();
      expect(all.length, how).toBeGreaterThan(0);
      for (const e of all) expect(said(e), how).toEqual([true, true]);
      if (how === 'the death') f.role.died!(f.state, f.ctx, f.fight, f.body);
      else f.role.rest(f.state, f.ctx, f.fight, f.body, extra(f));
      for (const e of all) expect(said(e), how).toEqual([false, false]);
    }
  });

  it('a data set that names no warlord.guard_keep_L sends no guard in a tell: no guard carries a place or a harmless touch, and each is held from a new attack as before (l.485; namedOrNull)', () => {
    const f = fixture();
    const real = f.ctx.data;
    (f.ctx as { data: typeof real }).data = {
      ...real,
      number: (asked) => {
        if (asked === 'warlord.guard_keep_L') throw new Error('no such setting');
        return real.number(asked);
      },
    };
    const { o, guards } = kept(f);
    untilPhase(f, 'tell');
    let stood = 0;
    until(f, () => {
      if (o.phase !== 'tell') return true;
      const now = f.state.clock.tick;
      for (const e of guards()) {
        expect(said(e)).toEqual([false, false]);
        // The hold of the tell, to its end; on its last tick the turn's on each guard but the one whose
        // turn it is, a step past the tell's end (l.485, `turnOf`).
        expect(e.holdAttackUntil === o.until || (now + 1 === o.until && e.holdAttackUntil === o.until + 1)).toBe(true);
      }
      expect(guards().filter((e) => e.holdAttackUntil === o.until)).toHaveLength(now + 1 === o.until ? 1 : guards().length);
      stood += 1;
      return false;
    }, 'the tell\'s end');
    expect(stood).toBeGreaterThan(1);
  });

  // THE TURNS OF THE GUARDS (l.485 "Only one guard attack is allowed at a time"; the lead's rulings of
  // Dec 7, 2026, 4:44 AM and 4:50 AM MT). What was a todo here ("the plan names no order of the guards'
  // turns") is held in two halves: the words the role writes, here, on guards whose cards the test writes
  // as their owner tells them (Enemy.act, E15; the fixture's enemies are the contract's stubs and tell
  // none); that the guards of a ridden game begin their cards one at a time, in the real loop, in
  // tests/sim/boss/warlord-guards-turns.test.ts.
  /** A card under way on a guard, as its owner tells it (Enemy.act): the state named, from this tick. */
  const card = (f: F, e: Enemy, state: 'move' | 'tell' | 'strike' | 'recover') => {
    const now = f.state.clock.tick;
    // The role reads the state alone: the card's end is a tick of the test's.
    e.act = { state, since: now, until: now + 1, card: 'a card of the test', dir: { x: 1, y: 0 } };
  };
  /** The living guards after the bag's order, in a rest long enough to be read. */
  const turned = (f: F) => {
    const k = kept(f);
    expect(k.guards().length).toBeGreaterThan(2);
    return k;
  };

  it('only one guard attack is allowed at a time (l.485): while no card of a guard is under way one guard is free at each step, every other is held at its next step and no further, and the turn passes down the bag\'s order, a guard a step, round to the first again', () => {
    const f = fixture();
    const { o, guards } = turned(f);
    const order = guards().map((e) => e.id);
    const had: number[] = [];
    for (let i = 0; i < order.length * 2 + 1 && o.phase === 'rest' && guards().length === order.length; i++) {
      const h = holds(f, guards());
      expect(h.other).toEqual([]);
      expect(h.free).toHaveLength(1);
      expect(h.turn).toHaveLength(order.length - 1);
      had.push(h.free[0]!);
      tick(f);
    }
    // More than a round was read: each guard had the turn, and each turn went to the next of the bag.
    expect(had.length).toBeGreaterThan(order.length);
    expect(new Set(had.slice(0, order.length)).size).toBe(order.length);
    for (let i = 1; i < had.length; i++) expect(had[i]).toBe(order[(order.indexOf(had[i - 1]!) + 1) % order.length]);
    expect(JSON.parse(JSON.stringify(o))).toEqual(o);
  });

  it('while the card of a guard is under way no guard is free, in its tell, its strike and its recovery alike, the guard of the card included; on the tick the card is told no more the turn goes on to the guard after the one that last had it (l.485; Enemy.act, E15)', () => {
    const f = fixture();
    const { guards } = turned(f);
    const order = guards().map((e) => e.id);
    const last = holds(f, guards()).free[0]!;
    const [first] = guards();
    for (const state of ['tell', 'strike', 'recover'] as const) {
      card(f, first!, state);
      tick(f);
      const h = holds(f, guards());
      expect(h.free, state).toEqual([]);
      expect(h.other, state).toEqual([]);
      expect(h.turn, state).toEqual(order);
    }
    // A body that walks (the word 'move', or no word at all) has no card under way.
    card(f, first!, 'move');
    tick(f);
    expect(holds(f, guards()).free).toEqual([order[(order.indexOf(last) + 1) % order.length]]);
    delete first!.act;
    tick(f);
    expect(holds(f, guards()).free).toEqual([order[(order.indexOf(last) + 2) % order.length]]);
  });

  it('a guard that stands still at its next step (a Freeze or a stun, Enemy.stunUntil) is passed over, both as a card under way and for the turn: the turn passes on among the others at the next step and never names it; from the step its card runs on no guard is free, so no third card begins beside two (l.485; BALANCE-build.md l.94, LR80)', () => {
    const f = fixture();
    const { guards } = turned(f);
    const [still, ...others] = guards();
    card(f, still!, 'tell');
    const told = { ...still!.act! };
    // It stands still for a round of the others and a step: the weapons' word, written as they write it.
    const thaw = f.state.clock.tick + others.length + 3;
    still!.stunUntil = thaw;
    const had: number[] = [];
    while (f.state.clock.tick + 2 < thaw) {
      tick(f);
      const h = holds(f, guards());
      // The next step of the guards is the tick after this one: the still guard stands still at it.
      expect(f.state.clock.tick + 1).toBeLessThan(still!.stunUntil);
      expect(h.free).toHaveLength(1);
      expect(h.free[0]).not.toBe(still!.id);
      expect(h.other).toEqual([]);
      had.push(h.free[0]!);
    }
    // At the next step after the freeze the turn had passed on, and within as many steps as other guards
    // live each of them had it.
    expect(had.length).toBeGreaterThanOrEqual(others.length);
    expect(new Set(had.slice(0, others.length)).size).toBe(others.length);
    // The role wrote nothing on the card: it is not broken off (the body's owner runs it on at the thaw).
    expect(still!.act).toEqual(told);
    // A second guard's card begun in the freeze: under way beside the still one.
    card(f, others[0]!, 'tell');
    // The tick before the thaw: at the guards' next step the still card runs on. No guard is free.
    tick(f);
    expect(f.state.clock.tick + 1).toBe(thaw);
    expect(holds(f, guards()).free).toEqual([]);
    // The second card ends: the thawed card is under way alone, and still no guard is free.
    delete others[0]!.act;
    tick(f);
    expect(holds(f, guards()).free).toEqual([]);
    // The thawed card ends: the turn is given again.
    delete still!.act;
    tick(f);
    expect(holds(f, guards()).free).toHaveLength(1);
  });

  it('a still guard that has no card under way takes no turn while it stands still, and a guard that falls takes no turn from the one behind it (l.485; `turnOf`)', () => {
    const f = fixture();
    const { guards } = turned(f);
    const order = guards().map((e) => e.id);
    // The guard whose turn comes next stands still: the turn goes past it to the one after.
    const now = holds(f, guards()).free[0]!;
    const next = guards().find((e) => e.id === order[(order.indexOf(now) + 1) % order.length])!;
    const after = order[(order.indexOf(now) + 2) % order.length]!;
    next.stunUntil = f.state.clock.tick + f.ctx.ticks(n(f, 'status_freeze_s'));
    tick(f);
    expect(holds(f, guards()).free).toEqual([after]);
    next.stunUntil = 0;
    // The guard that has the turn falls: the turn goes on to the one behind it, not back to the first.
    const fallen = guards().find((e) => e.id === after)!;
    fallen.gone = true;
    tick(f);
    const left = guards().map((e) => e.id);
    expect(left).not.toContain(after);
    expect(holds(f, guards()).free).toEqual([order[(order.indexOf(after) + 1) % order.length]]);
  });
  // "none may cut off the rider's way out" (l.485) is held in a ridden game by warlord-guards-way-out.test.ts (the
  // lead's ruling of Dec 7, 2026, 10:10 AM MT, reading A: the regulars' own rule, ENEMIES-behaviours.md l.39).
});
