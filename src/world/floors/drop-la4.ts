import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';

// PR4's first fluted section ends at the collar. Seat the broken face
// over that cut; its radial split turns with the distance rolled.
export function rocDrum(sink: WorldSink, x: number, y: number, along: number, across: number,
  angle: number, spin: number, alpha: number): boolean {
  const key = 'props-la4/roc_drum';
  if (!frameInfo(key)) return false;
  const c = Math.cos(angle), s = Math.sin(angle);
  sink.picture(key, x - .15*along*c, y - .15*along*s, 1.7*along, 2*across, angle, 0xffffff, alpha, .5, .5);
  const u = x + .7*along*c, v = y + .7*along*s;
  const face = (width: number, height: number, colour: number) =>
    sink.add('disc', u, v, width*along, height*across, angle, colour, alpha);
  face(.3, .97, ink);
  face(.245, .88, sun);
  face(.19, .73, shade);
  face(.15, .63, stone);
  const dx = .22*along*Math.cos(spin), dy = .8*across*Math.sin(spin);
  sink.add('box', u + (dx*c - dy*s)/2, v + (dx*s + dy*c)/2,
    Math.hypot(dx, dy), .09*Math.min(along, across), angle + Math.atan2(dy, dx), ink, alpha);
  return true;
}

// Keep the four stone values of paintRocRoll through both handoffs.
const ink = 0x302323, shade = 0x85583a, stone = 0xd19c62, sun = 0xf3cf92;
const fragments = [
  [-.53, .12, .58, -.23], [.34, -.42, .54, .29], [-.32, -.48, .34, -.47],
  [.54, .28, .46, .42], [-.14, .56, .39, -.12], [.79, -.19, .22, -.56],
] as const;

export function dropLA4(sink: WorldSink, x: number, y: number, r: number,
  phase: 'fall'|'rest'|'spent'|'shattered', t: number, alpha: number, cracked: boolean): void {
  if (!(r > 0 && alpha > 0) || !Number.isFinite(x + y + r + t + alpha)) return;
  const p = Math.min(1, Math.max(0, t));
  const part = (shape: 'box'|'disc'|'tri', u: number, v: number, w: number, h: number,
    colour: number, angle = 0) =>
    sink.add(shape, x + u*r, y + v*r, w*r, h*r, angle, colour, alpha);

  if (phase === 'spent' || phase === 'shattered') {
    // The blocker is already gone. Leave the centre open even on the
    // first debris frame; a broken drum kicks farther than a timed slump.
    const broken = phase === 'shattered';
    const spread = .86 + (broken ? .58 : .16)*p*(2-p);
    for (const [u, v, size, tilt] of fragments) {
      const a = u*spread, b = v*spread - (broken ? .88 : .18)*p*(1-p)*size;
      const turn = tilt * (1 + (broken ? 2 : .5)*p);
      const h = size * (.65 - .29*p);
      part('box', a, b, size, h, ink, turn);
      part('box', a, b - .07*h, .84*size, .69*h, shade, turn);
      part('tri', a, b - .24*h, .92*size, .63*h, stone, turn);
      part('box', a, b - .31*h, .53*size, .12*h, sun, turn);
    }
    return;
  }

  const split = (a: number, b: number, c: number, d: number) =>
    part('box', (a+c)/2, (b+d)/2, Math.hypot(c-a, d-b)+.035, .075, ink, Math.atan2(d-b, c-a));
  if (rocDrum(sink, x, y, r, r, phase === 'fall' ? -.2*(1-p) : 0, 2.1, alpha)) {
    if (cracked) {
      split(-.36, -.89, .09, -.23);
      split(.09, -.23, -.27, .12);
      split(-.27, .12, .05, .87);
      split(.09, -.23, .46, -.34);
    }
    return;
  }

  // The caller already carries the centre through the fall. Show more
  // of the fluted side in the air and the round broken cap when stopped.
  const seat = phase === 'rest' ? 1 : .32*p;
  const rise = .68 - .36*seat, depth = 1 - rise;
  part('disc', 0, rise, 1, depth, ink);
  part('box', 0, 0, 2, 2*rise, ink);
  part('disc', 0, rise, .91, .83*depth, shade);
  part('box', 0, 0, 1.82, 2*rise, shade);
  for (const u of [-.79, -.45, 0, .45, .79]) {
    const face = Math.sqrt(1-u*u);
    const v = .78*depth*face;
    part('box', u, v, .33*face, 2*rise, stone);
    part('box', u-.115*face, v, .07*face, 2*rise, sun);
  }
  part('disc', 0, -rise, 1, depth, ink);
  part('disc', 0, -rise, .91, .86*depth, sun);
  part('disc', 0, -rise, .69, .64*depth, shade);
  part('disc', .035, -rise + .058*depth, .60, .52*depth, stone);
  if (!cracked) return;

  // A single split travels over the lip and down the front flute.
  const lip = depth - rise;
  split(-.54, -rise - .64*depth, .12, -rise);
  split(.12, -rise, -.19, -rise + .38*depth);
  split(-.19, -rise + .38*depth, .15, lip);
  split(.15, lip, .03, .86);
  split(.12, -rise, .53, -rise - .16*depth);
}
