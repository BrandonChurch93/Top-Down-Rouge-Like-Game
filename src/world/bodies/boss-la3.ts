import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const gap = settingNumber('marksman.burst.gap_s');
const pursuit = [0, ticksOf(gap), ticksOf(2 * gap)];
const wall = [0, ticksOf(settingNumber('hydra.wall.second_volley_s'))];
const fan = [0];
const snap = ticksOf(0.16);
const transferTicks = ticksOf(settingNumber('bellcaptain.clapper.window_s'));

// The Captain's free fist is already raised in the standing cut. Pivot
// the cage end of the hook about the lower glove, not the planted boots.
function tollHook(p: number): PictureBend {
  const lift = Math.sin(Math.PI * p) * Math.min(1, (1 - p) * 5);
  const points = [];
  for (const v of [0, .15, .32, .54, .65, .82, 1]) {
    for (const u of [0, .25, .5, .68, .82, 1]) {
      const lever = Math.max(0, u - .25);
      // Lift the top of the outer cages with their bases, clear of the fist.
      const raised = v > .65 ? 0 : v >= .32 || u >= .82 ? 1 : v === .15 ? .24 : 0;
      points.push({ u, v, du: 0, dv: -.23 * lever * raised * lift });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}

// The Dread strike cut has two high jaws, two middle ones and two low.
// Hold the middle pair against the first snap; the second uses all six.
function wallHeads(spit: number, first: boolean): PictureBend['pins'] {
  const points = [];
  for (const v of [0, .24, .37, .52, .59, .68, .81, 1]) {
    for (const u of [0, .35, .54, .7, .86, 1]) {
      const middle = v === .37 ? u >= .86 : (v === .52 || v === .59) && u >= .54 && u <= .7;
      const low = v > .59 && v < 1 && u >= .86;
      points.push({ u, v, du: (middle && first ? -.075 : low ? .055 : 0) * spit, dv: 0 });
    }
  }
  return { columns: 6, points };
}

export function bossBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.deadAt !== undefined || item.pose === 'air' ||
    item.flags & (FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  // Empty-Bank has no attack card. Its extended first toll and regular
  // toll both precede the full-length transfer; never lift again as guards walk.
  if (item.state === 'beat' && key.endsWith('/enemy_la3_drowned_bell_captain') && span < transferTicks)
    return tollHook(t / span);
  if (!item.card) return;
  const card = item.card;
  const hydra = card === 'M1' || card === 'M2' || card === 'M4';
  const bell = card === 'B1' || card === 'B2' || card === 'B3' || card === 'B4';
  if (!hydra && !bell && card !== 'W1' && card !== 'W2' && card !== 'W3' && card !== 'W4') return;
  const cut = hydra ? '/enemy_la3_fen_hydra_spawn' : bell ? '/enemy_la3_drowned_colossus' : '/enemy_la3_drowned_bell_captain';
  const p = t / span;
  const load = Math.min(1, p * 1.4);
  const settle = 1 - p;
  let reach: number, drop: number;
  let pins: PictureBend['pins'];
  if (item.state === 'tell' && key.endsWith(cut + '_tell')) {
    // The bell is already overhead. Lower it into the lane on rushes only.
    switch (card) {
      case 'B1': case 'B4': reach = 0.09; drop = 0.15; break;
      case 'B2': reach = -0.09; drop = -0.11; break;
      case 'B3': reach = 0.08; drop = -0.06; break;
      case 'M1': reach = -0.13; drop = 0.05; break;
      case 'M2': reach = -0.06; drop = -0.08; break;
      case 'M4': reach = -0.16; drop = -0.04; break;
      case 'W1': reach = -0.04; drop = -0.09; break;
      case 'W2': reach = 0.08; drop = -0.11; break;
      case 'W3': reach = -0.17; drop = 0.08; break;
      default: reach = 0.13; drop = 0.06;
    }
    reach *= load;
    drop *= load;
    // Only the committed second lane gets a pivot. Draw the bell arm
    // back across the visor, then lower the rim into the new locked aim.
    if (card === 'B4' && item.run === 1) {
      const swing = Math.sin(Math.PI * p);
      reach -= .19 * swing;
      drop += .055 * Math.sin(2 * Math.PI * p);
    }
  } else if (item.state === 'strike' && key.endsWith(cut + '_strike')) {
    const impact = Math.max(0, 1 - t / snap);
    if (hydra) {
      // A single act spans the flights. Snap only on launch, never on arrival.
      const shots = card === 'M2' ? pursuit : card === 'M4' ? wall : fan;
      let index = shots.length - 1;
      while (index > 0 && t < shots[index]!) index--;
      const spit = Math.max(0, 1 - (t - shots[index]!) / snap);
      if (card === 'M4' && spit > 0) pins = wallHeads(spit, index === 0);
      reach = -0.04 + (card === 'M4' && index === 1 ? 0.25 : 0.19) * spit;
      drop = (card === 'M2' && index < 2 ? -0.065 : 0.065) * spit;
    } else if (card === 'B2' || card === 'B3') {
      reach = card === 'B2' ? 0.1 : -0.05;
      drop = (card === 'B2' ? 0.09 : 0.16) * impact;
    } else if (card === 'W3') {
      reach = 0.05 + 0.15 * Math.sin(Math.PI * p);
      drop = 0.19 * p - 0.09;
    } else if (card === 'W2') {
      reach = 0.07 * settle;
      drop = -0.12 * settle;
    } else {
      reach = 0.14 + 0.04 * impact;
      drop = bell ? -0.045 : 0.04;
    }
  } else if ((item.state === 'recover' || item.state === 'recovery') &&
      (key.endsWith(cut) || key.endsWith(cut + '_strike'))) {
    // W1 calls the guards directly on recovery tick zero. Other cards have
    // already struck: ease out even while the shared painter retains that cut.
    reach = (hydra ? -0.07 : 0.05) * settle;
    drop = card === 'W1' ? -0.13 * settle * settle : 0.07 * settle;
  } else return;

  // Keep the coil and boots planted. Replace generic tilt at the neck,
  // gauntlet or hook hand rather than stacking it onto the new motion.
  const u = w * (hydra ? 0.16 : bell ? 0.13 : 0.04);
  const v = -h * (hydra ? 0.51 : 0.56);
  const c = Math.cos(rot), s = Math.sin(rot);
  return {
    ...(pins ? { pins } : {}),
    from: -h * (hydra ? 0.16 : 0.12), to: v,
    dx: h * reach * Math.cos(item.angle) + u * (1 - c) + v * s,
    dy: h * (drop + 0.5 * reach * Math.sin(item.angle)) + v * (1 - c) - u * s,
  };
}
