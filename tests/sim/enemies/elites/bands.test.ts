// The band five named elites keep between their cards (game-plan/ENEMIES-elites.md l.67, l.133, l.265, l.331,
// l.465), which the hand moves the body for (ruled with the enemies' owner, Dec 3, 2026, 3:07 AM MT). MEASURED
// before it was built, in the real module: each of the five was walked onto a rider who stands, inside the
// least range of its cards, and laid no card from there. Every distance below is the data's, by its name.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { rosters } from '../../../../src/data/index';
import type { SettingName } from '../../../../src/data/index';
import { eliteBand, eliteCards, eliteGait, eliteHas, eliteNumber, switches } from '../../../../src/sim/enemies/elites/index';
import { hazardsOf, makeBed } from '../driver';
import { atWindowItself, half, idByName, makeEliteBed, NEVER, runOut, start } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const probe = atWindowItself(makeBed());
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const names = [...new Set(all.map((c) => c.elite))];
/** The elites whose "Class words" name a band. */
const BANDED = ['Houndmaster', 'Elder Briar Witch', 'Sun-Priestess', 'Blizzard Caller', 'Armillary Countess'];
/** "when both moves are on cooldown" (l.67). */
const ON_COOLDOWN = 'Houndmaster';
/** "retreats at Slow if rider closes inside 2.00 L" (l.331). */
const NAMES_RETREAT = 'Blizzard Caller';

const band = (name: string): NonNullable<ReturnType<typeof eliteBand>> => {
  const b = eliteBand(name);
  expect(b, `${name} holds a band`).not.toBeNull();
  return b!;
};
const far = (bed: EliteBed): number => Math.hypot(bed.e.pos.x - bed.state.rider.pos.x, bed.e.pos.y - bed.state.rider.pos.y);
/** A bed whose elite stands at the origin with every card on its cooldown, the rider `d` to his left. */
const idle = (name: string, d: number): EliteBed => {
  const bed = makeEliteBed(name);
  bed.rider(-d, 0);
  const bag = bed.bag();
  bag.cds = bag.cds.map(() => NEVER);
  return bed;
};
/** A tick's way at a gait as the bed's host gives it: the gait's share of the knight's riding speed. */
const stride = (bed: EliteBed, gait: string): number => (bed.data.number(`speed_${gait.toLowerCase()}` as SettingName) * bed.data.number('knight_ride_speed_L_s')) / bed.data.stepHz;

