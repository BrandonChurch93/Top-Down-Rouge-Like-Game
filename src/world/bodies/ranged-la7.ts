import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { wispSocket } from './bolt-la7';
import { codeMotionOfRegular } from './plan';

const ink = 0x110e1c;
// Standing field cut: gills at (34,74), (63,43), (77,91) on 109 × 192,
// expressed in the same socket units as the two streamed cuts.
const standingBells = [[50, 108, 26, -.29], [92, 63, 30, -.08], [112, 133, 21, -.03]] as const;
// The cap skirts on the upright and broken-root cuts, in 159 x 280 units.
const bells = [
  [[43, 120, 28, -.18], [90, 89, 33, -.04], [124, 140, 23, -.05]],
  [[49, 149, 19, -.84], [73, 118, 30, -.04], [121, 168, 17, .72]],
] as const;

/** Socket paint only. The attack clock starts after Glamour travel; neither
 * the copy, the bolt in flight nor the sapper's floor ring is drawn here. */
export function rangedLA7(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  const release = item.state === 'strike';
  if ((!release && item.state !== 'tell') || (item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      item.stateSince === undefined || item.until === undefined) return;
  const wisp = item.card === 'Single Bolt, Skirmisher';
  if (!wisp && item.card !== 'Lit Fuse, Sapper') return;
  const tough = key.startsWith('field-la7-tough/');
  const body = wisp ? 'will_o_wisp' : 'cap_blight_toadstool';
  const standing = !wisp && !release && item.form === 'regular' && key === 'field-la7/enemy_la7_cap_blight_toadstool';
  if (!standing && key !== (tough ? 'field-la7-tough/' : 'field-la7/') + 'enemy_la7_' + body + (release ? '_strike' : '_tell')) return;
  const now = sink.now ?? item.stateSince;
  if (now < item.stateSince || now >= item.until) return;
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  const t = quiet ? (release ? .25 : .85) : (now - item.stateSince) / (item.until - item.stateSince);
  const focus = release ? 1 - t : Math.min(1, .2 + t);
  const c = Math.cos(rot), s = Math.sin(rot), unit = h / 280;
  const hot = tough ? 0xfffdf1 : 0xffea93, rim = tough ? 0xd2bc7b : 0xe59125;
  const socket = (u: number, v: number) => {
    const dx = (u / (wisp ? 162 : 159) - .5) * w, dy = (v - 280) * unit;
    return { x: x + dx*c - dy*s, y: y + dx*s + dy*c };
  };
  if (wisp) {
    // Preserve the iron bar between the sockets. Both pupils narrow toward
    // the lock, then the short cast opens on the cage lip, never at the feet.
    const eyes = release ? [[107, 103], [139, 104]] : [[79, 103], [108, 104]];
    const a = item.angle, ux = Math.cos(a), uy = Math.sin(a);
    for (const [u, v] of eyes) {
      const eye = socket(u!, v!);
      const cx = eye.x + ux*unit*3, cy = eye.y + uy*unit*3;
      sink.add('disc', cx, cy, 13*unit, 11*unit, a, ink, 1);
      sink.add('diamond', cx, cy, (14 + 17*focus)*unit, (15 - 6*focus)*unit, a, hot, 1);
    }
    const launch = release && item.form === 'regular';
    const mask = launch ? socket(wispSocket.u, wispSocket.v) : socket(release ? 123 : 94, 111);
    const d = (launch ? 49*t : release ? 35 + 14*t : 22 + 12*focus) * unit;
    const cx = mask.x + d*ux, cy = mask.y + d*uy;
    const len = (release ? 66 : 42)*unit*focus;
    sink.add('diamond', cx, cy, len + 12*unit, 24*unit, a, ink, 1);
    sink.add('diamond', cx, cy, len + 4*unit, 16*unit, a, rim, 1);
    sink.add('diamond', cx, cy, len, 9*unit, a, hot, 1);
    return;
  }
  // All three undersides prime together. The scene retains the strike
  // cut only for a live blast, not the harmless-to-rider Dead Fuse.
  // W3 holds the full flare, but the visible fuse burns back to the
  // centre of each bell until the landing ring closes.
  const held = codeMotionOfRegular().tellLastKeyShare;
  const fuse = release || quiet ? 1 : Math.min(1, (1 - t) / (1 - held));
  for (const [u, v, wide, tilt] of standing ? standingBells : bells[release ? 1 : 0]) {
    const at = socket(u, v);
    const angle = rot + Math.sign(w)*tilt;
    const r = wide * unit * (.55 + .45*focus);
    sink.add('disc', at.x, at.y, r, 11*unit, angle, ink, 1);
    sink.add('disc', at.x, at.y, .91*r, 8*unit, angle, rim, 1);
    sink.add('disc', at.x, at.y, .79*r, (3 + 4*focus)*unit, angle, hot, 1);
    for (const side of [-1, 1]) {
      const ray = angle + Math.PI/2 + side*.49;
      const dist = (release ? 12 + 19*t : 9*fuse)*unit;
      const px = at.x + Math.cos(ray)*dist, py = at.y + Math.sin(ray)*dist;
      sink.add('diamond', px, py, (release ? 38 : 26)*unit*focus*fuse, 9*unit*fuse, ray, hot, 1);
    }
  }
}
