import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { backKickBend } from './back-kick';
import { stepHz } from './plan';

const hob = 'enemy_la7_gilded_hob';

// The tithe coffer is always full. FLAG.carriesGold is a separate random coin.
export function cargoLA7(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  if (item.look !== hob || item.kind !== 'enemy' || item.form !== 'regular' ||
      item.deadAt !== undefined || item.glamour || item.pale !== undefined ||
      item.flags & (FLAG.leaving | FLAG.untargetable) || !w || !(h > 0)) return;
  const cut = key.slice(key.lastIndexOf('/') + 1);
  const strike = cut === hob + '_strike';
  if (!strike && cut !== hob && cut !== hob + '_stride' && cut !== hob + '_tell') return;
  // Both 162x192 cuts share the same heaped coins. Only the kick drops
  // the load; this row lies entirely above the bend's upper hinge.
  const bend = backKickBend(item, sink, key, x, y, w, h, rot);
  const quiet = item.flags & (FLAG.reduceMotion | FLAG.stunned) ||
    sink.flashing === 'reduced' || sink.flashing === 'off';
  const wave = quiet ? 0 : Math.sin((sink.now ?? 0) * 2 * Math.PI / stepHz());
  const u = ((strike ? 55 : 48) + 5 * wave - 81) * w / 162;
  const v = ((strike ? 27 : 15) - wave - 192) * h / 192;
  const c = Math.cos(rot), s = Math.sin(rot);
  const px = x + u*c - v*s + (bend?.dx ?? 0);
  const py = y + u*s + v*c + (bend?.dy ?? 0);
  const size = h * (.168 + .026 * wave);
  const tilt = rot + .16 * wave;
  // Two crossed, tapered facets. Opaque pigment only, no additive flash.
  for (const angle of [tilt, tilt + Math.PI / 2])
    sink.add('diamond', px, py, size * .51, size, angle, 0x100d0b, 1);
  for (const angle of [tilt, tilt + Math.PI / 2])
    sink.add('diamond', px, py, size * .31, size * .81, angle, 0xffbc26, 1);
  sink.add('diamond', px, py, size * .35, size * .39, tilt, 0xfff3af, 1);
}
