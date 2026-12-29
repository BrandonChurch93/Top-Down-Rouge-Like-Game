// THE DEAD FUSE'S POP: a Siege Sapper felled before its blast goes off dry.
//
// THE PLAN (game-plan/ENEMIES-behaviours.md): l.303 (Tell): "No danger mark and no wait for the first blast. Show a
// neutral broken spark at the death point and play a short muffled pop, not the hiss."; l.305 (Strike): "S1 centre
// flashes warm white, S2 spills a low burst of smoke and grit in separated puffs, S3 crumples into the killing
// element's remnant. Never leave red danger fill on this branch."; l.307 (Recovery): "0.35 s visual only, same
// residue art as Lit Fuse, no body."; l.311: "Do not confuse this dry pop with a live fuse still ringing nearby."
//
// THE LEAD'S RULING of Dec 6, 2026, 5:39 AM MT, on the sheets of assets-src/fx-keg/pop_sheet.py (4:29 and 5:00 AM
// MT): "build it, red first, no take, with THREE CHANGES BY CODE to your draft, because your own fault 2 is the one a
// fresh eye meets first (at 6 ticks the five puffs, each with the kept piece's hard dark edge, at one size and at even
// fifths, read as five bushes or lumps of coal set round him ...): (1) the puffs are born at 0.6 of their size at the
// flash and grow to their full size by the strike's end while they travel, so they read as smoke going out and not as
// bodies set down; (2) their sizes are unequal (0.7 to 1.1 of the drawn size) and their angles uneven (no two gaps
// alike, none under 40 degrees), both from the pop's own count as the turn already is; (3) their peak strength is 0.8,
// never whole, so the ground reads through from the first step. The flash, the grit, the radius, the 6 and 21 steps,
// no red fill: as drawn. THE ORDER ...: the flash and the grit under the bodies' feet, the puffs over the bodies
// (smoke is in the air); the scene builder sets it with the build, one row of his. ... Lands 2 to 8: the flash and
// the grit alone until the puff rides the common pack".
//
// THE LEAD'S RULING of Dec 6, 2026, 9:58 AM MT, on the sheet of 9:40 AM MT (assets-src/fx-keg/trial_sheet.py; his order
// of 9:11 AM MT: "a. the rim off or feathered; b. ... each puff laid twice (the second later, larger, weaker) and
// turning a little, so the lump opens as it thins, and the puffs rising from under the flash over the first two steps;
// c. the grit as three to five small solid specks that fly and fade, no dashed line"): "ALL THREE cures together (the
// rim feathered; each puff drawn twice and turning from under the flash; the grit as specks): YES, built once, red
// first, T53 ... all three reads as a clean flash, then soft smoke ... (ii): one frame more in land 1's pack, the keg
// untouched". Built as the sheet's stills drew it (assets-src/fx-keg/trial_code.py, `all`), each number a named pick.
//
// TWO LOOKS on the kind `burst`, because the order is two places (the scene lays each where the ruling says):
//   `dead_fuse`        S1's flash and S2's grit: on the ground, under the bodies' feet.
//   `dead_fuse_smoke`  S2's puffs: over the bodies.
// On both the item is the same: `id` the pop's own count (the rules' hazard of the pop), `x`, `y` the death point,
// `size` the pop's radius in L (the rules' own disk), `t` the share spent of the pop's life, counted from the tick the
// pop goes off (the rules' beat `attackBeat`, attack Dead Fuse, beat strike: at once for a Sapper the rider felled,
// the chain's delay later for a link). The life is deadFuseLife: the card's strike and its recovery.
//
// THE PICTURES, no take: the puff is the keg's kept OLDER puff (`fx-keg/puff-2`, land 1's pack; the lead's ruling of
// Dec 6, 2026, 8:14 AM MT, on the sheet assets-src/fx-keg/puff_sheet.py: under a heap of pops the young puff's hard
// lit rim read "as a pile of dark boulders, not as smoke after a burst") WITH ITS RIM FEATHERED (`fx-keg/puff-soft`,
// made of it by script, assets-src/fx-keg/soft.py; a frame more of land 1's pack, the sheets builder's to pack: until
// the pack holds it the older puff itself is laid in its place). The grit and the flash are the code's own discs: no
// picture (the steel part's grit piece, which read as a dashed line, is drawn no more). S3, the killing
// element's remnant, is the death's own (the scene's and the remnants' painters'); nothing of it here. The neutral
// spark at the death point is the marks' painter's.
//
// No number of the game is typed here: the radius is the item's, the two times are handed in by whoever names the
// painter (index.ts reads them by name from src/data). What stands in DEAD_FUSE is the LOOK alone: each a PICK of the
// ruled draft (assets-src/fx-keg/pop_sheet.py l.54 to l.68) or a word of the ruling, marked. What moves, moves by the
// item's own share; what differs between two pops differs by the pop's own count: no clock of the machine, no chance
// (tests/no-clock.test.ts).
import type { WorldSink } from '../../contracts/world';
import { burstLA5 } from '../bodies/burst-la5';
import { FLAG } from '../sheets/words';
import type { FrameBook, SettingsOf } from './steel';

