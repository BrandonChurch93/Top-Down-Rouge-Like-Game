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

// THE LIGHT BEGUN AT THE WING AND THINNING OUTWARD, ONE OFFER FOR A SHEET: NOTHING OF IT IN THE GAME (the lead's
// rulings of Dec 7, 2026, 5:29 AM MT, (b): "ONE sheet first of the light begun at the wing and thinning outward,
// by paint alone, at the gallop and standing, both ways, palest and darkest floor, computer and upright phone at
// true size; nothing built before I have looked", and 9:17 AM MT: "the ONE offer no longer than the horse goes
// into the sheet ruled 5:29 AM (b), marked as your pick ... say in the sheet ... whether the light should wait
// for the wing or the wing should open sooner; the hit itself stays on the sweeps tick"). The game's painter
// (mutations.ts, wingsOf) is not touched; the dev page names this one for the look where a still's job asks.
//
// WHAT IT READS: the box the scene lists for the sweep (x, y its middle, x2, y2 the middle of its far short
// side; his place is its near end), the share `t` of the listing's life gone (the life ends on the step his wing
// begins to close), the way he faces, and BY NAME from the pack's book the knight painter's own frames: where
// his spread wing is drawn about his place (`wingFrame`: its middle is THE ROOT) and how long his horse is drawn
// (`horseFrame`: its width is THE MOST a feather of light reaches from the root). No number of the game is
// typed. A feather is the steel line's streak (the part fx-pulse: a bundle of strokes that comes to a point at
// one end) in the holy line's gold, its BROAD end on the root and its point outward: so the light is strongest
// at the wing and thins to nothing outward, by the piece's own shape and by the feathers lying over each other
// at the root. A fan of them to each side of his way, swept toward his rear as a wing is.
// THE BEAT, MY PICK (the sheet says it): the light OPENS WITH THE WING. On the sweep's tick (the hit) it stands
// short at the root; it is whole on the step his wing is spread (`openShare` of the life, read from his rig's
// beat by the page); from there it thins evenly to nothing on the closing step, as the built light does.
export const WING_ROOTED = {
  /** The knight painter's frames the root and the reach are read from, by name. */
  wingFrame: 'mount-destrier/wing-spread-horse-gallop-1',
  horseFrame: 'mount-destrier/horse-gallop-1',
  /**
   * The longest feather's line as a share of the horse's drawn length: no longer than the horse (the ruling of 9:17 AM). PICK: under 1, since a plume's
   * paint runs a little past its point and the standing wing is drawn a little off the gallop's (MEASURED on the stills of the first run at 1: the light
   * seen up to 116 px from the middle of the drawn wing against the horse's 108.6 px on the computer); the sheet's script measures it anew on every still.
   */
  reach: 0.92,
  /** The fan's middle is swept this far toward his rear from straight across his way, in degrees. */
  sweep: 24,
  /** Each feather: its turn from the fan's middle in degrees (toward the rear first) and its length as a share of the longest. UNLIKE lengths, as the pinions of the earlier offer. */
  turn: [34, 17, 0, -17, -32],
  long: [0.58, 0.84, 1, 0.78, 0.5],
  /** A feather's height at its broad end, as a share of the piece's own height by its length. */
  thick: 1.15,
  /** On the sweep's tick the feathers are this share of their length and the fan this share of its spread. */
  foldLong: 0.42, foldTurn: 0.5,
  /** Under each feather a broad faint one (`softWide` of its height at `softShare` of its strength); the feather itself at `coreShare`. */
  softWide: 1.9, softShare: 0.2, coreShare: 0.45,
  /** Paint and added light under `flashing` on. */
  body: 0.34, glow: 0.5,
  /**
   * THE BODY OF A WING OF LIGHT: under the feathers a few plumes, each the Greatsword's cut (the piece the game's own
   * wings are laid from, mutations.ts wingsOf; its middle key) laid as ONE picture, its soft broad end on the root
   * and its point outward. `plumeFrom`, `plumeTo`: the broad end's middle and the point as shares of the frame,
   * PICKS set on the frame's own picture near the two ends of its paint's long line (assets-src/fx-flare/wing_rooted_sheet.py, `plume`, reads that
   * line anew from the game's pack and says how far the two picks lie from it). `plumeTurn`, `plumeLong`:
   * as `turn` and `long`. `plumeBody`, `plumeGlow`: paint and added light.
   */
  plume: 'fx-greatsword/cut-110-2',
  plumeFrom: [0.378, 0.083], plumeTo: [0.785, 0.961],
  plumeTurn: [24, -2, -26], plumeLong: [0.8, 1, 0.66],
  plumeBody: 0.3, plumeGlow: 0.42,
} as const;

