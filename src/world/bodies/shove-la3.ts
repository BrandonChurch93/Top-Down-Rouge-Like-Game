import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const troll = '/enemy_la3_mire_troll';

export function shoveBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'regular' && !(item.form === 'helper' && item.fieldRecruit)) return;
  if (item.card !== 'Shield Shove, Heavy Shieldbearer' ||
    item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const elapsed = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (elapsed < 0 || elapsed >= span) return;
  const beat = 3 * elapsed / span;
  let reach: number, drop: number;
  if (item.state === 'tell' && key.endsWith(troll + '_tell')) {
    // Settle behind the plank, rock back, then hold the lock for the last third.
    const rock = Math.max(0, Math.min(1, beat - 1));
    reach = -0.14 * rock;
    drop = 0.06 * Math.min(1, beat) - 0.04 * rock;
  } else if (item.state === 'strike' && key.endsWith(troll + '_strike')) {
    reach = 0.07 + 0.09 * Math.min(2, beat);
    drop = 0.035 * Math.max(0, beat - 2);
  } else if (item.state === 'recover' && (key.endsWith(troll + '_strike') || key.endsWith(troll))) {
    const drawBack = Math.min(1, 3 - beat);
    reach = (0.1 + 0.15 * Math.max(0, 1 - beat)) * drawBack;
    drop = (0.035 + 0.055 * Math.min(1, beat)) * drawBack;
  } else return;

  // Both 192x177 tiers: heels below row 155, middle binding near (150, 96).
  // Replace the generic lean at the binding with the locked world-space thrust.
  const u = w * 54 / 192, v = -h * 81 / 177;
  const c = Math.cos(rot), s = Math.sin(rot);
  const dx = h * reach * Math.cos(item.angle) + u * (1 - c) + v * s;
  const dy = h * (drop + reach * Math.sin(item.angle)) + v * (1 - c) - u * s;
  const bend = { from: -h * 22 / 177, to: v, dx, dy };
  if (item.form !== 'regular' || !w || !h) return bend;

  // EN14-3: the club hangs at the hip. Across the same rows the plank
  // shield must travel all the way down to its bottom rope, not taper
  // off with the legs. Blend through the elbow and leave the boots fixed.
  const du = (dx*c + dy*s) / w, dv = (dy*c - dx*s) / h;
  const points = [];
  for (const y of [0, 60, 96, 115, 155, 177]) {
    const row = Math.min(1, Math.max(0, (155 - y) / 59));
    const shoulder = Math.min(1, Math.max(0, (115 - y) / 55));
    // The forward boot reaches under the shield on the strike cut.
    const boot = key.endsWith('_strike') ? Math.max(0, Math.min(1, (y - 115) / 40)) : 0;
    for (const x of [0, 42, 92, 118, 146, 192]) {
      const plank = Math.min(1, Math.max(0, (x - 92 - 26*boot) / (54 - 13*boot)));
      const weight = plank + (1 - plank) * shoulder * (.22 + .46*x/192);
      // Pins add to the row bend in local, pre-mirror coordinates.
      points.push({ u: x/192, v: y/177, du: du*(weight-row), dv: dv*(weight-row) });
    }
  }
  return { ...bend, pins: { columns: 6, points } };
}
