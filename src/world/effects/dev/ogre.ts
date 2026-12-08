// THE OGRE'S SHUFFLE DUST: A SHEET'S THREE OFFERS, NOTHING OF IT IN THE GAME (the mapper's row O1459: "The Ogre's shuffle dust, a puff a step, is drawn
// by nothing"; the lead's ruling of Dec 5, 2026, 3:56 AM MT, as the row has it: every thing in flight, the dust, the puffs and the glints are the effects'
// painter's; the standing rule: "A sheet before a build each time; no new take without a line to me").
//
// THE PLAN (game-plan/boss-cards/LA1-borderland-keep.md):
//   l.37 (Wrong Foot, Sees): "the Ogre never strafes. It turns to face the rider on heavy shuffle steps, one step for every 30 degrees
//     (`ogre.turn_step_deg` = 30). Every step kicks a puff of dust and makes the chains swing, and the third quick step plants a boot across the other."
//   l.41 (key poses): "1, a fast shuffle step, dust under the boot; 2, a second step, chains flung out; 3, the boots cross and it lurches".
//   l.233: "Props and marks | Ogre shuffle dust ... | To be drawn".
//   game-plan/sound/cues.tsv, B016: "each turn step as the Ogre turns to face the rider ... these steps are the warning of Wrong Foot".
// THE RULES say each step as the boss's beat B016 (src/sim/boss/breaker-la1.ts, `sayMoment(ctx, boss, 'B016')`); the scene reads no `bossBeat` today.
//
// NO TAKE: the two pieces are the steel part's kept dust (`fx-steel/dust-1` thick, `fx-steel/dust-2` thin: the pack every land shares), the dust the game
// lays at a death's feet (../steel.ts); the pale cloud and the clods are the code's own discs. The pack holds each piece at ONE size: none is laid larger
// than its own. The sheet's first stills (the kept piece alone at the death's own strength, 0.55, beside his boot) were all but unseen on land 1's grass,
// whose light is the piece's own: so A lays the piece stronger, B sets a pale cloud under it and throws clods, C is the pale cloud alone.
// The cloud was tried three ways (five discs as one, six small ones strong, nine larger ones thin): few strong discs read as a pale plate on the grass,
// so the cloud stands as many thin ones, whose overlap softens the edge a code disc has.
//
// What a step would say as an item of the scene (the page hands the same): the body's place and radius, his bearing to the rider on the step's tick and
// which way he turned, and `t`, the share of the puff's life gone. The life is handed in by the page, which reads it by name from src/data (the length of
// the step's own cue, so that the picture and the sound end together): no number of the game is typed here. What stands in OGRE_DUST is the LOOK alone:
// shares, each a PICK of the sheet. Nothing here reads a clock or a random number: what differs between two steps differs by the step's own tick.
import type { WorldSink } from '../../../contracts/world';
import type { FrameBook } from '../steel';

/** A step as an item would say it. `way`: +1 as his bearing grew on the step's tick, -1 as it fell (the rules' own sign of a turn). */
export type OgreStep = { tick: number; x: number; y: number; r: number; bearing: number; way: number };
/** The sheet's three offers. A: the kept dust piece at the stepping boot. B: a pale cloud under that piece, and clods thrown from under the boot. C: the pale cloud alone, by paint. */
export type OgreDustWay = 'A' | 'B' | 'C' | 'R' | 'S' | 'T' | 'W';
// R IS B AS THE LEAD RULED IT on the sheet (his mail of Dec 7, 2026, 5:57 AM MT): "(a) B, changed in three ways before its film: the cloud SOFT at its rim from
// its first tick (no hard disc), no wider than his two boots, strongest on the step and thinned to nothing by its end, so that what is left behind him is a
// thinning puff and not a patch; the clods two or three, fallen back within the first third of the life, and OUT if the film reads them as pebbles." A, B and C
// stand as the sheet showed them (a sheet already made is not made again). The soft rim is the kept piece's own: its SHAPE laid in the pale colour
// (WorldSink.shapeOf: the frame's own alpha in one colour, made at the draw) under the piece itself; no disc of the code is in the cloud of R.

