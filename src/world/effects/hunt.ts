// THE WILD HUNT, the fusion of the Storm Falcons and the Longbow (game-plan/BALANCE-weapons.md l.1038 to l.1054,
// its row; l.1119 to l.1124, its rules: "Keeps from the Falcons: three falcons diving at the strongest, Shock.
// From the Longbow: arrows, pierce, Chill. A falcon dive marks its target for 4.0 s. Each volley shoots two
// arrows that home on marked foes (turning up to 360 deg a second), else on the nearest";
// game-plan/GAME-PLAN-catalogue.md l.202, which names no picture; game-plan/SOUND.md l.350, W076: "two arrows
// hissing away on a curve, and a faint crackle of sparks riding with them").
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT (the weapons' looks, one at a time). A WORKING LOOK under the guard
// of his fx20 (1:51 PM MT): not called finished before Brandon has approved the look sample.
//
// What the rules lay for the look (src/sim/weapons/the_wild_hunt.ts):
//   the flock's circles, THE FALCONS' OWN (storm_falcons.ts, `flock`; its `bolt` is 0, so no lightning): they
//     are laid by the Falcons' painter (falcons.ts), which draws the falcon for every form but the evolved one;
//   `arrow<n>`, a capsule from where the arrow was to where it is on this tick, `flight`, from the tick it was
//     loosed: laid by `huntArrow` below.
// THE PICK OF THE LOOK (the plan names no picture; l.1121 names what is kept): the Hunt's arrow is THE LONGBOW'S
// ARROW, wood and steel, untouched, and what tells it from the Longbow's is the storm the falcons carry: a
// short trace behind it in the falcon's own violet and pale, and the storm's crackle riding on its shaft. No
// take: every picture stands in the common pack (the Longbow's arrow, the Thunder Bell's crackle).
// THE MARK a dive lays on its foe (l.1122): the rules list it as a circle that says the word HUNT_MARK (the
// weapons builder's 14e03ea5, src/sim/weapons/shape_hits.ts, MARK); `huntMark` below lays it. Before that word
// the rules laid no shape for it and nothing was drawn.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { paintNumbers } from '../marks/numbers';
import { widths } from '../marks/paint';
import { FALCON_CUT, FALCON_STRIKE } from './falcons';
import { flareShare, paintUnder } from './flare';
import { arrowFlight, arrowPose, LONGBOW_PART } from './starters';
import { shareOf } from './steel';
import type { FrameBook, SettingsOf } from './steel';

/** The fusion's id of the data: the look of its shapes. */
export const HUNT_LOOK = 'the_wild_hunt';
/** The Longbow's arrow (assets-src/fx-longbow): its anchor is the root of its steel head. */
export const HUNT_ARROW = `${LONGBOW_PART}/arrow`;
/** The storm's crackle: the Thunder Bell's strike, as under the striking falcon (falcons.ts, FALCON_STRIKE). */
export const HUNT_SPARK = FALCON_STRIKE;

/** THE PICKS of the look, each the painter's and each one line (none is a number of the game: shares, counts and multiples of the arrow's radius). */
export const HUNT = {
  /** PICK: the trace's most length, in arrow radii: a little past the tail of the arrow's own picture, so that it shows behind the fletching. */
  traceR: 11,
  /** PICK: the trace's width at the arrow, in arrow radii; its pale core is `traceCore` of that. */
  traceWide: 0.9,
  traceCore: 0.4,
  /** PICK: the trace's strength at the arrow (the shape `fade` falls evenly to nothing at its far end): fainter than the falcon's own (SOUND.md l.350, "faint"). */
  traceAlpha: 0.7,
  /** PICK: a wide faint halo under the trace's line: its width in arrow radii, and its share of the line's strength (as the falcon's). */
  haloWide: 2.6,
  haloAlpha: 0.45,
  /** PICK: the crackles that ride on the shaft at once. */
  sparks: 2,
  /** PICK: a crackle's width in arrow radii (never larger than its file). */
  sparkWide: 3,
  /** PICK: the crackles keep off the steel head: they stand from this share of the shaft's length behind the head's root to the tail (the arrow's point stays an arrow's point). */
  sparkFrom: 0.25,
  /** PICK: the ticks of the rules a crackle stands before it jumps along the shaft: a crackle, not a shimmer of every tick. */
  sparkTicks: 4,
  /** The crackle laid twice, as the strike under the falcon: as paint at `sparkBody`, then as light, added, at `sparkGlow`; both fainter than the strike's. */
  sparkBody: 0.6,
  sparkGlow: 0.45,
} as const;

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * The Hunt's arrow in flight. It reads (as the Longbow's painter reads its arrow; weapons.ts, arrowOf): x, y =
 * where the arrow is (the far end of the rules' capsule of this tick); x2, y2 = where it was a tick before (it
 * points from there to here; `angle` where the two are one place); size = the arrow's radius; `stateSince` the
 * tick it was loosed and `until` this tick, by which it is never trailed farther than it has flown; id = the
 * shape's own. `arrowRadiusL`: the radius the arrow was painted for (the setting its part.json names).
 * Laid, bottom first: the trace (a halo, the line, its pale core: the shape `fade`, its near end on the arrow),
 * the arrow, the crackles on its shaft. The arrow is wood and steel and is not dimmed by the player's Effect
 * brightness; the trace and the crackle are. The crackle's light is not laid under `flashing` reduced or off
 * (flare.ts); its paint stays. The trace is straight: the rules tell a capsule's last step and not its turn, so
 * behind an arrow on its curve the trace's faint far end swings with the shaft (named in the look's faults).
 */
