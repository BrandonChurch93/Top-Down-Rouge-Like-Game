import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { hollowmoonDive } from './hollowmoon-dive';

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

// Keep the top limb attached to the stake thread and the feet planted.
// The painted wrist and grip on the 199x320 cuts have different slopes.
// Project elevation into the side view, undoing the generic torso lean.
function thornArms(tell: boolean, angle: number, w: number, h: number, rot: number, yank: number, dread: boolean): PictureBend['pins'] {
  const wrist = tell ? 61 : 40, grip = tell ? 179 : 170;
  const back = tell ? 96 : 102, front = tell ? 108 : 133;
  const pitch = Math.asin(.35 * Math.sin(angle)) - Math.sign(w)*rot;
  const rise = Math.tan(pitch) * (grip-wrist)/199 * Math.abs(w)/h - (front-back)/320;
  const points = [];
  // The released string pulls the tip (119, 6) down and forward. Keep
  // the hood still and the wrist-to-grip line true for the remaining shots.
  // The Dread strike has a second tip at (89, 10), just beyond the crown.
  const tip = dread ? 89 : 119;
  const columns = yank ? [0, wrist, tip - 19, tip, ...(dread ? [119] : []), grip, 199] : [0, wrist, grip, 199];
  for (const y of [0, back, front, 235, 320]) {
    for (const x of columns) {
      const along = Math.max(0, Math.min(1, (x-wrist)/(grip-wrist)));
      const dv = y === back || y === front ? rise * (along - .5) : 0;
      const pull = y === 0 && x >= tip ? yank : 0;
      points.push({ u: x/199, v: y/320, du: .095*pull, dv: dv + .11*pull });
    }
  }
  return { columns: columns.length, points };
}

// Aim is already in world space. The vertical lift is in the frame of
// the painted legs; a cross sweeps perpendicular to the locked bearing.
export function bossBendLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.deadAt !== undefined || item.pale !== undefined ||
    item.flags & (FLAG.stunned | FLAG.leaving | FLAG.open | FLAG.reduceMotion) ||
    key.endsWith('_fall') || key.endsWith('_open')) return;
  const { stateSince, until, state, card, look, angle } = item;
  const tell = state === 'tell', hit = state === 'strike';
  if (!tell && !hit && state !== 'recovery') return;
  if (stateSince === undefined || until === undefined) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  const elapsed = now - stateSince, t = elapsed / (until-stateSince);
  if (look === 'enemy_la2_hollowmoon_owl' && hit && card === 'S1' &&
      key === 'field-la2/enemy_la2_hollowmoon_owl' && w && h)
    return hollowmoonDive(angle, elapsed, until - stateSince, w, h, rot);
  const load = ease(t*1.35), arc = Math.sin(Math.PI*t), settle = 1-ease(t);
  let from: number, to: number, reach: number, drop: number, cross = 0;
  if (look === 'enemy_la2_hollow_sentinel') {
    // Root knuckles below the ember; flex above the planted toe roots.
    from = 35/260; to = 119/260;
    switch (card) {
      case 'B1':
      case 'B4': {
        // Each run has its own act. Never schedule a second after a wall.
        const turn = card === 'B4' && item.run === 1;
        reach = tell ? -.08*arc + .07*load : hit ? .14-.06*t : .065*settle;
        drop = tell ? .10*load : hit ? .06-.055*arc : .09*settle;
        if (turn) cross = tell ? -.14*arc : hit ? .085*settle : 0;
        else if (card === 'B4' && tell) cross = .055*arc;
        break;
      }
      case 'B2': // Twin hammer: arch up, drive down, peel free late.
        reach = tell ? -.07*load : hit ? .10 : .085*settle;
        drop = tell ? -.18*load : hit ? .15-.04*t : .11*(1-ease((t-.35)/.65));
        break;
      case 'B3': // Fingertips stay low through the travelling pulse.
        reach = tell ? .10*load : hit ? .105-.05*t : .055*settle;
        drop = tell ? .11*load : hit ? .14-.045*arc : .12*settle;
        break;
      default: return;
    }
  } else if (look === 'enemy_la2_briar_huntmistress') {
    // The bow grip drops from row 108 to 133 at release on both tiers.
    from = 85/320; to = 185/320;
    switch (card) {
      case 'M1':
      case 'M4': {
        const draw = card === 'M4' ? .18 : .11;
        reach = tell ? .05*arc-draw*load : hit ? -draw*settle : -.025*settle;
        drop = tell ? -.07*load : hit ? -.06*settle : .065*arc;
        if (card === 'M4') cross = tell ? .09*load : hit ? -.08*settle : 0;
        break;
      }
      case 'M2': {
        // All three releases share ONE strike. Travel can be clipped, so
        // use the kit gap from the first release, not thirds of the phase.
        const gap = ticksOf(settingNumber('marksman.burst.gap_s'));
        const shot = Math.min(2, Math.floor(elapsed/gap));
        const recoil = 1-ease((elapsed-shot*gap)/(.62*gap));
        reach = tell ? -.095*load : hit ? .035-(.15+.025*shot)*recoil : .035*settle;
        drop = tell ? -.035*load : hit ? -.045*recoil : .055*arc;
        if (hit) cross = (shot === 1 ? .065 : -.035)*recoil;
        break;
      }
      case 'M3':
        reach = tell ? .075*arc : hit ? -.13*arc : -.04*settle;
        drop = tell ? .10*load : hit ? -.115*arc : .10*settle;
        break;
      default: return;
    }
  } else if (look === 'enemy_la2_wolfmother_thane') {
    // Upright skull standard becomes a horizontal hook at the belt.
    from = 65/320; to = 128/320;
    switch (card) {
      case 'W1': // The bark is the first recovery tick; no strike phase.
        reach = tell ? -.07*arc : .135*settle;
        drop = tell ? -.115*arc + .055*load : .055*settle;
        break;
      case 'W2':
        reach = tell ? -.115*load : hit ? -.105*settle : .04*settle;
        drop = tell ? -.12*load : hit ? -.105*settle : .05*arc;
        break;
      case 'W3':
        reach = tell ? -.085*load : hit ? .045+.11*arc : .045*settle;
        cross = tell ? -.11*load : hit ? -.11+.22*ease(t) : .11*settle;
        drop = tell ? .07*arc : hit ? .035*arc : .055*settle;
        break;
      case 'W4':
        reach = tell ? .08*load : hit ? .125-.055*ease(t*4) : .07*settle;
        drop = tell ? -.145*load : hit ? .10-.06*ease(t*4) : .04*settle;
        break;
      default: return;
    }
  } else return;
  const drive = Math.abs(w)*reach, sweep = w*cross;
  const thorn = look === 'enemy_la2_briar_huntmistress' && card === 'M2' && h > 0 &&
    ((tell && key.endsWith('_tell')) || (hit && key.endsWith('_strike')));
  const snap = hit && item.thornSnap !== undefined ? (now - item.thornSnap) / ticksOf(.3) : -1;
  const yank = snap < 0 ? 0 : 1 - .42*ease(snap);
  return {
    ...(thorn ? { pins: thornArms(tell, angle, w, h, rot, yank, key.startsWith('field-la2-dread/')) } : {}),
    from: -from*h, to: -to*h,
    dx: Math.cos(angle)*drive - Math.sin(angle)*sweep - Math.sin(rot)*h*drop,
    dy: Math.sin(angle)*drive + Math.cos(angle)*sweep + Math.cos(rot)*h*drop,
  };
}
