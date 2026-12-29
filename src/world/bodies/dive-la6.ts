import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';
import { wingBeat } from './wing-clock';
import { musterBend, mustering } from './elite-la6';
import { ruinBend } from './ranged-la6';
import { lowerObsidian, shieldDown } from './shove-la6';
import { ramBend } from './ram-field';

const descent = ticksOf(behaviourAttackNumber('Dive, Flier', 'descent_s'));
const drake = 'enemy_la6_ash_drake';
const ease = (t: number) => t*t*(3 - 2*t);

// Cinder Swoop and each arm of Twin Cinder Cross. The moving shadow owns
// the launch point; the live rake belongs to the strike, never to the tell.
export function wyrmBank(item: WorldItem, sink: WorldSink, base: string, length: number): void {
  const { stateSince, until } = item, now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const p = (now - stateSince) / (until - stateSince);
  const rising = p < .5;
  if (!rising && p < .75) return;
  const stand = item.picture === 2 ? base.replace('/', '-dread/') : base;
  const pose = stand + '_tell';
  const key = frameInfo(pose) ? pose : frameInfo(stand) ? stand : base;
  const cut = frameInfo(key);
  if (!cut) return;
  const scale = length / Math.max(cut.h, cut.w / 1.3);
  const quiet = !!(item.flags & FLAG.reduceMotion);
  const high = rising ? ease(2*p) : 1 - ease(Math.min(1, (p - .75) * 5));
  // Fold the wing into the skim, then hold the lowered collar at the rim.
  // Pitch the mirrored cut about its feet without advancing the hit band.
  const lift = quiet ? 0 : (rising ? .42 : 0) + 1.25 * high;
  const pitch = quiet ? 0 : item.facing * high * (rising ? -.24 : .32 * Math.sin(item.angle));
  sink.picture(key, item.x, item.y - lift * length, item.facing * cut.w * scale,
    cut.h * scale, pitch, 0xffffff, Math.min(1, 2 * (1 - high)), cut.ax, cut.ay);
}

// A landed hit can consume the disk before paint. Keep the ash at the
// shadow, not on the wing bank or the harmless approach over the wall.
export function drakeLanding(item: WorldItem, sink: WorldSink, elapsed: number, duration: number): void {
  if (item.card !== 'Dive, Flier' || item.state !== 'strike' || elapsed < descent || elapsed >= duration) return;
  const t = (elapsed - descent) / (duration - descent);
  const spread = item.flags & FLAG.reduceMotion ? .5 : t;
  for (const side of [-1, 1]) {
    sink.picture('fx-steel/dust-1', item.x + side * (.46 + .13 * spread), item.y,
      side * .60, .24 - .09 * spread, -.08 * side, 0xf2c5a6, 1 - t * t, .5, .5);
  }
}

/** Both signed cuts have the same wing roots, low jaw and claw rows.
 * Return a single transform for the picture and its hit silhouette. */
