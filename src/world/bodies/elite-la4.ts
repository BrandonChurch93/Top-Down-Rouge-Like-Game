import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const INK = 0x201621, BRONZE = 0xce7d37, GOLD = 0xffcf62, LIGHT = 0xfff4bf;

export function eliteLA4(it: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  const bug = it.look === 'enemy_la4_obsidian_scarab_guard';
  if (!bug && it.look !== 'enemy_la4_sun_priestess') return;
  if (it.deadAt !== undefined || it.flags & (FLAG.leaving | FLAG.stunned | FLAG.untargetable)
    || it.stateSince === undefined || it.until === undefined) return;
  const tell = it.state === 'tell' && key.endsWith('_tell');
  const standing = it.state === 'tell' && key === 'field-la4/enemy_la4_obsidian_scarab_guard';
  const strike = key.endsWith('_strike');
  const t = it.flags & FLAG.reduceMotion ? 1 : Math.min(1, Math.max(0,
    ((sink.now ?? it.stateSince) - it.stateSince) / Math.max(1, it.until - it.stateSince)));
  // Local attachment points on the foot-anchored cuts. Only the orb's
  // refraction follows the world aim; the hand stays on the mirrored art.
  const face = Math.sign(w), scale = Math.max(Math.abs(w), h);
  const c = Math.cos(rot), s = Math.sin(rot);
  const part = (shape: 'diamond' | 'disc' | 'box', u: number, v: number,
    width: number, height: number, tilt: number, colour: number) => {
    const dx = (u - .5) * w, dy = (v - 1) * h;
    sink.add(shape, x + c * dx - s * dy, y + s * dx + c * dy,
      width * scale, height * scale, rot + face * tilt, colour, 1);
  };
  if (bug) {
    const charge = it.card === 'Obsidian Lance-Charge, Obsidian Scarab-Guard';
    if (!charge && it.card !== 'Horn-Toss Fissure, Obsidian Scarab-Guard') return;
    if (it.state === 'recover') {
      // Both recoveries expose the bronze joints under the rear wing-case.
      // The hinge sits lower and farther forward on the braced strike cut.
      const hinge = strike ? .315 : .255;
      const lift = it.flags & FLAG.reduceMotion ? 1 : Math.min(1, t * 6, (1 - t) * 4);
      for (let i = 0; i < 3; i++) {
        const u = hinge - .064 - i * .047;
        const v = (strike ? .445 : .39) - i * .035 - lift * .04;
        const span = .09 + lift * .048 - i * .015;
        part('diamond', u, v, span, .083, -1.08, INK);
        part('diamond', u, v, span * .79, .056, -1.08, BRONZE);
        part('diamond', u, v - .02, span * .47, .027, -1.08, GOLD);
      }
    }
    if (tell || standing || (charge && it.state === 'recover')) {
      // Lance loads the dorsal seam; Fissure loads the forehead instead.
      // Only the lance keeps its armoured brow after impact.
      const back = (tell || standing) && charge;
      const u = standing ? (back ? 112 : 182) / 320 : back ? .38 : strike ? .63 : .55;
      const v = standing ? (back ? 52 : 63) / 171 : back ? .23 : strike ? .51 : tell ? .42 : .36;
      // The resting shell seam and horn root ride the upper body's lean.
      if (standing && bend && bend.from !== bend.to) {
        const k = Math.max(0, Math.min(1, ((v - 1) * h - bend.from) / (bend.to - bend.from)));
        x += k * bend.dx;
        y += k * bend.dy;
      }
      const a = back ? -.64 : .82;
      const span = back ? .21 : .135;
      part('diamond', u, v, span, .079, a, INK);
      part('diamond', u, v, span * .84, .054, a, 0x218b89);
      part('diamond', u, v, span * (.36 + .36 * t), .029, a, 0x92fff1);
    } else if (!charge && it.state === 'strike' && strike && t >= .5 && t < .75) {
      // At the peak the throat is visible, but the guard is still up.
      part('diamond', .67, .67, .14, .045, -.36, INK);
      part('diamond', .67, .67, .112, .028, -.36, BRONZE);
    } else if (!charge && it.state === 'recover') {
      // Cross-cut bronze throat below the horn, never a second ground mark.
      const u = strike ? .67 : .59, v = strike ? .67 : .575;
      for (let i = 0; i < 3; i++) {
        const span = (.14 - i * .023) * (1 - .23 * t);
        part('diamond', u - i * .007, v + i * .046, span, .045, -.36, INK);
        part('diamond', u - i * .007, v + i * .046, span * .8, .028, -.36, i ? BRONZE : GOLD);
      }
    }
    return;
  }
  const resting = it.state === 'tell' && key === 'field-la4/enemy_la4_sun_priestess';
  if (!tell && !resting) return;
  // Before the casting cut arrives, the wheel sits farther right and
  // the palm holds the orb a full 34 rows below its raised position.
  if (resting && bend && bend.from !== bend.to) {
    const line = it.card === 'Solar Standard, Sun-Priestess' ? 49 : 105;
    const k = Math.max(0, Math.min(1, ((line/320 - 1) * h - bend.from) / (bend.to - bend.from)));
    x += k * bend.dx;
    y += k * bend.dy;
  }
  if (it.card === 'Solar Standard, Sun-Priestess') {
    // The veteran finial sits higher and is much smaller than the sun wheel.
    const veteran = key.startsWith('field-la4-veteran/');
    const u = (resting ? 117 : veteran ? 105 : 108) / 252, v = (resting ? 49 : veteran ? 25 : 47) / 320;
    const r = (veteran ? .041 : .073) * (.68 + .32 * t);
    for (const a of [0, Math.PI / 2]) {
      part('diamond', u, v, r * 2.7, r * .7, a, INK);
      part('diamond', u, v, r * 2.3, r * .48, a, GOLD);
    }
    part('disc', u, v, r * .26, r * .26, 0, LIGHT);
  } else if (it.card === 'Sunburst Split-Orb, Sun-Priestess') {
    // One held orb only. The separate split can be cancelled by cover.
    const hand = bend?.pins?.points.find(p => p.u === 1 && p.v === 0);
    const u = resting ? 229 / 252 : 227 / 252 + (hand?.du ?? 0);
    const v = resting ? 105 / 320 : 71 / 320 + (hand?.dv ?? 0), r = .026 + .019 * t;
    if (!resting) {
      x += bend?.dx ?? 0;
      y += bend?.dy ?? 0;
    }
    part('disc', u, v, r, r, 0, INK);
    part('disc', u, v, r * .85, r * .85, 0, 0xec204c);
    part('diamond', u, v, r * 2, r * .9, (it.angle - rot) * face, 0xffdebb);
  }
}
