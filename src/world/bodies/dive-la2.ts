import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { wingBeat } from './wing-clock';

const touchdown = ticksOf(behaviourAttackNumber('Dive, Flier', 'descent_s'));

// A hit consumes the disk before the ground pass. Keep one low kick at
// the painted feet for the live beat, not a lingering second hazard.
export function owlLanding(item: WorldItem, sink: WorldSink, elapsed: number, duration: number): void {
  if (item.card !== 'Dive, Flier' || item.state !== 'strike' ||
      elapsed < touchdown || elapsed >= duration) return;
  const t = (elapsed - touchdown) / (duration - touchdown);
  const spread = item.flags & FLAG.reduceMotion ? .5 : t;
  const alpha = 1 - t * t;
  for (const side of [-1, 1]) {
    const x = item.x + side * (.48 + .14 * spread);
    sink.picture('fx-steel/dust-1', x, item.y, side * .56, .22 - .08 * spread,
      -.08 * side, 0xffe2a9, alpha, .5, .5);
    sink.picture(side < 0 ? 'floor-la2/leaf_4' : 'floor-la2/leaf_7',
      x + side * .12, item.y - .08 - .09 * spread, .19, .19,
      side * (.6 + spread), 0xffffff, alpha, .5, .5);
  }
}

function ease(t: number) {
  const k = Math.max(0, Math.min(1, t));
  return k*k*(3-2*k);
}

// The strike cut already shows spread primaries and extended talons. Fold
// the wide near wing and short far wing towards the harness for S1. Keep
// the feet clear until S2, even on the last harmless frame of the descent.
function diveFold(airborne: boolean, phase: number): NonNullable<PictureBend['pins']> {
  const tuck = airborne ? .75 + .25 * ease(phase * 2) : .45 * ease(phase * 2 - 1);
  const spread = airborne ? -.014 : .03 * (1 - ease(phase * 2 - 1));
  const points = [];
  for (const v of [0, .24, .46, .6, .78, 1]) {
    for (const u of [0, .25, .5, .58, .65, .73, .83, 1]) {
      const wing = v <= .6 ? Math.max(0, .58 - u) * .32 - Math.max(0, u - .83) * .3 : 0;
      const foot = v === 1 && u > .5 && u < .83;
      points.push({ u, v, du: wing * tuck + (foot ? Math.sign(u - .65) * spread : 0),
        dv: foot && airborne ? -.085 : 0 });
    }
  }
  return { columns: 8, points };
}

/** Bend the barred primaries of the actual cut. Both tiers have the same
 * 192 x 141 layout: the harness is 40% up, the talons are at the anchor. */
export function diveBendLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  const { card, state, stateSince, until } = item;
  if (item.kind !== 'enemy' || item.look !== 'enemy_la2_night_owlkin') return;
  const elite = item.form === 'elite';
  const recruit = item.fieldRecruit === true && (item.form === 'helper' || item.form === 'event');
  if (!elite && item.form !== 'regular' && !recruit) return;
  if (item.deadAt !== undefined || item.clearedAt !== undefined || item.heldSince !== undefined ||
      item.splitterAge !== undefined || item.raiseRise !== undefined || item.pale !== undefined ||
      item.glamour || item.pose === 'out' || item.pose === 'under' ||
      item.flags & (FLAG.stunned | FLAG.leaving) || key.endsWith('_fall')) return;
  if (!card && state === undefined) {
    // Regular fliers have no boss pose on the scene row. The two orbit
    // cuts share the shoulder at row 81 but put the primaries on opposite sides.
    if (!(h > 0) || !w || sink.now === undefined ||
      item.flags & (FLAG.untargetable | FLAG.reduceMotion | FLAG.open)) return;
    const base = (key.startsWith('field-la2-tough/') ? 'field-la2-tough/' : 'field-la2/') + item.look;
    const down = key === base + '_stride';
    if (!down && key !== base) return;
    // The orbiter still beats its wings when steering briefly stops.
    const { cycle, arrival } = wingBeat(item, sink.now);
    const phase = 2*Math.PI*cycle;
    const sweep = Math.sin(phase);
    // Trail the bars behind the breast on entry, then cup the wing into
    // the turn. The talons share the lower rows; keep that stroke shorter.
    const trail = 1 - ease(arrival/.58);
    const bank = ease((arrival-.18)/.38) - ease((arrival-.56)/.44);
    const dx = w * (.045*Math.cos(phase) - .103*trail + .054*bank);
    const dy = h * (down
      ? -.128 + .158*sweep - .042*bank
      : .19 + .238*sweep + .047*trail + .066*bank);
    return {
      from: -h*60/141, to: -h*(down ? 14 : 126)/141,
      dx: Math.cos(rot)*dx - Math.sin(rot)*dy,
      dy: Math.sin(rot)*dx + Math.cos(rot)*dy,
    };
  }
  // Rookery Call summons a regular flier, never the elite's second landing.
  if (card !== (elite ? 'Echo Dive, elite Flier' : 'Dive, Flier')) return;
  if (stateSince === undefined || until === undefined || h <= 0) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  const age = now - stateSince, t = age / (until - stateSince);
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  const face = Math.sign(w);
  const aim = Math.cos(item.angle - rot);
  // Moving the lower hinge below the frame lifts the talons by a fraction
  // of the wing stroke. The shadow remains on the sim's drifting ground point.
  if (state === 'tell') {
    const brake = quiet ? .6 : ease(t*3) - ease((t-.45)*2);
    const bank = quiet ? 0 : ease((t-.2)*2);
    return { from: h*.62, to: -h*.84, dx: h*(.045*face - .2*bank*aim), dy: -h*(.32 + .18*brake) };
  }
  if (state === 'strike') {
    const down = ticksOf(behaviourAttackNumber(card, 'descent_s'));
    const fold = !elite && !quiet && key.endsWith('/enemy_la2_night_owlkin_strike');
    if (age < down) {
      const left = 1 - age/down;
      return { from: h*.62, to: -h*.84, dx: quiet ? 0 : -h*.19*aim*left, dy: -h*(quiet ? .2 : .34)*left,
        ...(fold ? { pins: diveFold(true, age/down) } : {}) };
    }
    const sweep = quiet ? .5 : (age-down) / Math.max(1, until-stateSince-down);
    return { from: -h*.4, to: -h*.76, dx: h*face*(.05 + .12*sweep), dy: h*(.18 - .09*sweep),
      ...(fold ? { pins: diveFold(false, sweep) } : {}) };
  }
  if (state === 'recover' && !quiet) {
    // Root may skip directly here. Never infer a touchdown from recovery.
    const rise = ease((t-.22)*2.1), settle = 1 - ease((t-.72)*3.6);
    return { from: -h*.4, to: -h*.81, dx: -face*h*.14*rise*settle, dy: h*(.09 - .33*rise)*settle };
  }
  return;
}
