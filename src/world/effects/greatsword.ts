// The Greatsword's cut (P11 of work/SAMPLE-MAP.md, section 3.2): one painted crescent, bent by script onto the
// arcs the data names (assets-src/fx-greatsword/cut.py), laid on the sector that hurts. The shape comes from the
// rules and the picture is sized to it, never the other way (kit/03-METHOD.md l.109): the piece's rim lies on
// the sector's radius, its two ends on the sector's two edges.
//
// The painter is a function of its item and of nothing else: the share of the cut's life says which key of the
// sweep stands and how bright, the item's sense says which way the blade goes. No clock of the wall, no random
// number, no memory.
//
// What it reads of an item is the sector of CONTRACT 3's ask W1 (work/CONTRACT-3-ASKS.md: `sector {x, y, r,
// angle, halfAngle}`), carried by the seam's own fields: x, y, size (the radius), angle (the sector's middle),
// arc (its half angle, src/contracts/world.ts l.63), t (the share of the shape's life) and facing (the sense of
// the sweep: W1's sector names none; see `senseOf`). The scene lists no such item yet: until it does the
// painter is proved on the dev page (src/world/effects/dev/) and named for no row of the seam.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { flareShare, paintUnder } from './flare';
import type { FrameBook, SettingsOf } from './steel';

/** The part of assets-src/ and of the pack (part.json). */
export const PART = 'fx-greatsword';

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const DEG = Math.PI / 180;
// Leading edge of each painted key, measured from its tail (cut.py, SWEEP).
const BLADE_AT = [0.4, 0.7, 1] as const;

// PICKS of the look, every one a share (of the cut's life, of a turn) or a count of the painted keys: no
// length, angle or time of the game stands here. The radius and the arc come from the item; the arcs the pieces
// were bent for come from the data (`arcsOfTheData` of index.ts).
export const SWING = {
  /** The keys of one cut as cut.py made them (SWEEP): the blade a part of the way, further, the whole arc. */
  keys: 3,
  /** The last key, the whole crescent, stands from this share of the cut's life on (FX4-1: the whole trail hangs behind the blade). */
  wholeFrom: 0.5,
  /** From this share on the crescent thins: the afterimage is the cut itself, faded (kit/03-METHOD.md l.107). */
  fadeFrom: 0.7,
  /** What is left of its light on the cut's last tick: the hit is live to the end, so it is never nothing while it hurts. */
  fadeTo: 0.45,
  /** The piece is laid twice: as paint at this share of its alpha (the silver body of FX4-1's slash, which keeps its own colour over any ground), then as light, added, at `glow`. Together they leave a body under the band to be seen (FX4-1: the slash is see-through but for its rim). */
  body: 0.75,
  /**
   * The light's whole strength. PICK, working (ROW O2983 (a), the taming: the lead's fx174 (2) of Dec 13, 2026 and his fx181 of 8:45 AM MT, "you tame the
   * crescents rise over the fill under Flashing on"; the plan names no strength of a cut's light: game-plan/GAME-PLAN-settings.md l.36 speaks of `reduced` and
   * `off` alone): a third of what it was (0.3). With Flashing on the cut rises over its own paint under `reduced` by this share of its own light and by no more
   * (flare.ts: the light laid at FLARE.share of it, the paint raised by the rest; tests/world/effects/greatsword-tame.test.ts). MEASURED at 0.3, the sword
   * alone on the computer, the worst second: 0.825 of the safe area at blocks of 60 px, over the lead's WORKING bar of 0.8 (his figure; the plan names none);
   * under `reduced` 0.495. What it reads at this figure: the record (work/reports/effects_painter.md, Dec 13, 2026). Under `reduced` and `off` no light is
   * laid and the paint is not raised: nothing moves there. The holy wings name their own shares (mutations.ts, WINGS): not moved. To undo: 0.3 here and
   * RISE_MOST of that test.
   */
  glow: 0.1,
  /** A sector wider than this share of a turn is a cut all the way round (the evolved third cut): the widest piece is carried round with the blade. */
  roundFrom: 0.75,
} as const;

/** The sense of the sweep on the screen (y down): 1 = clockwise, the tail at the sector's anticlockwise edge. */
export type Sense = 1 | -1;

/**
 * The sense of an item's sweep. PICK (game-plan/BALANCE-weapons.md l.124: "Cut 1 (left side) sweeps from (arc
 * minus 10) deg left of facing to 10 deg right ... cut 2 (right side) mirrors it"; W1's sector carries no
 * sense): the item's `facing` says it, 1 = from the knight's left to his right, which on the screen is
 * clockwise. Asked of the lead for kit/REQUESTS.md.
 */
export function senseOf(item: WorldItem): Sense {
  return item.facing === -1 ? -1 : 1;
}

/** The arc among those the pieces were bent for that is nearest to the sector's (in degrees). */
export function pieceArc(arcsDeg: readonly number[], halfAngle: number): number {
  const want = (halfAngle * 2) / DEG;
  let best = arcsDeg[0] ?? 0;
  for (const a of arcsDeg) if (Math.abs(a - want) < Math.abs(best - want)) best = a;
  return best;
}

/** The key of the sweep at a share of the cut's life: 1 to `SWING.keys`. */
export function keyAt(t: number): number {
  if (t >= SWING.wholeFrom) return SWING.keys;
  const early = SWING.keys - 1;
  const k = Math.floor((t / SWING.wholeFrom) * early) + 1;
  return k < 1 ? 1 : k > early ? early : k;
}

