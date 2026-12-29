import type { WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import type { Enemy } from '../sim/contract/index';
import { FLAG } from './sheets/words';
import { frameInfo } from './sheets/pack';

export const SAND_ERUPT = 'sand-erupt';

const lands: Readonly<Record<string, number>> = {
  enemy_la2_root_creeper: 2,
  enemy_la3_mud_lurker: 3,
  enemy_la4_dune_wyrmling: 4,
  enemy_la5_ice_burrower: 5,
};

const soil: Readonly<Record<number, readonly [number, number, number]>> = {
  2: [0x392720, 0x95633d, 0xc7a46a],
  3: [0x283832, 0x706242, 0xb1bd8a],
  4: [0x69452e, 0xcf995d, 0xf0c988],
};

// Digging is still interruptible. Travel ends before the target returns:
// the first wind-up key marks only the seam, the second exposes the head.
export function sandBelow(e: Enemy): boolean {
  if (e.gone || (e.form !== 'regular' && e.form !== 'elite') || !lands[e.body]) return false;
  return e.pose === 'under' || (!e.targetable && e.act?.state === 'tell' &&
    (e.act.card === 'Erupt, Burrower' || e.act.card === 'Double Break, elite Burrower'));
}

export function sandErupt(e: Enemy, alpha: number) {
  const seam = e.pose !== 'under';
  const dx = e.pos.x - e.prev.x, dy = e.pos.y - e.prev.y;
  // Anchor the stationary ridge to the actual fissure, not the last
  // interpolated point of travel or the rider's current position.
  const dir = seam ? e.act?.dir : undefined;
  return {
    kind: 'warning' as const, look: SAND_ERUPT, form: '', id: e.id, size: e.radius,
    x: seam ? e.pos.x : e.prev.x + alpha * dx,
    y: seam ? e.pos.y : e.prev.y + alpha * dy,
    angle: dir ? Math.atan2(dir.y, dir.x) : Math.atan2(dy, dx),
    t: seam ? 1 : 0, value: lands[e.body]!,
  };
}

/** A low wake on the floor, underneath the Erupt warning. No body shadow. */
export function paintSandErupt(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  if (it.kind !== 'warning' || it.look !== SAND_ERUPT || !(it.size > 0)) return;
  const c = Math.cos(it.angle), s = Math.sin(it.angle);
  const r = it.size, seam = it.t === 1;
  const [dark, mid, light] = soil[it.value] ?? soil[4]!;
  const ripple = 'floor-la4/wind_0', grit = 'floor-la4/grit_2';
  const sand = it.value === 4 && frameInfo(ripple) && frameInfo(grit);
  const roots = 'field-la2/enemy_la2_root_creeper';
  const wood = it.value === 2 && sink.part && frameInfo(roots);
  for (let i = seam ? 0 : 3; i >= 0; i--) {
    const scale = r * (1 - i * .19);
    const back = i * .54 * r, side = i % 2 ? .1 * r : 0;
    const x = it.x - c * back - s * side, y = it.y - s * back + c * side;
    const a = (seam ? .78 : .48) * scale, b = (seam ? .44 : .85) * scale;
    const tilt = it.angle + (i % 2 ? .35 : -.35);
    if (sand) {
      // A broken crest across the wake, turning along the locked seam.
      // Neither a wall nor a second outline around the Erupt warning.
      const angle = seam ? it.angle : it.angle + Math.PI / 2;
      const width = 2 * Math.max(a, b), depth = 2 * Math.min(a, b);
      sink.picture(ripple, x, y, width, depth, angle, 0x69452e, .95, .5, .5);
      sink.picture(grit, x, y, width, depth, angle + (i % 2) * Math.PI, 0xffffff, 1, .5, .5);
    } else if (it.value === 2) {
      // Knotted roots lift the loam at alternate angles.
      sink.add('disc', x, y, a, b, tilt, dark, .9);
      sink.add('disc', x, y - .07 * scale, a * .76, b * .88, tilt, mid, 1);
      if (wood && sink.part && wood.w === 192 && wood.h === 131) {
        // Only the trailing root fan, never the claws, eyes or beak.
        // The cut end tucks into the ridge. Stop heaving at the lock.
        const pulse = seam || it.flags & FLAG.reduceMotion ? 0 :
          Math.sin((sink.now ?? 0) * .36 - i * 1.5);
        const unit = scale * (.022 + .003 * pulse);
        const turn = seam ? it.angle + .91 : tilt + .14 * pulse;
        sink.part(roots, x, y, wood.w * unit, (i % 2 ? -1 : 1) * wood.h * unit,
          turn, 0xffedc4, 1 - .15 * i, 39 / wood.w, 82 / wood.h, false,
          x - 39 * unit, y - 45 * unit, x + 18 * unit, y + 45 * unit);
      } else sink.add('box', x, y - .12 * scale, a * .32, b * 1.44, tilt, light, .9);
    } else if (it.value === 5) {
      // Shards buckle across the moving trace, then settle along the locked fissure.
      const angle = seam ? it.angle : tilt + Math.PI / 2;
      sink.picture('body-ice/heap', x, y, 2 * Math.max(a, b), 2 * Math.min(a, b),
        angle, 0xffffff, 1 - i * .14, .5, .5);
    } else {
      sink.add('disc', x, y, a, b, it.angle, dark, .85);
      sink.add('disc', x, y - .08 * scale, a * .89, b * .81, it.angle, mid, 1);
      if (it.value === 3) {
        sink.add('annulus', x, y, a * .76, b * .72, it.angle, light, .88, .74);
        // The Lurker's bubbles travel only while submerged. At lock the
        // stationary ridge stays underneath the fixed Fissure instead.
        if (!seam) {
          const t = it.flags & FLAG.reduceMotion ? .5 : ((sink.now ?? 0) / 18 + i * .29) % 1;
          const offset = (i % 2 ? -1 : 1) * b * .35;
          const bx = x - s * offset, by = y + c * offset;
          const size = a * (.29 + .36 * t);
          if (t < .75) {
            sink.add('disc', bx, by, size, size, 0, dark, 1);
            sink.add('disc', bx, by, size * .74, size * .74, 0, light, 1);
            sink.add('disc', bx - size * .22, by - size * .25, size * .28, size * .22, 0, 0xe0eee2, 1);
          } else {
            sink.add('annulus', bx, by, size, size * .68, it.angle, light, 4 * (1 - t), .69);
          }
        }
      } else sink.add('disc', x, y - .14 * scale, a * .57, b * .49, it.angle, light, .93);
    }
  }
}
