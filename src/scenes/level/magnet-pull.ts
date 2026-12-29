import type { State } from '../../sim/contract/index';
import { ticksOf } from '../../sim/contract/ticks';
import { settingNumber } from '../../data/settings';
import { coinLook, FLAG, gemLook, type DrawItem } from './kinds';

type Loot = State['field'];
type Stamp = (kind: 'coin' | 'gem', id: number, x: number, y: number) => DrawItem;
const sweepTicks = ticksOf(settingNumber('victory_settle_s'));

// Reused scratch lists, rebuilt from this picture alone. A pull can persist
// beyond normal reach (Horn, boss shower), so follow the field's own IDs.
export class MagnetPull {
  private readonly gems: Loot['gems'] = [];
  private readonly coins: Loot['coins'] = [];
  private readonly ids = new Set<number>();

  begin() {
    this.gems.length = this.coins.length = 0;
  }

  track(ids: unknown) {
    this.ids.clear();
    if (Array.isArray(ids)) for (const id of ids) this.ids.add(id);
  }

  trackGems(field: Loot, settling: boolean): boolean {
    // A Horn often pulls the whole field. Verify the exact IDs before
    // skipping the per-frame Set: new drops can mix with flying gems.
    const ids = field.own.flyGems;
    if (settling || (Array.isArray(ids) && ids.length === field.gems.length &&
        field.gems.every((g, i) => g.id === ids[i]))) return true;
    this.track(ids);
    return false;
  }

  liftGem(gem: Loot['gems'][number], allFlying: boolean) {
    if (!allFlying && !this.ids.has(gem.id)) return false;
    this.gems.push(gem);
    return true;
  }

  liftCoin(coin: Loot['coins'][number], settling: boolean) {
    if (!settling && !this.ids.has(coin.id)) return false;
    this.coins.push(coin);
    return true;
  }

  draw(state: State, still: boolean, x: number, y: number, stamp: Stamp) {
    // Lords pay ring XP directly at finish, not through field.gems.
    // Rebuild its visible sweep from the saved clear clock, even after a take-up.
    const fight = state.boss;
    const rim = state.run.phase === 'settling' && fight?.stage === 'dead' && fight.last &&
      state.stats.lordKilled?.card === fight.card ? fight.ring : null;
    // F4: everything is already paid, even beyond the camera. Show one
    // stationary emblem per collected kind rather than a field of moving loot.
    if (still) {
      const gem = state.field.gems[0], coin = state.field.coins[0];
      if (gem || rim) {
        const item = stamp('gem', gem?.id ?? -1, x - 0.24, y + 0.55);
        item.look = gemLook(gem?.tier ?? 0);
        item.flags |= FLAG.reduceMotion;
      }
      if (coin) stamp('coin', coin.id, x + 0.24, y + 0.55).look = coinLook(coin.gold);
      return;
    }
    if (rim) {
      const left = (state.run.settleUntil - state.clock.tick) / sweepTicks;
      for (let i = 0; i < 16 && left > 0; i++) {
        const angle = i * Math.PI / 8;
        // Stagger the inward scatter, then draw every shard under the saddle.
        const share = left * (1 - (1 - left) * ((i * 7) % 5) * .18);
        const gx = rim.x + rim.r * Math.cos(angle);
        const gy = rim.y + rim.r * Math.sin(angle);
        stamp('gem', -1-i, x + (gx-x)*share, y + (gy-y)*share).look = gemLook(0);
      }
    }
    for (const g of this.gems) {
      const item = stamp('gem', g.id, g.pos.x, g.pos.y);
      item.look = gemLook(g.tier);
      // A Horn can leave distant gems suspended mid-pull behind a hand.
      // Only mark the long flight, never loose loot or the victory sweep.
      const dx = g.pos.x - x, dy = g.pos.y - y;
      if (state.run.phase === 'live' && Math.hypot(dx, dy) > state.build.derived.pickupRadius) {
        item.state = 'magnet';
        item.angle = Math.atan2(dy, dx);
      }
    }
    for (const c of this.coins) stamp('coin', c.id, c.pos.x, c.pos.y).look = coinLook(c.gold);
  }
}
