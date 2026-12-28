// THE RUNNER'S KNIVES ON THEIR LEG FROM THE HAND TO THE ROOT, AND THE CAMP LOOTER'S STRAY COINS (the lead's mails of
// Dec 5, 2026: 2:30 PM MT, "the Camp Looters stray coins are an effect, yours to paint, not keys of his body ... a
// shot drawn outside a hazard gets its leg from the hand to the root drawn by you"; RULED at 3:14 PM MT on the two
// draft sheets: "(1) YES, the legs length is the cards Strike time, 15 ticks, spent as the last ticks of the tell.
// (2) YES, the look both (the piece with its streak) ... (3) YES, the hand is his place on the legs first tick. (4)
// THE QUARREL STANDS IN for the build ... (5) THE STRAY COINS: YES as drawn, no take, four a burst, the size and the
// life as they are"; 3:36 PM MT: "the scene lists the coin_stray item BEFORE the gems").
//
// THE PLAN:
//   game-plan/ENEMIES-rosters.md l.117 (the Camp Looter): "bolts away in frantic Sprint zigzags, dropping stray coins".
//   The Runner's Knife Flick, kit card R2 (src/sim/boss/runner.ts, startFlick): three lines locked on the tell's first
//   tick from ONE root, the Fox flees on through the tell, the knives fly at the release (the boss roles' builder's
//   mail of 2:43 PM MT: "the ROOT is (x0, y0), one point for all three"; "the leg ENDS BY THE RELEASE (liveAt), in the
//   wind-up's last ticks"; "the leg has none [no breadth] by the rules (it hurts nothing; no hazard)").
//
// A STAND-IN, SAID: the knife on its leg is the painted QUARREL the pack holds (fx-quarrel/quarrel, what flies in
// the lane today) WITHOUT the shot's two lines (the lines say "this hurts"; the leg hurts nothing). A thrown knife
// of its own is a take the lead has given leave for once the leg is green. The coin is the code's own paint in
// three colours read off land 1's own coin (props-la1/coin): NO TAKE.
//
// THE TWO LOOKS are the scene's from its T50 on (kit/REQUESTS.md): on a tree before it no item carries them and
// the lines answer nothing. WHERE A STRAY COIN LIES AMONG THE OTHER THINGS is the scene's list's order, not this
// file's: under gems, coins, pickups, chests and bodies (tests/world/effects/strays-order.test.ts).
//
// The numbers of the game (a body's radius, the knife's breadth, the flight's height, how many knives) come in the
// scene's item or are read by name from src/data in index.ts: none is typed here. What stands in COIN and LEG is
// the LOOK alone: shares, each a PICK of the sheets, marked. Nothing here reads a clock or a random number: a
// coin's own turn and throw come of its id, its place of the share `t` the item says.
import type { WorldSink } from '../../contracts/world';
import { edgeAndShadow } from '../bodies/plan';
import { flickMissile, flightBody, flightShape } from './boss-flight';
import type { FrameBook } from './steel';

