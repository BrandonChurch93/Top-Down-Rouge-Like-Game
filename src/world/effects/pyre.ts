/**
 * THE PYRE NOVA'S RING OF FLAME (the lead's order of Dec 6, 2026, 12:30 AM MT: "Each on a sheet first with your
 * faults and pick, then built red first"; the sheet: assets-src/fx-pyre/proof, mailed Dec 6, 2026, 1:34 AM MT).
 *
 * The plan: game-plan/GAME-PLAN-catalogue.md l.21: "An expanding ring of orange fire."
 * game-plan/BALANCE-weapons.md l.426: "A ring of flame grows from the knight and pushes. Pyre of Kings sends
 * two rings and the second leaves Burn." l.130: "The ring grows from 0.5 L to its last radius between 0.25 and
 * 0.85 s". The sound's words for it (game-plan/sound/cues.tsv l.40): "a widening dry roar of flame that thins
 * and dies as it spreads".
 *
 * The item the scene hands (src/scenes/level/model.ts, shapeInto, a ring): x, y = the knight; size = the band's
 * outer radius on this tick; size2 = its inner radius; t = the share of the ring's growth. It carries no word
 * of which ring of an attack it is: the evolved second ring is painted as the first until it does (asked of
 * the lead for kit/REQUESTS.md on Dec 6, 2026, 1:34 AM MT).
 *
 * NO NEW PICTURE. The ring is the fire trail's band (assets-src/fx-trail: a band of fire with a white-hot
 * spine) laid as chords on the middle of the band that hits, every second one end for end, as wide as the
 * rule's band, as paint and as light. The three cures of the sheet's faults:
 *  1. THE COUNT OF CHORDS DOUBLES AS THE RING GROWS (the sheet's fault 2, "stretched or smeared surface": one
 *     count for the whole growth squeezed the fire's lumps to a fifth of their length in the first steps). A
 *     count is laid only while its chords keep `squeeze.from` of the picture's own length; at the birth, where
 *     no count does, the Fireball's ring of embers stands for the ring. And a chord's paint is as much longer
 *     than its side as closes the wedge between two chords out in the fringe: sixteen chords laid at their
 *     side's length stood as a cog on the first stills of the build (Dec 6, 2026, 1:48 AM MT).
 *  2. THE THINNING STOPS AT THE BAND'S WIDTH (fault 4, "one thing reads as another": on the last steps the
 *     draft painted 22 px of a band of 53 px that still hit): the paint is never thinner than the band that hits.
 *  3. EVERY SECOND CHORD IS A LITTLE NARROWER (fault 3, "flat or plastic material": an even hoop): the ring's
 *     edge is tongues, not a rail.
 * And the ring does not vanish on the step the rules let it go (fault 5, "flicker or pop"): it stays where it
 * ended and goes out evenly over the time the scene lists it on, read from the item (`keptUntil`,
 * kit/REQUESTS.md R94): on the last tick it is listed it still shows, a step from nothing.
 * TRIED AND SET ASIDE on the first stills of the build: the Fireball's embers as a wake behind the ring. At the
 * last radius they are magnified past their own size and read as pools of burning ground inside the ring
 * (kit/FAULTS.md: "one thing reads as another", "blurry where it should be sharp"); the first ring leaves
 * nothing on the ground by the plan's words.
 *
 * Reads the item and the sink's step; changes nothing; no clock of the wall, no dice.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { TRAIL_PART } from './mutations';
import { FIREBALL_PART } from './open';
import type { FrameBook, SettingsOf } from './steel';
import { lightLeft } from './weapons';

/** The weapon's id of the data (src/data, weapons). */
export const PYRE_LOOK = 'pyre_nova';
const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** PICKS of the look: shares and counts of the picture, none a size or a time of the game. */
export const PYRE = {
  /** The counts of chords a ring can be laid in, each twice the one before: even, so that every second chord is end for end and the fire runs on. */
  counts: [16, 32, 64],
  /**
   * A count comes in while its chords' paint is between `from` and `whole` of the picture's own length (at the
   * width laid), and the count before it goes out as it does. PICK: `from` is where the trail's lumps still
   * read as flame on the sheet's stills (the draft's 32 chords at 0.43 of their length two thirds of the way
   * out read as flame; at 0.28 a third of the way out they stood as bristles).
   */
  squeeze: { from: 0.42, whole: 0.52 },
  /** A chord's paint is this many times as long as the side of the ring's own polygon, at the least: the ends lie over each other. Its light is laid at the side's own length: light laid twice at a joint stood as a bead on every joint (the first stills of the sheet). */
  over: 1.06,
  /** And as much longer again as closes the wedge between two chords this share of the way from the spine to the frame's edge. */
  closed: 0.7,
  /** Every second chord is this share as wide as its neighbours. */
  narrow: 0.88,
  /** Of the ring's strength, the share laid as paint and the share laid as light. */
  body: 0.8,
  glow: 0.55,
  /**
   * "thins and dies as it spreads" (cues.tsv l.40): the ring burns whole until `from` of its growth and on its
   * last step is `to` of its own width and `strength` of its own strength. `to` is held by
   * tests/world/effects/pyre.test.ts: the narrower chord's paint is still the band that hits.
   */
  thin: { from: 0.7, to: 0.7, strength: 0.6 },
  /** The ring turns by this share of one chord's angle over its growth: the fire's lumps do not ride straight out. */
  turn: 0.5,
  /**
   * The Fireball's ring of embers (assets-src/fx-fireball, `embers`). `midOfPart`, `toOfPart`: where its paint
   * lies as shares of its part's own radius, MEASURED on the piece by assets-src/fx-pyre/embers_read.py
   * (embers-ring.json; held to it by the test). At the birth it is laid with the middle of its paint on the
   * middle of the band that hits.
   */
  embers: { midOfPart: 0.86 },
} as const;

