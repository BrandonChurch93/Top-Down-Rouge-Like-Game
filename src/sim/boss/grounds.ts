// A signature's neutral ground, written: the two hands by which a signature of the boss module says a
// ground among its fight's grounds and takes it out again (the contract's BossFight.grounds and
// FightGround of src/sim/contract/types.ts; kit/REQUESTS.md R26, the mapper's row O275).
//
// The contract's sentences they keep (types.ts, FightGround; grounds.ts, groundStrays): "the key absent where
// no ground is shown, never an empty list"; no two grounds of one list say the same id, and "a ground keeps
// its number while it stands, so that a picture follows it". When a ground is shown and when it goes is its
// signature's: "its owner takes it out in its own step of the tick `until`, ... and at once where the fight
// gives it up (a Rise again, the death, the fight's end)".
//
// No rule reads the key: a signature's own state stays in fight.own. No number of the game is typed here.
import type { BossFight, FightGround } from '../contract/index';

/** The ground of that id among the fight's grounds, to change its state by; undefined where none stands. */
export function groundAt(fight: BossFight, id: number): FightGround | undefined {
  return fight.grounds?.find((g) => g.id === id);
}

/** Shows a ground: it joins the list's end, or stands in the place of the one of its id. */
export function showGround(fight: BossFight, ground: FightGround): void {
  const list = fight.grounds ?? [];
  const at = list.findIndex((g) => g.id === ground.id);
  if (at < 0) list.push(ground);
  else list[at] = ground;
  fight.grounds = list;
}

/** Takes the ground of that id out; the key goes with the last ground. Nothing where none of that id stands. */
export function hideGround(fight: BossFight, id: number): void {
  const list = fight.grounds;
  if (list === undefined) return;
  const left = list.filter((g) => g.id !== id);
  if (left.length === 0) delete fight.grounds;
  else if (left.length !== list.length) fight.grounds = left;
}
