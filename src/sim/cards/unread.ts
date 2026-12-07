// A RELIC NO HELD WEAPON READS (the lead's ruling of Dec 6, 2026, 9:21 AM MT, on the reading of the first three
// Level Up hands of a first ride): "a relic whose every figure is read by no weapon the player holds says so
// in one plain line in the place of its figures ... so no card ends saying nothing of what it does". Such a
// relic stays in the pool ("a card taken ahead for a weapon to come"): no hand changes, no ride's hash moves.
// This file is the rule that tells such a card; the line on the face is the screen's.
//
// Read-only, as the hand's other door (told.ts): no word on the card, no field of the state, no draw, no
// event, no hashed key. The binders read it as they read cardTold: "the screen works out no rule".
//
// The figures a pick moves are not listed here: they are the keys of build.derived that differ when the
// weapons' own derive() (src/sim/weapons/stats.ts) is asked on a copy with the pick placed by the cards' own
// `place` (hand.ts), so a change of a relic's row or of the stat order changes the answer with it.
//
// WHICH WEAPON READS WHICH FIGURE is the weapons' to say: `reads` on each weapon's definition (WeaponDef,
// src/sim/weapons/frame.ts; the row asked of the lead on Dec 6, 2026, on main since T53), held to a measure
// and to the weapons' text by tests/sim/weapons/reads.test.ts. `readsOf` asks it. The table this file kept by
// hand until then is gone, and tests/sim/cards/unread.test.ts holds that none comes back.
//
// WHICH FIGURES ARE THE WEAPONS' ALONE is no weapon's to say, for it is said of every rule at once: WEAPONS_OWN
// stays here, by hand, held by the same test to the rules' files as they stand. It is not the rows put
// together: a weapon may read a figure another rule reads too (the mount's speed, which the rider moves by),
// and a pick that moves such a figure is seen whatever is held.
import type { DataId, Derived, HandCard, State } from '../contract/index';
import { FRAME_READS } from '../weapons/frame';
import type { Figure } from '../weapons/frame';
import { WEAPONS } from '../weapons/registry';
import { derive } from '../weapons/stats';
import { place } from './hand';

/** A figure of build.derived by its key; a key of `more` by `more.<key>`: the weapons' own word for it. */
export type { Figure };

const AREA: Figure = 'areaMult';
const FLIGHT: Figure = 'flightSpeedMult';
const LASTS: Figure = 'durationMult';
const COUNT: Figure = 'extraCount';
const PIERCE: Figure = 'extraPierce';
const SHARE: Figure = 'more.quiverHitShare';

/**
 * The figures that are the weapons' own: no rule but a weapon's file (or a helper it calls) reads them, so a
 * pick that moves only these shows nothing while no held weapon reads one. Every other figure is the
 * rider's, the field's or the cards' (or, the chests' shift, read by them from the data itself), and a pick
 * that moves one is never said unread. The first three are what every weapon reads through the weapons'
 * frame (FRAME_READS, the weapons' own list: the hit and the attack's rate).
 */
export const WEAPONS_OWN: readonly Figure[] = [...FRAME_READS, AREA, FLIGHT, LASTS, COUNT, PIERCE, SHARE];

/**
 * The figures a held weapon reads: its definition's own row. A held thing the registry has no definition of
 * is taken to read every figure of WEAPONS_OWN: the card of a relic is never said unread on a guess.
 */
function readsOf(weapon: DataId): readonly Figure[] {
  return WEAPONS[weapon]?.reads ?? WEAPONS_OWN;
}

function flat(derived: Derived): Record<string, number> {
  const { more, ...own } = derived;
  return { ...own, ...Object.fromEntries(Object.entries(more).map(([key, value]) => [`more.${key}`, value])) };
}

/** The figures of build.derived the card's pick would move, by the stat order as it stands. Empty for a card of no item. */
export function figuresMoved(state: State, card: HandCard): Figure[] {
  if (card.item === null) return [];
  const after: State = { ...state, build: structuredClone(state.build) };
  place(after, card.item);
  const now = flat(derive(state));
  const then = flat(derive(after));
  return [...new Set([...Object.keys(now), ...Object.keys(then)])].filter((key) => now[key] !== then[key]) as Figure[];
}

/**
 * True when the card is a relic's whose pick moves figures of the weapons' alone and no weapon the player
 * holds reads one of them: the card that changes nothing he can see until such a weapon comes.
 *
 * PICK (the ruling names a relic \"whose every figure is read by no weapon the player holds\"; it does not name
 * a relic whose pick moves no figure, its figure standing at its cap): such a card is not said unread, for a
 * weapon to come would not read it either. Undone by dropping the test of the empty list.
 */
export function relicUnread(state: State, card: HandCard): boolean {
  if (card.kind !== 'relic') return false;
  const moved = figuresMoved(state, card);
  if (moved.length === 0 || moved.some((figure) => !WEAPONS_OWN.includes(figure))) return false;
  return !state.build.weapons.some((slot) => readsOf(slot.item).some((figure) => moved.includes(figure)));
}
