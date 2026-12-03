// The painter of a regular painted body, and of its elite: its contact shadow, the elite rim where it is an
// elite, the key of its moment, the outline pair over it, the flash of a hit. It reads the item and the moment (`sink.now`) and changes nothing; it keeps no
// memory, so the same run gives the same pictures.
//
// The keys are whole painted pictures (kit/03-METHOD.md l.91, the bodies' fallback: whole painted keys with
// squash and tilt by code); what moves between two keys is the code's squash and tilt (clip.ts).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { FLAG } from '../index';
import type { BodyClips, Moment } from './clip';
import { clipsOf, frameOf, poseAt } from './clip';
import { ELITE_CLASS, bodyOfPlan, drawnLengthL, edgeAndShadow, eliteClipTable, eliteRim, regularClipTable, veteranRing } from './plan';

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
  /** The part of the sheets that holds its keys: frames are `<part>/<clip>-<n>`, `<part>/edge-...`, `<part>/flash-...`. */
  readonly part: string;
  readonly clips: BodyClips;
  /** The drawn length in L its part is packed at: its class's, or the Elite's for an elite. */
  readonly drawnL: number;
  /** An elite: it wears the elite rim. */
  readonly elite: boolean;
  /** A veteran (an elite of a level from the plan's on, LR202): it wears the veteran ring outside the rim. */
  readonly veteran: boolean;
}

/**
 * A body of the data and the part that holds its keys. `elite`: the body's elite, the same keys at the Elite's
 * length (its part is made of the regular's by assets-src/<part>/make.py) with the rim round it.
 * PICK (game-plan/ENEMIES-animation.md l.32: an elite is painted `As its regular, plus head or crest, and
 * cloak`, and the clip table gives it more keys): the elite has its own death (its part's own.json); until
 * the rest is painted it plays the regular's keys on the regular's clips in every other clip (plan.ts,
 * eliteClipTable).
 * `veteran`: an elite of a level from the plan's on (LR202). No form of the seam and no flag of an item says
 * so today, so no line of the register is a veteran's yet (asked for kit/REQUESTS.md).
 */
export function regularBody(id: string, part: string, elite = false, veteran = false): RegularBody {
  const body = bodyOfPlan(id);
  const clips = elite ? clipsOf(body, eliteClipTable(), undefined, true) : clipsOf(body, regularClipTable());
  return { id, part, clips, drawnL: drawnLengthL(elite ? ELITE_CLASS : body.className), elite, veteran: elite && veteran };
}

/** A colour between two, channel by channel: `share` 0 the first, 1 the second. */
export function mixRgb(a: number, b: number, share: number): number {
  const ch = (shift: number): number => Math.round(((a >> shift) & BYTE) + (((b >> shift) & BYTE) - ((a >> shift) & BYTE)) * share) << shift;
  return ch(RED_SHIFT) | ch(GREEN_SHIFT) | ch(0);
}
/** A channel of a colour 0xRRGGBB: its mask and where red and green stand. The layout of a colour, not numbers of the game. */
const BYTE = 0xff, RED_SHIFT = 16, GREEN_SHIFT = 8;

/** The turn: the rim's line is the body's own shape laid this many times round it, a step of the turn apart. */
const TURN = 2 * Math.PI;
const RIM_STEPS = 12;
const RIM_ROUND: readonly (readonly [number, number])[] = Array.from({ length: RIM_STEPS }, (_, i) => [Math.cos((TURN * i) / RIM_STEPS), Math.sin((TURN * i) / RIM_STEPS)] as const);

/**
 * The painter. `frames` answers a frame's size and anchor (the sheets' `frameInfo`); `radiusL`, where given,
 * is the radius the keys were painted for, so that a body the rules made larger is drawn larger by the same share.
 */
export function regularPainter(body: RegularBody, frames: FrameBook, radiusL = 0): WorldPainter {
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
  const rim = body.elite ? eliteRim() : null;
  const ring = body.veteran ? veteranRing() : null;
  const rimL = rim ? rim.goldL + rim.darkL : 0, rimPx = rim ? rim.goldPx + rim.darkPx : 0;
  const rings = [
    ...(rim && ring ? [
      { rgb: ring.darkRgb, dark: ring.darkRgb, l: rimL + ring.lightL + ring.darkL, px: rimPx + ring.lightPx + ring.darkPx },
      { rgb: ring.lightRgb, dark: ring.darkRgb, l: rimL + ring.lightL, px: rimPx + ring.lightPx },
    ] : []),
    ...(rim ? [{ rgb: rim.darkRgb, dark: rim.darkRgb, l: rimL, px: rimPx }, { rgb: rim.goldRgb, dark: rim.darkRgb, l: rim.goldL, px: rim.goldPx }] : []),
  ];
  return (item: WorldItem, sink: WorldSink): void => {
    const pose = poseAt(body.clips, momentOf(item), sink.now ?? 0);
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
    const w = f.wL * scale * item.facing, h = f.hL * scale * (1 + pose.squash), rot = pose.tilt * item.facing;
    // PICK (game-plan/ENEMIES-elites.md l.20, `a thin steady gold line round the body`): the rim stands while
    // the body is whole; a body that fades (the end of its death, an elite that cannot be struck) wears none,
    // since a line laid under a body shows through it once the body is clear.
    if (alpha >= 1) {
      const shape = rings.length ? frames(`${body.part}/flash-${key}`) : null;
      if (shape) {
        const dark = pose.rimDark ?? 0;
        const pixelL = (sink as WorldSink & { readonly pixelL?: number }).pixelL ?? 0;
        for (const line of rings) {
          const rgb = dark > 0 ? mixRgb(line.rgb, line.dark, dark) : line.rgb;
          // PICK (game-plan/ENEMIES-behaviours.md l.629, `slow rim goes dark`): as it darkens the rim draws in
          // to the body's own dark edge, so that it is gone when the body starts to fade: a rim that stayed
          // its whole width would stand as a black band wider than any line of the picture and then drop
          // at one tick (seen on the strips of Dec 3, 4:20 AM MT).
          const r = look.darkOutsideL * scale + (pixelL > 0 ? line.px * pixelL : line.l * scale) * (1 - dark);
          for (const [dx, dy] of RIM_ROUND) {
            sink.picture(`${body.part}/flash-${key}`, item.x + dx * r, item.y + dy * r, shape.wL * scale * item.facing, shape.hL * scale * (1 + pose.squash), rot, rgb, 1, shape.ax, shape.ay);
          }
        }
      }
    }
    sink.picture(`${body.part}/${key}`, item.x, item.y, w, h, rot, WHITE, alpha, f.ax, f.ay);
    const edge = frames(`${body.part}/edge-${key}`);
    if (edge) sink.picture(`${body.part}/edge-${key}`, item.x, item.y, edge.wL * scale * item.facing, edge.hL * scale * (1 + pose.squash), rot, WHITE, alpha, edge.ax, edge.ay);
    if ((item.flags & FLAG.flash) !== 0) {
      const flash = frames(`${body.part}/flash-${key}`);
      if (flash) sink.picture(`${body.part}/flash-${key}`, item.x, item.y, flash.wL * scale * item.facing, flash.hL * scale * (1 + pose.squash), rot, WHITE, alpha, flash.ax, flash.ay);
    }
  };
}
