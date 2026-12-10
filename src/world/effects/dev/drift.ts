// THE CENSER'S CURLS, EACH LAID BY ITSELF: THE OFFERS OF ONE SHEET, NOTHING OF IT IN THE GAME (the lead's order of Dec 8, 2026,
// 2:32 PM MT: "on the grass of level 1 the eight curls, all alike, evenly spaced and turning together, read as a wreath that
// turns and not as smoke that drifts ... ONE sheet first, nothing built: the game as it is beside two or three offers in which
// the curls differ (in size, in strength, in where they stand on the ring, or by a slow drift) ... The setting of 0.45 and the
// cap stay as they are."). The game's painter (open.ts, censerSmoke) is not touched; the dev page lays this one in its place
// where a still's job asks for it (dev.ts, censerDrift).
//
// The game lays ONE frame, the eight curls round one circle, and turns it. Here each curl is a frame of its own, cut out of that
// very frame by script into a copy of the pack (assets-src/fx-censer/drift_pack.py: the game's own pixels at the game's own size;
// the frame's anchor is the curl's FAR END, the painted px farthest from the ring's middle). What the script measured of each
// curl is handed in (`DriftCurl`): where its far end lies from the ring's middle and how far its paint spans round the middle to
// either side of that end.
//
// WHAT STAYS IN EVERY OFFER, by the way it is laid: every curl's far end lies where the game lays it from the knight (the smoke
// draws the reach: open.ts, CENSER.endsFrom); a curl laid smaller is shrunk TOWARD its far end, so it comes no nearer the knight
// and reaches no further out; no curl is laid at more than the game's strength (the Censer's own setting by `under`, handed in);
// no two curls touch (each moves only in the clear between its neighbours, less `clearDeg`), so no place of the floor takes the
// smoke twice. Everything that moves moves by `sink.now`, the tick of the rules.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { CENSER } from '../open';
import type { FrameBook, SettingsOf } from '../steel';

const DEG = Math.PI / 180;
const TURN = Math.PI * 2;
const WHITE = 0xffffff;

/** A curl as drift_pack.py measured it on the pack's frame (assets-src/fx-censer/drift-curls.json). */
export interface DriftCurl {
  /** Its frame in the copy of the pack; the frame's anchor is the curl's far end. */
  readonly frame: string;
  /** Where its far end lies from the ring's middle, in L of the part (at the radius the part is sized by), the ring unturned. */
  readonly endX: number;
  readonly endY: number;
  /** How far its paint spans round the ring's middle to either side of its far end, in degrees (`lowDeg` is under nought). */
  readonly lowDeg: number;
  readonly highDeg: number;
}

/**
 * WHICH OFFER: 0 the eight curls laid as the game lays its one frame (the proof of the pieces: no offer, it is on no sheet);
 * 1 unlike in size and strength; 2 that, and unlike in where they stand on the ring; 3 that, and a slow drift.
 */
export type DriftOffer = 0 | 1 | 2 | 3;

// PICKS of the offers, a curl each in the order of the frames (round the ring from the upper left): shares, degrees and counts of
// the Censer's ticks of damage. None is a number of the game.
export const CENSER_DRIFT = {
  // A FIRST SET WAS THROWN AWAY ON A LOOK (Dec 8): sizes down to 0.58, strengths down to 0.6 and a thin end of 0.55 left the weakest curls all but unseen on
  // the grass at the Censer's setting, and the ring read as broken off, not as smoke.
  /** OFFERS 1 TO 3. Each curl's size as a share of its painted size: no two neighbours alike, and no big-small-big pattern round the ring. */
  size: [1, 0.7, 0.78, 0.94, 0.66, 0.86, 1, 0.74],
  /** OFFERS 1 TO 3. Each curl's strength as a share of the game's (never over it). Not in step with the sizes: a small curl may be strong. */
  strength: [1, 0.82, 0.7, 0.92, 0.76, 1, 0.72, 0.88],
  /** OFFERS 2 AND 3. Each curl moved round the ring from where the take has it, in degrees: twos and threes that stand close, wider clear between them. */
  placeDeg: [0, -5, 4, -2, 6, -6, 0, 4],
  /** No two curls come nearer each other round the ring than this, in degrees of clear floor between their paint. */
  clearDeg: 2,
  /** OFFER 3. The ring turns at this share of the game's turn: slow enough that each curl's own sway is seen against it. */
  turnShare: 0.25,
  /** OFFER 3. Each curl sways round the ring to either side of its place by at most this, in degrees, and by no more than the clear to its neighbour lets it. */
  swayDeg: 9,
  /** OFFER 3. One sway of each curl, forth and back, in the Censer's ticks of damage: unlike, so that the eight never come back to one picture soon. */
  swayTicks: [5, 7, 6, 9, 5.5, 8, 6.5, 7.5],
  /** OFFER 3. Each curl swells and thins by a beat of its own, in the Censer's ticks of damage. */
  breathTicks: [4, 6.5, 5, 7.5, 4.5, 6, 8, 5.5],
  /** OFFER 3. At the thin end of its beat a curl is this share of its own size, and this share of its own strength. */
  thinSize: 0.85,
  thinStrength: 0.72,
  /** OFFER 3. Where each curl's two beats stand at tick nought, as a share of a beat a curl: the golden share, so that no two begin together. */
  stagger: 0.381966,
} as const;

