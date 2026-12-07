// A helper its boss sends to a place, and one it stands still (OWED O297; work/CONTRACT-3-ASKS.md N5 and N6,
// the boss roles builder's ask; the lead's order of Dec 6, 2026, 9:00 PM MT): the ONE reading of each of the
// keys `Enemy.goTo`, `Enemy.harmlessUntil` and `Enemy.pausedUntil` of types.ts, and their guard, so that the
// boss that writes a word and the owner that walks the body ask the same question of it.
//
// Pure functions: they read and write nothing; no rule reads the machine.
import type { Enemy, Tick, Vec } from './types';

/** The place this body's boss sends it to (Enemy.goTo); none for a body that is sent nowhere. */
export function sentTo(enemy: Enemy): Vec | undefined {
  return enemy.goTo;
}

/** True on every tick before the one Enemy.harmlessUntil names: the body's touch deals nothing. False for a body that says none. */
export function harmlessAt(enemy: Enemy, tick: Tick): boolean {
  return enemy.harmlessUntil !== undefined && tick < enemy.harmlessUntil;
}

/** True on every tick before the one Enemy.pausedUntil names: the body does not walk. False for a body that says none. */
export function pausedAt(enemy: Enemy, tick: Tick): boolean {
  return enemy.pausedUntil !== undefined && tick < enemy.pausedUntil;
}

/** True for a tick a key may hold: a whole number from nought on (NO_TICK is never written: the key is taken off). */
function isTick(said: unknown): boolean {
  return typeof said === 'number' && Number.isInteger(said) && said >= 0;
}

/**
 * What a list's bodies break of the form of Enemy.goTo, Enemy.harmlessUntil and Enemy.pausedUntil, a line a
 * fault, each naming its body and its key; none where no body says a key. A fault: a place that is no pair
 * of finite numbers; a tick that is no whole number from nought on (a key is taken off, never written null
 * or NO_TICK). Read loosely on purpose, so that a body a save gave back is asked as it stands.
 * Not asked: whose body it is, whether the place lies on the field, and whether a tick is behind the clock;
 * the first is its boss's, the second the walk's of its owner, and a tick that has passed says nothing.
 */
export function sentStrays(enemies: readonly Enemy[]): string[] {
  const faults: string[] = [];
  for (const enemy of enemies) {
    const loose = enemy as { goTo?: unknown; harmlessUntil?: unknown; pausedUntil?: unknown };
    if (loose.goTo !== undefined) {
      const place = loose.goTo as { x?: unknown; y?: unknown } | null;
      if (place === null || typeof place !== 'object' || typeof place.x !== 'number' || typeof place.y !== 'number' || !Number.isFinite(place.x) || !Number.isFinite(place.y)) {
        faults.push(`enemy ${enemy.id} (${enemy.body}): its goTo is ${JSON.stringify(loose.goTo)}: the place is a pair of finite numbers, or the key is taken off`);
      }
    }
    for (const key of ['harmlessUntil', 'pausedUntil'] as const) {
      const said = loose[key];
      if (said === undefined || isTick(said)) continue;
      faults.push(`enemy ${enemy.id} (${enemy.body}): its ${key} is ${typeof said === 'number' ? String(said) : JSON.stringify(said)}: the tick is a whole number from nought on, or the key is taken off`);
    }
  }
  return faults;
}
