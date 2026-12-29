import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/index';
import { settingNumber } from '../../data/settings';
import { FLAG } from '../sheets/words';

const ink = 0x0b0913, ivory = 0xfff2cb;
const vault = 'Glamour Spear-Vault, Huntsman of the Glade';
const orbit = 'Chain-Snare Orbit, Huntsman of the Glade';
const snare = 'Fairy Ring Snare, Armillary Countess';
const volley = 'Armillary Ring-Volley, Armillary Countess';
const fan = 'Fan Shot, elite Skirmisher';
const spreadRad = behaviourAttackNumber(fan, 'raySpread_deg') * Math.PI / 180;

// W4 forks from the bridge between the eyes. S1 hands the light to the
// painted bolts above their common shadow, not to the recoiling cage.
function wispFan(it: WorldItem, sink: WorldSink, standing: boolean, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  if (it.stateSince === undefined || it.until === undefined || sink.now === undefined ||
      sink.now < it.stateSince || sink.now >= it.until) return;
  const strike = it.state === 'strike';
  const phase = (sink.now - it.stateSince) / (it.until - it.stateSince);
  if (strike ? phase >= .25 : phase < .75) return;
  const dx = ((standing ? 74/111 : 93.5/162) - .5)*w;
  const dy = ((standing ? 70/192 : 103.5/280) - 1)*h;
  const k = bend ? Math.max(0, Math.min(1, (dy - bend.from)/(bend.to - bend.from))) : 0;
  const px = strike ? it.x : x + dx*Math.cos(rot) - dy*Math.sin(rot) + k*(bend?.dx ?? 0);
  const py = strike ? it.y - settingNumber('shot_flight_height_L')
    : y + dx*Math.sin(rot) + dy*Math.cos(rot) + k*(bend?.dy ?? 0);
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const reach = h * (quiet ? .25 : strike ? .25*(1 - 4*phase) : .13 + .12*Math.min(1, (phase - .75)*6));
  for (const side of [-1, 0, 1]) {
    const a = it.angle + side*spreadRad;
    const cx = px + .5*reach*Math.cos(a), cy = py + .5*reach*Math.sin(a);
    sink.add('diamond', cx, cy, reach, .058*h, a, ink, 1);
    sink.add('diamond', cx, cy, .94*reach, .037*h, a, 0xe59125, 1);
    sink.add('diamond', cx, cy, .82*reach, .019*h, a, ivory, 1);
  }
}

export function spearVault(it: WorldItem): boolean {
  return it.look === 'enemy_la7_huntsman_of_the_glade' && it.card === vault;
}

// Shed mantle feathers behind the locked bearing, never in front of the
// spear. The last ones drop at his boots as the hurtbox goes away.
export function vaultFeathers(it: WorldItem, sink: WorldSink, height: number, phase: number): void {
  const skid = it.state === 'recover';
  if ((!skid && it.state !== 'strike') || (skid && phase >= .4)) return;
  const c = Math.cos(it.angle), s = Math.sin(it.angle);
  const fall = skid ? phase / .4 : 0;
  const spread = skid ? 1 : Math.min(1, phase * 3);
  const r = it.size;
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1;
    const back = r * (.55 + spread * (.43 * i + .38 + fall * .35));
    const across = side * r * (.22 + .12 * i + fall * .3);
    const x = it.x - c * back - s * across;
    const y = it.y - s * back + c * across - height * (.56 - .08 * i) * (1 - fall);
    const a = it.angle + side * (.22 + .62 * fall);
    const length = r * (.78 - .09 * i);
    sink.add('diamond', x, y, length, .22 * r, a, ink, 1 - fall);
    sink.add('diamond', x, y, length * .81, .115 * r, a, 0x665a77, 1 - fall);
  }
}

/** Equipment on the signed, feet-anchored field cut. No attack is inferred
 * from a silhouette: the Glamour step precedes the real body's card. */
