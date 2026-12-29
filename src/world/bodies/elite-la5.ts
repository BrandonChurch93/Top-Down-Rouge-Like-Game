import type { WorldItem, WorldSink } from '../../contracts/world';
import { eliteTrimNumber, eliteTrimOfCard } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';

const CLEAVE = 'Glacial Cleave, Frost Giant Jarl';
const DRAG = 'Frost-Wake Drag, Frost Giant Jarl';
const FAN = 'Crystal Hail Fan, Blizzard Caller';
const DRIFT = 'Drift Summon, Blizzard Caller';
const ink = 0x111626;
const ice = 0x84dafa;
const snow = 0xf2fcff;

// Centres and long axes of the five painted needles in the 350 x 418 tell.
// The veteran changes the staff, not the casting hand.
const needles = [[261, 43, 0.15], [288, 57, 0.75], [302, 84, 1.32],
  [299, 112, 1.98], [280, 136, 2.5]] as const;
let secondTell: number | undefined;

/** Field cuts share the standing cut's bottom-centre anchor. w already carries facing. */
export function eliteLA5(it: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number): void {
  const jarl = it.card === CLEAVE || it.card === DRAG;
  if (!jarl && it.card !== FAN && it.card !== DRIFT) return;
  const tell = it.state === 'tell';
  if (it.deadAt !== undefined || it.pale !== undefined ||
      it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const base = jarl ? '/enemy_la5_frost_giant_jarl' : '/enemy_la5_blizzard_caller';
  const since = it.stateSince, until = it.until, now = sink.now;
  if (since === undefined || until === undefined || now === undefined || now < since || now >= until) return;
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const t = quiet ? 0.75 : (now - since) / (until - since);
  const veteran = it.form === 'veteran' || (it.flags & FLAG.veteran) !== 0;
  const c = Math.cos(rot), s = Math.sin(rot), sign = Math.sign(w);
  // The veteran's short pivot is also called recover, but still holds the
  // strike cut. Only exhale on the settled hood, never between volleys.
  if (!jarl && it.state === 'recover' && key.endsWith(base)) {
    const phase = (now - since) / (until - since);
    if (phase < 1/3) return;
    const puff = 'fx-steel/puff-2', frame = frameInfo(puff);
    if (!frame) return;
    const p = quiet ? .42 : (phase * 3 - 1) / 2;
    const alpha = quiet ? .86 : Math.min(1, 6*p, 2*(1-p));
    // Mouth at (141,104) on both 268 x 320 standing cuts.
    for (const d of [.13, 0]) {
      const u = w * (7/268 + .075 + d + .26*p);
      const v = h * (-216/320 - .08*p - d*.24);
      const size = h * (.14 + d + .15*p);
      sink.picture(puff, x + c*u - s*v, y + s*u + c*v, size, size*frame.h/frame.w,
        rot - sign*.23, d ? ice : snow, alpha, .5, .5, true);
    }
    return;
  }
  const standing = key.endsWith(base);
  if (!tell && it.state !== 'strike') return;
  if (!standing && !key.endsWith(base + (tell ? '_tell' : '_strike'))) return;
  const width = standing ? (jarl ? 299 : 268) : (jarl ? 430 : 350);
  const height = standing ? 320 : (jarl ? 460 : 418);
  const unit = h / height;

  // Paint in source pixels, then apply exactly the cut's lean, stretch and mirror.
  function facet(u: number, v: number, angle: number, length: number, breadth: number, colour: number) {
    const dx = w * (u / width - 0.5), dy = h * (v / height - 1);
    const px = x + c * dx - s * dy, py = y + s * dx + c * dy;
    const a = rot + sign * angle;
    sink.add('diamond', px, py, breadth * unit, length * unit, a, ink, 1);
    sink.add('diamond', px, py, breadth * unit * 0.69, length * unit * 0.8, a, colour, 1);
  }
  if (jarl) {
    // Glacial Cleave: both edges catch light at the high lock. No prediction
    // of the separately gated splinters. Drag sheds ice only off the low blade.
    // Both standing axes stay high. Follow the lower edge rather than
    // dropping the Drag chips to the absent strike's ground contact.
    const u = standing ? 248 : tell ? 310 : 311, v = standing ? 120 : tell ? 140 : 297;
    const scale = standing ? 320 / 460 : 1;
    if (it.card === CLEAVE) {
      const size = (tell ? 34 + 28 * t : 60 - 30 * t) * scale;
      const upper = standing ? [259, 24] as const : [tell ? 258 : 335, tell ? 22 : 170] as const;
      for (const [bx, by] of [upper, [u, v]] as const) {
        facet(bx, by, 0.24, size, 25 * scale, ice);
        facet(bx, by, 1.81, size * 0.8, 19 * scale, snow);
      }
    } else {
      const reach = (tell ? 9 + 6 * t : 12 + 29 * t) * scale;
      for (let i = -1; i <= 1; i++) {
        const a = it.angle + i * 0.54;
        const shove = tell ? 0 : reach;
        facet(u + i * 26 * scale + sign * Math.cos(a - rot) * shove,
          v + reach + Math.sin(a - rot) * shove, i * 0.38, (i ? 33 : 46) * scale, 23 * scale, i ? ice : snow);
      }
    }
    return;
  }
  // Only the native tell has baked hail to mute during a summon.
  if (tell && (!standing || it.card === FAN)) {
    // Both veteran acts have the same heading and release duration. Only
    // their tell durations distinguish the three alternating and two gap rays.
    const split = veteran && it.card === FAN;
    const second = split && until - since === (secondTell ??=
      ticksOf(eliteTrimNumber(eliteTrimOfCard(FAN)!.name, 'trimWave2Tell_s')));
    needles.forEach(([nx, ny, a], i) => {
      // The standing hand is at (217,108), not the tell's (196,78).
      // No baked needles here: light only this wave's occupied sockets.
      if (standing && split && i % 2 !== Number(second)) return;
      const u = standing ? nx * 268 / 350 + 21 : nx;
      const v = standing ? ny * 320 / 418 + 30 : ny;
      if (standing) facet(u, v, a, 35, 24, 0xcd2449);
      if (it.card === DRIFT || (split && i % 2 !== Number(second))) {
        facet(u, v, a, 52, 37, it.card === DRIFT ? 0xa9c6db : 0x394662);
      } else {
        // Keep the approved red outline and brighten just its core.
        sink.add('diamond', x + c * w * (u / width - 0.5) - s * h * (v / height - 1),
          y + s * w * (u / width - 0.5) + c * h * (v / height - 1),
          13 * unit, (15 + t * 10) * unit * (standing ? 320 / 418 : 1), rot + sign * a, 0xffedf0, 1);
      }
    });
  }
  if (it.card !== DRIFT) return;
  // Drift's tight snow gust follows the orb (or twin crescents), not a spawn site.
  // A veteran awaiting its sheet still carries the standing orb. Neither
  // standing staff moves to the casting hand on release.
  const crescents = key.startsWith('field-la5-veteran/');
  const cx = standing ? (crescents ? 46 : 53) : tell ? (veteran ? 82 : 101) : (veteran ? 294 : 272);
  const cy = standing ? (crescents ? 40 : 48) : tell ? (veteran ? 56 : 69) : (veteran ? 188 : 209);
  const scale = standing ? 320 / 418 : 1;
  for (let i = 0; i < 5; i++) {
    const a = 2 * Math.PI * (i / 5 + t * (tell ? 1 : 0.2));
    const r = (tell ? 54 : 51 - 19 * t) * scale;
    facet(cx + r * Math.cos(a), cy + r * 0.65 * Math.sin(a), a, 36 * scale, 21 * scale, i % 2 ? ice : snow);
  }
}
