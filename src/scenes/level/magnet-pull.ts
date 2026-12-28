import type { State } from '../../sim/contract/index';
import { coinLook, FLAG, gemLook, type DrawItem } from './kinds';

type Loot = State['field'];
type Stamp = (kind: 'coin' | 'gem', id: number, x: number, y: number) => DrawItem;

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

  liftGem(gem: Loot['gems'][number], settling: boolean) {
    if (!settling && !this.ids.has(gem.id)) return false;
    this.gems.push(gem);
    return true;
  }

  liftCoin(coin: Loot['coins'][number], settling: boolean) {
    if (!settling && !this.ids.has(coin.id)) return false;
    this.coins.push(coin);
    return true;
  }

  draw(state: State, still: boolean, x: number, y: number, stamp: Stamp) {
    // F4: everything is already paid, even beyond the camera. Show one
    // stationary emblem per collected kind rather than a field of moving loot.
    if (still) {
      const gem = state.field.gems[0], coin = state.field.coins[0];
      if (gem) {
        const item = stamp('gem', gem.id, x - 0.24, y + 0.55);
        item.look = gemLook(gem.tier);
        item.flags |= FLAG.reduceMotion;
      }
      if (coin) stamp('coin', coin.id, x + 0.24, y + 0.55).look = coinLook(coin.gold);
      return;
    }
    for (const g of this.gems) stamp('gem', g.id, g.pos.x, g.pos.y).look = gemLook(g.tier);
    for (const c of this.coins) stamp('coin', c.id, c.pos.x, c.pos.y).look = coinLook(c.gold);
  }
}
