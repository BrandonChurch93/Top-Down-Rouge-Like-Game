/**
 * THE FROSTFIRE MAELSTROM'S ICE RING (the fusion of the Pyre Nova and the Frost Horn; the lead's order of Dec 9,
 * 2026, 3:57 AM MT: one weapon at a time, the plan read first, the look built red first, one sha a weapon).
 *
 * The plan: game-plan/BALANCE-weapons.md l.1112 to l.1116: "Keeps from the Pyre: the ring round the knight, push
 * and Burn. From the Horn: Freeze outright. Each cooldown sends an ice ring, then a fire ring 0.6 s later, both
 * growing to 2.9 L in 0.6 s". The sound's words for the ice (game-plan/SOUND.md l.348, W074): "A ring of freezing
 * air leaving the rider on all sides: a hollow cold whoosh ... a wave of fine ice crackling as it spreads". The
 * plan lists no drawn form of either ring.
 *
 * The items the scene hands (src/scenes/level/model.ts, shapeInto, a ring): x, y = the knight; size = the band's
 * outer radius on this tick; size2 = its inner radius; t = the share of the ring's growth; `what` = the rules'
 * word for which ring it is (src/sim/weapons/frostfire_maelstrom.ts on the weapons builder's head: `ice` or
 * `fire`; WeaponShape.what, the lead's fx23 of Dec 9, 2026, 2:33 PM MT). The two rings are one kind of shape,
 * the same band on the same steps, 0.6 s apart: nothing but the word tells them apart, and a ring that says
 * none is drawn by nothing here (weapons.ts, maelstromOf).
 *
 * MY PICKS (Rule 24 (1); each with its reason in work/reports/effects_painter.md), NO TAKE:
 *  1. THE FIRE RING IS THE PYRE'S OWN RING (pyre.ts, untouched; weapons.ts names it): "Keeps from the Pyre: the
 *     ring round the knight". A player who carried the Pyre into the fusion knows it at a look.
 *  2. THE ICE RING IS THE FROST HORN'S OWN FROST: `fx-horn/front-a` and `front-b`, the far part of the Horn's kept
 *     gust laid out straight and cut in two (assets-src/fx-horn, cut_front.py: every pixel keeps its distance
 *     from the fan's point, nothing repainted), laid as chords round the knight with the foot toward him and the
 *     shards pointing the way the ring travels. "From the Horn": the same ice the Horn blows, on all sides.
 *  3. THE FROST'S BODY LIES OVER ALL OF THE BAND THAT HITS, on every step (the Pyre's cure 2: a look narrower
 *     than what hits reads as another thing): the picture is laid so high that the LOWEST chord's body (the rows
 *     at least half painted, MEASURED on the pieces by the cut) reaches from the band's inner edge to its outer
 *     edge; shard tips stand past the outer edge, the soft foot fades toward the knight.
 *  4. MANY SHORT CHORDS, NEVER SQUEEZED OR STRETCHED FAR: the counts step by a half or a third, not by doubles,
 *     and the next count comes in while its chords would be between `squeeze.from` and `squeeze.whole` of the
 *     picture's own length, so that no chord is laid shorter than `from` nor longer than `most` of it and the
 *     ring stands round (16 chords and more once it has left the knight). Two unlike halves in turn, every
 *     second pair end for end, three heights in turn: the same shard does not come round as a pattern.
 *  5. IT GROWS OUT OF THE KNIGHT: on its first steps the foot lies at the knight and the chords stand as a small
 *     burst of frost round him, fainter than whole (`birth`), whole before a quarter of its growth; no pop.
 *  6. IT DOES NOT THIN AS IT SPREADS (the sound's wave "crackling as it spreads" names no dying, as the Pyre's
 *     "thins and dies" does), and it does not vanish on the step the rules let it go: it stays where it ended
 *     and goes out evenly over the time the scene lists it on (pyre.ts, ringLeft), under the fire ring that
 *     starts to grow on that very step.
 *  7. THE GLINT is the same chords laid again as added light, at the side's own length; under `flashing`
 *     reduced or off it is not laid and the paint stays (flare.ts).
 *
 *  8. THE SHATTER (l.1115: "a foe still Frozen when it is hit shatters"; the lead's fx31 of Dec 9, 2026, 8:59 PM
 *     MT: "Your shatter pick YES"): a small burst of the same frost at the foe, on the item the scene lists for
 *     the rules' beat (iceShatter, below). The same two halves, twelve narrow chords round the foe's place with their
 *     shards outward, flying apart and going out with the item's `t`: the ice the foe stood in, broken. No new
 *     picture and no take.
 *
 * Reads the item and the sink's step; changes nothing; no clock of the wall, no dice.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { flareShare, paintUnder } from './flare';
import { HORN_PART } from './open';
import { ringLeft } from './pyre';
import type { FrameBook, SettingsOf } from './steel';
import { FROSTFIRE_MAELSTROM, MAELSTROM_FIRE, MAELSTROM_ICE, MAELSTROM_SHATTER } from './weapons';

/** The fusion's id of the data (src/data, fusions), and the rules' words for which of the look's rings a ring is: weapons.ts holds them, where the look's line reads them. */
export const MAELSTROM_LOOK = FROSTFIRE_MAELSTROM;
export { MAELSTROM_FIRE, MAELSTROM_ICE, MAELSTROM_SHATTER };

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** PICKS of the look: shares and counts of the picture, none a size or a time of the game. */
export const ICE = {
  /** The two halves of the band, in turn round the ring (assets-src/fx-horn/part.json). */
  frames: ['front-a', 'front-b'],
  /** The counts of chords a ring can be laid in: each divides by four, so that the halves in turn and every second pair end for end close round the ring. */
  counts: [8, 12, 16, 24, 32, 48, 64],
  /**
   * `from`: a chord's paint is never shorter than this share of the picture's own length at the height laid.
   * The next count comes in while its chords would be between `from` and `whole`; `most`: no chord is longer
   * than this share (held by tests/world/effects/maelstrom.test.ts over every step of every last radius).
   */
  squeeze: { from: 0.62, whole: 0.7, most: 1.1 },
  /** A chord's paint is this many times as long as the side of the ring's own polygon, at the least: the ends lie over each other. */
  over: 1.06,
  /** And as much longer again as closes the wedge between two chords this share of the way from the foot to the body's top. */
  closed: 0.7,
  /** The chords' heights, in turn round the ring: the wave's edge is shards, not a rail. The highest is the whole. */
  heights: [1, 0.9, 0.95],
  /** The share of a half's length feathered at each end (cut_front.py, FEATHER of HALF; held to pieces/front.json by the test). */
  feather: 28 / 216,
  /** Up from the foot, the shares of the frame's height between which the frost is a body (pieces/front.json: what both halves hold; held by the test). */
  bodyTop: 0.8947,
  bodyFoot: 0.0947,
  /** Of the ring's strength, the share laid as paint and the share laid as light. */
  body: 0.9,
  glow: 0.3,
  /** The ring comes up while its outer radius is between these shares of the picture's height as laid. */
  birth: { from: 0.4, whole: 1.4 },
} as const;

