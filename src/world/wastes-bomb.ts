import type { WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import type { State } from '../sim/contract/index';
import { kegLobAt, KEGS } from './effects/kegs';

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown'> & { readonly kind: string };

const COAL = 0x151116, SLATE = 0x352e31, FIRE = 0xf16b13, CORE = 0xffce61;
// Connected shell fractures in local radii, turning with the mass.
const cracks = [
  [-.86, -.12, -.42, -.32], [-.42, -.32, -.2, -.75], [-.42, -.32, .03, .08],
  [.03, .08, .55, -.16], [.55, -.16, .37, -.73], [.55, -.16, .84, .18],
  [.03, .08, -.11, .53], [-.11, .53, .29, .79], [-.11, .53, -.64, .61],
] as const;

function cinder(s: WorldSink, x: number, y: number, r: number, turn: number, boulder: boolean, time: number): void {
  if (boulder) {
    for (const a of [.18, .96]) s.add('box', x, y, r * 1.64, r * 1.64, a, COAL, 1);
    for (const a of [.18, .96]) s.add('box', x, y, r * 1.47, r * 1.47, a, SLATE, 1);
    for (const u of [-.49, .09, .53]) {
      const h = r * (.41 + .09 * Math.sin(time * 15 + u * 8));
      s.add('tri', x + u * r, y - r * .91, h, r * .26, -1.7, FIRE, 1);
      s.add('tri', x + u * r, y - r * .84, h * .68, r * .13, -1.7, CORE, 1);
    }
  } else {
    s.add('disc', x, y, r, r, 0, COAL, 1);
    s.add('disc', x - r * .05, y - r * .09, r * .81, r * .8, 0, SLATE, 1);
    for (let i = 0; i < 3; i++) {
      const t = (time * 1.4 + i / 3) % 1;
      s.add('disc', x + Math.sin(t * 6) * r * .18, y - r * (.92 + .88 * t),
        r * (.13 + .1 * t), r * .19, 0, SLATE, .65 * (1 - t));
    }
  }
  const c = Math.cos(turn), d = Math.sin(turn);
  for (const [a,b,u,v] of cracks) {
    const px = x + r * ((a + u) * c - (b + v) * d) / 2;
    const py = y + r * ((a + u) * d + (b + v) * c) / 2;
    const tilt = turn + Math.atan2(v - b, u - a), length = r * Math.hypot(u - a, v - b);
    s.add('box', px, py, length + .06 * r, r * .115, tilt, FIRE, 1);
    s.add('box', px, py, length, r * .043, tilt, CORE, 1);
  }
}

export function wastesBomb(state: State, it: Bomb, sink: WorldSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || it.form === 'shadow' || fight?.stage !== 'fight' ||
    !fight.own['bombardier.la4'] || !(it.size > 0)) return false;
  const { x, y, size, angle, look } = it;
  const still = state.options?.reduceMotion;
  const time = still ? 0 : (sink.now ?? state.clock.tick) / settingNumber('sim_step_hz');
  if (look === 'keg_lob') {
    const up = KEGS.pawRadii * settingNumber('enemy_boss_body_radius_L');
    const p = kegLobAt({ id: it.id, from: { x: it.x2, y: it.y2, up }, to: { x, y }, ringL: size, share: it.t });
    cinder(sink, p.x, p.y, size * .21 * p.scale, still ? 0 : p.rot, false, time);
  } else if (look === 'keg_roll') {
    const ux = Math.cos(angle), uy = Math.sin(angle);
    const cx = x - size * ux, cy = y - size * uy;
    sink.add('disc', cx, cy, size, size * .42, 0, COAL, .48);
    const turn = still ? 0 : (it.flown ?? 0) / size * (Math.cos(angle) < 0 ? -1 : 1);
    cinder(sink, cx, cy - size * 2 * KEGS.rollLift, size, turn, false, time);
    // The lifted sphere can hide the front corners of the live ground band.
    // End the hot contact edge exactly at the lane front, even on release.
    const lip = Math.min(it.flown ?? 0, size * .18);
    if (lip > 0) {
      sink.add('box', x - ux * lip / 2, y - uy * lip / 2, lip, size * 2, angle, COAL, .95);
      sink.add('box', x - ux * lip / 4, y - uy * lip / 4, lip / 2, size * 2, angle, CORE, 1);
    }
  } else if (look === 'keg_set' || look === 'great_barrel') {
    const great = look === 'great_barrel', r = size * .22;
    sink.add('disc', x, y, r * 1.23, r * .47, 0, COAL, .56);
    cinder(sink, x, y - r * (great ? .81 : .34), r, great ? 0 : it.id, great, time);
  } else if (look === 'keg_blast' || look === 'great_burst') {
    // Black powder and incandescent chips, never another damage disk.
    const t = Math.min(1, Math.max(0, it.t)), n = look === 'great_burst' ? 14 : 9;
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n + it.id * .63;
      const d = size * (still ? .52 : .12 + Math.sqrt(t) * (.48 + .08 * (i % 3)));
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      sink.add('disc', x + dx * .68, y + dy * .68, size * .18, size * .13, a, COAL, .75 * (1 - t));
      sink.add('tri', x + dx, y + dy, size * .26, size * .17, a, SLATE, 1 - t);
      sink.add('tri', x + dx, y + dy, size * .19, size * .09, a, i % 3 ? FIRE : CORE, 1 - t);
    }
  } else return false;
  return true;
}
