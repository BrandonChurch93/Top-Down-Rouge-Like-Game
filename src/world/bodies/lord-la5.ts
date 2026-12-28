import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const king = 'field-la5/enemy_la5_the_winter_sovereign';
const needles = 'F2. Needles in the Snow, The Winter Sovereign';
const hit = ticksOf(lordNumber(needles, 'hit_s'));
const cutoff = ticksOf(lordNumber(needles, 'end_s'));
const fault = ticksOf(lordNumber('F5. Glass Faults, The Winter Sovereign', 'live_s'));
const close = ticksOf(lordNumber('F3. Glacier Draws In, The Winter Sovereign', 'strike_s'));
function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3-2*p);
}

export function lordBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, card, stateSince: start, until: end } = item, now = sink.now;
  if (item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      (state !== 'tell' && state !== 'strike') || start === undefined || end === undefined ||
      now === undefined || now < start || now >= end) return;
  const phase = item.picture ?? 1;
  if (key !== king + (phase === 1 ? '' : '_phase' + phase) + '_' + state) return;
  const age = now-start, p = age/(end-start), tell = state === 'tell';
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
  }
}
