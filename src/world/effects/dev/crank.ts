// THE QUARRELMASTER'S CRANK GLINT: A SHEET'S THREE OFFERS, NOTHING OF IT IN THE GAME (the lead's order of Dec 7, 2026, 5:57 AM MT: "then O1461 (the cranks
// glint) by a sheet"; the ruling as work/LAND1.md has it: "a thing a card draws ON a body is the body's painter's, a glint the effects' painter's"; the
// standing rule: "A sheet before a build each time; no new take without a line to me").
//
// THE PLAN (game-plan/boss-cards/LA1-borderland-keep.md):
//   l.65 (Crank Wind, Sees): "after every Fan Volley the crank handle spins by itself with a fast ratchet clatter and a glint on the gear, for
//     `quarrel.crank_wind_s` = 1.0 s. While it spins the Quarrelmaster cannot leap."
//   l.66 (Happens): "if the rider comes within 2.5 L while the crank spins, Fall Back cannot fire. The Quarrelmaster fumbles ... and it stands open".
//   l.233: "Props and marks | ... crank-spin glint ... | To be drawn".
// So the glint is the sign of a window of the rules: while it is seen a dash in earns an opening.
// THE RULES (src/sim/boss/marksman-la1.ts, read and never written): `crankSpins(fight)`, true from the first tick of a Fan Volley's recovery for the
// window's ticks, through the recovery and the rest after it; whatever begins before the time is out ends it.
// THE BODY (src/world/bodies/big/quarrelmaster.ts, the bodies' painter's): the crank's handle is four pictures of the level bow layer; it turns through the
// Fan Volley's recovery ALONE (its PICK: "the spin shows through the recovery alone ... To undo: a flag of the scene for the spin"). NO GEAR IS PAINTED: the
// layer shows a handle, its arm and a shaft into the stock. The steep aim down has no crank in its layer at all.
//
// NO TAKE: the one piece is the steel part's kept clean glint (`fx-steel/glint`, the pack every land shares), never laid larger than the pack holds it.
// What the page hands in: where the handle's knuckle (the arm's joint on the shaft, the middle of its turn) lies in the picture, how far the rules'
// window has run and how long it is, the ticks of a second, and the most flashes a second the data names. No number of the game is typed here: what stands
// in CRANK_GLINT is the LOOK alone, shares, each a PICK of the sheet. Nothing here reads a clock or a random number.
import type { WorldSink } from '../../../contracts/world';
import type { FrameBook } from '../steel';

/**
 * The sheet's three offers, each at the knuckle through the rules' whole window.
 * A: twinkles alone: the star swells and dies, as often as the data's cap of flashes a second lets it, nothing between.
 * B: one steady small glint: lit on the window's first tick, held, dying over the window's last share; it never flashes.
 * C: both: the steady small glint, and the twinkles over it.
 * G (the film's second form, the lead's ruling of Dec 7, 2026, 6:53 AM MT, (f)(3): "beside C ONE other form of your pick that no hit of the game wears"):
 *    THE GRIP'S GLEAM: no star at all. A small round bead of pale brass, by paint alone, rides the handle's GRIP as the body's painter turns it (the grip's
 *    place in the picture the body shows on this tick, handed in by the page), steady through the rules' whole window, dying over its last share. It never
 *    swells and never flashes: what moves is the handle. A hit of the game wears stars (../steel.ts: the sparks, the guard's star, this part's glint); none
 *    wears a round bead, and none rides a handle. With the player's `flashing` reduced or off it is as with it on: paint, no light laid, nothing that flashes.
 */
export type CrankGlintWay = 'A' | 'B' | 'C' | 'G';

/** What the page hands the draft on a tick the rules' crank spins. */
export interface CrankSpin {
  /** The knuckle's place in the picture, L. */
  readonly x: number;
  readonly y: number;
  /** The body's scale against its part (1: as painted for the data's radius). */
  readonly scale: number;
  /** The ticks the window has run (0 on its first tick) and the window's whole length in ticks. */
  readonly spent: number;
  readonly whole: number;
  /** The ticks of a second, and the most flashes a second the data names (`chest_flashes_most_per_s`, the one cap of flashes it holds). */
  readonly perSecond: number;
  readonly mostPerS: number;
  /** The form G alone: where the middle of the handle's grip lies in the picture the body shows on this tick, L, and the grip's lesser breadth as painted, L (both from the body's own source files). */
  readonly grip?: { readonly x: number; readonly y: number; readonly breadthL: number } | undefined;
}

const PIECE = 'fx-steel/glint';
const TURN = 2 * Math.PI;
const FLASHING_REDUCED = 'reduced', FLASHING_OFF = 'off';
const clamp01 = (v: number): number => Math.min(Math.max(v, 0), 1);

