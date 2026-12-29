import type { WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import { bombardierOwn } from '../sim/boss/bombardier';
import { frameInfo } from './sheets/pack';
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

// Only the crown of the carried stone is clear of the shovel and legs
// in the 320 x 235 tell. Mate two crowns at the equator until impact.
function bowlShell(sink: WorldSink, dread: boolean, x: number, y: number, r: number,
  turn: number, split: number, time: number): void {
  const key = (dread ? 'field-la4-dread/' : 'field-la4/') + 'enemy_la4_cinder_dung_roller_tell';
  if (!frameInfo(key)) return cinder(sink, x, y, r, turn, false, time);
  const cut = dread ? 86 : 58;
  for (const side of [-1, 1]) {
    const a = turn + (side < 0 ? Math.PI : 0);
    sink.picture(key, x + split * Math.sin(a), y - split * Math.cos(a),
      320 * r / (dread ? 88 : 78), 235 * r / cut, a, 0xffffff, 1,
      (dread ? 82 : 80) / 320, cut / 235, false, 1 - cut / 235);
  }
}

// Bo1 and Bo3 are loose clods even in the stronger fight. Reserve the
// fire-crowned cut for Bo4's larger stone, clear of its three rim fuses.
function clod(sink: WorldSink, x: number, y: number, r: number, turn: number, great: boolean, time: number): void {
  if (!frameInfo((great ? 'field-la4-dread/' : 'field-la4/') + 'enemy_la4_cinder_dung_roller_tell')) {
    cinder(sink, x, y, r, turn, great, time);
    return;
  }
  const smoke = 'fx-steel/puff-1';
  if (!great && frameInfo(smoke)) {
    for (let i = 0; i < 3; i++) {
      const t = (time * 1.4 + i / 3) % 1;
      const span = r * (.32 + .3 * t);
      sink.picture(smoke, x + Math.sin(t * 6) * r * .18, y - r * (.92 + .88 * t),
        span, span, 0, SLATE, .65 * (1 - t), .5, .5);
    }
  }
  bowlShell(sink, great, x, y, r, turn, 0, time);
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
    clod(sink, p.x, p.y, size * .21 * p.scale, still ? 0 : p.rot, false, time);
  } else if (look === 'keg_roll') {
    const band = state.hazards.find(h => h.id === it.id && h.phase === 'live')?.shape;
    if (band?.kind !== 'box' || !band.w) return true;
    // The interpolated sprite can lag a tick behind contact. Read both
    // ends off the live box, including the short band leaving the crest.
    const half = Math.hypot(band.hx, band.hy);
    if (!half) return true;
    const ux = band.hx / half, uy = band.hy / half;
    const turn = still ? 0 : (it.flown ?? 0) / band.w * (ux < 0 ? -1 : 1);
    bowlShell(sink, !!fight.stronger, band.x + ux * (half - band.w),
      band.y + uy * (half - band.w), band.w, turn, 0, time);
    const lip = Math.min(half, band.w * .16);
    for (const side of [-1, 1]) {
      const d = side * (half - lip / 2);
      sink.add('box', band.x + ux * d, band.y + uy * d, lip, band.w * 2, angle, COAL, 1);
      const edge = side * (half - lip / 4);
      sink.add('box', band.x + ux * edge, band.y + uy * edge, lip / 2, band.w * 2, angle, side > 0 ? CORE : FIRE, 1);
    }
  } else if (look === 'keg_set' || look === 'great_barrel') {
    const great = look === 'great_barrel', r = size * .22;
    sink.add('disc', x, y, r * 1.23, r * .47, 0, COAL, .56);
    clod(sink, x, y - r * (great ? .81 : .34), r, great ? 0 : it.id, great, time);
  } else if (look === 'keg_blast' || look === 'great_burst') {
    // Only Bo2's own single Heavy tick breaks the stone. Neither a
    // neighbouring lob nor the lingering dust owns another contact.
    const role = bombardierOwn(fight);
    const hit = role.blasts.find(b => b.id === it.id && b.attack === 'roll' && b.lit &&
      b.liveAt === state.clock.tick);
    if (hit) bowlShell(sink, !!fight.stronger, hit.x, hit.y, hit.r * .25, role.roll.heading, hit.r * .18, time);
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
