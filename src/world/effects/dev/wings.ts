// THE HOLY LINE'S WING, ONE OFFER OF A SHAPE FOR A SHEET: NOTHING OF IT IN THE GAME (the lead's ruling of Dec 6,
// 2026, 9:28 PM MT: "to me the ON picture reads as two pale leaves lying apart from the horse, one above and one
// below him, not as wings; say whether it reads as a wing rooted at the flank and, if not, lay ONE offer of a
// shape that does"). The game's painter (mutations.ts, wingsOf) is not touched; the dev page hands a twin's item
// to this one where a still's job asks for it (dev.ts, wingsAs).
//
// It reads the item the game's wings read (a box: x, y its middle, x2, y2 the middle of its far short side, size
// its half width; game-plan/BALANCE-build.md l.159: "Boxes start at the flank touch point and are perpendicular
// to facing") and the share of its shown life, handed in. A wing is a HALF WING SEEN FROM ABOVE: a leading edge
// that runs out from him along the box's front side (the side he faces), and pinions hung from it that trail
// to the rear, the inner ones short and swept far back, the outer ones long and nearly along the edge. Each
// pinion is the steel line's streak (the part fx-pulse, a bundle of strokes that comes to a point at one end) in
// the holy line's gold, its point on the leading edge and its broad end out. THE ROOT IS HIS OWN PLACE, not the
// flank touch point: the rules' flank point lies on his ground circle, below the hooves of his picture and
// under his bar, so a shape begun there lies apart from the horse; begun at his place the wing comes out from
// under the horse and the bar, which are painted over it. No pinion ends outside the box. It unfolds: on the
// tick it is laid the pinions lie short and close to the edge, by `openBy` of its life they are spread whole,
// and it goes out from `fadeFrom` to a low share on the box's last tick. Light before paint, as the game's.
// THE PASS of Dec 6, 2026, 10:52 PM MT (the lead: "the offer, the swept pinions, as the ground sweep, after one
// pass that gives the pinions unlike lengths and softens the hard streaks; it must last the box's whole life;
// it is a gesture of thrown light beside the mount and no claim that it is the wing"): see `long`, the soft
// words and `fadeTo`.
import type { WorldItem, WorldSink } from '../../../contracts/world';
import { flareLaid } from '../flare';
import { PULSE_PART, WINGS } from '../mutations';
import type { FrameBook, SettingsOf } from '../steel';

const DEG = Math.PI / 180;

// PICKS of the offer: a count, parts of a turn and shares. None is a number of the game.
export const WING_OFFER = {
  /** The leading edge lies this share of the box's half width to its front side. */
  edge: 0.8,
  /** Where each pinion hangs on the leading edge, as a share of the way from his place to the box's far end, the inner one first. */
  root: [0.14, 0.3, 0.46, 0.6, 0.72],
  /** How far each is swept to the rear, in degrees from the leading edge's way. */
  sweep: [66, 52, 38, 24, 10],
  /** Each pinion's length as a share of the longest the box lets it be at its angle: UNLIKE lengths (the lead's ruling of Dec 6, 2026, 10:52 PM MT: "one pass that gives the pinions unlike lengths and softens the hard streaks"). */
  long: [0.66, 0.9, 0.74, 1, 0.84],
  /** A pinion's height at its broad end, as a share of the piece's own height by its length. */
  thick: 1.25,
  /** On the tick it is laid: the sweeps and the lengths are these shares of the whole; whole by `openBy` of the life. */
  foldAngle: 0.35, foldLong: 0.5, openBy: 0.45,
  /**
   * From this share of the life it goes out, to `fadeTo` of the whole on the last tick the box is listed: it lasts
   * the box's whole life (the same ruling: "it must last the box's whole life (it ends a step early today)").
   */
  fadeFrom: 0.5, fadeTo: 0.22,
  /**
   * THE HARD STREAKS SOFTENED, with the one piece there is (no new take): under each pinion a broad faint one
   * (`softWide` of its height at `softShare` of its strength) and a twin to each side, turned `fanDeg` and a
   * little shorter (`fanLong`) at `fanShare`; the pinion itself at `coreShare`. The strokes of the bundle no
   * longer lie as bare lines on the floor: the twins lie in the gaps between them.
   */
  softWide: 1.8, softShare: 0.15, fanDeg: 4.5, fanLong: 0.88, fanShare: 0.22, coreShare: 0.5,
  /** Paint and added light under `flashing` on (the page's strengths are laid over these). */
  body: 0.5, glow: 0.6,
} as const;

function clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }

/** `facing`: the way he faces (1 right, -1 left). `t`: the share of the shown life, or under 0 where it is over. `paintAlone`: the paint's share where the added light is not laid. */
export function wingOffer(book: FrameBook, settings: SettingsOf, riderBodyL: number): (item: WorldItem, sink: WorldSink, facing: number, t: number, paintAlone: number) => void {
  return (item, sink, facing, t, paintAlone): void => {
    if (item.shape !== 'box' || t < 0) return;
    const f = book(`${PULSE_PART}/streak`);
    if (!f || !(f.wL > 0)) return;
    const hx = item.x2 - item.x, hy = item.y2 - item.y;
    const halfLong = Math.hypot(hx, hy);
    if (!(halfLong > 0) || !(item.size > 0)) return;
    const ux = hx / halfLong, uy = hy / halfLong;
    const W = WING_OFFER;
    const open = clamp01(t / W.openBy);
    const ease = 1 - (1 - open) * (1 - open) * (1 - open);
    const alpha = (1 - (1 - W.fadeTo) * clamp01((t - W.fadeFrom) / (1 - W.fadeFrom))) * Math.min(1, settings(sink).brightness);
    if (alpha <= 0) return;
    // his place: the box's near end less the flank; the box's far end; the whole way between
    const far = 2 * halfLong + Math.min(Math.max(riderBodyL, 0), 2 * halfLong);
    const px = item.x + hx - ux * far, py = item.y + hy - uy * far;
    // the front: the way he faces (the picture's x), across the box
    const fx = facing >= 0 ? 1 : -1;
    const side = (-uy) * fx >= 0 ? 1 : -1;
    const nx = -uy * side, ny = ux * side;
    const edge = item.size * W.edge;
    const light = flareLaid(sink);
    const lay = (x: number, y: number, len: number, high: number, rot: number, share: number): void => {
      // the piece comes to its point at its left end: that end on the leading edge
      sink.picture(`${PULSE_PART}/streak`, x, y, len, high, rot, WINGS.tint, alpha * share * (light ? W.body : paintAlone), 0, f.ay, false);
      if (light) sink.picture(`${PULSE_PART}/streak`, x, y, len, high, rot, WINGS.tint, alpha * share * W.glow, 0, f.ay, true);
    };
    const fan = W.fanDeg * DEG;
    for (let i = 0; i < W.root.length; i++) {
      const along = far * (W.root[i] ?? 0);
      const whole = (W.sweep[i] ?? 0) * DEG;
      const a = whole * (W.foldAngle + (1 - W.foldAngle) * ease);
      // the longest the box lets it be at an angle: to the far end along, to the rear side across
      const most = (at: number): number => Math.min(Math.cos(at) > 0 ? (far - along) / Math.cos(at) : far, Math.sin(at) > 0 ? (edge + item.size) / Math.sin(at) : far);
      const unfold = W.foldLong + (1 - W.foldLong) * ease;
      const len = most(whole) * (W.long[i] ?? 1) * unfold;
      const high = f.hL * (len / f.wL) * W.thick;
      // swept to the rear: turned from the edge's way against the front side
      const way = (at: number): number => Math.atan2(uy * Math.cos(at) - ny * Math.sin(at), ux * Math.cos(at) - nx * Math.sin(at));
      const rx = px + ux * along + nx * edge, ry = py + uy * along + ny * edge;
      lay(rx, ry, len, high * W.softWide, way(a), W.softShare);
      for (const turn of [-fan, fan]) {
        // a twin ends inside the box at its own angle too
        const at = Math.max(0, a + turn);
        const twin = Math.min(len * W.fanLong, most(Math.max(0, whole + turn)) * unfold);
        lay(rx, ry, twin, f.hL * (twin / f.wL) * W.thick, way(at), W.fanShare);
      }
      lay(rx, ry, len, high, way(a), W.coreShare);
    }
  };
}
