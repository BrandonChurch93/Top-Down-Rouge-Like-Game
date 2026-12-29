import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { enemyCardNumber } from '../../data/enemy-card-measures';
import { lordNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { edictSides } from './lord-la8';

const light = 'R6. First Light, The Dawn Archon';
const baseTell = ticksOf(enemyCardNumber(light, 'Tell', 'time_s'));
const first = ticksOf(lordNumber(light, 'firstOff_s'));
const last = ticksOf(enemyCardNumber(light, 'Strike', 'duration_s') - lordNumber(light, 'secondOn_s'));
const reel = ticksOf(.30), breath = ticksOf(.20);
const ink = 0x171313, bronze = 0x985522, gold = 0xf0b74b, ivory = 0xffefd0;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function ease(t: number) {
  const u = clamp(t);
  return u*u*(3-2*u);
}

export function firstLightBend(it: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, stateSince, until } = it;
  if (it.card !== 'R6' || it.firstLightSpent || it.look !== 'enemy_la8_the_dawn_archon' || it.picture !== 3 ||
      (state !== 'tell' && state !== 'strike') || key !== 'field-la8/'+it.look+'_phase3_'+state ||
      it.deadAt !== undefined || it.heldSince !== undefined || it.pale !== undefined ||
      it.flags & (FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.reduceMotion) ||
      sink.now === undefined || stateSince === undefined || until === undefined ||
      sink.now < stateSince || sink.now >= until) return;
  const age = sink.now-stateSince, left = until-sink.now;
  // Carry the upper grip and both wing sockets together, above the
  // planted boot and palm. Undo the shared strike lean at the shoulders.
  function pose(shift: number, drop: number): PictureBend {
    return { from: -.18*h, to: -.51*h, dx: h*(Math.sign(w)*shift-.61*Math.sin(rot)), dy: h*drop };
  }
  if (state === 'tell') {
    // Raise the haft, settle onto the wing, then lift the visor. A first
    // showing extension holds the last key instead of delaying the lift.
    const t = age/baseTell;
    return pose(-.08*ease(t/.32)+.12*ease((t-.38)/.42),
      -.068*ease(t/.2)+.124*ease((t-.2)/.35)-.113*ease((t-.69)/.31));
  }
  // Transfer weight to the stamping side only during each outward sweep.
  // The handover can grow, so the right shoulder reels from the end clock.
  if (age < first) return pose(-.092+.092*ease(age/first), .117-.088*ease(age/first));
  if (left <= last) return pose(.095-.053*ease(1-left/last), .117-.072*ease(1-left/last));
  const brace = ease(1-(left-last)/reel);
  const rest = Math.sin(2*Math.PI*(age-first)/breath)*(1-brace);
  return pose(-.065*brace, .029+.009*rest-.113*brace);
}

// R8 uses the low feathered flight from the Phase III guard cut on
// both shoulders. The stock strike has one wing already raised.
export function terraceWings(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>, key: string,
  x: number, y: number, w: number, h: number, rot: number, tint: number, alpha: number, bend?: PictureBend): boolean {
  const guard = 'field-la8/enemy_la8_the_dawn_archon';
  if (key === guard && it.picture === 3 && it.card === 'R8') {
    const { state, stateSince, until } = it;
    const now = sink.now;
    if ((state !== 'tell' && state !== 'strike') || it.deadAt !== undefined ||
        it.heldSince !== undefined || it.pale !== undefined || it.glamour ||
        it.flags & (FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.reduceMotion) ||
        now === undefined || stateSince === undefined || until === undefined ||
        now < stateSince || now >= until) return false;
    // The resident guard holds an upright spear. Lift the grip and both
    // wing roots, then stamp on the sectors' first live tick. Keep the
    // ferrule and boots below the fold; neither follows the held sector.
    const t = (now-stateSince)/(until-stateSince);
    const tell = state === 'tell';
    const shift = tell ? -.035*ease(t/.45) : .045*ease(t/.55);
    const drop = tell ? .06*ease(t/.35)-.18*ease((t-.35)/.47) : .12*(1-ease((t-.6)/.4));
    sink.picture(key, x, y, w, h, rot, tint, alpha, .5, 1, false, undefined,
      { from: -.12*h, to: -.54*h, dx: h*(Math.sign(w)*shift-.54*Math.sin(rot)), dy: h*drop });
    return true;
  }
  const base = guard + '_phase3';
  const lift = it.state === 'recovery', axis = it.terraceBearing;
  const strike = base + '_strike';
  if (!sink.part || it.deadAt !== undefined || it.flags & (FLAG.stunned | FLAG.leaving) ||
      (!lift && it.state !== 'strike') || (key !== strike && !(lift && key === base))) return false;
  // A hit can spend both sectors before the first strike picture. Both
  // tips still land; only the asymmetric recovery needs a surviving side.
  let raiseLeft = false;
  if (lift) {
    if (axis === undefined) return false;
    const across = Math.cos(axis);
    const held = Math.abs(across) < .001 ? -Math.sign(Math.sin(axis)) : Math.sign(w)*Math.sign(across);
    raiseLeft = held > 0;
  }
  // Mirror about the breastplate. Use the same row bend on both
  // flights so the spear lean cannot pull one tip through the floor.
  const mx = x - 8/397*w*Math.cos(rot), my = y - 8/397*w*Math.sin(rot);
  if (!lift || raiseLeft) {
    sink.part(base, mx, my, -w, h, rot, tint, alpha, .5, 1, false,
      mx + w*(.5-116/397), my-h, mx + w/2, my, undefined, bend);
  }
  if (lift) {
    // The high flight on the strike sits clear of the spear above row 166.
    const px = raiseLeft ? mx : x, py = raiseLeft ? my : y, sx = raiseLeft ? -w : w;
    sink.part(strike, px, py, sx, h, rot, tint, alpha, .5, 1, false,
      px + sx*(267/397-.5), py-h, px + sx/2, py - h*95/261, undefined, bend);
  }
  // Keep the original grip, grounded foot and spear in front of the flights.
  const left = x + w*((raiseLeft ? 115 : 0)/397-.5);
  const split = x + w*(273/397-.5), seam = y - h*88/261;
  sink.part(key, x, y, w, h, rot, tint, alpha, .5, 1, false, left, y-h, split, y, undefined, bend);
  sink.part(key, x, y, w, h, rot, tint, alpha, .5, 1, false, split, seam, x+w/2, y, undefined, bend);
  return true;
}

