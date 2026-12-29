// The other three starting weapons (P11 of work/SAMPLE-MAP.md, sections 1.4 and 3.2): the Knight's Lance's
// thrust, the Spiked Flail's ball on its chain, the Longbow's arrow. Each is a painted piece laid on the shape
// of the rules; the shape comes from the item and the picture is sized to it, never the other way
// (kit/03-METHOD.md l.109). Trails, fades and spin are by code (the same line).
//
// Every painter is a function of its item and of nothing else: no clock of the wall, no random number, no
// memory. What each reads of an item is said at the painter. The scene lists no item for a weapon's shape yet
// (CONTRACT 3's `state.shapes`, asked of the lead for kit/REQUESTS.md): until it does the painters are proved
// on the dev page (src/world/effects/dev/) and named for no row of the seam.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { flareShare, paintUnder } from './flare';
import { flailHand, lanceGrip, riderPlan } from '../rider/index';
import type { FrameBook, SettingsOf } from './steel';

/** The parts of assets-src/ and of the pack (each part.json). */
export const LANCE_PART = 'fx-lance';
export const FLAIL_PART = 'fx-flail';
export const LONGBOW_PART = 'fx-longbow';
/** The burst the evolved Lance's line ends in (assets-src/fx-sunder/). */
export const SUNDER_PART = 'fx-sunder';
/** The setting each part.json sizes its pieces by: the painter is given that setting's number (index.ts reads it by name). */
export const LANCE_PART_SETTING = 'w_lance_lane_width_L';
export const FLAIL_PART_SETTING = 'w_flail_ball_radius_L';
export const ARROW_PART_SETTING = 'w_longbow_arrow_radius_L';
export const SUNDER_PART_SETTING = 'w_lance_burst_radius_L_evolved';