/** The span of a curl's paint to one side of its far end when it is laid at `size` of its painted size (shrunk toward that end), in degrees: never under the true one. */
export function spanAt(deg: number, size: number): number {
  return Math.atan(size * Math.tan(deg * DEG)) / DEG;
}

/**
 * How far each curl may move from its place toward the curl before it and toward the curl after it, in degrees: half the clear
 * between the two at their places and sizes, less half of `clearDeg`, and never more than `most`; nought where they stand that close.
 */
export function roomOf(curls: readonly DriftCurl[], offer: DriftOffer, most: number): { before: number; after: number }[] {
  const n = curls.length;
  const at = (i: number): number => Math.atan2(curls[i]!.endY, curls[i]!.endX) / DEG + (offer >= 2 ? CENSER_DRIFT.placeDeg[i] ?? 0 : 0);
  const size = (i: number): number => (offer >= 1 ? CENSER_DRIFT.size[i] ?? 1 : 1);
  const clear = (i: number): number => {
    // the clear floor between curl i and the curl after it, round the ring
    const j = (i + 1) % n;
    const from = at(i) + spanAt(curls[i]!.highDeg, size(i)), to = at(j) + spanAt(curls[j]!.lowDeg, size(j));
    return (((to - from) % 360) + 360) % 360;
  };
  const half = (c: number): number => Math.max(0, Math.min(most, (c - CENSER_DRIFT.clearDeg) / 2));
  return curls.map((_, i) => ({ before: half(clear((i - 1 + n) % n)), after: half(clear(i)) }));
}

/** What the painter lays of one curl at a tick: its place's turn round the ring from the take's (radians), its size and its strength as shares. */
export function curlAt(curls: readonly DriftCurl[], offer: DriftOffer, i: number, now: number, turnTicks: number, tickTicks: number): { turn: number; size: number; strength: number } {
  const D = CENSER_DRIFT;
  const ring = turnTicks > 0 ? (now / turnTicks) * TURN * (offer === 3 ? D.turnShare : 1) : 0;
  if (offer === 0) return { turn: ring, size: 1, strength: 1 };
  const size = D.size[i] ?? 1, strength = D.strength[i] ?? 1;
  const place = offer >= 2 ? (D.placeDeg[i] ?? 0) * DEG : 0;
  if (offer < 3 || !(tickTicks > 0)) return { turn: ring + place, size, strength };
  const room = roomOf(curls, offer, D.swayDeg)[i]!;
  const beat = (ticks: number): number => Math.sin(TURN * (now / (ticks * tickTicks) + i * D.stagger));
  // between `before` back and `after` on: its middle and its half width
  const sway = ((room.after - room.before) / 2 + ((room.after + room.before) / 2) * beat(D.swayTicks[i] ?? 1)) * DEG;
  const full = 0.5 + 0.5 * beat(D.breathTicks[i] ?? 1);
  return { turn: ring + place + sway, size: size * (D.thinSize + (1 - D.thinSize) * full), strength: strength * (D.thinStrength + (1 - D.thinStrength) * full) };
}

/**
 * The Censer's smoke as eight curls laid one by one. It reads what the game's painter reads (open.ts, censerSmoke): x, y the
 * circle's middle, size its radius; `radiusL` the radius the part is sized by, `turnTicks` the ticks in which the game's smoke
 * turns once, `mostAlpha` the Censer's own setting; and `tickTicks`, the ticks of the rules between two ticks of its damage
 * (the offers' beats are counted in them). Each curl ONCE, as paint.
 */
export function censerDrift(book: FrameBook, settings: SettingsOf, radiusL: number, turnTicks: number, tickTicks: number, mostAlpha: number, curls: readonly DriftCurl[], offer: DriftOffer): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const { brightness } = settings(sink);
    const k = item.size / radiusL;
    const most = mostAlpha < 0 ? 0 : mostAlpha > 1 ? 1 : mostAlpha;
    const game = most * CENSER.under * CENSER.rest * (brightness > 1 ? 1 : brightness);
    if (game <= 0) return;
    const now = sink.now ?? 0;
    curls.forEach((curl, i) => {
      const f = book(curl.frame);
      if (!f) return;
      const c = curlAt(curls, offer, i, now, turnTicks, tickTicks);
      const cos = Math.cos(c.turn), sin = Math.sin(c.turn);
      // the far end where the game's one frame, turned so far, has it; the curl shrunk toward it (the frame's anchor)
      const x = item.x + (curl.endX * cos - curl.endY * sin) * k, y = item.y + (curl.endX * sin + curl.endY * cos) * k;
      sink.picture(curl.frame, x, y, f.wL * k * c.size, f.hL * k * c.size, c.turn, WHITE, game * Math.min(1, c.strength), f.ax, f.ay, false);
    });
  };
}
