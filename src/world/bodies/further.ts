// THE FURTHER PICTURES OF A PAINTED REGULAR (the mapper's row O1438; the lead's order of Dec 5, 2026, 4:39 AM MT:
// "all ten tougher forms are drawn as the plain form ... a fault a player meets from level 6 of land 1"). The scene
// says which picture of a body's Bestiary entry an item shows (src/contracts/world.ts, WorldItem.picture); a regular
// of a level of the tougher tier is handed its further one (src/scenes/level/model.ts, pictureOf). A further picture
// is a part of its own with the first's keys, canvas, anchor and size (the lead's ruling of Dec 5, 2026, 4:20 AM MT:
// "the same keys and the same size"), so it is the same body from another part, laid by the regular's own painter.
// It reads the item and the book and changes nothing; it keeps no memory.
import type { WorldPainter } from '../../contracts/world';
import { frameOf, poseAt } from './clip';
import type { FrameBook, RegularBody } from './regular';
import { regularPainter } from './regular';

/**
 * The first picture of a body's entry, and the first of its further ones: the contract's own count, not a number of
 * the game (src/contracts/world.ts, WorldItem.picture: "1 is the base picture, 2 the first of the further pictures
 * as that column lists them, and so on"; an item without one shows the first).
 */
export const FIRST_PICTURE = 1;
export const FURTHER_FROM = FIRST_PICTURE + 1;

/**
 * The painter of a body with further pictures: `further` in the order of the entry's column (`null`: a picture this
 * line has no part for). An item of a further picture is laid from that picture's part; an item without a picture, of
 * the first, of a picture the line holds no part for, or of a part the book holds no frame of (a level whose sheets
 * did not load it), is laid from the first (the contract: "A painter that has no further picture of a body draws its
 * first"). Whether the book holds a part is asked of one frame of it, the key the body stands in at its first tick:
 * a part's frames come with its group, whole (pipeline/art/PACK.md, The groups; STATED, read there).
 */
export function furtherPainter(first: RegularBody, further: readonly (RegularBody | null)[], frames: FrameBook): WorldPainter {
  const base = regularPainter(first, frames);
  const more = further.map((body) => (body === null ? null : { paint: regularPainter(body, frames), held: `${body.part}/${frameOf(poseAt(body.clips, { id: 0 }, 0))}` }));
  return (item, sink): void => {
    const of = item.picture === undefined ? undefined : more[item.picture - FURTHER_FROM];
    if (of && frames(of.held) !== null) of.paint(item, sink);
    else base(item, sink);
  };
}