const WHITE = 0xffffff;
const TURN = Math.PI * 2;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
/** Fast at first, slow at the end: a thing thrown. */
function thrown(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

// PICKS of the Lance's look, every one a share (of the thrust's life, of the lane): no length or time of the
// game stands here. The lane's length and width come from the item.
export const LANCE = {
  /** The point is at this share of the lane on the first tick and at its end at `outBy` of the life: the thrust goes out fast and stands. */
  from: 0.35,
  outBy: 0.3,
  /** From this share of the life on the thrust thins and its afterimage shows; what is left of the thrust on the last tick. */
  fadeFrom: 0.55,
  fadeTo: 0.3,
  /** The afterimage at its strongest, at the end of the life. */
  after: 0.7,
  /** The pieces are laid twice, as the Greatsword's cut is: as paint at `body` of their alpha, then as light, added, at `glow`. */
  body: 0.75,
  glow: 0.3,
  /** The rules' lane is a capsule: its round end reaches the half width past the far end. The point's foremost paint lies this share of the half width past it: on the capsule's foremost point. */
  cap: 1,
} as const;

/**
 * How far along its lane the point of a thrust has gone, from the lane's near end, in L: `from` of the hit's
 * length on the first tick, the whole of it (the lane and its round end) at `outBy` of the life. The thrust's
 * pictures and the band of its reach (reach.ts) both read it. 0 for an item with no lane or no width.
 */
export function lanceOutL(item: WorldItem): number {
  const lane = Math.hypot(item.x2 - item.x, item.y2 - item.y);
  if (!(lane > 0) || !(item.size > 0)) return 0;
  return (lane + item.size * LANCE.cap) * (LANCE.from + (1 - LANCE.from) * thrown(clamp01(item.t) / LANCE.outBy));
}

/** The names of the thrust's three pictures: a painter that lays only with the thrust asks the book for them. */
export const LANCE_FRAMES: readonly string[] = [`${LANCE_PART}/thrust-tip`, `${LANCE_PART}/thrust-body`, `${LANCE_PART}/after`];

/**
 * The Knight's Lance's thrust on its lane. It reads: x, y = the lane's near end (at the knight); x2, y2 = its
 * far end (the middle of the capsule's round end); size = the lane's HALF width; t = the share of the thrust's
 * life. `laneWidthL`: the lane's whole width the pieces were painted for (the setting part.json names). The
 * point's foremost paint lies on the capsule's foremost point when the thrust is out: the picture is as long
 * as the hit and no longer. The burst at the point is as wide as the lane (part.json's PICK, take 2); the
 * streak behind it is thinner: a lance is thin.
 */
export function lanceThrust(book: FrameBook, settings: SettingsOf, laneWidthL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const lane = Math.hypot(dx, dy);
    if (!(lane > 0) || !(item.size > 0) || !(laneWidthL > 0)) return;
    const tip = book(`${LANCE_PART}/thrust-tip`), body = book(`${LANCE_PART}/thrust-body`), after = book(`${LANCE_PART}/after`);
    if (!tip || !body || !after) return;
    const t = clamp01(item.t);
    const { brightness } = settings(sink);
    const k = (item.size * 2) / laneWidthL;
    const rot = Math.atan2(dy, dx);
    const ux = dx / lane, uy = dy / lane;
    // how far the point has gone, and how much of the thrust's light is left
    // The Knight's jab and couch hit the entire capsule on their first live
    // tick. Pull the shaft back only in recovery, leaving the light at contact.
    // The Charge has its own clock and still uses the original extension.
    const liveLane = item.look === 'knight_lance' && item.state === 'live';
    const reach = liveLane ? lane + item.size * LANCE.cap : lanceOutL(item);
    const pull = liveLane && item.endAt !== undefined && item.keptUntil !== undefined
      ? clamp01(((sink.now ?? item.endAt) - item.endAt) / Math.max(1, item.keptUntil - item.endAt)) : 0;
    const extension = reach * (1 - (1 - LANCE.from) * thrown(pull));
    const late = clamp01((t - LANCE.fadeFrom) / (1 - LANCE.fadeFrom));
    const light = (1 - late * (1 - LANCE.fadeTo)) * brightness;
    // Raise only the active steel to saddle height. The ground band and
    // afterimage remain the actual lane and never follow the next aim.
    const rider = item.lanceRider;
    const seat = rider && book('rider/knight');
    const grip = rider && seat && lanceGrip(rider, sink, seat);
    // All live thrusts hit the cap immediately. Measure from the ground along the
    // aim axis, keeping the shaft parallel to the mounted lance at the glove.
    const shift = grip && (liveLane || item.look === 'unbroken_charge')
      ? (grip.x - item.x) * ux + (grip.y - item.y) * uy : 0;
    const out = Math.max(0, extension - shift);
    const tipL = Math.min(tip.wL * k, out);
    const px = (grip?.x ?? item.x) + ux * out, py = (grip?.y ?? item.y) + uy * out;
    const lay = (name: string, f: { wL: number; hL: number; ax: number; ay: number }, x: number, y: number, wL: number, alpha: number): void => {
      if (alpha <= 0 || wL <= 0) return;
      const a = alpha > 1 ? 1 : alpha;
      const share = flareShare(sink);
      sink.picture(name, x, y, wL, f.hL * k, rot, WHITE, paintUnder(a * LANCE.body, a * LANCE.glow, share), f.ax, f.ay, false);
      // the light, added: not laid under `flashing` reduced or off (flare.ts; game-plan/GAME-PLAN-settings.md l.36); with `on` at its share, the paint raised (FLARE)
      if (share > 0) sink.picture(name, x, y, wL, f.hL * k, rot, WHITE, a * LANCE.glow * share, f.ax, f.ay, true);
    };
    // A mounted Charge can put the steel outside its damaging capsule. In
    // that case show the ground track on contact, not just during recovery.
    const offset = grip && item.look === 'unbroken_charge'
      ? Math.abs((grip.x - item.x) * uy - (grip.y - item.y) * ux) : 0;
    const track = Math.max(late, clamp01(offset / item.size - 1));
    lay(`${LANCE_PART}/after`, after, item.x + ux * reach, item.y + uy * reach, reach, track * LANCE.after * brightness);
    // the streak from the knight to where the point begins, stretched along the lane; then the point
    lay(`${LANCE_PART}/thrust-body`, body, px - ux * tipL, py - uy * tipL, out - tipL, light);
    lay(`${LANCE_PART}/thrust-tip`, tip, px, py, tipL, light);
  };
}

// PICKS of the Sunder's burst (the evolved Lance), every one a share of its life or of its radius.
export const SUNDER = {
  /** The burst's rim is at this share of the circle that hurts on its first tick and on the circle at `outBy` of its life: thrown open, then standing. */
  from: 0.5,
  outBy: 0.45,
  /** From this share of the life on its light goes out, by the square of what is left: gone on the last tick. */
  fadeFrom: 0.3,
  /** Laid twice, as the Lance's thrust is: as paint at `body` of its alpha, then as light, added, at `glow`. */
  body: 0.7,
  glow: 0.45,
} as const;

/**
 * The burst the evolved Lance's line ends in (game-plan/BALANCE-weapons.md l.219: "ends in a light burst";
 * src/sim/weapons/knight_lance.ts l.90 to l.99). It reads: x, y = the circle's middle; size = its radius;
 * angle = the line's direction; t = the share of the burst's life. The rules lay its circle for one tick: the
 * life is the fit's to give (weapons.ts; index.ts, `sunderLifeTicks`), counted from the tick it was laid.
 * `radiusL`: the radius the piece's rim was laid for (the setting part.json names). The rim lies on the
 * circle that hurts once the burst is open, and never past it.
 */
