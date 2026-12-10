// A KNIGHT AT AN ELITE'S FEET: WHICH OF THE SIXTEEN HAS NO CARD FOR HIM. A MEASURE, AND THE PLAN'S OWN LINES HELD.
//
// WHY: the lead's ruling of Dec 9, 2026, 8:59 PM MT on the Alpha Dire Wolf ("a knight inside the Lunge's least
// range (1.10 L, l.108) meets no card; no cure now; a row to the keeper with your measure ... for a play
// review"), and what a ride of the real loop showed the same night of the Obsidian Scarab-Guard (LA4.1, the
// knight ridden at him: one Obsidian Lance-Charge, then no card to his end; work/reports/elites_builder.md,
// ELITES 58): each of his two cards names a least range (game-plan/ENEMIES-elites.md l.240 "within 1.30 to
// 3.60 L", l.251 "within 1.00 to 2.50 L"), so a knight nearer than both meets neither. The plan says so of
// other elites too; this file asks it of all sixteen on the bed of one elite (./bed.ts), and cures nothing.
//
// THE RIDE: the knight is put, tick by tick from the first, beside the body at half the smallest least range
// a card of that elite names (so nearer than every least range of his), on the ground's x; where a card of
// his links a regular (a rally), one walks beside the elite, put there tick by tick as the rider is. An elite
// none of whose cards names a least range is not ridden: every range of his reaches his feet by its own line.
//
// HELD, the plan's own lines: no card that names a least range begins on such a ride ("Rider within A to B L":
// its When does not hold nearer than A). WHAT EACH RIDE SHOWED is said in the log (MEASURE), and nothing of it
// is held: whether an elite who has no card for this knight is to have one is a question of a play review.
// No number of the game is typed: every place and time is made of the cards' own numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { Enemy } from '../../../../src/sim/contract/index';
import { half, makeEliteBed, PLAYS } from './bed';

/**
 * The time limit of one test of this file, in the machine's milliseconds: a limit of the test's own and no
 * number of the game (the lead's rule of Dec 4, 2026: none stands on vitest's own). PICK (no line of the plan;
 * the bed is no real loop and reads no pack): the least the rule names for a reader.
 */
const LIMIT_MS = 60_000;
/** How long a ride is: the cooldowns of the elite's cards together, this many times over. A length of the test's own, no number of the game. */
const ROUNDS = 4;
/** No card: the hand's word for a body between cards (./play.ts). */
const NONE = -1;

/** The sixteen, by the headings of the bed's plays ("<card>, <elite>"), in the plan's order. */
const ELITES: readonly string[] = [...new Set(PLAYS.map((p) => p.heading.slice(p.heading.indexOf(',') + 1).trim()))];
/** The least range a card names ("Rider within 1.20 to 3.40 L": `rangeFrom_L`), or none. */
const least = (heading: string): number => (eliteHas(heading, 'rangeFrom_L') ? eliteNumber(heading, 'rangeFrom_L') : 0);
const nameOf = (heading: string): string => heading.slice(0, heading.indexOf(','));

describe('a knight at an elite\'s feet from the first tick, nearer than every least range his cards name (ENEMIES-elites.md, each card\'s When)', () => {
  it('the bed\'s plays name sixteen elites, and some of them name a least range', () => {
    const cards = ELITES.reduce((sum, elite) => sum + makeEliteBed(elite).cards.length, 0);
    expect(ELITES.length * 2).toBe(cards);
    expect(ELITES.some((elite) => makeEliteBed(elite).cards.some((c) => least(c.heading) > 0))).toBe(true);
  }, LIMIT_MS);

  it('MEASURE, each elite one of whose cards names a least range: no such card begins with the knight nearer than it; which cards do begin is said in the log', () => {
    const said: string[] = [];
    const silent: string[] = [];
    const broken: string[] = [];
    for (const elite of ELITES) {
      for (const veteran of [false, true]) {
        const bed = makeEliteBed(elite, false, veteran);
        const leasts = bed.cards.map((c) => least(c.heading)).filter((d) => d > 0);
        if (leasts.length === 0) {
          if (!veteran) said.push(`${elite}: not ridden, no card of his names a least range`);
          continue;
        }
        const feet = half(Math.min(...leasts));
        const rally = bed.cards.find((c) => c.rally)?.rally;
        const ally: Enemy | null = rally ? bed.regular(bed.e.pos.x, bed.e.pos.y + half(rally.reach)) : null;
        const ticks = ROUNDS * bed.cards.reduce((sum, c) => sum + c.cooldown, 0);
        const begun: number[] = bed.cards.map(() => 0);
        let was = NONE;
        for (let i = 0; i < ticks; i++) {
          bed.rider(bed.e.pos.x + feet, bed.e.pos.y);
          if (ally && rally) ally.pos = { x: bed.e.pos.x, y: bed.e.pos.y + half(rally.reach) };
          bed.step(1);
          const card = bed.bag().card;
          if (card !== NONE && card !== was) begun[card] = begun[card]! + 1;
          was = card;
        }
        const all = begun.reduce((sum, n) => sum + n, 0);
        const who = `${elite}${veteran ? ' (veteran)' : ''}`;
        said.push(`${who}, the knight ${feet} L of him${ally ? ', a regular beside him to link' : ''}, ${ticks} ticks: ${bed.cards.map((c, i) => `${begun[i]} ${nameOf(c.heading)}${least(c.heading) > 0 ? ` (least range ${least(c.heading)} L)` : ''}`).join(', ')}${all === 0 ? ': NO CARD' : ''}`);
        if (all === 0) silent.push(who);
        bed.cards.forEach((c, i) => {
          if (least(c.heading) > 0 && begun[i]! > 0) broken.push(`${who}: ${begun[i]} ${c.heading} begun with the knight ${feet} L of him, inside its least range of ${least(c.heading)} L`);
        });
      }
    }
    console.log(`MEASURE, a knight at the feet from the first tick:\n  ${said.join('\n  ')}\n  NO CARD AT ALL (${silent.length}): ${silent.join(', ')}`);
    expect(broken).toEqual([]);
  }, LIMIT_MS);
});
