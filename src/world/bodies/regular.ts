// The painter of a regular painted body: its contact shadow, the key of its moment, the outline pair over
// it, the flash of a hit. It reads the item and the moment (`sink.now`) and changes nothing; it keeps no
// memory, so the same run gives the same pictures.
//
// The keys are whole painted pictures (kit/03-METHOD.md l.91, the bodies' fallback: whole painted keys with
// squash and tilt by code); what moves between two keys is the code's squash and tilt (clip.ts).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { FLAG } from '../index';
import type { BodyClips, Moment } from './clip';
import { clipsOf, frameOf, poseAt } from './clip';
import { bodyOfPlan, drawnLengthL, edgeAndShadow } from './plan';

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
  /** The class's drawn length in L and the radius its keys were painted for. */
  readonly drawnL: number;
}

export function regularBody(id: string, part: string): RegularBody {
  const body = bodyOfPlan(id);
  return { id, part, clips: clipsOf(body), drawnL: drawnLengthL(body.className) };
}

/**
 * The painter. `frames` answers a frame's size and anchor (the sheets' `frameInfo`); `radiusL`, where given,
 * is the radius the keys were painted for, so that a body the rules made larger is drawn larger by the same share.
 */
export function regularPainter(body: RegularBody, frames: FrameBook, radiusL = 0): WorldPainter {
  const look = edgeAndShadow();
  // PICK (game-plan/BALANCE-feel.md l.222 gives one shadow, 0.75 L wide, for every enemy; l.235 gives the
  // Fodder a drawn length under it): the shadow is no wider than the body's drawn length, and keeps the plan's shape.
  const shadowShare = Math.min(1, body.drawnL / look.shadowWL);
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
    sink.picture(`${body.part}/${key}`, item.x, item.y, w, h, rot, WHITE, alpha, f.ax, f.ay);
    const edge = frames(`${body.part}/edge-${key}`);
    if (edge) sink.picture(`${body.part}/edge-${key}`, item.x, item.y, edge.wL * scale * item.facing, edge.hL * scale * (1 + pose.squash), rot, WHITE, alpha, edge.ax, edge.ay);
    if ((item.flags & FLAG.flash) !== 0) {
      const flash = frames(`${body.part}/flash-${key}`);
      if (flash) sink.picture(`${body.part}/flash-${key}`, item.x, item.y, flash.wL * scale * item.facing, flash.hL * scale * (1 + pose.squash), rot, WHITE, alpha, flash.ax, flash.ay);
    }
  };
}
