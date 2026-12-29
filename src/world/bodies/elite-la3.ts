import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { eliteAttackNumber, eliteTrimNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const ink = 0x181411;
const stampede = 'Acid Stampede, Bile-Belly Troll';
const bellyBelch = 'Belly Belch, Bile-Belly Troll';
const troll = '/enemy_la3_bile_belly_troll';
const witch = '/enemy_la3_coven_mire_witch';
const grasp = 'Mire Grasp, Coven Mire-Witch';
const toll = 'Drowned Toll, Coven Mire-Witch';
const first = ticksOf(eliteAttackNumber(grasp, 'tell_s'));
const second = ticksOf(eliteAttackNumber(grasp, 'tell2_s')) - first;
const third = ticksOf(eliteTrimNumber('Coven Mire-Witch', 'trimTell_s')) - first;
const beat = ticksOf(eliteAttackNumber(grasp, 'strike_s'));
const lastBeat = ticksOf(eliteTrimNumber('Coven Mire-Witch', 'trimStrike_s'));

// EN23-1: both 280-high cuts plant the front foot below row 242.
// Drive the brow above the belt; the simulation alone moves the feet.
export function stampedeBend(it: WorldItem, sink: WorldSink, key: string,
  w: number, h: number, rot: number): PictureBend | undefined {
  const belch = it.card === bellyBelch, winded = belch && it.state === 'recover';
  if ((!belch && it.card !== stampede) || it.deadAt !== undefined || it.stateSince === undefined ||
      it.until === undefined || sink.now === undefined || it.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion)) return;
  const age = sink.now - it.stateSince, span = it.until - it.stateSince;
  if (age < 0 || age >= span) return;
  const p = age / span;
  const standing = key.endsWith(troll);
  if (belch && !winded) {
    if (!standing || (it.state !== 'tell' && it.state !== 'strike')) return;
    const load = it.state === 'tell' ? Math.min(1, p/.72) : 1 - p;
    const push = w * (it.state === 'tell' ? -.045 : .12) * load;
    const lift = h * (it.state === 'tell' ? -.09 : .08) * load;
    return { from: -38/280*h, to: -133/280*h,
      dx: push*Math.cos(rot) - lift*Math.sin(rot), dy: push*Math.sin(rot) + lift*Math.cos(rot) };
  }
  const ramp = (start: number) => Math.min(1, Math.max(0, 4 * p - start));
  let reach: number, drop: number;
  if (it.state === 'tell' && (standing || key.endsWith(troll + '_tell'))) {
    // Heel down, strain back, sight along the lane, coil over the rear foot.
    reach = -.07 * ramp(1) + .12 * ramp(2) - .13 * ramp(3);
    drop = .09 * ramp(0) - .06 * ramp(1) + .08 * ramp(2) + .035 * ramp(3);
  } else if (it.state === 'strike' && (standing || key.endsWith(troll + '_strike'))) {
    // Launch and lead with the tusks, then rock back as the heels brake.
    reach = .04 + .12 * ramp(0) - .19 * ramp(2) + .05 * ramp(3);
    drop = .065 - .06 * ramp(0) + .055 * ramp(1) - .09 * ramp(2) + .1 * ramp(3);
  } else if (it.state === 'recover' && (key.endsWith(troll + '_strike') || key.endsWith(troll))) {
    // Catch on the knees across the held strike and walk cuts. One heave,
    // then straighten; neither the feet nor the independent trail pools move.
    const brace = Math.min(1, 5 * p);
    const heave = Math.sin(Math.PI * Math.max(0, Math.min(1, 3 * p - 1)));
    const lift = Math.min(1, 3 * (1 - p));
    reach = (.02 + (winded ? .115 : .075) * brace - .03 * heave) * lift;
    drop = (.07 + (winded ? .15 : .095) * brace - .065 * heave) * lift;
  } else return;
  const c = Math.cos(rot), s = Math.sin(rot);
  // On the standing cut, carry the tusks down to row 116 as one piece.
  const jaw = standing && it.state !== 'recover' ? 116 : 125;
  return { from: -38/280*h, to: (jaw-280)/280*h,
    dx: w * reach * c - h * drop * s, dy: w * reach * s + h * drop * c };
}

