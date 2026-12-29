import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const wake = 'finale-la3/enemy_la3_the_drowned_baron_k6';

/** Mire Breath: singles on the first geyser, pairs on the second, even at rest. */
export function breathTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  const beat = it.strikeBeat;
  if (it.kind !== 'hazard' || it.card !== 'B3' || it.form !== 'tell' || (beat !== 1 && beat !== 2)
    || card.kind !== 'round' || card.hole !== 0 || !(card.r > 0)
    || !Number.isFinite(card.x + card.y + card.r + it.t)) return false;

  const bubble = Math.max(2 * w.pale, card.r * 0.105);
  const outer = bubble + w.surround;
  const orbit = card.r - w.dark - outer;
  if (orbit <= 2 * outer) return false;
  const split = Math.asin((outer + w.pale / 2) / orbit);
  let turns = 0;
  if (!(it.flags & REDUCE_MOTION_BIT)) {
    const t = Math.max(0, Math.min(1, it.t));
    // Near speeds up first. Far overtakes it late in the shared wind-up.
    turns = 0.25 * t + (beat === 1 ? 0.5 * t * t : 0.5 * t ** 4);
    // The scene caps t at the first strike. Keep the second orbit moving
    // until its own phase changes, without guessing when it becomes live.
    const { liveAt, endAt } = it;
    if (beat === 2 && liveAt !== undefined && endAt !== undefined && endAt > liveAt && sink.now !== undefined) {
      turns += 1.4 * Math.max(0, sink.now - liveAt) / (endAt - liveAt);
    }
  }
  // The crest used by the impact carries this single bubble above the
  // waterline. Fit the entire crop inside the ink, clear of the pale rim.
  const art = sink.part && frameInfo(wake);
  const inner = bubble - w.pale;
  const scale = inner / Math.hypot(8, 7.5);
  for (let i = 0; i < 3; i++) {
    const axis = (turns + i / 3) * 2 * Math.PI - Math.PI / 2;
    for (let j = 0; j < beat; j++) {
      const a = axis + (2 * j + 1 - beat) * split;
      const x = card.x + orbit * Math.cos(a), y = card.y + orbit * Math.sin(a);
      sink.add('disc', x, y, outer, outer, 0, n.edge, 1);
      sink.add('disc', x, y, bubble, bubble, 0, n.palette.bright, 1);
      sink.add('disc', x, y, inner, inner, 0, n.edge, 1);
      if (art && sink.part && art.w === 320 && art.h === 223 && !cutting(sink, x, y, inner)) {
        sink.part(wake, x, y, art.w*scale, art.h*scale, 0, 0xffffff, 1,
          220/art.w, 166.5/art.h, false, x-8*scale, y-7.5*scale, x+8*scale, y+7.5*scale);
        continue;
      }
      sink.add('disc', x - inner / 3, y - inner / 3, inner / 3, inner / 3, 0, n.palette.bright, 1);
    }
  }
  return true;
}