export function huntArrow(book: FrameBook, settings: SettingsOf, arrowRadiusL: number): WorldPainter {
  const resident = arrowFlight(book, arrowRadiusL);
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(arrowRadiusL > 0)) return;
    const f = book(HUNT_ARROW);
    if (!f) return resident(item, sink);
    const r = item.size;
    const k = r / arrowRadiusL;
    const dx = item.x - item.x2, dy = item.y - item.y2;
    const step = Math.hypot(dx, dy);
    const pose = arrowPose(item, f, arrowRadiusL);
    const way = pose.rot;
    const cos = Math.cos(way), sin = Math.sin(way);
    const bright = clamp01(settings(sink).brightness);
    // THE TRACE: no longer than the steps the arrow has flown since it was loosed (an age not told: one step)
    const ticks = item.stateSince !== undefined && item.until !== undefined ? Math.max(1, item.until - item.stateSince + 1) : 1;
    const long = Math.min(HUNT.traceR * r, ticks * step);
    const alpha = HUNT.traceAlpha * bright;
    if (long > 0 && alpha > 0) {
      const mx = pose.x - (cos * long) / 2, my = pose.y - (sin * long) / 2;
      sink.add('fade', mx, my, long, HUNT.haloWide * r, way + Math.PI, FALCON_CUT.violet, alpha * HUNT.haloAlpha);
      sink.add('fade', mx, my, long, HUNT.traceWide * r, way + Math.PI, FALCON_CUT.violet, alpha);
      sink.add('fade', mx, my, long, HUNT.traceWide * r * HUNT.traceCore, way + Math.PI, FALCON_CUT.pale, alpha);
    }
    // THE ARROW, as the Longbow's (starters.ts, arrowFlight)
    sink.picture(HUNT_ARROW, pose.x, pose.y, pose.width, f.hL * k, way, WHITE, 1, pose.ax, f.ay, false);
    // THE CRACKLE: on the shaft behind the steel head (HUNT.sparkFrom) and no farther back than the tail of the
    // arrow's own picture, one in each share of that stretch; where and which way up is the shape's own and the beat's (a hash, not a clock)
    const c = book(HUNT_SPARK);
    if (!c || !(c.wL > 0) || !(bright > 0)) return;
    const s = Math.min(1, (HUNT.sparkWide * r) / c.wL);
    const shaft = pose.width * f.ax;
    const head = pose.width * (pose.ax - f.ax);
    const id = Number(item.id) || 0;
    const beat = Math.floor((sink.now ?? item.until ?? 0) / HUNT.sparkTicks);
    const share = flareShare(sink);
    for (let i = 0; i < HUNT.sparks; i++) {
      const salt = beat * HUNT.sparks * 2 + i * 2;
      const back = (HUNT.sparkFrom + (1 - HUNT.sparkFrom) * ((i + shareOf(id, salt)) / HUNT.sparks)) * shaft;
      const x = pose.x - cos * (back + head), y = pose.y - sin * (back + head);
      const rot = shareOf(id, salt + 1) * TURN;
      sink.picture(HUNT_SPARK, x, y, c.wL * s, c.hL * s, rot, WHITE, paintUnder(HUNT.sparkBody * bright, HUNT.sparkGlow * bright, share), c.ax, c.ay, false);
      if (share > 0) sink.picture(HUNT_SPARK, x, y, c.wL * s, c.hL * s, rot, WHITE, HUNT.sparkGlow * bright * share, c.ax, c.ay, true);
    }
  };
}

/** The rules' word of the mark's circle (weapons.ts, HUNT_MARK), handed on. */
export { HUNT_MARK } from './weapons';

