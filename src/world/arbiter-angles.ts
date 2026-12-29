import type { WorldItem, WorldSink } from '../contracts/world';
import { marksmanOwn } from '../sim/boss/marksman';
import { FIXED_ANGLES_KEY, haloOf } from '../sim/boss/marksman-la8';
import type { BossFight } from '../sim/contract/index';
import { FLAG } from './sheets/words';

const step = Math.PI / 4;
const grind = -1, jam = -2;

/** Bits clockwise from east. The signature's last bearing persists after
 * release, so read actual pending lines, not the rider or the last click. */
export function arbiterAngles(fight: BossFight, now: number): number | undefined {
  if (fight.stage !== 'fight' || !fight.own[FIXED_ANGLES_KEY]) return;
  const mode = haloOf(fight);
  if (mode === 'grinds') return grind;
  if (mode === 'jammed') return jam;
  const own = marksmanOwn(fight);
  let mask = 0;
  for (const shot of own.shots) {
    if (shot.liveAt <= now || shot.attack !== own.attack) continue;
    if (shot.attack !== 'fan' && !(shot.attack === 'burst' && shot.nth === own.burst.shown - 1)) continue;
    const bearing = Math.atan2(shot.y1 - shot.y0, shot.x1 - shot.x0);
    mask |= 1 << ((Math.round(bearing / step) + 8) % 8);
  }
  return mask || undefined;
}

// M4 can retry on the opposite side and widen at close range. Never round
// its opening to a compass stop or infer it from the current rider position.
export function arbiterWall(fight: BossFight, now: number): number[] | undefined {
  if (fight.stage !== 'fight' || !fight.own[FIXED_ANGLES_KEY]) return;
  const own = marksmanOwn(fight);
  if (own.attack !== 'wall' || own.phase !== 'tell') return;
  const angles = own.shots.filter(s => s.attack === 'wall' && s.liveAt > now)
    .map(s => Math.atan2(s.y1 - s.y0, s.x1 - s.x0));
  return angles.length ? angles : undefined;
}

/** Halo centres on the packed 182 x 320 cuts. Mirror and lean the pivot with
 * the body, but never mirror the compass directions the player reads. */
