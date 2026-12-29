import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const troll = '/enemy_la3_mire_troll';

// EN14-3: the log runs from the rear fist to the cut end just below
// the knee. Rotate the reach into the mirrored painting, not the rider's
// current bearing. The first strike tick is already damaging.
function logChop(item: WorldItem, t: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (!w || !h) return;
  const load = item.state === 'tell' ? Math.min(1, t*1.45) : 0;
  const hit = item.state === 'strike' ? .82 + .18*Math.min(1, t*3)
    : item.state === 'recovery' ? Math.min(1, (1-t)*1.35) : 0;
  if (!load && !hit) return;
  const reach = .086*hit - .027*load, drop = .046*hit - .19*load;
  const dx = h*reach*Math.cos(item.angle), dy = h*(reach*Math.sin(item.angle) + drop);
  const du = (dx*Math.cos(rot) + dy*Math.sin(rot))/w;
  const dv = (dy*Math.cos(rot) - dx*Math.sin(rot))/h;
  const points = [];
  // Fade back into the wrist above the heel and stop at the plank ropes.
  for (const y of [0, 65, 118, 145, 177]) {
    for (const x of [0, 30, 84, 101, 136, 192]) {
      const weight = x < 30 || x >= 136 || y <= 65 ? 0
        : (x === 30 ? (y === 118 ? .22 : 0) : y === 118 ? .78 : 1);
      points.push({ u: x/192, v: y/177, du: du*weight, dv: dv*weight });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}

export function shoveBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const giant = item.form === 'giant' && item.look === 'enemy_la3_giant_mire_troll' &&
    item.card === 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';
  if (!giant && (item.card !== 'Shield Shove, Heavy Shieldbearer' ||
    (item.form !== 'regular' && !(item.form === 'helper' && item.fieldRecruit)))) return;
  if (item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const elapsed = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (elapsed < 0 || elapsed >= span) return;
  // EN14-3's standing planks share the middle binding and planted heels
  // with the action cuts. The regular Shove has no separate ground mark.
  const standing = item.form === 'regular' && key.endsWith(troll);
  const still = (item.flags & FLAG.reduceMotion) !== 0;
  if (still && (!standing || item.state !== 'tell' || !w || !h)) return;
  if (giant) return logChop(item, elapsed/span, w, h, rot);
  const beat = still ? 2 : 3 * elapsed / span;
  let reach: number, drop: number;
  if (item.state === 'tell' && (standing || key.endsWith(troll + '_tell'))) {
    // Settle behind the plank, rock back, then hold the lock for the last third.
    const rock = Math.max(0, Math.min(1, beat - 1));
    reach = -0.14 * rock;
    drop = 0.06 * Math.min(1, beat) - 0.04 * rock;
  } else if (item.state === 'strike' && (standing || key.endsWith(troll + '_strike'))) {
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
  const height = still ? Math.abs(w)*177/192 : h;
  const loadX = height * reach * Math.cos(item.angle), loadY = height * (drop + reach * Math.sin(item.angle));
  const dx = still ? 0 : loadX + u * (1 - c) + v * s;
  const dy = still ? 0 : loadY + v * (1 - c) - u * s;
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
      if (still) {
        // Undo the field's changing lean and squash at every pin. Hold the
        // last loaded silhouette in world space, including both heels.
        const px = w*(x/192 - .5) + weight*loadX;
        const py = height*(y/177 - 1) + weight*loadY;
        points.push({ u: x/192, v: y/177, du: (px*c + py*s)/w - (x/192 - .5),
          dv: (py*c - px*s)/h - (y/177 - 1) });
        continue;
      }
      // Pins add to the row bend in local, pre-mirror coordinates.
      points.push({ u: x/192, v: y/177, du: du*(weight-row), dv: dv*(weight-row) });
    }
  }
  return { ...bend, pins: { columns: 6, points } };
}
