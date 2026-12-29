import type { WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { kitCardNumber, settingNumber } from '../data/index';
import { bombardierOwn } from '../sim/boss/bombardier';
import { boxInOwn, ICE_SPIKE_BOX_IN_KEY } from '../sim/boss/bombardier-la5';
import { enemyById, type State } from '../sim/contract/index';
import { iceBlock } from './bodies/plan';
import { kegLobAt, KEGS } from './effects/kegs';
import { frameInfo } from './sheets/pack';

const turn = 2 * Math.PI;
const frost = 0xa9faff;
const iron = 0x263850;

function shard(s: WorldSink, x: number, y: number, a: number, len: number, alpha: number): void {
  const ice = iceBlock();
  s.add('tri', x, y, len, len*.62, a, ice.darkRgb, alpha);
  s.add('tri', x, y, len*.72, len*.41, a, ice.rgb, alpha);
  s.add('tri', x + Math.sin(a)*len*.08, y - Math.cos(a)*len*.08, len*.63, len*.18, a, frost, alpha);
}

/** Box-In is not the generic self-blast stun. The role consumes boxed as
 * it grants the opening; only glint remembers the last qualifying impact. */
export function frostCounter(state: State, sink: WorldSink): void {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.own[ICE_SPIKE_BOX_IN_KEY]) return;
  const box = boxInOwn(fight);
  const tick = box.glint;
  if (tick < 0) return;
  const now = sink.now ?? state.clock.tick;
  const hz = settingNumber('sim_step_hz');
  const age = (now - tick) / hz;
  // The third shell can land during a self-blast stun. Glint once then,
  // but only spend the lock shards during the actual Box-In stand.
  const role = bombardierOwn(fight);
  const stand = role.inter;
  const remaining = fight.open && box.gave === role.loop && role.phase === 'beat'
    && stand?.part === 'stand' && stand.next !== 'blasted' && now >= stand.began
    ? (role.until - now) / (stand.openS * hz) : 0;
  if (age < 0 || (age >= .5 && !(remaining > 0))) return;
  const body = enemyById(state, fight.enemyId);
  if (!body) return;
  const still = state.options?.reduceMotion;
  const rise = still ? 1 : Math.min(1, .5 + age*6);
  const alpha = remaining > 0 ? 1 : Math.min(1, (.5 - age)*4);
  const r = body.radius * 1.26;
  for (let i = 0; i < 12; i++) {
    // Spend opposite pairs, finishing at the toes; the rear arc can
    // be completely hidden behind the mortar.
    if (remaining > 0 && (i + 3) % 6 >= remaining * 6) continue;
    const a = (i + .25)*turn/12;
    const x = body.pos.x + Math.cos(a)*r, y = body.pos.y + Math.sin(a)*r*.78;
    const length = r * (i % 3 === 0 ? .59 : .36) * rise;
    shard(sink, x, y, a, length, alpha);
    if (i % 3 === 0 && !still && sink.flashing !== 'off') {
      const shine = Math.max(0, 1 - Math.abs(age - .12)/.12);
      if (shine > 0) for (const rot of [0, Math.PI/2])
        sink.add('box', x, y, length*.93, length*.12, rot, 0xffffff, shine * (sink.flashing === 'reduced' ? .35 : 1));
    }
  }
}

/** A dark iron casing with a split, faceted frost core. */
function sphere(s: WorldSink, x: number, y: number, r: number, a: number): void {
  const ice = iceBlock();
  s.add('disc', x, y, r, r, 0, ice.darkRgb, 1);
  s.add('disc', x, y, r*.88, r*.88, 0, iron, 1);
  s.add('disc', x, y, r*.76, r*.76, 0, ice.rgb, 1);
  for (let i = 0; i < 3; i++) {
    const dir = a + i*turn/3;
    const u = Math.cos(dir), v = Math.sin(dir);
    s.add('tri', x + u*r*.37, y + v*r*.37, r*.92, r*.56, dir + Math.PI, iron, 1);
    s.add('tri', x + u*r*.36, y + v*r*.36, r*.72, r*.20, dir, frost, 1);
  }
  s.add('disc', x - r*.31, y - r*.47, r*.26, r*.12, -.56, ice.lightRgb, 1);
}

// Glacier Bowl is the forward frost ball in the Mortarman's palm.
// Cut in sheet coordinates before turning: the lower left is behind
// the thumb. The dark rim below it keeps that bite out of the snow.
const ball = 'field-la5/enemy_la5_icebound_mortarman';
const slices = [
  [37, 142, 53, 144], [35, 144, 55, 146], [34, 146, 57, 149],
  [33, 149, 58, 155], [34, 155, 57, 158], [41, 158, 56, 160],
  [43, 160, 54, 162], [44, 162, 52, 163],
] as const;
function bowl(s: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, a: number): void {
  const frame = frameInfo(ball);
  if (!s.part || frame?.w !== 255 || frame.h !== 320) return sphere(s, x, y, r, a);
  s.add('disc', x, y, r, r, 0, iceBlock().darkRgb, 1);
  const k = r / 13;
  for (const [left, top, right, bottom] of slices) {
    s.part(ball, x, y, frame.w*k, frame.h*k, a, 0xffffff, 1, 45.5/frame.w, 152.5/frame.h, false,
      x + (left-45.5)*k, y + (top-152.5)*k, x + (right-45.5)*k, y + (bottom-152.5)*k);
  }
}