export function paintArbiterAngles(item: WorldItem & { arbiterAngles?: number | undefined },
  sink: WorldSink, key: string, x: number, y: number, w: number, h: number, rot: number, phase = 1): void {
  const mask = item.arbiterAngles;
  if (item.look !== 'enemy_la8_arbiter_of_rays' || key.endsWith('_fall')) return;
  const [px, py] = key.endsWith('_tell') ? [102, 55] as const : key.endsWith('_strike') ? [90, 60] as const
    : key.endsWith('_open') ? [98, 116] as const : [98, 49] as const;
  const u = (px / 182 - 0.5) * w, v = (py / 320 - 1) * h;
  const cx = x + u*Math.cos(rot) - v*Math.sin(rot), cy = y + u*Math.sin(rot) + v*Math.cos(rot);
  const scale = Math.min(Math.abs(w) / 182, h / 320);
  // The sceptre fires the current line while the halo can already be
  // aimed at a different compass stop. Both sit above the grip hinge.
  if (item.arbiterRelease !== undefined && sink.now !== undefined && item.card === 'M2' &&
      item.state === 'strike' && key.endsWith('_strike') && item.deadAt === undefined &&
      !(item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.untargetable))) {
    const age = sink.now - item.arbiterRelease;
    if (age >= 0 && age < 5) {
      const sx = (143/182 - .5)*w, sy = (139/320 - 1)*h;
      const bx = x + sx*Math.cos(rot) - sy*Math.sin(rot);
      const by = y + sx*Math.sin(rot) + sy*Math.cos(rot);
      const still = item.flags & FLAG.reduceMotion || sink.flashing === 'off' || sink.flashing === 'reduced';
      const reach = scale * (still ? 23 : 36 - 3*age);
      const a = item.angle, dx = bx + reach*.58*Math.cos(a), dy = by + reach*.58*Math.sin(a);
      sink.add('diamond', dx, dy, reach*2, 24*scale, a, 0x25180f, 1);
      sink.add('diamond', dx, dy, reach*1.8, 17*scale, a, 0xffbe49, 1);
      if (!still) sink.add('diamond', dx, dy, reach*1.6, 9*scale, a, 0xfff9db, 1);
    }
  }
  if (item.arbiterWall) {
    // Send opposed glints down the exposed crescent and round the front
    // rim. Only the metal turns; the projected tips hold their world angles.
    const turn = item.flags & FLAG.reduceMotion ? 0 : phase * Math.PI;
    for (let i = 0; i < 5; i++) {
      const a = 2.2 + (i*Math.PI/8 + turn) % (5*Math.PI/8);
      const u = (76 - px + 47*Math.cos(a) - 26*Math.sin(a))*w/182;
      const v = (57 - py + 41*Math.cos(a) + 30*Math.sin(a))*h/320;
      const b = i*2*Math.PI/5 - turn;
      sink.add('disc', cx + u*Math.cos(rot) - v*Math.sin(rot), cy + u*Math.sin(rot) + v*Math.cos(rot),
        6*scale, 6*scale, 0, 0xffedaa, 1);
      sink.add('disc', cx + 36*scale*Math.cos(b)*Math.sign(w), cy + 36*scale*Math.sin(b),
        6*scale, 6*scale, 0, 0xffedaa, 1);
    }
    for (const a of item.arbiterWall) {
      const bx = cx + 55*scale*Math.cos(a), by = cy + 55*scale*Math.sin(a);
      sink.add('diamond', bx, by, 26*scale, 12*scale, a, 0x130f12, 1);
      sink.add('diamond', bx, by, 21*scale, 8*scale, a, 0xffbc42, 1);
      sink.add('diamond', bx, by, 16*scale, 5*scale, a, 0xfff7cf, 1);
    }
    return;
  }
  if (!mask) return;
  const moving = mask === grind && !(item.flags & FLAG.reduceMotion);
  const shift = mask === jam ? step/2 : moving ? (sink.now ?? 0) * 0.046 : 0;
  if (mask < 0) {
    // The halo grinds, but the floor's compass never does. Keep the eight
    // stops outside the moving notches, round and dim unlike firing tips.
    const point = Math.max(sink.pointL ?? 0, sink.pixelL ?? 0);
    const radius = Math.max(4*scale, 1.2*point);
    for (let i = 0; i < 8; i++) {
      const dx = cx + 58*scale*Math.cos(i*step), dy = cy + 58*scale*Math.sin(i*step);
      sink.add('disc', dx, dy, radius*1.6, radius*1.6, 0, 0x130f12, 1);
      sink.add('disc', dx, dy, radius, radius, 0, 0xd8ba82, 1);
    }
    // Sparks drop from the lower stuck blades, never along a bearing.
    if (mask === jam) {
      const time = item.flags & FLAG.reduceMotion ? 0 : (sink.now ?? 0)/30;
      for (let i = 0; i < 4; i++) {
        const a = (i % 2 ? 2.5 : .5)*step;
        const t = (time + (i + .5)/4) % 1;
        const sx = cx + 40*scale*Math.cos(a), sy = cy + (40*Math.sin(a) + 12 + 50*t*t)*scale;
        sink.add('diamond', sx, sy, 7*scale, 15*scale, 0, 0xffbd54, 1 - t*t);
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    if (mask > 0 ? !(mask & (1 << i)) : i % 2 !== 0) continue;
    const a = i * step + shift;
    const bx = cx + 40*scale*Math.cos(a), by = cy + 40*scale*Math.sin(a);
    // A grinding or jammed blade has a dull transverse notch, never a ray tip.
    const along = mask < 0 ? a + Math.PI/2 : a;
    const length = (mask < 0 ? 17 : 29)*scale;
    sink.add('diamond', bx, by, length, 15*scale, along, 0x130f12, 1);
    sink.add('diamond', bx, by, length*0.76, 10*scale, along, mask < 0 ? 0xd99640 : 0xffdc6d, 1);
    if (mask > 0) sink.add('diamond', bx, by, length*0.54, 5*scale, a, 0xfff7cf, 1);
  }
}
