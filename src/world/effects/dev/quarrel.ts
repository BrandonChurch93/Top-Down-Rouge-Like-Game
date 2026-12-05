// THE CROSSBOWMAN'S QUARREL IN FLIGHT AND THE SIGHT GLINT ON HIS W3: THE PAINTER OF A SHEET.
// The lead's order of Dec 5, 2026, 2:20 AM MT: "the Crossbowmans QUARREL IN FLIGHT and the SIGHT GLINT on his
// W3, a sheet first from kept pieces and code ... laid from the release point the knights painter writes in
// L, the quarrel at the bows height over its true ground place with its small shadow; no take without my
// word". This file stands under dev/: src/world/effects/index.ts names no line of it and the game loads
// none. The dev page (dev.ts, quarrelsHere) names this painter for the kind `shot` and hands it the facts
// the scene's item does not carry today (how far the shot has flown, its way, where the bow's front end
// lies): the sheet's offer of a seam. BY CODE ALONE: no frame, no take, 0 bytes of any pack.
//
// What the plan says of its look:
//   game-plan/BALANCE-feel.md l.196 to l.207, "The shot in flight" (LR474 (8)): lifted above its ground
//     shadow by `shot_flight_height_L`; the shadow on the centre of the collision disk, `shot_shadow_w_share`
//     of it wide and `shot_shadow_h_share` tall, the contact shadow's colour at `shot_shadow_alpha`, soft by
//     `shot_shadow_feather_L`; two lines by code round the missile, a dark rim `shot_rim_dark_L` in the
//     palette's rim colour (doubled under `highlight_enemy_attacks`) and inside it a bright line
//     `shot_rim_bright_L` in the palette's bright colour, both outside the missile's own outline; "The painted
//     missile itself carries no danger colour"; the tail `shot_tail_len_L` behind it in the palette's core
//     colour, `shot_tail_alpha` at the missile falling to nothing, as wide as the missile at its start and a
//     third of that at its end, no rim; "Nothing in the shot pulses or flashes"; a missile at most
//     `shot_body_max_len_L` long; "the shot appears at the painted muzzle of the S1 key, over the weapon's
//     ground point, and its height eases to the flight height within its first `shot_settle_L` of travel";
//     "`vfx_brightness_pct` and `graphics_quality` never dim or thin a shot".
//   game-plan/ENEMIES-behaviours.md l.246 (Single Bolt, Skirmisher): "W3 holds the straight aiming silhouette,
//     sight glint at the origin"; l.247: "Shoot at height visually but use a small ground shadow as the centre
//     of the collision disk"; l.249: "Paint one bolt body and one glint; shadow and flight are moved by the
//     game" (the body and the glint are laid here BY CODE for the sheet: no take without the lead's word).
//
// Every painter is a function of its item, of the facts the page hands it and of the sink: no clock of the
// wall, no random number, no memory. No length, speed or time of the game is typed here: every figure below
// is a share (of the plan's own lengths, read by name) or a colour of the missile's own paint.
import type { WorldItem, WorldPainter, WorldShape, WorldSink } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import { paintNumbers } from '../../marks/numbers';
import { edgeAndShadow } from '../../bodies/plan';

const TURN = Math.PI * 2;

/** What the scene's item of a shot does not say today (src/scenes/level/model.ts, hazard: the head, the place it was, the disk's radius): the page reads them off the state it shows. */
export interface QuarrelFacts {
  /** How far the shot's ground point has flown from its release, in L. */
  travelled: number;
  /** Its way on the ground, in radians (the item's own two places give none where they meet). */
  way: number;
  /** Where the bow's front end lay at the release, from the shot's ground point there: `dx` L along the screen's x (the body only mirrors), `up` L over the ground. Absent: a shot of no weapon, born at the flight height. */
  muzzle?: { dx: number; up: number };
}

