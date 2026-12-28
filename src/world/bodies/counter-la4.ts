import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { lineNumber } from './plan';

const pharaoh = 'enemy_la4_pharaoh_of_dust';
const breathe = lineNumber('lord_open_key_2_pct') / 100;
const guard = lineNumber('lord_open_guard_pct') / 100;

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3 - 2*p);
}

export function counterLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { flags, stateSince, until, card } = item;
  const now = sink.now;
  if (item.kind !== 'enemy' || item.look !== pharaoh || item.state !== 'recovery' ||
      !(flags & FLAG.open) || flags & (FLAG.stunned | FLAG.untargetable | FLAG.leaving | FLAG.reduceMotion) ||
      item.deadAt !== undefined || item.heldSince !== undefined || item.glamour || item.pale !== undefined ||
      item.pose === 'under' || item.pose === 'out' || now === undefined ||
      stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const phase = item.picture ?? 1;
  if (key !== 'field-la4/' + pharaoh + (phase === 1 ? '' : '_phase' + phase) + '_open') return;

  // The scene shifts both recovery ticks on a hold. Do not subtract the
  // body's lifetime heldTicks here: the recovery already excludes them.
  const p = (now - stateSince) / (until - stateSince);
  const sinkIn = ease(p / breathe);
  const gather = ease((p - breathe) / (guard - breathe));
  const lift = ease((p - guard) / (1 - guard));
  let from: number, to: number, x: number, y: number;
  if (phase === 1 && card === 'D2') {
    // Sandstorm Wall: unwind the broad funnel under the trailing palms.
    from = .16; to = .61;
    x = -.085 + .13*sinkIn - .064*gather + .019*lift;
    y = .035 + .064*sinkIn - .115*gather - .065*lift;
  } else if (phase === 2 && card === 'D1') {
    // Twin Pillar Sight: the canted caps hang wide of the bare mask.
    // Take the weight back through the shoulders, not the sand point.
    from = .32; to = .72;
    x = .065 - .11*sinkIn + .059*gather - .014*lift;
    y = .095 - .088*sinkIn - .04*gather - .064*lift;
  } else if (phase === 3 && card === 'D7') {
    // Last Door: dip between the horizontal stones (row 117/320), let
    // their bands drift down together, then lift the pair back to guard.
    from = .38; to = .66;
    x = -.03 + .058*sinkIn - .028*gather;
    y = .056 + .075*sinkIn - .155*gather - .13*lift;
  } else return;
  const dx = w*x, dy = h*y, c = Math.cos(rot), s = Math.sin(rot);
  return { from: -from*h, to: -to*h, dx: dx*c - dy*s, dy: dx*s + dy*c };
}
