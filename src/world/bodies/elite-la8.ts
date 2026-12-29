import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';
import { shoveBendLA8 } from './shove-la8';
import type { FrameBook } from './regular';
import { eliteRim, HIT_LOOK, hitLookOf, reducedHitTint } from './plan';

const march = 'Cardinal Bastion March, Judicator of the Gate';
const cross = 'Judgement Halberd-Cross, Judicator of the Gate';

export function marchRecovery(it: WorldItem, state = it.state): boolean {
  return it.card === march && state === 'recover';
}

// Both 228×320 paintings have the plate on the right. Keep its lower
// edge down through the change from the planted fork to the raised one.
export function settleBastion(phase: number, bend?: PictureBend): PictureBend {
  const t = phase * 3;
  const drop = t < 1 ? 14 * t : 20 * Math.min(1, 3 - t);
  const lift = t < 1 ? 0 : 38 * Math.max(0, 2 - t);
  const points = [];
  for (const y of [0, 90, 160, 270, 320]) {
    for (const x of [0, 48, 76, 135, 166, 228]) {
      const arm = x <= 48 ? lift * Math.max(0, 1 - y / 230) : 0;
      const shield = x >= 166 && y <= 270 ? drop : 0;
      points.push({ u: x/228, v: y/320, du: 0, dv: (arm + shield)/320 });
    }
  }
  return { ...(bend ?? { from: 0, to: 0, dx: 0, dy: 0 }), pins: { columns: 6, points } };
}

// The veteran star on the packed cut covers both teeth. Keep the double
// elite rim, but expose the bronze fork for the cross and its planted turn.
export function bareHalberd(it: WorldItem): boolean {
  return it.card === cross && (it.state === 'tell' || it.state === 'strike' || it.state === 'recover');
}