describe('the band between cards', () => {
  it('reads by name: five elites hold a band, each with a near edge, a far edge and the roster\'s gait; the others none', () => {
    for (const name of names) {
      const b = eliteBand(name);
      if (!BANDED.includes(name)) {
        expect(b, name).toBeNull();
        continue;
      }
      expect(b, name).not.toBeNull();
      expect(b!.from).toBeGreaterThan(0);
      expect(b!.to).toBeGreaterThan(b!.from);
      // He backs off at the near edge, or nearer where the plan names the distance (l.331).
      if (name === NAMES_RETREAT) expect(b!.retreat).toBeLessThan(b!.from);
      else expect(b!.retreat).toBe(b!.from);
      expect(b!.retreat).toBeGreaterThan(0);
      const word = rosters.flatMap((l) => l.bodies).find((x) => x.name === name)!.fields['Stats']!.classes!['speed']!.class;
      expect(eliteGait(name)).toBe(word);
    }
    for (const name of BANDED) expect(names).toContain(name);
  });

  it.each(BANDED)('%s: beyond the band the module moves him; in it he stands and faces the rider', (name) => {
    const b = band(name);
    const out = idle(name, b.to + b.from);
    out.step();
    expect(out.says).toBe('free');
    expect(out.e.pos).toEqual({ x: 0, y: 0 });
    expect(out.gaits.length).toBe(0);

    const within = idle(name, half(b.from + b.to));
    within.keys().fx = 0;
    within.keys().fy = 1;
    within.step(within.ctx.ticks(1));
    expect(within.says).toBe('busy');
    expect(within.e.pos).toEqual({ x: 0, y: 0 });
    expect(within.e.vel).toEqual({ x: 0, y: 0 });
    expect(within.keys().fx).toBeCloseTo(-1);
    expect(within.keys().fy).toBeCloseTo(0);
    expect(within.gaits.length).toBe(0);
  });

  it.each(BANDED)('%s: a rider nearer than where he backs off: he steps directly away at his own gait until he is in the band again', (name) => {
    const b = band(name);
    const bed = idle(name, half(b.retreat));
    const gait = eliteGait(name)!;
    const pace = stride(bed, gait);
    bed.step();
    expect(bed.says).toBe('busy');
    expect(bed.e.pos.x).toBeCloseTo(pace);
    expect(bed.e.pos.y).toBeCloseTo(0);
    expect(bed.e.vel.x).toBeCloseTo(pace * bed.data.stepHz);
    expect(bed.keys().fx).toBeCloseTo(-1);
    // The ticks the rest of the way takes, and some: the bound is the test's. The way back ends at the band's
    // near edge, which for the Blizzard Caller is farther than where it begins (l.331 against l.338).
    const ticks = Math.ceil(b.from / pace);
    bed.step(ticks);
    expect(far(bed)).toBeGreaterThanOrEqual(b.from);
    expect(far(bed)).toBeLessThan(b.from + pace);
    expect(bed.says).toBe('busy');
    expect(new Set(bed.gaits)).toEqual(new Set([gait]));
    // There he stands.
    const stood = { ...bed.e.pos };
    bed.step(ticks);
    expect(bed.e.pos).toEqual(stood);
  });

  it.each(BANDED)('%s: a solid behind him stops the step (the host\'s rule), and a held tick moves nothing', (name) => {
    const b = band(name);
    const bed = idle(name, half(b.retreat));
    const pace = stride(bed, eliteGait(name)!);
    bed.wall = pace + half(pace);
    bed.step(Math.ceil(b.from / pace));
    expect(bed.e.pos.x).toBeCloseTo(bed.wall);
    expect(bed.e.vel).toEqual({ x: 0, y: 0 });

    const held = idle(name, half(b.retreat));
    held.e.stunUntil = held.state.clock.tick + held.ctx.ticks(1);
    held.step(held.ctx.ticks(1) - 1);
    expect(held.e.pos).toEqual({ x: 0, y: 0 });
    expect(held.gaits.length).toBe(0);
  });

  it(`${NAMES_RETREAT}: the retreat begins inside the distance the plan names and ends at the band's near edge (l.331, l.338)`, () => {
    const b = band(NAMES_RETREAT);
    // A rider who comes between the two finds her standing.
    const bed = idle(NAMES_RETREAT, half(b.retreat + b.from));
    bed.step(bed.ctx.ticks(1));
    expect(bed.says).toBe('busy');
    expect(bed.e.pos).toEqual({ x: 0, y: 0 });
    expect(bed.bag().back).toBe(false);
    // Once he is inside it she goes, and between the two she is still going.
    const pace = stride(bed, eliteGait(NAMES_RETREAT)!);
    const gone = idle(NAMES_RETREAT, half(b.retreat));
    gone.step(Math.ceil((half(b.retreat + b.from) - half(b.retreat)) / pace));
    expect(far(gone)).toBeGreaterThan(b.retreat);
    expect(far(gone)).toBeLessThan(b.from);
    expect(gone.bag().back).toBe(true);
    const before = far(gone);
    gone.step();
    expect(far(gone)).toBeGreaterThan(before);
    // From the band's near edge her Crystal Hail Fan is in its range.
    const fan = all.find((c) => c.elite === NAMES_RETREAT && eliteHas(c.heading, 'rangeFrom_L'))!;
    expect(b.retreat).toBeLessThan(eliteNumber(fan.heading, 'rangeFrom_L'));
    expect(b.from).toBeGreaterThanOrEqual(eliteNumber(fan.heading, 'rangeFrom_L'));
  });

  it(`${ON_COOLDOWN}: the band is his cooldown's (l.67): with a move ready that cannot start, the module moves him in it, and he backs off nearer than it`, () => {
    const b = band(ON_COOLDOWN);
    const ready = (d: number): EliteBed => {
      const bed = makeEliteBed(ON_COOLDOWN);
      bed.rider(-d, 0);
      // Every cooldown is over and the host lets no card start (the land's WarningBudget is full).
      bed.may = false;
      return bed;
    };
    const within = ready(half(b.from + b.to));
    within.step();
    expect(within.bag().card).toBe(-1);
    expect(within.says).toBe('free');
    expect(within.e.pos).toEqual({ x: 0, y: 0 });
    // Another elite stands there all the same.
    const other = makeEliteBed('Elder Briar Witch');
    const ob = band('Elder Briar Witch');
    other.rider(-half(ob.from + ob.to), 0);
    other.may = false;
    other.step();
    expect(other.says).toBe('busy');

    const near = ready(half(b.retreat));
    near.step();
    expect(near.bag().card).toBe(-1);
    expect(near.says).toBe('busy');
    expect(near.e.pos.x).toBeGreaterThan(0);
    // On the band's near edge itself he stands: stepped in and out of it tick by tick, a held move would shake him.
    const edge = ready(b.retreat + half(stride(near, eliteGait(ON_COOLDOWN)!)));
    edge.step();
    expect(edge.says).toBe('busy');
    expect(edge.e.pos).toEqual({ x: 0, y: 0 });
  });

  // A sweep of small changes over the hand (seed 31, Dec 11, 2026): "d >= begin + host.stride(e, keep.gait)"
  // with ">" was caught by no test; the test above lays him half a stride past the edge and in the band's
  // middle. The hand's own word (play.ts `keepBand`: "Where the module's pursuit takes him it does so from a
  // stride past the edge on").
  it(`${ON_COOLDOWN}: with a move ready that cannot start, a stride past where he backs off, to the last bit, he is the module's; the float's step nearer he stands`, () => {
    const b = band(ON_COOLDOWN);
    const ready = (d: number): EliteBed => {
      const bed = makeEliteBed(ON_COOLDOWN);
      bed.rider(-d, 0);
      bed.may = false;
      return bed;
    };
    const on = b.retreat + stride(makeEliteBed(ON_COOLDOWN), eliteGait(ON_COOLDOWN)!);
    const nearer = on * (1 - Number.EPSILON);
    expect(nearer).toBeLessThan(on);
    expect(on).toBeLessThan(b.to);
    const at = ready(on);
    expect(far(at), 'the bed lays him there to the last bit').toBe(on);
    at.step();
    expect(at.bag().card).toBe(-1);
    expect(at.says).toBe('free');
    expect(at.e.pos).toEqual({ x: 0, y: 0 });
    const inside = ready(nearer);
    expect(far(inside)).toBe(nearer);
    inside.step();
    expect(inside.says).toBe('busy');
    expect(inside.e.pos).toEqual({ x: 0, y: 0 });
  });

  it.each(BANDED)('%s in the real module: set down on a rider who stands, he backs off and lays a card', (name) => {
    const b = band(name);
    const cards = all.filter((c) => c.elite === name);
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(name).id, 'namedElite', { x: rider.x + half(b.retreat), y: rider.y });
    const laid = new Set<string>();
    let least = Number.POSITIVE_INFINITY;
    const long = cards.reduce((sum, c) => sum + c.cooldown, 0);
    bed.step(long, () => {
      for (const h of hazardsOf(bed, e)) if (h.own['elite'] === true) laid.add(h.attack);
      if (bed.state.clock.tick > long / 2) least = Math.min(least, Math.hypot(e.pos.x - rider.x, e.pos.y - rider.y));
    });
    expect(laid.size, 'a card is laid').toBeGreaterThan(0);
    for (const a of laid) expect(cards.map((c) => c.name)).toContain(a);
    // In the second half of that time he is never as near as he was set down.
    expect(least).toBeGreaterThan(half(b.retreat));
  });
});

