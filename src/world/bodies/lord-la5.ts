import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber, lordNumber } from '../../data/index';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const king = 'field-la5/enemy_la5_the_winter_sovereign';
const gateKey = ticksOf(settingNumber('lord_gate_key_every_s'));
const arena = 'Fight, space and warnings';
// The ring rides with the rider during entry. Only the gate-to-stand
// distance counts toward a weight transfer, not that world displacement.
const transfers = (lordNumber(arena, 'ring_L') - settingNumber('enemy_lord_body_radius_L')
  - enemyCardNumber(arena, 'Arena', 'to_L')) / settingNumber('lord_march_step_L');
const needles = 'F2. Needles in the Snow, The Winter Sovereign';
const hit = ticksOf(lordNumber(needles, 'hit_s'));
const cutoff = ticksOf(lordNumber(needles, 'end_s'));
const fault = ticksOf(lordNumber('F5. Glass Faults, The Winter Sovereign', 'live_s'));
const close = ticksOf(lordNumber('F3. Glacier Draws In, The Winter Sovereign', 'strike_s'));
const crown = 'F7. Crown of Rime, The Winter Sovereign';
const recoil = ticksOf(lordNumber(crown, 'outerOff_s'));
const plant = ticksOf(lordNumber(crown, 'innerOn_s'));
function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3-2*p);
}

