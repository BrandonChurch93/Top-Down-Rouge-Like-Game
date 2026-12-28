import type { Enemy, SimEvent } from '../../sim/contract/index';

/** Request the existing hit spark only for a Steel contact that laid Bleed without a direct blow. */
export function* steelTouches(enemies: readonly Enemy[], tick: number, events: readonly SimEvent[]): IterableIterator<Enemy> {
  // A held or restored frame can still carry the stack. Require the live beat too.
  let fired = false;
  let direct: Set<number> | undefined;
  for (const event of events) {
    if (event.tick !== tick) continue;
    if (event.type === 'weaponFired' && event.weapon === 'mutation_steel' && event.beat === 'fire') fired = true;
    if (event.type === 'enemyHit' && event.weapon === 'mutation_steel' && event.kind !== 'status') (direct ??= new Set()).add(event.id);
  }
  if (!fired) return;
  // statusLaid misses renewals; the rearm deadline alone also counts stationary direct hits.
  for (const e of enemies) {
    if (e.gone || e.hp <= 0 || direct?.has(e.id)) continue;
    const bleed = e.status['bleed'];
    if (Array.isArray(bleed) && bleed.some(d => d !== null && typeof d === 'object' && !Array.isArray(d)
      && d['weapon'] === 'mutation_steel' && d['born'] === tick)) yield e;
  }
}