export function sunderBurst(book: FrameBook, settings: SettingsOf, radiusL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const f = book(`${SUNDER_PART}/burst`);
    if (!f) return;
    const u = clamp01(item.t);
    const left = 1 - clamp01((u - SUNDER.fadeFrom) / (1 - SUNDER.fadeFrom));
    const alpha = Math.min(1, left * left * settings(sink).brightness);
    if (alpha <= 0) return;
    const k = (item.size / radiusL) * (SUNDER.from + (1 - SUNDER.from) * thrown(u / SUNDER.outBy));
    const name = `${SUNDER_PART}/burst`;
    const share = flareShare(sink);
    sink.picture(name, item.x, item.y, f.wL * k, f.hL * k, item.angle, WHITE, paintUnder(alpha * SUNDER.body, alpha * SUNDER.glow, share), f.ax, f.ay, false);
    // the light, added: not laid under `flashing` reduced or off (flare.ts; game-plan/GAME-PLAN-settings.md l.36); with `on` at its share, the paint raised (FLARE)
    if (share > 0) sink.picture(name, item.x, item.y, f.wL * k, f.hL * k, item.angle, WHITE, alpha * SUNDER.glow * share, f.ax, f.ay, true);
  };
}

// PICKS of the Flail's look: shares and counts.
export const FLAIL = {
  /** The chain begins this share of the way from the knight to the ball (at his hand, not under his horse) and ends at the ball's iron. */
  chainFrom: 0.18,
  /** The chain enters between spikes. The round iron is 181/214 of the
   * hit radius in fx-flail; tuck the last link just under that rim. */
  socket: 0.8,
  /** The ball's afterimages behind it on its circle: how many, each this share of a turn behind the one before, the first at `ghost` of the ball's alpha and each next at `ghostFall` of the one before. */
  ghosts: 3,
  ghostStep: 1 / 40,
  ghost: 0.32,
  ghostFall: 0.55,
} as const;

/**
 * The Spiked Flail's ball on its chain. It reads: x, y = the ball's middle; x2, y2 = the chain's root (the
 * knight); size = the ball's radius. `ballRadiusL`: the radius the ball was painted for (the setting part.json
 * names). The ball turns clockwise as the player sees it (game-plan/BALANCE-weapons.md l.126), so its
 * afterimages lie anticlockwise of it on its circle; the ball itself turns with its chain, as a thing hung on
 * one. It is iron, not light: `vfx_brightness_pct` dims the afterimages only.
 */
export function flailBall(book: FrameBook, settings: SettingsOf, ballRadiusL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(ballRadiusL > 0)) return;
    // The last live orbit freezes at death. Keep it through the hit flash,
    // then let the fall cut carry the dropped starter instead of a second ball.
    if (item.flailRider?.state === 'down' && (sink.sinceEnd === undefined || sink.sinceEnd >= riderPlan().flashTicks)) return;
    const ball = book(`${FLAIL_PART}/ball`), chain = book(`${FLAIL_PART}/chain`);
    if (!ball || !chain) return;
    const { brightness } = settings(sink);
    const k = item.size / ballRadiusL;
    const dx = item.x - item.x2, dy = item.y - item.y2;
    const reach = Math.hypot(dx, dy);
    const angle = reach > 0 ? Math.atan2(dy, dx) : item.angle;
    if (reach > 0) {
      flailLinks(item, sink, book, chain, reach, angle, k, FLAIL.socket);
      // the afterimages, the farthest first
      for (let g = FLAIL.ghosts; g >= 1; g--) {
        const a = angle - g * FLAIL.ghostStep * TURN;
        const alpha = FLAIL.ghost * Math.pow(FLAIL.ghostFall, g - 1) * brightness;
        sink.picture(`${FLAIL_PART}/ball`, item.x2 + Math.cos(a) * reach, item.y2 + Math.sin(a) * reach, ball.wL * k, ball.hL * k, a, WHITE, alpha > 1 ? 1 : alpha, ball.ax, ball.ay, false);
      }
    }
    sink.picture(`${FLAIL_PART}/ball`, item.x, item.y, ball.wL * k, ball.hL * k, angle, WHITE, 1, ball.ax, ball.ay, false);
  };
}

