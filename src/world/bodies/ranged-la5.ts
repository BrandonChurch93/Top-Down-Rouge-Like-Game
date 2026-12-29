import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { FLAG } from '../sheets/words';

const ink = 0x0b0b15;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** EN18-4 and EN18-5. The two tiers have the same grip, crystal and
 * mine socket in the atlas. w carries the mirror about the boot anchor. */
export function rangedLA5(item: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>, key: string, x: number, y: number,
  w: number, h: number, rot: number): void {
  if ((item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const bolt = item.card === 'Single Bolt, Skirmisher';
  if (!bolt && item.card !== 'Lit Fuse, Sapper') return;
  const tell = item.state === 'tell';
  if (!tell) return;
  const tough = key.startsWith('field-la5-tough/');
  const prefix = tough ? 'field-la5-tough/enemy_la5_' : 'field-la5/enemy_la5_';
  // The standing Wisp keeps the tell's cage at (94,95); only its outer
  // crystals differ. The Javelineer's raised grip still needs its tell.
  const base = prefix + (bolt ? 'rime_javelineer' : 'shatter_wisp');
  if (key !== base + '_tell' && (bolt || key !== base)) return;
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
    // Only the draw needs a grip. The release cut has its own open hand.
    for (let i = -1; i <= 1; i++) {
      const u = 54 - 3*draw + i*6;
      part('box', u, 43, 7, 14, .16, ink);
      part('box', u, 43, 4, 10, .16, metal);
    }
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
  if (sink.part) {
    // EN18-5: turn the iron cage itself. Trim the corners off its spinning
    // disk so the fixed outer crystals never orbit the fuse with it.
    const dx = cx*sx - w/2, dy = cy*sy - h;
    const px = x + c*dx - s*dy, py = y + s*dx + c*dy;
    for (let i = -3; i <= 3; i++) {
      const half = Math.sqrt(35*35 - (i*10)**2)*Math.abs(sx);
      sink.part(key, px, py, w, h, rot + face*spin, 0xffffff, 1, cx/162, cy/192, false,
        px-half, py+(i*10-5)*sy, px+half, py+(i*10+5)*sy);
    }
  } else for (let i = 0; i < 5; i++) {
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
