import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { frameInfo } from './sheets/pack';

type CutSink = WorldSink & Pick<PictureSink, 'part'>;
const SERAPH = 'enemy_la8_seraph_of_the_long_watch';
const plain = 'field-la8/' + SERAPH + '_strike';
const dread = 'field-la8-dread/' + SERAPH + '_strike';

// Both packed releases have the same isolated 76 × 72 island at (217,244).
// Split in the transparent gutter, not along the curls or the hem.
const W = 296, H = 320, LEFT = 217, TOP = 244;
// The Dread hem extends five rows farther into the upper-left corner
// of the island. The only face pixels above that row are outer edging.
const top = (key: string) => key === dread ? 249 : TOP;
function available(key: string): boolean {
  const f = frameInfo(key);
  return f?.w === W && f.h === H;
}

/** Use the empty gauntlets for the release, flight and failed reach. Cut
 * before bending, keeping the robe's full length even when mirrored. */
export function paintEmptySeraph(item: WorldItem, sink: CutSink, x: number, y: number,
  w: number, h: number, rot: number, tint: number, alpha: number, bend?: PictureBend): boolean {
  if (item.look !== SERAPH || !item.seraphHeadOut || item.deadAt !== undefined || !sink.part) return false;
  const key = item.picture === 2 && available(dread) ? dread : plain;
  if (!available(key)) return false;
  const left = x - w / 2, right = x + w / 2, join = left + w * LEFT / W;
  sink.part(key, x, y, w, h, rot, tint, alpha, .5, 1, false,
    Math.min(left, join), y - h, Math.max(left, join), y, undefined, bend);
  sink.part(key, x, y, w, h, rot, tint, alpha, .5, 1, false,
    Math.min(join, right), y - h, Math.max(join, right), y - h + h * top(key) / H, undefined, bend);
  return true;
}

/** The same cut's closed-eyed marble head, centred on the drop's world
 * position. At contact the fall and solid use exactly the same transform. */
export function paintMarbleHead(sink: CutSink, x: number, y: number, r: number,
  fall: number, alpha: number): boolean {
  if (!sink.part) return false;
  const key = available(plain) ? plain : dread;
  if (!available(key)) return false;
  const k = r / 38, cx = 255, cy = 280;
  sink.part(key, x, y, W * k, H * k, -.72 * (1 - fall * fall), 0xffffff, alpha, cx/W, cy/H, false,
    x + (LEFT-cx)*k, y + (top(key)-cy)*k, x + (W-cx)*k, y + (H-cy)*k);
  return true;
}