export function diveBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, y: number, w: number, h: number, rot: number): PictureBend | undefined {
  // This regional dispatch runs before regular and elite poses diverge.
  if (shieldDown(item)) return lowerObsidian(item, sink, key);
  if (mustering(item)) return musterBend(item, sink);
  if (item.look === 'enemy_la6_banner_of_ruin') return ruinBend(item, sink, key, w, h, rot);
  if (key === 'field-la6/enemy_la6_iron_juggernaut' && item.form === 'regular' &&
      item.card === 'Ram, Telegraphed Charger' && (item.state === 'tell' || item.state === 'strike') &&
      Math.abs(Math.sin(item.angle)) > .99) {
    const ram = ramBend(item, sink, key, _x, y, w, h, rot);
    // EN21-1: on a vertical run the wedge (190,65) projects beyond the
    // lane. Tuck the shoulder by the brow's width, retaining the drive.
    if (ram) return { ...ram, dx: ram.dx - w*30/192 };
  }
  const recruit = item.fieldRecruit === true && (item.form === 'helper' || item.form === 'event');
  if (item.kind !== 'enemy' || item.look !== drake || item.deadAt !== undefined ||
      (item.form !== 'regular' && item.form !== 'elite' && !recruit) ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving)) return;
  const { state, stateSince, until } = item;
  if (!item.card && state === undefined) {
    if (item.flags & FLAG.untargetable || item.pale !== undefined || item.heldSince !== undefined ||
        item.glamour || sink.now === undefined || !w || !(h > 0)) return;
    const base = (key.startsWith('field-la6-tough/') ? 'field-la6-tough/' : 'field-la6/') + drake;
    if (key !== base && key !== base + '_stride') return;
    const { cycle, arrival } = wingBeat(item, sink.now);
    // EN21-5, both 192 x 107 cuts: the lowered elbow is on _stride.
    // Let it flex at the bottom, then reach back into the high base cut.
    const phase = cycle*2*Math.PI;
    const high = .5 - .5*Math.sin(phase);
    // Wings trail across the edge, bank into orbit, then release the
    // turn. Time, not ground speed, drives even a hovering wingbeat.
    const cross = 1 - ease(Math.min(1, arrival*1.5));
    const bank = Math.sin(arrival*Math.PI)**2;
    const reach = w*(.039*Math.cos(phase) - .126*cross + .072*bank);
    const lift = h*(.04 + .143*ease(high) + .093*bank);
    const c = Math.cos(rot), s = Math.sin(rot);
    return { from: -.31*h, to: -.82*h, dx: reach*c + lift*s, dy: reach*s - lift*c };
  }
  if (item.card !== 'Dive, Flier') return;
  const primary = item.form === 'regular' && key === 'field-la6/' + drake;
  if ((state !== 'tell' && state !== 'strike') || (!primary && !key.endsWith('/' + drake + '_' + state))) return;
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const t = now - stateSince, duration = until - stateSince;
  // The committed dive can lose targetability before the claws reach the disk.
  if (item.flags & FLAG.untargetable && !(state === 'strike' && t < descent)) return;
  const c = Math.cos(rot), s = Math.sin(rot);
  // The regular row can arrive without an air pose. Lift the entire
  // resident cut above its ground shadow, retaining the wing hinges and
  // crediting any lift the field already supplied.
  const raised = Math.max(0, item.y - y);
  const lift = primary ? Math.max(0, .42*Math.abs(w)/1.3 - raised) : 0;
  function aloft(bend: PictureBend, rise: number): PictureBend {
    if (!rise) return bend;
    const du = -rise*s/w, dv = -rise*c/h;
    const points = [];
    for (const v of [0, .28, .65, .74, 1]) {
      points.push({ u: 0, v, du, dv }, { u: 1, v, du, dv });
    }
    return { ...bend, pins: { columns: 2, points } };
  }
  if (state === 'tell') {
    // W1 lift the spars, W2 bank back, W3 hold the swept wing above
    // the lowered muzzle. The claws and jaw below the shoulder stay put.
    const p = t/duration;
    const up = ease(Math.min(1, 3*p));
    const bank = ease(Math.min(1, Math.max(0, 3*p - 1)));
    const tuck = ease(Math.max(0, 3*p - 2));
    const u = w*(.032*up - .16*bank + .037*tuck);
    const v = h*(-.25*up + .11*bank + .095*tuck);
    return aloft({ dx: u*c - v*s, dy: u*s + v*c, from: -.26*h, to: -.72*h }, lift*up);
  }
  if (t < descent) {
    // field-motion lifts the entire air pose until the exact tick the
    // landing goes live. Spend that *actual* lift progressively; give the
    // jaw and feet the full descent and let the high wing tips lag behind.
    const p = t/descent;
    const drop = (raised + lift)*p*p;
    const snap = .073*Math.abs(w)*Math.sin(Math.PI*p);
    return aloft({ dx: snap*Math.cos(item.angle), dy: drop + snap*Math.sin(item.angle)*.36,
      from: -2.5*h, to: -.35*h }, lift);
  }
  // On contact the field anchor is already grounded. Only the wings
  // overshoot and fold; never replay the hit on a recovery strike cut.
  const p = (t - descent)/(duration - descent);
  const u = w*.096*Math.sin(Math.PI*p);
  const v = h*(-.19*(1 - p) + .14*Math.sin(Math.PI*p));
  return { dx: u*c - v*s, dy: u*s + v*c, from: -.35*h, to: -h };
}
