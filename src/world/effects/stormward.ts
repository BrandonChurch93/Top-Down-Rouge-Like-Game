import type { WorldPainter } from '../../contracts/world';
import { proseNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { BELL, BELL_PART, turnOf, twice } from './open';
import type { FrameBook, SettingsOf } from './steel';

/** The strike lingers, but the connection lasts only until the next jump (LR78). */
export function stormwardJump(book: FrameBook, settings: SettingsOf): WorldPainter {
  const key = `${BELL_PART}/strike`;
  const boltKey = `${BELL_PART}/bolt`;
  const gap = ticksOf(proseNumber('bell_chain_jump_gap_s'));
  return (item, sink) => {
    const frame = book(key);
    if (!frame || item.t >= 1) return;
    const t = Math.max(0, item.t);
    const fade = Math.min(1, (1 - t) / (1 - BELL.fadeFrom));
    const brightness = settings(sink).brightness;
    const age = sink.now !== undefined && item.stateSince !== undefined ? sink.now - item.stateSince : undefined;
    const bolt = book(boltKey);
    if (bolt && age !== undefined && age >= 0 && age < gap) {
      // The Bell cut stands on its pointed foot. Its top, not the rider, goes at the previous hit.
      const link = (x: number, y: number, dx: number, dy: number) => {
        const length = Math.hypot(dx, dy);
        if (!length) return;
        const width = Math.min(bolt.wL * BELL.from, length * bolt.wL / bolt.hL);
        twice(sink, boltKey, bolt, x, y, width, length, Math.atan2(dy, dx) + Math.PI / 2,
          brightness, BELL.body, BELL.glow, fade);
      };
      if (item.what === 'return') {
        // Reverse the tip at the crest; the other end stays on the last body throughout.
        const phase = Math.min(1, (age + 0.5) / gap);
        const lift = frame.hL * BELL.from * Math.sin(Math.PI * phase);
        if (phase < 0.5) link(item.x, item.y - lift, 0, lift);
        else link(item.x, item.y, 0, -lift);
      } else if (item.from) {
        link(item.x, item.y, item.from.x - item.x, item.from.y - item.y);
      }
    }
    // The live bolt already paints the strike at the snared spot.
    if (item.state === 'snap') return;
    twice(sink, key, frame, item.x, item.y, frame.wL * BELL.from, frame.hL * BELL.from,
      turnOf(item.x, item.y + (item.stateSince ?? 0)), brightness, BELL.body, BELL.glow, fade);
  };
}
