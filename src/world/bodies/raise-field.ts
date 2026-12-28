import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Root, shoulder, overhead reach and forward sweep, as shares of the cut.
const casts: Record<string, [number, number, number, number]> = {
  enemy_la2_coven_hexer: [0.25, 0.68, 0.19, 0.12],
  enemy_la4_mirage_priest: [0.28, 0.73, 0.21, 0.04],
  enemy_la6_dread_herald: [0.29, 0.71, 0.24, 0.09],
  enemy_la7_ring_weaver: [0.22, 0.65, 0.17, 0.14],
  enemy_la8_gate_prelate: [0.31, 0.67, 0.14, 0.21],
};

function ease(t: number): number {
  const u = Math.max(0, Math.min(t, 1));
  return u * u * (3 - 2 * u);
}

/** Keep the heel planted. Raise releases on the birth tick, not at the
 * end of the strike cut. Ground cues belong entirely to the hazards. */
export function raiseBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const cast = casts[item.look];
  if (!cast || item.kind !== 'enemy' || item.deadAt !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.untargetable) ||
      item.stateSince === undefined || item.until === undefined || item.until <= item.stateSince ||
      !key.includes('/' + item.look) || !w || !(h > 0)) return;
  const rank = item.form === 'elite';
  const hoop = item.look === 'enemy_la7_ring_weaver';
  const card = hoop
    ? rank ? 'Fairy-ring Rank Raise, LA7 elite Summoner' : 'Fairy-ring Raise, LA7 Ring-Weaver'
    : rank ? 'Rank Raise, elite Summoner' : 'Raise, Summoner';
  if (item.card !== card) return;

  const [root, shoulder, reach, sweep] = cast;
  const t = Math.min(1, Math.max(0, ((sink.now ?? item.stateSince) - item.stateSince) / (item.until - item.stateSince)));
  let across: number, down: number;
  if (item.state === 'tell') {
    // Staff plants low, then the spine opens and holds. The willow hoops
    // lift from the first beat instead. Rank Raise adds a second hand.
    const plant = ease(t * 4), open = ease((t - 0.24) / 0.41);
    const second = rank ? ease((t - 0.73) / 0.2) : 0;
    down = hoop ? -reach * (0.56 * plant + 0.44 * open) : 0.075 * plant - (reach + 0.075) * open;
    down -= 0.045 * second;
    across = sweep * (0.38 * plant - 0.92 * open + 0.38 * second);
    if (item.look === 'enemy_la2_coven_hexer') {
      const orbit = 2 * Math.PI * open;
      across += 0.09 * Math.sin(orbit);
      down -= 0.026 * (1 - Math.cos(orbit));
    }
    if (hoop) across -= 0.06 * Math.sin(Math.PI * open);
  } else if (item.state === 'strike') {
    // A sharp downbeat, followed by a shoulder rebound as the adds rise.
    const pull = ease((t - 0.12) / 0.45), settle = ease((t - 0.58) / 0.42);
    across = sweep * (1 - 0.8 * pull + 0.1 * settle);
    down = (hoop ? 0.045 : 0.09) - 0.11 * pull + (hoop ? 0.11 : 0.065) * settle;
  } else if (item.state === 'recover') {
    const rest = 1 - ease(t / 0.83);
    across = sweep * 0.3 * rest;
    down = (0.045 + 0.04 * Math.sin(Math.PI * t)) * rest;
  } else return;

  // Cancel the field's generic lean at the shoulder while casting, then
  // hand it back as the caster returns to its walking pose.
  const counter = item.state === 'recover' ? 1 - ease(t / 0.83) : 1;
  return { from: -root * h, to: -shoulder * h,
    dx: h * (Math.sign(w) * across - Math.sin(rot) * shoulder * counter), dy: h * down };
}
