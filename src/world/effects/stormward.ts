import type { WorldPainter } from '../../contracts/world';
import { BELL, BELL_PART, turnOf, twice } from './open';
import type { FrameBook, SettingsOf } from './steel';

/** A single painted crackle, not an area strike. Turn successive returns even on a stationary foe. */
export function stormwardJump(book: FrameBook, settings: SettingsOf): WorldPainter {
  const key = `${BELL_PART}/strike`;
  return (item, sink) => {
    const frame = book(key);
    if (!frame || item.t >= 1) return;
    const t = Math.max(0, item.t);
    const fade = Math.min(1, (1 - t) / (1 - BELL.fadeFrom));
    twice(sink, key, frame, item.x, item.y, frame.wL * BELL.from, frame.hL * BELL.from,
      turnOf(item.x, item.y + (item.stateSince ?? 0)), settings(sink).brightness, BELL.body, BELL.glow, fade);
  };
}
