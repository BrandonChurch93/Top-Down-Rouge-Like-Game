// The sixteen named elites in the real enemies module (src/sim/enemies/index.ts, where the enemies agent wired
// this hand): each, set down at the far edge of its longest card's range from a rider who stands, plays its
// cards and nothing else. The map measured on main 7d93ec3 that 4 of the 32 cards threw and 16 were
// read as a Rally by a guess; here none throws and every hazard of the body is one of its two cards'.
// The bed is the enemies' own (../driver.ts); the distances and the time are the cards' numbers, by their keys.
import { describe, expect, it } from 'vitest';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { bodiesOf, hazardsOf, makeBed } from '../driver';
import { idByName } from './bed';

const probe = makeBed();
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const names = [...new Set(all.map((c) => c.elite))];

describe('the named elites in the real module', () => {
  it('there are sixteen, of two cards each', () => {
    expect(names.length * 2).toBe(all.length);
    for (const name of names) expect(all.filter((c) => c.elite === name).length).toBe(2);
  });

  it.each(names)('%s plays its own cards and no other, and none throws', (name) => {
    const cards = all.filter((c) => c.elite === name);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    expect(far).toBeGreaterThan(0);
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(name).id, 'namedElite', { x: rider.x + far, y: rider.y });
    const seen = new Map<number, { attack: string; elite: boolean }>();
    // Long enough for a card and its cooldown: the two cards' cooldowns together.
    const long = cards.reduce((sum, c) => sum + c.cooldown, 0);
    bed.step(long, () => {
      for (const h of hazardsOf(bed, e)) if (!seen.has(h.id)) seen.set(h.id, { attack: h.attack, elite: h.own['elite'] === true });
    });
    const laid = [...seen.values()];
    expect(laid.length, 'it plays a card').toBeGreaterThan(0);
    for (const h of laid) {
      expect(h.elite, `${h.attack} is the elites' hand's`).toBe(true);
      expect(cards.map((c) => c.name)).toContain(h.attack);
    }
    // Each of its cards that needs no regular beside it is laid in that time (the rallies: the tests below).
    for (const c of cards.filter((x) => x.rally === null)) expect(laid.map((h) => h.attack), c.heading).toContain(c.name);
  });

  const rallies = all.filter((c) => c.rally !== null);
  it.each(rallies.map((c) => c.heading))('%s links a regular that stands by its caster, through the module\'s own link', (heading) => {
    const card = rallies.find((c) => c.heading === heading)!;
    const cards = all.filter((c) => c.elite === card.elite);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + far, y: rider.y });
    const regular = bodiesOf(bed).find((b) => b.form === 'regular')!;
    // Behind the elite, half the rally's reach from it: in the rally and farther from the rider than its caster.
    const by = bed.put(regular.body, 'regular', { x: e.pos.x + card.rally!.reach / 2, y: e.pos.y });
    let laid = false;
    let linked = false;
    bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
      if (hazardsOf(bed, e).some((h) => h.attack === card.name && h.own['elite'] === true)) laid = true;
      const until = by.ai['rallyUntil'];
      if (typeof until === 'number' && until > bed.state.clock.tick) linked = true;
    });
    expect(laid, 'the rally\'s cue is laid').toBe(true);
    expect(linked, 'the regular is linked').toBe(true);
  });
});
