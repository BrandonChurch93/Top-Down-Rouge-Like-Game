import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { lordNumber } from '../../data/views';
import { lordKit } from '../../sim/boss/lords/numbers';
import { buildData } from '../../sim/contract/data';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const archon = 'enemy_la8_the_dawn_archon';
const gateKey = ticksOf(settingNumber('lord_gate_key_every_s'));
let entrySteps: number | undefined;
const raysOn = ticksOf(lordNumber('R2. Divide the Terrace, The Dawn Archon', 'on_s'));
const slabs = 'R4. Marble Sentence, The Dawn Archon';
const firstOff = ticksOf(lordNumber(slabs, 'firstOff_s'));
const secondOn = ticksOf(lordNumber(slabs, 'secondOn_s'));
const edicts = 'R5. The Three Edicts, The Dawn Archon';
export const edictSides = [
  [0, ticksOf(lordNumber(edicts, 'firstOff_s')), -.105],
  [ticksOf(lordNumber(edicts, 'secondOn_s')), ticksOf(lordNumber(edicts, 'secondOff_s')), .105],
  [ticksOf(lordNumber(edicts, 'thirdOn_s')), ticksOf(lordNumber(edicts, 'thirdOff_s')), 0],
] as const;
const hinge = ticksOf(lordNumber('R7. Hinge Line, The Dawn Archon', 'pace_s'));

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

export function lordBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, card, stateSince, until } = item;
  const tell = state === 'tell';
  if (item.look !== archon ||
      item.deadAt !== undefined || item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
      stateSince === undefined || until === undefined || sink.now === undefined) return;
  const age = sink.now-stateSince, span = until-stateSince;
  if (age < 0 || age >= span) return;
  const phase = item.picture ?? 1;
  const cut = 'field-la8/'+archon+(phase === 1 ? '' : '_phase'+phase);

  const t = age/span, face = Math.sign(w);
  // The spear changes from a two-hand waist grip to a low one-hand
  // reach in III. Leave the bracing palm and both boots below the hinge.
  const hand = phase === 3 ? (tell ? .54 : .29) : phase === 2 ? .46 : .41;
  function pose(dx: number, dy: number, top = hand, base = .12): PictureBend {
    return { from: -base*h, to: -top*h, dx: h*(face*dx-top*Math.sin(rot)), dy: h*dy };
  }
  if (state === 'entry' || state === 'break') {
    if (key !== cut || card || !(item.flags & FLAG.untargetable)) return;
    if (state === 'entry') {
      if (phase !== 1) return;
      // The gate travels with the rider. Only the walk down the steps
      // counts toward the two alternating transfers, not world velocity.
      if (entrySteps === undefined) {
        const k = lordKit(buildData(), 8);
        entrySteps = Math.abs(k.ringR-k.bodyR-k.standL)/k.marchStepL;
      }
      const weight = Math.cos(Math.PI*t*entrySteps);
      const settle = ease((span-age)/ticksOf(.3));
      return pose(.035*weight*settle, .023*weight*weight*settle, .73, .16);
    }
    // The new phase cut is already on screen at K1. Raise the compressed
    // wing roots, then square the paired rings; at the second gate lower
    // the tall guard onto the left wing, leaving palm and knee grounded.
    const mid = ease(age/gateKey), set = ease((age-gateKey)/gateKey);
    const hold = ease((age-2*gateKey)/(span-2*gateKey));
    if (phase === 2) return pose(-.048*(1-set), .105-.13*mid+.018*set+.007*hold, .88, .44);
    if (phase === 3) return pose(-.066*mid+.043*set+.023*hold,
      -.13+.095*mid+.046*set-.011*hold, .78, .25);
    return;
  }
  if ((!tell && state !== 'strike') || key !== cut+(tell ? '_tell' : '_strike')) return;
  switch (card) {
    case 'R2': {
      // Set the upper halo first. The new cut is not the flash: all
      // four rays wait for the heel tap inside the strike.
      if (tell) return pose(-.055*ease(t/.44), -.09*ease(t/.42)+.06*ease((t-.5)/.25), .9, .54);
      if (age < raysOn) return pose(.035, -.075, .86, .5);
      return pose(0, .128-.05*ease((age-raysOn)/(span-raysOn)), .86, .5);
    }
    case 'R3':
      // Turn across the shaft, then follow the passing fronts through
      // centre without translating either row of blades.
      return tell ? pose(-.115*ease(t/.62), .065*ease((t-.38)/.4))
        : pose(.125*(1-2*ease(t)), -.066*Math.sin(Math.PI*t));
    case 'R4':
      if (phase !== 2) return;
      if (tell) return pose(-.095*ease((t-.25)/.48), .05*ease(t/.25)-.17*ease((t-.26)/.47));
      if (age < firstOff) return pose(-.115, .118-.04*ease(age/firstOff));
      if (age < secondOn) return pose(-.09+.18*ease((age-firstOff)/(secondOn-firstOff)), -.07);
      return pose(.115, .118-.04*ease((age-secondOn)/(span-secondOn)));
    case 'R5':
      if (phase !== 2) return;
      if (tell) {
        // Ratchet the two unbroken rings into three successive stops.
        const stops = ease(t/.21)+ease((t-.31)/.2)+ease((t-.62)/.2);
        return pose(.055*stops-.08, -.03*stops, .87, .48);
      }
      for (const [start, end, shift] of edictSides) {
        if (age < start) return pose(shift*ease(1-(start-age)/(end-start)), -.065);
        if (age < end) return pose(shift, .125-.045*ease((age-start)/(end-start)));
      }
      return pose(0, -.04);
    case 'R7':
      // A clipped seam ends early, never accelerating the heel to match.
      return tell ? pose(.035, -.155*ease((t-.15)/.55))
        : pose(0, .114-.071*ease(age/(hinge*.32)));
    case 'R8':
      if (phase !== 3) return;
      // Both wings land together. The dotted sector outlives the pose
      // on its own floor clock; it must not pull the following R7 down.
      return tell ? pose(-.08*ease(t/.45), .075*ease(t/.35)-.195*ease((t-.35)/.47), .62)
        : pose(.135*ease(t/.55), .145-.06*ease((t-.64)/.36), .59);
    default:
      // R1 and R6 have separately attached blades in archonAttack.
      return;
  }
}
