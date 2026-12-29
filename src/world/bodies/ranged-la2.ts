import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { callLA2 } from '../marks/call-la2';

// EN12-4's tell has a horizontal arrow baked in. Its lean and the
// moving nock would reveal two tips even on a horizontal lock.
export function bareThornBow(item: WorldItem): boolean {
  return item.look === 'enemy_la2_thorn_archer' && item.card === 'Single Bolt, Skirmisher' &&
    item.form === 'regular';
}

export function rangedLA2(item: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number): void {
  const { stateSince, until, card, look } = item;
  // A raised Thrall pursues before it can touch. Carry the pale tips
  // from its call, not the stationary spawn ring, until its feet are live.
  if (look === 'enemy_la2_briar_thrall' && item.form === 'regular' &&
      item.raiseRise !== undefined && item.raiseRise < 1 && item.deadAt === undefined) {
    const uncurl = item.flags & FLAG.reduceMotion ? 0 : 1 - item.raiseRise;
    callLA2(sink, item.x, item.y, .42, uncurl);
    return;
  }
  if ((item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
    item.state !== 'tell' || item.deadAt !== undefined ||
    item.flags & (FLAG.stunned | FLAG.leaving) || stateSince === undefined || until === undefined) return;
  const now = sink.now ?? stateSince;
  const bare = bareThornBow(item) && key.endsWith('_strike');
  // Without the bare cut the painted draw already carries the arrowhead.
  if (bareThornBow(item) && !bare) return;
  const archer = look === 'enemy_la2_thorn_archer' && card === 'Single Bolt, Skirmisher';
  const puff = look === 'enemy_la2_spore_puff' && card === 'Lit Fuse, Sapper';
  const dome = puff && item.form === 'regular' && key === 'field-la2/enemy_la2_spore_puff';
  if (now < stateSince || now >= until || (!bare && !dome && !key.endsWith('_tell'))) return;
  if (!archer && !puff) return;
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  const tough = key.startsWith('field-la2-tough/');
  const t = quiet ? .9 : (now - stateSince) / (until - stateSince);
  const c = Math.cos(rot), s = Math.sin(rot);
  const ink = 0x1c1316, ivory = 0xffedc4;
  function line(ax: number, ay: number, bx: number, by: number, width: number, colour: number) {
    const len = Math.hypot(bx-ax, by-ay), a = Math.atan2(by-ay, bx-ax);
    sink.add('box', (ax+bx)/2, (ay+by)/2, len+.018*h, width+.022*h, a, ink, 1);
    sink.add('box', (ax+bx)/2, (ay+by)/2, len, width, a, colour, 1);
  }
  if (archer) {
    // The bare cut raises the grip from row 76 to 69 on the 177 x 192 canvas.
    const grip = w*(bare ? .348 : .302), rise = h*(bare ? .641 : .604);
    const gx = x + c*grip + s*rise, gy = y + s*grip - c*rise;
    const ux = Math.cos(item.angle), uy = Math.sin(item.angle);
    const draw = Math.min(1, t*1.5);
    const pull = h*(.14 + .26*draw);
    const nx = gx - ux*pull, ny = gy - uy*pull;
    for (const v of bare ? [-.97, -.27] : [-.91, -.29])
      line(x + c*w*.14 - s*h*v, y + s*w*.14 + c*h*v, nx, ny, .011*h, tough ? ivory : 0xe3bc76);
    const out = h*.52 - pull;
    const tx = gx + ux*out, ty = gy + uy*out;
    line(nx, ny, tx, ty, .023*h, tough ? 0xaba399 : 0xddab62);
    sink.add('tri', tx, ty, .16*h, .105*h, item.angle, ink, 1);
    sink.add('tri', tx, ty, .128*h, .073*h, item.angle, 0xcd2449, 1);
    if (draw === 1) sink.add('disc', tx, ty, .024*h, .012*h, item.angle, ivory, 1);
    return;
  }

  // Reuse only the painted dome and gills. The lower 22% contains both
  // planted feet; enlarging the entire frame would slide them apart.
  const swell = Math.min(1, t*1.5);
  const cx = x + s*h*.22, cy = y - c*h*.22;
  const width = w*(1 + .21*swell), height = h*(1 + .27*swell);
  sink.picture(key, cx, cy, width, height, rot, 0xffffff, 1, .5, .78, false, .22);
  // Follow the split from the top of the spotted dome toward its centre.
  // On the primary the split ends higher, just above the right eye (138,81).
  const endU = dome ? .22 : .17, endV = dome ? .35 : .25;
  const u = width*(.01 + (endU-.01)*t), v = height*(-.64 + (.64-endV)*t);
  const fx = cx + c*u - s*v, fy = cy + s*u + c*v;
  line(fx, fy, cx + c*width*endU + s*height*endV, cy + s*width*endU - c*height*endV,
    .023*h, tough ? 0xd7fc50 : 0xffcd49);
  sink.add('disc', fx, fy, .065*h, .065*h, 0, ink, 1);
  sink.add('disc', fx, fy, .044*h, .044*h, 0, ivory, 1);
}
