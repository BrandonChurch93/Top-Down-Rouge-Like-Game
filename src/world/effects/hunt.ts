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
// NOT SHOWN: the mark a dive lays on its foe (l.1122). The rules keep it in the weapon's own list and lay no
// shape and no item for it; a painter is handed nothing to draw it on. Asked of the lead with the hand-in.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { FALCON_CUT, FALCON_STRIKE } from './falcons';
import { flareLaid } from './flare';
import { LONGBOW_PART } from './starters';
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
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(arrowRadiusL > 0)) return;
    const f = book(HUNT_ARROW);
    if (!f) return;
    const r = item.size;
    const k = r / arrowRadiusL;
    const dx = item.x - item.x2, dy = item.y - item.y2;
    const step = Math.hypot(dx, dy);
    const way = step > 0 ? Math.atan2(dy, dx) : item.angle;
    const cos = Math.cos(way), sin = Math.sin(way);
    const bright = clamp01(settings(sink).brightness);
    // THE TRACE: no longer than the steps the arrow has flown since it was loosed (an age not told: one step)
    const ticks = item.stateSince !== undefined && item.until !== undefined ? Math.max(1, item.until - item.stateSince + 1) : 1;
    const long = Math.min(HUNT.traceR * r, ticks * step);
    const alpha = HUNT.traceAlpha * bright;
    if (long > 0 && alpha > 0) {
      const mx = item.x - (cos * long) / 2, my = item.y - (sin * long) / 2;
      sink.add('fade', mx, my, long, HUNT.haloWide * r, way + Math.PI, FALCON_CUT.violet, alpha * HUNT.haloAlpha);
      sink.add('fade', mx, my, long, HUNT.traceWide * r, way + Math.PI, FALCON_CUT.violet, alpha);
      sink.add('fade', mx, my, long, HUNT.traceWide * r * HUNT.traceCore, way + Math.PI, FALCON_CUT.pale, alpha);
    }
    // THE ARROW, as the Longbow's (starters.ts, arrowFlight)
    sink.picture(HUNT_ARROW, item.x, item.y, f.wL * k, f.hL * k, way, WHITE, 1, f.ax, f.ay, false);
    // THE CRACKLE: on the shaft behind the steel head (HUNT.sparkFrom) and no farther back than the tail of the
    // arrow's own picture, one in each share of that stretch; where and which way up is the shape's own and the beat's (a hash, not a clock)
    const c = book(HUNT_SPARK);
    if (!c || !(c.wL > 0) || !(bright > 0)) return;
    const s = Math.min(1, (HUNT.sparkWide * r) / c.wL);
    const shaft = f.wL * k * f.ax;
    const id = Number(item.id) || 0;
    const beat = Math.floor((sink.now ?? item.until ?? 0) / HUNT.sparkTicks);
    const lit = flareLaid(sink);
    for (let i = 0; i < HUNT.sparks; i++) {
      const salt = beat * HUNT.sparks * 2 + i * 2;
      const back = (HUNT.sparkFrom + (1 - HUNT.sparkFrom) * ((i + shareOf(id, salt)) / HUNT.sparks)) * shaft;
      const x = item.x - cos * back, y = item.y - sin * back;
      const rot = shareOf(id, salt + 1) * TURN;
      sink.picture(HUNT_SPARK, x, y, c.wL * s, c.hL * s, rot, WHITE, HUNT.sparkBody * bright, c.ax, c.ay, false);
      if (lit) sink.picture(HUNT_SPARK, x, y, c.wL * s, c.hL * s, rot, WHITE, HUNT.sparkGlow * bright, c.ax, c.ay, true);
    }
  };
}