// PICKS Q1 to Q7 of the sheet, each with the plan's line above:
export const QUARREL = {
  /** Q1 (BALANCE-feel.md l.203 "a painted missile is at most `shot_body_max_len_L` long"): the quarrel's own length, tip to nock, as a share of that most. */
  len: 1,
  /** Q1: its parts as shares of that length (the head, the vanes; the shaft runs the whole of it under both), and their widths as shares of the collision disk's radius (the item's size). */
  /** The arrow of the approved picture (references/approved, FX6-1_m2: a shaft, a broad head, vanes as broad as the head), with the shaft as thick as the rule of the fit asks: with a shaft of 0.5 the disk's side points stood 4.0 px from the shot's paint where the rule allows 3.2 (BALANCE-feel.md l.203, `shot_fit_tolerance_L`; MEASURED on the wide still of Dec 5 by assets-src/fx-quarrel/sheet_proof.py). */
  headLen: 0.32,
  headWide: 1.25,
  vaneLen: 0.3,
  vaneWide: 1.15,
  shaftWide: 0.7,
  /** Q2 (l.200 "The painted missile itself carries no danger colour"): dark ash for the shaft, dark iron for the head, tanned hide for the vanes: paint of the missile, colours of no palette of danger, and DARK, so that the missile stands as a shape inside the palette's bright line (a pale head is lost in it: seen on the first still of Dec 5). */
  shaft: 0x3a2c20,
  head: 0x565c64,
  vane: 0x7a6748,
  /** Q3 (l.200 "Both lie outside the missile's own outline"): a line is the missile's own shapes laid once more, pushed out this many times evenly round a turn (a grown shape with round corners, whatever the shape). */
  rimCopies: 8,
  /** Q4 (l.201 "as wide as the missile at its start and a third of that at its end ... falling to nothing"): the tail in this many pieces, each narrower and fainter than the one before it. */
  tailPieces: 9,
  tailEndWide: 1 / 3,
  /** Q5 (l.199 "soft edge `shot_shadow_feather_L`"): the shadow as this many discs over each other across the soft edge, whose paint together is `shot_shadow_alpha` in the middle. */
  shadowDiscs: 3,
} as const;

// PICKS G1 to G4 of the sight's glint:
export const GLINT = {
  /** G1 (ENEMIES-behaviours.md l.246 "W3 holds the straight aiming silhouette, sight glint at the origin"): two thin diamonds across each other and a small heart, each arm this many of the shot's disk radii long and this share of that wide. */
  arm: 1.5,
  thin: 0.22,
  heart: 0.3,
  /** G2: pale steel, as the quarrel's head; no colour of danger (a regular's wind-up is the warning and he has no mark, l.244). */
  colour: 0xf2f4f5,
  /** G3 (kit/FAULTS.md "flicker or pop"; BALANCE-feel.md l.201 "Nothing ... pulses or flashes"): it opens over this share of W3 from nothing to its whole size and then STANDS until the release; it never blinks, turns or breathes. */
  openOver: 1 / 3,
  /** G4 (Brandon's pick of Dec 4: the dark outline alone on bodies; BALANCE-feel.md l.214): under it the same shapes in the bodies' dark edge colour, grown by the bodies' whole dark edge, so that it stands on a pale floor. */
  edgeAlpha: 0.85,
} as const;

function clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }
/** Ease out and in, even at both ends: no jump of the height at the bow and none where the flight settles. */
function ease(t: number): number { const c = clamp01(t); return c * c * (3 - 2 * c); }

interface Part { shape: WorldShape; at: number; long: number; wide: number; colour: number }

/** One part of the missile on its axis: `at` its middle along the axis from the missile's middle, in L. */
function lay(sink: WorldSink, p: Part, mx: number, my: number, cos: number, sin: number, rot: number, colour: number, alpha: number, grow: number, copies: number): void {
  const x = mx + cos * p.at, y = my + sin * p.at;
  if (!(grow > 0)) { sink.add(p.shape, x, y, p.long, p.wide, rot, colour, alpha); return; }
  if (p.shape === 'box') { sink.add('box', x, y, p.long + 2 * grow, p.wide + 2 * grow, rot, colour, alpha); return; }
  for (let i = 0; i < copies; i++) {
    const a = (i / copies) * TURN;
    sink.add(p.shape, x + Math.cos(a) * grow, y + Math.sin(a) * grow, p.long, p.wide, rot, colour, alpha);
  }
}

/**
 * Where the missile's middle is drawn for a shot whose ground point is (x, y): over it by the height, and
 * beside it by what is left of the bow's own place, both eased over the first `shot_settle_L` of the flight.
 */
export function drawnAt(x: number, y: number, facts: QuarrelFacts): { x: number; y: number; height: number; side: number } {
  const flight = settingNumber('shot_flight_height_L');
  const settle = settingNumber('shot_settle_L');
  const e = settle > 0 ? ease(facts.travelled / settle) : 1;
  const m = facts.muzzle;
  const height = m ? m.up + (flight - m.up) * e : flight;
  const side = m ? m.dx * (1 - e) : 0;
  return { x: x + side, y: y - height, height, side };
}

/**
 * The quarrel in flight over a shot's item (the kind `shot`: x, y the head's ground point, size the disk's
 * radius). `facts`: what the item does not say; null for an item: nothing is laid for it.
 */
