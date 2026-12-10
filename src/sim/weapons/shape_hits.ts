// THE READER OF A WEAPON'S SHAPE, the weapons' side (the mapper's row O580; the lead's ruling of Dec 5, 2026,
// 4:39 AM MT; src/sim/contract/modules.ts, WeaponsModule.shapeHits; asked through `shapeHits` of
// src/sim/contract/shapes.ts): is this shape of state.shapes a box of a rider's weapon that hits, as it
// stands in the list? "True for a box that hits; a field that stands between its beats stays true. False for
// a picture that hits nothing, whatever its `phase` says (a mutation line's pushed path, flash and searched
// circle; a thread of no width; a flight that hits nothing), and for a shape in its tell or armed."
// Only the weapons know which of their shapes is a picture, and they know it by the NAME they say it under
// (frame.ts, `show`): the frame keeps each standing shape's name beside its id in build.own.shapeIds, so the
// answer is read from the state alone, the same in every replay and after a state is loaded. It writes
// nothing, sends no event and draws from no stream.
import type { State, WeaponShape } from '../contract/index';
import { mutationId } from './frame';

// The first word of each picture's name. The file that says the shape builds its name from the word here,
// so the say and the list below are one word (mutation.ts, blight_curse.ts).
/** The Steel line: the path a pushed body takes (mutation.ts, `pulsedName`). */
export const PUSHED = 'pushed';
/** The Storm line: a leap of the arc, and a jump of it (mutation.ts, `bolt`). */
export const ARC = 'arc';
export const JUMP = 'jump';
/** The Holy line: the flash on a chosen body. */
export const GLORY = 'glory';
/** The Blight line: the circle the puff searches, and the circle the spread searches round a corpse. */
export const PUFF = 'puff';
export const SPREAD = 'spread';
/** The Blight Curse: a strike of a curse as a thread (blight_curse.ts, `thread`). */
export const THREAD = 'thread';
/**
 * The falcons' dive (storm_falcons.ts, `flock`, the helper's file, which says it `dive<falcon>@<born>`: the
 * word is typed here and held by a test on a real dive, tests/sim/weapons/shape_hits.test.ts).
 */
const DIVE = 'dive';
/** The Wild Hunt: the circle of a mark on a marked body (the_wild_hunt.ts, `tick`, which says it `mark<body>`). */
export const MARK = 'mark';

/** ALWAYS: a picture on every tick it stands. IN_FLIGHT: a picture only while it is a shot in flight (WeaponShape.flight). */
type Picture = 'always' | 'inFlight';

/**
 * THE PICTURES, by the id a shape is said under and the first word of its name. Every other shape of the
 * weapons is a box that hits while its phase is 'live'.
 * - The pushed path shows where the pulse sent a body; the pulse's own circle is the box.
 * - An arc, a jump and a thread are two ends with no width (the PICKs at mutation.ts `bolt` and
 *   blight_curse.ts `thread`): no body can stand in one.
 * - The flash falls on chosen bodies, a direct hit with no place on the ground.
 * - The puff and the spread mark the nearest few bodies in a circle they SEARCH, not every body in it.
 * - A falcon in flight hits nothing until it lands (storm_falcons.ts, `advance`: the flight returns before
 *   any hit); landed, the same shape is the strike's own area. The Wild Hunt's falcons are the same flock.
 * - The circle of a mark shows which body the Hunt's arrows home on (BALANCE-weapons.md l.1122): the dive that
 *   laid the mark has hit already, and no body is hit by the circle.
 * PICK (the contract's sentence names the kinds; no line of the plan lists the shapes): a line's AREA that
 * acts on every body in it is a box that hits, though it deals no damage of its own: the Steel line's pulse
 * (it pushes), the Storm line's sparks (they Shock), the Holy line's wings (they sweep), beside the Frost
 * line's breath and the Fire line's trail. A rule that reads a rider's WEAPON alone still has the shape's
 * slot (LINE_SLOT is no weapon's). To undo: a row here for the word.
 */
const PICTURES: Readonly<Record<string, Readonly<Record<string, Picture>>>> = {
  [mutationId('steel')]: { [PUSHED]: 'always' },
  [mutationId('storm')]: { [ARC]: 'always', [JUMP]: 'always' },
  [mutationId('holy')]: { [GLORY]: 'always' },
  [mutationId('blight')]: { [PUFF]: 'always', [SPREAD]: 'always' },
  blight_curse: { [THREAD]: 'always' },
  storm_falcons: { [DIVE]: 'inFlight' },
  the_wild_hunt: { [DIVE]: 'inFlight', [MARK]: 'always' },
};

/** The name the weapon said this shape under, read from the names the frame keeps beside the ids (frame.ts, writeShapes). */
function nameOf(state: State, shape: WeaponShape): string | undefined {
  const ids = state.build.own['shapeIds'];
  if (ids === null || typeof ids !== 'object' || Array.isArray(ids)) return undefined;
  const lead = `${shape.weapon}|`;
  for (const key of Object.keys(ids)) if (ids[key] === shape.id && key.startsWith(lead)) return key.slice(lead.length);
  return undefined;
}

/** The first word of a name: its letters before the first sign or figure. */
const wordOf = (name: string): string => /^[A-Za-z]*/.exec(name)![0];

/**
 * WeaponsModule.shapeHits. A shape in its tell or armed hits nothing. A live shape hits unless it is a
 * picture of the list above.
 * PICK (the contract's sentence speaks of a shape "as it stands in the list" and says nothing of one that
 * does not): a shape no name is kept for (a test's own, a shape of a list long written over) is answered by
 * the word of its phase, as the contract reads an absent door (shapes.ts). To undo: the two `return true`s
 * of the names.
 */
export function shapeHits(state: State, shape: WeaponShape): boolean {
  if (shape.phase !== 'live') return false;
  const words = PICTURES[shape.weapon];
  // A weapon of no picture: no name is looked for.
  if (words === undefined) return true;
  const name = nameOf(state, shape);
  if (name === undefined) return true;
  const picture = words[wordOf(name)];
  if (picture === undefined) return true;
  return picture === 'inFlight' && shape.flight !== true;
}
