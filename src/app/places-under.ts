// THE LISTS' PLACES UNDER A PROMPT (the keeper's row O3038 of work/OWED.md, marked for the first ten minutes: on
// the phone held on its side the Loadout's list stood at its top again after the Buy prompt's CANCEL, and the
// tile that opened the prompt lay under the foot of its list's window and took no press).
// Pure: no page, no painter, nothing of the browser is read here, so that a test under Node holds the rule
// (tests/app/buy-cancel-keeps-list-place.test.ts); the page asks it where another screen moment comes
// (src/app/game.ts, `refresh`). A file of its own by the app builder's word of Dec 12, 2026, 9:15 AM MT.

/** The places of the lists of a screen moment a prompt stands over, kept while the prompt stands (`placesAs`). */
export interface PlacesUnder { readonly of: string; readonly at: Readonly<Record<string, number>> }

/**
 * THE LISTS' PLACES AS ANOTHER SCREEN MOMENT COMES.
 * game-plan/GAME-PLAN-settings.md l.316: "Closing a modal restores focus to the exact button or grid tile that
 * opened it"; game-plan/SCREENS-menus.md l.587, of Buy: "Back or Cancel returns to that exact opener";
 * game-plan/rulings/LR511.md l.173, (ad): "the list takes the shortest move from where it stood ... to a place
 * at which (1) the row in hand is whole in view".
 * A list begins at its top on every screen moment, as before (`fresh`: the places the page keeps by a file's
 * own word, a map's), but for one way: a prompt that stands over the screen it was opened from is a screen of
 * its own, so the places of the moment it was opened over are kept (`under`) while it stands, and that moment,
 * standing again, has its lists where they stood. Another moment than that one begins at its top and nothing is
 * kept for it. `stands`, `stood`: the moment that comes and the one before it, as the page names them (`screen
 * id/moment`); `at`: the places as they stood; `prompt`: true for the id of a screen that is such a prompt.
 * PICK (game-plan/GAME-PLAN-settings.md l.316 names six modals, "Buy confirm, Refund confirm, Leave confirm,
 * Import preview, Delete save confirm, Banish confirm"; the row is the Buy prompt's): the page gives `prompt`
 * the Buy prompt alone (src/ui/binders/buy_confirm.ts, `screens`); the other five stand as they stood. To
 * undo: `prompt` never true. A further prompt: its screens named beside the Buy prompt's where the page asks.
 */
export function placesAs(
  stands: string,
  stood: string,
  at: Readonly<Record<string, number>>,
  fresh: Readonly<Record<string, number>>,
  under: PlacesUnder | null,
  prompt: (screen: string) => boolean,
): { at: Record<string, number>; under: PlacesUnder | null } {
  const screenOf = (named: string): string => named.slice(0, named.indexOf('/'));
  // The moment the prompt was opened over stands again: its lists where they stood.
  if (under !== null && under.of === stands) return { at: { ...under.at }, under: null };
  // A prompt comes, or its next moment: what stands under it is kept until it closes.
  if (prompt(screenOf(stands))) return { at: { ...fresh }, under: prompt(screenOf(stood)) ? under : { of: stood, at: { ...at } } };
  // Phone detail replaces both the grid and the land strip. Focus returns to
  // the tile, so it cannot also bring the still-selected filter back into view.
  if (screenOf(stands) === 'codex_bestiary' && screenOf(stood) === 'codex_bestiary' && at['land chips'] !== undefined) {
    return { at: { 'land chips': at['land chips'], ...fresh }, under: null };
  }
  return { at: { ...fresh }, under: null };
}

/**
 * WHAT A PRESS KEEPS (the keeper's row O3186 of work/OWED.md: on a computer and an iPad the Bestiary's grid,
 * scrolled far down, jumped under the pointer as a tile was pressed and its page opened beside the grid; the
 * finder names the Store, the Upgrades, the Stable, the Armoury and the Outfitter with it).
 * game-plan/rulings/LR511.md l.173, (ad): "Where a moment opens on a chosen or focused row ... the list takes
 * the shortest move from where it stood ... to a place at which (1) the row in hand is whole in view". So the
 * list the pressed control stood in begins the moment its press makes WHERE IT STOOD, not at its top, and the
 * page's asking after a press (src/app/inputs/lists.ts, `pressedAt`) then takes the shortest move from there:
 * none where the control stands whole. Every other list of that moment begins at its top, as before.
 * `pressed`: the control as it was composed before the press (undefined: none, or one the screen did not hold);
 * `at`: the places as they stood then. Given: the places of the list, or the two lists of a window that moves
 * both ways, that control stood in; a list never moved has none. The page gives them to `placesAs` among the
 * places a moment begins with (`fresh`), for a moment of the SAME screen alone.
 * PICK (the plan's words are of the row in hand; a list of the same name that no longer holds the control is
 * not spoken of): the place is kept by the list's name. To undo: the page gives `placesAs` no place of a press.
 */
export function pressedPlaces(
  pressed: { readonly list?: string; readonly across?: { readonly list: string } } | undefined,
  at: Readonly<Record<string, number>>,
): Record<string, number> {
  const kept: Record<string, number> = {};
  for (const list of [pressed?.list, pressed?.across?.list]) {
    const stood = list === undefined ? undefined : at[list];
    if (list !== undefined && stood !== undefined) kept[list] = stood;
  }
  return kept;
}