/**
 * THE PICKS of the mark's look (game-plan/BALANCE-weapons.md l.1122 names the mark and no picture; the sheet of
 * Dec 9, 2026, the lead's look and his fx28: "the ring broken into four arcs ... its edge stays weaker than the
 * edge of a danger mark on the same floor"). None is a number of the game: counts, angles and shares.
 */
export const MARK = {
  /** PICK: the arcs of the ring, and each arc's half angle in radians: their middles on the four straight ways, the gaps on the diagonals. A harmless cue has no closed outline (game-plan/LEAD-RULINGS.md LR290 l.377, LR328 l.415). */
  arcs: 4,
  halfRad: 0.5,
  /** PICK: the middle of the line in the foe's own body radii: just outside his feet, so that it touches him (LR290) and shows at his sides and before him. */
  over: 1.2,
  /**
   * PICK: the whole line and its pale core, in dark edges of a danger mark (src/world/marks/paint.ts, `widths`:
   * the data's own width, or its floor in points of the screen where that is more). At the computer's and the
   * upright phone's first camera these are the 0.075 L and 0.035 L of the sheet the lead looked at. A line a
   * little wider than ONE dark edge: thinner than any danger mark's rim on every screen, which is half of the guard.
   */
  wideInDarks: 1.25,
  coreInDarks: 7 / 12,
  /** PICK: the core, a pale violet (the dark edge is the falcon's own cut colour, FALCON_CUT.violet): paired edges on a floor segment (LR162 l.219), the dark one carrying it on pale paving, the pale one on a dark floor. Violet is the Storm's and no danger colour. */
  pale: 0xd9ccff,
  /** PICK (the lead's fx29: the fade over the last half second is mine): the last share of the mark's OWN life over which it fades evenly to nothing; an eighth, which of the data's 4.0 s is the half second. It says the mark is about to end, and it does not pop. */
  fadeLast: 1 / 8,
} as const;

/**
 * The mark a falcon's dive lays on its foe: a ring of MARK.arcs separated arcs on the ground at his feet, as
 * paint alone. It reads: x, y = the foe's place of this tick; size = his body's radius; `stateSince` the tick the
 * mark was laid and `until` the last tick it stands; `state`; `endAt`; the sink's tick.
 * `most`: the plan's most opacity of a ground effect (`weapon_ground_alpha_max`, BALANCE-weapons.md l.1211; the
 * lead's fx29: "The cap 0.35 of the plan STANDS"). The three bands lie SIDE BY SIDE, never one over another, so
 * that no place of the ring is stronger than `most`.
 * WHEN: in the phase live alone, whole from its first tick (it is laid by a strike, which is its coming), fading
 * evenly over the last MARK.fadeLast of its life, and NOT AT ALL once the rules let it go (`endAt`): a mark laid
 * again is a new circle at the same foe on that very tick, and two rings would pass the cap; a foe that is gone
 * keeps no ring on the ground. Where a tick is not told it stands whole.
 * It stands still: no turn, no breath (the strike's ring grows and fades about the same foe; this lies still).
 * No light is added, so the Flashing setting has nothing to drop; the player's Effect brightness dims it. No
 * colour set recolours it (the lead, Dec 9, 2026, 7:56 AM MT).
 */
export function huntMark(settings: SettingsOf, most: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.state !== 'live' || item.endAt !== undefined) return;
    if (!(item.size > 0) || !(most > 0)) return;
    let left = 1;
    const from = item.stateSince, until = item.until, now = sink.now;
    if (from !== undefined && until !== undefined && now !== undefined) {
      // the sink's tick carries the share of the step past it (the scene: clock.tick + shareOf): the mark's last tick is over at until + 1, not before
      if (now >= until + 1) return;
      const fade = Math.round((until - from + 1) * MARK.fadeLast);
      if (fade > 0) left = clamp01((until - now + 1) / fade);
    }
    const alpha = Math.min(most, most * left) * clamp01(settings(sink).brightness);
    if (!(alpha > 0)) return;
    const dark = widths(paintNumbers(sink.highlightAttacks, sink.markPalette), sink.pointL, false, sink.pixelL).dark;
    const r = item.size * MARK.over, half = (dark * MARK.wideInDarks) / 2, core = (dark * MARK.coreInDarks) / 2;
    const step = TURN / MARK.arcs;
    // each band from its outer radius in to its inner: the outer edge, the core, the inner edge
    for (const [colour, out, inn] of [[FALCON_CUT.violet, r + half, r + core], [MARK.pale, r + core, r - core], [FALCON_CUT.violet, r - core, r - half]] as const) {
      if (!(out > 0) || !(inn > 0)) continue;
      for (let i = 0; i < MARK.arcs; i++) sink.add('sector', item.x, item.y, out, out, i * step, colour, alpha, MARK.halfRad, inn / out);
    }
  };
}
