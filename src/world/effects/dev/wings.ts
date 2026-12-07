// THE HOLY LINE'S WING, ONE OFFER OF A SHAPE FOR A SHEET: NOTHING OF IT IN THE GAME (the lead's ruling of Dec 6,
// 2026, 9:28 PM MT: "to me the ON picture reads as two pale leaves lying apart from the horse, one above and one
// below him, not as wings; say whether it reads as a wing rooted at the flank and, if not, lay ONE offer of a
// shape that does"). The game's painter (mutations.ts, wingsOf) is not touched; the dev page hands a twin's item
// to this one where a still's job asks for it (dev.ts, wingsAs).
//
// It reads the item the game's wings read (a box: x, y its middle, x2, y2 the middle of its far short side, size
// its half width; game-plan/BALANCE-build.md l.159: "Boxes start at the flank touch point and are perpendicular
// to facing") and the share of its shown life, handed in. A wing is a fan of pinions gathered on the flank touch
// point (`riderBodyL` out from his place along the box), each the steel line's streak (the part fx-pulse, a
// bundle of strokes that comes to a point at one end) in the holy line's gold, its point on the flank and its
// broad end out; no pinion ends outside the box. It unfolds: on the tick it is laid the fan is narrow and short,
// by `openBy` of its life it is spread whole, and it goes out from `fadeFrom`. Light before paint, as the game's.
import type { WorldItem, WorldSink } from '../../../contracts/world';
import { flareLaid } from '../flare';
import { PULSE_PART, WINGS } from '../mutations';
import type { FrameBook, SettingsOf } from '../steel';

const DEG = Math.PI / 180;

// PICKS of the offer: a count, parts of a turn and shares. None is a number of the game.
export const WING_OFFER = {
  /** Where the pinions point, in degrees from the box's long way (out from the flank), the rear one first; turned to the way he faces. */
  fan: [-52, -27, -4, 20, 44],
  /** Each pinion's length as a share of the longest the box lets it be at its angle. */
  long: [0.7, 0.86, 1, 0.96, 0.82],
  /** A pinion is this share of its length high at its broad end, as a share of the piece's own height by its length. */
  thick: 1.15,
  /** On the tick it is laid: the fan's angles and the pinions' lengths are these shares of the whole; whole by `openBy` of the life. */
  foldAngle: 0.3, foldLong: 0.45, openBy: 0.45,
  /** From this share of the life it goes out, to nothing at its end. */
  fadeFrom: 0.5,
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
    const flank = Math.min(Math.max(riderBodyL, 0), halfLong);
    // the flank touch point: the box's near end (his place) and `flank` out along it
    const rx = item.x - hx + ux * flank, ry = item.y - hy + uy * flank;
    const reach = 2 * halfLong - flank;
    const W = WING_OFFER;
    const open = clamp01(t / W.openBy);
    const ease = 1 - (1 - open) * (1 - open) * (1 - open);
    const alpha = (1 - clamp01((t - W.fadeFrom) / (1 - W.fadeFrom))) * Math.min(1, settings(sink).brightness);
    if (alpha <= 0) return;
    const out = Math.atan2(uy, ux);
    // the front of the box: the way he faces, as a turn from the box's long way (a quarter one way or the other)
    const front = -uy * facing > 0 ? 1 : -1;
    const light = flareLaid(sink);
    for (let i = 0; i < W.fan.length; i++) {
      const whole = (W.fan[i] ?? 0) * DEG;
      const a = whole * (W.foldAngle + (1 - W.foldAngle) * ease);
      // the longest the box lets a pinion be at its WHOLE angle (so a folded one is never longer than the spread one)
      const most = Math.min(reach / Math.cos(whole), Math.abs(Math.sin(whole)) > 0 ? item.size / Math.abs(Math.sin(whole)) : reach);
      const len = most * (W.long[i] ?? 1) * (W.foldLong + (1 - W.foldLong) * ease);
      const high = f.hL * (len / f.wL) * W.thick;
      const rot = out + a * front;
      // the piece comes to its point at its left end: that end on the flank
      sink.picture(`${PULSE_PART}/streak`, rx, ry, len, high, rot, WINGS.tint, alpha * (light ? W.body : paintAlone), 0, f.ay, false);
      if (light) sink.picture(`${PULSE_PART}/streak`, rx, ry, len, high, rot, WINGS.tint, alpha * W.glow, 0, f.ay, true);
    }
  };
}