/** Follow the painted lead through the middle of each key, without
 * snapping the wrist when the trail switches pictures. */
export function sideBladeAt(t: number): number {
  const key = Math.max(0, t * (SWING.keys - 1) / SWING.wholeFrom - .5);
  if (key >= 2) return BLADE_AT[2];
  const i = key < 1 ? 0 : 1;
  return BLADE_AT[i] + (BLADE_AT[i + 1]! - BLADE_AT[i]) * (key - i);
}

/** How bright the cut is at a share of its life: whole, then down to `fadeTo` at its end. */
export function lightAt(t: number): number {
  if (t <= SWING.fadeFrom) return 1;
  const s = (t - SWING.fadeFrom) / (1 - SWING.fadeFrom);
  return s >= 1 ? SWING.fadeTo : 1 - (1 - SWING.fadeTo) * s;
}

/**
 * The painter of a Greatsword's cut. `arcsDeg`: the arcs the pieces were bent for (the data's values of
 * `w_greatsword_arc_deg` and its evolved form). `paintedRadiusL`: the radius the pieces' rim stands for (the
 * pack's part: part.json's setting). `tint`: the colour the piece is laid in, white for the blade's own
 * (the holy line's wings lay the same pieces in gold, mutations.ts); `shares`: how much of it is paint and how
 * much light, the blade's own (`SWING`) where none is said. A piece is laid twice, as paint and then as light, added (`SWING.body`, `SWING.glow`); `vfx_brightness_pct` dims both
 * (game-plan/GAME-PLAN-settings.md l.34). Under the player's `flashing` reduced and off the light is NOT LAID and the paint stays at its strength
 * (l.36; the lead's rulings of Dec 6, 2026, 6:44 and 7:09 PM MT; flare.ts).
 */
export function greatswordCut(book: FrameBook, settings: SettingsOf, arcsDeg: readonly number[], paintedRadiusL: number, tint: number = WHITE, shares: { readonly body: number; readonly glow: number } = SWING): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(item.arc > 0) || !(paintedRadiusL > 0) || arcsDeg.length === 0) return;
    const t = item.t < 0 ? 0 : item.t > 1 ? 1 : item.t;
    const sense = senseOf(item);
    const round = item.arc * 2 >= TURN * SWING.roundFrom;
    const arc = round ? Math.max(...arcsDeg) : pieceArc(arcsDeg, item.arc);
    // The early keys grow the trail before the full crescent is carried round.
    const swept = round ? (t * TURN) / (arc * DEG) : 0;
    const key = round ? (swept >= 1 ? SWING.keys : keyAt(swept * SWING.wholeFrom)) : keyAt(t);
    const name = `${PART}/cut-${arc}-${key}`;
    const f = book(name);
    if (!f && (item.look !== 'greatsword' || item.shape !== 'sector' || item.state !== 'live')) return;
    const scale = item.size / paintedRadiusL;
    const alpha = (round ? 1 : lightAt(t)) * settings(sink).brightness;
    if (alpha <= 0) return;
    // A piece lies about the direction 0 with its tail anticlockwise and its flare clockwise (y down). The other
    // sense is the piece mirrored top to bottom about its middle line, which is the sector's middle line.
    const half = (arc * DEG) / 2;
    let rot = item.angle;
    if (round) {
      if (item.look === 'greatsword' && item.shape === 'sector') {
        // Crimson Oath's sector runs from aim to aim + TURN. Its middle is
        // opposite the aim. Start on the live cut (not its tell), then keep
        // a single sweep even if the independent stick turns mid-circle.
        const start = (item.firstAngle ?? item.angle) - Math.PI;
        const lead = ((BLADE_AT[key - 1] ?? 1) * 2 - 1) * half;
        rot = start + sense * (t * TURN - lead);
      } else {
        rot += sense * (swept >= 1 ? t * TURN - half : half);
      }
    }
    const light = alpha > 1 ? 1 : alpha;
    if (!f) {
      // Every sword key shares one atlas. Bend the separately painted
      // Lance afterimage along the same rim, ending on the live blade.
      const streak = 'fx-lance/after';
      const trail = book(streak);
      if (!trail) return;
      const span = 2 * half * (BLADE_AT[key - 1] ?? 1);
      const count = Math.ceil(span / (20 * DEG));
      const step = span / count;
      const chord = 2 * item.size * Math.sin(step / 2);
      for (let n = 1; n <= count; n++) {
        const edge = rot + sense * (step * n - half);
        sink.picture(streak, item.x + item.size * Math.cos(edge), item.y + item.size * Math.sin(edge),
          chord, sense * item.size * 0.1, edge + sense * (Math.PI - step) / 2, tint,
          light * shares.body, 1, trail.ay, false);
      }
      return;
    }
    const share = flareShare(sink);
    sink.picture(name, item.x, item.y, f.wL * scale, sense * f.hL * scale, rot, tint, paintUnder(light * shares.body, light * shares.glow, share), f.ax, f.ay, false);
    // the light, added: a bright strike flare by the plan, not laid under `flashing` reduced or off (flare.ts), where the paint above is laid at its own strength;
    // with `on` the light at its share and the paint raised by what the light gave up (flare.ts, FLARE)
    if (share > 0) sink.picture(name, item.x, item.y, f.wL * scale, sense * f.hL * scale, rot, tint, light * shares.glow * share, f.ax, f.ay, true);
  };
}
