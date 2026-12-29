import type { PictureBend, WorldSink } from '../contracts/world';
import { marksmanOwn, MARKSMAN_KEY } from '../sim/boss/marksman';
import { thornOwn, THORN_STAKES_KEY } from '../sim/boss/marksman-la2';
import type { BossFight, State, Vec } from '../sim/contract/index';

/** Only the raised, uncut vine pulls on the bow. The solid posts outlive it. */
export function thornTie(fight: BossFight, now: number): Vec | undefined {
  if (fight.stage !== 'fight' || !fight.own[THORN_STAKES_KEY]) return;
  const vine = thornOwn(fight);
  const [a, b] = vine.stakes;
  if (vine.tether && now < vine.until && a && b) return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/** Upper limb on the foot-anchored 199x320 cuts, above the bend's full-motion row.
 * Leave gaps in the slack thread so it cannot read as another straight shot. */
export function bowThread(tie: Vec, sink: Pick<WorldSink, 'add' | 'pointL'>, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const u = ((key.endsWith('_strike') ? 119 : key.endsWith('_tell') ? 144 : 148) / 199 - .5) * w;
  const v = -h * .98;
  const ax = x + u * Math.cos(rot) - v * Math.sin(rot) + (bend?.dx ?? 0);
  const ay = y + u * Math.sin(rot) + v * Math.cos(rot) + (bend?.dy ?? 0);
  const dx = tie.x - ax, dy = tie.y - ay;
  const length = Math.hypot(dx, dy);
  const count = Math.ceil(length / .34), sag = Math.min(.62, length * .13);
  const width = Math.max(.024, sink.pointL ?? 0);
  for (let i = 0; i < count; i++) {
    const t = (i + .5) / count;
    const slope = dy + 4 * sag * (1 - 2 * t);
    sink.add('box', ax + t * dx, ay + t * dy + 4 * sag * t * (1 - t),
      .68 * Math.hypot(dx, slope) / count, width, Math.atan2(slope, dx), 0xe0e6b1, .78);
  }
}

/** Under the M2 warning. The fan's neutral preview is retired at recovery;
 * the real, passable string survives until flown() cuts it or the posts expire. */
export function thornString(state: Pick<State, 'boss' | 'clock'>, sink: Pick<WorldSink, 'add' | 'pointL' | 'picture'>): void {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.own[THORN_STAKES_KEY] || !fight.own[MARKSMAN_KEY]) return;
  const vine = thornOwn(fight);
  const now = state.clock.tick;
  // The reserved outer darts may miss. Show the two future roots from lock,
  // not a solid post or a taut string until both darts have actually missed.
  const loop = marksmanOwn(fight);
  if (vine.reserved && loop.attack === 'fan') {
    for (const mark of loop.neutral) {
      if (mark.kind !== 'circle') continue;
      sink.add('disc', mark.x, mark.y, mark.r, mark.r, 0, 0x23251e, .86);
      sink.add('disc', mark.x, mark.y, mark.r * .8, mark.r * .8, 0, 0xdde8a8, .9);
      sink.picture('floor-la2/growth_7', mark.x, mark.y, mark.r * 2.6, mark.r * 2.2, 0, 0xffffff, 1, .5, .8);
    }
    return;
  }
  if (!vine.tether || now >= vine.until) return;
  const [a, b] = vine.stakes;
  if (!a || !b) return;
  const dx = b.x - a.x, dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  if (!(length > 0)) return;
  const angle = Math.atan2(dy, dx);
  const width = Math.min(0.10, Math.max(0.065, 3 * (sink.pointL ?? 0)));
  const ink = 0x23251e;
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  sink.add('box', mx, my, length, width, angle, ink, 1);
  sink.add('box', mx, my, length, width * 0.48, angle, 0xc6d698, 1);

  // marksman-la2.crosses: touching an end counts, collinear travel does not.
  // Tick expires the posts BEFORE clocks delivers shots; even a spent hit
  // still gets delivered at endAt. Use neither the rider nor the moving dart.
  let first = vine.until;
  let along = 0, span = 0, across = 0;
  for (const shot of loop.shots) {
    if (shot.attack !== 'burst' || shot.endAt <= now || shot.endAt >= first) continue;
    const u = dx * (shot.y0 - a.y) - dy * (shot.x0 - a.x);
    const v = dx * (shot.y1 - a.y) - dy * (shot.x1 - a.x);
    const sx = shot.x1 - shot.x0, sy = shot.y1 - shot.y0;
    const p = sx * (a.y - shot.y0) - sy * (a.x - shot.x0);
    const q = sx * (b.y - shot.y0) - sy * (b.x - shot.x0);
    if (u * v > 0 || p * q > 0 || p === q) continue;
    first = shot.endAt;
    along = p / (p - q);
    span = shot.wideL / 2;
    across = Math.atan2(sy, sx) + Math.PI / 2;
  }
  if (first === vine.until) return;
  // Two broken collars around the exact crossing, clear of the shot's
  // central stripe. Leave the actual line and its full run to its painter.
  const x = a.x + along * dx, y = a.y + along * dy;
  const r = span + 2.2 * width;
  for (const turn of [across, across + Math.PI]) {
    sink.add('sector', x, y, r, r, turn, ink, 1, 0.81, 1 - 1.5 * width / r);
    const lip = r - width * 0.36;
    sink.add('sector', x, y, lip, lip, turn, 0xffdfa0, 1, 0.72, 1 - 0.78 * width / lip);
  }
}
