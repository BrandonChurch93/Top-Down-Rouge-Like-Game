// THE QUARRELMASTER'S CRANK GLINT (the plan, game-plan/boss-cards/LA1-borderland-keep.md l.65, Crank Wind, Sees: "after every Fan Volley the crank
// handle spins by itself with a fast ratchet clatter and a glint on the gear, for `quarrel.crank_wind_s` = 1.0 s. While it spins the Quarrelmaster
// cannot leap."; l.66, Happens: "if the rider comes within 2.5 L while the crank spins, Fall Back cannot fire. The Quarrelmaster fumbles ... and it
// stands open"; l.233: "Props and marks | ... crank-spin glint ... | To be drawn"; the mapper's row O1461).
// So the glint is the sign of a window of the rules: while it is seen a dash in earns an opening.
// THE LOOK IS C, as the lead ruled it on the sheet and on the film's strip of the dev page (assets-src/fx-crank/; Dec 7, 2026):
//   6:53 AM MT: (a) offer C for the film; (b) the knuckle YES, "on the stronger form the glint lies on the wheel at its side"; (c) the rules' whole
//     window YES; (d) Reduced and Off: the steady glint alone YES (game-plan/GAME-PLAN-settings.md l.36); (e) the twinkle's pace read from the data's
//     cap YES.
//   3:58 PM MT: "(1) C, your pick: the small four-pointed gleam reads as light on metal on both windows and stays as a faint one under Flashing off;
//     G reads as a pale bead, more a thing in the air than a gleam. ... (2) Built, the glint takes the place of the handles knuckle from the layers
//     book and from no point picked by eye on your page: the giants painter handed in knuckleOf(body, item, now, frames) in
//     src/world/bodies/big/layered.ts ... Build C over 2a449e4b, red first, ONE sha".
// NO TAKE: the one piece is the steel part's kept clean glint (`fx-steel/glint`, the pack every land shares), never laid larger than the pack holds it.
// WHAT IT READS, and nothing else: the BODY's own item (kind enemy), its `spin` (src/contracts/world.ts, WorldItem.spin: "the rules' own count ... on
// every tick on which crankSpins(fight) is true"; absent where the crank does not spin), and the knuckle's place as the giants' painter tells it for
// that item on the sink's tick. It reads no state, and no clock but the sink's `now`, which it hands to the giants' painter's reckoning alone: how far
// the window has run is the item's `spin` against the window's whole length, the setting's.
// THE STRONGER FORM (PICK; the ruling of 6:53 AM names "the wheel at its side", the card's word of l.48: "a deeper crossbow bank with a second row of
// bolts and a wheel at its side"): the stronger form's layer as it is painted holds a handle, as the plain form's, and NO wheel (seen by me on
// assets-src/body-la1-brigand-quarrelmaster/layers/dreadbow.png). The glint lies on the knuckle the layers' book tells for that layer; the day a wheel
// is painted its place is the book's to tell, and nothing here moves.
// HOW IT COMES INTO THE GAME (the lead's ruling of Dec 7, 2026, 4:57 PM MT, way B; this paragraph is the giants' painter's words, lent to him):
// the register holds one painter for a kind, a look and a form (src/world/index.ts), and the Quarrelmaster's is the giants' painter's line
// (src/world/bodies/big/index.ts, LINES), which is NOT touched. The Quarrelmaster's body alone names `crankGlint` below as its `over`
// (src/world/bodies/big/quarrelmaster.ts; LayeredBody.over of src/world/bodies/big/layered.ts), and the layered painter that line makes lays it
// on the body's own item right after the body's own pictures (tests/world/bodies/big/crank-over.test.ts; tests/world/effects/crank-glint.test.ts).
// No number of the game is typed here: the window is `quarrel.crank_wind_s`, the cap of flashes `chest_flashes_most_per_s`, the tick rate the rules'
// own. What stands in CRANK_GLINT is the LOOK alone, shares, each a PICK of the ruled sheet and film. Nothing here reads a random number.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { knuckleOf } from '../bodies/big/layered';
import type { LayeredBody } from '../bodies/big/layered';
// the bodies' own book (it answers null where it holds no frame): the one the Quarrelmaster's line is handed, and the one knuckleOf asks
import type { FrameBook } from '../bodies/regular';

/** The one piece: the steel part's kept clean glint, of the pack every land shares. */
export const CRANK_GLINT_PIECE = 'fx-steel/glint';

const TURN = 2 * Math.PI;
const FLASHING_REDUCED = 'reduced', FLASHING_OFF = 'off';
const clamp01 = (v: number): number => Math.min(Math.max(v, 0), 1);

