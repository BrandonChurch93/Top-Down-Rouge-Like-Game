import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber, lordNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const monarch = 'enemy_la6_the_ashen_monarch';
const gateKey = ticksOf(settingNumber('lord_gate_key_every_s'));
const sparks = ticksOf(lordNumber('A1. Furnace Lance, The Ashen Monarch', 'sparks_s'));
const space = 'Fight, space and warnings';
const marchStep = settingNumber('lord_march_step_L');
const hz = settingNumber('sim_step_hz');
// Only travel relative to the moving ring counts towards a weight transfer.
const entrySteps = (lordNumber(space, 'ring_L') - settingNumber('enemy_lord_body_radius_L')
  - enemyCardNumber(space, 'Arena', 'to_L')) / marchStep;
const bellows = 'A3. Bellows Close, The Ashen Monarch';
const litany = 'A5. Ember Litany, The Ashen Monarch';
const chain = 'A6. Hung Chain, The Ashen Monarch';
const outerOff = ticksOf(lordNumber(bellows, 'outerOff_s'));
const innerOn = ticksOf(lordNumber(bellows, 'innerOn_s'));
const firstOff = ticksOf(lordNumber(litany, 'firstOff_s'));
const secondOn = ticksOf(lordNumber(litany, 'secondOn_s'));
const diskOff = ticksOf(lordNumber(chain, 'diskOff_s'));
const sweepOn = ticksOf(lordNumber(chain, 'sweepOn_s'));
const pointLow = settingNumber('lord_recovery_key_2_pct') / 100;
const guard = settingNumber('lord_recovery_key_3_pct') / 100;

function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

// The standing lance rises from the glove (202, 123) to the point
// (501, 73). Bring it below level as the rear fan dies, then lift it
// back into guard. This is a plain recovery, not an exposed grille.
export function furnaceReturn(phase: number): number {
  const level = Math.atan2(50, 299);
  return phase < pointLow
    ? level + .06 + .11 * ease(phase / pointLow)
    : (level + .17) * (1 - ease((phase - pointLow) / (guard - pointLow)));
}