export function archonAttack(it: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, pose?: PictureBend): void {
  if (it.card === 'R5' && it.picture === 2 && it.look === 'enemy_la8_the_dawn_archon') {
    if (it.deadAt !== undefined || it.flags & (FLAG.stunned | FLAG.leaving) ||
        it.stateSince === undefined || it.until === undefined || sink.now === undefined ||
        sink.now < it.stateSince || sink.now >= it.until) return;
    const base = 'field-la8/'+it.look+'_phase2_';
    // Follow the two halo crowns and their join on the 318x320 cuts.
    // A wing can cover the next train of dashes on the marble.
    const c = Math.cos(rot), s = Math.sin(rot);
    function inlay(col: number, row: number, width: number, height: number, lit: boolean, tilt = 0) {
      const dx = (col/318-.5)*w, dy = (row/320-1)*h;
      const k = pose && pose.from !== pose.to ? clamp((dy-pose.from)/(pose.to-pose.from)) : 0;
      const cx = x + dx*c - dy*s + k*(pose?.dx ?? 0);
      const cy = y + dx*s + dy*c + k*(pose?.dy ?? 0);
      const turn = rot + Math.sign(w)*tilt;
      sink.add('diamond', cx, cy, (width+8)*h/320, (height+8)*h/320, turn, ink, 1);
      sink.add('diamond', cx, cy, width*h/320, height*h/320, turn, lit ? ivory : gold, 1);
    }
    if (it.state === 'recovery' && it.flags & FLAG.open && key === base+'open') {
      inlay(171, 90, 34, 12, true, .29);
      return;
    }
    const tell = it.state === 'tell';
    if ((!tell && it.state !== 'strike') || key !== base+it.state) return;
    const age = sink.now-it.stateSince;
    // Gold counts the pending side through both gaps. Turn ivory only
    // during its hit, then go dark after the third cutoff, before open.
    const side = tell ? 0 : edictSides.findIndex(([, end]) => age < end);
    if (side < 0) return;
    const live = !tell && age >= edictSides[side]![0];
    const mid = tell ? 157 : 172, top = tell ? 12 : 21;
    if (side !== 1) inlay(mid, top+14, 15, 22, live);
    if (side !== 0) for (const sign of [-1, 1]) inlay(mid+sign*22, top, 15, 22, live);
    return;
  }
  if (it.card === 'R6' && it.state === 'recovery' && it.flags & FLAG.open &&
      it.deadAt === undefined && key === 'field-la8/enemy_la8_the_dawn_archon_phase3_open') {
    // The open and guarded cuts share the same dark slit. Carry the exposed
    // inlay with the bowed helm and recoil, not with an independent FX clock.
    const c = Math.cos(rot), s = Math.sin(rot);
    function inset(col: number, row: number, width: number, height: number, tilt: number) {
      const dx = (col/397 - .5)*w, dy = (row/261 - 1)*h;
      const k = pose && pose.from !== pose.to ? clamp((dy - pose.from)/(pose.to - pose.from)) : 0;
      const cx = x + dx*c - dy*s + k*(pose?.dx ?? 0);
      const cy = y + dx*s + dy*c + k*(pose?.dy ?? 0);
      const angle = rot + Math.sign(w)*tilt;
      sink.add('diamond', cx, cy, (width+8)*h/261, (height+8)*h/261, angle, ink, 1);
      sink.add('diamond', cx, cy, width*h/261, height*h/261, angle, gold, 1);
      sink.add('diamond', cx, cy, (width-6)*h/261, (height-5)*h/261, angle, ivory, 1);
    }
    inset(220, 118, 26, 13, .29);
    inset(207, 52, 16, 24, 0);
    return;
  }
  const point = it.card === 'R1', tell = it.state === 'tell';
  if ((!point && it.card !== 'R6') || it.firstLightSpent || (!tell && it.state !== 'strike') ||
      it.deadAt !== undefined || it.flags & (FLAG.stunned | FLAG.leaving) ||
      it.stateSince === undefined || it.until === undefined) return;
  const cut = point ? '/enemy_la8_the_dawn_archon' : '/enemy_la8_the_dawn_archon_phase3';
  if (!key.endsWith(cut + (tell ? '_tell' : '_strike'))) return;
  const now = sink.now ?? it.stateSince;
  const age = now - it.stateSince, left = it.until - now;
  if (age < 0 || left <= 0) return;
  const still = (it.flags & FLAG.reduceMotion) !== 0;
  const t = still ? .8 : age / (it.until - it.stateSince);
  const c = Math.cos(rot), s = Math.sin(rot);
  // The field's final pose already includes First Light and any recoil.
  const bend = pose ?? (point ? undefined : firstLightBend(it, sink, key, x, y, w, h, rot));

  // Cut-local coordinates, from the top left before mirroring. Each blade
  // pivots from its painted socket; neither bearing nor lift moves the feet.
  function blade(u: number, v: number, a: number, length: number, width: number, metal: boolean) {
    const dx = (u - .5)*w, dy = (v - 1)*h;
    // Sample the socket before mirroring and lean; the displacement is in world space.
    const k = bend && bend.from !== bend.to ? clamp((dy - bend.from)/(bend.to - bend.from)) : 0;
    const bx = x + dx*c - dy*s + k*(bend?.dx ?? 0), by = y + dx*s + dy*c + k*(bend?.dy ?? 0);
    const angle = rot + (w < 0 ? Math.PI - a : a);
    const ux = Math.cos(angle), uy = Math.sin(angle);
    function facet(start: number, end: number, breadth: number, offset: number, color: number) {
      const d = (start + end)*h/2;
      sink.add('tri', bx + d*ux - offset*h*uy, by + d*uy + offset*h*ux,
        (end-start)*h, breadth*h, angle, color, 1);
    }
    facet(0, length, width, 0, ink);
    facet(.009, length-.028, width-.019, 0, metal ? bronze : 0x947c66);
    facet(.016, length-.05, width-.038, 0, metal ? gold : 0xe3cfad);
    facet(.022, length-.074, width*.28, -.006, ivory);
  }


  if (point) {
    // The grip follows the cut, but the point must level along the locked
    // lane, not the cut's horizontal axis. Undo the lean before blade mirrors it.
    const reach = tell ? .134 + .045*clamp((t-.28)*2) : .16 + .12*(1-t*t);
    const pitch = Math.atan2(Math.sin(it.angle), Math.abs(Math.cos(it.angle))) - Math.sign(w)*rot;
    const level = tell ? ease((t-.28)*2) : 1;
    blade(tell ? .765 : .80, tell ? .425 : .562,
      -.28 + (pitch + .28)*level, reach, .076, true);
    return;
  }

  // The two live spans are fixed. The role puts all extra travel allowance
  // in the middle, so measuring beat two from stateSince would stamp early.
  let near = 0, far = 0;
  if (tell) {
    const raised = clamp((still ? t : age/baseTell)*1.5);
    near = -.4*raised;
    far = -.32*raised;
  } else if (age < first) {
    near = still ? 1 : 1 - .34*clamp((age-ticksOf(.12))/(first-ticksOf(.12)));
  } else if (left <= last) {
    far = still ? 1 : 1 - .32*(1-left/last);
  } else if (!still) {
    if (left <= last + reel) far = -.45*(1-(left-last)/reel);
    else near = far = .035*Math.sin(2*Math.PI*(age-first)/breath);
  }
  // Overlapping, gold-backed flight feathers along the outer wing joints.
  // The low wing in the phase III strike already hangs below its neighbour.
  for (let i = 2; i >= 0; i--) {
    const spread = i*.145;
    blade(.29, .39+i*.049, Math.PI - ((tell ? .07 : .32) + spread + .57*near),
      .435-i*.045, .125, false);
    blade(.70, .405+i*.046, -.085 + spread + .94*far, .45-i*.052, .117, false);
  }
  // Short overlapping bronze coverts seat the fan against the shoulder plates.
  blade(.315, .365, Math.PI - 1.37 + .24*near, .235, .083, true);
  blade(.677, .36, 1.25 + .24*far, .23, .083, true);
}