// Bo3: arm the Mortarman's own frost ball with eight outward points.
// The pane runs from bottom left to top right; bury its root in the
// casing. The outer tip stays within the old tooth's reach (1.435r).
function rimeMine(s: WorldSink, x: number, y: number, r: number): void {
  const pane = frameInfo('body-ice/pane-1');
  for (let i = 0; i < 8; i++) {
    const a = i*turn/8;
    const px = x + Math.cos(a)*r, py = y + Math.sin(a)*r;
    if (!pane) shard(s, px, py, a, r*.87, 1);
    else {
      const k = r*.87 / Math.hypot(pane.w, pane.h);
      s.picture('body-ice/pane-1', px, py, pane.w*k, pane.h*k,
        a + Math.atan2(pane.h, pane.w), 0xffffff, 1, .5, .5);
    }
  }
  bowl(s, x, y, r, 0);
}

// The bore sits forward of the feet, low when planted and raised on recoil.
function muzzle(x: number, y: number, side: number, raised: boolean) {
  const r = settingNumber('enemy_boss_body_radius_L');
  return { x: x + side*r*(raised ? .64 : 1.04), y, up: r*(raised ? 1.58 : 1.37) };
}

/** Only Frost Shell Lob has a cardless wind-up. Never light the barrel
 * again on the later strike: that is a landing, not a launch. */
export function frostPressure(it: WorldItem, sink: WorldSink): void {
  if (it.look !== 'enemy_la5_icebound_mortarman' || it.state !== 'windup' || it.card ||
      it.deadAt !== undefined || it.stateSince === undefined || it.until === undefined || sink.now === undefined) return;
  const p = (sink.now - it.stateSince) / (it.until - it.stateSince);
  if (!(p > 0 && p < 1)) return;
  const bore = muzzle(it.x, it.y, it.facing, false);
  const rise = Math.min(1, p*1.6);
  const y = bore.y - bore.up, r = it.size * (.08 + .14*rise);
  sink.add('disc', bore.x, y, r, .64*r, it.facing*.45, iceBlock().rgb, rise);
  sink.add('disc', bore.x, y, .74*r, .43*r, it.facing*.45, frost, rise);
}

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown' | 'value'> & { readonly kind: string };

/** Bo4 stands at the locked ring centre after release. The scene's share
 * still runs from the original tell, not from when the barrel appeared. */
function glacialKeg(s: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  const ice = iceBlock();
  s.add('disc', x, y, 1.08*r, .38*r, 0, 0x101112, .5);
  const barrel = 'props-la5/food_barrel';
  const wood = frameInfo(barrel);
  if (s.part && wood?.w === 109 && wood.h === 145 && frameInfo('body-ice/heap')) {
    // Only the iron hoops and staves below row 65: never show the food
    // pickup at a Heavy lock. Seat the ice behind the top hoop.
    const k = 1.87*r/wood.w;
    s.picture('body-ice/heap', x, y - 1.18*r, 1.75*r, .72*r, 0, 0xffffff, 1, .5, 1);
    s.part(barrel, x, y, wood.w*k, wood.h*k, 0, 0x79d9ff, 1, .5, 1, false,
      x-r, y-(wood.h-65)*k, x+r, y);
  } else {
    s.add('box', x, y - .84*r, 1.72*r, 1.63*r, 0, ice.darkRgb, 1);
    s.add('box', x, y - .84*r, 1.48*r, 1.49*r, 0, ice.rgb, 1);
    for (const band of [.26, 1.34]) {
      s.add('box', x, y - band*r, 1.87*r, .28*r, 0, ice.darkRgb, 1);
      s.add('box', x, y - band*r, 1.74*r, .14*r, 0, iron, 1);
    }
    s.add('disc', x, y - 1.62*r, .88*r, .28*r, 0, ice.darkRgb, 1);
    s.add('disc', x, y - 1.62*r, .73*r, .17*r, 0, ice.rgb, 1);
  }
  const burned = Math.min(2, Math.floor(t*3));
  for (let i = 0; i < 3; i++) {
    const px = x + (i-1)*.42*r;
    s.add('diamond', px, y - .81*r, .59*r, .78*r, 0, ice.darkRgb, 1);
    if (i >= burned) s.add('diamond', px, y - .81*r, .39*r, .55*r, 0, frost, 1);
  }
}

