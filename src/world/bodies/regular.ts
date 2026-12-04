// The painter of a regular painted body, and of its elite: its contact shadow, the elite rim where it is an
// elite, the key of its moment, the outline pair over it, the flash of a hit, the ice block of a Freeze. It reads the item and the moment (`sink.now`) and changes nothing; it keeps no
// memory, so the same run gives the same pictures.
//
// The keys are whole painted pictures (kit/03-METHOD.md l.91, the bodies' fallback: whole painted keys with
// squash and tilt by code); what moves between two keys is the code's squash and tilt (clip.ts).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { FLAG } from '../index';
import type { BodyClips, Moment } from './clip';
import { clipsOf, frameOf, poseAt } from './clip';
import { layIce, noteBody } from './ice';
import { ELITE_CLASS, bodyOfPlan, drawnLengthL, edgeAndShadow, eliteClipTable, eliteRim, hitLookOf, reducedHitTint, regularClipTable, ringPxAt, ringScreenWidthPx, veteranRing } from './plan';

/** What the pack says of a frame: the size it stands for on the ground and its anchor as shares of the frame. */
export interface FrameFacts { readonly wL: number; readonly hL: number; readonly ax: number; readonly ay: number }
export type FrameBook = (name: string) => FrameFacts | null;

/** The part of the sheets every body shares, and its one frame (assets-src/body-common/). */
export const SHADOW_FRAME = 'body-common/shadow';
const WHITE = 0xffffff;

/** The moment of a body as the scene's item gives it today, and as R7 and step 2 of R1 will (kit/REQUESTS.md). */
export function momentOf(item: WorldItem): Moment {
  const more = item as WorldItem & Partial<Omit<Moment, 'id'>>;
  return { id: item.id, state: more.state, until: more.until, card: more.card, since: more.since, hitAt: more.hitAt, speed: more.speed, deadAt: more.deadAt };
}

export interface RegularBody {
  /** The body's id in the data, the item's `look`. */
  readonly id: string;
  /**
   * The part of the sheets that holds its keys: frames are `<part>/<clip>-<n>`, `<part>/edge-...`, `<part>/flash-...`;
   * of a body with a head of its own layer also `<part>/head-...`, `<part>/nohead-...` (each with its share of
   * the outline pair) and the flash of both (assets-src/<part>/crest.py).
   */
  readonly part: string;
  readonly clips: BodyClips;
  /** The drawn length in L its part is packed at: its class's, or the Elite's for an elite. */
  readonly drawnL: number;
  /** An elite: it wears the elite rim. */
  readonly elite: boolean;
  /**
   * A veteran whatever its item says (LR202): it wears the veteran ring outside the rim on every item. For a
   * page of this folder's own; in the level the item's bit says which body is one (`veteranBit`).
   */
  readonly veteran: boolean;
}

/**
 * A body of the data and the part that holds its keys. `elite`: the body's elite, drawn at the Elite's length
 * (its part is made by assets-src/<part>/make.py) with the rim round it.
 * The elite's keys are its own in every clip but the recovery (game-plan/ENEMIES-behaviours.md l.622 to
 * l.629, the column Elite; assets-src/<part>/own.json), at the Elite's counts and rates (plan.ts,
 * eliteClipTable), and its attack is timed by the cards of its role's elite (plan.ts, bodyOfPlan).
 * `veteran`: this body wears the veteran ring on every item (LR202), for a page of this folder's own. In the
 * level an elite's item says so by its bit (`veteranBit`, R46), and the painter reads it there.
 */
export function regularBody(id: string, part: string, elite = false, veteran = false): RegularBody {
  const body = bodyOfPlan(id, elite);
  // PICK (game-plan/ENEMIES-animation.md l.32, an Elite is painted `As its regular, plus head or crest`; the
  // lead's word of Dec 3, 2026, 4:32 AM MT): the elite's head is its own layer, cut from each key by code
  // (assets-src/<part>/crest.py), and travels between keys by the tick (clip.ts, travelOf).
  const clips = elite ? clipsOf(body, eliteClipTable(), undefined, true, true) : clipsOf(body, regularClipTable());
  return { id, part, clips, drawnL: drawnLengthL(elite ? ELITE_CLASS : body.className), elite, veteran: elite && veteran };
}

/** A colour between two, channel by channel: `share` 0 the first, 1 the second. */
export function mixRgb(a: number, b: number, share: number): number {
  const ch = (shift: number): number => Math.round(((a >> shift) & BYTE) + (((b >> shift) & BYTE) - ((a >> shift) & BYTE)) * share) << shift;
  return ch(RED_SHIFT) | ch(GREEN_SHIFT) | ch(0);
}
/** A channel of a colour 0xRRGGBB: its mask and where red and green stand. The layout of a colour, not numbers of the game. */
const BYTE = 0xff, RED_SHIFT = 16, GREEN_SHIFT = 8;

