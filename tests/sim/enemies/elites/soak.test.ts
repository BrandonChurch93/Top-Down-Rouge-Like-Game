// The sixteen named elites in the real enemies module against a rider who rides (the other tests of this
// folder stand him still or set him down): a ride round the elite at the far edge of its longest range, at
// the knight's own speed, with two regulars beside it, for twice the time of its two cooldowns. Asked of
// every tick: nothing throws, every place is a number, every hazard of the body is one of its two cards',
// its clocks are in order, and a card is never held longer than it can last. Asked of the whole: the same
// seed gives the same state, second for second (the rules are seeded and fixed-step); a freeze laid on the
// body in its first tell shifts its clocks and breaks none of it, and it plays on after the thaw. Every distance and time is the cards' or the data's, by name.
import { describe, expect, it, vi } from 'vitest';
import { hashState } from '../../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../../src/sim/contract/index';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { hazardsOf, makeBed } from '../driver';
import { atWindowItself, idByName, restsOf, walkerOf } from './bed';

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
const whole = (x: number): boolean => Number.isFinite(x);

interface Ride { hashes: string[]; laid: Set<string>; longest: number; end: Enemy; frozeAt: number; laidAfter: number; grouped: number }

/** One ride. `freeze`: on the first tick the body stands in a tell it is frozen for the time of its longest tell. */
function ride(name: string, freeze: boolean): Ride {
  const cards = all.filter((c) => c.elite === name);
  const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
  const bed = atWindowItself(makeBed());
  const hz = bed.data.stepHz;
  const centre = { ...bed.state.rider.pos };
  const e = bed.put(idByName(name).id, 'namedElite', { x: centre.x + far, y: centre.y });
  // Walking regulars of the elite's own land: the bodies every rally's When line names.
  const regular = { body: idByName(walkerOf(idByName(name).land)).id };
  bed.put(regular.body, 'regular', { x: e.pos.x, y: e.pos.y + far / 2 });
  bed.put(regular.body, 'regular', { x: e.pos.x, y: e.pos.y - far / 2 });
  const long = cards.reduce((sum, c) => sum + c.cooldown, 0);
  const tell = Math.max(...cards.map((c) => bed.ctx.ticks(eliteNumber(c.heading, 'tell_s'))));
  // The rider rides a circle of the range's radius round where the elite was set down, at his own speed.
  const turn = bed.data.number('knight_ride_speed_L_s') / hz / far;
  const hashes: string[] = [];
  const laid = new Set<string>();
  let busy = 0;
  let longest = 0;
  let at = 0;
  let frozeAt = -1;
  let thawAt = -1;
  let laidAfter = 0;
  const seen = new Set<number>();
  const born = new Map<number, number>();
  const groups = new Map<string, number>();
  let grouped = 0;
  bed.step(long + long, () => {
    at += 1;
    const a = turn * at;
    bed.state.rider.pos = { x: centre.x + far - far * Math.cos(a), y: centre.y + far * Math.sin(a) };
    if (freeze && frozeAt < 0 && e.ai['st'] === 'tell') {
      frozeAt = at;
      thawAt = bed.state.clock.tick + tell;
      e.stunUntil = thawAt;
    }
    for (const o of bed.state.enemies) {
      expect(whole(o.pos.x) && whole(o.pos.y) && whole(o.vel.x) && whole(o.vel.y), `${name}: a body's place at tick ${at}`).toBe(true);
    }
    for (const h of hazardsOf(bed, e) as Hazard[]) {
      // The rest of a site is the module's mark, laid at the hand's asking (../frame.ts, Host.rest) or by the
      // hand itself for its own glyph (./bed.ts restsOf): no mark of the hand, and it rests for a land's rule
      // or an own patch one of the cards lays.
      if (h.own['rest'] === true) {
        expect(restsOf(cards), `${name}: a rest of ${h.attack}`).toContain(h.attack);
        continue;
      }
      laid.add(h.attack);
      if (!seen.has(h.id)) {
        seen.add(h.id);
        if (thawAt >= 0 && bed.state.clock.tick > thawAt) laidAfter += 1;
      }
      expect(cards.map((c) => c.name), `${name}: ${h.attack}`).toContain(h.attack);
      expect(h.liveAt, `${name}: ${h.attack} is live before it ends`).toBeLessThanOrEqual(h.endAt);
      expect(JSON.stringify(h.shape), `${name}: ${h.attack}'s shape`).not.toMatch(/null|NaN/);
      // CONTRACT 3 on every mark of the hand. H6: the tick its tell began. H4: a mark that never hurts says
      // so, and one that hurts does not. H2: the marks of one cast that share a hit carry one number, a
      // hazard id; two groups never share one; a mark of no group carries none.
      if (!born.has(h.id)) born.set(h.id, bed.state.clock.tick);
      expect(h.tellAt, `${name}: ${h.attack}'s tellAt`).toBe(born.get(h.id));
      // A slow patch says 'slow' and its share (H5); a Sand Ridge says 'solid' (3B), from its tell to its crest's end.
      expect(h.effect, `${name}: ${h.attack}'s effect`).toBe(h.own['harm'] === false ? (h.own['form'] === 'patch' ? 'slow' : h.own['form'] === 'ridge' ? 'solid' : 'none') : undefined);
      expect(h.share === undefined, `${name}: ${h.attack}'s share`).toBe(h.effect !== 'slow');
      const key = `${String(h.own['cast'])}:${String(h.own['g'])}`;
      if (h.own['g'] === 0) expect(h.group, `${name}: ${h.attack}, a mark of no group`).toBeUndefined();
      else {
        expect(typeof h.group, `${name}: ${h.attack}'s group`).toBe('number');
        if (!groups.has(key)) {
          expect([...groups.values()], `${name}: ${h.attack}, a new group's number`).not.toContain(h.group);
          groups.set(key, h.group!);
        }
        expect(h.group).toBe(groups.get(key));
        grouped += 1;
      }
    }
    const bag = e.ai['elite'] as { card: number } | undefined;
    busy = bag && bag.card >= 0 ? busy + 1 : 0;
    longest = Math.max(longest, busy);
    // Once a second of the game (the hash of every tick is the same proof at many times the cost).
    if (at % hz === 0) hashes.push(hashState(bed.state));
  });
  return { hashes, laid, longest, end: e, frozeAt, laidAfter, grouped };
}

