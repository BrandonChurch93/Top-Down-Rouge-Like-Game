// THE BOLT'S TRACK (game-plan/GAME-PLAN-settings.md l.150 to l.159, "The Bolt's track"; the picture Brandon
// chose, "the warning line of a shot": "It shows the whole path at once. The bright part runs out from the
// shooter; when it reaches the far end, the shot flies. Chosen: the bright part has a thin dark edge";
// numbers.ts, TRACK, PICK 67). ONE CHILD THAT CAN BE LEFT OUT: paint.ts asks it of a Bolt line's tell that
// is asked to wear it (TRACK: by name, or by the lever), and where it says no (or where it is taken out)
// the line wears way B's band as before.
//
// THE PLAN: l.154 "Inside the Bolt's band the card's narrow beam is painted as the shot's track, in the
// palette's `Bright interior motion` colour. The whole track is shown from the first frame of the tell: the
// stretch not yet lit is drawn faint, and the track is lit at full strength from the shooter to the
// travelling tip ... The lit stretch is the Bolt's only front: nothing else moves in the band. The track's
// two ends are round, a half circle of the track's width, and the surround follows round them." l.155 "The
// faint stretch. It has no dark edge." l.156 "The lit stretch. It carries a dark surround in the palette's
// `Dark outer rim` colour, on both sides and round the tip, `bolt_lit_surround_L` wide ... laid over the
// faint stretch and under the lit one ... the moving preview and the game draw the true width." l.157 "A
// track that ends at a wall has no surround round the tip the wall cuts off ...: a crop edge is not a new
// border": what the walls cut of a mark they cut of this (paint.ts, hazard: every part goes through the
// cut), and nothing is laid anew along the cut.
//
// THE TRACK is the card itself, not grown: the capsule the shot's disk sweeps. Three layers and nothing
// else: the faint track whole, laid once on every place (shapes.ts, fill); the surround, the lit stretch
// grown by the surround's width; the lit stretch, the capsule from the shooter's end to the tell's share of
// the track's length. At the tell's first frame no part is lit. The line's wash and its two edges are the
// line's own and are not laid here. It reads no clock: the tip stands at the tell's share alone. It never
// throws.
import { fill, type Card, type Lay } from './shapes';

/**
 * A Bolt line's track at the share `p` of its tell (0 to 1), laid through three layers: `faint`, the bright
 * colour at the land's strength; `dark`, the dark rim's colour at full strength; `lit`, the bright colour
 * at full strength. `surround`: how far the dark lies beside the lit stretch, in L. False where the card
 * can hold no track (no breadth, or a place that is no number): nothing is laid then.
 */
export function laneTrack(card: Extract<Card, { kind: 'lane' }>, p: number, faint: Lay, dark: Lay, lit: Lay, surround: number): boolean {
  const { x, y, x2, y2, r } = card;
  if (!(r > 0) || !Number.isFinite(r) || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(x2) || !Number.isFinite(y2)) return false;
  const track = { kind: 'lane', x, y, x2, y2, r } as const;
  fill(faint, track, 0);
  const share = p > 0 ? (p < 1 ? p : 1) : 0;
  if (!(share > 0)) return true;
  const stretch = { kind: 'lane', x, y, x2: x + (x2 - x) * share, y2: y + (y2 - y) * share, r } as const;
  if (surround > 0 && Number.isFinite(surround)) fill(dark, stretch, surround);
  fill(lit, stretch, 0);
  return true;
}
