// A summon at the device's cap (the manager's BUILD-53, point 10, as the lead told it on Dec 4, 2026, 8:47 AM
// MT; kit/addenda/023, rule 1: "No warning is shown for a body that is not born"). The plan:
// game-plan/ENEMIES-elites.md l.21, "Every summon cast clamps its spawn batch to `min(requested, LiveAdds -
// current_live_adds, valid_sites)` (never overshooting `LiveAdds`, skipping the summon cleanly if zero slots
// or zero valid sites at least 1.50 L from the rider fit, and marking only the exact count of circles that
// will actually spawn)"; game-plan/ENEMIES-behaviours.md l.366, "skip if cap or spawn budget is full, or use
// fewer valid positions". BUILD-53, 10: (a) the clamp takes the cap's room as one more term, and where there
// is no room the cast is skipped; (b) the count told is the count born.
//
// In the real module (../driver `makeBed`: the enemies' own module, its Host and its spawnChild), each of the
// six cards that summon by circles alone on a field with its elite and a rider who stands where the card's
// "When" has him. The cap the births are held to is the state's row (src/sim/enemies/index.ts, spawnChild);
// a test here sets that row's count to the bodies that stand and the room it speaks of, so the rule is read of
// the room whatever the row's own count is.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard } from '../../../../src/sim/contract/index';
import { eliteCards, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { Card } from '../../../../src/sim/enemies/elites/index';
import { hazardsOf, makeBed } from '../driver';
import type { Bed } from '../driver';
import { idByName, NEVER, PLAYS } from './bed';

/** A test that rides the real loop has its own limit (the lead's three rules of Dec 4, 2026, 1:22 AM MT). */
const LIMIT_MS = 240_000;

const probe = makeBed();
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const SUMMONS = all.filter((c) => c.summon !== null);

/** The bodies the cap counts (src/sim/enemies/index.ts, spawnChild: the enemies' own, not gone, no part). */
const standing = (bed: Bed): number => bed.state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.form !== 'part').length;

/** The device's cap leaves this many places beyond the bodies that stand now. */
const leave = (bed: Bed, room: number): void => {
  bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: standing(bed) + room };
};

interface Cast { bed: Bed; e: Enemy; began: boolean; told: number; born: number; beats: number }

/** The card's elite with the rider where the card's "When" has him, the card due and its other cards held. */
const field = (card: Card): { bed: Bed; e: Enemy; at: number } => {
  const play = PLAYS.find((p) => p.heading === card.heading)!;
  const where = play.rider((key) => eliteNumber(card.heading, key));
  const bed = makeBed();
  const rider = bed.state.rider.pos;
  const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x - where.x, y: rider.y - where.y });
  return { bed, e, at: all.filter((c) => c.elite === card.elite).indexOf(card) };
};

/**
 * The ride from now until the card's cast is over, or for the time of every card's cooldown when none begins:
 * the neutral spawn circles it laid (one hazard a site, by its id), the bodies born of the elite and the
 * 'summon' beats said.
 */
const ride = (card: Card, bed: Bed, e: Enemy, at: number): Cast => {
  const cards = all.filter((c) => c.elite === card.elite);
  const circle = (h: Hazard): boolean => h.attack === card.name && h.own['elite'] === true && h.own['form'] === 'mark' && h.own['harm'] === false
    && h.shape.kind === 'circle' && h.shape.r === card.summon!.markR;
  const circles = new Set<number>();
  const before = new Set(bed.state.enemies.map((o) => o.id));
  const from = bed.events.length;
  let began = false;
  let over = false;
  let born = 0;
  let beats = 0;
  bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
    if (over) return;
    const bag = e.ai['elite'] as { cds?: number[]; card?: number } | undefined;
    if (bag?.cds && !began) bag.cds = bag.cds.map((cd, i) => (i === at ? Math.min(cd, bed.state.clock.tick) : NEVER));
    if (bag?.card === at) began = true;
    else if (began) over = true;
    for (const h of hazardsOf(bed, e)) if (circle(h)) circles.add(h.id);
    born = bed.state.enemies.filter((o) => !before.has(o.id) && o.ai['parent'] === e.id).length;
    beats = bed.events.slice(from).filter((ev) => ev.type === 'enemyBeat' && ev.id === e.id && ev.beat === 'summon').length;
  });
  return { bed, e, began, told: circles.size, born, beats };
};

describe('a summon at the device\'s cap, in the real module (BUILD-53, 10; ENEMIES-elites.md l.21; addendum 023, rule 1)', () => {
  it('the cards that summon by circles are the plan\'s six', () => {
    expect(SUMMONS.map((c) => c.heading)).toEqual([
      'Kennel Call, Houndmaster',
      'Briar Ring Call, Elder Briar Witch',
      'Drowned Toll, Coven Mire-Witch',
      'Drift Summon, Blizzard Caller',
      'Cinder Muster, Brimstone Warlock',
      'Fairy Ring Snare, Armillary Countess',
    ]);
  });

  describe.each(SUMMONS.map((c) => [c.heading, c] as const))('%s', (_heading, card) => {
    it('on an open field the count told is the count born, and the beat is said once', () => {
      const { bed, e, at } = field(card);
      const cast = ride(card, bed, e, at);
      expect(cast.began).toBe(true);
      expect(cast.told).toBeGreaterThan(0);
      expect(cast.born).toBe(cast.told);
      expect(cast.beats).toBe(1);
    }, LIMIT_MS);

    it('with room at the cap for one body, one circle is told and one body is born (10 a, b)', () => {
      const { bed, e, at } = field(card);
      leave(bed, 1);
      const cast = ride(card, bed, e, at);
      expect(cast.began).toBe(true);
      expect(cast.told).toBe(1);
      expect(cast.born).toBe(cast.told);
      expect(cast.beats).toBe(1);
    }, LIMIT_MS);

    it('with no room at the cap the cast is skipped: no circle, no body, no beat; and it is cast when the cap gives room (10 a)', () => {
      const { bed, e, at } = field(card);
      const row = bed.state.meta.capRow;
      leave(bed, 0);
      const full = ride(card, bed, e, at);
      expect(full.began).toBe(false);
      expect(full.told).toBe(0);
      expect(full.born).toBe(0);
      expect(full.beats).toBe(0);
      // The same field, the row its own again: the card that was skipped is cast.
      bed.state.meta.capRow = row;
      const open = ride(card, bed, e, at);
      expect(open.began).toBe(true);
      expect(open.told).toBeGreaterThan(0);
      expect(open.born).toBe(open.told);
    }, LIMIT_MS);
  });
});
