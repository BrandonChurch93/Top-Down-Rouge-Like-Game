import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// The strike cut drives both points forward for Rush. Only the standing
// cut separates the arms and uncovers the chest for the two-sided finish.
export function spreadBlades(it: WorldItem): boolean {
  return it.look === 'enemy_la6_dread_champion' && it.card === 'X-Cleave Finish, Dread Champion' &&
    it.state === 'strike';
}

/** The two poses already carry both swords and all three orbs. Light the
 * working edges / focus the leading orb on those cuts, never on the floor. */
export function eliteLA6(it: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  if (it.deadAt !== undefined ||
      it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const cross = it.card === 'X-Cleave Finish, Dread Champion' && it.look === 'enemy_la6_dread_champion';
  const lock = it.card === 'Tri-Orb Barrage, Brimstone Warlock' && it.look === 'enemy_la6_brimstone_warlock';
  const telling = it.state === 'tell' && key.endsWith('/' + it.look + '_tell');
  const spread = spreadBlades(it) && key.endsWith('/' + it.look);
  if (!lock && !spread && !(cross && telling)) return;
  const start = it.stateSince, end = it.until, now = sink.now ?? start;
  if (start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  const phase = (now - start) / (end - start);
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  // The Champion's crossed and open poses share a canvas.
  const sx = w / (cross ? 507 : 506), sy = h / (cross ? 314 : 396);
  const unit = Math.min(Math.abs(sx), sy);
  const c = Math.cos(rot), s = Math.sin(rot);
  function point(px: number, py: number) {
    const u = px * sx - w / 2, v = py * sy - h;
    return { x: x + u*c - v*s, y: y + u*s + v*c };
  }
  if (cross) {
    // The far blade disappears under the near one. Leave that occlusion
    // and the original ink contour intact. Both edges lock white at W4.
    const heat = spread || quiet ? 1 : Math.min(1, phase / 0.8);
    function bevel(ax: number, ay: number, bx: number, by: number) {
      const a = point(ax, ay), b = point(bx, by);
      const dx = b.x - a.x, dy = b.y - a.y;
      const mx = (a.x + b.x)/2, my = (a.y + b.y)/2;
      const r = Math.hypot(dx, dy)/2, angle = Math.atan2(dy, dx);
      sink.add('disc', mx, my, r, 8*unit, angle, 0x701916, 1);
      sink.add('disc', mx, my, r*0.97, 6*unit, angle, 0xff9824, 1);
      sink.add('disc', mx, my, r*(0.35 + 0.58*heat), (2 + 2*heat)*unit, angle, 0xfff9cb, 1);
    }
    if (spread) {
      bevel(113, 166, 199, 227);
      bevel(353, 170, 490, 203);
      return;
    }
    bevel(170, 75, 210, 107);
    bevel(248, 130, 287, 158);
    bevel(192, 169, 281, 81);
    return;
  }
  // The outboard orb always moves into the shot. The strike cut already
  // omits that orb, but the standing and re-aim cuts carry all three.
  const slot = it.orbIndex ?? 0;
  function spent(px: number, py: number, fade = 1) {
    const p = point(px, py);
    sink.add('disc', p.x, p.y, 23*unit, 23*unit, 0, 0x211724, fade);
    sink.add('disc', p.x, p.y, 15*unit, 15*unit, 0, 0x53404b, fade);
  }
  if (!telling) {
    if (it.state !== 'strike' && it.state !== 'recover') return;
    if (key.endsWith('/' + it.look + '_strike')) {
      if (slot >= 1) spent(411, 211);
      if (slot === 2) spent(425, 62);
    } else if (key.endsWith('/' + it.look)) {
      const fade = slot === 2 && !quiet ? Math.min(1, (1-phase)*2) : 1;
      spent(478, 144, fade);
      if (slot >= 1) spent(416, 177, fade);
      if (slot === 2) spent(429, 99, fade);
    }
    return;
  }
  if (slot >= 1) spent(412, 146);
  if (slot === 2) spent(393, 39);
  const orb = point(467, 84);
  const r = (quiet ? 37 : 37 + 10*Math.max(0, 1 - 2*phase))*unit;
  sink.add('annulus', orb.x, orb.y, r, r, 0, 0x160f17, 1, 0.69);
  sink.add('annulus', orb.x, orb.y, r*0.93, r*0.93, 0, 0xffb470, 1, 0.83);
  // Only the pivot mirrors. The act's bearing is already in world space.
  const dx = Math.cos(it.angle), dy = Math.sin(it.angle);
  const fx = orb.x + r*dx, fy = orb.y + r*dy;
  sink.add('diamond', fx, fy, 44*unit, 23*unit, it.angle, 0x160f17, 1);
  sink.add('diamond', fx, fy, 31*unit, 14*unit, it.angle, 0xfff4ca, 1);
}