// The strike cut is 228 x 320. Turn the two teeth about the shaft at
// x=47, keeping the hands, boots and shield still. Clockwise in either facing.
export function turnHalberd(it: WorldItem, w: number, phase: number, quiet: boolean): PictureBend {
  const p = quiet || it.state !== 'tell' ? 1 : Math.min(1, Math.max(0, phase * 1.5));
  const angle = Math.PI / 4 * p*p*(3-2*p);
  const points = [];
  for (const y of [0, 232, 248, 300, 320]) {
    for (const x of [0, 21, 47, 74, 96, 228]) {
      const arm = y <= 232 || x === 0 || x >= 96 ? 0 : x - 47;
      points.push({ u: x/228, v: y/320, du: arm*(Math.cos(angle)-1)/228,
        dv: Math.sign(w)*arm*Math.sin(angle)*.55/320 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}
const staff = 'Resonant Chime-Staff, Chime Caller';
const cadence = 'Harmonic Cadence, Chime Caller';
let staffRim: ReturnType<typeof eliteRim> | undefined;
let staffTint: ReturnType<typeof reducedHitTint> | undefined;
const liftedBells = [.12, .25] as const;
const fractureHeight = (lift: number, h: number) => lift > .68*h ? Math.max(lift, 1.08*h) : .68*h;

/** The part shares the Caller's look, not its silhouette or facing. */
export function chimeStaff(it: WorldItem, sink: WorldSink, frames: FrameBook): void {
  if (it.deadAt !== undefined || it.flags & FLAG.leaving) return;
  const key = 'field-la8/chime_staff';
  const cut = frames(key);
  if (!cut) return;
  const { x, y } = it;
  const h = cut.hL;
  const live = it.state === 'strike';
  const sounding = it.card === staff && (live || it.state === 'tell');
  if (sounding) {
    const dx = it.x2 - x, dy = it.y2 - y + .22*h;
    sink.add('box', x + dx/2, y - .81*h + dy/2, Math.hypot(dx, dy), .018,
      Math.atan2(dy, dx), 0xffdf90, .85);
  }
  // The gold is in the cut. Trace just the dark rim around the shaft and
  // both open bells, not around the Caller's body or its Bell-Arc.
  if (sink.shapeOf) {
    const rim = staffRim ??= eliteRim();
    const d = sink.pixelL ? rim.darkPx * sink.pixelL : rim.darkL;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      sink.shapeOf(key, x + d*Math.cos(a), y + d*Math.sin(a), cut.wL, h, 0, rim.darkRgb, 1, cut.ax, cut.ay);
    }
  }
  sink.picture(key, x, y, cut.wL, h, 0, 0xffffff, 1, cut.ax, cut.ay);
  if (sounding && (it.flags & FLAG.veteran)) {
    // The second bell warns of the echo. Hang it over open air, away
    // from the thread, without moving the shaft or its fracture bar.
    const side = it.x2 < x ? 1 : -1;
    const bx = x + side*.27*h, by = y - .86*h;
    const ink = 0x180f0c, brass = 0xd58c32, bone = 0xffe3a2;
    for (const [width, tint] of [[.052, ink], [.021, bone]] as const) {
      sink.add('box', (x+bx)/2, by-.092*h, .27*h, width*h, -.25*side, tint, 1);
      sink.add('box', bx, by-.104*h, .078*h, width*h, Math.PI/2, tint, 1);
    }
    sink.add('disc', bx, by+.087*h, .044*h, .044*h, 0, ink, 1);
    sink.add('disc', bx, by+.087*h, .026*h, .026*h, 0, brass, 1);
    sink.add('disc', bx, by, .096*h, .11*h, 0, ink, 1);
    sink.add('disc', bx, by, .077*h, .092*h, 0, brass, 1);
    sink.add('diamond', bx, by, .124*h, .056*h, Math.PI/2, bone, 1);
    sink.add('box', bx, by+.064*h, .26*h, .061*h, 0, ink, 1);
    sink.add('box', bx, by+.064*h, .23*h, .025*h, 0, bone, 1);
  }
  if (sounding && !live && sink.shapeOf && (it.flags & (FLAG.flash | FLAG.hitTint))) {
    const hit = hitLookOf(sink.flashing, it.form);
    const tint = staffTint ??= reducedHitTint();
    const capped = hit === 'tint' || (it.flags & (FLAG.reduceMotion | FLAG.hitTint)) !== 0;
    if (hit !== 'none' && (!capped || it.hitAt === undefined || (sink.now ?? it.hitAt) - it.hitAt < tint.ticks)) {
      sink.shapeOf(key, x, y, cut.wL, h, 0, tint.rgb, capped ? tint.alpha : HIT_LOOK.onAlpha, cut.ax, cut.ay);
    }
  }
  if (!sounding) return;
  const start = it.stateSince ?? 0;
  const t = it.flags & FLAG.reduceMotion ? .5 :
    Math.max(0, Math.min(1, ((sink.now ?? start) - start) / Math.max(1, (it.until ?? start) - start)));
  const lifted = it.size2 > .68*h;
  const bar = y - fractureHeight(it.size2, h);
  // A hit can spend the floor arc immediately. Bloom from the visible
  // bells above the rider instead of hiding the chime under the mount.
  if (lifted && live) {
    const flare = .094 + .15*t;
    for (const dy of liftedBells) {
      sink.add('annulus', x, bar - dy, flare, flare, 0, 0x211710, 1-t, .43);
      sink.add('annulus', x, bar - dy, flare-.02, flare-.02, 0, 0xffedab, 1-t, .62);
    }
    return;
  }
  // Twin ring centres on the packed cut. Only the live hit blooms beyond the metal.
  const r = h * (live ? .084 + .09*t : .046 + .021*t);
  for (const v of [.904, .81]) {
    sink.add('annulus', x, y - h*v, r, r, 0, 0xffedab, live ? 1 - t : .4 + .55*t, .81);
  }
  if (!live) {
    const half = .19*h;
    // When the rider covers the bells, keep their paired silhouette with
    // the lifted bar. The shaft and thread stay on the actual pulse origin.
    if (lifted) {
      for (const dy of liftedBells) {
        sink.add('annulus', x, bar - dy, .094, .094, 0, 0x211710, 1, .31);
        sink.add('annulus', x, bar - dy, .073, .073, 0, 0xffdf90, 1, .61);
      }
    }
    sink.add('box', x, bar, 2*half + .036, .062, 0, 0x211710, 1);
    sink.add('box', x - half*(1-it.value), bar, 2*half*it.value, .032, 0, 0xffcd69, 1);
  }
}

/** Both bells break in place. No ring, floor mark or intact recall on a counter. */
export function chimeShatter(it: WorldItem, sink: WorldSink): void {
  const cut = frameInfo('field-la8/chime_staff');
  if (!cut || it.t >= 1) return;
  const t = it.flags & FLAG.reduceMotion ? .35 : it.t;
  const bar = fractureHeight(it.value, cut.hL);
  const heights = it.value > .68*cut.hL ? liftedBells.map(dy => bar + dy) : [.904*cut.hL, .81*cut.hL];
  for (const height of heights) for (let i = 0; i < 7; i++) {
    const v = height/cut.hL;
    const a = i*2*Math.PI/7 + v*10;
    const d = cut.hL*(.046 + (.14 + .06*(i%2))*t);
    const x = it.x + Math.cos(a)*d, y = it.y - height + Math.sin(a)*d + cut.hL*.24*t*t;
    sink.add('diamond', x, y, cut.hL*.095, cut.hL*.06, a, 0x523015, 1-it.t);
    sink.add('diamond', x, y, cut.hL*.073, cut.hL*.04, a, 0xffdf90, 1-it.t);
  }
}

/** The empty-handed cut is the Caller's strike, not its staff-bearing idle.
 * Hold it through the longer, silent recovery on either Bell-Arc tell. */
export function chimeReforming(it: WorldItem): boolean {
  return it.look === 'enemy_la8_chime_caller' && it.card === staff && it.state === 'recover' &&
    it.chimeBroken === true && it.deadAt === undefined && !(it.flags & FLAG.leaving);
}

// On the empty 320×309 cut the right glove is below the breastplate
// and the halo pivots behind the helm. Return the glove to its socket
// before the replacement staff starts growing there in the last third.
export function brokenChimePose(t: number, quiet: boolean, bend?: PictureBend): PictureBend {
  const hand = quiet ? 0 : Math.min(1, t*8, Math.max(0, 4-6*t));
  const tilt = quiet ? .28 : .34*Math.max(0, Math.min(1, 6*t-1, 3-3*t));
  const c = Math.cos(tilt)-1, s = Math.sin(tilt);
  const points = [];
  for (const y of [0, 49, 86, 121, 163, 202, 309]) {
    for (const x of [0, 94, 127, 143, 163, 199, 232, 320]) {
      const halo = y >= 49 && y <= 86 && x >= 127 && x <= 199;
      const glove = y === 163 && (x === 127 || x === 143);
      const dx = halo ? c*(x-163)-s*(y-86) : glove ? 13*hand : 0;
      const dy = halo ? s*(x-163)+c*(y-86) : glove ? -17*hand : 0;
      points.push({ u:x/320, v:y/309, du:dx/320, dv:dy/309 });
    }
  }
  return { ...(bend ?? { from:0, to:0, dx:0, dy:0 }), pins: { columns:8, points } };
}

/** The veteran cuts carry the bell in hand for Cadence. Only the plain
 * tell/strike cuts have an empty palm for a detached or shattered staff. */
export function chimeReleased(it: WorldItem): boolean {
  return it.look === 'enemy_la8_chime_caller' && it.card === staff &&
    (it.state === 'tell' || it.state === 'strike' || chimeReforming(it));
}

// Both plain cuts release the staff for Bell-Arc. Cadence keeps it in
// hand, at the same palm that knits the replacement in broken recovery.
function heldStaff(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const tell = it.state === 'tell';
  const u = ((tell ? 119 : 133)/320-.5)*w, v = ((tell ? 155 : 164)/309-1)*h;
  const k = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v-bend.from)/(bend.to-bend.from))) : 0;
  const px = x + u*Math.cos(rot)-v*Math.sin(rot)+k*(bend?.dx ?? 0);
  const py = y + u*Math.sin(rot)+v*Math.cos(rot)+k*(bend?.dy ?? 0);
  const height = .89*h, width = height*58/300;
  if (it.chimeBroken && sink.part && it.stateSince !== undefined && it.until !== undefined) {
    const age = ((sink.now ?? it.stateSince)-it.stateSince)/Math.max(1, it.until-it.stateSince);
    const dim = it.flags & FLAG.reduceMotion ? 1 : Math.max(0, Math.min(1, 6*age-1, 3-3*age));
    // Reuse the bent crown itself, stopping above the visor and wings.
    if (dim > 0) sink.part('field-la8/enemy_la8_chime_caller_strike', x, y, w, h, rot,
      0x725438, .78*dim, .5, 1, false, x-35*w/320, y-h*263/309, x+40*w/320, y-h*220/309, undefined, bend);
  }
  if (it.chimeRecall) {
    // Six ticks of empty-hand strike carry before the staff-bearing idle.
    // The shaft is only paint now: no pulse, thread or breakable target.
    const start = it.stateSince ?? 0;
    const t = it.flags & FLAG.reduceMotion ? 1 : Math.max(0, Math.min(1, ((sink.now ?? start)-start)/5));
    const cut = frameInfo('field-la8/chime_staff');
    if (!cut) return;
    const u = 1-t;
    sink.picture('field-la8/chime_staff', u*it.chimeRecall.x+t*px,
      u*(it.chimeRecall.y-.48*cut.hL)+t*py-.8*h*t*u,
      u*cut.wL+t*width, u*cut.hL+t*height, t*(rot-.19*Math.sign(w)), 0xffffff, 1, .5, .52);
    return;
  }
  if (it.card === cadence) {
    sink.picture('field-la8/chime_staff', px, py, width, height, rot-.19*Math.sign(w),
      0xffffff, 1, .5, .52);
    return;
  }
  if (!sink.part || sink.now === undefined || it.stateSince === undefined || it.until === undefined ||
      sink.now >= it.until || it.flags & FLAG.stunned) return;
  const t = 1 - 3*(it.until-sink.now)/Math.max(1, it.until-it.stateSince);
  if (t <= 0) return;
  const growth = it.flags & FLAG.reduceMotion ? 1 : Math.min(1, t*1.2);
  sink.part('field-la8/chime_staff', px, py, width, height, rot-.19*Math.sign(w),
    0xffffff, .6+.4*growth, .5, .52, false, px-width/2, py-.52*height*growth,
    px+width/2, py+.48*height*growth);
}