/** THE LOOK of the form C: shares, each a PICK of the ruled sheet and film (none a number of the rules). */
export const CRANK_GLINT = {
  /** The star's tint: a pale brass, the handle's own metal as painted, so that it is not the cold white star of a hit a guard halved (./steel.ts, guardSpark). */
  tint: 0xffe6b0,
  /** A twinkle at its most is this share of the kept piece's own breadth (never over 1), born at this share of that; it lives this share of the gap to the next. */
  twinkle: 1, twinkleBorn: 0.45, twinkleLife: 0.7,
  /** A twinkle is at its most at this share of its own life, and dies from its first tick by the square of the share spent. */
  twinkleMost: 2 / 3,
  /** A twinkle turns this share of a whole turn over its life (a four-pointed star: a quarter turn brings it back on itself). */
  twinkleTurn: 0.125,
  /** The steady glint is this share of the piece's breadth and this strong; it dies over this last share of the window. */
  steady: 0.6, steadyAlpha: 0.85, steadyFade: 0.25,
  /** With the player's `flashing` reduced or off: paint and no light, no twinkle, the steady glint alone, this strong at the most. */
  calmAlpha: 0.8,
} as const;

/** The rules' window in ticks: the Crank Wind's own length, as the rules count it (src/sim/boss/marksman-la1.ts: `ctx.ticks(ctx.data.number('quarrel.crank_wind_s'))`). */
export function crankWindTicks(): number {
  return ticksOf(settingNumber('quarrel.crank_wind_s'));
}
/** The ticks from one twinkle to the next: the shortest the data's one cap of flashes a second allows (`chest_flashes_most_per_s`; the ruling of 6:53 AM, (e)). */
export function twinkleEveryTicks(): number {
  return Math.max(1, Math.ceil(ticksOf(1) / Math.max(settingNumber('chest_flashes_most_per_s'), 1)));
}
/** The ticks a twinkle lives: a share of the gap, so that each is dead before the next is born. */
export function twinkleLifeTicks(): number {
  return Math.max(1, Math.floor(twinkleEveryTicks() * CRANK_GLINT.twinkleLife));
}

/** One picture of the glint: its breadth and height in L, its turn, how strong, and whether it is laid as light. */
export type CrankGlintLaid = { w: number; h: number; rot: number; alpha: number; light: boolean };

/**
 * What the form C lays on one tick of the window: the steady glint first, then the twinkle where one lives. `spent` is the ticks the window has run
 * (0 on its first tick) of `whole`; `scale` the body's size against its part; `calm` the player's `flashing` reduced or off. Nothing where the pack
 * holds no piece or the tick lies outside the window.
 */
export function crankGlintAt(book: FrameBook, scale: number, spent: number, whole: number, calm: boolean): CrankGlintLaid[] {
  const f = book(CRANK_GLINT_PIECE), G = CRANK_GLINT, out: CrankGlintLaid[] = [];
  if (!f || !(whole > 0) || !(spent >= 0) || spent >= whole) return out;
  // no piece larger than the pack holds it: a body larger than its part never widens the star past its own file
  const most = Math.min(scale > 0 ? scale : 1, 1);
  const lay = (share: number, rot: number, alpha: number, light: boolean): void => {
    if (alpha > 0 && share > 0) out.push({ w: f.wL * share * most, h: f.hL * share * most, rot, alpha: Math.min(alpha, 1), light });
  };
  const t = spent / whole;
  // the steady glint: lit on the window's first tick, held, dying over the window's last share
  const left = t <= 1 - G.steadyFade ? 1 : clamp01((1 - t) / G.steadyFade);
  lay(G.steady, 0, (calm ? Math.min(G.steadyAlpha, G.calmAlpha) : G.steadyAlpha) * left, !calm);
  if (calm) return out;
  // the twinkle: the star swells and dies, as often as the data's cap of flashes a second lets it
  const every = twinkleEveryTicks(), life = twinkleLifeTicks();
  const into = spent % every;
  if (into >= life) return out;
  const s = into / life, swell = Math.sin((Math.PI / 2) * Math.min(s / G.twinkleMost, 1)), die = 1 - s * s;
  lay(G.twinkleBorn + (G.twinkle - G.twinkleBorn) * swell, s * G.twinkleTurn * TURN, die, true);
  return out;
}

/**
 * The painter of the glint over the BODY's own item: laid after the body's painter, on the knuckle of the weapon that painter laid. Nothing where the
 * item says no spin, where the giants' painter tells no knuckle (no weapon laid, the body not drawn, a layer with no handle) and where the pack holds
 * no piece.
 */
export function crankGlint(book: FrameBook, body: LayeredBody): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const left = item.spin;
    if (left === undefined || !(left > 0)) return;
    const f = book(CRANK_GLINT_PIECE);
    if (!f) return;
    // the tick the body's painter reckons its pose on (../bodies/big/layered.ts, layeredPainter: `sink.now ?? 0`)
    const k = knuckleOf(body, item, sink.now ?? 0, book);
    if (!k) return;
    const whole = crankWindTicks();
    const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
    const calm = sink.flashing === FLASHING_REDUCED || sink.flashing === FLASHING_OFF;
    for (const g of crankGlintAt(book, scale, Math.max(0, whole - left), whole, calm)) sink.picture(CRANK_GLINT_PIECE, k[0], k[1], g.w, g.h, g.rot, CRANK_GLINT.tint, g.alpha, f.ax, f.ay, g.light);
  };
}
