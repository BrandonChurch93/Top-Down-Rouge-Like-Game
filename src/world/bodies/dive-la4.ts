import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { wingBeat } from './wing-clock';
import { ramBend } from './ram-field';

const ROC = 'enemy_la4_desert_roc_chick';
const DIVE = 'Dive, Flier';
const touch = ticksOf(behaviourAttackNumber(DIVE, 'descent_s'));

// A direct hit spends the ring before paint. Keep the two ends of the
// sand flash clear of the horse even on a dead-centre landing.
export function rocChickLanding(item: WorldItem, sink: WorldSink, elapsed: number, duration: number): void {
  if (item.card !== DIVE || item.state !== 'strike' || elapsed < touch || elapsed >= duration) return;
  const t = (elapsed - touch) / (duration - touch);
  const spread = item.flags & FLAG.reduceMotion ? .5 : t;
  for (const side of [-1, 1]) {
    sink.picture('fx-steel/dust-1', item.x + side * (.79 + .16 * spread), item.y,
      side * .86, .32 - .12 * spread, -.09 * side, 0xffdc98, 1 - t * t, .5, .5);
  }
}

// Near wing falls on _stride while the far tip rises behind the neck.
// Reach, drive, bottom flex, sweep back, lift, high pause.
const stroke = [[.048, -.032], [.023, .081], [-.018, .12],
  [-.062, .034], [-.034, -.106], [.012, -.13]] as const;

function smooth(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p * p * (3 - 2 * p);
}

export function diveBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (key === 'field-la4/enemy_la4_dune_wyrmling' && item.form === 'regular' &&
      item.card === 'Erupt, Burrower' && item.state === 'strike' && item.deadAt === undefined &&
      !(item.flags & (FLAG.untargetable | FLAG.stunned | FLAG.leaving)) && Math.abs(Math.sin(item.angle)) > .99) {
    // On the standing cut, hold the nose (178,45) over the vertical
    // fissure as the body stretches up. Leave the foreclaws planted.
    const brow = h * (1 - 45/192);
    return { from: -.24*h, to: -brow, dx: -brow*Math.sin(rot) - w*20/186, dy: 0 };
  }
  if (key === 'field-la4/enemy_la4_dune_scorpion' && item.form === 'regular' &&
      item.card === 'Ram, Telegraphed Charger' && (item.state === 'tell' || item.state === 'strike') &&
      Math.abs(Math.sin(item.angle)) > .99) {
    const ram = ramBend(item, sink, key, _x, _y, w, h, rot);
    // The outer pincer (190,130) sits low on the 192x164 cut. Start
    // the bend at the ground so the claw follows the upright lane.
    if (ram) return { ...ram, from: 0, to: -.32*h, dx: ram.dx - w*34/192 };
  }
  const recruit = 'fieldRecruit' in item && item.fieldRecruit === true &&
    (item.form === 'helper' || item.form === 'event');
  const untargetable = item.flags & FLAG.untargetable;
  if (item.kind !== 'enemy' || item.look !== ROC || (item.form !== 'regular' && !recruit) ||
    item.deadAt !== undefined ||
    item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving) ||
    (untargetable && (!recruit || item.state !== 'strike' || item.heldSince !== undefined ||
      item.glamour || item.pale !== undefined)) ||
    sink.now === undefined) return;
  const base = key.startsWith('field-la4-tough/') ? 'field-la4-tough/' + ROC : 'field-la4/' + ROC;
  if (!item.card && item.state === undefined) {
    if (item.heldSince !== undefined || item.pale !== undefined || item.glamour ||
        item.since === undefined || (key !== base && key !== base + '_stride')) return;
    if (sink.now < item.since + (item.heldTicks ?? 0)) return;
    const { cycle, arrival } = wingBeat(item, sink.now);
    const phase = cycle * stroke.length, i = Math.floor(phase);
    const a = stroke[i % stroke.length]!, b = stroke[(i + 1) % stroke.length]!;
    const t = smooth(phase - i);
    // Trail behind the edge, flare over the shoulder, then bank into orbit.
    const trail = 1 - smooth(arrival / .54);
    const bank = smooth(arrival / .54) - smooth((arrival - .54) / .46);
    const reach = a[0] + (b[0] - a[0]) * t, lift = a[1] + (b[1] - a[1]) * t;
    const dx = w * (reach * (1 - .6 * trail) - .112 * trail + .072 * bank);
    const dy = h * (lift * (1 - .5 * trail) + .064 * trail - .078 * bank);
    // 192 × 123: stop at the shoulder on the base and just behind the
    // lowered coverts on stride. Neither stroke displaces the talons.
    const stride = key !== base;
    return { from: (stride ? 59 : 50) / 123 * h - h, to: (stride ? 9 : 5) / 123 * h - h,
      dx: dx * Math.cos(rot) - dy * Math.sin(rot),
      dy: dx * Math.sin(rot) + dy * Math.cos(rot) };
  }
  if (item.card !== DIVE || item.stateSince === undefined || item.until === undefined) return;
  const time = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (time < 0 || time >= span) return;
  const p = time / span;
  // The resident cut shares the action cuts' foot anchor. Keep the talons
  // above the shadow until touchdown even while those sheets are in flight.
  let sweep: number, lift: number, hinge: number;
  if (item.state === 'tell' && (key === base || key === base + '_tell')) {
    const rise = smooth(p / .32), bank = smooth((p - .25) / .46);
    sweep = .07 * rise - .23 * bank;
    lift = -.36 * rise + .09 * bank;
    hinge = .82 * rise - .51 * bank;
  } else if (item.state === 'strike' && (key === base || key === base + '_strike')) {
    if (time < touch) {
      const down = time / touch;
      sweep = -.16 + .24 * smooth(down);
      lift = -.27 * (1 - down * down);
      hinge = .31;
    } else {
      // A recruit can coast untargetable, but never stamp a cancelled landing.
      if (untargetable) return;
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