export function lordBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, card, stateSince: start, until: end } = item, now = sink.now;
  if (item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
      start === undefined || end === undefined ||
      now === undefined || now < start || now >= end) return;
  const phase = item.picture ?? 1;
  const standing = king + (phase === 1 ? '' : '_phase' + phase);
  const age = now-start, p = age/(end-start), tell = state === 'tell';
  if (phase === 1 && card === 'F1' && key === king && (tell || state === 'strike') &&
      !(item.flags & FLAG.untargetable) && w && h) {
    // The standing EN25 staff runs from the gauntlet (244,124) to the
    // crystal (288,48). Draw it up, then turn through the beam's full
    // live interval. Cancel the generic squash and pitch at the boots.
    const load = ease(1.4*p);
    const sweep = age/Math.max(1, end-start-1);
    const turn = tell ? -.24*load : .12 + .48*sweep;
    const lift = tell ? -17*load : -7 + 19*sweep;
    const c = Math.cos(rot), s = Math.sin(rot), unit = Math.abs(w)/320;
    const xs = [0, 160, 209, 244, 288, 320];
    const points = [0, 48, 94, 124, 172, 224, 272].flatMap(y => xs.map(x => {
      const weight = ease((x-160)/84)*ease((224-y)/100);
      const a = turn*weight, dx = x-244, dy = y-124;
      const u = x/320, v = y/272;
      const px = (84 + dx*Math.cos(a) - dy*Math.sin(a))*w/320;
      const py = (-148 + dx*Math.sin(a) + dy*Math.cos(a) + lift*weight)*unit;
      return { u, v, du: (c*px+s*py)/w - (u-.5), dv: (c*py-s*px)/h - (v-1) };
    }));
    return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: xs.length, points } };
  }
  if (item.flags & FLAG.untargetable) {
    if (item.form !== 'boss' || card || key !== standing) return;
    // Counter the generic lean at the carried part, not at the boots.
    function carry(from: number, to: number, across: number, down: number): PictureBend {
      return { from: -from*h, to: -to*h, dx: Math.sign(w)*across*h - to*h*Math.sin(rot), dy: down*h };
    }
    if (state === 'entry' && phase === 1) {
      const step = Math.PI * transfers * p;
      const settle = 1 - ease((p-.8)*5);
      return carry(.16, .67, .064*Math.cos(step)*settle, -.042*Math.sin(step)**2*settle);
    }
    if (state !== 'break') return;
    const change = ease(age/gateKey), brace = ease(age/gateKey - 1);
    // II: slant the high staff onto its planted heel. Leave the level
    // diamonds (rows 190–220 of 272) below the hinge throughout.
    if (phase === 2) return carry(.31, .81, .117*change - .082*brace, -.14 + .065*change + .095*brace);
    if (phase === 3) {
      const bow = carry(.44, .87, -.042 + .042*change + .076*brace, -.045 - .085*change + .145*brace);
      // The gate replaces the flying diamonds with the five painted crown
      // blades. Split them over the brow, then settle to the painted fan.
      // Stop above the face and short of the staff crystal on the right.
      const split = -.45 + .61*change - .16*brace;
      const columns = [0, .45, .63, .78, .81, 1];
      const points = [0, .20, .27, .56, 1].flatMap(v => columns.map(u => ({
        u, v, du: v <= .20 && u >= .45 && u <= .78 ? (u - .63)*split : 0, dv: 0,
      })));
      return { ...bow, pins: { columns: columns.length, points } };
    }
    return;
  }
  if ((!tell && state !== 'strike') || key !== standing + '_' + state) return;
  // 320x272 cuts: high horizontal draw in I, upright haft in II/III.
  // On release the fist descends from row 151 to 165. Counter the
  // shared lean at that row; keep the hem and boots below the hinge.
  const row = tell ? (phase === 1 ? 86 : phase === 2 ? 103 : 119)
    : (phase === 1 ? 151 : phase === 2 ? 136 : 165);
  const grip = 1-row/272;
  function staff(across: number, down: number): PictureBend {
    return { from: -.13*h, to: -grip*h,
      dx: Math.sign(w)*across*h - grip*h*Math.sin(rot), dy: down*h };
  }
  switch (card) {
    case 'F2': {
      // One wrist drop for all three rings. No second snap for the rain.
      if (tell) return staff(-.08*ease(2*p), -.115*ease(1.6*p));
      const fall = ease(age/hit);
      const scatter = ease((age-hit)/(cutoff-hit));
      return staff(.07*fall-.05*scatter, -.065+.18*fall-.095*scatter);
    }
    case 'F3': {
      if (phase !== 2) return;
      // The harmless rim may wait indefinitely. Don't restart the heave
      // when the frame extends the deadline for a rider outside it.
      if (tell) return staff(.06*ease(5*p)-.06*ease(3*p-1), .085*ease(5*p)+.04*ease(5*p-4));
      return staff(-.05*ease(age/close), .125-.07*ease(age/close));
    }
    case 'F4':
      // A sideways twist, both heads away on tick zero. The sim shortens
      // this strike at the rim, so use its actual last arrival.
      return tell ? staff(.105*ease(2*p)-.165*ease(4*p-2), .075*ease(3*p)-.05*ease(4*p-3))
        : staff(.14-.11*ease(p), .025-.065*Math.sin(Math.PI*p));
    case 'F5': {
      if (phase !== 3) return;
      if (tell) return staff(-.105*ease(3*p)+.16*ease(5*p-2), .075*ease(4*p)-.1*ease(5*p-3));
      const tap = ease(age/fault);
      return staff(.055-.08*tap, -.025+.17*tap-.095*ease((age-fault)/(end-start-fault)));
    }
    case 'F6': {
      if (phase !== 2) return;
      if (tell) return staff(-.11*ease(5*p-4), -.075*ease(3*p));
      // Same inward share as the two banks, including the last live tick.
      const front = Math.min(1, (age+1)/(end-start));
      return staff(.095-.18*front, .1-.055*Math.sin(Math.PI*front));
    }
    case 'F7': {
      if (phase !== 3) return;
      // Move the packed haft with the grip in sovereignAttack. Keep the
      // boots fixed as the shoulders load, then tip the crown into the snap.
      if (tell) {
        const lift = ease(3*p), bow = ease(3*p-2);
        return staff(-.08*lift+.14*bow, -.10*lift+.15*bow);
      }
      if (age < recoil) {
        const settle = ease(age/recoil);
        return staff(.105-.06*settle, .106-.045*settle);
      }
      if (age < plant) {
        // The empty beat pulls the shaft back to the hip, not a third hit.
        const draw = ease((age-recoil)/(plant-recoil));
        return staff(-.105+.075*draw, .04-.14*draw);
      }
      // Set the heel on inner ignition and hold until the open cut takes over.
      return staff(.035, .148-.036*ease((age-plant)/(end-start-plant)));
    }
  }
}
