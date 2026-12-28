import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const GOLEM = 'enemy_la4_sandstone_golem';
const CARD = 'Shield Shove, Heavy Shieldbearer';
const tell = ticksOf(enemyCardNumber(CARD, 'Tell', 'time_s'));
const strike = ticksOf(enemyCardNumber(CARD, 'Strike', 'time_s'));
const recover = ticksOf(enemyCardNumber(CARD, 'Recovery', 'time_s'));

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

export function shoveBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look !== GOLEM || (item.form !== 'regular' && item.form !== 'helper') || item.card !== CARD ||
    item.deadAt !== undefined || item.flags & (FLAG.reduceMotion | FLAG.leaving | FLAG.stunned | FLAG.open) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined ||
    sink.now < item.stateSince || sink.now >= item.until) return;
  const base = key.startsWith('field-la4-tough/') ? 'field-la4-tough/' + GOLEM : 'field-la4/' + GOLEM;
  // Freeze pushes the end tick forward without restarting the wind-up.
  const left = item.until - sink.now;
  let reach: number, drop: number;
  if (item.state === 'tell' && key === base + '_tell') {
    const p = 1 - left / tell;
    const rock = ease((p - .16) / .46), brace = ease((p - .61) / .39);
    reach = .04 - .19 * rock + .045 * brace;
    drop = .055 - .10 * rock + .12 * brace;
  } else if (item.state === 'strike' && key === base + '_strike') {
    const p = 1 - left / strike;
    reach = .09 + .095 * ease(p * 2) - .055 * ease(p * 2 - 1);
    drop = .035 - .07 * ease(p * 2) + .09 * ease(p * 2 - 1);
  } else if (item.state === 'recover' && (key === base || key === base + '_strike')) {
    const p = 1 - left / recover;
    const square = 1 - ease((p - .46) / .54);
    reach = .13 * square;
    drop = (.055 + .065 * ease(p / .46)) * square;
  } else return;
  // The iron hoops cross rows 42–133 on both 192×175 cuts. Move the
  // dome with the shoulder, taper through the low fist, fix both boots.
  // The lock is already in world space: only the sag follows body lean.
  const push = Math.abs(w) * reach;
  return {
    dx: push * Math.cos(item.angle) - drop * h * Math.sin(rot),
    dy: push * Math.sin(item.angle) + drop * h * Math.cos(rot),
    from: -.17 * h, to: -.58 * h,
  };
}
