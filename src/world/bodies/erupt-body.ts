import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Brow height above the seam on the crouched and extended regional cuts.
const brows = new Map([
  ['enemy_la2_root_creeper', [.54, .67]],
  ['enemy_la3_mud_lurker', [.63, .88]],
  ['enemy_la4_dune_wyrmling', [.61, .77]],
  ['enemy_la5_ice_burrower', [.82, .83]],
]);

export function eruptBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, _w: number, h: number, rot: number): PictureBend | undefined {
  if (item.deadAt !== undefined || item.flags & (FLAG.untargetable | FLAG.stunned | FLAG.leaving)) return;
  const double = item.card === 'Double Break, elite Burrower';
  if (!double && item.card !== 'Erupt, Burrower') return;
  const tell = item.state === 'tell';
  if (!tell && item.state !== 'strike') return;
  const suffix = tell ? '_tell' : '_strike';
  if (!key.endsWith(suffix)) return;
  const rows = brows.get(key.slice(key.lastIndexOf('/') + 1, -suffix.length));
  if (!rows || item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const span = item.until - item.stateSince;
  const elapsed = sink.now - item.stateSince;
  // The underground wake owns W1. Match the sim's whole-tick exposure boundary.
  const start = tell ? Math.floor(span / (double ? 4 : 3)) : 0;
  if (elapsed < start || elapsed >= span) return;
  const t = (elapsed - start) / (span - start);
  const height = h * rows[tell ? 0 : 1]!;
  const scale = h * (item.flags & FLAG.reduceMotion ? .35 : 1);
  if (tell) {
    const rise = (1 - t) ** 2;
    return { from: 0, to: -height, dx: 0, dy: scale * (.28 * rise + (double ? .025 : .06)) };
  }

  // Cancel the generic forward lean at the brow for the vertical breakout.
  // Each strip has its own bearing, even if the second travel was very short.
  const beat = t * (double ? 4 : 3);
  const lift = Math.max(0, 1 - beat) ** 2;
  const drive = Math.max(0, 1 - Math.abs(beat - 1.25) / 1.25);
  const sag = Math.max(0, 1 - Math.abs(beat - 2.3) / .7);
  const straighten = Math.min(1, (1 - t) * 2);
  return {
    from: 0, to: -height,
    dx: scale * .13 * drive * Math.cos(item.angle) - height * Math.sin(rot) * straighten,
    dy: scale * (.13 * drive * Math.sin(item.angle) - .16 * lift + .075 * sag)
      - height * (1 - Math.cos(rot)) * straighten,
  };
}