const TURN = Math.PI * 2;
const WHITE = 0xffffff;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** A share in [0, 1) of an id and a salt, the same in every picture (no random number). */
function shareOf(id: number, salt: number): number {
  let h = (Math.imul(id | 0, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12;
  return (h >>> 0) / 0x100000000;
}

// ---------------------------------------------------------------------------------------------------
// THE STRAY COIN

/** What the scene's item of one stray coin says: its id, the Looter's ground point at the drop, his radius, his way at the drop, the share of the coin's life spent. */
export interface StrayCoin { id: number; x: number; y: number; size: number; angle: number; t: number }

export const COIN = {
  /** C1: one coin's breadth, of the Looter's body radius (smaller than one coin of land 1's pickup pile, so a stray coin is never taken for gold to fetch). */
  across: 0.34,
  /** C2: a coin lying on the ground is this flat (its height of its breadth), as the coins of the pickup's pile lie. */
  flat: 0.55,
  /** C3: it leaves the chest's open top: this many of his radii over the ground and this many behind his ground point (the bodies' builder, 2:41 PM: "the open top of the chest on his back"; read by my eye off his approved figure, 0.70 L tall; his measured point is owed by him in marks.json). */
  up: 2.4, startBack: 0.5,
  /** C4: it lands this many of his radii BEHIND his ground point (never before his feet: the bodies' builder's ask), the least and the most by its id. */
  back: [1.3, 2.3] as const,
  /** C5: and this many of his radii to either side of his way, by its id. */
  side: 0.5,
  /** C6: the shares of its life: it falls until `land`, skips once until `rest` (to `skip` of the first height, `skipBack` of the throw farther), lies, and goes from `fade` on. */
  land: 0.28, rest: 0.46, skip: 0.22, skipBack: 0.25, fade: 0.72,
  /** C7: whole turns of its face while it is in the air, the least and the most by its id; its face is never thinner than `thin` of its breadth. */
  turns: [1.5, 2.5] as const, thin: 0.3,
  /** C8: the three colours, read off land 1's own coin (props-la1/coin: the mean of its darkest shades, of its middle, of its palest tenth; MEASURED by a script on Dec 5, 2026, no number of the game). */
  shade: 0x894c06, gold: 0xd38a13, pale: 0xfcdc4f,
  /** C9: the glint: a disc of this share of the coin, this far toward the upper left. */
  glint: 0.42, glintOff: 0.22,
  /** C11: coins a Sprint burst (one at its first tick, the others evenly after it), and a coin's life in bursts. No figure of the plan: the QUESTION of the sheet. */
  aBurst: 4, lifeOfBurst: 1.5,
  /** C10: its shadow on the ground while it is in the air: this share of the bodies' contact shadow's paint. */
  shadow: 0.6,
};

/** The ticks a stray coin is listed for, of the ticks of the Looter's Sprint burst (the data's `plunderer_burst_s`, handed in). */
export function coinLifeTicks(burstTicks: number): number { return Math.max(1, Math.round(burstTicks * COIN.lifeOfBurst)); }
/** The ticks of a burst (0 its first) on which a coin is dropped. */
export function coinDropTicks(burstTicks: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < COIN.aBurst; i++) out.push(Math.round((i * burstTicks) / COIN.aBurst));
  return out;
}

/** Where a stray coin is in the picture of its share `t`: its ground point, its height, how wide and how tall its face is drawn (in L), its opacity. */
export function coinAt(c: StrayCoin): { x: number; y: number; height: number; w: number; h: number; alpha: number; lying: boolean } {
  const t = clamp01(c.t);
  const back = c.size * mix(COIN.back[0], COIN.back[1], shareOf(c.id, 1));
  const side = c.size * COIN.side * (shareOf(c.id, 2) * 2 - 1);
  const cos = Math.cos(c.angle), sin = Math.sin(c.angle);
  // along his way backwards and across it
  const from = c.size * COIN.startBack, skip = (back - from) * COIN.skipBack;
  const along = t < COIN.land ? mix(from, back, t / COIN.land) : t < COIN.rest ? back + skip * ((t - COIN.land) / (COIN.rest - COIN.land)) : back + skip;
  const across = side * Math.min(1, t / COIN.rest);
  const x = c.x - cos * along - sin * across, y = c.y - sin * along + cos * across;
  const up = c.size * COIN.up;
  let height = 0;
  if (t < COIN.land) { const s = t / COIN.land; height = up * (1 - s * s); }
  else if (t < COIN.rest) { const s = (t - COIN.land) / (COIN.rest - COIN.land); height = up * COIN.skip * 4 * s * (1 - s); }
  const lying = t >= COIN.rest;
  const w = c.size * COIN.across;
  const turns = mix(COIN.turns[0], COIN.turns[1], shareOf(c.id, 3));
  const face = lying ? COIN.flat : Math.max(COIN.thin, Math.abs(Math.cos((shareOf(c.id, 4) + (t / COIN.rest) * turns) * TURN / 2)));
  const alpha = t < COIN.fade ? 1 : 1 - (t - COIN.fade) / (1 - COIN.fade);
  return { x, y, height, w, h: w * face, alpha, lying };
}

/** One stray coin: plain paint, no light; the bodies' dark line about it (dark outline alone). */
export function coinStray(sink: WorldSink, c: StrayCoin): void {
  if (!(c.size > 0) || !(c.t >= 0) || c.t > 1) return;
  const d = coinAt(c);
  if (!(d.alpha > 0)) return;
  const es = edgeAndShadow();
  // the part of the bodies' dark line that lies OUTSIDE a body's paint: the whole line would eat a thing this small
  const edge = es.darkOutsideL;
  const rx = d.w / 2, ry = d.h / 2;
  // its shadow where it will fall, under it while it is in the air
  if (d.height > 0) sink.add('disc', d.x, d.y, rx, rx * COIN.flat, 0, es.shadowRgb, COIN.shadow * d.alpha * es.shadowAlpha);
  const y = d.y - d.height - (d.lying ? ry : 0);
  sink.add('disc', d.x, y, rx + edge, ry + edge, 0, es.darkRgb, d.alpha);
  sink.add('disc', d.x, y, rx, ry, 0, COIN.shade, d.alpha);
  // the face: the rim's shade shows under it on the lower right
  sink.add('disc', d.x - rx * 0.08, y - ry * 0.12, rx * 0.86, ry * 0.86, 0, COIN.gold, d.alpha);
  sink.add('disc', d.x - rx * COIN.glintOff, y - ry * COIN.glintOff, rx * COIN.glint, ry * COIN.glint, 0, COIN.pale, d.alpha);
}

// ---------------------------------------------------------------------------------------------------
// THE LEG OF A SHOT FROM THE HAND TO THE ROOT

/**
 * What the scene's item of the leg says, with the two facts read by name: the hand's ground point ON THE LEG'S FIRST
 * TICK, kept (a thrown knife leaves where the hand was; today the Fox's place: no hand point in the rules), the
 * root, the share of the leg spent (1 on the release tick), the knife's half breadth (kit card R2, Tell, wide_L,
 * halved), how many knives, the height a shot flies at.
 */
export interface FlickLeg { id: number; x: number; y: number; x2: number; y2: number; t: number; size: number; count: number; flightL: number; by?: string | undefined }

export type LegLook = 'pieces' | 'streak' | 'both';

export const LEG = {
  /** L1: the knives leave one hand as one, stand this many of their own breadths apart at the middle of the leg and meet again on the root. */
  apart: 1.6,
  /** L2: the streak behind each knife: this share of the way already flown, never longer than this many knife lengths; its paint at the knife, falling to nothing at its far end. */
  streakOfWay: 0.5, streakLens: 2.5, streakAlpha: 0.55,
  /** L3: the streak's colour: the pale steel of the painted quarrel's own head (no colour of a mark: the leg hurts nothing). */
  steel: 0xd9dee3,
  /** L4: its pieces, thinning to this share at the far end. */
  pieces: 12, endWide: 0.2,
  /** L5: the streak's breadth at the knife, of the painted piece's own breadth (a thin line of steel, never a band). */
  streakWide: 0.6,
  /** L6: each knife's shadow on the ground: this share of the bodies' contact shadow's paint, as broad as the knife and flat as a lying coin. */
  shadow: 0.6, shadowFlat: 0.5,
};

/** The painted missile every pack holds (the part fx-quarrel): the leg's piece where a pack holds no knife. */
export const LEG_PIECE = 'fx-quarrel/quarrel';

/** The Runner's thrown knife (the part fx-knife, take 1): the leg's piece, the leg only (RULED by the lead, 4:01 PM MT, Dec 5, 2026; the lanes' shots stay the scene's). */
export const LEG_KNIFE = 'fx-knife/knife';

/** The piece the leg lays from this pack: the knife where the pack holds it, the quarrel where it holds none. */
export function legPieceOf(book: FrameBook): string {
  return book(LEG_KNIFE) ? LEG_KNIFE : LEG_PIECE;
}

/** Where each knife of the leg is in the picture of its share: its ground point, its way. */
export function legAt(l: FlickLeg): { x: number; y: number; way: number; flown: number }[] {
  const dx = l.x2 - l.x, dy = l.y2 - l.y;
  const whole = Math.hypot(dx, dy);
  const way = Math.atan2(dy, dx);
  // L0: an even pace from the hand to the root (no slowing on the root: the shot leaves it at once on the release tick)
  const s = clamp01(l.t);
  const out: { x: number; y: number; way: number; flown: number }[] = [];
  for (let k = 0; k < l.count; k++) {
    const lane = l.count > 1 ? k / (l.count - 1) - 1 / 2 : 0;
    const off = lane * 2 * l.size * LEG.apart * Math.sin(Math.PI * s);
    out.push({ x: l.x + dx * s - Math.sin(way) * off, y: l.y + dy * s + Math.cos(way) * off, way, flown: whole * s });
  }
  return out;
}

/** The leg: each knife as the pack's painted piece (legPieceOf) with NO line of a shot about it, its shadow under it, and (by the look) a pale streak behind it. `pieceName`: a frame named outright (a sheet's still of the stand-in or of a trial); the game passes none. */
export function flickLeg(sink: WorldSink, book: FrameBook, l: FlickLeg, look: LegLook, override?: string): void {
  if (!(l.t > 0) || l.t > 1 || !(l.size > 0)) return;
  const missile = override === undefined ? flickMissile(l.by) : null;
  const shape = missile === 'stone' || missile === 'pin' ? flightShape(missile, l.size) : null;
  const dart = 'fx-chime/chime';
  const pieceName = override ?? (missile === 'dart' && book(dart) ? dart : shape ? null : legPieceOf(book));
  const piece = pieceName ? book(pieceName) : null;
  const es = edgeAndShadow();
  const len = shape ? 2 * shape.half : piece?.wL ?? l.size * 4;
  const thick = (shape ? 2 * shape.w : piece?.hL ?? l.size / 2) * LEG.streakWide;
  for (const d of legAt(l)) {
    const cos = Math.cos(d.way), sin = Math.sin(d.way);
    const y = d.y - l.flightL;
    sink.add('disc', d.x, d.y, l.size, l.size * LEG.shadowFlat, 0, es.shadowRgb, LEG.shadow * es.shadowAlpha);
    if (look !== 'pieces') {
      const tail = Math.min(d.flown * LEG.streakOfWay, len * LEG.streakLens);
      const step = tail / LEG.pieces;
      for (let i = 0; i < LEG.pieces && tail > 0; i++) {
        const mid = (i + 0.5) / LEG.pieces;
        const back = len / 2 + step * (i + 0.5);
        sink.add('box', d.x - cos * back, y - sin * back, step, thick * (1 - (1 - LEG.endWide) * mid), d.way, LEG.steel, LEG.streakAlpha * (1 - mid));
      }
    }
    if (look === 'streak') continue;
    if (shape) flightBody(sink, shape, d.x, y, d.way);
    else if (piece && pieceName) sink.picture(pieceName, d.x, y, piece.wL, piece.hL, d.way, WHITE, 1, piece.ax, piece.ay);
    else sink.add('box', d.x, y, len, l.size, d.way, es.darkRgb, 1);
  }
}

// ---------------------------------------------------------------------------------------------------
// THE TWO LOOKS ON THE SCENE'S ITEM

/** The kind and the looks the scene lists them under (kit/REQUESTS.md; the lead's words of 3:14 PM and 3:36 PM MT). */
export const STRAY_KIND = 'burst';
export const STRAY_LOOKS = ['coin_stray', 'flick_leg'] as const;
export type StrayLook = (typeof STRAY_LOOKS)[number];

/** What a painter of these looks reads of the scene's item. */
export interface StrayItem { id: number; x: number; y: number; x2: number; y2: number; size: number; angle: number; t: number; by?: string | undefined }

/** What is read by name for the leg (index.ts, strayFacts): how many knives a flick throws, the height a shot flies at. */
export interface StrayFacts { knives: number; flightL: number }

/**
 * The painter of one look.
 * coin_stray: id its own, x, y the Looter's ground point at the drop (kept), size his body radius, angle his way at
 * the drop, t the share of its life spent.
 * flick_leg: id the fight's, x, y the hand's point on the leg's first tick (kept; RULED 3: his place), x2, y2 the
 * root, size the knife's half breadth, t the share of the leg spent (1 on the release tick). The look is both, the
 * piece with its streak (RULED 2).
 */
export function strayPainter(look: StrayLook, book: FrameBook, facts: () => StrayFacts): (item: StrayItem, sink: WorldSink) => void {
  return (item, sink): void => {
    if (look === 'coin_stray') coinStray(sink, { id: item.id, x: item.x, y: item.y, size: item.size, angle: item.angle, t: item.t });
    else {
      const f = facts();
      flickLeg(sink, book, { id: item.id, by: item.by, x: item.x, y: item.y, x2: item.x2, y2: item.y2, t: item.t, size: item.size, count: f.knives, flightL: f.flightL }, 'both');
    }
  };
}
