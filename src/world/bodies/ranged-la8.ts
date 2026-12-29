import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { cantorSocket, standingSocket } from './bolt-la8';

const ink = 0x190f0c, bronze = 0xba712e, amber = 0xffba42, ivory = 0xffefc5;

export function rangedLA8(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  const tell = item.state === 'tell';
  if ((!tell && item.state !== 'strike') || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving) ||
      item.stateSince === undefined || item.until === undefined) return;
  const cantor = item.card === 'Single Bolt, Skirmisher';
  if (!cantor && item.card !== 'Lit Fuse, Sapper') return;
  const body = cantor ? 'enemy_la8_choir_cantor' : 'enemy_la8_votive_censer';
  const standing = item.form === 'regular' && key === 'field-la8/' + body && (cantor || tell);
  if (!standing && !key.endsWith('/' + body + (tell ? '_tell' : '_strike'))) return;
  const now = sink.now ?? item.stateSince;
  if (now < item.stateSince || now >= item.until) return;
  const t = (now - item.stateSince)/(item.until - item.stateSince);
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  const tough = key.startsWith('field-la8-tough/');
  const hot = tough ? 0xfffcf3 : ivory;
  const c = Math.cos(rot), s = Math.sin(rot);

  // Both tiers share the same foot anchor. Keep even the narrow Cantor’s
  // top socket attached as the field painter stretches and mirrors the cut.
  function part(shape: 'diamond' | 'box' | 'disc', u: number, v: number,
    width: number, height: number, color: number, tilt = 0, alpha = 1) {
    const dx = (u-.5)*w, dy = (v-1)*h;
    sink.add(shape, x+dx*c-dy*s, y+dx*s+dy*c, h*width, h*height,
      rot+Math.sign(w)*tilt, color, alpha);
  }

  if (cantor) {
    // The vertical sceptre turns almost horizontal on release. Its finial
    // changes sockets, but the bolt itself belongs to the projectile painter.
    const { u, v } = standing ? standingSocket : tell ? { u: .275, v: .254 } : cantorSocket;
    const charge = tell ? .32+.68*t : 1-.8*t;
    const tilt = tell || standing ? 0 : Math.PI/2-.36;
    const length = .07+.09*charge;
    part('diamond', u, v, .098, length+.024, ink, tilt);
    part('diamond', u, v, .076, length, tough ? ivory : amber, tilt);
    part('diamond', u, v, .048*charge, length*.78, hot, tilt);
    if (tell) {
      // The Cantor has no ground line. Seat the chime on the inner lip
      // facing the locked bolt, not on both sides of the halo. Both cuts
      // centre the oval at (29.5,18) of 59x192. Unlean the ray, not the
      // painted socket; a mirrored body must never mirror the world aim.
      const a = item.angle, local = a-rot;
      const radius = 1/Math.hypot(Math.cos(local)/(.425*w), Math.sin(local)/(.071*h));
      const reach = radius*(quiet ? .72 : .54+.26*Math.min(1, t*1.5));
      const cx = x + h*(1-18/192)*s + reach*Math.cos(a);
      const cy = y - h*(1-18/192)*c + reach*Math.sin(a);
      const length = h*(quiet ? .116 : .09+.043*t);
      sink.add('diamond', cx, cy, length+.03*h, .071*h, a, ink, 1);
      sink.add('diamond', cx, cy, length, .048*h, a, hot, 1);
    }
    return;
  }

  if (tell) {
    // Expose the amber core behind the actual pair of centre cage windows.
    // The upright 170×192 cage sits higher than the compressed tell.
    const core = standing ? 103/192 : .607, lid = standing ? 77/192 : .39;
    for (const u of standing ? [69/170, 105/170] : [.405, .625]) {
      part('disc', u, core, .045, .084, 0x391e11);
      part('disc', u, core, .04, .076, tough ? ivory : amber);
      part('disc', u, core, .021+.018*t, .017+.058*t, hot);
    }
    const fuse = .11*(1-t);
    part('box', .51, lid-fuse/2, .023, fuse, ink);
    part('diamond', .51, lid-fuse, .095, .114, ink);
    part('diamond', .51, lid-fuse, .068, .081, tough ? ivory : amber);
    part('diamond', .51, lid-fuse, .039, .055, hot);
  } else {
    // Only the scene's retained Lit Fuse body strikes. Dead Fuse has no
    // such beat and must not appear to fire a second rider-facing attack.
    const spread = quiet ? .6 : t;
    for (const side of [-1, 1]) {
      const u = .51+side*(.23+.19*spread), v = .5-.17*spread;
      const a = side*(.32+.75*spread);
      part('box', u, v, .055, .17, ink, a, 1-t);
      part('box', u, v, .028, .147, tough ? ivory : bronze, a, 1-t);
    }
  }
}
