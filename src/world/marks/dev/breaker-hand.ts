// TWO CHEVRONS AT THE FRONT OF WAY B'S BAND, BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay
// `lane`, the lane `breaker`): the sheet of the Siege-Breaker Ogre's charge lane (the lead's row of Dec 5,
// 2026, 8:05 PM MT: "The plan (game-plan/ENEMIES-bosses.md l.260) asks the lighter fill sweeping from his feet
// to the far end in 1.1 s WITH two chevrons running along it; today it is way Bs band alone ... Show the band
// as built beside the band with two chevrons at its front ... In T50 the Breakers lane stays way B and
// carries no word; I rule by eye after your sheet"; his ruling of 3:56 AM MT, point 3: "a dev lay that hands
// the word by hand").
//
// NOTHING IS WIRED: the game's painter lays the lane as it does today (way B's band: the wash, the lighter
// fill to its head, the head's pale line in its surround, the two edges), and this page's painter, standing
// on the line of every mark (dev/own-mark.ts), then lays the painter's own unasked child (chevrons.ts,
// bandChevrons) over it: the two filled chevrons behind the head's line. They lie inside the two edge
// lines, so that nothing of them lies on an edge though they are laid after the edges; they are not cut by
// a wall, a hole or a body as the game's lane is (no such thing stands in this lay). The head is reckoned
// here as the game's painter reckons it (paint.ts, paintDanger and laneFront: from the painted back end to
// the painted far end, the paint ending under the middle of the pale edge); the sheet reads from the drawn
// picture that the chevrons stand at the band's head. A throw never stops the picture.
// No file of the game reads this one. It types no number of the game.
import type { WorldPainter } from '../../../contracts/world';
import { bandChevrons } from '../chevrons';
import { CHEVRON, paintNumbers } from '../numbers';
import { cardOf, widths } from '../paint';
import { laneFrame, type Lay } from '../shapes';
import { overOwnMark } from './own-mark';

let on = false;
let built: WorldPainter | null = null;
let laid = 0;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  built(it, sink);
  if (!on || it.form !== 'tell' || it.line || !it.look.startsWith('capsule')) return;
  try {
    const card = cardOf(it);
    if (card.kind !== 'lane') return;
    const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
    const w = widths(n, sink.pointL, true, sink.pixelL);
    const p = it.t > 0 ? (it.t < 1 ? it.t : 1) : 0;
    const under = n.outsetL - w.dark - w.pale / 2;
    const { len, reach } = laneFrame(card);
    const out = reach + under;
    const head = -out + p * (len + out * 2);
    const layer = (colour: number, alpha: number): Lay => (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1);
    laid += bandChevrons(card, head, layer(n.edge, 1), layer(n.palette.bright, 1), n.outsetL, w, layer(n.palette.bright, CHEVRON.fillOf));
  } catch (e) {
    console.warn(`The band's chevrons by hand were not laid: ${e instanceof Error ? e.message : String(e)}`);
  }
};

/**
 * From now on lay the two chevrons at the front of the band of every lane in its tell (false: the game as
 * built). To be called once the door was, and after the page's other views of a mark: the last put stands.
 */
export function bandOver(yes: boolean): void {
  on = yes;
  if (!yes) return;
  const own = overOwnMark(over);
  if (own !== null) built = own;
}

/** How many chevrons the page laid at a band's front since it began. */
export const bandLaid = (): number => laid;