/** Replace the shared keg only for this signature. Leave its separate
 * growing landing shadow and the actual danger marks alone. */
export function frostBomb(state: State, it: Bomb, sink: WorldSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || fight?.stage !== 'fight' || !fight.own[ICE_SPIKE_BOX_IN_KEY]) return false;
  const { x, y, size, angle } = it;
  const still = state.options?.reduceMotion;
  if (it.look === 'great_barrel' || it.look === 'great_burst') {
    if (!(size > 0) || !bombardierOwn(fight).strong) return false;
    const t = Math.min(1, Math.max(0, it.t));
    if (it.look === 'great_barrel') glacialKeg(sink, x, y, size*.22, t);
    else if (t < 1) {
      // Break the hoops amongst the splinters. Bo4 never raises a solid.
      const d = size*(still ? .52 : .12 + .64*Math.sqrt(t));
      for (let i = 0; i < 16; i++) {
        const a = (i + it.id % 5 / 5)*turn/16;
        const px = x + Math.cos(a)*d, py = y + Math.sin(a)*d;
        const hoop = i % 4 === 0;
        const key = hoop ? 'props-la5/food_barrel_break_1' : 'body-ice/chunk';
        const frame = frameInfo(key);
        const w = size*(hoop ? .29 : i % 2 ? .32 : .21);
        if (frame) sink.picture(key, px, py, w, w*frame.h/frame.w, a + (hoop ? Math.PI/2 : 0),
          hoop ? 0x79d9ff : 0xffffff, 1-t, .5, .5);
        else if (hoop) sink.add('box', px, py, .09*size, .29*size, a, iron, 1-t);
        else shard(sink, px, py, a, size*(i % 2 ? .32 : .21), 1-t);
      }
    }
  } else if (it.look === 'keg_lob' && it.form !== 'shadow') {
    const from = muzzle(it.x2, it.y2, it.value || (x < it.x2 ? -1 : 1), true);
    const at = kegLobAt({ id: it.id, from, to: { x, y }, ringL: size, share: it.t });
    bowl(sink, at.x, at.y, size*.22*at.scale, still ? 0 : at.rot);
  } else if (it.look === 'keg_roll' && size > 0) {
    // The scene supplies the leading point and the half-width of the lane.
    const cx = x - Math.cos(angle)*size, cy = y - Math.sin(angle)*size;
    sink.add('disc', cx, cy, size, size*.46, 0, 0x101112, .45);
    bowl(sink, cx, cy - 2*size*KEGS.rollLift, size, still ? 0 : (it.flown ?? 0)/size);
  } else if (it.look === 'keg_set') {
    const r = size*.21;
    sink.add('disc', x, y, r*1.3, r*.58, 0, 0x101112, .45);
    rimeMine(sink, x, y - r*.58, r);
  } else if (it.look === 'keg_blast') {
    // A direct hit removes the once-only hazard on the impact tick.
    // The lit shell keeps its own burst clock until the cluster rises,
    // even when another shell is already falling on the same point.
    const lob = size === kitCardNumber('Bo1', 'Tell', 'radius_L');
    let t = Math.min(1, Math.max(0, it.t));
    if (lob) {
      const hit = bombardierOwn(fight).blasts.find(b => b.id === it.id && b.attack === 'lob');
      if (!hit?.lit) return true;
      const now = sink.now ?? state.clock.tick;
      if (now < hit.liveAt || now >= hit.endAt) return true;
      t = (now - hit.liveAt) / (hit.endAt - hit.liveAt);
    }
    const chunk = frameInfo('body-ice/chunk');
    for (let i = 0; i < 9; i++) {
      const a = (i + it.id*.13)*turn/9;
      const d = size*(still ? .48 : .14 + .57*Math.sqrt(t));
      const cx = x + Math.cos(a)*d, cy = y + Math.sin(a)*d;
      const len = size*(i % 3 ? .22 : .34);
      const ring = fight.ring;
      if (lob && ring && Math.hypot(cx-ring.x, cy-ring.y) + len*.6 > ring.r) continue;
      const alpha = lob ? 1 - .45*t : 1-t;
      if (chunk && i % 3 === 0) sink.picture('body-ice/chunk', cx, cy, len, len*chunk.h/chunk.w, a, 0xffffff, alpha, .5, .5);
      else {
        // The fine splinters radiate between the three heavy shell pieces.
        // Fit the whole painted diagonal inside the same wall clearance.
        const key = i % 3 === 1 ? 'body-ice/pane-1' : 'body-ice/pane-2';
        const pane = frameInfo(key);
        if (pane) {
          const scale = len * 1.18 / Math.hypot(pane.w, pane.h);
          sink.picture(key, cx, cy, pane.w*scale, pane.h*scale, a + Math.atan2(pane.h, pane.w),
            0xffffff, alpha, .5, .5);
        } else shard(sink, cx, cy, a, len, alpha);
      }
    }
  } else return false;
  return true;
}