const TURN = Math.PI * 2;
const WHITE = 0xffffff;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** The card of the data (src/data: the behaviours' attack cards and the cards' measures name it by its heading). */
export const DEAD_FUSE_CARD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';
export const DEAD_FUSE_KIND = 'burst';
export const DEAD_FUSE_LOOKS = ['dead_fuse', 'dead_fuse_smoke'] as const;
export type DeadFuseLook = (typeof DEAD_FUSE_LOOKS)[number];
/**
 * The keg's older, softer puff (assets-src/fx-keg, take 1, cut3.py; kegs.ts, KEG_PUFFS[1]): in land 1's pack alone on
 * this main, at no cost (it is the keg's own). THE LEAD'S RULING of Dec 6, 2026, 8:14 AM MT: "The keg's older puff
 * (fx-keg/puff-2) as wide as the built one (1.0), at 0.6 ... of the four it alone reads as smoke lying low and not
 * as a pile of stones".
 */
export const DEAD_FUSE_PUFF = 'fx-keg/puff-2';
/**
 * The same puff with its dark rim FEATHERED (assets-src/fx-keg/soft.py, smoke/puff-soft.png: the alpha alone, no colour
 * moved; the pack cuts it to its paint, a few pixels inside the older puff's box). THE LEAD'S RULING of Dec 6, 2026, 9:58 AM MT: "the rim feathered ... (ii): one frame more in
 * land 1's pack, the keg untouched". Laid where the pack holds it; where it does not (land 1's pack until the sheets
 * builder's T53 pack commit), DEAD_FUSE_PUFF is laid the same way.
 */
export const DEAD_FUSE_PUFF_SOFT = 'fx-keg/puff-soft';