// THE SWITCH `switches.backOffToLeastRange` (src/sim/enemies/elites/play.ts): a rule the plan does not write.
// An elite whose section names no band backs off to the least range of a first card of his that is ready and
// names one. RULED OFF by the manager (BUILD-31, 7b, Dec 3, 2026, 12:23 PM MT: "off. The code and both tests
// stay. Ground: where the plan wants a body to step back it says so ..., and the sections that name no band
// have no such word"). A test for each side.
describe('no band: the least range of a card that is ready (the switch)', () => {
  /** The least range of the elite's first card, in the plan's order, that names one; null when none does. */
  const least = (name: string): number | null => {
    const first = all.find((c) => c.elite === name && eliteHas(c.heading, 'rangeFrom_L'));
    return first ? eliteNumber(first.heading, 'rangeFrom_L') : null;
  };
  const CLEAR = names.filter((n) => !BANDED.includes(n) && least(n) !== null);
  /** A bed whose cards are all ready and whose host lets none start, the rider `d` to the elite's left. */
  const held = (name: string, d: number): EliteBed => {
    const bed = makeEliteBed(name);
    bed.rider(-d, 0);
    bed.may = false;
    return bed;
  };
  afterEach(() => {
    switches.backOffToLeastRange = false;
  });

  it('is off, and every elite with no band but the Captain has a card that names a least range', () => {
    expect(switches.backOffToLeastRange).toBe(false);
    expect(names.filter((n) => !BANDED.includes(n) && least(n) === null)).toEqual(['Ironclad Captain']);
  });

  it.each(CLEAR)('on, %s: nearer than the least range of his first ready card he steps directly away at his own gait to it, and stands on its edge', (name) => {
    switches.backOffToLeastRange = true;
    const from = least(name)!;
    const bed = held(name, half(from));
    const gait = eliteGait(name)!;
    const pace = stride(bed, gait);
    bed.step();
    expect(bed.bag().card).toBe(-1);
    expect(bed.says).toBe('busy');
    expect(bed.e.pos.x).toBeCloseTo(pace);
    expect(bed.e.pos.y).toBeCloseTo(0);
    expect(bed.keys().fx).toBeCloseTo(-1);
    bed.step(Math.ceil(from / pace));
    expect(far(bed)).toBeGreaterThanOrEqual(from);
    expect(far(bed)).toBeLessThan(from + pace);
    expect(bed.says).toBe('busy');
    expect(bed.e.vel).toEqual({ x: 0, y: 0 });
    expect(new Set(bed.gaits)).toEqual(new Set([gait]));
    // A stride past the edge and beyond he is the module's.
    const past = held(name, from + pace + pace);
    past.step();
    expect(past.says).toBe('free');
    expect(past.e.pos).toEqual({ x: 0, y: 0 });
    // With every card on its cooldown he is the module's wherever he stands: body contact is his.
    const cool = idle(name, half(from));
    cool.step();
    expect(cool.says).toBe('free');
    expect(cool.e.pos).toEqual({ x: 0, y: 0 });
  });

  it.each(CLEAR)('off, %s: he is the module\'s between his cards and the hand moves nothing', (name) => {
    switches.backOffToLeastRange = false;
    const bed = held(name, half(least(name)!));
    bed.step(bed.ctx.ticks(1));
    expect(bed.says).toBe('free');
    expect(bed.e.pos).toEqual({ x: 0, y: 0 });
    expect(bed.gaits.length).toBe(0);
  });

  it.each(BANDED)('off, %s: the band of the plan stands all the same', (name) => {
    switches.backOffToLeastRange = false;
    const b = band(name);
    const bed = idle(name, half(b.retreat));
    bed.step();
    expect(bed.says).toBe('busy');
    expect(bed.e.pos.x).toBeGreaterThan(0);
  });

  it.each(CLEAR)('on, %s in the real module: set down inside that range of a rider who stands, he lays a card', (name) => {
    switches.backOffToLeastRange = true;
    const cards = all.filter((c) => c.elite === name);
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(name).id, 'namedElite', { x: rider.x + half(least(name)!), y: rider.y });
    const laid = new Set<string>();
    bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
      for (const h of hazardsOf(bed, e)) if (h.own['elite'] === true) laid.add(h.attack);
    });
    expect(laid.size, 'a card is laid').toBeGreaterThan(0);
    for (const a of laid) expect(cards.map((c) => c.name)).toContain(a);
  });
});

