import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { lineNumber } from './plan';

const look = 'enemy_la3_the_drowned_baron';
const base = 'field-la3/' + look;
const second = lineNumber('lord_open_key_2_pct') / 100;
const guard = lineNumber('lord_open_guard_pct') / 100;

function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

export function counterLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.look !== look || item.state !== 'recovery' ||
    !(item.flags & FLAG.open) || item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving | FLAG.untargetable) ||
    item.deadAt !== undefined || item.heldSince !== undefined || item.pale !== undefined ||
    sink.now === undefined || item.stateSince === undefined || item.until === undefined ||
    sink.now < item.stateSince || sink.now >= item.until) return;
  const phase = item.picture ?? 1;
  if (key !== base + (phase === 1 ? '' : '_phase' + phase) + '_open') return;

  // The lord shifts both ticks during Freeze. Keep the exposed picture
  // through guard pickup; the fight alone ends the opening.
  const p = (sink.now - item.stateSince) / (item.until - item.stateSince);
  const inhale = ease(p / second);
  const exhale = ease((p - second) / (guard - second));
  const free = ease((p - guard) / (1 - guard));
  const heave = inhale - exhale;
  let from: number, to: number, side: number, down: number;
  if (phase === 1 && item.card === 'B1') {
    // Caught fluke: cant the crown sideways above the low wrist, then peel away.
    from = .29; to = .7;
    side = .095 - .065 * inhale + .032 * exhale - .14 * free;
    down = .045 - .09 * heave - .14 * free;
  } else if (phase === 2 && item.card === 'B2') {
    // The dragging arm lies lower than the collar. Draw it back under the grille.
    from = .09; to = .51;
    side = -.085 + .042 * inhale + .025 * exhale + .12 * free;
    down = .06 - .12 * heave - .14 * free;
  } else if (phase === 3 && item.card === 'B5') {
    // Rock across the braced knee, keeping the iron buried until pickup.
    from = .36; to = .74;
    side = .085 - .15 * inhale + .095 * exhale - .105 * free;
    down = .065 - .135 * heave - .17 * free;
  } else return;
  const x = side * Math.sign(w), c = Math.cos(rot), s = Math.sin(rot);
  const bend: PictureBend = { from: -from * h, to: -to * h, dx: h * (x * c - down * s), dy: h * (x * s + down * c) };
  if (phase !== 3 || !free) return bend;
  // The 320×223 open cut puts the flukes (x=55..175) beside the
  // forward boot on the same rows. Rock the iron out under the fist
  // without lifting the boot. Keep both hinges of the chest bend.
  const cols = [0, 55, 110, 175, 198, 225, 320];
  const points = [0, 1 - to, 100 / 223, 1 - from, 155 / 223, 1].flatMap(v => cols.map(col => {
    const pull = col >= 55 && col <= 175 ? free * ease((v * 223 - 100) / 55) : 0;
    return { u: col / 320, v, du: -8 * pull / 320, dv: (-17 + (col - 110) * .07) * pull / 223 };
  }));
  return { ...bend, pins: { columns: cols.length, points } };
}