/** The LOOK of the offers: shares, each a PICK of the sheet (none a number of the rules). */
export const CRANK_GLINT = {
  /** The star's tint: a pale brass, the handle's own metal as painted, so that it is not the cold white star of a hit a guard halved (../steel.ts, guardSpark). */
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
  /**
   * G, the grip's gleam: the bead's core is this share of the grip's lesser breadth across (so the bead never leaves the grip it rides), this pale and this
   * strong; about it a halo of the star's own tint, this many times the core across and this strong; between them a middle round, the mean of the two across.
   * It dies over the steady glint's own last share of the window (`steadyFade`).
   */
  bead: 0.6, beadCore: 0xfff6dc, beadCoreAlpha: 0.95, beadHalo: 2.2, beadHaloAlpha: 0.3, beadMidAlpha: 0.55,
} as const;

/** The ticks from one twinkle to the next: the shortest the data's cap of flashes a second allows. */
export const twinkleEvery = (spin: CrankSpin): number => Math.max(1, Math.ceil(spin.perSecond / Math.max(spin.mostPerS, 1)));

/** The draft: one offer's glint on one tick of the window. */
export function crankGlint(book: FrameBook, way: CrankGlintWay, spin: CrankSpin, sink: WorldSink): void {
  const f = book(PIECE), G = CRANK_GLINT;
  if (!f || !(spin.whole > 0) || spin.spent < 0 || spin.spent >= spin.whole) return;
  const calm = sink.flashing === FLASHING_REDUCED || sink.flashing === FLASHING_OFF;
  // no piece larger than the pack holds it: the body's scale never widens the star past its own file
  const most = Math.min(spin.scale, 1);
  const lay = (share: number, rot: number, alpha: number, light: boolean): void => {
    if (!(alpha > 0) || !(share > 0)) return;
    sink.picture(PIECE, spin.x, spin.y, f.wL * share * most, f.hL * share * most, rot, G.tint, Math.min(alpha, 1), f.ax, f.ay, light);
  };
  const t = spin.spent / spin.whole;
  if (way === 'G') {
    // the grip's gleam: three rounds of paint on the grip, steady; no picture, no light, no flash (the same under every word of `flashing`)
    const g = spin.grip;
    if (!g || !(g.breadthL > 0)) return;
    const left = t <= 1 - G.steadyFade ? 1 : clamp01((1 - t) / G.steadyFade);
    const core = (g.breadthL * G.bead * spin.scale) / 2, halo = core * G.beadHalo, mid = (core + halo) / 2;
    sink.add('disc', g.x, g.y, halo, halo, 0, G.tint, G.beadHaloAlpha * left);
    sink.add('disc', g.x, g.y, mid, mid, 0, G.tint, G.beadMidAlpha * left);
    sink.add('disc', g.x, g.y, core, core, 0, G.beadCore, G.beadCoreAlpha * left);
    return;
  }
  if (way !== 'A' || calm) {
    const left = t <= 1 - G.steadyFade ? 1 : clamp01((1 - t) / G.steadyFade);
    lay(G.steady, 0, (calm ? Math.min(G.steadyAlpha, G.calmAlpha) : G.steadyAlpha) * left, !calm);
  }
  if (way === 'B' || calm) return;
  const every = twinkleEvery(spin), life = Math.max(1, Math.floor(every * G.twinkleLife));
  const into = spin.spent % every;
  if (into >= life) return;
  const s = into / life, swell = Math.sin((Math.PI / 2) * Math.min(s / G.twinkleMost, 1)), die = 1 - s * s;
  lay(G.twinkleBorn + (G.twinkle - G.twinkleBorn) * swell, s * G.twinkleTurn * TURN, die, true);
}

/** What the draft lays, for a sheet's facts: the kept piece's breadth in L, the twinkle's and the steady glint's breadth in L, and the gap of the twinkles in ticks. */
export function crankGlintFacts(book: FrameBook, spin: CrankSpin): { pieceL: number | null; twinkleL: number | null; steadyL: number | null; everyTicks: number; lifeTicks: number; beadCoreL: number | null; beadHaloL: number | null } {
  const f = book(PIECE), most = Math.min(spin.scale, 1), every = twinkleEvery(spin);
  const core = spin.grip ? spin.grip.breadthL * CRANK_GLINT.bead * spin.scale : null;
  return { pieceL: f ? f.wL : null, twinkleL: f ? f.wL * CRANK_GLINT.twinkle * most : null, steadyL: f ? f.wL * CRANK_GLINT.steady * most : null, everyTicks: every, lifeTicks: Math.max(1, Math.floor(every * CRANK_GLINT.twinkleLife)), beadCoreL: core, beadHaloL: core === null ? null : core * CRANK_GLINT.beadHalo };
}
