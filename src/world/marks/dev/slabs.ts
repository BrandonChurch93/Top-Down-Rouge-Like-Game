// The Dawn Archon's slabs of the Marble Sentence, for the marks' dev page of a pack (dev/pack-state.ts,
// `lay: 'slabs'`): the mapper's row O1313 ("the Dawn Archon's slabs of the Marble Sentence are laid as boxes
// with no mark of their own; the scene lists such a box as a hazard and paints it: one still of a
// square-ended lane as the scene lists a slab, so that its look is seen"; the mapper's mail of Dec 4, 2026,
// 10:33 PM MT).
//
// The boxes are the rules' own, by the rules' own tools and the card's own words. Two things of
// src/sim/boss/lords/archon.ts (marbleSentence) are closed inside that card's maker, and this file holds
// each in its own way:
//  - the lay, `cornerAt`, `board` and the pairing in `tell`, is written again in `slabBoard` below, line for
//    line. Should those lines change there, this page shows the old lay: tests/world/marks/slabs.test.ts
//    holds this file against the card's words, not against archon.ts;
//  - the side and the count are NOT written again: `slabCard` asks the data for them by their names
//    (`lordNumber`, the keys `side_L` and `slabs`; the keeper's rows O2545 and O2700), the same two names
//    marbleSentence asks through src/sim/boss/lords/by-name.ts (`byName`).
// It types no number of the game: the side, the count, the class and the strike's seconds are read from the
// card by name (game-plan/ENEMIES-lords.md l.697 to l.702, through src/data).
//
// A dev tool: no file of the game reads it.
import { levels, lordNumber } from '../../../data/index';
import type { LordNumberCard } from '../../../data/index';
import type { BoxShape, DamageClass, Vec } from '../../../sim/contract/index';
import { classOf, nameOf } from '../../../sim/boss/lords/cards';
import { TURN, along, gateAngle, laneBox } from '../../../sim/boss/lords/geometry';
import { named } from '../../../sim/boss/lords/numbers';

/** The card's name in the plan (ENEMIES-lords.md l.695, "R4. Marble Sentence, The Dawn Archon"). */
export const SLAB_CARD = 'Marble Sentence';

export interface SlabCard {
  /** The code of the land whose lord lays the slabs. */
  land: string;
  /** The card's code among its lord's attacks, and its name. */
  code: string;
  name: string;
  /** A slab's side in L, how many slabs a board holds, the class of the strike, the strike's seconds. */
  side: number;
  slabs: number;
  cls: DamageClass;
  strikeS: number;
}

/** The card as the data holds it. Throws where the data names no such card or no class for it. */
export function slabCard(): SlabCard {
  for (const row of levels) {
    const attack = row.lord?.attacks.find((a) => a.heading.startsWith(SLAB_CARD));
    if (!attack || row.code === undefined) continue;
    const heading = `${attack.code}. ${attack.heading}`;
    const cls = classOf(heading);
    if (cls === null) throw new Error(`The card "${heading}" names no class of damage`);
    return {
      land: row.code, code: attack.code, name: nameOf(heading),
      // The side and the count by the data's names of the card (pipeline/lord-numbers.where.tsv; O2545).
      // archon.ts, marbleSentence asks the same two names through `byName`. What the names give is what the
      // old reads gave, the side by its place in the card's When and the count by a pattern on its Tell
      // (tests/world/marks/slabs-names.test.ts holds it).
      side: lordNumber(heading as LordNumberCard, 'side_L'),
      slabs: lordNumber(heading as LordNumberCard, 'slabs'),
      cls, strikeS: named(heading, 'Strike', 'duration_s'),
    };
  }
  throw new Error(`No lord of the levels has a card named ${SLAB_CARD}`);
}

export interface Slab { shape: BoxShape; part: 'first' | 'second' }

/**
 * The slabs of one board about its middle, gate-aligned or diagonal (l.697 "Pick a legal gate-aligned or
 * diagonal layout"), each with its beat (l.697 "Opposite corners pair by beat"): archon.ts, `cornerAt`,
 * `board` and the pairing of `tell`, as written there.
 */
export function slabBoard(card: SlabCard, at: Vec, diagonal: boolean): Slab[] {
  const { side, slabs } = card;
  const turn = diagonal ? TURN / (slabs + slabs) : 0;
  const lead = diagonal ? slabs - 1 : 0;
  const out: Slab[] = [];
  for (let i = 0; i < slabs; i++) {
    const edge = gateAngle() + turn + (i * TURN) / slabs;
    out.push({
      shape: laneBox(along(at, edge + TURN / slabs, side / 2), edge, side, side),
      part: (i - lead + slabs) % (slabs / 2) === 0 ? 'first' : 'second',
    });
  }
  return out;
}