/** Where the middle of a frame lies from its anchor, in L of the picture's own space (x toward its facing, y down). */
function middleOf(f: FrameFacts): readonly [number, number] {
  return [(HALF - f.ax) * f.wL, (HALF - f.ay) * f.hL];
}
const HALF = 1 / 2;

/**
 * How far the head of the key `key` stands from its place in the key at this moment of its travel toward the
 * frame `toward`, in L of the picture's own space; null where the head stands in its key or the part has no
 * head of its own for either frame. The way is the straight line between the middles of the two heads, no
 * turn, and no longer than `capL`: a head that would have to go farther goes that far and the key's cut
 * carries the rest.
 */
export function headShift(part: string, key: string, toward: string | undefined, travel: number | undefined, frames: FrameBook, capL: number): readonly [number, number] | null {
  if (toward === undefined || travel === undefined || travel <= 0) return null;
  const here = frames(`${part}/head-${key}`), there = frames(`${part}/head-${toward}`);
  if (!here || !there || !frames(`${part}/nohead-${key}`)) return null;
  const a = middleOf(here), b = middleOf(there);
  const dx = b[0] - a[0], dy = b[1] - a[1], far = Math.hypot(dx, dy);
  if (!(far > 0)) return null;
  const k = far > capL ? (capL / far) * travel : travel;
  return [dx * k, dy * k];
}

/**
 * Whether the body's own painter lays the ice over it (game-plan/GAME-PLAN-systems.md l.175, Freeze) and holds
 * it still. A dead body is not frozen.
 * PICK (the lead's word of Dec 3, 2026, 12:48 PM MT: the pick stands): the body's item carries `stunned` and
 * no word of why, and the rules stun a body in two places, the weapons' Freeze (src/sim/weapons/frame.ts
 * l.932, l.964) and a lord's hold of its helper (src/sim/boss/lords/frame.ts l.441); so a stunned body of any
 * form but `helper` is frozen, and a helper is not.
 * What the pick cannot tell, a helper the weapons froze, the scene tells (R78 of kit/REQUESTS.md, agreed with
 * the scene's agent on Dec 3, 2026, 12:56 PM MT): it lists one item `status`, `frozen` right after the body
 * whose Enemy.shown holds `frozen` (E14, src/sim/weapons/frame.ts l.1178), and ice.ts (`frozenMark`) lays the
 * block there where this painter has not laid it.
 */
export function frozenOf(item: WorldItem): boolean {
  if ((item as { readonly deadAt?: number }).deadAt !== undefined) return false;
  return (item.flags & FLAG.stunned) !== 0 && item.form !== HELPER_FORM;
}
/** The form of a lord's helper (src/world/bodies/index.ts, the Boar Raider's third form). */
const HELPER_FORM = 'helper';

/**
 * The bit of an item's `flags` that says a veteran (the contract's `WorldFlags.veteran`, R46: the scene sets it
 * on a named elite of a level from the plan's on, game-plan/ENEMIES-elites.md l.24). Read by its name from the
 * world's `FLAG` where it stands; 0 while that table does not carry it, and no item is a veteran then.
 */
export function veteranBit(): number {
  return (FLAG as { readonly veteran?: number }).veteran ?? 0;
}

/** The turn: the rim's line is the body's own shape laid this many times round it, a step of the turn apart. */
const TURN = 2 * Math.PI;
const RIM_STEPS = 12;
const RIM_ROUND: readonly (readonly [number, number])[] = Array.from({ length: RIM_STEPS }, (_, i) => [Math.cos((TURN * i) / RIM_STEPS), Math.sin((TURN * i) / RIM_STEPS)] as const);

/**
 * One line by code round an elite: its colour, what it goes to as the rim goes dark, and its reach past the
 * outline pair's dark edge, `l` in L and `px` in whole device pixels.
 */
export interface Line { readonly rgb: number; readonly dark: number; readonly l: number; readonly px: number }

/**
 * The lines by code of an elite, each list from the outermost in: `rim`, the elite rim's two (LR175); `ring`,
 * a veteran's four in a window `widthPx` device px wide (0: none given): the ring's px grow with the window's
 * width (LR202, ringPxAt); the rim's do not (LR175 gives the same two counts on both its proofs).
 * Read by the painter below and by top.ts (how far the lines stand over the body's own top).
 */