// THE TETHER of the Sun-Priestess (l.265 "while staying near her planted standard"; l.275 "steps free within
// 2.50 L of the staff"; l.276 "inside her 2.50 L tether"): while her zone stands she is never moved farther
// from the staff than the card's `tether_L`.
describe('the tether of the planted standard', () => {
  const NAME = 'Sun-Priestess';
  const CARD = 'Solar Standard, Sun-Priestess';
  const n = (key: string): number => eliteNumber(CARD, key);
  const staff = { x: 0, y: 0 };
  const off = (bed: EliteBed): number => Math.hypot(bed.e.pos.x - staff.x, bed.e.pos.y - staff.y);
  /** She has planted the standard at the origin and the card is over; every card waits; the rider `d` to her left. */
  const planted = (d: number): EliteBed => {
    const bed = makeEliteBed(NAME);
    bed.rider(n('reach_L'), 0);
    bed.regular(half(n('reach_L')), 0);
    runOut(bed, start(bed, CARD));
    expect(bed.bag().zone).not.toBeNull();
    const bag = bed.bag();
    bag.cds = bag.cds.map(() => NEVER);
    bed.e.pos = { x: 0, y: 0 };
    bed.rider(-d, 0);
    return bed;
  };

  it('the card names the tether, shorter than her band\'s near edge and than the zone\'s reach', () => {
    expect(n('tether_L')).toBeGreaterThan(0);
    expect(n('tether_L')).toBeLessThan(band(NAME).from);
    expect(n('tether_L')).toBeLessThan(n('reach_L'));
  });

  it('a rider at the staff: she backs off to the tether\'s end and stands there while the zone stands, then goes on to her band', () => {
    const b = band(NAME);
    const bed = planted(half(stride(makeEliteBed(NAME), eliteGait(NAME)!)));
    const pace = stride(bed, eliteGait(NAME)!);
    const until = bed.bag().zone!.until;
    let farthest = 0;
    bed.step(Math.ceil(n('tether_L') / pace) + bed.ctx.ticks(1), () => { farthest = Math.max(farthest, off(bed)); });
    expect(bed.state.clock.tick).toBeLessThan(until);
    expect(farthest).toBeLessThanOrEqual(n('tether_L'));
    expect(off(bed)).toBeGreaterThan(n('tether_L') - pace);
    expect(bed.says).toBe('busy');
    expect(bed.e.vel).toEqual({ x: 0, y: 0 });
    // The zone ends ("for `SolarStandardDuration` 5.00 s", l.275) and the tether with it.
    bed.step(until - bed.state.clock.tick + Math.ceil(b.from / pace));
    expect(bed.bag().zone).toBeNull();
    expect(far(bed)).toBeGreaterThanOrEqual(b.from);
  });

  it('a rider beyond her band: where the module\'s pursuit would take her past the tether she stands; inside it she is the module\'s', () => {
    const b = band(NAME);
    const bed = planted(b.to + n('tether_L') + n('tether_L'));
    bed.step();
    expect(bed.says).toBe('free');
    const pace = stride(bed, eliteGait(NAME)!);
    bed.e.pos = { x: -(n('tether_L') - half(pace)), y: 0 };
    bed.step();
    expect(bed.says).toBe('busy');
    expect(bed.e.pos).toEqual({ x: -(n('tether_L') - half(pace)), y: 0 });
  });

  it('found beyond the tether (a shove, the crowd) she steps straight back toward the staff', () => {
    const b = band(NAME);
    const bed = planted(half(b.from + b.to));
    const pace = stride(bed, eliteGait(NAME)!);
    bed.e.pos = { x: n('tether_L') + pace + pace + pace, y: 0 };
    bed.step();
    expect(bed.says).toBe('busy');
    expect(bed.e.pos.x).toBeCloseTo(n('tether_L') + pace + pace);
    expect(bed.e.pos.y).toBeCloseTo(0);
    bed.step(bed.ctx.ticks(1));
    expect(off(bed)).toBeLessThanOrEqual(n('tether_L'));
    expect(off(bed)).toBeGreaterThan(n('tether_L') - pace);
  });

  it('no zone, no tether: she keeps her band alone', () => {
    const b = band(NAME);
    const bed = idle(NAME, half(b.retreat));
    bed.step(Math.ceil(b.from / stride(bed, eliteGait(NAME)!)));
    expect(far(bed)).toBeGreaterThanOrEqual(b.from);
  });
});

