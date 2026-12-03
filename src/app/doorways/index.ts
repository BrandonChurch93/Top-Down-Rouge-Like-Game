// The doorways of the app to what only a store build fills in (game-plan/STORES.md section 4): the phone's
// doorway, the purchases' doorway and, in a build made with `packs` on, the pack pages. The app makes them
// once and asks nothing else about the device. (Saving has its own doorway, src/app/save/.)
import { packsBuild } from './pack-pages';
import type { PackPages } from './pack-pages';
import { browserPhone } from './phone';
import type { PhoneDoorway } from './phone';
import { nonePurchaseService } from './purchases';
import type { PurchaseService } from './purchases';

export interface Doorways {
  phone: PhoneDoorway;
  purchases: PurchaseService;
  /** The pack pages; null in a build made with `packs` off. */
  packPages: PackPages | null;
}

export function createDoorways(): Doorways {
  const phone = browserPhone();
  const env = { phone };
  const purchases = packsBuild === null ? nonePurchaseService() : packsBuild.purchases(env);
  return { phone, purchases, packPages: packsBuild === null ? null : packsBuild.pages(purchases, env) };
}

export * from './pack-pages';
export * from './phone';
export * from './purchases';
