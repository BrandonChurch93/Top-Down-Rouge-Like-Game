import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const gap = settingNumber('marksman.burst.gap_s');
const pursuit = [0, ticksOf(gap), ticksOf(2 * gap)];
const wall = [0, ticksOf(settingNumber('hydra.wall.second_volley_s'))];
const fan = [0];
const snap = ticksOf(0.16);
const transferTicks = ticksOf(settingNumber('bellcaptain.clapper.window_s'));

// The five forward jaws on the 510 x 329 strike cut, top to bottom.
// The rear high head stays dry. Rays run in reverse order facing left.
const lips = [[446, 66], [490, 139], [332, 198], [474, 212], [470, 273]] as const;

// Ray zero is the top forward jaw on a right-facing fan and the bottom
// one on its mirror. The pink speck on the middle jaw is baked into EN23.
// Lower just the reserved jaw and hang a full bead from its lower lip.
function acidBrace(high: boolean, load: number): PictureBend['pins'] {
  const points = [];
  for (const v of [0, .14, .26, .42, .68, .79, .87, 1]) {
    for (const u of [0, .42, .55, .70, .82, 1]) {
      const jaw = high ? v <= .26 && u >= .55 && u <= .70 : v >= .79 && v < 1 && u >= .82;
      points.push({ u, v, du: 0, dv: jaw ? .055 * load : 0 });
    }
  }
  return { columns: 6, points };
}

export function acidLip(sink: WorldSink, x: number, y: number, w: number, h: number,
  rot: number, ax: number, ay: number, bend?: PictureBend): void {
  const high = w > 0;
  const dip = bend?.pins?.points.find(p => high ? p.u === .55 && p.v === .26 : p.u === .82 && p.v === .87)?.dv ?? 0;
  const u = w * ((high ? 210 : 276) / 319 - ax);
  const v = h * ((high ? 50 : 176) / 206 - ay + dip);
  const k = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from))) : 0;
  const px = x + u * Math.cos(rot) - v * Math.sin(rot) + k * (bend?.dx ?? 0);
  const py = y + u * Math.sin(rot) + v * Math.cos(rot) + k * (bend?.dy ?? 0);
  const r = h * .052;
  for (const [scale, colour] of [[1, 0x140d10], [.77, 0xb11662], [.55, 0xff65af]] as const) {
    sink.add('disc', px, py + r * .45, r * .48 * scale, r * .84 * scale, 0, colour, 1);
    sink.add('disc', px, py + r * 1.34, r * scale, r * scale, 0, colour, 1);
  }
  sink.add('disc', px - r * .27, py + r * 1.08, r * .24, r * .2, 0, 0xffe6ef, 1);
}

// Pursuit fires in neck order, not screen order. Follow the same pinned
// patches as pursuitHeads even when the strike picture is mirrored.
const pursuitLips = [[296, 60], lips[0], lips[4]] as const;
// M4: slots 0,1 and 8,9 spit first. The six inner slots fire together
// on the second snap, including the two jaws held back on the first.
const wallLips = [pursuitLips[0], lips[0], pursuitLips[0], ...lips, lips[3], lips[4]];
export function hydraRelease(globs: NonNullable<WorldItem['hydraFan']>, sink: WorldSink,
  x: number, y: number, w: number, h: number, rot: number, ax: number, ay: number, bend?: PictureBend, card?: string): void {
  const c = Math.cos(rot), s = Math.sin(rot);
  const burst = card === 'M2', jaws = card === 'M4' ? wallLips : lips;
  for (const glob of globs) {
    const lip = burst ? pursuitLips[glob.ray] : jaws[w < 0 ? jaws.length - 1 - glob.ray : glob.ray];
    if (!lip) continue;
    const pin = burst ? bend?.pins?.points.find(p => p.v === (glob.ray === 2 ? .8 : .17) &&
      (glob.ray === 0 ? p.u > 0 && p.u < .64 : p.u >= .79)) :
      card === 'M4' && lip[1] >= 212 ? bend?.pins?.points.find(p => p.v === .81 && p.u === .86) : undefined;
    const u = w * (lip[0] / 510 - ax + (pin?.du ?? 0)), v = h * (lip[1] / 329 - ay + (pin?.dv ?? 0));
    const k = bend && bend.to !== bend.from ? Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from))) : 0;
    const px = x + c*u - s*v + k*(bend?.dx ?? 0), py = y + s*u + c*v + k*(bend?.dy ?? 0);
    // A thinning strand, not another missile. The lifted glob and its ground shadow stay on the marked line.
    const dx = glob.x - px, dy = glob.y - settingNumber('shot_flight_height_L') - py;
    const left = 1 - glob.flown / (3 * settingNumber('shot_settle_L'));
    if (left <= 0) continue;
    const angle = Math.atan2(dy, dx), length = Math.hypot(dx, dy);
    const r = h * .045 * Math.sqrt(left);
    for (const [size, colour] of [[1, 0x401028], [.62, 0xff65af]] as const) {
      sink.add('box', px + dx/2, py + dy/2, length, r*size, angle, colour, 1);
      sink.add('disc', px, py, r*size, r*.88*size, angle, colour, 1);
    }
    sink.add('disc', px, py - r*.24, r*.34, r*.20, 0, 0xffe6ef, 1);
  }
}

