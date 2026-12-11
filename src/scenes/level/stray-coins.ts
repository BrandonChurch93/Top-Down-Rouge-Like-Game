// THE CAMP LOOTER'S STRAY COINS (kit/REQUESTS.md R162: "The scene lists a burst of the look `coin_stray`"; the
// effects' painter's file src/world/effects/strays.ts, STRAY_KIND, STRAY_LOOKS and StrayItem, has what the item
// says: id its own, x and y the Looter's ground point at the drop (kept), size his body radius, angle his way at
// the drop, t the share of its life spent).
//
// THE ONE READING OF Enemy.ai HERE, by name, with the enemies' builder's yes of Dec 10, 2026, 10:33 PM MT: the
// bag `plunderer`, its number `burstUntil` (src/sim/enemies/plunderer.ts, Play and playOf). A burst runs on a
// tick below it. A burst BEGINS on the tick it runs and did not run the tick before; a freeze adds one a tick
// to a running burst and begins none; a body with no bag runs none. The scene writes nothing into the bag.
// tests/scenes/level/stray-coins.test.ts holds both names against playOf.
//
// WHEN A COIN DROPS AND HOW LONG IT IS LISTED are the painter's (src/world/effects/index.ts, strayCoinDropTicks:
// "The ticks of a Sprint burst (0 its first) on which the scene drops a stray coin"; strayCoinLifeTicks: "The
// ticks the scene lists a stray coin for"). No number of the game is typed here.
import type { Enemy } from '../../sim/contract/index';
import { strayCoinDropTicks, strayCoinLifeTicks } from '../../world/effects/index';

/** The kind and the look the item is listed under (src/world/effects/strays.ts, STRAY_KIND and STRAY_LOOKS). */
export const STRAY_COIN_KIND = 'burst';
export const STRAY_COIN_LOOK = 'coin_stray';

/** The rules' bag on a Camp Looter and its number, each by name (src/sim/enemies/plunderer.ts, playOf and Play). */
export const LOOTER_BAG = 'plunderer';
export const LOOTER_BURST_UNTIL = 'burstUntil';

export function isStrayCoinLook(look: string): boolean {
  return look === STRAY_COIN_LOOK;
}

/** The ticks left of the burst a body runs at `tick`; 0 where it runs none or carries no bag. */
export function burstLeft(e: Pick<Enemy, 'ai'>, tick: number): number {
  const bag = e.ai[LOOTER_BAG];
  if (bag === undefined || bag === null || typeof bag !== 'object' || Array.isArray(bag)) return 0;
  const until = bag[LOOTER_BURST_UNTIL];
  return typeof until === 'number' && tick < until ? until - tick : 0;
}

/** One running burst as the scene keeps it: what was left when it began and at the tick before, the drops made, the tick it was last seen, his last way. */
interface Run { left0: number; last: number; next: number; seen: number; way: number }

/**
 * The drops of every running burst. `tick` is asked once of a tick of the rules.
 *
 * PICK 1: the ticks spent of a burst are what was left at its beginning less what is left now, both read off
 * the rules' bag. So a freeze, which adds one a tick, holds the count, and no coin falls of a frozen body; and
 * a burst the scene first sees half spent drops the coins of the ticks it sees. To undo: count the scene's own
 * ticks since the beginning.
 * PICK 2: his way at the drop is the angle of his velocity, the way the scene lists on his body
 * (DrawItem.moveAngle); where he stands on that tick, his last way in this burst. To undo: read `way` anew.
 * PICK 3: a body that is gone drops none. To undo: drop the reading of `gone`.
 */
export class StrayCoins {
  private readonly runs = new Map<number, Run>();
  private drops: readonly number[] | null = null;
  private life = 0;

  /** The ticks a stray coin is listed for (the painter's count, read once). */
  lifeTicks(): number {
    if (this.life === 0) this.life = Math.max(1, strayCoinLifeTicks());
    return this.life;
  }

  tick(enemies: readonly Enemy[], tick: number, drop: (e: Enemy, way: number) => void): void {
    const drops = (this.drops ??= strayCoinDropTicks());
    for (const e of enemies) {
      const left = e.gone ? 0 : burstLeft(e, tick);
      if (left <= 0) continue;
      let run = this.runs.get(e.id);
      // A burst begins: none ran the tick before, or more is left than a freeze can leave.
      if (run === undefined || left > run.last) {
        run = { left0: left, last: left, next: 0, seen: tick, way: run?.way ?? 0 };
        this.runs.set(e.id, run);
      }
      run.last = left;
      run.seen = tick;
      if (e.vel.x !== 0 || e.vel.y !== 0) run.way = Math.atan2(e.vel.y, e.vel.x);
      const spent = run.left0 - left;
      while (run.next < drops.length && drops[run.next]! <= spent) {
        run.next++;
        drop(e, run.way);
      }
    }
    for (const [id, run] of this.runs) if (run.seen !== tick) this.runs.delete(id);
  }

  reset(): void {
    this.runs.clear();
  }
}