/** The starter and its fusion use one moving ring. Only the socket depth differs. */
export function flailLinks(item: WorldItem, sink: WorldSink, book: FrameBook, chain: NonNullable<ReturnType<FrameBook>>,
  reach: number, angle: number, k: number, socket: number): void {
  // Move only the links. The orbit, ghosts and ball stay on the live shape.
  const frame = item.flailRider && book('rider/knight-spiked_flail');
  const grip = item.flailRider && frame && flailHand(item.flailRider, sink, frame);
  const x = grip?.x ?? item.x2, y = grip?.y ?? item.y2;
  const length = grip ? Math.hypot(item.x - x, item.y - y) : reach;
  const from = grip ? 0 : reach * FLAIL.chainFrom, to = length - item.size * socket;
  const span = to - from;
  if (span > 0) {
    const ux = (item.x - x) / length, uy = (item.y - y) / length;
    const tilt = grip ? Math.atan2(item.y - y, item.x - x) : angle;
    const n = Math.max(1, Math.round(span / (chain.wL * k)));
    const each = span / n;
    for (let i = 0; i < n; i++) {
      const at = from + each * (i + 0.5);
      sink.picture(`${FLAIL_PART}/chain`, x + ux * at, y + uy * at, each, chain.hL * k, tilt, WHITE, 1, chain.ax, chain.ay, false);
    }
  }
}

/**
 * The Longbow's arrow in flight. It reads: x, y = where the arrow is (the middle of the rules' disc); x2, y2 =
 * where it was a tick before (it points from there to here; `angle` where the two are one place); size = the
 * disc's radius. `arrowRadiusL`: the radius the arrow was painted for (the setting part.json names). The root
 * of the steel head lies on the disc's middle. It is wood and steel, not light: `vfx_brightness_pct` does not
 * dim it. It has no trail: a copy of the arrow behind it reads as a second arrow (tried twice on the dev page),
 * and a trail of its own would be a piece of its own.
 */
export function arrowFlight(book: FrameBook, arrowRadiusL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(arrowRadiusL > 0)) return;
    const f = book(`${LONGBOW_PART}/arrow`);
    if (!f) return;
    const { x, y, width, rot, ax } = arrowPose(item, f, arrowRadiusL);
    sink.picture(`${LONGBOW_PART}/arrow`, x, y, width, f.hL * item.size / arrowRadiusL, rot, WHITE, 1, ax, f.ay, false);
  };
}

/** Shared with the Hunt so its trace and sparks leave on the painted shaft. */
export function arrowPose(item: WorldItem, f: NonNullable<ReturnType<FrameBook>>, arrowRadiusL: number) {
    const k = item.size / arrowRadiusL;
    const dx = item.x - item.x2, dy = item.y - item.y2;
    const rot = dx !== 0 || dy !== 0 ? Math.atan2(dy, dx) : item.angle;
    // The simulation fires from ground level. Start the nock at the painted
    // glove instead, clearing the bow before reaching full shaft length.
    const launch = item.bowLaunch;
    const share = launch?.share ?? 0;
    let width = f.wL * k * (1 - .6 * share);
    const lead = f.wL * k * .4 * f.ax;
    // A close hit can finish the lift before a full shaft clears the bow.
    // Keep its head at contact without extending the nock back through the mount.
    if (item.look === 'longbow' && launch?.travel !== undefined && f.ax > 0) {
      width = Math.min(width, (launch.travel + lead * share) / f.ax);
    }
    let x = item.x + share * ((launch?.x ?? 0) + lead * Math.cos(rot));
    let y = item.y + share * ((launch?.y ?? 0) + lead * Math.sin(rot));
    let ax = f.ax;
    const b = item.bounds;
    if (b && width > 0) {
      // wallStop stops the disc centre, unlike a barrier hit which includes
      // the radius. Keep the root there in free flight; only seat the steel
      // point against a face when the painted head would cross it.
      const ux = Math.cos(rot), uy = Math.sin(rot);
      const xFace = ux > 0 ? b.x1 : b.x0;
      const yFace = uy > 0 ? b.y1 : b.y0;
      x = Math.max(b.x0 ?? -Infinity, Math.min(b.x1 ?? Infinity, x));
      y = Math.max(b.y0 ?? -Infinity, Math.min(b.y1 ?? Infinity, y));
      const xRoom = xFace !== null && Math.abs(ux) > Number.EPSILON ? (xFace - x) / ux : Infinity;
      const yRoom = yFace !== null && Math.abs(uy) > Number.EPSILON ? (yFace - y) / uy : Infinity;
      const room = Math.max(0, Math.min(xRoom, yRoom));
      ax = Math.max(ax, 1 - room / width);
    }
    return { x, y, width, rot, ax };
}
