import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { FLAG } from '../sheets/words';

const queen = 'enemy_la7_the_gloaming_queen';
const second = settingNumber('lord_open_key_2_pct') / 100;
const guard = settingNumber('lord_open_guard_pct') / 100;
const ease = (t: number) => t * t * (3 - 2 * t);

export function counterLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.look !== queen ||
      item.state !== 'recovery' || !(item.flags & FLAG.open) || item.pale !== undefined ||
      item.glamour || item.deadAt !== undefined || item.heldSince !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      sink.now === undefined || item.stateSince === undefined || item.until === undefined ||
      sink.now < item.stateSince || sink.now >= item.until) return;
  const phase = item.picture ?? 1;
  if (phase < 1 || phase > 3 || key !== 'field-la7/' + queen + (phase === 1 ? '' : '_phase' + phase) + '_open') return;

  // Freeze advances both recovery endpoints. The real last-slot fallback
  // may be G3 even after the veil changes, so read card and cut separately.
  const p = (sink.now - item.stateSince) / (item.until - item.stateSince);
  const open = 1 - ease(Math.min(1, p / second));
  const rise = ease(Math.max(0, (p - guard) / (1 - guard)));
  const breath = Math.sin(Math.PI * p / second) * (1 - rise);
  let from: number, to: number, x: number, y: number;
  if (item.card === 'G3') {
    // Low mirror clears the ribs. Take up the sleeve, leaving the hem down.
    from = .17; to = phase === 1 ? .47 : .41;
    x = .056 * open - .024 * breath - .059 * rise;
    y = .063 * open + .032 * breath - .103 * rise;
  } else if (phase === 2 && item.card === 'G5') {
    // The split veil and long train trail the turn back from the false bow.
    from = .085; to = .46;
    x = -.087 * open + .043 * breath + .067 * rise;
    y = .071 * open + .037 * breath - .098 * rise;
  } else if (phase === 3 && item.card === 'G8') {
    // Broad rosette below both wrists. Straighten the glass face and
    // bring both hands up together, without lifting the actual footprint.
    from = .06; to = .34;
    x = .072 * open + .031 * breath - .036 * rise;
    y = .077 * open + .044 * breath - .132 * rise;
  } else return;
  const u = Math.sign(w) * h * x, v = h * y;
  return { from: -from * h, to: -to * h,
    dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
}
