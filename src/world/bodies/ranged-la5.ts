import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const ink = 0x0b0b15;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** EN18-4 and EN18-5. The two tiers have the same grip, crystal and
 * mine socket in the atlas. w carries the mirror about the boot anchor. */
export function rangedLA5(item: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number): void {
  if ((item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const bolt = item.card === 'Single Bolt, Skirmisher';
  if (!bolt && item.card !== 'Lit Fuse, Sapper') return;
  const tell = item.state === 'tell';
  if (!tell && !(bolt && item.state === 'strike')) return;
  const tough = key.startsWith('field-la5-tough/');
  const prefix = tough ? 'field-la5-tough/enemy_la5_' : 'field-la5/enemy_la5_';
  if (key !== prefix + (bolt ? 'rime_javelineer' : 'shatter_wisp') + (tell ? '_tell' : '_strike')) return;
  const from = item.stateSince, until = item.until, now = sink.now;
  if (from === undefined || until === undefined || now === undefined || now < from || now >= until) return;
  const t = (now - from) / (until - from);
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  const face = Math.sign(w), sx = w / (bolt ? 192 : 162), sy = h / 192;
  const c = Math.cos(rot), s = Math.sin(rot);
  function part(shape: 'box' | 'diamond' | 'disc', u: number, v: number,
    a: number, b: number, turn: number, colour: number) {
    const dx = u * sx - w / 2, dy = v * sy - h;
    sink.add(shape, x + c*dx - s*dy, y + s*dx + c*dy, a*sy, b*sy, rot + face*turn, colour, 1);
  }

  if (bolt) {
    // World-space lock, not the rider's current position or the sprite lean.
    const aim = Math.atan2(Math.sin(item.angle - rot), face * Math.cos(item.angle - rot));
    const metal = tough ? 0xf3ead5 : 0xc28a60;
    const draw = quiet ? 1 : clamp(t * 1.5);
    const kick = quiet ? 0 : Math.sin(Math.PI * t);
    const handX = tell ? 63 - 14*draw : 170 + 8*kick*Math.cos(aim);
    const handY = tell ? 43 : 86 + 8*kick*Math.sin(aim);
    // Fingers draw back over the painted shaft. At S1 only the opening
    // throwing hand remains; the travelling javelin belongs to the shot.
    for (let i = -1; i <= 1; i++) {
      const a = tell ? 0.16 : aim + i*0.32;
      const u = tell ? handX + i*6 : handX + 6*Math.cos(a) - i*5*Math.sin(aim);
      const v = tell ? handY : handY + 6*Math.sin(a) + i*5*Math.cos(aim);
      part('box', u, v, tell ? 7 : 17, tell ? 14 : 7, a, ink);
      part('box', u, v, tell ? 4 : 13, tell ? 10 : 4, a, metal);
    }
    if (!tell) return;
    // W3 sight glint at the raised crimson crystal, pointing along the
    // original act direction even when the signed field cut leans back.
    const lock = t >= 2/3;
    const len = lock ? 32 : 18;
    const u = 134 + 8*Math.cos(aim), v = 42 + 8*Math.sin(aim);
    part('diamond', u, v, 21, len + 6, aim + Math.PI/2, ink);
    part('diamond', u, v, 15, len, aim + Math.PI/2, 0xcd2449);
    if (lock) {
      part('diamond', u, v, 9, 25, aim + Math.PI/2, 0xffefea);
      part('diamond', u, v, 7, 19, aim, 0xffefea);
    }
    return;
  }

  // Lit Fuse is a hovering iron mine. Turn the studded band across the
  // casing, winding the bright bead into its socket. Never seed a ray:
  // the body is gone on S1, including when killed before detonation.
  const spin = quiet ? 0.4 : 2*Math.PI*(0.25*t + 0.75*t*t);
  const progress = quiet ? Math.floor(t*3)/2 : t;
  const ice = tough ? 0xfff9e8 : 0x89ecff;
  const cx = 94, cy = 95;
  for (let i = 0; i < 5; i++) {
    const a = spin + i*2*Math.PI/5;
    const u = cx + 34*Math.cos(a), v = cy + 30*Math.sin(a);
    part('box', u, v, 12, 20, a, ink);
    part('diamond', u, v, 12, 15, a, ice);
  }
  const r = 7 + progress*8;
  part('disc', cx, cy, r + 4, r + 4, 0, ink);
  part('disc', cx, cy, r, r, 0, tough ? 0x9cb5c9 : 0x2574a7);
  part('diamond', cx, cy, r*1.5, r*1.7, spin, ice);
  const fuse = 34*(1-progress);
  part('disc', cx + fuse*Math.cos(spin), cy + fuse*Math.sin(spin), 6, 6, 0, 0xffffff);
}