const gust = ICE.frames.map(n => `${HORN_PART}/${n}`);
const crystals = ['body-ice/row', 'body-ice/cluster-3'];

// Resolve the pair on each draw. A restored cast can cross the Horn's
// retry, but never alternate missing and loaded halves around one ring.
function frostFront(book: FrameBook) {
  const a = book(gust[0]!), b = book(gust[1]!);
  if (a && b) return { names: gust, a, b };
  const row = book(crystals[0]!), cluster = book(crystals[1]!);
  return row && cluster ? { names: crystals, a: row, b: cluster } : null;
}

/** The painter of the ice ring: a ring of the rules, its band from `size2` to `size` round the knight. */
export function iceRing(book: FrameBook, settings: SettingsOf): WorldPainter {
  const LOWEST = Math.min(...ICE.heights);
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'ring') return;
    const outer = item.size, inner = item.size2 ?? 0, band = outer - inner;
    if (!(band > 0)) return;
    const front = frostFront(book);
    if (!front) return;
    const { names, a: f } = front;
    // The crystal cuts have solid feet and no feathered halo. Keep the
    // clear centre open rather than pressing their bases into it.
    const solid = names === crystals;
    const top = solid ? 1 : ICE.bodyTop, base = solid ? 0 : ICE.bodyFoot;
    const left = ringLeft(item, sink);
    if (!(left > 0)) return;
    const bright = clamp01(settings(sink).brightness);
    if (bright <= 0) return;
    // the picture as laid for the band that hits: so high that the lowest chord's body reaches from the band's inner edge to its outer edge
    const high = band / (top * LOWEST - base);
    const own = (f.wL / f.hL) * high;
    // the foot: the body's foot of the whole chord on the band's inner edge, and never behind the knight
    const foot = Math.max(0, inner - base * high);
    // the lowest chord's body still reaches the outer edge where the foot was held at the knight
    const least = (outer - foot) / top;
    const born = clamp01((outer / high - ICE.birth.from) / (ICE.birth.whole - ICE.birth.from));
    const strength = born * left * bright * (solid ? .7 : 1);
    if (!(strength > 0)) return;
    const lightShare = flareShare(sink);
    const whole = solid ? 1 : 1 / (1 - ICE.feather);
    const reach = top * high;
    // a chord's paint over its side: the ends lie over each other, and the wedge between two chords is closed out in the frost
    const over = ICE.over * (foot > 0 ? Math.min(1 + (ICE.closed * reach) / foot, 2) : 2) * whole;
    const shortest = own * ICE.squeeze.from;
    const sideOf = (n: number): number => 2 * foot * Math.tan(Math.PI / n);
    // how much of the ring each count carries: the first all of it, the next as its chords come to be whole; a count goes out as the next comes in
    const up = ICE.counts.map((n, c) => (c === 0 ? 1 : clamp01(((sideOf(n) * over) / own - ICE.squeeze.from) / (ICE.squeeze.whole - ICE.squeeze.from))));
    for (let c = 0; c < ICE.counts.length; c++) {
      const share = (up[c] ?? 0) - (up[c + 1] ?? 0);
      if (!(share > 0)) continue;
      const n = ICE.counts[c]!;
      const side = sideOf(n), long = Math.max(side * over, shortest);
      const alpha = share * strength;
      for (let i = 0; i < n; i++) {
        const th = (i * TURN) / n;
        const x = item.x + Math.cos(th) * foot, y = item.y + Math.sin(th) * foot;
        const name = names[i % 2]!, fr = i % 2 === 0 ? f : front.b;
        const flip = Math.floor(i / 2) % 2 === 0 ? 1 : -1;
        const tall = Math.max(high * ICE.heights[i % ICE.heights.length]!, least);
        // the picture's length along the ring, its upper side (the shards) away from the knight
        sink.picture(name, x, y, flip * long, tall, th + Math.PI / 2, WHITE, paintUnder(alpha * ICE.body, alpha * ICE.glow, lightShare), fr.ax, fr.ay, false);
        // the glint: the halves of two feathered ends meet on the joint and add up to one light along the ring
        // (not laid under `flashing` reduced or off: flare.ts; the paint above closes the ring by itself)
        // (with `on` at its share, the paint above raised by what it gave up: flare.ts, FLARE)
        if (lightShare > 0) sink.picture(name, x, y, flip * Math.min(Math.max(side * whole, shortest), long), tall, th + Math.PI / 2, WHITE, alpha * ICE.glow * lightShare, fr.ax, fr.ay, true);
      }
    }
  };
}

