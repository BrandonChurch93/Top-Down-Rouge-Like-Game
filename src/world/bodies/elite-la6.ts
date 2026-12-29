import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { views } from '../../data/index';
import { FLAG } from '../sheets/words';
import { shieldDown } from './shove-la6';

const fan = 'Fan Shot, elite Skirmisher';
const standingOrbs = [[478, 144], [416, 177], [429, 99]] as const;
const spreadRad = views.behaviourAttacks.cards[fan].numbers.raySpread_deg! * Math.PI / 180;

export function mustering(it: WorldItem): boolean {
  return it.look === 'enemy_la6_brimstone_warlock' && it.card === 'Cinder Muster, Brimstone Warlock';
}

// EN26: grip at (102,180) on the 506×396 canvas. Swing the spiked head
// around that hand, then drive the entire grip down as the Thralls rise.
export function musterBend(it: WorldItem, sink: WorldSink): PictureBend | undefined {
  const { state, stateSince, until } = it, now = sink.now;
  if (it.deadAt !== undefined || it.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      stateSince === undefined || until === undefined || now === undefined || now < stateSince || now >= until ||
      (state !== 'tell' && state !== 'strike' && state !== 'recover')) return;
  const t = (now - stateSince) / (until - stateSince);
  const ease = (u: number) => .5 - .5 * Math.cos(Math.PI * Math.min(1, u));
  const swing = state === 'tell' ? ease(t * 1.5) : state === 'strike' ? 1 : 1 - ease(t);
  const rap = state === 'tell' ? 0 : state === 'strike' ? ease(t * 4) : 1 - ease(t * 1.7);
  const angle = -.45 * swing - .18 * rap;
  const c = Math.cos(angle), s = Math.sin(angle);
  const points = [];
  for (const y of [0, 62, 134, 180, 228, 296, 396]) {
    for (const x of [0, 58, 102, 146, 208, 300, 506]) {
      const weight = x >= 208 || y === 396 ? 0 : y >= 228 ? .45 : 1;
      const u = x - 102, v = y - 180;
      points.push({ u: x / 506, v: y / 396,
        du: weight * ((c - 1) * u - s * v + 16 * swing) / 506,
        dv: weight * (s * u + (c - 1) * v - 30 * swing + 56 * rap) / 396 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}

// The strike cut drives both points forward for Rush. Only the standing
// cut separates the arms and uncovers the chest for the two-sided finish.
export function spreadBlades(it: WorldItem): boolean {
  // Both Knight cards need the lowered standing cut from the first
  // unguarded tick, not the six-tick follow-through of a short attack.
  if (shieldDown(it)) return true;
  // The Warlock's barrage strike spends an orb. Muster keeps all three.
  if (mustering(it)) return true;
  return it.look === 'enemy_la6_dread_champion' && it.card === 'X-Cleave Finish, Dread Champion' &&
    it.state === 'strike';
}

/** The two poses already carry both swords and all three orbs. Light the
 * working edges / focus the leading orb on those cuts, never on the floor. */
export function eliteLA6(it: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  if (it.deadAt !== undefined ||
      it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const cross = it.card === 'X-Cleave Finish, Dread Champion' && it.look === 'enemy_la6_dread_champion';
  const lock = it.card === 'Tri-Orb Barrage, Brimstone Warlock' && it.look === 'enemy_la6_brimstone_warlock';
  const telling = it.state === 'tell' && key.endsWith('/' + it.look + '_tell');
  const standingTell = it.state === 'tell' && key.endsWith('/' + it.look);
  const fork = (telling || standingTell) && it.card === fan && it.look === 'enemy_la6_cinder_acolyte';
  const spread = cross && spreadBlades(it) && key.endsWith('/' + it.look);
  if (!lock && !spread && !fork && !(cross && (telling || standingTell))) return;
  const start = it.stateSince, end = it.until, now = sink.now ?? start;
  if (start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  const phase = (now - start) / (end - start);
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  if (fork) {
    // Only the raised ember clears the volley bend. The standing palm
    // sits inside it; mirror the socket but not the three locked bearings.
    if (phase < .75) return;
    const u = ((telling ? 140 : 155)/175 - .5)*w, v = ((telling ? 47 : 67)/192 - 1)*h;
    const weight = telling ? 1 : bend && bend.from !== bend.to
      ? Math.max(0, Math.min(1, (v - bend.from)/(bend.to - bend.from))) : 0;
    const px = x + u*Math.cos(rot) - v*Math.sin(rot) + weight*(bend?.dx ?? 0);
    const py = y + u*Math.sin(rot) + v*Math.cos(rot) + weight*(bend?.dy ?? 0);
    const reach = h * (quiet ? .21 : .12 + .09*Math.min(1, (phase - .75)*6));
    for (const side of [-1, 0, 1]) {
      const a = it.angle + side*spreadRad;
      const cx = px + .5*reach*Math.cos(a), cy = py + .5*reach*Math.sin(a);
      sink.add('disc', cx, cy, .52*reach, .029*h, a, 0x140e13, 1);
      sink.add('disc', cx, cy, .48*reach, .018*h, a, 0xcd2449, 1);
      sink.add('disc', cx, cy, .44*reach, .009*h, a, 0xffedd5, 1);
    }
    return;
  }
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
    if (spread || standingTell) {
      // No crossed cut yet: gather light from both hilts along the open
      // blades, reaching the strike's full edges at the W4 lock.
      const reach = .35 + .65*heat;
      bevel(113, 166, 113 + 86*reach, 166 + 61*reach);
      bevel(353, 170, 353 + 137*reach, 170 + 33*reach);
      return;
    }
    bevel(170, 75, 210, 107);
    bevel(248, 130, 287, 158);
    bevel(192, 169, 281, 81);
    return;
  }
  // The dedicated re-aim rotates the next orb outboard. On the standing
  // cut the gems stay fixed, so the focus must move instead.
  const slot = it.orbIndex ?? 0;
  function spent(px: number, py: number, fade = 1) {
    const p = point(px, py);
    sink.add('disc', p.x, p.y, 23*unit, 23*unit, 0, 0x211724, fade);
    sink.add('disc', p.x, p.y, 15*unit, 15*unit, 0, 0x53404b, fade);
  }
  if (!telling && !standingTell) {
    if (it.state !== 'strike' && it.state !== 'recover') return;
    if (key.endsWith('/' + it.look + '_strike')) {
      if (slot >= 1) spent(411, 211);
      if (slot === 2) spent(425, 62);
    } else if (key.endsWith('/' + it.look)) {
      const fade = slot === 2 && !quiet ? Math.min(1, (1-phase)*2) : 1;
      for (let i = 0; i <= slot && i < standingOrbs.length; i++) {
        const [ox, oy] = standingOrbs[i]!;
        spent(ox, oy, fade);
      }
    }
    return;
  }
  if (standingTell) {
    if (slot >= 1) spent(...standingOrbs[0]);
    if (slot === 2) spent(...standingOrbs[1]);
  } else {
    if (slot >= 1) spent(412, 146);
    if (slot === 2) spent(393, 39);
  }
  const [ox, oy] = standingOrbs[slot] ?? standingOrbs[0];
  const orb = telling ? point(467, 84) : point(ox, oy);
  const r = (quiet ? 37 : 37 + 10*Math.max(0, 1 - 2*phase))*unit;
  sink.add('annulus', orb.x, orb.y, r, r, 0, 0x160f17, 1, 0.69);
  sink.add('annulus', orb.x, orb.y, r*0.93, r*0.93, 0, 0xffb470, 1, 0.83);
  // Only the pivot mirrors. The act's bearing is already in world space.
  const dx = Math.cos(it.angle), dy = Math.sin(it.angle);
  const fx = orb.x + r*dx, fy = orb.y + r*dy;
  sink.add('diamond', fx, fy, 44*unit, 23*unit, it.angle, 0x160f17, 1);
  sink.add('diamond', fx, fy, 31*unit, 14*unit, it.angle, 0xfff4ca, 1);
}
