import type { PictureBend } from '../../contracts/world';
import { kitNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

// The primary 320×223 owl grips the branch either side of (175,191).
// During launch the body waits one perch inset from the rim while the
// live strip grows from the rim itself. Put the grip on that strip.
export function hollowmoonDive(aim: number, elapsed: number, duration: number,
  w: number, h: number, rot: number): PictureBend {
  const pace = settingNumber('skylord.swoop.pace_L_per_s') / ticksOf(1);
  const depth = kitNumber('S1', 'Strike', 'leading_L');
  const inset = Math.min(kitNumber('S1', 'Recovery', 'inside_L'), pace * duration / 2);
  const front = pace * (elapsed + 1);
  const behind = Math.min(0, front - Math.min(depth, front)/2 - inset);
  const t = elapsed / duration;
  const sweep = .45 + .55 * Math.sin(Math.PI * t);
  const gripX = (175/320 - .5)*w, gripY = (191/223 - 1)*h;
  const dx = behind * Math.cos(aim - rot) - gripX;
  const dy = behind * Math.sin(aim - rot) - gripY;
  // Sweep the long primaries down from the elbow. The short tail below
  // the trailing edge and both talons stay out of the wing stroke.
  const cols = [0, 36, 80, 116, 150, 175, 200, 252, 320];
  const points = [0, 59, 106, 142, 173, 191, 223].flatMap(row => cols.map(col => {
    const wing = ease((192 - col)/152) * (1 - ease((row - 55)/130));
    const down = sweep * wing * (1 - col/192);
    const v = row/223, u = col/320;
    return { u, v, du: dx/w + .05*down, dv: dy/h + .30*down };
  }));
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: cols.length, points } };
}