// THE SAME OFFER GROWN OUT TO THE BLOW'S OWN REACH, A FILM'S THIRD PANE (the lead, Dec 8, 2026, 1:16 PM MT: "ONE PANE MORE IN IT, by paint
// alone on the dev page: the offer with its feathers grown out to the blows own reach to either side of his way, rooted at the wing, strongest
// at the root, palest at the tips, in the shape of a spread wing and not of a leaf"). Nothing of it in the game. THE REACH IS READ FROM THE
// ITEM: the wing's ARM (its leading edge) runs from the root to the middle of the box's far short side (x2, y2), where the rule's hit ends;
// no number of the game is typed. A SPREAD WING: the feathers do not all leave the root (the first try, a fan of rays from one point, read as
// a burst under the horse: looked at, thrown away); they hang from the arm toward his rear, the inner ones near square to it, the outer ones
// turning along it until the last lies in the arm's own line and ends at the reach. Each is the offer's own piece, broad on the arm and
// coming to its point; the nearer the root a feather hangs, the stronger it is laid.
export const WING_AT_REACH = {
  /** Each feather, from the tip inward: where on the arm it hangs (a share of the reach), its turn from the arm toward his rear in degrees, its length (a share of the reach). PICKS. */
  /**
   * A feather is cut so that its length by the sine of its turn is no more than the box's half width (the item's own `size`, read; the hit is no wider).
   * The turn is counted toward his rear on the ground, as the offer's turns are, not square to the arm: on an arm that slants, a feather's point may lie a
   * little further from the arm's own line than that (tests/world/effects/wing-at-reach-dev.test.ts says how much in its own geometry).
   */
  hang: [0.6, 0.58, 0.53, 0.46, 0.37, 0.27, 0.17, 0.08],
  turn: [0, 11, 24, 39, 54, 67, 77, 84],
  long: [0.4, 0.42, 0.43, 0.44, 0.44, 0.42, 0.38, 0.32],
  /** A feather's height at its broad end, as a share of the reach: broad enough that neighbours lie over each other into one vane. PICK. */
  vane: 0.24,
  /** A feather's strength: whole at the root, this share of it where the outermost hangs. PICK. */
  tipShare: 0.28,
  /** The arm itself: one piece from the root to the reach, this share of a feather's height and strength. PICKS. */
  armHigh: 0.7, armShare: 0.8,
  /** The plumes (the soft body at the root): as WING_ROOTED's; short, so that the body of the light stays at the wing. PICKS. */
  plumeTurn: [20, 48, 74], plumeLong: [0.36, 0.3, 0.24],
} as const;

