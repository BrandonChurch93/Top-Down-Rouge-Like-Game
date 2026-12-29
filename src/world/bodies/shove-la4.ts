import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const GOLEM = 'enemy_la4_sandstone_golem';
const GIANT_SHOVE = 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';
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
  if (item.deadAt !== undefined || item.flags & (FLAG.leaving | FLAG.stunned | FLAG.open) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined ||
    sink.now < item.stateSince || sink.now >= item.until) return;
  const giant = item.form === 'giant' && item.look === 'enemy_la4_giant_sandstone_golem' &&
    item.card === GIANT_SHOVE;
  const regular = item.form === 'regular' && item.look === GOLEM && item.card === CARD &&
    item.pale === undefined && (item.state === 'tell' || item.state === 'strike');
  const standing = key === 'field-la4/' + GOLEM;
  const quiet = item.flags & FLAG.reduceMotion;
  if (quiet && !(regular && standing && item.state === 'tell')) return;
  if ((giant || regular) && standing) {
    // Giant warnings can run longer. Regulars use the shifted deadline
    // so a freeze holds the same brace as the dedicated cuts below.
    const t = giant ? (sink.now - item.stateSince) / (item.until - item.stateSince)
      : 1 - (item.until - sink.now) / (item.state === 'tell' ? tell : strike);
    let reach: number;
    // No ground mark: hold the fully braced hoop for the entire quiet tell.
    if (item.state === 'tell') reach = -.085 * (quiet ? 1 : ease(t * 1.6));
    else if (item.state === 'strike') reach = .19 - .045 * ease(t);
    else if (item.state === 'recovery') reach = .145 * (1 - ease(t));
    else return;
    // Undo the sideways whole-body lean at the middle iron hoop of the
    // 192×175 standing cut. Only the locked cone aims the shield; the
    // lower edge of the bend leaves the heels on their original pixels.
    const u = (148 / 192 - .5) * w, v = (87 / 175 - 1) * h;
    const c = Math.cos(rot), s = Math.sin(rot), push = Math.abs(w) * reach;
    return {
      from: -.12 * h, to: -.5 * h,
      dx: push * Math.cos(item.angle) + u * (1 - c) + v * s,
      dy: push * Math.sin(item.angle) - 88 / 192 * Math.abs(w) - u * s - v * c,
    };
  }
  if (item.look !== GOLEM || (item.form !== 'regular' && item.form !== 'helper') || item.card !== CARD) return;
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
