import type { WorldItem, WorldSink } from '../contracts/world';
import type { BossFight, Enemy } from '../sim/contract/index';
import type { SquareOwn } from '../sim/boss/warlord-la8';
import { stepHz } from '../sim/contract/ticks';
import { settingNumber } from '../data/settings';
import { cutting } from './marks/hole';
import { frameInfo } from './sheets/pack';

export const HOST_SQUARE = 'host_square';
const pillar = 'props-la8/pillar';

/** Split the jambs with the guards' release, not the later loose rings. */
export function hostBreak(fight: BossFight, now: number) {
  const square = fight.own['warlord.la8'] as unknown as SquareOwn | undefined;
  if (fight.stage !== 'fight' || !square?.place || square.formed || square.brokeAt === undefined) return null;
  const t = (now - square.brokeAt) / (.5 * stepHz());
  if (t < 0 || t >= 1) return null;
  return { look: HOST_SQUARE, ...square.place, size: settingNumber('hierarch.square_L') / 2,
    value: square.open, state: 'hostBreak', t };
}

/** Snapshot only the floor geometry. The standard can be well away from the Hierarch. */
export function hostSquare(fight: BossFight | null, now: number, enemies: readonly Enemy[] = []) {
  if (fight?.stage !== 'fight') return null;
  const square = fight.own['warlord.la8'] as unknown as SquareOwn | undefined;
  if (!square?.formed || !square.place || square.posts.length !== 6) return null;
  const { place: { x, y }, open, align } = square;
  const post = square.posts[0]!;
  const dx = post.x - x, dy = post.y - y;
  // The outward normal and tangent recover the half-side and post offset even
  // when the post has no guard yet. Missing guards never make additional doors.
  const size = dx * post.out.x + dy * post.out.y;
  const size2 = Math.abs(dx * post.out.y - dy * post.out.x);
  if (!(size > size2 && size2 > 0 && Number.isInteger(open) && open >= 0 && open < 4)) return null;
  const t = align && align.until > align.from
    ? Math.max(0, Math.min(1, (now - align.from) / (align.until - align.from))) : 0;
  let hostPosts = 0;
  for (const p of square.posts) {
    if (p.guard < 0 || !enemies.some(e => e.id === p.guard && !e.gone && e.contact && e.pos.x === p.x && e.pos.y === p.y)) continue;
    const side = p.out.y < 0 ? 0 : p.out.x > 0 ? 1 : p.out.y > 0 ? 2 : 3;
    const along = (p.y - y)*p.out.x - (p.x - x)*p.out.y;
    hostPosts |= 1 << (2*side + Number(along > 0));
  }
  return { look: HOST_SQUARE, x, y, size, size2, value: open, t, hostPosts };
}

/** A neutral floor inlay, below damage marks. Only the two jambs touch the open side. */
export function paintHostSquare(it: WorldItem, sink: WorldSink): void {
  const ink = 0x100e12, bronze = 0xc08136, gold = 0xffda83, enamel = 0x253045;
  const h = it.size;
  if (it.state === 'hostContact') {
    // Broken bronze edging at the live body's radius, not its future socket.
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const x = it.x + (h - .035) * Math.cos(a), y = it.y + (h - .035) * Math.sin(a);
      sink.add('box', x, y, .084, h, a, ink, 1);
      sink.add('box', x, y, .042, .8*h, a, gold, 1);
    }
    return;
  }
  for (let side = 0; side < 4; side++) {
    const angle = side * Math.PI / 2;
    const c = Math.cos(angle), s = Math.sin(angle);
    const x = it.x + h * s, y = it.y - h * c;
    // Local +u runs clockwise; +v points inward.
    function lay(shape: 'box' | 'tri' | 'disc' | 'diamond', u: number, v: number,
      width: number, height: number, colour: number, turn = 0): void {
      sink.add(shape, x + u*c - v*s, y + u*s + v*c, width, height, angle + turn, colour, 1);
    }
    // A single marble post at each corner, capital facing out. Keep its
    // full footprint clear of the breach, including as the post tips away.
    function jamb(u: number, v: number, height: number, turn = 0): boolean {
      const art = frameInfo(pillar);
      if (!art) return false;
      const width = height * art.w / art.h;
      const cx = x + u*c - v*s, cy = y + u*s + v*c;
      if (cutting(sink, cx, cy, Math.hypot(width, height) / 2)) return false;
      sink.picture(pillar, cx, cy, width, height, angle + turn, 0xffffff, 1, .5, .5);
      return true;
    }
    if (it.state === 'hostBreak') {
      if (side !== it.value) continue;
      // Split the two jambs outwards. Never leave a rail after the guards release.
      const d = .14 + .36 * it.t;
      for (const k of [-1, 1]) {
        const u = k * (h + d);
        if (!jamb(u, .12, .43, k * .6)) {
          lay('box', u, .12, .14, .43, ink, k * .6);
          lay('box', u, .12, .07, .38, gold, k * .6);
        }
        lay('diamond', u + k*d, -.22, .26, .21, ink);
        lay('diamond', u + k*d, -.22, .17, .13, gold);
      }
      continue;
    }
    if (side === it.value) {
      for (const u of [-h, h]) {
        if (!jamb(u, -.2, .52)) {
          lay('box', u, -0.13, 0.15, 0.38, ink);
          lay('box', u, -0.13, 0.075, 0.32, bronze);
          lay('diamond', u, -0.31, 0.42, 0.33, ink);
          lay('diamond', u, -0.31, 0.26, 0.21, gold);
        }
        const lip = u * .72;
        lay('tri', lip, -.23, .34, .38, ink, Math.PI/2);
        lay('tri', lip, -.23, .21, .23, gold, Math.PI/2);
      }
      continue;
    }
    lay('box', 0, 0, 2*h, 0.12, ink);
    lay('box', 0, 0, 2*h, 0.055, bronze);
    for (const u of [-it.size2, it.size2]) {
      // An empty socket still sits on a closed rail. Only the missing rail is a door.
      if (!((it.hostPosts ?? 0) & (1 << (2*side + Number(u > 0))))) {
        lay('diamond', u, 0, .35, .26, ink);
        lay('disc', u, 0, .065, .065, bronze);
        continue;
      }
      // A kite shield points out of the square, away from the entrance.
      lay('tri', u, -0.13, 0.38, 0.55, ink, -Math.PI/2);
      lay('box', u, 0.1, 0.55, 0.25, ink);
      lay('tri', u, -0.1, 0.29, 0.43, bronze, -Math.PI/2);
      lay('box', u, 0.095, 0.43, 0.17, bronze);
      lay('diamond', u, -0.015, 0.51, 0.34, enamel);
      lay('disc', u, 0, 0.065, 0.065, gold);
    }
    // The astrolabe's rings draw together before the chime. The old door
    // stays open until the sim actually turns, including a blocked alignment.
    if (it.t > 0) for (const k of [-1, 0, 1]) {
      const u = k * (0.33 - 0.23 * it.t);
      lay('box', u, 0, 0.105, 0.31, ink);
      lay('box', u, 0, 0.055, 0.235, gold);
    }
  }
}