/** One strike cut spans every eruption, including the harmless gaps.
 * Bend through the pale wrist above the lashed raft, not the staff tip. */
export function graspBend(it: WorldItem, sink: WorldSink, key: string,
  w: number, h: number, rot: number): PictureBend | undefined {
  const ringing = it.card === toll && key.endsWith(witch);
  if ((!ringing && it.card !== grasp) || it.deadAt !== undefined || it.stateSince === undefined ||
      it.until === undefined || sink.now === undefined ||
      it.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.untargetable)) return;
  const age = sink.now - it.stateSince, span = it.until - it.stateSince;
  if (age < 0 || age >= span) return;
  let reach: number, drop: number, wrist: number;
  const standing = key.endsWith(witch);
  // The raised claw on the standing cut stays at (43,110) between snaps.
  if (ringing && (it.state === 'tell' || it.state === 'strike')) {
    const p = age/span;
    reach = it.state === 'tell' ? .045*Math.sin(3*Math.PI*p) : .085*(1-p);
    drop = it.state === 'tell' ? -.08*Math.min(1, p*2) : .13*(1-p);
    wrist = 1 - 110/320;
  } else if (it.state === 'tell' && (standing || key.endsWith(witch + '_tell'))) {
    const load = Math.min(1, age / span * 1.4);
    reach = .095 * load;
    drop = -.105 * load;
    wrist = 1 - (standing ? 110 : 126) / 320;
  } else if (it.state === 'strike' && (standing || key.endsWith(witch + '_strike'))) {
    // The plain cast ends before the veteran's third beat can be reached.
    const start = age >= third ? third : age >= second ? second : 0;
    const snap = Math.max(0, 1 - (age - start) / (start === third ? lastBeat : beat));
    reach = .025 + .085 * snap;
    drop = -.065 + .145 * snap;
    wrist = 1 - (standing ? 110 : 179) / 320;
  } else return;
  const dx = w * reach, dy = h * drop, c = Math.cos(rot), s = Math.sin(rot);
  return { from: -.17*h, to: -wrist*h, dx: dx*c - dy*s, dy: dx*s + dy*c };
}

