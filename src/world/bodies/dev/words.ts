// THE WORD OF THE BODY AN ITEM NAMES, for the dev page's notes of the tougher form (dev.ts, partsOf).
// The scene goes on drawing a body that died for the length of its death, and the state holds that body no more:
// its item names an id the state's list has not. Found Dec 11, 2026, 11:37 PM MT, MEASURED:
// `python3 assets-src/body-common/tougher-level-proof.py` stopped with "phoneUpright LA1.5:
// enemy_la1_brigand_crossbowman: 0 draw(s) whose picture is not the word's, 15 whose item names no body": a dying
// Crossbowman stood in the stills of one tick. Nothing of the game is read but the state's list; nothing is written.

/** What the page reads of a body of the state. */
export type Carrier = { id: number; body: string; tougher?: true };

/**
 * Whether the body the item `id` of the look `look` names carries the word: Enemy.tougher of the state's body with
 * that id; `kept`: the word each body carried on the last tick it lived, by its id. Undefined: the item names no body.
 */
export function wordOfItem(enemies: readonly Carrier[], look: string, id: number, kept: ReadonlyMap<number, boolean>): boolean | undefined {
  const body = enemies.find((e) => e.id === id && e.body === look);
  void kept;
  return body ? body.tougher === true : undefined;
}
