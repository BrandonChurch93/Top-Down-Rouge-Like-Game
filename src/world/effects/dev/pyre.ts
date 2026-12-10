/**
 * THE PYRE NOVA'S RING OF FLAME: DRAFTS for the sheet (the lead's order of Dec 6, 2026, 12:30 AM MT: "Each on a
 * sheet first with your faults and pick, then built red first"). The dev page alone names these painters;
 * nothing of this file is in the game.
 *
 * The plan (game-plan/BALANCE-weapons.md l.426): "A ring of flame grows from the knight and pushes. Pyre of
 * Kings sends two rings and the second leaves Burn." l.130: "The ring grows from 0.5 L to its last radius
 * between 0.25 and 0.85 s". The sound's words for it (game-plan/sound/cues.tsv l.40): "a widening dry roar of
 * flame that thins and dies as it spreads".
 *
 * The item the scene hands (src/scenes/level/model.ts, shapeInto, a ring): x, y = the knight; size = the band's
 * outer radius on this tick; size2 = its inner radius; t = the share of the ring's growth; value = the slot.
 * It carries no word of which ring of an attack it is: the evolved second ring is painted as the first.
 *
 * NO NEW PICTURE: both drafts lay pieces the pack already keeps.
 *  `pyreBand`: the fire trail's band (assets-src/fx-trail, a band of fire with a white-hot spine, 170 px of it
 *   one L wide by its part.json) laid as chords round the ring, every second one end for end, as wide as the
 *   rule's band, as paint and as light.
 *  `pyreEmbers`: the Fireball's ring of embers (assets-src/fx-fireball, `embers`) scaled so that the middle of
 *   its paint lies on the middle of the rule's band. Shown as tried: its paint is one width for its radius.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import type { FrameBook, SettingsOf } from '../steel';
import { TRAIL_PART } from '../mutations';
import { FIREBALL_PART } from '../open';

export const PYRE_LOOK = 'pyre_nova';
const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** PICKS of the draft's look: shares and counts, none a number of the game. */
export interface PyreWords {
  /** How many chords the ring is laid in: even, so that every second one is end for end and the fire runs on. */
  stamps: number;
  /** A chord's paint is this many times as long as the side of the ring's own polygon: the ends lie over each other. Its light is laid at the side's own length:
   *  light laid twice at a joint stood as a bead on every joint (seen on the first stills of Dec 6, 2026). */
  over: number;
  /** The picture's band is this many times as wide as the rule's band (1: the fire's hot body lies on the band that hits). */
  wide: number;
  /** Of a chord's light, the share laid as paint and the share laid as light. */
  body: number;
  glow: number;
  /** The ring burns whole until this share of its growth and thins to `endTo` of itself on its last tick ("thins and dies as it spreads"). */
  fadeFrom: number;
  endTo: number;
  /** As it thins the fire also draws in to its spine: on the last tick the picture is this share of its own width (1: it only pales). */
  thin: number;
  /** The chords do not thin together: each starts up to this share of the growth after `fadeFrom`, by its place in the ring, so the ring breaks into tongues as it dies.
   *  0: together. TRIED at 0.16 and set aside on the stills of Dec 6, 2026: a chord that pales alone shows its two straight ends. */
  apart: number;
  /** The ring turns by this share of one chord's angle over its growth: the fire's lumps do not ride straight out. */
  turn: number;
  /** The burst at the knight (the Fireball's blast): shown until this share of the growth, at most this strong, this many times the ring's outer radius. 0: none. */
  blastUntil: number;
  blast: number;
  blastSize: number;
}
export const PYRE_WORDS: PyreWords = { stamps: 32, over: 1.06, wide: 1, body: 0.8, glow: 0.55, fadeFrom: 0.7, endTo: 0.5, thin: 0.4, apart: 0, turn: 0.5, blastUntil: 0.3, blast: 0, blastSize: 1.15 };
/** The golden share: a chord's place in the order the ring breaks in (no dice: the same ring breaks the same way on every machine). */
const GOLDEN = (Math.sqrt(5) - 1) / 2;

/**
 * The ring as chords of the fire trail's band. `bandL`: the L one width of the picture's band stands for
 * (`trailBandL()`, the trail's own part.json). `blastRadiusL`: the radius the Fireball's blast is painted for
 * (its part's setting, read by name by whoever names this painter).
 */