/**
 * PICKS of the shatter's burst: counts and shares, none a size or a time of the game. Its lengths are shares of
 * the overhead status mark's size, read by name by whoever names the painter (`status_icon_L`,
 * game-plan/BALANCE-feel.md, the row "Overhead enemy status icon"): the Freeze that breaks is shown by that mark,
 * and a burst a little over twice its size stays the foe's own and is no ring of the weapon.
 */
export const SHATTER = {
  /** The chords round the foe at equal turns: the two halves in turn, every second pair end for end. Many and narrow: fewer and wider stood as a cog of blocks round the foe (my own look of Dec 9, 2026, 10:10 PM MT). */
  chords: 12,
  /** A chord is laid this share of its own shape's length: spikes, and never wider than its own shape (the lowest chord stands at `narrow / low` of it). */
  narrow: 0.7,
  /** The feet of the chords stand this many status marks from the foe's place at the first picture ... */
  from: 0.1,
  /** ... and fly out toward this many, fast at first and slowing (never reached: the burst is gone at its end). */
  to: 1,
  /** The highest chord's height, in status marks ... */
  tall: 1.25,
  /** ... and the lowest's share of it: each chord's height stands between the two by the golden share of its place, so the burst's edge is ragged and repeats on no side (three heights in turn stood as a square). */
  low: 0.72,
  /** No shard's tip stands further from the foe than this many status marks (`to` and `tall` together, and the hair the pack's anchor lies under the picture's foot). */
  most: 2.3,
  /** Whole until this share of the item's life, then going out evenly to nothing at its end. */
  fadeFrom: 0.3,
  /** The added light goes out evenly from the first picture and is gone at this share of the life: a glint as the ice breaks, the shards after it are paint. */
  glintGone: 0.5,
} as const;
/** What turns one burst against the next (the golden share of a turn for each next id): two shatters side by side are not one pattern. */
const APART = 0.6180339887498949;

