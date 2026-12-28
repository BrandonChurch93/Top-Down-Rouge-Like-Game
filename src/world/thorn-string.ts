import type { WorldSink } from '../contracts/world';
import { marksmanOwn, MARKSMAN_KEY } from '../sim/boss/marksman';
import { thornOwn, THORN_STAKES_KEY } from '../sim/boss/marksman-la2';
import type { State } from '../sim/contract/index';

/** Under the M2 warning. The fan's neutral preview is retired at recovery;
 * the real, passable string survives until flown() cuts it or the posts expire. */
export function thornString(state: Pick<State, 'boss' | 'clock'>, sink: Pick<WorldSink, 'add' | 'pointL'>): void {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.own[THORN_STAKES_KEY] || !fight.own[MARKSMAN_KEY]) return;
  const vine = thornOwn(fight);
  const now = state.clock.tick;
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
  for (const shot of marksmanOwn(fight).shots) {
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