/** `facing`: the way he faces (1 right, -1 left). `t`: the share of the listing's life gone. `openShare`: the share of that life at which his wing is spread. `paintAlone`: the paint's share where the added light is not laid. */
export function wingRooted(book: FrameBook, settings: SettingsOf): (item: WorldItem, sink: WorldSink, facing: number, t: number, openShare: number, paintAlone: number, atReach?: boolean) => { rootX: number; rootY: number; reach: number } | null {
  return (item, sink, facing, t, openShare, paintAlone, atReach = false) => {
    if (item.shape !== 'box' || !(t >= 0) || t >= 1) return null;
    const W = WING_ROOTED;
    const f = book(`${PULSE_PART}/streak`), wing = book(W.wingFrame), horse = book(W.horseFrame);
    if (!f || !(f.wL > 0) || !wing || !horse) return null;
    const hx = item.x2 - item.x, hy = item.y2 - item.y;
    const halfLong = Math.hypot(hx, hy);
    if (!(halfLong > 0)) return null;
    const ux = hx / halfLong, uy = hy / halfLong;
    const fx = facing >= 0 ? 1 : -1;
    // his place: the box's near end. The root: the middle of his spread wing as its frame is drawn about his place (a picture stands up from his place: y up the window)
    const px = item.x - hx, py = item.y - hy;
    const rootX = px + fx * (0.5 - wing.ax) * wing.wL, rootY = py + (0.5 - wing.ay) * wing.hL;
    // no longer than the horse; or, grown out (WING_AT_REACH), from the root to the middle of the box's far short side
    const tipX = item.x2 - rootX, tipY = item.y2 - rootY;
    const reach = atReach ? Math.hypot(tipX, tipY) : horse.wL * W.reach;
    if (!(reach > 0)) return null;
    const R = WING_AT_REACH;
    const plumeTurns: readonly number[] = atReach ? R.plumeTurn : W.plumeTurn, plumeLongs: readonly number[] = atReach ? R.plumeLong : W.plumeLong;
    const sweep = atReach ? 0 : W.sweep;
    // the way the fan's turns are counted from: the box's own way; grown out, the way from the root to the box's far end
    const wx = atReach ? tipX / reach : ux, wy = atReach ? tipY / reach : uy;
    const open = openShare > 0 ? clamp01(t / openShare) : 1;
    const ease = 1 - (1 - open) * (1 - open);
    const left = t <= openShare ? 1 : clamp01(1 - (t - openShare) / (1 - openShare));
    const alpha = left * Math.min(1, settings(sink).brightness);
    if (alpha <= 0) return null;
    const light = flareLaid(sink);
    // toward his rear, on the ground: against the way he faces
    const rearX = -fx, rearY = 0;
    const lay = (len: number, high: number, way: number, share: number, atX = rootX, atY = rootY): void => {
      // the piece comes to its point at its left end and is anchored at its right end: the broad end on the root (or on the arm), the point outward
      sink.picture(`${PULSE_PART}/streak`, atX, atY, len, high, way + Math.PI, WINGS.tint, alpha * share * (light ? W.body : paintAlone), 1, f.ay, false);
      if (light) sink.picture(`${PULSE_PART}/streak`, atX, atY, len, high, way + Math.PI, WINGS.tint, alpha * share * W.glow, 1, f.ay, true);
    };
    // the box's way turned toward his rear by `turn`
    const wayOf = (turn: number): number => Math.atan2(wy * Math.cos(turn) + rearY * Math.sin(turn), wx * Math.cos(turn) + rearX * Math.sin(turn));
    const unfold = W.foldLong + (1 - W.foldLong) * ease, spread = W.foldTurn + (1 - W.foldTurn) * ease;
    const plume = book(W.plume);
    if (plume && plume.wL > 0 && plume.hL > 0) {
      // the piece's own long line, from its broad end to its point, in the frame's own L
      const vx = (W.plumeTo[0] - W.plumeFrom[0]) * plume.wL, vy = (W.plumeTo[1] - W.plumeFrom[1]) * plume.hL;
      const nat = Math.hypot(vx, vy), own = Math.atan2(vy, vx);
      for (let i = 0; i < plumeTurns.length; i++) {
        const way = wayOf((sweep + (plumeTurns[i] ?? 0) * spread) * DEG);
        const k = (reach * (plumeLongs[i] ?? 1) * unfold) / nat;
        sink.picture(W.plume, rootX, rootY, plume.wL * k, plume.hL * k, way - own, WINGS.tint, alpha * (light ? W.plumeBody : paintAlone), W.plumeFrom[0], W.plumeFrom[1], false);
        if (light) sink.picture(W.plume, rootX, rootY, plume.wL * k, plume.hL * k, way - own, WINGS.tint, alpha * W.plumeGlow, W.plumeFrom[0], W.plumeFrom[1], true);
      }
    }
    if (atReach) {
      // a spread wing: the arm from the root to the reach, the feathers hanging from it toward his rear
      const arm = reach * unfold, high = reach * R.vane * unfold, outer = R.hang[0] ?? 1;
      lay(arm, high * R.armHigh * W.softWide, wayOf(0), W.softShare * R.armShare);
      lay(arm, high * R.armHigh, wayOf(0), W.coreShare * R.armShare);
      for (let i = 0; i < R.hang.length; i++) {
        const at = (R.hang[i] ?? 0) * arm, way = wayOf((R.turn[i] ?? 0) * spread * DEG);
        const back = Math.sin((R.turn[i] ?? 0) * spread * DEG);
        const len = Math.min(reach * (R.long[i] ?? 0), back > 1e-6 && item.size > 0 ? item.size / back : Infinity) * unfold;
        const share = 1 - (1 - R.tipShare) * (outer > 0 ? (R.hang[i] ?? 0) / outer : 0);
        lay(len, high * W.softWide, way, W.softShare * share, rootX + wx * at, rootY + wy * at);
        lay(len, high, way, W.coreShare * share, rootX + wx * at, rootY + wy * at);
      }
      return { rootX, rootY, reach };
    }
    for (let i = 0; i < W.turn.length; i++) {
      const way = wayOf((sweep + (W.turn[i] ?? 0) * spread) * DEG);
      const len = reach * (W.long[i] ?? 1) * unfold;
      const high = f.hL * (len / f.wL) * W.thick;
      lay(len, high * W.softWide, way, W.softShare);
      lay(len, high, way, W.coreShare);
    }
    return { rootX, rootY, reach };
  };
}