/**
 * The painter of the shatter: the scene's item (src/scenes/level/kinds.ts, MAELSTROM_SHATTER: a circle of no
 * size at the beat's place, `t` the share of its life gone by the scene's own clock, an id of its own).
 * `iconL` is the status mark's size in L, by name from the data.
 */
export function iceShatter(book: FrameBook, settings: SettingsOf, iconL: number, clipShare = 1): WorldPainter {
  // Every frozen foe uses the same ragged pattern. Only its rotation and
  // expansion change, so rotate these unit offsets once per burst.
  const shards = Array.from({ length: SHATTER.chords }, (_, i) => {
    const angle = (i * TURN) / SHATTER.chords;
    return {
      angle, dx: Math.cos(angle), dy: Math.sin(angle),
      flip: i % 4 < 2 ? 1 : -1,
      height: SHATTER.low + (1 - SHATTER.low) * ((i * APART) % 1),
    };
  });
  return (item: WorldItem, sink: WorldSink): void => {
    const death = item.kind === 'burst' && item.what === 'frost';
    if (!death && (item.shape !== 'circle' || item.state !== MAELSTROM_SHATTER)) return;
    const t = Math.max(0, item.t ?? 0) / clipShare;
    if (!(t < 1)) return;
    const bright = clamp01(settings(sink).brightness);
    if (bright <= 0) return;
    const front = frostFront(book);
    if (!front) return;
    const { names, a: f, b: second } = front;
    const left = 1 - clamp01((t - SHATTER.fadeFrom) / (1 - SHATTER.fadeFrom));
    if (!(left > 0)) return;
    // flying apart: fast at first, slowing
    const out = 1 - (1 - t) * (1 - t);
    const r = (SHATTER.from + (SHATTER.to - SHATTER.from) * out) * iconL;
    // never larger than the pack holds the halves
    const high = Math.min(SHATTER.tall * iconL, f.hL);
    const long = (f.wL / f.hL) * high * SHATTER.narrow;
    const turn = (((item.id * APART) % 1) + 1) % 1 * TURN;
    const lightShare = flareShare(sink);
    const glint = lightShare > 0 ? ICE.glow * (1 - clamp01(t / SHATTER.glintGone)) * bright : 0;
    const body = paintUnder(left * bright * ICE.body, glint, lightShare);
    const glow = glint * lightShare;
    const u = Math.cos(turn) * r, v = Math.sin(turn) * r;
    for (let i = 0; i < shards.length; i++) {
      const { angle, dx, dy, flip, height } = shards[i]!;
      const name = names[i % 2]!;
      const x = item.x + (dx * u - dy * v), y = item.y + (dy * u + dx * v);
      const fr = i % 2 === 0 ? f : second;
      const tall = high * height, rotation = turn + angle + Math.PI / 2;
      // the picture's foot toward the foe, its upper side (the shards) away from it: as the ring's chords stand to the knight
      sink.picture(name, x, y, flip * long, tall, rotation, WHITE, body, fr.ax, fr.ay, false);
      // (not laid under `flashing` reduced or off: flare.ts; the paint above stays as it is there; with `on` the glint at its share and the paint raised by what it gave up)
      if (glint > 0) sink.picture(name, x, y, flip * long, tall, rotation, WHITE, glow, fr.ax, fr.ay, true);
    }
  };
}
