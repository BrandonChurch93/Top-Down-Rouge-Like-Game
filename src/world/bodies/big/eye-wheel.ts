import type { WorldItem, WorldSink } from '../../../contracts/world';
import type { FrameFacts } from '../regular';

// Centre and radii of the stone inside the gold bezel, as shares of each
// trimmed LA8 key. The narrow travel key shows the wheel almost edge-on.
const hubs: Record<string, readonly [number, number, number, number]> = {
  'cutin-tell-1': [.57, .49, .105, .105],
  'cutin-tell-2': [.55, .47, .11, .115],
  'cutin-tell-3': [.56, .48, .113, .095],
  'pounce-tell-1': [.535, .49, .11, .1],
  'pounce-tell-2': [.515, .49, .11, .1],
  'pounce-tell-3': [.54, .49, .12, .10],
  'cutin-strike-1': [.60, .51, .1, .095],
  'cutin-strike-2': [.76, .53, .10, .09],
  'cutin-strike-3': [.51, .51, .116, .094],
  'pounce-recovery-1': [.53, .34, .115, .10],
  'pounce-recovery-2': [.5, .33, .115, .085],
  'pounce-recovery-3': [.5, .34, .115, .09],
  'open-1': [.51, .43, .11, .11],
  'open-2': [.495, .41, .115, .115],
};

export function wheelEye(item: WorldItem, sink: WorldSink, frame: string, f: FrameFacts,
  scale: number, tall: number, rot: number, alpha: number, open: boolean): void {
  const socket = hubs[frame];
  if (!socket || alpha <= 0 || item.deadAt !== undefined) return;
  const aiming = item.state === 'tell' || item.state === 'strike' || item.state === 'crouch';
  if (!open && !aiming) return;
  const [u, v, rx, ry] = socket;
  const w = f.wL*scale, h = f.hL*scale*tall;
  const dx = (u-f.ax)*w*item.facing, dy = (v-f.ay)*h;
  const c = Math.cos(rot), s = Math.sin(rot);
  const x = item.x + dx*c - dy*s, y = item.y + dx*s + dy*c;
  const a = rx*w, b = ry*h;
  // The skid key is also the next lane's crouch. Read the locked act
  // vector, not the previous roll's travel or the sprite's mirror.
  sink.add('disc', x, y, a, b, rot, 0x1c1515, alpha*.83);
  if (open) {
    sink.add('disc', x, y, a*.83, b*.32, rot, 0xad7942, alpha);
    sink.add('disc', x, y, a*.23, b*.31, rot, 0x140f13, alpha);
    return;
  }
  const lit = frame !== 'cutin-tell-1' && frame !== 'pounce-tell-1';
  sink.add('disc', x, y, a*.91, b*.87, rot, 0x82401d, alpha*.65);
  const offset = Math.min(a,b)*.36;
  const px = x + Math.cos(item.angle)*offset, py = y + Math.sin(item.angle)*offset;
  sink.add('disc', px, py, a*.61, b*.59, rot, lit ? 0xf9a422 : 0xb17b36, alpha);
  sink.add('disc', px, py, a*.43, b*.49, rot, lit ? 0xffde72 : 0xd8a659, alpha);
  sink.add('diamond', px, py, a*.56, b*1.13, rot, 0x140e13, alpha);
  sink.add('disc', px-a*.21, py-b*.22, a*.13, b*.13, rot, 0xfff5bf, alpha);
}
