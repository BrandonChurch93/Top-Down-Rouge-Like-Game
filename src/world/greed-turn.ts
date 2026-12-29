import type { WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { settingNumber } from '../data/index';
import { RUNNER_KEY, runnerOwn } from '../sim/boss/runner';
import { MOLTEN_TRAIL_KEY, moltenTrailOwn } from '../sim/boss/runner-la6';
import { enemyById, type State } from '../sim/contract/index';
import { ticksOf } from '../sim/contract/ticks';
import { frameInfo } from './sheets/pack';

export const GREED_TURN = 'greed-turn';
const offset = .36;
type Cue = { x: number; y: number; swept: number; left: number };

// One tally per spill, not per coin. Ordinary drops and cooled slag never
// belong to a spill. A queued skid has already earned its opening.
export function greedTurn(state: State): Cue[] {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.own[MOLTEN_TRAIL_KEY] || !fight.own[RUNNER_KEY]) return [];
  const trail = moltenTrailOwn(fight);
  const role = runnerOwn(fight);
  if (role.leaving || trail.heard || trail.turned === role.loop || !trail.puddles.length) return [];
  const span = ticksOf(settingNumber('tithe_rider.greed_window_s'));
  const need = settingNumber('tithe_rider.greed_coins');
  const cues: Cue[] = [];
  for (const at of new Set(trail.puddles.map(p => p.at))) {
    const age = state.clock.tick - at;
    // The role reads this frame's pickups next tick, after advancing the
    // escape clock. Gold still pays when that tick can no longer earn a skid.
    const remaining = Math.min(span - age, (fight.escapeLeft ?? Infinity) - 1);
    if (age < 0 || remaining <= 0) continue;
    const spill = trail.puddles.filter(p => p.at === at);
    if (spill.reduce((n, p) => n + p.laid, 0) < need) continue;
    // Field collection follows the role's tick. Read the same pickup IDs
    // after collection so this frame shows banked gold, not flying coins.
    const lying = state.field.coins;
    const swept = spill.reduce((n, p) => n + (p.looked
      ? p.laid - p.coins.filter(id => lying.some(c => c.id === id)).length : p.swept), 0);
    if (swept >= need) continue;
    // Anchor to a remaining pickup, including the cooling tick before
    // the role first assigns ids. Never follow a taken coin.
    const anchors = spill.map(p => lying.find(c => p.looked
      ? p.coins.includes(c.id) : Math.hypot(p.x - c.pos.x, p.y - c.pos.y) <= 1e-9)).filter(c => c !== undefined);
    const anchor = anchors[Math.floor(anchors.length / 2)];
    if (!anchor) continue;
    const { x, y } = anchor.pos;
    const ring = fight.ring;
    // The upper spill can sit right under the gate spikes. Keep the
    // tally on the floor side of the pickup, not across the ironwork.
    const below = ring && y < ring.y && Math.hypot(x - ring.x, y - offset - ring.y) + .24 > ring.r;
    cues.push({ x, y: y + (below ? offset : -offset), swept, left: remaining / span });
  }
  return cues;
}

const gold = 'field-loot/coin';

// The skid can start across the ring, beyond the camera. Turn the banked
// slots towards the open body until its own cut is in close reach.
export function skidBearing(state: State): number | undefined {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.open || fight.pose !== 'shied' || !fight.own[MOLTEN_TRAIL_KEY]) return;
  const target = enemyById(state, fight.enemyId)?.pos;
  if (!target) return;
  const dx = target.x - state.rider.pos.x, dy = target.y - state.rider.pos.y;
  if (Math.hypot(dx, dy) > 4) return Math.atan2(dy, dx);
}

export function paintGreedTurn(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  if (it.kind !== 'prop' || it.look !== GREED_TURN || !(it.t > 0)) return;
  const need = settingNumber('tithe_rider.greed_coins');
  const turn = it.state === 'shied';
  const ink = 0x241b1a, brass = 0xebbf70;
  const face = it.value > 0 && sink.part && frameInfo(gold);
  for (let i = 0; i < need; i++) {
    const d = 1.5 + i * .34;
    const x = it.x + (turn ? d * Math.cos(it.angle) : (i - (need - 1) / 2) * .16);
    const y = it.y + (turn ? d * Math.sin(it.angle) : 0);
    const size = turn ? .18 + i * .05 : .17;
    sink.add('diamond', x, y, size, size, 0, ink, 1);
    // Banked slots only: a square of the top coin's face, turned inside
    // the ink diamond. Never stamp the stack or its pickup silhouette.
    if (i < it.value && sink.part && face && face.w === 40 && face.h === 32) {
      const half = turn ? size * .25 : .035, scale = 2*half/8;
      sink.part(gold, x, y, face.w*scale, face.h*scale, Math.PI/4, 0xffffff, 1,
        20/face.w, 6/face.h, false, x-half, y-half, x+half, y+half);
      continue;
    }
    const fill = turn ? size * .72 : .12;
    sink.add('diamond', x, y, fill, fill, 0, brass, 1);
    if (i >= it.value) sink.add('diamond', x, y, .074, .074, 0, ink, 1);
  }
  if (turn) return;
  const y = it.y;
  sink.add('box', it.x, y + .1, .49, .063, 0, ink, .92);
  sink.add('box', it.x + .225 * (it.t - 1), y + .1, .45 * it.t, .032, 0, brass, 1);
}
