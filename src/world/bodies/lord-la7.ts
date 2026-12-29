import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { codeMotionOfRegular } from './plan';

const queen = 'field-la7/enemy_la7_the_gloaming_queen';
const march = settingNumber('lord_march_step_L') * settingNumber('sim_step_hz');
const gateKey = ticksOf(settingNumber('lord_gate_key_every_s'));
const dance = 'G3. Bad Ground for Dancing, The Gloaming Queen';
const contact = ticksOf(lordNumber(dance, 'on_s'));
const wilt = ticksOf(lordNumber(dance, 'off_s'));
const footfall = 'G7. Silver Footfall, The Gloaming Queen';
const steps = lordNumber(footfall, 'windupKeys');
const hz = settingNumber('sim_step_hz');
const ease = (v: number): number => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

export function lordBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  // Pale figures have no phase or clock. Only the grounded Queen stamps.
  if ((item.form !== 'boss' && !(item.form === 'lord' && item.state === 'approach')) ||
      item.pale !== undefined || item.glamour || item.heldSince !== undefined ||
      item.deadAt !== undefined || item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const phase = item.picture ?? 1;
  const base = queen + (phase > 1 ? '_phase' + phase : '');
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const p = t / span;
  const bend = (from: number, to: number, x: number, down: number): PictureBend => {
    const u = Math.sign(w) * h * x, v = h * down;
    return { from: -from * h, to: -to * h, dx: u * Math.cos(rot) - v * Math.sin(rot),
      dy: u * Math.sin(rot) + v * Math.cos(rot) };
  };
  if (item.state === 'approach') {
    // G1 is the only range check. The fight reports an empty move card
    // until the tell commits; a stopped or false Queen never marches.
    const speed = item.speed ?? 0;
    if (item.kind !== 'enemy' || item.look !== 'enemy_la7_the_gloaming_queen' || key !== base ||
        item.card || speed <= 0 || item.flags & FLAG.untargetable ||
        (phase !== 1 && phase !== 2 && phase !== 3)) return;
    // Transfer across the rooted hem once per drawn step. The torn veil
    // follows the hips; the wide final rosette carries the shift lower.
    const angle = Math.PI * t * speed / march;
    const weight = Math.cos(angle), follow = Math.sin(angle);
    const load = .018 * Math.cos(2 * angle - .6);
    if (phase === 1) return bend(.19, .58, .039 * weight + .012 * follow, load);
    if (phase === 2) return bend(.15, .53, .044 * weight + .024 * follow, load - .009 * follow);
    return bend(.11, .46, .032 * weight + .018 * follow, .72 * load + .008 * weight);
  }
  if (item.flags & FLAG.untargetable) {
    if (item.card || key !== base || item.kind !== 'enemy') return;
    if (item.state === 'entry' && phase === 1) {
      // Closed veil: two measured inclinations of the birch crown over
      // the rigid ribs. Neither hand winds up; the grounded hem stays put.
      const bow = Math.sin(2 * Math.PI * p) ** 2;
      return bend(.57, .83, .052 * bow - .038 * (1 - ease(p * 2)), .072 * bow - .017 * Math.sin(2 * Math.PI * p));
    }
    if (item.state !== 'break' || (phase !== 2 && phase !== 3)) return;
    // The scene already shows the destination cut on the gate tick.
    // Move the hinge down from the split veil into the train; keep the
    // lowest rows and the true shadow fixed through the final settle.
    const part = ease(t / gateKey), spread = ease((t - gateKey) / gateKey);
    const settle = ease((t - 2 * gateKey) / (span - 2 * gateKey));
    const a = 1 - part, b = part - spread, c = spread - settle;
    if (phase === 2) {
      // Pull the broad veil apart and lift the trailing briers at the waist.
      return bend(.52 - .38 * part, .83 - .26 * part,
        .066 * a - .104 * b + .028 * c, .089 * a - .112 * b - .029 * c);
    }
    // Peel the planes back from the mask, then drop the wider rosette.
    return bend(.58 - .51 * spread, .87 - .43 * spread,
      -.072 * a + .088 * b - .032 * c, .062 * a - .092 * b + .056 * c);
  }
  const hunt = item.card === 'G4', tell = item.state === 'tell';
  if (item.card === 'G1' && key === queen) {
    // Keep the grounded hem still beneath the salute and half-bow.
    // The wand follows the crown on this cut; the fan has its own clock.
    if (tell) {
      const salute = ease(p * 4), incline = ease((p - .25) * 4), bow = ease((p - .5) * 3);
      return bend(.21, .61, -.045 * salute + .07 * incline + .042 * bow,
        -.074 * salute + .058 * incline + .118 * bow);
    }
    if (item.state === 'strike') {
      const flick = ease(p * 3);
      return bend(.21, .61, .138 - .095 * flick, .112 - .146 * flick);
    }
    if (item.state === 'recovery') return bend(.21, .61, .043 * (1-ease(p)), -.034 * (1-ease(p)));
  }
  if (item.card === 'G7' && phase === 3) {
    // The fight moves the feet and the two reflections together. Keep
    // the hem rooted there even on a zero-distance step at the wall.
    if (tell && key === base + '_tell') {
      const timing = codeMotionOfRegular();
      const count = Math.max(steps, timing.tellKeysMin, Math.ceil(span / (hz * timing.tellKeyEveryS)));
      const k = (p * (count - 1)) / timing.tellLastKeyShare;
      const start = ease(k), swing = ease(k - 1), plant = ease(k - 2), lift = ease(k - 3);
      return bend(.07, .44, -.039 + .094 * start - .098 * swing + .09 * plant - .074 * lift,
        -.031 + .065 * start - .084 * swing + .068 * plant - .108 * lift);
    }
    if (item.state === 'strike' && key === base + '_strike') {
      const open = ease(2 * p), shift = ease(2 * p - 1);
      return bend(.07, .43 + .29 * open, .069 - .047 * open - .092 * shift,
        .102 - .139 * open + .049 * shift);
    }
    return;
  }
  if ((!hunt && item.card !== 'G3') || (hunt && phase !== 2) || (!tell && item.state !== 'strike')) return;
  if (key !== base + (tell ? '_tell' : '_strike')) return;
  if (hunt) {
    // Phase II: the high mirror tips toward the crown, then both sleeves
    // fly apart as the hounds arrive. The call has no damaging beat.
    if (tell) {
      const lift = ease(p / .26), dip = ease((p - .26) / .23), point = ease((p - .49) / .28);
      return bend(.48, .79, -.092 * lift + .073 * dip - .094 * point,
        -.104 * lift + .092 * dip - .048 * point);
    }
    const close = ease(p);
    return bend(.4, .73, .104 - .128 * close, -.077 + .122 * close);
  }

  // The first veil carries the wand below the waist and swaps hands
  // on release. Fallback G3 in the later phases has a raised wand.
  const low = phase === 1;
  const from = low ? .065 : .38, to = low ? .35 : .81;
  if (tell) {
    const point = ease(p / .26), turn = ease((p - .26) / .23), lower = ease((p - .49) / .3);
    return bend(from, to, -.084 * point + .121 * turn - .052 * lower,
      -.087 * point + .04 * turn + .129 * lower);
  }
  // Strike zero is still harmless. Hold the tap until the band wilts.
  const tap = ease(t / contact), spring = ease((t - contact) / (wilt - contact));
  if (t >= wilt) return;
  return bend(from, to, (low ? 1 : -1) * (.12 * tap - .076 * spring),
    -.045 + .132 * tap - .061 * spring);
}