export function lordBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { card, state, stateSince, until } = item;
  if (item.look !== monarch || item.deadAt !== undefined ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion)) return;
  const phase = item.picture ?? 1;
  if (phase !== 1 && phase !== 2 && phase !== 3) return;
  const cut = monarch + (phase === 1 ? '' : '_phase' + phase);
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const t = now - stateSince, span = until - stateSince, tell = state === 'tell';
  if (state === 'approach') {
    // The range check belongs to A2 in phases I and II. The scene gives
    // the walk its own pose but no attack card until the actual lock.
    const speed = item.speed ?? 0;
    if (phase === 3 || (card && card !== 'A2') || key !== 'field-la6/' + cut ||
        item.kind !== 'enemy' || (item.form !== 'boss' && item.form !== 'lord') ||
        item.heldSince !== undefined || item.pale !== undefined || item.glamour ||
        item.flags & (FLAG.untargetable | FLAG.down) || !(speed > 0 && h > 0) || !w) return;
    const step = Math.PI*t*speed/(hz*marchStep);
    // Transfer over each boot, then let the breastplate catch up. The
    // raised cage pulls against the lance in II; in I it hangs low.
    const shift = Math.sin(step), lag = Math.sin(2*step);
    const reach = phase === 2 ? 12*shift - 6*lag : 17*shift - 4*lag;
    const weight = (phase === 2 ? 11 : 8)*shift*shift - 3*lag;
    return bend(phase === 2 ? 86 : 115, reach, weight);
  }
  if (item.flags & FLAG.untargetable) {
    if (state === 'break' && phase === 2 && !card && key === 'field-la6/' + monarch &&
        item.heldSince === undefined && item.pale === undefined && !item.glamour) {
      // The resident cage hangs at (248,124) below the wrist (225,85).
      // Take the lance up with the wrist, then pull the cage inward.
      // Leave the forward boot behind the links planted on the floor.
      const rise = ease(t/gateKey), pull = ease((t-gateKey)/gateKey);
      const settle = 1-ease((t-2*gateKey)/Math.max(1, span-1-2*gateKey));
      const points = [];
      for (const y of [0, 60, 96, 144, 166]) {
        for (const x of [0, 125, 191, 217, 234, 268, 320]) {
          const upper = Math.max(0, (x-125)/195);
          const cage = ease((x-217)/17);
          const weight = y === 166 ? 0 : y === 144 ? cage : y === 96 ? Math.max(upper, cage) : upper;
          points.push({ u: x/320, v: y/166, du: -9*pull*weight*settle/320,
            dv: (-30*rise + 7*pull)*weight*settle/166 });
        }
      }
      return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
    }
    if (card || !key.endsWith('/' + cut)) return;
    if (state === 'entry' && phase === 1) {
      const step = Math.PI * entrySteps * t/span;
      const weight = Math.sin(step) * ease((span - 1 - t) / (span * 0.2));
      return bend(143, 16*weight, 9*weight*weight);
    }
    if (state !== 'break' || phase === 1) return;
    // The new standing cut already carries the raised cage or lit seams.
    // Lift, draw across the chest, then settle; never borrow a strike cut.
    const rise = ease(t/gateKey);
    const pull = ease((t - gateKey)/gateKey);
    const hold = 1 - ease((t - 2*gateKey)/Math.max(1, span - 1 - 2*gateKey));
    if (phase === 2) return bend(57, (16 - 10*rise - 16*pull)*hold, (28 - 36*rise + 11*pull)*hold);
    // Plant over the lance, heave up through the grille, let the cloak fall.
    return bend(116 - 86*pull, (-6 - 12*rise + 22*pull)*hold, (-12 + 30*rise - 26*pull)*hold);
  }
  if (state !== 'tell' && state !== 'strike') return;
  if (phase === 1 && card === 'A1' && key === 'field-la6/' + monarch && w && h) {
    // Resume can replay A1 before either action cut arrives. Turn the
    // standing shaft about the glove, cancelling the generic torso lean.
    // The final sparks belong to the actual stop, even at a shortened rim.
    const brake = tell ? 0 : ease(1 - (span-t)/sparks);
    const lower = tell ? ease((t/span-.15)/.62) : 1;
    const level = Math.atan2(50*h/264, 299*Math.abs(w)/508);
    const angle = lower*(Math.sign(w)*(level + .06*brake) - rot);
    const c = Math.cos(angle), s = Math.sin(angle);
    const points = [];
    // Keep the spiral rigid through the point. Blend into the sleeve
    // above it and leave the low censer and both boots planted.
    for (const edge of [-2, -1, 1, 2, 3]) {
      for (const px of [0, 146, 202, 300, 370, 508]) {
        const shaft = 123 - (px-202)*50/299;
        const py = edge === -2 ? 0 : edge === 3 ? 264 :
          edge === 2 ? (px === 508 ? 224 : 176) : shaft + edge*14;
        const weight = Math.abs(edge) === 1 && px > 146 ? 1 : 0;
        const a = (px-202)*w/508, b = (py-123)*h/264;
        points.push({ u: px/508, v: py/264, du: weight*(a*(c-1)-b*s)/w,
          dv: weight*(a*s+b*(c-1))/h });
      }
    }
    return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
  }
  if (!key.endsWith('/' + cut + '_' + state)) return;
  const load = ease(t / span * 1.3);
  // The sweep heads reach the far edge on the final live tick, not at recovery.
  const cross = (start: number) => Math.min(1, (t - start) / Math.max(1, span - 1 - start));
  // Rows measured on the approved 508 x 264 cuts. The raised phase-II
  // cage drops from row 84 to 150; the other two hang near the greaves.
  const cage = phase === 2 ? (tell ? 84 : 150) : phase === 1 ? 197 : (tell ? 200 : 179);
  const grip = phase === 2 ? (tell ? 43 : 113) : (tell ? 109 : 143);
  function bend(row: number, right: number, down: number): PictureBend {
    const dx = right*w/508, dy = down*h/264, c = Math.cos(rot), s = Math.sin(rot);
    return { dx: c*dx - s*dy, dy: s*dx + c*dy, from: -h*30/264, to: -h*(264 - row)/264 };
  }

  switch (card) {
    case 'A2': {
      if (phase === 3) return;
      if (tell) return bend(cage, -27*load, 9*load);
      const across = cross(0);
      return bend(cage, 60*across - 28, 6 - 20*Math.sin(Math.PI*across));
    }
    case 'A3': {
      if (phase !== 2) return;
      if (tell) return bend(cage, -21*load, 13*load);
      // Set the weight over the boot, then pull the wrist clear between fronts.
      if (t < outerOff) return bend(171, 0, 26 - 18*ease(t/outerOff));
      if (t < innerOn) {
        const pull = ease((t - outerOff)/(innerOn - outerOff));
        return bend(grip, -21*pull, 8 - 24*pull);
      }
      const snap = 1 - ease(cross(innerOn));
      return bend(grip, 26*snap, 15*snap);
    }
    case 'A4': {
      if (tell) return bend(cage, 25*load, (phase === 2 ? 25 : 9)*load);
      // One uninterrupted pull with the running head, even on a clipped line.
      const drag = Math.min(1, (t + 1)/span);
      return bend(cage, 18 - 52*drag, 11 - 20*ease(drag));
    }
    case 'A5': {
      if (phase !== 3) return;
      if (tell) return bend(grip, -12*load, -23*load);
      if (t < firstOff) return bend(grip, 17, 23 - 11*ease(t/firstOff));
      if (t < secondOn) {
        const roll = ease((t - firstOff)/(secondOn - firstOff));
        return bend(grip, 17 - 39*roll, 12 - 17*roll);
      }
      return bend(grip, 32 - 22*ease(cross(secondOn)), 18);
    }
    case 'A6': {
      if (phase === 1) return;
      if (tell) return bend(cage, 12*load, (phase === 2 ? -16 : -28)*load);
      if (t < diskOff) return bend(cage, 8, 27 - 14*ease(t/diskOff));
      if (t < sweepOn) {
        const heel = ease((t - diskOff)/(sweepOn - diskOff));
        return bend(grip, 8 + 19*heel, -8 - 9*heel);
      }
      // The return is the lance behind his hip, not a second censer drop.
      const back = cross(sweepOn);
      return bend(grip, 14 - 54*back, 8 + 9*Math.sin(Math.PI*back));
    }
  }
}