// S AND T ARE R AS THE LEAD RULED IT on the film (his mail of Dec 7, 2026, 6:47 AM MT): "(a) YES, the clods OUT ... (b) YES: the pale shape alone for the first
// third of the life, the piece in after it; shown in the sheet that goes with the scenes row". S is at the film's strength. T is the "ONE stronger strength of your
// pick (strength alone; the breadth stays within his two boots, the rim soft)": the same shapes at the same breadth, the pale shape laid more than once and the
// piece stronger; nothing else differs. R stands as the film showed it.

// W IS T WARMED, the lead's one cure with the ruled strength (his mail of Dec 7, 2026, 7:25 AM MT): "in its first third the pale shape reads as a whitish bar, mist
// and not earth; lay it in the floors own earth colour, lighter than the floor by no more than T adds now and not toward white; no stronger than T anywhere."
// W is T in every share and shape; the pale shape's COLOUR alone differs (OGRE_DUST.warm). The piece over it is T's own.

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** A share of 0 to 1 from a count and a salt: the same for the same step, no chance (the way of ../steel.ts, shareOf). */
// The pieces of one step are told apart by the COUNT (the step's tick and the piece's number), not by the salt: told by the salt alone, a tick whose own
// share falls near nought gave every piece of that step the same share, and the cloud's discs stood as one plate (seen on the sheet's stills, tick 15584).
const shareOf = (n: number, salt: number): number => { const v = (n * 0.6180339887498949 * (salt * 2 + 1) + salt * 0.137) % 1; return v < 0 ? v + 1 : v; };
/** Out fast, then slower: a thing thrown. */
const thrown = (t: number): number => 1 - (1 - t) * (1 - t);

const THICK = 'fx-steel/dust-1', THIN = 'fx-steel/dust-2';

/** THE LOOK, each a PICK of the sheet (none a number of the game): shares of the body's radius, of the puff's life or of a strength. */
export const OGRE_DUST = {
  /** The stepping boot stands this share of his radius from his ground point, on the side he swings to (across his bearing); the ground is seen from above at a slant, so a way across it is this flat. */
  side: 0.45, flat: 0.8,
  /** The piece at the boot: its width in his radii, born and at its end; the strongest it is laid (the game's own dust at a death is 0.55: ../steel.ts, LOOK.dustAlpha). */
  grow: [1.2, 2.2], alpha: 0.9,
  /** The thick piece gives way to the thin one over this share of the life; from this share on the dust goes out. */
  thickTo: 0.5, fadeFrom: 0.45,
  /** The dust is left behind the boot by this share of his radius over its life, and rises by this share. */
  back: 0.5, rise: 0.2,
  /** The pale cloud (B under the piece, C alone): so many discs of this colour, each this strong at the most, each born this share of the life after the one before, */
  discs: 9, pale: 0xe8dcc4, discAlpha: 0.17, discEvery: 0.03,
  /** each this share of his radius across (born, at its end; the smallest of them this share of the largest), thrown up to this share of his radius behind the boot and this share to either side, this flat. */
  discGrow: [0.3, 0.7], discLeast: 0.5, discBack: 1.1, discAside: 0.6, discFlat: 0.65,
  /** B, the clods: so many, thrown this share of his radius (from, to) behind the boot within this share of a turn each side, each this share of his radius, hopping this high, gone at this share of the life. */
  /** R, the ruled B. The cloud is never wider than this share of his radius (PICK: under his two boots' span, which the film's script measures on the twin with no body: assets-src/fx-ogre/proof/ogre-dust-film-measures.json, his_two_boots_as_drawn; and never over the kept piece's own file); it is born this share of that breadth. */
  ruledWide: 1.6, ruledBorn: 0.7,
  /** R: the pale shape under the piece and the piece over it are this strong on the step; both thin evenly to nothing at the end of the life. */
  ruledPale: 0.8, ruledPiece: 0.5,
  /** R: so many clods, down and gone at this share of the life (the first third), thrown at the most this share of his radius behind the boot. */
  ruledClods: 3, ruledClodGone: 1 / 3, ruledClodTo: 0.8,
  /** S and T: the piece comes in from this share of the life (the first third is the pale shape's alone: the lead's ruling of Dec 7, 2026, 6:47 AM MT, (b)) and is whole by this share (PICK: the ruling names where the piece begins, not how fast; an even coming-in shows no pop. The plan times no part of the puff: game-plan/boss-cards/LA1-borderland-keep.md l.37). */
  ruledPieceFrom: 1 / 3, ruledPieceBy: 1 / 2,
  /** T, the stronger strength: the pale shape laid so many times, each this strong on the step; the piece this strong on the step (PICK, three shares of a strength, none a number of the game: the plan asks a puff the player sees and names no strength, game-plan/boss-cards/LA1-borderland-keep.md l.37; shown beside S on assets-src/fx-ogre/proof's strength sheet). */
  strongTimes: 2, strongPale: 1, strongPiece: 0.8,
  /**
   * W, the pale shape's colour warmed: LAND 1'S OWN EARTH as the floors' builder measured it on the drawn floor (its dense earth, 173, 135, 64:
   * src/world/floors/look.ts l.118), made lighter evenly in its three colours (so not toward white) until its red is the pale colour's red. PICK: the
   * lightest such colour of which no part is over T's pale colour, so that laid by T's own shares it is nowhere stronger than T. A colour of the look, not a
   * number of the game; the Ogre stands in land 1 alone (game-plan/boss-cards/LA1-borderland-keep.md l.37).
   */
  warm: 0xe8b556,
  clods: 5, clodFrom: 0.3, clodTo: 1.5, clodSpread: 0.12, clodSize: 0.075, clodLeast: 0.6, clodHop: 0.35, clodGone: 0.85, clodColour: 0x4e3d2a, clodAlpha: 0.95,
} as const;

