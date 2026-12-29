// THE FACING BLADE: the quiet mark of the way the knight rides (the lead's row of Dec 5, 2026, 10:01 PM MT,
// on Brandon's words of 9:31 PM MT after playing: "I have no way to know where my attack is coming from,
// unless I watch it happen once and then readjust from there"). "A THE BLADE, one slim sliver on the way he
// rides, CLEAR OF HIS PICTURE, in the tone of his contact shadow ..., still, no pulse, under every body and
// every danger mark, drawn by code." Look A of the facing aid's sheets (dev/aid-hand.ts on the sheet line:
// AID_LOOK.blade, the orbit `clear`, the tone `shadow`), now a piece of the game.
//
// Every size, place and strength is the data's, read by its name (bladeNumbers); the only numbers typed here
// are the look's own shares of the hair (FACING), which are no number of the game. The painter keeps nothing
// and reads no clock: the blade is where the item's angle says, in the same picture (the facing is instant),
// and it is the same at every moment (no pulse). The order under the bodies and the danger marks is the
// scene's listing; the switch is the scene's.
//
// tests/world/marks/facing-blade.test.ts holds the law.
import type { WorldItem, WorldKind, WorldSink } from '../../contracts/world';
import { settingNumber, settingWord } from '../../data/settings';
import { mixRgb } from '../bodies/colour';

/**
 * The look's own: the scene's word for the item (`look`), and how far the pale hair shows about the core, in
 * shares of the hair's width (`hairL` of the data): `hairLong` along the blade, both ends together, and
 * `hairWide` across its foot, both sides together. A leaf's slanting sides need more than the width twice
 * for the hair to show as wide along them as at the foot.
 * `tones`: how many tones a side of the blade passes through on a screen (the lead's ruling of Dec 6, 2026,
 * 12:32 AM MT, on the sheet of MARKS 40: "the 2 tones still step; the 4 tones read as a clean edge and the
 * blade is no softer for it. RULED: your pick, 4 tones"): see `leaf`.
 */
export const FACING = { look: 'facing', hairLong: 4, hairWide: 2.6, tones: 4 } as const;

/**
 * The kind of the scene's item (its builder's mail of Dec 5, 2026, 10:07 PM MT: "ONE ITEM, kind `warning`,
 * look `facing`, form '' ... LISTED before the first danger mark and before every body ... LISTED ONLY where
 * a painter answers for (warning, facing, '') that is NOT the kind's painter for any look"). Its `size` is
 * the knight's radius, which the blade does not read.
 */
export const FACING_KIND: WorldKind = 'warning';

/** The blade's numbers: lengths in L, colours as 0xRRGGBB, strengths 0 to 1. */
export interface Blade {
  /** The core's length from its foot to its point. */
  readonly longL: number;
  /** The core's breadth at its foot. */
  readonly wideL: number;
  /** The foot is never nearer his place than this. */
  readonly nearL: number;
  /** The foot lies this far outside the oval about his picture. */
  readonly gapL: number;
  /** The oval about his picture: its middle this far over his place (up the screen), and its two halves. */
  readonly upL: number;
  readonly halfWideL: number;
  readonly halfHighL: number;
  /** The core: the tone of his contact shadow, and its strength. */
  readonly core: number;
  readonly strength: number;
  /** The pale hair about the core: its width, its tone and its strength. */
  readonly hairL: number;
  readonly hair: number;
  readonly hairStrength: number;
}

function rgb(word: string): number {
  return parseInt(word.replace('#', ''), 16);
}

let held: Blade | null = null;

/** The blade's numbers, every one read by its name from src/data; read once. */
export function bladeNumbers(): Blade {
  held ??= {
    longL: settingNumber('facing_blade_length_L'),
    wideL: settingNumber('facing_blade_width_L'),
    nearL: settingNumber('facing_blade_near_L'),
    gapL: settingNumber('facing_blade_clear_gap_L'),
    upL: settingNumber('facing_blade_clear_up_L'),
    halfWideL: settingNumber('facing_blade_clear_half_w_L'),
    halfHighL: settingNumber('facing_blade_clear_half_h_L'),
    core: rgb(settingWord('contact_shadow_rgb')),
    // Give the blade two coats in one draw. Frost and spell washes
    // still pass over it, but less of the bright ground bleeds through.
    strength: 1 - (1 - settingNumber('facing_blade_strength')) ** 2,
    hairL: settingNumber('facing_blade_hair_L'),
    // A silver highlight separates the tip from blue-grey ground.
    hair: mixRgb(rgb(settingWord('facing_blade_hair_rgb')), 0xffffff, .8),
    hairStrength: 1 - (1 - settingNumber('facing_blade_hair_strength')) ** 2,
  };
  return held;
}

/**
 * How far from his place the blade's foot lies on the way `way` (radians: 0 to the right, a quarter turn
 * down the screen): `gapL` outside the oval about his picture, and never nearer than `nearL`. His picture
 * stands over the ground above his place, so the foot is farther off riding up than riding down.
 */
export function bladeFoot(way: number, n: Blade = bladeNumbers()): number {
  // The ray from his place (0, 0) along the way meets the oval about (0, -upL): the root ahead.
  const ux = Math.cos(way) / n.halfWideL;
  const uy = Math.sin(way) / n.halfHighL;
  const oy = n.upL / n.halfHighL;
  const a = ux * ux + uy * uy;
  const b = 2 * uy * oy;
  const k = oy * oy - 1;
  const under = b * b - 4 * a * k;
  // His place outside the oval and the way missing it (a set of numbers no sheet has shown): the least reach.
  const end = under >= 0 && a > 0 ? (-b + Math.sqrt(under)) / (2 * a) : 0;
  return Math.max(n.nearL, end + n.gapL);
}

