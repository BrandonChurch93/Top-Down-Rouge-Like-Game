import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const block = 'walls-la1/block_heap_chunks';

// B2: the club stays on the Ogre's strike pose. Its impact breaks the
// Keep's own masonry beneath two opposing fans of dust.
export function smashLA1(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const throwOut = t * (2 - t);
  const fade = 1 - t * t;
  const dust = r * (.53 + .62 * throwOut);
  // Centre every cut explicitly: the grit sheet's stock pivot sits near
  // one corner. Even the corners of the expanded cuts stay inside .78r.
  if (!cutting(sink, x, y, dust * .6)) {
    sink.picture('fx-steel/dust-1', x, y, dust, dust * .63, -.18, 0xc2af96, .76 * fade, .5, .5);
    sink.picture('fx-steel/dust-2', x, y, dust * .85, dust * .56, .31, 0xffebc6, .67 * fade, .5, .5);
  }
  const fan = r * (.25 + .45 * throwOut);
  for (const side of [-1, 1]) {
    const px = x + side * fan * .32, py = y - fan * .15;
    if (!cutting(sink, px, py, fan * .64)) sink.picture('fx-steel/grit', px, py,
      side * fan, fan * .79, side * .27, 0xead7b7, .92 * fade, .5, .5);
  }
  const chips = r * (.35 + .76 * throwOut);
  const lift = r * .22 * t * (1 - t);
  const stone = frameInfo(block);
  if (!sink.part || stone?.w !== 100 || stone.h !== 46) {
    if (!cutting(sink, x, y - lift, chips * .64)) sink.picture('fx-steel/shards', x, y - lift,
      chips, chips * .78, -.24 + .34 * t, 0xe9c393, fade, .5, .5);
    return;
  }
  if (!cutting(sink, x, y, .39 * r)) {
    sink.picture(block, x, y, .7*r, .322*r, -.08, 0xffffff, fade, .5, .5);
  }
  // The loose block at (58,18)..(78,34), also used in Wall Breaker.
  // Pictures bypass wall masks, so check each tumbling stone separately.
  for (const side of [-1, 1]) {
    const px = x + side * .48 * chips, py = y - lift + side * .18 * chips;
    const w = r * (side < 0 ? .2 : .16), h = w * .8;
    if (!cutting(sink, px, py, Math.hypot(w, h) / 2)) {
      sink.part(block, px, py, stone.w*w/20, stone.h*h/16, side * (.24 + throwOut),
        0xffffff, fade, 68/stone.w, 26/stone.h, false, px-w/2, py-h/2, px+w/2, py+h/2);
    }
  }
}