export function eliteLines(): { readonly rim: readonly Line[]; readonly ring: (widthPx: number) => readonly Line[] } {
  const rim = eliteRim(), ring = veteranRing();
  const rimL = rim.goldL + rim.darkL, rimPx = rim.goldPx + rim.darkPx;
  const rimLines: readonly Line[] = [{ rgb: rim.darkRgb, dark: rim.darkRgb, l: rimL, px: rimPx }, { rgb: rim.goldRgb, dark: rim.darkRgb, l: rim.goldL, px: rim.goldPx }];
  return {
    rim: rimLines,
    ring: (widthPx) => {
      const lightPx = ringPxAt(ring.lightPx, widthPx, ring.phoneWidthPx), darkPx = ringPxAt(ring.darkPx, widthPx, ring.phoneWidthPx);
      return [
        { rgb: ring.darkRgb, dark: ring.darkRgb, l: rimL + ring.lightL + ring.darkL, px: rimPx + lightPx + darkPx },
        { rgb: ring.lightRgb, dark: ring.darkRgb, l: rimL + ring.lightL, px: rimPx + lightPx },
        ...rimLines,
      ];
    },
  };
}

/**
 * The painter. `frames` answers a frame's size and anchor (the sheets' `frameInfo`); `radiusL`, where given,
 * is the radius the keys were painted for, so that a body the rules made larger is drawn larger by the same share.
 * `veteran`: the bit of an item's flags that says a veteran (`veteranBit`); an elite's item that carries it
 * wears the veteran ring outside its rim.
 */
