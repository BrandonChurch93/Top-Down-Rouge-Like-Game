import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const scorpion = 'enemy_la4_giant_dune_scorpion';
const archer = 'enemy_la4_jackal_sun_archer';
const fanCount = kitNumber('M1', 'Tell', 'count');
const fanArc = settingNumber('marksman.fan.angle_deg') * Math.PI / 180;

// The Dread tell's sun-disc sits at (267,126) on the 320 x 266 cut.
// Mirror the grip, never the fire shafts: their bearings are world-space.
export function horizonBarrage(angles: readonly number[], sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, bend: PictureBend | undefined, phase: number, standing = false): void {
  const u = ((standing ? 277 : 267) / 320 - .5) * w, v = ((standing ? 82 : 126) / 266 - 1) * h;
  const pull = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from))) : 0;
  const gripX = x + u * Math.cos(rot) - v * Math.sin(rot) + pull * (bend?.dx ?? 0);
  const gripY = y + u * Math.sin(rot) + v * Math.cos(rot) + pull * (bend?.dy ?? 0);
  const px = Math.min(Math.abs(w) / 320, h / 266);
  const draw = ease((phase - .18) / .48);
  const tip = 51 + 21 * draw;
  for (const a of angles) {
    const dx = px * Math.cos(a), dy = px * Math.sin(a);
    const mid = (17 + tip) / 2;
    sink.add('box', gripX + mid * dx, gripY + mid * dy, (tip - 17) * px, 4 * px, a, 0x30150a, 1);
    sink.add('box', gripX + mid * dx, gripY + mid * dy, (tip - 17) * px, 2 * px, a, 0xffc05a, 1);
    const tx = gripX + tip * dx, ty = gripY + tip * dy;
    sink.add('tri', tx, ty, 22 * px, 10 * px, a, 0x39120a, 1);
    sink.add('tri', tx, ty, 18 * px, 8 * px, a, 0xed7619, 1);
    sink.add('tri', tx - dx, ty - dy, 13 * px, 4 * px, a, draw < .9 ? 0xffd048 : 0xfff5bf, 1);
  }
}
const khan = 'enemy_la4_sand_khan_of_the_jackals';
const gap = settingNumber('marksman.burst.gap_s');
const shots = Array.from({ length: kitNumber('M2', 'Tell', 'count') }, (_, i) => ticksOf(i * gap));

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

// One phase for the entire pursuit, not one per arrow. Match showLine's
// rounding of the cumulative gap. A bent bolt's second segment isn't a shot.
function release(elapsed: number, span: number) {
  let start = 0, end = span;
  for (const tick of shots) {
    if (tick > elapsed) { end = Math.min(span, tick); break; }
    start = tick;
  }
  return (elapsed - start) / (end - start);
}