export function pyreBand(book: FrameBook, settings: SettingsOf, words: () => PyreWords, bandL: number, blastRadiusL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.endAt !== undefined || item.shape !== 'ring') return;
    const outer = item.size, inner = item.size2 ?? 0, band = outer - inner;
    if (!(band > 0) || !(bandL > 0)) return;
    const f = book(`${TRAIL_PART}/trail`);
    if (!f) return;
    const w = words();
    const { brightness } = settings(sink);
    const t = clamp01(item.t);
    const bright = clamp01(brightness);
    if (bright <= 0) return;
    if (w.blast > 0 && t < w.blastUntil && blastRadiusL > 0) {
      const b = book(`${FIREBALL_PART}/blast`);
      if (b) {
        const k = (outer * w.blastSize) / blastRadiusL, a = w.blast * (1 - t / w.blastUntil) * bright;
        sink.picture(`${FIREBALL_PART}/blast`, item.x, item.y, b.wL * k, b.hL * k, 0, WHITE, a * w.body, b.ax, b.ay, false);
        sink.picture(`${FIREBALL_PART}/blast`, item.x, item.y, b.wL * k, b.hL * k, 0, WHITE, a * w.glow, b.ax, b.ay, true);
      }
    }
    const n = Math.max(4, 2 * Math.round(w.stamps / 2));
    const mid = (outer + inner) / 2;
    const high = f.hL * (band / bandL) * w.wide;
    const side = 2 * mid * Math.tan(Math.PI / n);
    const turn = (w.turn * t * TURN) / n;
    const span = Math.max(1 - w.fadeFrom - w.apart, 1 / 1024);
    for (let i = 0; i < n; i++) {
      const th = turn + (i * TURN) / n;
      const x = item.x + Math.cos(th) * mid, y = item.y + Math.sin(th) * mid;
      const place = (i * GOLDEN) % 1;
      const late = clamp01((t - w.fadeFrom - place * w.apart) / span);
      const alpha = (1 - late * (1 - w.endTo)) * bright;
      const tall = high * (1 - late * (1 - w.thin));
      const flip = i % 2 !== 0 ? -1 : 1;
      sink.picture(`${TRAIL_PART}/trail`, x, y, flip * side * w.over, tall, th + Math.PI / 2, WHITE, alpha * w.body, 0.5, 0.5, false);
      sink.picture(`${TRAIL_PART}/trail`, x, y, flip * side, tall, th + Math.PI / 2, WHITE, alpha * w.glow, 0.5, 0.5, true);
    }
  };
}

/**
 * MEASURED Dec 6, 2026 on assets-src/fx-fireball/pieces/embers.png: the paint (alpha over 0) is 451 px wide, the width the pack keeps of it, and lies
 * from 110 to 234 px of its middle (the ring-mean of its alpha over 8 of 255). Numbers of the picture, not of the game.
 */
export const EMBERS_PAINT = { widePx: 451, fromPx: 110, toPx: 234 } as const;

/** The ring as the Fireball's ring of embers, scaled so that the middle of its paint lies on the middle of the rule's band. */
export function pyreEmbers(book: FrameBook, settings: SettingsOf, words: () => PyreWords): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.endAt !== undefined || item.shape !== 'ring') return;
    const outer = item.size, inner = item.size2 ?? 0;
    if (!(outer > inner)) return;
    const e = book(`${FIREBALL_PART}/embers`);
    if (!e) return;
    const w = words();
    const { brightness } = settings(sink);
    const t = clamp01(item.t);
    const late = clamp01((t - w.fadeFrom) / (1 - w.fadeFrom));
    const alpha = (1 - late * (1 - w.endTo)) * clamp01(brightness);
    const paintMid = (EMBERS_PAINT.fromPx + EMBERS_PAINT.toPx) / 2 / EMBERS_PAINT.widePx;      // of the picture's width
    const wide = (outer + inner) / 2 / paintMid;
    const rot = (w.turn * t * TURN) / Math.max(4, w.stamps);
    sink.picture(`${FIREBALL_PART}/embers`, item.x, item.y, wide, wide * (e.hL / e.wL), rot, WHITE, alpha * w.body, e.ax, e.ay, false);
    sink.picture(`${FIREBALL_PART}/embers`, item.x, item.y, wide, wide * (e.hL / e.wL), rot, WHITE, alpha * w.glow, e.ax, e.ay, true);
  };
}
