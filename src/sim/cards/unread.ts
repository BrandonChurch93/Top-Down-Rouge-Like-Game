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
// STAND-IN, until the weapons say it themselves (asked of the lead, Dec 6, 2026): WHICH WEAPON READS WHICH
// FIGURE is written nowhere but in the weapons' code, and a rule cannot read a file. WEAPONS_OWN and
// WEAPON_READS say it here, by hand, and tests/sim/cards/unread.test.ts holds every row to the weapons' files
// as they stand (a figure named in a weapon's own file, reached by a helper it calls, or read by a weapon
// whose file it imports from): a weapon's file that comes to read a figure, or stops, turns that test red
// with the row to change. When a weapon's
// definition (WeaponDef, src/sim/weapons/frame.ts) says what it reads, the two tables go and `readsOf` asks it.
import type { DataId, Derived, HandCard, State } from '../contract/index';
import { derive } from '../weapons/stats';
import { place } from './hand';

/** A figure of build.derived by its key; a key of `more` by `more.<key>`. */
export type Figure = Exclude<keyof Derived, 'more'> | `more.${string}`;

const DAMAGE: Figure = 'damageMult';
const RATE: Figure = 'attackRateMult';
const CRIT: Figure = 'critChancePct';
const AREA: Figure = 'areaMult';
const FLIGHT: Figure = 'flightSpeedMult';
const LASTS: Figure = 'durationMult';
const COUNT: Figure = 'extraCount';
const PIERCE: Figure = 'extraPierce';
const SHARE: Figure = 'more.quiverHitShare';

/** What every weapon reads, through the weapons' frame (src/sim/weapons/frame.ts: the hit and the attack's rate). */
const FRAME: readonly Figure[] = [DAMAGE, RATE, CRIT];

/**
 * The figures that are the weapons' own: no rule but a weapon's file (or a helper it calls) reads them, so a
 * pick that moves only these shows nothing while no held weapon reads one. Every other figure is the
 * rider's, the field's or the cards' (or, the chests' shift, read by them from the data itself), and a pick
 * that moves one is never said unread.
 */
export const WEAPONS_OWN: readonly Figure[] = [...FRAME, AREA, FLIGHT, LASTS, COUNT, PIERCE, SHARE];

/**
 * Each weapon of the registry (a slot's item: a base weapon, evolved or not, or a fusion) and the figures of
 * WEAPONS_OWN its file reads. One line a weapon, in the registry's order.
 */
export const WEAPON_READS: Readonly<Record<DataId, readonly Figure[]>> = {
  greatsword: [...FRAME, AREA],
  knight_lance: [...FRAME, AREA],
  spiked_flail: [...FRAME, AREA],
  longbow: [...FRAME, AREA, FLIGHT, COUNT, PIERCE, SHARE],
  fireball: [...FRAME, AREA, FLIGHT, COUNT, SHARE],
  frost_horn: [...FRAME, AREA],
  iron_bulwark: [...FRAME, AREA],
  thunder_bell: [...FRAME, AREA, COUNT, SHARE],
  censer: [...FRAME, AREA],
  blight_curse: [...FRAME],
  cinder_hatchets: [...FRAME, AREA, FLIGHT, COUNT, PIERCE, SHARE],
  iron_snares: [...FRAME, AREA, LASTS],
  plague_mire: [...FRAME, AREA, LASTS],
  pyre_nova: [...FRAME, AREA],
  saints_ray: [...FRAME, AREA],
  rime_glaive: [...FRAME, AREA, FLIGHT, COUNT, SHARE],
  rune_stones: [...FRAME, AREA, FLIGHT, LASTS, COUNT, PIERCE, SHARE],
  storm_falcons: [...FRAME, AREA, COUNT, SHARE],
  unbroken_charge: [...FRAME, AREA],
  comet_flail: [...FRAME, AREA, FLIGHT, COUNT, SHARE],
  cathedral_of_dawn: [...FRAME, AREA],
  frostfire_maelstrom: [...FRAME, AREA],
  the_wild_hunt: [...FRAME, AREA, FLIGHT, COUNT, PIERCE, SHARE],
  stormward_snares: [...FRAME, AREA, LASTS],
};

/**
 * The figures of WEAPONS_OWN a held weapon reads. A weapon with no row is taken to read them all: the card
 * of a relic is never said unread on a guess (the test holds that every weapon of the registry has its row).
 */
function readsOf(weapon: DataId): readonly Figure[] {
  return WEAPON_READS[weapon] ?? WEAPONS_OWN;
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
