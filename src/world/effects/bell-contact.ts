import type { WorldPainter } from '../../contracts/world';
import { bellBolt } from './open';
import type { FrameBook, SettingsOf } from './steel';
import { stormwardJump } from './stormward';

/** The peal has live strike circles. Doom Bell's subsequent jumps and
 * lone returns share the contact painter, never a second sky strike. */
export function bellCast(book: FrameBook, settings: SettingsOf, radiusL: number, lifeTicks: number): WorldPainter {
  const land = bellBolt(book, settings, radiusL, lifeTicks);
  const jump = stormwardJump(book, settings);
  return (item, sink) => {
    if (item.look === 'thunder_bell' && item.state === 'jump') jump(item, sink);
    else land(item, sink);
  };
}