// Both tiers use the same foot anchor. Work in the painted cut, not the
// ground plane: even the veteran's two extra bells are NOT the casting bell.
export function eliteLA3(it: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const strike = it.state === 'strike';
  if ((!strike && it.state !== 'tell') || it.deadAt !== undefined || it.flags & (FLAG.stunned | FLAG.leaving)) return;
  if (it.card === stampede && strike && (key.endsWith(troll) || key.endsWith(troll + '_strike')) &&
      it.stateSince !== undefined && it.until !== undefined && sink.now !== undefined) {
    const p = (sink.now - it.stateSince) / (it.until - it.stateSince);
    if (!(p >= 0 && p < .25)) return;
    const kick = it.flags & FLAG.reduceMotion ? .5 : p * 4;
    // The standing heel sits at (44,244), behind the leading hit box.
    const u = (key.endsWith(troll) ? 44/320 - .5 : -.35) * w, v = -.13 * h;
    sink.picture('fx-steel/dust-1', x + u * Math.cos(rot) - v * Math.sin(rot),
      y + u * Math.sin(rot) + v * Math.cos(rot), -w * (.35 + .19 * kick),
      h * .19, rot, 0x967957, 1 - kick * kick, .25, .72);
    return;
  }
  const belch = it.card === bellyBelch;
  if (!belch && it.card !== toll) return;
  const body = belch ? troll : witch;
  const standing = key.endsWith(body);
  if (!standing && !key.endsWith(body + (strike ? '_strike' : '_tell'))) return;
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const start = it.stateSince ?? 0, span = (it.until ?? start) - start;
  const t = span > 0 ? Math.max(0, Math.min(1, ((sink.now ?? start) - start) / span)) : .5;
  const face = Math.sign(w), c = Math.cos(rot), s = Math.sin(rot);
  // Keep the whole spray or peal together when the standing body recoils.
  // The belt slopes below the pale belly; the bell hangs off the right staff.
  const belly = standing ? 147/280 : .58;
  const bell = standing ? 75/320 : strike ? 68/320 : 79/320;
  if (standing && bend && bend.to !== bend.from) {
    const row = ((belch ? belly : bell) - 1)*h;
    const k = Math.max(0, Math.min(1, (row - bend.from)/(bend.to - bend.from)));
    x += k*bend.dx;
    y += k*bend.dy;
  }
  function paint(u: number, v: number, a: number, b: number, colour: number,
    tilt = 0, arc = 0, inner = 0, alpha = 1): void {
    const dx = (u - .5) * w, dy = (v - 1) * h;
    sink.add(arc ? 'sector' : 'disc', x + dx * c - dy * s, y + dy * c + dx * s,
      a * h, b * h, rot + (face < 0 ? Math.PI - tilt : tilt), colour, alpha, arc, inner);
  }

  if (belch) {
    // ENEMIES-elites 183: swell over the belt, hold taut, vent at the waist.
    // Keep the buckle, jaw, and veteran barnacles clear of the pressure cloud.
    const swell = quiet ? 1 : strike ? 1 - t : Math.min(1, t / .72);
    const r = .068 + .064 * swell;
    const u = standing ? 188/320 : strike ? .69 : .64;
    paint(u, belly + .012, r * 1.32, r * .66, ink, .37);
    paint(u, belly + .008, r * 1.24, r * .57, 0x71800f, .37);
    paint(u, belly, r * 1.06, r * .42, 0xc4d625, .37);
    paint(u - .019, belly - .018, r * .55, r * .16, 0xfff49b, .37);
    // The lock gives a slight bias to the rising mist, not a second aim mark.
    const drift = quiet ? 0 : .034 * face * Math.cos(it.angle - rot);
    for (let i = 0; i < 3; i++) {
      const px = strike ? u + (i - 1) * (.13 + .09 * (1 - swell)) : u + .092 + i * .032 + drift;
      const py = strike ? belly + .044 - (i % 2) * .04 : belly - .018 - i * .048 * swell;
      const size = (strike ? .069 : .035) * (.6 + .4 * swell) * (i === 1 ? 1.2 : 1);
      const alpha = strike && !quiet ? 1 - t : 1;
      paint(px, py, size, size, ink, 0, 0, 0, alpha);
      paint(px, py, size * .78, size * .78, 0xa0c11a, 0, 0, 0, alpha);
      paint(px - .24 * size, py - .29 * size, size * .32, size * .22, 0xfffaac, -.5, 0, 0, alpha);
    }
    return;
  }

  // The painted bell mouth changes angle and height on the staff slam.
  // Three swings during wind-up; reduced motion keeps the ringing silhouette.
  const u = standing ? 250/280 : strike ? 254/280 : 235/280, v = bell;
  const tilt = standing ? -.29 : strike ? -.72 : -.21;
  const swing = quiet ? 0 : strike ? 1 - t : Math.sin(3 * Math.PI * t);
  const px = u + (strike ? .02 : .01) + swing * .042, py = v + .047 - .012 * Math.abs(swing);
  paint(px, py, .039, .04, ink);
  paint(px, py, .029, .03, 0xcda251);
  paint(px - .006, py - .007, .016, .017, 0xffffc3);
  for (const side of [-1, 1]) {
    const angle = tilt + (side < 0 ? Math.PI : 0);
    const r = .119 + .023 * side * swing;
    paint(u, v, r, r, ink, angle, .62, .65);
    paint(u, v, r - .009, r - .009, 0xe3ffb4, angle, .53, .81);
  }
}