/**
 * What is left of a ring's light: 1 while the rules list it. Once they let it go it falls evenly to nothing over
 * the time the scene lists it on, whichever length that is (src/contracts/world.ts, `keptUntil`: "a painter
 * reads a kept shape's life from the item and knows no length of the scene's"): a step down on the first kept
 * tick, a step from nothing on the last. A scene that names no `keptUntil`: the weapons' common (weapons.ts,
 * lightLeft). MEASURED on the first stills of the build: by lightLeft alone the ring stood at two thirds of its
 * light on the last tick the scene listed it, and popped.
 */
export function ringLeft(item: WorldItem, sink: Pick<WorldSink, 'now'>): number {
  if (item.endAt === undefined) return 1;
  if (item.keptUntil === undefined) return lightLeft(item, sink);
  const now = sink.now ?? item.endAt;
  if (now > item.keptUntil) return 0;
  return clamp01(1 - (now - item.endAt) / (item.keptUntil - item.endAt + 1));
}

/**
 * The painter of the ring. `bandL`: the L one width of the trail's band stands for in its picture
 * (index.ts, trailBandL: the trail's own part.json). `embersPartL`: the radius the Fireball's part is cut for
 * (its part's setting, read by name by whoever names this painter).
 */
export function pyreRing(book: FrameBook, settings: SettingsOf, bandL: number, embersPartL: number): WorldPainter {
  const BAND = `${TRAIL_PART}/trail`, EMBERS = `${FIREBALL_PART}/embers`;
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'ring') return;
    const outer = item.size, inner = item.size2 ?? 0, band = outer - inner;
    if (!(band > 0) || !(bandL > 0)) return;
    const f = book(BAND);
    if (!f) return;
    const left = ringLeft(item, sink);
    if (!(left > 0)) return;
    const bright = clamp01(settings(sink).brightness);
    if (bright <= 0) return;
    const t = clamp01(item.t);
    const mid = (outer + inner) / 2;
    const late = clamp01((t - PYRE.thin.from) / (1 - PYRE.thin.from));
    // the ring's strength on this step: whole, thinned as it spreads, and what is left of its light once the rules let it go
    const strength = (1 - late * (1 - PYRE.thin.strength)) * left * bright;
    const e = embersPartL > 0 ? book(EMBERS) : null;
    const high = f.hL * (band / bandL) * (1 - late * (1 - PYRE.thin.to));
    // a chord's paint over its side: the ends lie over each other, and the wedge between two chords is closed out in the fringe
    const over = PYRE.over * (1 + (PYRE.closed * high) / 2 / mid);
    // how whole each count's chords are on this step: 0 squeezed past the pick, 1 whole
    const own = f.wL * (band / bandL);
    const up = PYRE.counts.map((n) => clamp01(((2 * mid * Math.tan(Math.PI / n) * over) / own - PYRE.squeeze.from) / (PYRE.squeeze.whole - PYRE.squeeze.from)));
    // the birth: what no count carries yet is the embers' ring, the middle of its paint on the middle of the band
    const born = (1 - (up[0] ?? 0)) * strength;
    if (e && born > 0) {
      const k = mid / (PYRE.embers.midOfPart * embersPartL);
      sink.picture(EMBERS, item.x, item.y, e.wL * k, e.hL * k, 0, WHITE, born * PYRE.body, e.ax, e.ay, false);
      sink.picture(EMBERS, item.x, item.y, e.wL * k, e.hL * k, 0, WHITE, born * PYRE.glow, e.ax, e.ay, true);
    }
    for (let c = 0; c < PYRE.counts.length; c++) {
      // a count goes out as the next comes in: the shares of the birth and of all counts are one whole
      const share = (up[c] ?? 0) - (up[c + 1] ?? 0);
      if (!(share > 0)) continue;
      const n = PYRE.counts[c]!;
      const side = 2 * mid * Math.tan(Math.PI / n);
      const turn = (PYRE.turn * t * TURN) / n;
      const alpha = share * strength;
      for (let i = 0; i < n; i++) {
        const th = turn + (i * TURN) / n;
        const x = item.x + Math.cos(th) * mid, y = item.y + Math.sin(th) * mid;
        const odd = i % 2 !== 0;
        const flip = odd ? -1 : 1, tall = odd ? high * PYRE.narrow : high;
        sink.picture(BAND, x, y, flip * side * over, tall, th + Math.PI / 2, WHITE, alpha * PYRE.body, f.ax, f.ay, false);
        sink.picture(BAND, x, y, flip * side, tall, th + Math.PI / 2, WHITE, alpha * PYRE.glow, f.ax, f.ay, true);
      }
    }
  };
}
