import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const ROC = 'enemy_la4_desert_roc_chick';
const DIVE = 'Dive, Flier';

function smooth(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p * p * (3 - 2 * p);
}

export function diveBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look !== ROC || item.form !== 'regular' || item.card !== DIVE || item.deadAt !== undefined ||
    item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const time = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (time < 0 || time >= span) return;
  const base = key.startsWith('field-la4-tough/') ? 'field-la4-tough/' + ROC : 'field-la4/' + ROC;
  const p = time / span;
  // Both 192 x 123 paintings put the wing joint near row 40 and talons at
  // the foot. A hinge below the foot lifts even the talons above the shadow.
  let sweep: number, lift: number, hinge: number;
  if (item.state === 'tell' && key === base + '_tell') {
    const rise = smooth(p / .32), bank = smooth((p - .25) / .46);
    sweep = .07 * rise - .23 * bank;
    lift = -.36 * rise + .09 * bank;
    hinge = .82 * rise - .51 * bank;
  } else if (item.state === 'strike' && key === base + '_strike') {
    const touch = ticksOf(behaviourAttackNumber(DIVE, 'descent_s'));
    if (time < touch) {
      const down = time / touch;
      sweep = -.16 + .24 * smooth(down);
      lift = -.27 * (1 - down * down);
      hinge = .31;
    } else {
      // Only the live part compresses the wings over grounded claws.
      const tuck = smooth((time - touch) / (span - touch));
      sweep = .08 - .13 * tuck;
      lift = .17 - .15 * tuck;
      hinge = 0;
    }
  } else if (item.state === 'recover' && key === base) {
    // A root can skip touchdown. Never replay the impact on recovery.
    if (p < .28) return;
    const pump = Math.sin(Math.PI * (p - .28) / .72);
    sweep = -.09 * pump;
    lift = -.24 * pump;
    hinge = .74 * smooth((p - .56) / .26);
  } else return;
  const dx = w * sweep, dy = h * lift;
  return {
    dx: dx * Math.cos(rot) - dy * Math.sin(rot),
    dy: dx * Math.sin(rot) + dy * Math.cos(rot),
    from: hinge * h, to: -.68 * h,
  };
}
