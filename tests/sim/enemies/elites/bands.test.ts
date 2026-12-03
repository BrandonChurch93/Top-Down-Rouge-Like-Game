// The band five named elites keep between their cards (game-plan/ENEMIES-elites.md l.67, l.133, l.265, l.331,
// l.465), which the hand moves the body for (ruled with the enemies' owner, Dec 3, 2026, 3:07 AM MT). MEASURED
// before it was built, in the real module: each of the five was walked onto a rider who stands, inside the
// least range of its cards, and laid no card from there. Every distance below is the data's, by its name.
import { describe, expect, it } from 'vitest';
import { rosters } from '../../../../src/data/index';
import type { SettingName } from '../../../../src/data/index';
import { eliteBand, eliteCards, eliteGait } from '../../../../src/sim/enemies/elites/index';
import { hazardsOf, makeBed } from '../driver';
import { half, idByName, makeEliteBed, NEVER } from './bed';
import type { EliteBed } from './bed';

const probe = makeBed();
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

  it.each(BANDED)('%s: a rider nearer than where he backs off: he steps directly away at his own gait until he is there', (name) => {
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
    // The ticks the rest of the way takes, and some: the bound is the test's.
    const ticks = Math.ceil(b.retreat / pace);
    bed.step(ticks);
    expect(far(bed)).toBeGreaterThanOrEqual(b.retreat);
    expect(far(bed)).toBeLessThan(b.retreat + pace);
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
    bed.step(Math.ceil(b.retreat / pace));
    expect(bed.e.pos.x).toBeCloseTo(bed.wall);
    expect(bed.e.vel).toEqual({ x: 0, y: 0 });

    const held = idle(name, half(b.retreat));
    held.e.stunUntil = held.state.clock.tick + held.ctx.ticks(1);
    held.step(held.ctx.ticks(1) - 1);
    expect(held.e.pos).toEqual({ x: 0, y: 0 });
    expect(held.gaits.length).toBe(0);
  });

  it(`${NAMES_RETREAT}: between the distance the plan names and the band's near edge she stands (l.331)`, () => {
    const b = band(NAMES_RETREAT);
    const bed = idle(NAMES_RETREAT, half(b.retreat + b.from));
    bed.step(bed.ctx.ticks(1));
    expect(bed.says).toBe('busy');
    expect(bed.e.pos).toEqual({ x: 0, y: 0 });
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
  });

  it.each(BANDED)('%s in the real module: set down on a rider who stands, he backs off and lays a card', (name) => {
    const b = band(name);
    const cards = all.filter((c) => c.elite === name);
    const bed = makeBed();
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