/** THE LOOK: every line a PICK of the ruled draft (pop_sheet.py, its line named) or a word of the ruling of 5:39 AM MT; none a number of the game. */
export const DEAD_FUSE = {
  /** l.54, "warm white" (the plan's l.305): white leant to the fuse's pale light, no orange and no red in it. */
  warmWhite: 0xfff4de,
  /** l.55: the flash's reach as a share of the pop's radius, at its largest. */
  flashShare: 0.34,
  /** l.56: the flash lies on the ground so flat (the keg's own glow: kegs.ts flashFlat); the pop's round is as flat. */
  flashFlat: 0.8,
  /** l.57: the discs the flash's soft edge is made of. */
  flashDiscs: 9,
  /** The innermost disc is smaller than the outermost by this share (pop_sheet.py l.159). */
  flashCore: 0.75,
  /** l.58: S1 lasts this many ticks of the strike, the last a thin one. */
  flashTicks: 3,
  /** The flash's size on each of its ticks, as a share of its largest (pop_sheet.py l.155). */
  flashGrow: [0.7, 1, 0.8] as readonly number[],
  /** The flash's paint on each of its ticks (pop_sheet.py l.156). */
  flashPaint: [0.9, 0.75, 0.3] as readonly number[],
  /** l.59: under `flashing` reduced, this share of its paint (the kegs' ruling of Dec 5, 2026, 12:27 PM MT). */
  flashReduced: 0.2,
  /** l.60 (the plan's l.305, "separated puffs"). */
  puffs: 5,
  /** l.61: a puff's middle, as shares of the radius, at the flash and at the strike's end. */
  puffFrom: 0.22, puffTo: 0.62,
  /** l.62: the drawn size, a puff's breadth as a share of the radius at the strike's end. */
  puffSize: 0.36,
  /**
   * A PICK OF THIS LOOK, the ruling of 8:14 AM MT: "as wide as the built one (1.0) ... The fifth wider is refused: it costs the warning and turns
   * olive over grass. The width stays one named pick": the older puff's breadth as a share of the breadth the young puff was drawn at. MEASURED on
   * the sheet's stills (proof/puff-measures.json): at 1 the dark edge under a heap of nineteen and twenty-two pops lay 36 and 33 percent covered
   * and was read through at 3:1 on 82 and 83 pairs in 100; at 1.2, 46 and 44 percent and 72 and 72 pairs. The lead raises it only on a still of a
   * lone pop.
   */
  puffWide: 1,
  /** l.62: over the recovery a puff spreads on to this share of the radius while it thins (PICK: the ruling's "full size by the strike's end" is held, and what the draft drew after it stands: smoke that thins spreads). */
  puffLast: 0.44,
  /** l.62 has a puff drift this share of the radius further out over the recovery (pop_sheet.py l.178). */
  puffDrift: 0.06,
  /** THE RULING, change 1: "born at 0.6 of their size at the flash". */
  puffBorn: 0.6,
  /** THE RULING, change 2: "their sizes are unequal (0.7 to 1.1 of the drawn size)": the five in even steps from the least to the most, dealt by the pop's count. */
  puffLeast: 0.7, puffMost: 1.1,
  /** THE RULING, change 2: "their angles uneven (no two gaps alike, none under 40 degrees)". PICK: the gaps differ by this step about the even fifth, in radians (14 degrees: 44, 58, 72, 86 and 100 degrees), dealt by the pop's count. */
  gapStep: (14 * Math.PI) / 180,
  /**
   * A PICK OF THIS LOOK, by the lead's ruling of Dec 6, 2026, 7:53 AM MT ("The puffs' peak 0.6: YES, red first, a named pick in your look") on the
   * heap's sheets of 7:28 AM MT (assets-src/fx-keg/heap_sheet.py, proof/heap-measures.json): under a chain of nineteen pops a warning's edge lay two
   * fifths to a half covered at change 3's 0.8 ("their peak strength is 0.8, never whole"), and was read through at 3:1 on 69 pairs in 100 on the
   * computer and 59 on the upright phone; at 0.6 on 76 and 77. Never whole, as change 3 has it.
   */
  puffPeak: 0.6,
  /** How fast a puff thins over the recovery: its strength is the peak times what is left of the recovery to this power (pop_sheet.py l.174). */
  puffThins: 1.5,
  /** l.64 (the plan's l.305, "a low burst"): a puff rises this share of the radius over its life (the keg's blast: 0.3). */
  puffRise: 0.06,
  /** A puff's picture is turned at most this far either way, in radians (pop_sheet.py l.181). */
  puffTurn: 0.6,
  /**
   * CURE B of the ruling of 9:58 AM MT ("each puff laid twice (the second later, larger, weaker) and turning a little, so the lump opens as it
   * thins, and the puffs rising from under the flash over the first two steps"); each line a PICK of the sheet's trial
   * (assets-src/fx-keg/trial_code.json, b), said as a share where the trial typed ticks:
   * the smoke's strength rises from nothing over this share of the strike (on the card's strike, the first two steps).
   */
  puffRises: 1 / 3,
  /** The second of a pair runs this share of the strike behind the first on its way out (on the card's strike, a tick and a half). */
  puffLate: 0.25,
  /** The second is this many times the first's size. */
  puffLarger: 1.35,
  /** The first's share of the pair's strength, at the recovery's start and at its end: the lump gives way to the larger, weaker one as the smoke thins. The two together are never stronger than the one puff of `puffPeak`. */
  puffCoreFrom: 0.75, puffCoreTo: 0.3,
  /** Each turns this far over the pop's life, in radians, the way its own turn leans; its second the other way, from a quarter turn off. */
  puffSpin: 0.5,
  /**
   * CURE C of the ruling of 9:58 AM MT ("the grit as three to five small solid specks that fly and fade, no dashed line"); each line a PICK of
   * the sheet's trial (trial_code.json, c): this many specks a pop, by its own count.
   */
  specksLeast: 3, specksMost: 5,
  /** The specks' one colour: the grit piece's own dark earth (65, 52, 43, MEASURED by the sheet on assets-src/fx-steel/pieces/grit.png). No red in it. */
  speckColour: 0x41342b,
  /** A speck's radius as a share of the pop's radius, and the largest's as a multiple of that (by the pop's count). */
  speckSize: 0.02, speckMost: 1.4,
  /** A flying speck hops this share of the radius at its highest, and is drawn out along its way by this share at the most; where it lies it is round. */
  speckHop: 0.07, speckLong: 0.6,
  /** l.66: a speck's middle, as shares of the radius, at the first tick of its flight and where it falls. */
  gritFrom: 0.3, gritTo: 0.86,
  /** The nearest speck flies this share of the farthest's way (pop_sheet.py l.164). */
  gritNear: 0.85,
  /** A speck's way is off the middle of its gap between two puffs by this much at most, in radians (pop_sheet.py l.163). */
  gritOff: 0.15,
  /**
   * THE GRIT FADES WITH THE SMOKE (the lead's order of Dec 6, 2026, 8:37 AM MT on the lone pop's sheets, assets-src/fx-keg/lone_sheet.py: "from the
   * thirteenth tick the grit's speckled streaks are the strongest thing left and read as insects or scratches ... no streak is drawn after the
   * smoke's last drawn tick, and from the thirteenth tick on no streak is stronger than the smoke at the same tick"). The grit is whole through the
   * strike, falls evenly to the smoke's own strength by this share of the recovery, and from there on is as strong as the smoke. PICK: a third, which
   * on the card's two times (6 and 21 ticks, read by name by whoever names the painter) is the thirteenth tick; held to that tick by the test. The
   * draft's l.68 (whole for 0.6 of the recovery, then thinning) is set aside by the order.
   */
  gritMeets: 1 / 3,
} as const;