export function quarrelPainter(facts: (item: WorldItem) => QuarrelFacts | null): WorldPainter {
  return (item, sink): void => {
    const f = facts(item);
    const r = item.size;
    if (!f || !(r > 0)) return;
    const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
    const es = edgeAndShadow();
    // THE SHADOW, on the ground point: what can hit, side to side
    const sw = r * settingNumber('shot_shadow_w_share'), sh = r * settingNumber('shot_shadow_h_share');
    const feather = settingNumber('shot_shadow_feather_L');
    const each = 1 - Math.pow(1 - clamp01(settingNumber('shot_shadow_alpha')), 1 / QUARREL.shadowDiscs);
    for (let i = 0; i < QUARREL.shadowDiscs; i++) {
      const g = feather * (0.5 - i / (QUARREL.shadowDiscs - 1));
      sink.add('disc', item.x, item.y, Math.max(0, sw + g), Math.max(0, sh + g), 0, es.shadowRgb, each);
    }
    // THE MISSILE, lifted
    const at = drawnAt(item.x, item.y, f);
    const cos = Math.cos(f.way), sin = Math.sin(f.way);
    const len = settingNumber('shot_body_max_len_L') * QUARREL.len;
    const headLen = len * QUARREL.headLen, vaneLen = len * QUARREL.vaneLen;
    const wide = r * Math.max(QUARREL.headWide, QUARREL.vaneWide);
    const parts: Part[] = [
      { shape: 'box', at: -headLen / 2, long: len - headLen, wide: r * QUARREL.shaftWide, colour: QUARREL.shaft },
      { shape: 'tri', at: -len / 2 + vaneLen / 2, long: vaneLen, wide: r * QUARREL.vaneWide, colour: QUARREL.vane },
      { shape: 'tri', at: len / 2 - headLen / 2, long: headLen, wide: r * QUARREL.headWide, colour: QUARREL.head },
    ];
    // the tail first, under the lines: from the nock back, never behind the bow it left
    const tailLen = Math.min(settingNumber('shot_tail_len_L'), Math.max(0, f.travelled));
    const tailA = clamp01(settingNumber('shot_tail_alpha'));
    if (tailLen > 0 && tailA > 0) {
      const piece = tailLen / QUARREL.tailPieces;
      for (let i = 0; i < QUARREL.tailPieces; i++) {
        const mid = (i + 0.5) / QUARREL.tailPieces;
        const d = len / 2 + piece * (i + 0.5);
        sink.add('box', at.x - cos * d, at.y - sin * d, piece, wide * (1 - (1 - QUARREL.tailEndWide) * mid), f.way, n.palette.core, tailA * (1 - mid));
      }
    }
    // the two lines, by a whole number of device pixels where the sink says one: the dark never under two
    const px = sink.pixelL && sink.pixelL > 0 ? sink.pixelL : 0;
    const whole = (l: number, least: number): number => (px > 0 ? Math.max(least, Math.round(l / px)) * px : l);
    const bright = whole(settingNumber('shot_rim_bright_L'), 1);
    const dark = whole(settingNumber('shot_rim_dark_L') * (n.highlight ? 2 : 1), 2);
    for (const p of parts) lay(sink, p, at.x, at.y, cos, sin, f.way, n.palette.rim, 1, bright + dark, QUARREL.rimCopies);
    for (const p of parts) lay(sink, p, at.x, at.y, cos, sin, f.way, n.palette.bright, 1, bright, QUARREL.rimCopies);
    for (const p of parts) lay(sink, p, at.x, at.y, cos, sin, f.way, p.colour, 1, 0, 0);
  };
}

/**
 * The sight's glint: laid at (x, y) of the picture (the page hands the sight's own place over the bowman's
 * ground point), `share` of W3 gone (under 0 or over 1: nothing), `r` the radius of the disk of his shot.
 */
export function sightGlint(sink: WorldSink, x: number, y: number, share: number, r: number): void {
  if (!(share >= 0) || share > 1 || !(r > 0)) return;
  const open = GLINT.openOver > 0 ? ease(share / GLINT.openOver) : 1;
  if (!(open > 0)) return;
  const es = edgeAndShadow();
  const arm = r * GLINT.arm * open, thin = arm * GLINT.thin, heart = r * GLINT.heart * open;
  const g = es.darkInsideL + es.darkOutsideL;
  // 'diamond' is 0.72 of its scale wide and 1 tall (src/scenes/level/shapes.ts): its long way is its y
  sink.add('diamond', x, y, thin + 2 * g, 2 * arm + 2 * g, 0, es.darkRgb, GLINT.edgeAlpha);
  sink.add('diamond', x, y, thin + 2 * g, 2 * arm + 2 * g, TURN / 4, es.darkRgb, GLINT.edgeAlpha);
  sink.add('disc', x, y, heart + g, heart + g, 0, es.darkRgb, GLINT.edgeAlpha);
  sink.add('diamond', x, y, thin, 2 * arm, 0, GLINT.colour, 1);
  sink.add('diamond', x, y, thin, 2 * arm, TURN / 4, GLINT.colour, 1);
  sink.add('disc', x, y, heart, heart, 0, GLINT.colour, 1);
}