export function bossBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, card, state, stateSince, until } = item;
  if (item.form !== 'boss' || item.deadAt !== undefined || !card ||
    item.flags & (FLAG.open | FLAG.stunned | FLAG.reduceMotion | FLAG.leaving | FLAG.untargetable) ||
    stateSince === undefined || until === undefined || sink.now === undefined ||
    sink.now < stateSince || sink.now >= until) return;
  const tell = state === 'tell', recovery = state === 'recovery' || state === 'recover';
  if (!tell && !recovery && state !== 'strike') return;
  const base = (key.startsWith('field-la4-dread/') ? 'field-la4-dread/' : 'field-la4/') + look;
  const fan = look === archer && card === 'M1' && item.picture === 2;
  if (!(fan && key === base) &&
    (recovery ? key !== base && key !== base + '_strike' : key !== base + (tell ? '_tell' : '_strike'))) return;
  const elapsed = sink.now - stateSince, span = until - stateSince;
  const p = elapsed / span, load = ease(p * 1.45), settle = 1 - ease(p);
  const arc = Math.sin(Math.PI * p);
  let x: number, y: number, from: number, to: number;
  if (look === scorpion && ['B1', 'B2', 'B3', 'B4'].includes(card)) {
    // Above the tower (row 95 of 243) only the curled tail moves. Quake
    // instead lifts the whole front plate above the last rows of legs.
    from = card === 'B3' ? .12 : .57;
    to = card === 'B3' ? .53 : .91;
    if (recovery) {
      x = -.065 * arc;
      y = .11 * settle - .045 * arc;
    } else if (card === 'B2') {
      x = tell ? -.12 * load + .21 * ease((p - .53) * 2.3) : .14 - .065 * p;
      y = tell ? -.15 * load + .058 * ease((p - .67) * 3) : .19 + .032 * arc;
    } else if (card === 'B3') {
      x = tell ? -.055 * load : .075 * settle;
      y = tell ? -.17 * load + .012 * Math.sin(8 * Math.PI * p) : .16 - .065 * p;
    } else {
      // Each Twin Scuttle wheel gets a fresh stateSince from the fight.
      x = tell ? -.065 * arc + .106 * load : .085 - .19 * arc;
      y = tell ? .13 * load : .105 - .085 * arc + .018 * Math.sin(6 * Math.PI * p);
    }
  } else if (look === archer && ['M1', 'M2', 'M3', 'M4'].includes(card)) {
    // Draw elbow above the bow grip. Caltrop Vault loads at the hips instead.
    from = card === 'M3' ? .16 : .43;
    to = card === 'M3' ? .61 : .81;
    if (recovery) {
      x = .055 * settle - .05 * arc;
      y = .085 * settle;
    } else if (card === 'M3') {
      x = tell ? .11 * arc - .065 * load : -.14 * arc;
      y = tell ? .15 * load : -.115 * arc + .085 * p;
    } else {
      const draw = card === 'M4' ? .16 : card === 'M1' ? .124 : .097;
      const beat = card === 'M2' ? release(elapsed, span) : p;
      const recoil = ease(beat * 1.55);
      x = tell ? .032 * arc - draw * load : draw * (.78 - 1.38 * recoil);
      y = tell ? -.08 * arc + .035 * load : -.056 * (1 - recoil) + .027 * Math.sin(Math.PI * beat);
    }
  } else if (look === khan && ['W1', 'W2', 'W3', 'W4'].includes(card)) {
    // Hinge the standard above the high fist, or the curved blade below
    // the mantle for Hook. The summons goes straight to recovery.
    from = card === 'W3' ? .14 : .48;
    to = card === 'W3' ? .47 : .88;
    if (recovery) {
      x = .085 * settle - .055 * arc;
      y = .08 * settle;
    } else if (card === 'W3') {
      x = tell ? -.14 * load : .17 - .1 * p;
      y = tell ? .085 * load : -.09 + .16 * p;
    } else if (card === 'W2') {
      x = -.05 * load + .025 * Math.sin(8 * Math.PI * p);
      y = tell ? -.15 * load : -.15 + .07 * p;
    } else if (card === 'W4') {
      x = tell ? -.07 * arc + .18 * ease((p - .4) * 3) : .18 - .06 * p;
      y = tell ? -.13 * arc + .135 * load : .135 - .06 * p;
    } else {
      x = .105 * Math.sin(4 * Math.PI * p) * arc;
      y = -.135 * ease(p * 5) + .21 * ease((p - .21) * 6) - .07 * arc;
    }
  } else return;
  const dx = x * w, dy = y * h;
  const bend = { dx: dx * Math.cos(rot) - dy * Math.sin(rot), dy: dx * Math.sin(rot) + dy * Math.cos(rot),
    from: -from * h, to: -to * h };
  if (fan && tell) {
    // M1 locks an evenly spaced fan. Keep the shafts on the raised
    // primary grip until the lower tell arrives; live bolts own release.
    const angles = Array.from({ length: fanCount }, (_, i) => item.angle + (i / (fanCount - 1) - .5) * fanArc);
    horizonBarrage(angles, sink, _x, _y, w, h, rot, bend, p, key === base);
  }
  return bend;
}
