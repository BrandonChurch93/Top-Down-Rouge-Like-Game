// THE ROWS OF THE PAGE'S LIST OF STAND-INS THAT ARE READ OFF THE SCREEN AS IT IS COMPOSED (the lead's order of
// Dec 5, 2026, 8:19 AM MT: "the general row's words made true of the page as it is; ONE ROW A PLACE for every
// picture that is owed and drawn as a plain plate, made from what compose lays (not typed by hand), so that a
// place that gets its picture leaves the list by itself").
//
// Nothing here knows a screen, a place or a part by name: the pictures owed are the ones src/ui/compose.ts tells
// (`Composed.owed`: an element in sight that names a picture, no part of the kit and no item's own file) and the
// parts are the ones its items bear. A place given a part of the kit (src/ui/title-art.ts) or an item's file
// (src/ui/item-art.ts) is not told by compose, so its row is gone with no edit here.
import type { SceneStandIn } from '../contracts/level-scene';
import type { Composed } from '../ui/compose';
import type { Piece } from '../ui/kit-register';

/** The id of the general row of the kit. */
export const KIT_ROW = 'ui.kit';
/** The head of the id of a row of an owed picture: `ui.picture/<screen>/<place>`. */
export const PICTURE_ROW = 'ui.picture';

/** A part as the list names it: its name, and its state where it is asked in one. */
export const nameOfPiece = (piece: Piece): string => (piece.state !== undefined ? `${piece.part} [${piece.state}]` : piece.part);

/** The parts the composed screen bears, each once by its name and state, in the order they are laid: a part's own item, an icon beside a word. */
export function partsOf(composed: Composed): Piece[] {
  const seen = new Map<string, Piece>();
  const take = (piece: Piece): void => { if (!seen.has(nameOfPiece(piece))) seen.set(nameOfPiece(piece), piece); };
  for (const item of composed.items) {
    if (item.kind === 'text') { if (item.icon !== undefined) take(item.icon.piece); } else if (item.piece !== undefined) take(item.piece);
  }
  return [...seen.values()];
}

/**
 * The general row of the kit: the parts of the screen that the kit has no picture for, by name and state
 * (`held`: src/ui/kit-register.ts `rowOf`, the rule the painter draws by: no row for the part, or none for the
 * state it is asked in). Each is drawn by code (src/ui/compose.ts): a part as a face in a colour of the data; an
 * icon by the record's own strokes where it has them (src/ui/icon-strokes.ts), Pause as two bars, any other
 * icon as a ring. No such part on the screen: no row.
 */
export function kitRow(composed: Composed | null, held: (piece: Piece) => boolean): SceneStandIn | null {
  if (composed === null) return null;
  const uncut = partsOf(composed).filter((piece) => !held(piece)).map(nameOfPiece);
  if (uncut.length === 0) return null;
  return {
    id: KIT_ROW,
    what: `Parts of this screen that the kit has no picture for, each drawn by code (a part as a face in a colour of the data; an icon by the record's strokes where it has them, Pause as two bars, any other icon as a ring): ${uncut.join(', ')}.`,
    endsWhen: 'The kit\'s register holds the part in the state asked.',
  };
}

/**
 * One row a place for every picture the screen owes. The id is the screen, then the place's name in its file; a
 * name that stands more than once on the screen (the rows of a list) is numbered from its second place on.
 */
export function pictureRows(at: { id: string; moment: string | null }, composed: Composed | null): SceneStandIn[] {
  if (composed === null) return [];
  const times = new Map<string, number>();
  return (composed.owed ?? []).map((place) => {
    const n = (times.get(place.name) ?? 0) + 1;
    times.set(place.name, n);
    return {
      id: `${PICTURE_ROW}/${at.id}/${place.name}${n > 1 ? ` #${n}` : ''}`,
      what: `${place.plate ? 'A plain plate stands where a picture is owed' : 'Nothing is drawn where a picture is owed (it stands at the top of its file, in no panel)'}: "${place.name}" of ${at.id}${at.moment !== null ? ` (${at.moment})` : ''}, the file's picture ${place.picture}.`,
      endsWhen: 'The place is given a part of the kit or an item\'s own file, and compose lays that.',
    };
  });
}
