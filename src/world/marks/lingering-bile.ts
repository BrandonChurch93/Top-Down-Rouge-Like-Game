import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { flashes, REDUCE_MOTION_BIT } from './numbers';

export const BILE = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
const INK = 0x212711, OLIVE = 0x859927, FOAM = 0xd3df76;
const pool = 'floor-la3/pool_1';

/** Take over the neutral patch only after cutoff: no stripes, rim or timer. */
export function bileFade(it: WorldItem, sink: WorldSink): boolean {
  if (it.kind !== 'warning' || it.card !== BILE || it.mark !== 'patch' || it.keptUntil === undefined) return false;
  const { endAt, keptUntil, x, y, size: r } = it;
  const now = sink.now;
  if (now === undefined || endAt === undefined || now < endAt || now >= keptUntil || !(r > 0)) return true;
  const p = (now - endAt) / (keptUntil - endAt);
  const quiet = it.flags & REDUCE_MOTION_BIT || !flashes(sink.flashing);
  const key = quiet ? 2 : Math.floor(p * 3);
  // Pop the two largest bubbles, lower the surface, leave only dark wet ground.
  sink.add('disc', x, y + .08*r, .55*r, (.28 - .07*key)*r, 0, INK, .62*(1-p));
  if (key < 2) sink.add('disc', x, y + .05*r, .46*r, (.18 - .08*key)*r, 0, OLIVE, .56*(1-p));
  if (key === 0 && it.state === 'bileBreak') {
    // Split the existing foam toward the hoof that spent the pool.
    const u = Math.cos(it.angle) * r, v = Math.sin(it.angle) * r;
    const lift = .42 + .36 * p;
    sink.add('disc', x + u*lift - v*.14, y + v*lift + u*.14, .15*r, .06*r, it.angle + 1.25, FOAM, .9);
    sink.add('disc', x + u*lift + v*.18, y + v*lift - u*.18, .1*r, .045*r, it.angle - 1.15, FOAM, .85);
  } else if (key === 0) {
    sink.add('disc', x - .28*r, y - .08*r, .12*r, .045*r, 0, FOAM, .7);
    sink.add('disc', x + .05*r, y - .2*r, .18*r, .06*r, 0, FOAM, .7);
  }
  return true;
}

/** Only the liquid. The parent owns the inward tell, live stripes, timer and wall cuts. */
export function lingeringBile(it: WorldItem, sink: WorldSink): void {
  if (it.kind !== 'hazard' || it.card !== BILE || it.mark !== 'patch' || it.line || it.edges
    || it.seen === 'spent' || (it.form !== 'tell' && it.form !== 'live')) return;
  const { x, y, size: r, liveAt, endAt } = it;
  const now = sink.now ?? liveAt ?? 0;
  if (!(r > 0) || !Number.isFinite(x + y + r) || (endAt !== undefined && now >= endAt)) return;
  const still = (it.flags & REDUCE_MOTION_BIT) !== 0 || !flashes(sink.flashing);
  const oval = (u: number, v: number, w: number, h: number, colour: number, alpha = 1): void =>
    sink.add('disc', x + u * r, y + v * r, w * r, h * r, 0, colour, alpha);
  const bead = (u: number, v: number, radius: number): void => {
    oval(u, v, radius, radius, INK);
    oval(u, v, radius * .76, radius * .76, OLIVE);
    oval(u - radius * .23, v - radius * .28, radius * .33, radius * .29, FOAM);
  };

  if (it.form === 'tell') {
    // Leave the floor visible between the landing flecks until the pool actually hurts.
    const key = still ? 1 : it.t < 1 / 3 ? 0 : it.t < 2 / 3 ? 1 : 2;
    const drop = -.31 + key * .19;
    oval(0, .23, .21 + .09 * key, .075 + .02 * key, INK, .65);
    oval(0, drop - .2, .075, .14, INK);
    bead(0, drop, .19);
    bead(-.31 - key * .07, .08 - .09 * key, .09);
    bead(.32 + key * .05, .04 - .13 * key, .11);
    return;
  }

  // Keep even the corners of the Mire wash inside the inner two thirds.
  // At a wall only the original lobes can take the same cut as the stripes.
  const width = 1.14 * r, height = .68 * r;
  if (frameInfo(pool) && !cutting(sink, x, y, Math.hypot(width, height) / 2)) {
    sink.picture(pool, x, y, width, height, 0, 0xe0ff59, .86, .5, .5);
  } else {
    oval(-.07, .09, .55, .32, INK, .68);
    oval(.29, -.08, .29, .24, INK, .68);
    oval(-.07, .05, .5, .27, OLIVE, .8);
    oval(.28, -.09, .25, .2, OLIVE, .8);
  }
  const age = !still && liveAt !== undefined && endAt !== undefined && endAt > liveAt
    ? Math.max(0, (now - liveAt) / (endAt - liveAt)) : 0;
  const lift = Math.sin(age * Math.PI * 6);
  bead(-.28, -.06 - lift * .08, .15);
  bead(.05, -.21 + lift * .09, .21);
  bead(.3, .05 - lift * .04, .105);
}