/** How far a leaf's middle lies from each of its three sides: the point as far from its foot as from its slanting sides. */
function middle(long: number, wide: number): number {
  return (long * wide) / (wide + 2 * Math.hypot(long, wide / 2));
}

/** How far the sides of the k-th of `tones` leaves stand outside the true side: from nearly half a px out to nearly half a px in. */
function outOf(k: number, tones: number, px: number): number {
  return px * (0.5 - (k + 0.5) / tones);
}

/** Whether a leaf `long` by `wide` can be laid in `tones` leaves on a px of this length: its innermost leaf is a shape. */
export function leafFits(long: number, wide: number, tones: number, px: number | undefined): px is number {
  return px !== undefined && Number.isFinite(px) && px > 0 && tones > 1 && middle(long, wide) + outOf(tones - 1, tones, px) > 0;
}

/**
 * ONE LEAF OF THE BLADE WITH A SOFT EDGE. The game draws a shape laid by code with no smoothing of its side
 * (src/core/renderer.ts: a px is filled wholly or not at all), so a slanting side is a stair of whole px, and
 * the blade is two slanting sides and little else. The leaf, its middle of length at (mx, my), `long` by
 * `wide`, is laid as `tones` leaves of the same shape about its own middle, their three sides one after
 * another across ONE px about the true side, the outermost first, each at the strength over what lies under
 * it that brings the leaves so far to an even share of the leaf's whole strength: where the stair of one
 * steps, the next has not yet, and the side passes through `tones` tones.
 * A lane's teeth are laid through it too (teeth.ts): one cure for every small slanting shape of the marks.
 */
export function leaf(sink: WorldSink, mx: number, my: number, way: number, long: number, wide: number, colour: number, strength: number, tones: number, px: number): void {
  const inner = middle(long, wide);
  const c = Math.cos(way);
  const s = Math.sin(way);
  let under = 0;
  for (let k = 0; k < tones; k++) {
    const f = (inner + outOf(k, tones, px)) / inner;
    const want = (strength * (k + 1)) / tones;
    const a = under < 1 ? 1 - (1 - want) / (1 - under) : 1;
    under = want;
    // The leaf grown by `f` about the middle: its own middle of length moves along the way.
    const along = (inner - long / 2) * (1 - f);
    sink.add('tri', mx + c * along, my + s * along, long * f, wide * f, way, colour, a);
  }
}

/**
 * The blade for a knight at (x, y) riding the way `way`: the hair, then the core over it, both the seam's
 * `tri` with its broad end the foot and its point ahead. On a sink that names its px (`pixelL`), each of
 * the two is `FACING.tones` leaves with a soft edge (`leaf`); on one that names none, or a px so large
 * that the innermost leaf would be no shape (a blade thinner than the px), each is one `tri`. Gives how far
 * from his place the core's true foot and its point lie, in L (0 and 0 where nothing was laid: a way that
 * is no number).
 */
export function paintBlade(sink: WorldSink, x: number, y: number, way: number, n: Blade = bladeNumbers()): { near: number; far: number } {
  if (!Number.isFinite(way) || !Number.isFinite(x) || !Number.isFinite(y)) return { near: 0, far: 0 };
  const near = bladeFoot(way, n);
  if (!Number.isFinite(near) || !(n.longL > 0) || !(n.wideL > 0)) return { near: 0, far: 0 };
  const mid = near + n.longL / 2;
  const mx = x + Math.cos(way) * mid;
  const my = y + Math.sin(way) * mid;
  const hairLong = n.longL + n.hairL * FACING.hairLong;
  const hairWide = n.wideL + n.hairL * FACING.hairWide;
  const px = sink.pixelL;
  const innermost = px !== undefined && Number.isFinite(px) && px > 0 ? outOf(FACING.tones - 1, FACING.tones, px) : Number.NaN;
  if (middle(n.longL, n.wideL) + innermost > 0 && middle(hairLong, hairWide) + innermost > 0) {
    leaf(sink, mx, my, way, hairLong, hairWide, n.hair, n.hairStrength, FACING.tones, px as number);
    leaf(sink, mx, my, way, n.longL, n.wideL, n.core, n.strength, FACING.tones, px as number);
  } else {
    sink.add('tri', mx, my, hairLong, hairWide, way, n.hair, n.hairStrength);
    sink.add('tri', mx, my, n.longL, n.wideL, way, n.core, n.strength);
  }
  return { near, far: near + n.longL };
}

/**
 * The painter of the scene's item: the blade at the item's place along its `angle`.
 * An item listed a second time as a pale line over the bodies (addendum 029) lays nothing, so
 * the blade lies under every body whatever lists it.
 */
export function facing(it: WorldItem, sink: WorldSink): void {
  if (it.line || it.edges) return;
  let { x, y } = it;
  if (it.bounds) {
    // At a bridge rail the usual foot can be outside the playable ground.
    // Slide along the rail past the saddle instead of rotating or clipping the point.
    const n = bladeNumbers(), c = Math.cos(it.angle), s = Math.sin(it.angle);
    const wall = s > 0 ? it.bounds.y1 : it.bounds.y0;
    if (wall !== null && s !== 0) {
      const near = bladeFoot(it.angle, n);
      const wide = (n.wideL + n.hairL * FACING.hairWide) / 2;
      const far = near + n.longL + n.hairL * FACING.hairLong / 2;
      const room = Math.abs(wall - y) - n.gapL;
      const over = Math.abs(s) * far - room;
      if (over > 0) {
        y -= Math.sign(s) * over;
        const side = Math.max(0, n.halfWideL + wide + n.gapL - Math.abs(c) * near);
        x += (c < 0 ? -1 : 1) * side * Math.min(1, over / n.longL);
      }
    }
  }
  paintBlade(sink, x, y, it.angle);
}
