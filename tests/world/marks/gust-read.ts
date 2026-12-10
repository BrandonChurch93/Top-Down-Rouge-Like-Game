// What of a gust's picture HANGS behind its front, read from the parts as they are laid (the lead's ruling of
// Dec 5, 2026, 8:54 AM MT: gust-hang.test.ts). The tests of the FRONT (gust.test.ts, gust-wisps.test.ts: the
// card's words "its front of separated puffs is 0.4 L deep") ask the front's litter alone; this tells the two
// apart by where the parts lie, with no word from the painter.
import { GUST, landDust } from '../../../src/world/marks/numbers';
import type { Part } from './raster';

const HAIR = 1e-6;

/**
 * The parts that hang: every part of dust that reaches behind the band's back, and the head of each such
 * tail (a puff is a tail its whole length and a head at its leading end, one way both: numbers.ts, `headOf`;
 * the head of a puff that has only just left the band still lies in the band's depth).
 */
export function hanging(parts: readonly Part[], at: { x: number; y: number }, front: number, deep: number): Set<Part> {
  const dust = landDust('LA1').dust;
  const out = new Set<Part>();
  for (const p of parts) {
    if (p.shape !== 'disc' || p.colour !== dust) continue;
    if (Math.hypot(p.x - at.x, p.y - at.y) - Math.max(p.sx, p.sy) < front - deep - HAIR) out.add(p);
  }
  for (const tail of [...out]) {
    const head = tail.sx * GUST.headOf;
    const hx = tail.x + Math.cos(tail.rot) * (tail.sx - head), hy = tail.y + Math.sin(tail.rot) * (tail.sx - head);
    for (const p of parts) {
      if (p.shape === 'disc' && p.colour === dust && p.rot === tail.rot && Math.abs(p.sx - head) < HAIR && Math.hypot(p.x - hx, p.y - hy) < HAIR) out.add(p);
    }
  }
  return out;
}

/** The front's litter: the picture less what hangs. */
export function frontOf(parts: readonly Part[], at: { x: number; y: number }, front: number, deep: number): Part[] {
  const hung = hanging(parts, at, front, deep);
  return parts.filter((p) => !hung.has(p));
}
