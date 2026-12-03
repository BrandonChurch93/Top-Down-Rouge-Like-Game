// The painter of a big painted body: its contact shadow, the key of its moment, the outline pair over it, the
// flash of a hit, as /root/bodies_builder's painter of a regular lays them (src/world/bodies/regular.ts). It
// reads the item and the moment (`sink.now`) and changes nothing; it keeps no memory, so the same run gives the
// same pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { FLAG } from '../../index';
import { edgeAndShadow } from '../plan';
import type { FrameBook } from '../regular';
import { SHADOW_FRAME } from '../regular';
import type { BigClips, BigMoment } from './big';
import { bigMomentOf, bigPoseAt } from './big';
import { hitLookOf, reducedHitTint } from './hit';

export interface BigBody {
  /** The body's id in the data, the item's `look`. */
  readonly id: string;
  /** The part of the sheets that holds its keys: frames are `<part>/<clip>-<n>`, `<part>/edge-...`, `<part>/flash-...`. */
  readonly part: string;
  readonly clips: BigClips;
  /** The radius the keys were painted for, in L: a body the rules made larger is drawn larger by the same share. */
  readonly radiusL: number;
  /** The share of the shared shadow's frame it wears. */
  readonly shadowShare: number;
}

const WHITE = 0xffffff;

/**
 * The painter. `frames` answers a frame's size and anchor (the sheets' `frameInfo`); `moment`, where given,
 * says the body's moment in place of the item's own words (a dev page that reads the rules' state; a test).
 */
export function bigPainter(body: BigBody, frames: FrameBook, moment: (item: WorldItem) => BigMoment = (item) => bigMomentOf(item, FLAG.open)): WorldPainter {
  const look = edgeAndShadow();
  return (item: WorldItem, sink: WorldSink): void => {
    const pose = bigPoseAt(body.clips, moment(item), sink.now ?? 0);
    if (pose.alpha <= 0) return;
    const f = frames(`${body.part}/${pose.frame}`);
    if (!f) return;
    const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
    const gone = (item.flags & FLAG.untargetable) !== 0 ? look.contourAlpha : 1;
    const alpha = pose.alpha * gone;
    const shadow = frames(SHADOW_FRAME);
    if (shadow) {
      sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * body.shadowShare * scale, shadow.hL * body.shadowShare * scale, 0, look.shadowRgb, look.shadowAlpha * alpha, shadow.ax, shadow.ay);
    }
    // the height alone takes the squash, about the feet; the lean turns the picture about the feet
    const tall = 1 + pose.squash, rot = pose.tilt * item.facing;
    sink.picture(`${body.part}/${pose.frame}`, item.x, item.y, f.wL * scale * item.facing, f.hL * scale * tall, rot, WHITE, alpha, f.ax, f.ay);
    const edge = frames(`${body.part}/edge-${pose.frame}`);
    if (edge) sink.picture(`${body.part}/edge-${pose.frame}`, item.x, item.y, edge.wL * scale * item.facing, edge.hL * scale * tall, rot, WHITE, alpha, edge.ax, edge.ay);
    // the hit: the white shape, or under `flashing` reduced the gentle dark tint, or under off nothing (hit.ts)
    const hit = (item.flags & FLAG.flash) !== 0 ? hitLookOf(sink.flashing) : 'none';
    if (hit !== 'none') {
      const flash = frames(`${body.part}/flash-${pose.frame}`);
      const tint = hit === 'tint' ? reducedHitTint(look) : { rgb: WHITE, alpha: 1 };
      if (flash) sink.picture(`${body.part}/flash-${pose.frame}`, item.x, item.y, flash.wL * scale * item.facing, flash.hL * scale * tall, rot, tint.rgb, alpha * tint.alpha, flash.ax, flash.ay);
    }
  };
}
