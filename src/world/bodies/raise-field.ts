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

// The regular willow cut holds one hand high on the right and the other
// low on the left. Open the reach in W2, then tremble against the taut
// threads in W4 without rocking the mask or either overhead hoop.
function willowHands(t: number): NonNullable<PictureBend['pins']> {
  const draw = .075 * (1 - ease((t - .25) * 4));
  const hold = Math.max(0, (t - .75) * 4);
  const shake = .018 * Math.sin(hold * 6 * Math.PI) * ease(hold * 4);
  const points = [];
  for (const v of [0, .11, .2, .3, .35, .39, .47, .56, .78, 1]) {
    for (const u of [0, .1, .34, .68, .9, 1]) {
      const high = u >= .9 && v >= .11 && v <= .3;
      const low = u <= .1 && v >= .3 && v <= .47;
      const side = high ? 1 : low ? -1 : 0;
      points.push({ u, v, du: -side * draw, dv: side * (draw * .4 + shake) });
    }
  }
  return { columns: 6, points };
}

// Both 176 × 192 cuts end the staff at row 161, below the moving torso.
// Continue the shoulder stroke along the shaft, not through the hem or
// the two painted beetles. The strike grip sits further down the cut.
function priestStaff(strike: boolean, root: number, shoulder: number, dy: number) {
  const points = [];
  // Follow the clear strip between the bent shaft and the trailing robe.
  for (const [y, left, right] of [
    [0, 118, 130], [52, 118, 130], [76, 118, 130], [104, 118, 130],
    ...(strike ? [[138, 116, 123], [156, 118, 120], [161, 115, 118], [168, 114, 117]]
      : [[138, 128, 132], [156, 134, 136], [161, 131, 135], [168, 129, 132]]),
    [192, 130, 136],
  ] as [number, number, number][]) {
    const v = y / 192;
    const free = Math.max(0, Math.min(1, (v - 1 + shoulder) / (shoulder - root)));
    for (const x of [0, left, right, 176]) {
      const lift = x >= right && y < 192 ? free : 0;
      points.push({ u: x / 176, v, du: 0, dv: dy * lift });
    }
  }
  return { columns: 4, points };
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
  const dx = h * (Math.sign(w) * across - Math.sin(rot) * shoulder * counter), dy = h * down;
  if (item.look === 'enemy_la4_mirage_priest' && item.form === 'regular' &&
      item.state !== 'recover' && key.endsWith('_' + item.state)) {
    return { from: -root * h, to: -shoulder * h, dx, dy,
      pins: priestStaff(item.state === 'strike', root, shoulder, (dy * Math.cos(rot) - dx * Math.sin(rot)) / h) };
  }
  return { from: -root * h, to: -shoulder * h,
    ...(hoop && item.form === 'regular' && item.state === 'tell' && key.endsWith('_tell')
      ? { pins: willowHands(t) } : {}),
    dx, dy };
}
