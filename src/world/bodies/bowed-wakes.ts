import type { PictureBend, WorldItem } from '../../contracts/world';
import { enemyCardNumber, lordNumber } from '../../data/index';
import { lineNumber, stepHz } from './plan';

const base = 'field-la3/enemy_la3_the_drowned_baron_phase2';
const heading = 'B4. Undertow Mooring, The Drowned Baron';
const depth = enemyCardNumber(heading, 'Strike', 'deep_L');
const stride = lordNumber(heading, 'pace_L') / lordNumber(heading, 'pace_s') / stepHz();
const drain = lineNumber('lord_recovery_key_2_pct') / 100;
const stand = lineNumber('lord_recovery_key_3_pct') / 100;
function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

// The crowned grille sits at x=198 on the 320 x 223 tell. As the
// shoulders sink, keep it clear of the raised fist and dark cape.
// The flukes, torque and foot stay on the original row bend.
function exposedCrown(sink: number): PictureBend['pins'] {
  const points = [];
  for (const v of [0, .10, .19, .32, .45, 1]) {
    for (const u of [0, .47, .58, .66, .73, 1]) {
      const head = (u === .58 || u === .66) ? sink : 0;
      const lift = v <= .10 ? .12 : v === .19 ? .055 : v === .32 ? .018 : 0;
      points.push({ u, v, du: (u === .58 ? -.032 : .012) * head * lift / .12, dv: -lift * head });
    }
  }
  return { columns: 6, points };
}

// lordBendLA3 supplies the live act interval, including the later rim cutoff.
export function bowedWakes(item: WorldItem, key: string, w: number, h: number, rot: number,
  t: number, span: number): PictureBend | undefined {
  if (item.picture !== 2 || item.heldSince !== undefined || item.pale !== undefined) return;
  const p = t / span;
  let side: number, down: number, top = .65;
  let pins: PictureBend['pins'];
  if (item.state === 'tell' && key === base + '_tell') {
    // Set the iron, sink to the hips, leave the grille up and torque.
    down = .07 * ease(p / .2) + .13 * ease((p - .2) / .25) + .08 * ease((p - .45) / .22);
    side = -.1 * ease((p - .72) / .2);
    pins = exposedCrown(ease((p - .2) / .47));
  } else if (item.state === 'strike' && key === base + '_strike') {
    // The strike flukes span rows 97–181 of 223. Pull there first, then
    // surface the shoulders as the back of the live front clears the foot.
    // A wall shortens travel, not the launch speed (baron.ts: strike).
    const rise = ease((t + 1) * stride / depth);
    const fall = ease(1 - (span - t - 1) * stride / depth);
    top = .33 + .32 * rise;
    side = .1 - .145 * rise + .045 * fall;
    down = .04 - .17 * rise + .11 * fall;
  } else if (item.state === 'recovery' && (key === base + '_strike' || key === base)) {
    // The field retains the release cut briefly. The last wake has gone:
    // uncurl the hand, drain the cape and settle without a second launch.
    const slack = ease(p / drain), planted = ease((p - drain) / (stand - drain));
    side = -.055 * (slack - planted);
    down = -.02 + .095 * slack - .075 * planted;
  } else return;
  const x = side * Math.sign(w), c = Math.cos(rot), s = Math.sin(rot);
  return { ...(pins ? { pins } : {}), from: -.055 * h, to: -top * h,
    dx: h * (x * c - down * s), dy: h * (x * s + down * c) };
}