describe('the named elites against a rider who rides', () => {
  it.each(names)('%s: every tick holds, it plays both its cards, and the same seed gives the same ride', (name) => {
    const cards = all.filter((c) => c.elite === name);
    const one = ride(name, false);
    const two = ride(name, false);
    expect(one.hashes.length).toBeGreaterThan(0);
    expect(two.hashes).toEqual(one.hashes);
    // Both its cards are laid in that ride: the one that hurts and the one that calls or links (the two
    // regulars beside it are what a rally wants).
    expect([...one.laid].sort()).toEqual(cards.map((c) => c.name).sort());
    // No card holds the body longer than the two cards' cooldowns together (a card that never ends would).
    expect(one.longest).toBeLessThan(cards.reduce((sum, c) => sum + c.cooldown, 0));
  });

  it.each(names)('%s: frozen in its first tell, it breaks nothing, plays on after the thaw, and the same seed gives the same ride', (name) => {
    const one = ride(name, true);
    const two = ride(name, true);
    expect(one.frozeAt, 'it came to a tell').toBeGreaterThan(0);
    expect(two.hashes).toEqual(one.hashes);
    expect(one.end.gone).toBe(false);
    expect(one.laidAfter, 'it lays a mark after the thaw').toBeGreaterThan(0);
    // The freeze is in the ride: it is not the ride of no freeze.
    expect(one.hashes).not.toEqual(ride(name, false).hashes);
  });

  it('the cards whose marks share a hit lay grouped marks in that ride (the proof above is not empty)', () => {
    const with_ = names.filter((name) => all.some((c) => c.elite === name && c.acts.some((a) => a.marks.some((m) => m.group > 0))));
    expect(with_.length).toBeGreaterThan(0);
    for (const name of with_) expect(ride(name, false).grouped, name).toBeGreaterThan(0);
  });
});
