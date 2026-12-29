import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { cardTicks } from './plan';

const bolt = cardTicks('Single Bolt, Skirmisher');
const archer = 'enemy_la4_sun_cult_archer';
function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function boltBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look !== archer || item.card !== bolt.card ||
      (item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.open | FLAG.reduceMotion | FLAG.untargetable) ||
      !w || !(h > 0) || item.stateSince === undefined || item.until === undefined ||
      sink.now === undefined || sink.now < item.stateSince || sink.now >= item.until) return;
  const strike = item.state === 'strike';
  if (!strike && item.state !== 'recover' && item.state !== 'recovery') return;
  const base = (key.startsWith('field-la4-tough/') ? 'field-la4-tough/' : 'field-la4/') + archer;
  // A first Single Bolt can leave before the release pose is resident.
  if (key !== base + '_strike' && key !== base) return;

  // Holds extend the deadline, not the source animation. The first six
  // recovery ticks still use the released bow, never a second kick.
  const span = Math.min(item.until - item.stateSince, strike ? bolt.strike : bolt.recovery);
  const t = 1 - (item.until - sink.now) / span;
  let reach: number, drop: number;
  if (strike) {
    const snap = ease(3 * t), recoil = ease(3 * t - 1), settle = ease(3 * t - 2);
    reach = .045 + .036 * snap - .19 * recoil + .055 * settle;
    drop = -.018 - .025 * snap + .012 * recoil + .031 * settle;
  } else {
    const lower = ease(3 * t), draw = ease(3 * t - 1), reset = 1 - ease(3 * t - 2);
    reach = (-.054 + .042 * lower - .051 * draw) * reset;
    drop = (.103 * lower - .036 * draw) * reset;
  }
  // EN16-4: the hand is on row 68 of the 186-high release cut. Hinge
  // above the knees and subtract the field lean at that row only once.
  const grip = h * (186 - (strike && key === base ? 60 : 68)) / 186;
  const push = w * reach, sag = h * drop;
  return {
    from: -.26 * h, to: -grip,
    dx: push * Math.cos(rot) - (sag + grip) * Math.sin(rot),
    dy: push * Math.sin(rot) + sag * Math.cos(rot) - grip * (1 - Math.cos(rot)),
  };
}
