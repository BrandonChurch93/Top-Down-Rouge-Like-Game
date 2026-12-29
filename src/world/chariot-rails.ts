import type { WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/index';
import { footingOf } from '../sim/boss/role';
import { runnerOwn } from '../sim/boss/runner';
import { laid, RAILS_KEY, type Leg, type RailsOwn } from '../sim/boss/runner-la8';
import type { State } from '../sim/contract/index';
import { frameInfo } from './sheets/pack';

export const CHARIOT_RAILS = 'chariot_rails';
const quarter = Math.PI / 2;
const glintLength = .64;
const inlay = 'floor-la8/arc';
const stud = 'floor-la8/star';
const tracks = ['outer', 'inner', 'spoke'] as const;
const bearing = (at: number) => (at - 1) * quarter;

// Four bits per track. A counterclockwise leg occupies the preceding clockwise quarter.
function bit(leg: Leg): number {
  const start = leg.at + (leg.rail !== 'spoke' && leg.way < 0 ? 3 : 0);
  return 1 << (4 * tracks.indexOf(leg.rail) + start % 4);
}

export function chariotRails(state: State) {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.ring) return null;
  const own = fight.own[RAILS_KEY] as unknown as RailsOwn | undefined;
  if (!own) return null;
  const body = state.enemies.find(e => e.id === fight.enemyId && !e.gone);
  if (!body) return null;
  const ring = fight.ring;
  const outer = settingNumber('chariot.rail_outer_L'), inner = settingNumber('chariot.rail_inner_L');
  const solids = footingOf(state).solids;
  let value = 0;
  for (const rail of tracks) for (let at = 0; at < 4; at++) {
    const leg = { rail, at, way: 1 };
    if (laid(ring, { outer, inner }, solids, body.radius, leg)) value |= bit(leg);
  }
  if (!value) return null;
  const { x, y } = ring;
  const floor = { look: CHARIOT_RAILS, x, y, size: outer, size2: inner, value, t: 0 };
  const next = own.glint;
  if (!own.on || !own.leg || !next || !(value & bit(next))) return floor;
  // The wheels still touch the rail throughout Leap's tell and on the
  // first step towards the gate. Neither route takes the promised turn.
  const route = runnerOwn(fight);
  if (route.attack === 'gore' || route.leaving) return floor;

  // The role alone locks the branch and starts/ends its glint. Drive the
  // highlight by approach distance so it holds still during a stopped tell.
  const spoke = next.rail === 'spoke';
  const radius = next.rail === 'inner' || (spoke && next.way > 0) ? inner : outer;
  const a = bearing(next.at);
  const remaining = Math.hypot(body.pos.x - x - radius*Math.cos(a), body.pos.y - y - radius*Math.sin(a));
  // Start with the tail on the switch, not the centre: the first flash
  // must distinguish the two curves even before the wheels move.
  const progress = own.glintReach ? Math.max(0, 1 - remaining / own.glintReach) : 1 / (1 + remaining);
  const half = glintLength / 2;
  const travel = next.way * (half + (2.25 - half) * progress);
  const angle = spoke ? a : a + travel/radius;
  const r = spoke ? radius + travel : radius;
  return { ...floor, t: 1, x2: x + r*Math.cos(angle), y2: y + r*Math.sin(angle),
    angle: (spoke ? a : angle + quarter) + (next.way < 0 ? Math.PI : 0) };
}

export function paintChariotRails(it: WorldItem, sink: WorldSink): void {
  const { x, y, size: outer, size2: inner, value } = it;
  const ink = 0x1a1516;
  const arc = frameInfo(inlay), star = frameInfo(stud);
  for (let at = 0; at < 4; at++) {
    const a = bearing(at), c = Math.cos(a), s = Math.sin(a);
    const spoke = value & bit({ rail: 'spoke', at, way: 1 });
    if (spoke) {
      const mid = (inner + outer) / 2;
      for (const [w, colour] of [[0.15, ink], [0.092, 0xb47832], [0.035, 0xffdc83]] as const) {
        sink.add('box', x + mid*c, y + mid*s, outer-inner, w, a, colour, 1);
      }
    }
    for (const rail of ['outer', 'inner'] as const) {
      const radius = rail === 'outer' ? outer : inner;
      const forward = value & bit({ rail, at, way: 1 });
      if (!forward) continue;
      for (const [w, colour] of [[0.075, ink], [0.046, 0xb47832], [0.0175, 0xffdc83]] as const) {
        if (w === .0175 && arc && arc.w === 352 && arc.h === 352) {
          // Unlike the overlapping floor ornaments, use the exact corner
          // pivot so the gold cannot extend into a missing quarter.
          const side = radius * arc.w / 348.5;
          sink.picture(inlay, x, y, side, side, a, 0xffffff, 1, 0, 0);
          continue;
        }
        const r = radius + w;
        sink.add('sector', x, y, r, r, a + quarter/2, colour, 1, quarter/2, (radius-w)/r);
      }
    }
  }
  // Seat the studs over both adjoining quarters, only where a laid spoke meets a curve.
  for (let at = 0; at < 4; at++) {
    if (!(value & bit({ rail: 'spoke', at, way: 1 }))) continue;
    const a = bearing(at);
    for (const rail of ['outer', 'inner'] as const) {
      if (!(value & (bit({ rail, at, way: 1 }) | bit({ rail, at, way: -1 })))) continue;
      const radius = rail === 'outer' ? outer : inner;
      const px = x + radius*Math.cos(a), py = y + radius*Math.sin(a);
      sink.add('disc', px, py, 0.19, 0.19, 0, ink, 1);
      sink.add('disc', px, py, 0.145, 0.145, 0, 0xc18a40, 1);
      if (star) sink.picture(stud, px, py, .25, .24, a, 0xffffff, 1, .5, .5);
      else sink.add('diamond', px, py, 0.28, 0.2, a, 0xffe6a2, 1);
    }
  }
  if (it.t === 1) {
    sink.add('box', it.x2, it.y2, 0.58, 0.11, it.angle, ink, 1);
    sink.add('diamond', it.x2, it.y2, glintLength, 0.14, it.angle, 0xffdb80, 1);
    sink.add('tri', it.x2 + .15*Math.cos(it.angle), it.y2 + .15*Math.sin(it.angle),
      .33, .14, it.angle, 0xffffe3, 1);
  }
}