/** Bronze catches on the active part of the signed, foot-anchored LA8 cut.
 * Veteran follow-ups keep the heading but start a fresh act clock. */
export function eliteLA8(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  if ((chimeReforming(it) || it.chimeRecall) && it.deadAt === undefined &&
      !(it.flags & FLAG.leaving) && key.endsWith('/enemy_la8_chime_caller_strike'))
    return heldStaff(it, sink, x, y, w, h, rot, bend);
  // The veteran already carries its second bell. Include the plain
  // strike carry into recovery until the staff-bearing idle takes over.
  if (it.card === cadence && (key === 'field-la8/enemy_la8_chime_caller_tell' ||
      key === 'field-la8/enemy_la8_chime_caller_strike'))
    heldStaff(it, sink, x, y, w, h, rot, bend);
  const strike = it.state === 'strike';
  if ((!strike && it.state !== 'tell') || it.deadAt !== undefined ||
    it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  if (it.card === 'Crossing Pair, elite Pack Flanker' && it.look === 'enemy_la8_brazen_eye_wheel') {
    const base = 'field-la8/enemy_la8_brazen_eye_wheel';
    if (!sink.part || sink.now === undefined || it.stateSince === undefined ||
        it.until === undefined || sink.now < it.stateSince || sink.now >= it.until ||
        (!strike && it.until-sink.now > (it.until-it.stateSince)/4)) return;
    const blade = base + '_strike', upright = !frameInfo(blade);
    if (upright && !frameInfo(base)) return;
    // W4 locks the high bronze tooth over the bladed rim. Follow the
    // bent hub, but never mirror the world bearing of the second cut.
    const u = ((key === base ? 89 : strike ? 84 : 82)/153-.5)*w;
    const v = ((key === base ? 96 : strike ? 98 : 103)/192-1)*h;
    const k = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v-bend.from)/(bend.to-bend.from))) : 0;
    const reach = h*(strike ? .29 : .22);
    const px = x + u*Math.cos(rot)-v*Math.sin(rot)+k*(bend?.dx ?? 0)+reach*Math.cos(it.angle);
    const py = y + u*Math.sin(rot)+v*Math.cos(rot)+k*(bend?.dy ?? 0)+reach*Math.sin(it.angle);
    if (upright) {
      // Clip above the standing rim, from the socket (85,29) to the
      // upper tooth (70,1). Match the reach of the shorter strike cut.
      const scale = h/150 * Math.hypot(22,17)/Math.hypot(15,28);
      sink.part(base, px, py, 153*scale, 192*scale, it.angle-Math.atan2(-28,-15),
        0xffffff, 1, 85/153, 29/192, false, px-17*scale, py-29*scale, px+17*scale, py+scale);
      return;
    }
    // The 153×192 strike has its point at (54,18) and socket at (76,35).
    const scale = h/150;
    sink.part(blade, px, py, 153*scale, 192*scale, it.angle-Math.atan2(-17,-22),
      0xffffff, 1, 76/153, 35/192, false, px-25*scale, py-21*scale, px+9*scale, py+2*scale);
    return;
  }
  if (!strike && it.card === 'Braced Shove, elite Heavy Shieldbearer') {
    if (sink.now === undefined || it.stateSince === undefined || it.until === undefined ||
        it.until - sink.now > (it.until - it.stateSince)/4) return;
    const bend = shoveBendLA8(it, sink, key, x, y, w, h, rot);
    if (!bend) return;
    // W4: a steady scuff at the lower point of the star shield (141 x 192).
    const dx = (75/141-.5)*w, dy = (168/192-1)*h;
    const k = Math.max(0, Math.min(1, (dy-bend.from)/(bend.to-bend.from)));
    const px = x + dx*Math.cos(rot) - dy*Math.sin(rot) + k*bend.dx;
    const py = y + dx*Math.sin(rot) + dy*Math.cos(rot) + k*bend.dy;
    sink.add('diamond', px, py, .21*h, .096*h, rot, 0x382113, 1);
    sink.add('diamond', px, py, .17*h, .057*h, rot, 0xffedb1, 1);
    return;
  }
  const judge = it.card === march || it.card === cross;
  if (!judge && it.card !== staff && it.card !== cadence) return;
  const name = judge ? 'enemy_la8_judicator_of_the_gate' : 'enemy_la8_chime_caller';
  const standing = judge && key === 'field-la8/' + name;
  if (!standing && !key.endsWith('/' + name + (strike ? '_strike' : '_tell'))) return;

  const start = it.stateSince ?? 0;
  const t = (it.flags & FLAG.reduceMotion) ? .75 :
    Math.max(0, Math.min(1, ((sink.now ?? start) - start) / Math.max(1, (it.until ?? start) - start)));
  const power = strike ? 1 - .45*t : .5 + .5*t;
  const cos = Math.cos(rot), sin = Math.sin(rot);
  function glint(u: number, v: number, width: number, height: number, tilt = 0) {
    const dx = (u - .5)*w, dy = (v - 1)*h;
    const px = x + cos*dx - sin*dy, py = y + sin*dx + cos*dy;
    const a = rot + Math.sign(w)*tilt;
    const sx = h*width, sy = h*height;
    sink.add('diamond', px, py, sx+.026*h, sy+.026*h, a, 0x191311, 1);
    sink.add('diamond', px, py, sx, sy, a, 0xffc05d, 1);
    sink.add('diamond', px, py, sx*.66, sy*.74, a, 0xfff1bc, power);
  }
  if (it.card === march) {
    // The march lock is cardinal in world space; the cut is already mirrored.
    const v = (standing ? 155/320 : strike ? .59 : .49) + Math.sin(it.angle)*.09;
    const u = (standing ? 192/228 : strike ? .84 : .86) + Math.cos(it.angle)*Math.sign(w)*.035;
    glint(u, v, .052, .14 + .10*power, strike ? .15 : -.04);
  } else if (it.card === cross) {
    if (standing) {
      // This fork stays upright even on the veteran follow-up: only the
      // dedicated strike painting turns its teeth down by the boots.
      glint(11/228, 43/320, .032, .13, .26);
      glint(47/228, 43/320, .032, .13, -.26);
      return;
    }
    if (it.starTurn) return; // Fixed catches would float off the turning teeth.
    // Both teeth, not the shield. The strike cut drops the blade to the floor.
    const down = strike ? .07 : 0;
    glint(.112, .776 + down, .038, .145, -.06);
    glint(.218, .788 + down, .038, .145, .23);
  } else if (it.card === staff) {
    // Notches on the existing halo; the planted prop owns the actual rings.
    const angle = (strike ? .42 : -.68) + .74*t;
    for (let i = 0; i < 3; i++) {
      const a = angle + i * 2*Math.PI/3;
      glint(.51 + .096*Math.sin(a), .286 - .10*Math.cos(a), .038, .073, a);
    }
  } else {
    // Cadence gathers light at the raised gauntlet, then sheds separate motes.
    const spread = strike ? .055 + .12*t : .09 - .054*t;
    for (let i = -1; i <= 1; i++) {
      glint(.64 + i*spread, .35 - spread*(1.5 - .55*Math.abs(i)), .042, .067);
    }
  }
}