export function regularPainter(body: RegularBody, frames: FrameBook, radiusL = 0, veteran = veteranBit()): WorldPainter {
  const look = edgeAndShadow();
  // PICK (game-plan/BALANCE-feel.md l.222 gives one shadow, 0.75 L wide, for every enemy; l.235 gives the
  // Fodder a drawn length under it): the shadow is no wider than the body's drawn length, and keeps the plan's shape.
  const shadowShare = Math.min(1, body.drawnL / look.shadowWL);
  // The elite rim by code (LR175): the body's white shape (the flash frame) in the line's colour, laid round
  // the body under it: the dark line's ring first and farthest out, the gold inside it, then the body and its
  // outline pair over both, so the gold begins where the pair's dark edge ends.
  // The veteran ring (LR202) the same way, outside the rim: its dark line farthest out, the light inside it,
  // so the edge reads light, dark, light, dark from the body out. `dark`: what a line goes to as the rim
  // goes dark in an elite's death (clip.ts): the dark line's colour of its own pair.
  // Each line's reach past the outline pair's dark edge: `l` in L, where the sink gives no length of a device
  // pixel; `px` in whole device pixels, where it does (`sink.pixelL`, R11): a line is then its stated count of
  // device pixels in every window.
  const lines = body.elite ? eliteLines() : null;
  const rimLines: readonly Line[] = lines ? lines.rim : [];
  // PICK (game-plan/ENEMIES-animation.md l.71, of the small motion: `The amplitude stays under the squash limit
  // enemy_squash_height_share`; the plan gives a layer's travel no length of its own): the head travels no
  // farther from its place in a key than the squash limit's share of the body's drawn length, so that it never
  // leaves its neck (the body under it is closed by code, not painted).
  const headCapL = body.drawnL * body.clips.motion.squashShare;
  const tint = reducedHitTint();
  return (item: WorldItem, sink: WorldSink): void => {
    const frozen = frozenOf(item);
    const pose = poseAt(body.clips, frozen ? { ...momentOf(item), held: true } : momentOf(item), sink.now ?? 0);
    const key = frameOf(pose);
    const f = frames(`${body.part}/${key}`);
    if (!f) return;
    const scale = radiusL > 0 && item.size > 0 ? item.size / radiusL : 1;
    const gone = (item.flags & FLAG.untargetable) !== 0 ? look.contourAlpha : 1;
    const alpha = pose.alpha * gone;
    const shadow = frames(SHADOW_FRAME);
    if (shadow) {
      sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * shadowShare * scale, shadow.hL * shadowShare * scale, 0, look.shadowRgb, look.shadowAlpha * alpha, shadow.ax, shadow.ay);
    }
    // the height alone takes the squash, about the feet; the lean turns the picture about the feet
    const rot = pose.tilt * item.facing;
    // A body that fades is drawn whole: a head laid over its closed neck would show the neck through it.
    const shift = alpha >= 1 ? headShift(body.part, key, pose.toward, pose.travel, frames, headCapL) : null;
    // One picture of the key, moved by (sx, sy) L of the picture's own space: it moves by its anchor, so the
    // facing's mirror, the squash and the lean take a moved head with the body.
    const one = (name: string, x: number, y: number, rgb: number, a: number, sx = 0, sy = 0): void => {
      const p = frames(`${body.part}/${name}`);
      if (p) sink.picture(`${body.part}/${name}`, x, y, p.wL * scale * item.facing, p.hL * scale * (1 + pose.squash), rot, rgb, a, p.ax - sx / p.wL, p.ay - sy / p.hL);
    };
    // One layer of the key (`kind` empty, `edge-` or `flash-`): the whole key's, or, while the head travels,
    // what stays and the head moved by its shift.
    const lay = (kind: string, x: number, y: number, rgb: number, a: number): void => {
      if (!shift) { one(`${kind}${key}`, x, y, rgb, a); return; }
      one(`${kind}nohead-${key}`, x, y, rgb, a);
      one(`${kind}head-${key}`, x, y, rgb, a, shift[0], shift[1]);
    };
    // PICK (game-plan/ENEMIES-elites.md l.20, `a thin steady gold line round the body`): the rim stands while
    // the body is whole; a body that fades (the end of its death, an elite that cannot be struck) wears none,
    // since a line laid under a body shows through it once the body is clear.
    if (alpha >= 1) {
      const worn = lines !== null && (body.veteran || (veteran !== 0 && (item.flags & veteran) !== 0));
      // `widthPx` (R47) is read where the sink gives it; a sink that gives none draws the upright phone's count.
      // The window's height and its cap row are read where the sink gives them (asked of the lead for
      // kit/REQUESTS.md, Dec 3, 2026, 12:32 PM MT): a phone held sideways is the upright phone's screen
      // (plan.ts, ringScreenWidthPx); a sink that gives neither scales by the width, as before.
      const win = sink as { readonly widthPx?: number; readonly heightPx?: number; readonly capRow?: string };
      const rings = worn ? lines.ring(ringScreenWidthPx(win.widthPx ?? 0, win.heightPx ?? 0, win.capRow)) : rimLines;
      const shape = rings.length ? frames(`${body.part}/flash-${key}`) : null;
      if (shape) {
        const dark = pose.rimDark ?? 0;
        const pixelL = sink.pixelL ?? 0;
        for (const line of rings) {
          const rgb = dark > 0 ? mixRgb(line.rgb, line.dark, dark) : line.rgb;
          // PICK (game-plan/ENEMIES-behaviours.md l.629, `slow rim goes dark`): as it darkens the rim draws in
          // to the body's own dark edge, so that it is gone when the body starts to fade: a rim that stayed
          // its whole width would stand as a black band wider than any line of the picture and then drop
          // at one tick (seen on the strips of Dec 3, 4:20 AM MT).
          const r = look.darkOutsideL * scale + (pixelL > 0 ? line.px * pixelL : line.l * scale) * (1 - dark);
          for (const [dx, dy] of RIM_ROUND) lay('flash-', item.x + dx * r, item.y + dy * r, rgb, 1);
        }
      }
    }
    if (!shift) {
      lay('', item.x, item.y, WHITE, alpha);
      lay('edge-', item.x, item.y, WHITE, alpha);
    } else {
      // what stays, then the head over it: each holds its own share of the outline pair (crest.py)
      one(`nohead-${key}`, item.x, item.y, WHITE, alpha);
      one(`head-${key}`, item.x, item.y, WHITE, alpha, shift[0], shift[1]);
    }
    // The hit: the white shape; under the player's `flashing` (sink.flashing, the scene's) `reduced` the
    // gentle dark tint in its place, and `off` nothing (plan.ts, hitLookOf, reducedHitTint).
    if ((item.flags & FLAG.flash) !== 0) {
      const hit = hitLookOf(sink.flashing);
      if (hit === 'white') lay('flash-', item.x, item.y, WHITE, alpha);
      else if (hit === 'tint') {
        // the tint's own time from the hit, where the item gives the hit's tick; else the flag's length
        const since = (item as { readonly hitAt?: number }).hitAt;
        if (since === undefined || (sink.now ?? 0) - since < tint.ticks) lay('flash-', item.x, item.y, tint.rgb, tint.alpha * alpha);
      }
    }
    // The ice block over a frozen body, over all of it (ice.ts): round the box of the key it stands in. A
    // stunned body tells its box, so that the scene's `frozen` item after it finds the body it is of.
    if ((item.flags & FLAG.stunned) !== 0) {
      const [mx, my] = middleOf(f);
      const cx = item.x + mx * scale * item.facing, cy = item.y + my * scale;
      noteBody(sink, item.id, cx, cy, f.wL * scale, f.hL * scale, alpha);
      if (frozen) layIce(sink, cx, cy, f.wL * scale, f.hL * scale, item.id, alpha);
    }
  };
}
