import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { eliteVolleyBend } from './elite-volley';

// Source endpoints and opening beat within W4. Branches wait for their trunk.
const faults = [
  [101, 110, 81, 99, -.3], [101, 110, 116, 105, -.3], [101, 110, 112, 128, -.3],
  [81, 99, 82, 81, .2], [81, 99, 56, 101, .2], [116, 105, 137, 115, .2], [137, 115, 134, 93, .7],
] as const;

export function fuseForge(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  const { stateSince, until, look } = item, now = sink.now;
  if (item.kind !== 'enemy' || item.form !== 'elite' || item.card !== 'Deep Fuse, elite Sapper' ||
      item.state !== 'tell' || item.deadAt !== undefined || !w || h <= 0 ||
      item.flags & (FLAG.stunned | FLAG.untargetable | FLAG.leaving) ||
      now === undefined || stateSince === undefined || until === undefined ||
      now >= until || now < stateSince + .75*(until - stateSince)) return;
  const scarab = look === 'enemy_la4_cinder_scarab', mine = look === 'enemy_la5_shatter_wisp';
  if (!scarab && !mine && look !== 'enemy_la6_magma_imp') return;
  const standing = key === 'field-la' + look[8] + '/' + look;
  if (!standing && !key.endsWith('/' + look + '_tell')) return;
  const strain = item.flags & FLAG.reduceMotion ? 1 : 1 - 4*(until - now)/(until - stateSince);
  const bend = eliteVolleyBend(item, sink, key, x, y, w, h, rot);
  const c = Math.cos(rot), s = Math.sin(rot), ink = 0x130f15;
  const sx = w / (scarab ? 192 : mine ? 162 : 178), sy = h / (scarab ? 174 : 192);
  function point(u: number, v: number) {
    // The standing shell sits 14 pixels higher. Both iron bands retain
    // their tell sockets; apply the bend at the actual painted row.
    const a = u*sx - w/2, b = (v - (standing && scarab ? 14 : 0))*sy - h;
    const k = bend ? Math.max(0, Math.min(1, (b - bend.from)/(bend.to - bend.from))) : 0;
    return { x: x + a*c - b*s + k*(bend?.dx ?? 0), y: y + a*s + b*c + k*(bend?.dy ?? 0) };
  }
  function bar(a: ReturnType<typeof point>, b: ReturnType<typeof point>, width: number, colour: number) {
    const dx = b.x - a.x, dy = b.y - a.y;
    sink.add('box', (a.x+b.x)/2, (a.y+b.y)/2, Math.hypot(dx, dy) + 2*sy, width*sy,
      Math.atan2(dy, dx), colour, 1);
  }
  if (scarab) {
    for (const [u,v,a,b,at] of faults) {
      if (strain <= at) continue;
      const reach = Math.min(1, (strain - at) / Math.min(.5, 1 - at));
      const start = point(u,v), end = point(u + (a-u)*reach, v + (b-v)*reach);
      bar(start, end, 8 + 3*strain, ink);
      bar(start, end, 4 + 2*strain, 0xffaa32);
    }
    return;
  }
  // The end rivets stay on the casing while the centre buckle bows out.
  const left = mine ? point(56, 84) : point(86, 126);
  const mid = mine ? point(96, 99 + 13*strain) : point(106, 132 + 9*strain);
  const right = mine ? point(134, 113) : point(124, 128);
  const metal = mine ? 0x90b7cf : 0xb46838;
  bar(left, mid, 13, ink);
  bar(mid, right, 13, ink);
  bar(left, mid, 7, metal);
  bar(mid, right, 7, metal);
  sink.add('disc', mid.x, mid.y, 9*sy, 9*sy, rot, ink, 1);
  sink.add('diamond', mid.x, mid.y, 14*sy, 12*sy, rot, mine ? 0xbaf5ff : 0xffbc55, 1);
}
