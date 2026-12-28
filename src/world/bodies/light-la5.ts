import type { WorldItem, WorldSink } from '../../contracts/world';
import { rangedLA5 } from './ranged-la5';

export function lightLA5(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  // Regular tells already run rangedLA5. Event and helper Wisps retain
  // the standing cut, with the same 162×192 canvas and mine socket.
  if (item.kind !== 'enemy' || (item.form !== 'event' && item.form !== 'helper') ||
      item.look !== 'enemy_la5_shatter_wisp' || item.card !== 'Lit Fuse, Sapper' ||
      item.state !== 'tell' || item.glamour || !w || h <= 0) return;
  const tell = key.endsWith('/' + item.look) ? key + '_tell' : key;
  rangedLA5({ ...item, form: 'regular' }, sink, tell, x, y, w, h, rot);
}