/** Where the stepping boot stands on the ground, and the unit way the boot went on that step (on the ground, not yet made flat). */
export function ogreBoot(step: OgreStep): { x: number; y: number; wx: number; wy: number } {
  const wx = -Math.sin(step.bearing) * (step.way < 0 ? -1 : 1), wy = Math.cos(step.bearing) * (step.way < 0 ? -1 : 1);
  return { x: step.x + wx * step.r * OGRE_DUST.side, y: step.y + wy * step.r * OGRE_DUST.side * OGRE_DUST.flat, wx, wy };
}

function piece(sink: WorldSink, book: FrameBook, name: string, x: number, y: number, wideL: number, mirror: boolean, alpha: number): void {
  const f = book(name);
  if (!f || !(alpha > 0) || !(wideL > 0)) return;
  // never larger than the pack holds it
  const w = Math.min(wideL, f.wL);
  sink.picture(name, x, y, mirror ? -w : w, (w * f.hL) / f.wL, 0, WHITE, alpha > 1 ? 1 : alpha, 0.5, 0.5);
}

/** One step's dust at the share `t` of its life, laid by one of the sheet's three offers. */
export function ogreDust(book: FrameBook, way: OgreDustWay, step: OgreStep, t0: number, sink: WorldSink): void {
  const t = clamp01(t0);
  if (!(step.r > 0) || t >= 1) return;
  const D = OGRE_DUST, r = step.r, boot = ogreBoot(step);
  const mirror = step.way < 0;
  const out = thrown(t);
  const thick = 1 - clamp01(t / D.thickTo);
  const fade = t <= D.fadeFrom ? 1 : 1 - (t - D.fadeFrom) / (1 - D.fadeFrom);
  const bx = boot.x - boot.wx * r * D.back * out, by = boot.y - boot.wy * r * D.back * out * D.flat - r * D.rise * out;
  if (way === 'R' || way === 'S' || way === 'T' || way === 'W') {
    // strongest on the step, thinned evenly to nothing by its end; never wider than his two boots; the rim soft from the first tick (the piece's own alpha)
    const left = 1 - t, wide = r * D.ruledWide * mix(D.ruledBorn, 1, out);
    for (const [name, share] of [[THICK, thick], [THIN, 1 - thick]] as const) {
      const f = book(name);
      if (!f || !(share > 0)) continue;
      const w = Math.min(wide, f.wL), h = (w * f.hL) / f.wL, sx = mirror ? -w : w;
      const strong = way === 'T' || way === 'W';
      const times = strong ? D.strongTimes : 1, pale = strong ? D.strongPale : D.ruledPale;
      const pieceIn = way === 'R' ? 1 : clamp01((t - D.ruledPieceFrom) / (D.ruledPieceBy - D.ruledPieceFrom));
      if (sink.shapeOf) for (let i = 0; i < times; i++) sink.shapeOf(name, bx, by, sx, h, 0, way === 'W' ? D.warm : D.pale, pale * share * left, 0.5, 0.5);
      if (pieceIn > 0) sink.picture(name, bx, by, sx, h, 0, WHITE, (strong ? D.strongPiece : D.ruledPiece) * share * left * pieceIn, 0.5, 0.5);
    }
    if (way === 'R' && t < D.ruledClodGone) {
      const spent = t / D.ruledClodGone, o = thrown(spent), back = Math.atan2(-boot.wy, -boot.wx);
      for (let i = 0; i < D.ruledClods; i++) {
        const a = back + (shareOf(step.tick + i * 7, 3) * 2 - 1) * D.clodSpread * TURN;
        const far = mix(D.clodLeast, 1, shareOf(step.tick + i * 7, 11));
        const d = r * mix(D.clodFrom, D.ruledClodTo, o) * far;
        const hop = r * D.clodHop * far * 4 * spent * (1 - spent);
        const big = r * D.clodSize * mix(D.clodLeast, 1, shareOf(step.tick + i * 7, 19));
        sink.add('disc', boot.x + Math.cos(a) * d, boot.y + Math.sin(a) * d * D.flat - hop, big, big * D.flat, 0, D.clodColour, D.clodAlpha * (1 - spent * spent));
      }
    }
    return;
  }
  if (way !== 'A') {
    // the pale cloud: small unequal discs kicked back from under the boot one after another, each growing and thinning as it goes, so that it reads as dust thrown and not as a stain laid down
    for (let i = 0; i < D.discs; i++) {
      const born = i * D.discEvery;
      if (t < born) continue;
      const own = (t - born) / (1 - born), o = thrown(own);
      const far = r * D.discBack * o * mix(D.discLeast, 1, shareOf(step.tick + i * 7, 41)), aside = r * D.discAside * (shareOf(step.tick + i * 7, 31) * 2 - 1) * o;
      const big = r * mix(D.discGrow[0], D.discGrow[1], o) * mix(D.discLeast, 1, shareOf(step.tick + i * 7, 51));
      const x = boot.x - boot.wx * far - boot.wy * aside, y = boot.y - (boot.wy * far - boot.wx * aside) * D.flat - r * D.rise * o;
      sink.add('disc', x, y, big, big * D.discFlat, 0, D.pale, D.discAlpha * (own <= D.fadeFrom ? 1 : 1 - (own - D.fadeFrom) / (1 - D.fadeFrom)));
    }
  }
  if (way !== 'C') {
    const wide = r * mix(D.grow[0], D.grow[1], out);
    piece(sink, book, THICK, bx, by, wide, mirror, D.alpha * thick);
    piece(sink, book, THIN, bx, by, wide, mirror, D.alpha * (1 - thick) * fade);
  }
  if (way === 'B' && t < D.clodGone) {
    const spent = t / D.clodGone, o = thrown(spent);
    const back = Math.atan2(-boot.wy, -boot.wx);
    for (let i = 0; i < D.clods; i++) {
      const a = back + (shareOf(step.tick + i * 7, 3) * 2 - 1) * D.clodSpread * TURN;
      const far = mix(D.clodLeast, 1, shareOf(step.tick + i * 7, 11));
      const d = r * mix(D.clodFrom, D.clodTo, o) * far;
      const hop = r * D.clodHop * far * 4 * spent * (1 - spent);
      const big = r * D.clodSize * mix(D.clodLeast, 1, shareOf(step.tick + i * 7, 19));
      sink.add('disc', boot.x + Math.cos(a) * d, boot.y + Math.sin(a) * d * D.flat - hop, big, big * D.flat, 0, D.clodColour, D.clodAlpha * (1 - spent * spent));
    }
  }
}

/** The two pieces' own widths in L as the pack holds them (a sheet's facts: no piece is laid larger). */
export function ogreDustPieces(book: FrameBook): { thick: number | null; thin: number | null } {
  return { thick: book(THICK)?.wL ?? null, thin: book(THIN)?.wL ?? null };
}