/** What the painters need of the game's numbers, read by name from src/data by whoever names them (index.ts, deadFuseFacts). */
export interface DeadFuseFacts {
  /** The ticks of the card's strike (ENEMIES-behaviours.md l.305). */
  readonly strikeTicks: number;
  /** The ticks of the card's recovery (l.307, "visual only"). */
  readonly recoverTicks: number;
}

/** The ticks a pop is drawn for: its strike and its recovery. */
export function deadFuseLife(f: DeadFuseFacts): number {
  return Math.max(1, f.strikeTicks + f.recoverTicks);
}

/** A share of one from the pop's count and a whole number of the painter's own: the same on every run and every machine (whole-number sums alone; no chance, no clock). */
function shareOf(count: number, salt: number): number {
  let h = (Math.imul(count >>> 0, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
const countOf = (id: number): number => Math.abs(Math.trunc(id)) % 4294967296;

/** The numbers 0 to n-1 dealt in one of their orders by a share of one (each order as likely as another). */
function dealt(n: number, share: number): number[] {
  const left = Array.from({ length: n }, (_, i) => i);
  const out: number[] = [];
  let s = share;
  for (let k = n; k > 0; k--) { s *= k; const i = Math.min(k - 1, Math.floor(s)); s -= i; out.push(left.splice(i, 1)[0]!); }
  return out;
}

interface Thrown { readonly ways: number[]; readonly gaps: number[] }
/** The ways the pop's puffs go, by its count: the round turned as a whole, and the unequal gaps in one of their orders. */
function thrown(count: number): Thrown {
  const n = DEAD_FUSE.puffs;
  const order = dealt(n, shareOf(count, 2));
  const gaps = order.map((k) => TURN / n + (k - (n - 1) / 2) * DEAD_FUSE.gapStep);
  const ways: number[] = [];
  let way = shareOf(count, 1) * TURN;
  for (const g of gaps) { ways.push(way); way += g; }
  return { ways, gaps };
}

/**
 * The puffs of a pop, by its count, in the order they are laid (the far ones first): each its way from the death
 * point (radians), its size as a share of the drawn size, and how far its picture is turned. The same for a pop's
 * whole life.
 */
export function popPuffs(id: number): { way: number; size: number; turn: number }[] {
  const count = countOf(id), n = DEAD_FUSE.puffs;
  const { ways } = thrown(count);
  const sizes = dealt(n, shareOf(count, 3)).map((k) => mix(DEAD_FUSE.puffLeast, DEAD_FUSE.puffMost, n > 1 ? k / (n - 1) : 1));
  return ways
    .map((way, i) => ({ way, size: sizes[i]!, turn: (shareOf(count, 10 + i) * 2 - 1) * DEAD_FUSE.puffTurn }))
    .sort((a, b) => Math.sin(a.way) - Math.sin(b.way));
}

/**
 * The specks of grit of a pop, by its count: three to five, each between two puffs: its way (radians), how far of the reach it flies (a share) and
 * its size as a multiple of the least. The same for a pop's whole life.
 */
export function popSpecks(id: number): { way: number; far: number; size: number }[] {
  const count = countOf(id);
  const { ways, gaps } = thrown(count);
  const n = DEAD_FUSE.specksLeast + Math.min(DEAD_FUSE.specksMost - DEAD_FUSE.specksLeast, Math.floor(shareOf(count, 50) * (DEAD_FUSE.specksMost - DEAD_FUSE.specksLeast + 1)));
  const out: { way: number; far: number; size: number }[] = [];
  for (let i = 0; i < n; i++) {
    const k = i % ways.length;
    out.push({
      way: ways[k]! + gaps[k]! / 2 + (shareOf(count, 20 + i) * 2 - 1) * DEAD_FUSE.gritOff,
      far: mix(DEAD_FUSE.gritNear, 1, shareOf(count, 30 + i)),
      size: mix(1, DEAD_FUSE.speckMost, shareOf(count, 60 + i)),
    });
  }
  return out;
}

/** A pop: its count, the death point, its radius in L, the whole ticks since it went off, the card's two times. */
export interface DeadFusePop {
  readonly id: number; readonly at: { readonly x: number; readonly y: number }; readonly radiusL: number; readonly ago: number;
  readonly strikeTicks: number; readonly recoverTicks: number;
  /** The player's `vfx_brightness_pct` as a share from 0 to 1; absent: the whole. */
  readonly bright?: number;
}

/** The smoke's strength at this share of the recovery, before the player's brightness: the peak through the strike, thinning to nothing with the recovery. The grit reads it too. */
const smokeLeft = (rec: number): number => DEAD_FUSE.puffPeak * Math.pow(1 - rec, DEAD_FUSE.puffThins);

/**
 * ONE PART OF A POP. `ground`: S1's flash and S2's grit (the code's own discs: no picture). `smoke`: S2's puffs, each laid twice.
 *
 * THE PLAYER'S TWO SETTINGS, as the keg's blast answers them (kegs.ts, PICK K10 and K11; the lead, Dec 5, 2026, 12:11
 * and 12:27 PM MT): `flashing` off lays no flash, reduced lays DEAD_FUSE.flashReduced of its paint (it lies under the
 * smoke and the bodies on every word, by the order); the grit and the smoke stand under every word of it.
 * `vfx_brightness_pct` (game-plan/GAME-PLAN-settings.md l.34, "Dims player weapon, explosion and mutation layers"):
 * the pop is an explosion's layer and hurts no rider, so every piece of it is multiplied by the share (of a pair of
 * puffs: the pair's strength together, and the first's).
 * Nothing here is laid as added light and no picture is tinted: paint alone, and no red.
 */
export function deadFusePop(sink: WorldSink, book: FrameBook, p: DeadFusePop, part: 'ground' | 'smoke'): boolean {
  const strike = Math.max(1, p.strikeTicks), recover = Math.max(1, p.recoverTicks);
  if (p.ago < 0 || p.ago >= strike + p.recoverTicks) return false;
  const r = p.radiusL;
  const bright = p.bright === undefined ? 1 : clamp01(p.bright);
  const rec = clamp01((p.ago - strike) / recover);
  if (part === 'smoke') {
    // the feathered puff where the pack holds it; the keg's older puff itself until it does; no smoke where the pack holds neither
    const name = book(DEAD_FUSE_PUFF_SOFT) ? DEAD_FUSE_PUFF_SOFT : DEAD_FUSE_PUFF;
    const f = book(name);
    if (!f) return false;
    // The pack cuts a frame to its paint, and the feathered puff's paint ends a little inside the older one's: it is laid that much narrower, so
    // that the smoke is drawn at the size the older puff was (a pixel of the one as large as a pixel of the other).
    const older = name === DEAD_FUSE_PUFF ? null : book(DEAD_FUSE_PUFF);
    const cut = older ? f.wL / older.wL : 1;
    // out and grown by the strike's end: the way slows as it goes
    const spent = clamp01(p.ago / strike);
    const out = 1 - (1 - spent) * (1 - spent);
    const grown = mix(DEAD_FUSE.puffBorn, 1, spent) * mix(1, DEAD_FUSE.puffLast / DEAD_FUSE.puffSize, rec);
    const d = r * (mix(DEAD_FUSE.puffFrom, DEAD_FUSE.puffTo, out) + DEAD_FUSE.puffDrift * rec);
    const up = (r * DEAD_FUSE.puffRise * (out + rec)) / 2;
    // THE PAIR'S STRENGTH: it comes up from under the flash over the strike's first share, and is never more than the one puff's
    const whole = smokeLeft(rec) * bright * clamp01(p.ago / (strike * DEAD_FUSE.puffRises));
    if (!(whole > 0)) return true;
    // the first, the lump: its share of the pair gives way as the recovery goes; the second: what is left of the whole when the first lies over it
    const first = whole * mix(DEAD_FUSE.puffCoreFrom, DEAD_FUSE.puffCoreTo, rec);
    const second = 1 - (1 - whole) / (1 - first);
    // the second is behind on its way out
    const agoLate = Math.max(0, p.ago - strike * DEAD_FUSE.puffLate);
    const spentLate = clamp01(agoLate / strike);
    const outLate = 1 - (1 - spentLate) * (1 - spentLate);
    const dLate = r * (mix(DEAD_FUSE.puffFrom, DEAD_FUSE.puffTo, outLate) + DEAD_FUSE.puffDrift * clamp01((agoLate - strike) / recover));
    const turned = DEAD_FUSE.puffSpin * clamp01(p.ago / (strike + recover));
    const puffs = popPuffs(p.id);
    // the seconds (later, larger, weaker) under the firsts
    for (const puff of puffs) {
      const w = r * DEAD_FUSE.puffSize * DEAD_FUSE.puffWide * puff.size * grown * DEAD_FUSE.puffLarger * cut;
      sink.picture(name, p.at.x + Math.cos(puff.way) * dLate, p.at.y + Math.sin(puff.way) * dLate * DEAD_FUSE.flashFlat - up, w, (w * f.hL) / f.wL, puff.turn + Math.PI / 2 - (puff.turn < 0 ? -turned : turned), WHITE, second, 0.5, 0.5);
    }
    for (const puff of puffs) {
      const w = r * DEAD_FUSE.puffSize * DEAD_FUSE.puffWide * puff.size * grown * cut;
      sink.picture(name, p.at.x + Math.cos(puff.way) * d, p.at.y + Math.sin(puff.way) * d * DEAD_FUSE.flashFlat - up, w, (w * f.hL) / f.wL, puff.turn + (puff.turn < 0 ? -turned : turned), WHITE, first, 0.5, 0.5);
    }
    return true;
  }
  // S1, the flash: the code's own soft disc, for its few ticks of the strike
  if (p.ago < Math.min(DEAD_FUSE.flashTicks, strike) && sink.flashing !== 'off') {
    const tick = Math.floor(p.ago);
    const paint = clamp01(DEAD_FUSE.flashPaint[tick]! * (sink.flashing === 'reduced' ? DEAD_FUSE.flashReduced : 1) * bright);
    const each = 1 - Math.pow(1 - paint, 1 / DEAD_FUSE.flashDiscs);
    for (let i = 0; i < DEAD_FUSE.flashDiscs; i++) {
      const rr = r * DEAD_FUSE.flashShare * DEAD_FUSE.flashGrow[tick]! * (1 - (DEAD_FUSE.flashCore * i) / (DEAD_FUSE.flashDiscs - 1));
      sink.add('disc', p.at.x, p.at.y, rr, rr * DEAD_FUSE.flashFlat, 0, DEAD_FUSE.warmWhite, each);
    }
  }
  // S2, the grit: three to five small solid specks, thrown from the tick after the flash is born, lying where they fell through the recovery
  if (p.ago >= 1) {
    const spent = clamp01((p.ago - 1) / Math.max(1, strike - 1));
    const out = 1 - (1 - spent) * (1 - spent);
    // whole through the strike; then down to the smoke's own strength by the pick's share of the recovery, and with the smoke from there on
    const alpha = (rec >= DEAD_FUSE.gritMeets ? smokeLeft(rec) : mix(1, smokeLeft(DEAD_FUSE.gritMeets), rec / DEAD_FUSE.gritMeets)) * bright;
    const hop = spent < 1 ? r * DEAD_FUSE.speckHop * Math.sin(Math.PI * spent) : 0;
    for (const speck of popSpecks(p.id)) {
      const d = r * mix(DEAD_FUSE.gritFrom, DEAD_FUSE.gritTo, out) * speck.far;
      const big = r * DEAD_FUSE.speckSize * speck.size;
      // as flat as the flash, drawn out along its way while it flies
      sink.add('disc', p.at.x + Math.cos(speck.way) * d, p.at.y + Math.sin(speck.way) * d * DEAD_FUSE.flashFlat - hop, big * (1 + DEAD_FUSE.speckLong * (1 - spent)), big * DEAD_FUSE.flashFlat,
        Math.atan2(Math.sin(speck.way) * DEAD_FUSE.flashFlat, Math.cos(speck.way)), DEAD_FUSE.speckColour, alpha);
    }
  }
  return true;
}

/** What the scene hands of a pop (src/contracts/world.ts, WorldItem). */
interface PopItem { readonly id: number; readonly x: number; readonly y: number; readonly size: number; readonly t: number; readonly form?: string; readonly flags?: number }

/**
 * THE PAINTER OF A LOOK, on the scene's item: x, y the death point, size the pop's radius, t the share of the pop's
 * life that is spent (the life: deadFuseLife of the card's two times), id the pop's own count. It reads the item
 * and changes nothing.
 */
export function deadFusePainter(look: DeadFuseLook, book: FrameBook, facts: () => DeadFuseFacts, settings?: SettingsOf): (item: PopItem, sink: WorldSink) => void {
  return (item, sink): void => {
    const f = facts();
    if (!(item.t < 1)) return;
    const ago = Math.round(clamp01(item.t) * deadFuseLife(f));
    if (look === 'dead_fuse' && item.form === 'enemy_la5_shatter_wisp') {
      // Low broken spark and settling ice, never the hot vessel or a second fan.
      const bright = settings ? settings(sink).brightness : 1;
      const quiet = ((item.flags ?? 0) & FLAG.reduceMotion) !== 0;
      if (ago < DEAD_FUSE.flashTicks && sink.flashing !== 'off') {
        const alpha = bright * DEAD_FUSE.flashPaint[ago]! * (sink.flashing === 'reduced' ? DEAD_FUSE.flashReduced : 1);
        sink.picture('fx-steel/spark-1', item.x, item.y, item.size * .48, item.size * .3,
          0, DEAD_FUSE.warmWhite, alpha, .5, .5);
      }
      const rest = clamp01((ago - f.strikeTicks) / f.recoverTicks);
      if (ago > 0) burstLA5(sink, item.x, item.y, item.size * .55,
        quiet ? 1 : ago / f.strikeTicks, bright * Math.max(0, 1 - rest * 1.38), false);
      return;
    }
    deadFusePop(sink, book, { id: item.id, at: { x: item.x, y: item.y }, radiusL: item.size, ago, strikeTicks: f.strikeTicks, recoverTicks: f.recoverTicks, ...(settings ? { bright: settings(sink).brightness } : {}) }, look === 'dead_fuse_smoke' ? 'smoke' : 'ground');
  };
}
