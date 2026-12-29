import type { WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { frameInfo } from './sheets/pack';
import { settingNumber } from '../data/settings';
import { kitCardNumber } from '../data/kit-cards';
import { sprayOwn, VENOM_SPRAY_KEY } from '../sim/boss/breaker-la4';
import type { State } from '../sim/contract/index';

type Ink = Pick<WorldSink, 'add'> & Pick<PictureSink, 'part'>;
const black = 0x19141a;
const scorpion = 'field-la4/enemy_la4_giant_dune_scorpion';

// EN24-3: bone hook buried at the lock, gold socket and swelling crimson sac.
function pin(sink: Ink, x: number, y: number, fill: number): void {
  const art = sink.part && frameInfo(scorpion);
  if (sink.part && art && art.w === 320 && art.h === 243) {
    // EN24-3's gold hook alone. Pivot at the point (175,70), so the
    // socket above it swells without moving the origin of the eight rays.
    const px = .007 + .0012 * fill;
    sink.part(scorpion, x, y, art.w*px, art.h*px, .68, 0xffffff, 1,
      175/art.w, 70/art.h, false, x - 51*px, y - 49*px, x + 5*px, y + 2*px);
    const cy = y - 37*px, sac = .062 + .061 * fill;
    sink.add('disc', x, cy, sac, .87*sac, 0, 0xb10932, 1);
    sink.add('disc', x - .12*sac, cy - .12*sac, .76*sac, .61*sac, 0, 0xff2044, 1);
    sink.add('disc', x - .36*sac, cy - .42*sac, .32*sac, .16*sac, -.5, 0xffdfb7, 1);
    return;
  }
  const r = .14 + .07 * fill;
  sink.add('tri', x, y - .13, .32, .22, Math.PI / 2, black, 1);
  sink.add('tri', x, y - .14, .25, .13, Math.PI / 2, 0xffdf9a, 1);
  sink.add('disc', x, y - .32, r + .06, r + .06, 0, black, 1);
  sink.add('disc', x, y - .32, r + .03, r + .03, 0, 0xcc923c, 1);
  sink.add('disc', x, y - .34, r, r, 0, 0xb10932, 1);
  sink.add('disc', x - r * .17, y - .34 - r * .18, r * .74, r * .68, 0, 0xff2044, 1);
  sink.add('disc', x - r * .36, y - .34 - r * .45, r * .33, r * .16, -.5, 0xffdfb7, 1);
}

// A gold horseshoe, not a second danger stripe. Leave the gap itself unfilled.
function hoof(sink: Ink, x: number, y: number, angle: number): void {
  sink.add('sector', x, y, .25, .25, angle, black, 1, 2.36, .32);
  sink.add('sector', x, y, .21, .21, angle, 0xffdf8c, 1, 2.18, .56);
}

export function venomTail(state: State, hazardId: number, sink: Ink): void {
  const fight = state.boss;
  if (!fight?.ring || fight.stage !== 'fight' || !fight.own[VENOM_SPRAY_KEY]) return;
  const spray = sprayOwn(fight);
  const tick = state.clock.tick;
  // B2 hurts before the rays exist. Keep the same pin through the handoff,
  // even when the wall clips the landing ring to a crescent.
  if (!spray.lines.length) {
    if (!spray.pinned) return;
    const hit = state.hazards.find(h => h.id === hazardId);
    if (hit?.ownerId === fight.enemyId && hit.phase === 'live' && hit.shape.kind === 'circle'
      && hit.shape.x === spray.x && hit.shape.y === spray.y) pin(sink, spray.x, spray.y, 0);
    return;
  }
  if (tick < spray.from || tick >= spray.endAt
    || spray.lines[0] !== hazardId) return;
  const boss = state.enemies.find(e => e.id === fight.enemyId && !e.gone);
  if (!boss) return;
  // The longer first tell leaves live bolts after a plain unpin. Only
  // the hook leaves with the tail; the hoof gaps belong to the bolts.
  if (spray.pinned && !spray.wrench)
    pin(sink, spray.x, spray.y, Math.min(1, (tick - spray.from) / (spray.liveAt - spray.from)));

  // Bisect adjacent locked rays, never a new direction inferred from the rider.
  // The wedge behind the body needs a longer ride than the two beside it.
  const clear = settingNumber('scorpion.spray_clear_from_L');
  const flank = settingNumber('scorpion.spray_flank_within_L');
  const rider = settingNumber('rider_body_radius_L');
  const rays = spray.lines.map(id => state.hazards.find(h => h.id === id)?.shape);
  // The last and first rays straddle the original body centre. Rebuild
  // that flank from B2's front-edge offset so walking cannot drag the gaps.
  const first = rays[0], last = rays[rays.length - 1];
  if (first?.kind !== 'capsule' || last?.kind !== 'capsule') return;
  const back = Math.atan2(first.y1 + last.y1 - 2 * spray.y, first.x1 + last.x1 - 2 * spray.x);
  const reach = boss.radius + kitCardNumber('B2', 'Tell', 'centredInFront_L');
  const bx = spray.x + reach * Math.cos(back), by = spray.y + reach * Math.sin(back);
  for (let i = 0; i < rays.length; i++) {
    const a = rays[i], b = rays[(i + 1) % rays.length];
    if (a?.kind !== 'capsule' || b?.kind !== 'capsule') continue;
    const angle = Math.atan2(a.y1 + b.y1 - 2 * spray.y, a.x1 + b.x1 - 2 * spray.x);
    const u = Math.cos(angle), v = Math.sin(angle);
    const past = (bx - spray.x) * u + (by - spray.y) * v;
    const distance = Math.max(clear + .32, past + boss.radius + rider + .35);
    const x = spray.x + distance * u, y = spray.y + distance * v;
    if (Math.hypot(x - bx, y - by) > boss.radius + flank - .25) continue;
    if (Math.hypot(x - fight.ring.x, y - fight.ring.y) > fight.ring.r - rider) continue;
    hoof(sink, x, y, Math.atan2(by - y, bx - x));
  }
}