// Green Watch has no strike phase. The guards arrive on the first
// recovery tick, under the lifted cage, not a Rust Hook sweep.
export function watchFlare(sink: WorldSink, age: number, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  const u = w * (202 / 281 - .5), v = h * (98 / 320 - 1);
  // The lantern glass sits above the upper hinge of the torso bend.
  const px = x + u * Math.cos(rot) - v * Math.sin(rot) + (bend?.dx ?? 0);
  const py = y + u * Math.sin(rot) + v * Math.cos(rot) + (bend?.dy ?? 0);
  const r = h * .083 * (1 - age / 6);
  for (const [scale, colour] of [[1, 0x10251b], [.83, 0x84e950], [.48, 0xf3ffb2]] as const)
    sink.add('disc', px, py - r * .77, r * scale, r * 1.52 * scale, 0, colour, 1);
}

// The Captain's free fist is already raised in the standing cut. Pivot
// the cage end of the hook about the lower glove, not the planted boots.
function tollHook(p: number): PictureBend {
  const lift = Math.sin(Math.PI * p) * Math.min(1, (1 - p) * 5);
  const points = [];
  for (const v of [0, .15, .32, .54, .65, .82, 1]) {
    for (const u of [0, .25, .5, .68, .82, 1]) {
      const lever = Math.max(0, u - .25);
      // Lift the top of the outer cages with their bases, clear of the fist.
      const raised = v > .65 ? 0 : v >= .32 || u >= .82 ? 1 : v === .15 ? .24 : 0;
      points.push({ u, v, du: 0, dv: -.23 * lever * raised * lift });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}

// Rust Hook on the standing cut. Sweep the barb (256,164) about the
// wrapped glove (62,164), not the rider's position after the cone locks.
function rustHook(angle: number, p: number, w: number, h: number, rot: number): PictureBend {
  const side = Math.abs(Math.cos(angle)), down = Math.sin(angle);
  const arc = -Math.cos(Math.PI * p);
  const x = w * (.22 + .34 * side - .08 * arc * down);
  const y = h * (-.5 + .32 * down + .17 * arc * side);
  const c = Math.cos(rot), s = Math.sin(rot);
  const du = (x*c + y*s) / w - (256/281 - .5);
  const dv = (y*c - x*s) / h - (164/320 - 1);
  const points = [];
  for (const py of [0, 112, 164, 178, 320]) {
    for (const px of [0, 62, 148, 222, 256, 281]) {
      const lever = Math.max(0, Math.min(1, (px - 62) / (256 - 62)));
      // Below the shaft the coat settles back into the planted boots.
      const weight = py === 320 ? 0 : lever;
      points.push({ u: px/281, v: py/320, du: weight * du, dv: weight * dv });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}

// Lantern Procession: the Dread tell carries all three cages on a low
// shaft. Lift from the glove, let the outside pair swing, then point
// down the march before the strike cut takes over.
function processionHook(p: number): PictureBend['pins'] {
  const rise = Math.min(1, Math.max(0, (p - .18) / .34));
  const point = Math.min(1, Math.max(0, (p - .66) / .22));
  const lift = .19 * Math.sin(rise * Math.PI / 2) * Math.cos(point * Math.PI / 2);
  const swing = .043 * Math.sin(2 * Math.PI * rise) + .032 * Math.sin(Math.PI * point);
  const points = [];
  for (const v of [0, .23, .43, .55, .66, .82, 1]) {
    for (const u of [0, .18, .43, .57, .68, .81, 1]) {
      // Keep the raised fist, helm and front boot still. The cage
      // centres in the 281 x 320 cut are (202,194), (246,155), (226,244).
      const shaft = Math.max(0, Math.min(1, (u - .18) / .54));
      const lower = v <= .23 ? 0 : v <= .66 ? 1 : u >= .68 ? 1 : 0;
      const outer = u >= .81 ? (v < .55 ? 1 : v > .66 ? -1 : 0) : 0;
      points.push({ u, v, du: lower * outer * swing, dv: -lower * shaft * lift });
    }
  }
  return { columns: 7, points };
}

// M2 crosses the cut change: the second and third heads can still be
// sighting while the first spits. Keep each pull on its own locked line.
function pursuitHeads(lines: NonNullable<WorldItem['hydraPursuit']>, now: number,
  strike: boolean, facing: number): PictureBend['pins'] {
  const points = [];
  const split = strike ? .64 : .42;
  const moves = lines.map(line => {
    const age = now - line.liveAt;
    const lift = Math.min(1, (now - line.tellAt) / Math.max(1, line.liveAt - line.tellAt));
    const strength = age < 0 ? Math.sqrt(Math.max(0, lift)) : Math.max(0, 1 - age / snap);
    const reach = (age < 0 ? -.065 : .085) * strength;
    return { neck: line.neck, du: reach * facing * Math.cos(line.angle),
      dv: reach * .75 * Math.sin(line.angle) - (age < 0 ? .065 : 0) * strength };
  });
  for (const v of [0, .17, .26, .41, .6, .68, .8, .91, 1]) {
    for (const u of [0, split - .19, split - .09, split + .09, .79, 1]) {
      const neck = v <= .26 && u > 0 ? (u < split ? 0 : 1) :
        v >= .68 && v < 1 && u >= .79 ? 2 : -1;
      const move = moves.find(m => m.neck === neck);
      points.push({ u, v, du: move?.du ?? 0, dv: move?.dv ?? 0 });
    }
  }
  return { columns: 6, points };
}

// The Dread strike cut has two high jaws, two middle ones and two low.
// Hold the middle pair against the first snap; the second uses all six.
function wallHeads(spit: number, first: boolean): PictureBend['pins'] {
  const points = [];
  for (const v of [0, .24, .37, .52, .59, .68, .81, 1]) {
    for (const u of [0, .35, .54, .7, .86, 1]) {
      const middle = v === .37 ? u >= .86 : (v === .52 || v === .59) && u >= .54 && u <= .7;
      const low = v > .59 && v < 1 && u >= .86;
      points.push({ u, v, du: (middle && first ? -.075 : low ? .055 : 0) * spit, dv: 0 });
    }
  }
  return { columns: 6, points };
}

// Both 281 x 320 tells hold the bell above the forward gauntlet. Tip
// the mouth toward the offered side without moving the visor or boots.
function bellTilt(angle: number, face: number, load: number): PictureBend['pins'] {
  const points = [];
  for (const v of [0, .15, .29, .46, 1]) {
    for (const u of [0, .55, .71, .9, 1]) {
      const weight = Math.min(1, Math.max(0, (u - .55) / .25)) * Math.max(0, (.46 - v) / .46) * load;
      points.push({ u, v, du: .12 * weight * face * Math.cos(angle), dv: .1 * weight * Math.sin(angle) });
    }
  }
  return { columns: 5, points };
}

export function bossBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.deadAt !== undefined || item.pose === 'air' ||
    item.flags & (FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  // Empty-Bank has no attack card. Its extended first toll and regular
  // toll both precede the full-length transfer; never lift again as guards walk.
  if (item.state === 'beat' && key.endsWith('/enemy_la3_drowned_bell_captain') && span < transferTicks)
    return tollHook(t / span);
  if (!item.card) return;
  const card = item.card;
  const hydra = card === 'M1' || card === 'M2' || card === 'M4';
  const bell = card === 'B1' || card === 'B2' || card === 'B3' || card === 'B4';
  if (!hydra && !bell && card !== 'W1' && card !== 'W2' && card !== 'W3' && card !== 'W4') return;
  const cut = hydra ? '/enemy_la3_fen_hydra_spawn' : bell ? '/enemy_la3_drowned_colossus' : '/enemy_la3_drowned_bell_captain';
  const p = t / span;
  if (card === 'W3' && item.state === 'strike' && key.endsWith(cut))
    return rustHook(item.angle, p, w, h, rot);
  const load = Math.min(1, p * 1.4);
  const settle = 1 - p;
  let reach: number, drop: number;
  let pins: PictureBend['pins'];
  if (card === 'M2' && item.hydraPursuit && (item.state === 'tell' || item.state === 'strike') &&
      key.endsWith(cut + '_' + item.state)) {
    reach = drop = 0;
    pins = pursuitHeads(item.hydraPursuit, sink.now, item.state === 'strike', Math.sign(w));
  } else if (item.state === 'tell' && key.endsWith(cut + '_tell')) {
    // The bell is already overhead. Lower it into the lane on rushes only.
    switch (card) {
      case 'B1': case 'B4': reach = 0.09; drop = 0.15; break;
      case 'B2':
        if (item.bellLip !== undefined) pins = bellTilt(item.bellLip, Math.sign(w), load);
        reach = -0.09; drop = -0.11; break;
      case 'B3': reach = 0.08; drop = -0.06; break;
      case 'M1':
        if (item.hydraAcid) pins = acidBrace(w > 0, load);
        reach = -0.13; drop = 0.05; break;
      case 'M2': reach = -0.06; drop = -0.08; break;
      case 'M4': reach = -0.16; drop = -0.04; break;
      case 'W1': reach = -0.04; drop = -0.09; break;
      case 'W2': reach = 0.08; drop = -0.11; break;
      case 'W3': reach = -0.17; drop = 0.08; break;
      case 'W4':
        pins = processionHook(p);
        reach = .13;
        drop = .06;
        break;
      default: reach = 0.13; drop = 0.06;
    }
    reach *= load;
    drop *= load;
    // Only the committed second lane gets a pivot. Draw the bell arm
    // back across the visor, then lower the rim into the new locked aim.
    if (card === 'B4' && item.run === 1) {
      const swing = Math.sin(Math.PI * p);
      reach -= .19 * swing;
      drop += .055 * Math.sin(2 * Math.PI * p);
    }
  } else if (item.state === 'strike' && key.endsWith(cut + '_strike')) {
    const impact = Math.max(0, 1 - t / snap);
    if (hydra) {
      // A single act spans the flights. Snap only on launch, never on arrival.
      const shots = card === 'M2' ? pursuit : card === 'M4' ? wall : fan;
      let index = shots.length - 1;
      while (index > 0 && t < shots[index]!) index--;
      const spit = Math.max(0, 1 - (t - shots[index]!) / snap);
      if (card === 'M4' && spit > 0) pins = wallHeads(spit, index === 0);
      reach = -0.04 + (card === 'M4' && index === 1 ? 0.25 : 0.19) * spit;
      drop = (card === 'M2' && index < 2 ? -0.065 : 0.065) * spit;
    } else if (card === 'B2' || card === 'B3') {
      reach = card === 'B2' ? 0.1 : -0.05;
      drop = (card === 'B2' ? 0.09 : 0.16) * impact;
    } else if (card === 'W3') {
      reach = 0.05 + 0.15 * Math.sin(Math.PI * p);
      drop = 0.19 * p - 0.09;
    } else if (card === 'W2') {
      reach = 0.07 * settle;
      drop = -0.12 * settle;
    } else {
      reach = 0.14 + 0.04 * impact;
      drop = bell ? -0.045 : 0.04;
    }
  } else if ((item.state === 'recover' || item.state === 'recovery') &&
      (key.endsWith(cut) || key.endsWith(cut + '_strike') || (card === 'W1' && key.endsWith(cut + '_tell')))) {
    // W1 calls the guards directly on recovery tick zero. Other cards have
    // already struck: ease out even while the shared painter retains that cut.
    reach = (hydra ? -0.07 : 0.05) * settle;
    drop = card === 'W1' ? -0.13 * settle * settle : 0.07 * settle;
  } else return;

  // Keep the coil and boots planted. Replace generic tilt at the neck,
  // gauntlet or hook hand rather than stacking it onto the new motion.
  const u = w * (hydra ? 0.16 : bell ? 0.13 : 0.04);
  const v = -h * (hydra ? 0.51 : 0.56);
  const c = Math.cos(rot), s = Math.sin(rot);
  return {
    ...(pins ? { pins } : {}),
    from: -h * (hydra ? 0.16 : 0.12), to: v,
    dx: h * reach * Math.cos(item.angle) + u * (1 - c) + v * s,
    dy: h * (drop + 0.5 * reach * Math.sin(item.angle)) + v * (1 - c) - u * s,
  };
}
