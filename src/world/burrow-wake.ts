import type { WorldItem, WorldSink } from '../contracts/world';
import type { RunnerOwn } from '../sim/boss/runner';
import { plungeOwn, SAND_PLUNGE_BREACH, SAND_PLUNGE_COLLAPSE } from '../sim/boss/runner-la4';
import type { State } from '../sim/contract/index';

// The Runner calls every part of the signature "beat", including the
// counter opening. Read the actual part, not a guess from its duration.
export function sandPlungeOf(state: State): WorldItem['sandPlunge'] {
  const fight = state.boss;
  const bag = fight?.own['runner'] as RunnerOwn | undefined;
  if (!fight || fight.stage !== 'fight' || bag?.phase !== 'beat') return;
  const beat = bag.inter;
  if (beat?.name === SAND_PLUNGE_COLLAPSE) {
    if (beat.part === 'tell') return 'dig';
    if (beat.part === 'stand' && fight.open && plungeOwn(fight).collapsed) return 'collapse';
  }
  if (beat?.name === SAND_PLUNGE_BREACH && beat.part === 'strike') return 'breach';
}

// The body stays at the dig until it surfaces. The neutral capsule already
// accounts for the arena wall and exists even before the Landing locks.
export function burrowWakeOf(state: State, alpha = 0) {
  const bag = state.boss?.own['runner'] as RunnerOwn | undefined;
  const beat = bag?.inter;
  if (!bag || beat?.name !== SAND_PLUNGE_BREACH || beat.part !== 'tell' || !beat.under) return;
  const path = beat.neutral.find(m => m.kind === 'capsule');
  if (path?.kind !== 'capsule' || state.clock.tick >= bag.until) return;
  const t = Math.max(0, Math.min(1, (state.clock.tick + alpha - bag.from) / Math.max(1, bag.until - bag.from)));
  return {
    look: 'burrowWake',
    x: path.x0 + (path.x1 - path.x0) * t, y: path.y0 + (path.y1 - path.y0) * t,
    x2: path.x0, y2: path.y0,
  };
}

// A short crumbling ridge, never a lane to the future landing point.
export function paintBurrowWake(it: Pick<WorldItem, 'x' | 'y' | 'x2' | 'y2'>, sink: WorldSink): void {
  const dx = it.x - it.x2, dy = it.y - it.y2;
  const distance = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const c = Math.cos(angle), s = Math.sin(angle);
  for (let i = 7; i >= 0; i--) {
    const back = i * .21;
    if (back > distance) continue;
    const k = 1 - i / 9;
    const x = it.x - c * back, y = it.y - s * back;
    const side = (i % 2 ? 1 : -1) * .18 * k;
    sink.add('disc', x, y, .19 * k, .31 * k, angle, 0x754932, .65 * k);
    sink.add('disc', x, y - .055 * k, .156 * k, .26 * k, angle, 0xd6a161, .95 * k);
    sink.add('disc', x - s * side, y + c * side - .075 * k, .083 * k, .115 * k, angle, 0xffdc9b, k);
  }
}
