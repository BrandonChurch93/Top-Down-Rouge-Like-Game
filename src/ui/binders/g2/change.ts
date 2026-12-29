// What each deed of the eight screens of G2 changes of the account, as code: the account after the deed, or
// null where the deed is refused. Pure: it writes nothing. The save is the app's (saves.changeAccount); this
// is the meaning of each deed that the reducers' tests walk, for the app to use or to check its own against.
// Not a binder: src/ui/bound.ts finds only the files of src/ui/binders/ itself.
import { buildData, firstRideStart } from '../../../sim/contract/index';
import type { Deed } from '../../road';
import { isSingle } from '../upgrades';
import type { Kept } from './account';
import { DEED, INTO } from './deeds';

const text = (deed: Deed, field: string): string | null => (typeof deed[field] === 'string' ? (deed[field] as string) : null);
const whole = (deed: Deed, field: string): number | null => { const n = deed[field]; return typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : null; };
const joined = (list: readonly string[], id: string): string[] => (list.includes(id) ? [...list] : [...list, id]);

/** A purchase: the wallet pays the price, and the thing joins the place `into` names. Refused where the wallet does not pay. */
function bought(account: Kept, deed: Deed): Kept | null {
  const thing = text(deed, 'thing'), price = whole(deed, 'price'), into = text(deed, 'into');
  if (thing === null || price === null || account.gold < price) return null;
  const paid = { ...account, gold: account.gold - price };
  if (into === INTO.weapon) {
    // Buying a found weapon from Loadout bypasses the Store tile that normally clears NEW.
    if (paid.fresh?.includes(thing)) paid.fresh = paid.fresh.filter((id) => id !== thing);
    return { ...paid, unlocks: { ...account.unlocks, weapons: joined(account.unlocks.weapons, thing) } };
  }
  if (into === INTO.look) return { ...paid, unlocks: { ...account.unlocks, cosmetics: joined(account.unlocks.cosmetics, thing) } };
  if (into === INTO.single) return account.purchases.includes(thing) ? null : { ...paid, purchases: [...account.purchases, thing] };
  const rank = whole(deed, 'rank');
  return into === INTO.rank && rank !== null ? { ...paid, ranks: { ...account.ranks, [thing]: rank } } : null;
}

/**
 * The account after a deed, or null where the deed is not one of these or is refused. A refund gives back the
 * gold the deed names and gives up every rank and every single purchase (GAME-PLAN-exact-rules.md l.199, I8;
 * l.232, J26); a look is worn by its kind; a mount is ridden.
 * PICK (GAME-PLAN-exact-rules.md l.143, I2: the first ride is ridden "with Greatsword and the horse"; the
 * plan names no starter of an account that equips a mount before it holds a loadout): such an account takes
 * the starter of the first ride with the mount.
 */
export function change(account: Kept, deed: Deed): Kept | null {
  if (deed.type === DEED.buy) return bought(account, deed);
  if (deed.type === DEED.refund) {
    const gold = whole(deed, 'gold');
    return gold === null ? null : { ...account, gold: account.gold + gold, ranks: {}, purchases: account.purchases.filter((id) => !isSingle(id)) };
  }
  if (deed.type === DEED.equipLook) {
    const kind = text(deed, 'kind'), look = text(deed, 'look');
    if (kind === null || look === null) return null;
    const worn = { ...account, look: { ...account.look, [kind]: look } };
    // An earned look can be equipped in Outfitter without visiting its Store tile.
    if (worn.fresh?.includes(look)) worn.fresh = worn.fresh.filter((id) => id !== look);
    return worn;
  }
  if (deed.type === DEED.equipMount) {
    const mount = text(deed, 'mount');
    if (mount === null) return null;
    return { ...account, loadout: { starter: account.loadout?.starter ?? firstRideStart(buildData()).loadout.starter, mount } };
  }
  if (deed.type === DEED.equipStarter) {
    const starter = text(deed, 'starter');
    if (starter === null) return null;
    return { ...account, loadout: { starter, mount: account.loadout?.mount ?? firstRideStart(buildData()).loadout.mount } };
  }
  return null;
}