export function eliteLA7(it: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const card = it.card;
  const strike = it.state === 'strike';
  if ((!strike && it.state !== 'tell') || it.deadAt !== undefined || it.pale !== undefined ||
      it.flags & (FLAG.leaving | FLAG.untargetable | FLAG.stunned)) return;
  if (card === fan && it.form === 'elite' && !it.glamour && it.look === 'enemy_la7_will_o_wisp') {
    const standing = key === 'field-la7/' + it.look;
    if (!standing && !key.endsWith('/' + it.look + (strike ? '_strike' : '_tell'))) return;
    return wispFan(it, sink, standing, x, y, w, h, rot, bend);
  }
  const hunter = card === vault || card === orbit;
  if (!hunter && card !== snare && card !== volley) return;
  const body = hunter ? 'huntsman_of_the_glade' : 'armillary_countess';
  const standing = key === 'field-la7/enemy_la7_' + body;
  if (!standing && !key.endsWith('/enemy_la7_' + body + (strike ? '_strike' : '_tell'))) return;
  const veteran = key.startsWith('field-la7-veteran/');
  const start = it.stateSince ?? 0;
  const p = it.flags & FLAG.reduceMotion ? 0.75 :
    Math.max(0, Math.min(1, ((sink.now ?? start) - start) / Math.max(1, (it.until ?? start) - start)));
  const c = Math.cos(rot), s = Math.sin(rot);
  if (standing) {
    if (it.glamour || it.stateSince === undefined || it.until === undefined || sink.now === undefined ||
        sink.now < start || sink.now >= it.until) return;
  }
  if (standing && hunter) {
    // The 297 × 320 field cut already carries the complete bronze spear
    // and two wrist chains. Continue only the point or the lower loose end.
    const spear = card === vault;
    const dx = ((spear ? 289 : 242)/297 - .5)*w, dy = ((spear ? 258 : 211)/320 - 1)*h;
    const px = x + dx*c - dy*s, py = y + dx*s + dy*c;
    const scale = Math.min(Math.abs(w)/297, h/320);
    if (spear) {
      const a = it.angle, length = scale*(strike ? 76 : 24 + 44*p);
      const cx = px + .5*length*Math.cos(a), cy = py + .5*length*Math.sin(a);
      sink.add('diamond', cx, cy, length, 19*scale, a, ink, 1);
      sink.add('diamond', cx, cy, .9*length, 12*scale, a, 0xe6b15d, 1);
      if (strike || p >= .75) sink.add('diamond', cx, cy, .76*length, 6*scale, a, ivory, 1);
    } else {
      // Clockwise in world space even on the mirrored cut. The floor
      // ring alone shows the dangerous band and its hollow centre.
      const spin = it.angle + 2*Math.PI*(strike ? p : p*p);
      let lx = px, ly = py;
      for (let i = 0; i < 8; i++) {
        const a = spin - i*.12;
        sink.add('disc', lx, ly, 16*scale, 9*scale, a, ink, 1);
        sink.add('disc', lx, ly, 13*scale, 6*scale, a, Math.abs(i-7*p) < 1.5 ? ivory : 0xaaa5a3, 1);
        if (i % 2 === 0) sink.add('disc', lx, ly, 9*scale, 3*scale, a, ink, 1);
        lx += 12*scale*Math.cos(a);
        ly += 12*scale*Math.sin(a);
      }
    }
    return;
  }
  const unit = Math.min(Math.abs(w) / (hunter ? 223 : 183), h / 240);
  // Same 240-high cut coordinates as pipeline/art/veteran_la7.py. Apply
  // facing and lean to sockets, but never to an already world-space lock.
  const point = (u: number, v: number) => {
    const dx = w * (u / (hunter ? 223 : 183) - 0.5), dy = h * (v / 240 - 1);
    return { x: x + dx * c - dy * s, y: y + dx * s + dy * c };
  };
  function jewel(u: number, v: number, radius: number, colour: number) {
    const at = point(u, v);
    sink.add('disc', at.x, at.y, (radius + 2) * unit, (radius + 2) * unit, 0, ink, 1);
    sink.add('disc', at.x, at.y, radius * unit, radius * unit, 0, colour, 1);
  }

  if (card === vault) {
    // Spear socket and launch glint on the real shaft, not a second lane.
    const grip = strike ? point(117, 169) : point(48, 169);
    const a = it.angle;
    const reach = (strike ? 88 : 55 + 30 * p) * unit;
    const headX = grip.x + reach * Math.cos(a), headY = grip.y + reach * Math.sin(a);
    for (const edge of [true, false]) {
      sink.add('box', (grip.x + headX) / 2, (grip.y + headY) / 2, reach, unit * (edge ? 9 : 4),
        a, edge ? ink : 0xb27b3a, 1);
      sink.add('diamond', headX, headY, unit * (edge ? 68 : 53), unit * (edge ? 24 : 16),
        a, edge ? ink : veteran ? 0xbfc3cf : 0xe6b15d, 1);
    }
    if (strike || p >= 0.75) sink.add('diamond', headX, headY, 19 * unit, 33 * unit, a, ivory, 1);
  } else if (card === orbit) {
    // Iron links catch light in sequence from the raised fist. On release
    // the chain trails the rear wrist; leave the veteran hip coils alone.
    for (let i = 0; i < 8; i++) {
      const f = i / 7;
      const u = strike ? 88 - 49 * f : 207 - 115 * f;
      const v = strike ? 151 - 14 * f + 4 * Math.sin(f * Math.PI * 2) :
        60 - 49 * f - 19 * Math.sin(f * Math.PI);
      const link = point(u, v);
      const angle = rot + Math.sign(w) * (strike ? 0.22 : 0.85 - f);
      const bright = Math.abs(f - p) < 0.22;
      const length = strike ? 7 : 12;
      sink.add('disc', link.x, link.y, unit * length, 7 * unit, angle, ink, 1);
      sink.add('disc', link.x, link.y, unit * (length - 2), 4.6 * unit, angle, bright ? ivory : 0xaaa5a3, 1);
      if (i % 2 === 0) sink.add('disc', link.x, link.y, unit * (length - 4), 2 * unit, angle, ink, 1);
    }
  } else {
    // The veteran's extra rim has a different centre. Work on the inner
    // wire only, keeping her mask and the outer echo hoop uncovered.
    // The upright 243 × 320 orb stays above the glove on both beats.
    // Map its centre and rim into the same units as the action cuts.
    const u = standing ? 201/243*183 : veteran ? (strike ? 129 : 130) : (strike ? 152 : 153);
    const v = standing ? 82/320*240 : veteran ? (strike ? 154 : 49) : (strike ? 154 : 32);
    const split = card === volley;
    const rx = standing ? 32/243*183 : split ? 21 : 35;
    const ry = split ? (standing ? 24 : strike ? 37 : 28) : 12 - 7 * p;
    // Hollow metal wire: outline the whole sweep first, then lay the silver.
    for (const edge of [true, false]) {
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        const dx = rx * Math.cos(a), dy = ry * Math.sin(a);
        const at = point(u + dx, v + dy);
        const tx = -w * rx / 183 * Math.sin(a), ty = h * ry / 240 * Math.cos(a);
        sink.add('box', at.x, at.y, 0.4 * Math.hypot(tx, ty) + 2 * unit, unit * (edge ? 8 : 3.5),
          rot + Math.atan2(ty, tx), edge ? ink : dy < 0 ? ivory : 0xbec1cc, 1);
      }
    }
    if (!split) {
      const catchLight = point(u, v + ry);
      sink.add('diamond', catchLight.x, catchLight.y, 27 * unit, 17 * unit, rot, ivory, 1);
    } else {
      // Only the four rim sockets ignite. Nothing spans the safe arch.
      for (const side of [-1, 1]) for (const row of [-1, 1]) {
        const lit = strike || p >= 0.5;
        jewel(u + side * rx * 0.86, v + row * ry * 0.5, lit ? 6 : 4, lit ? 0xed3852 : ivory);
      }
    }
  }
}
