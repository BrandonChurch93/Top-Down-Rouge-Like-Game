// What the proof build puts behind the purchases' doorway (game-plan/PACKS.md sections 2 and 12): the
// setting `packs` on, with the test adapter and the sample list. The build tool (src/packs/build/) gives
// the bundler this file in the place of src/app/doorways/pack-pages.ts; no other build names it. It goes
// to no store.
import type { PacksBuild } from '../app/doorways/pack-pages';
import { memoryKeep, storageKeep } from './keep';
import type { Keep } from './keep';
import { createPackPages } from './pages';
import { createTestStore } from './test-adapter';
import type { TestStore } from './test-adapter';

function phoneKeep(): Keep {
  try { return typeof localStorage === 'undefined' ? memoryKeep() : storageKeep(localStorage); } catch { return memoryKeep(); }
}

/** The proof build's store: the proof run scripts it (states 2 to 12) through the page. */
export const testStore: TestStore = createTestStore();

export const packsBuild: PacksBuild = {
  purchases: () => testStore.service,
  pages: (purchases) => createPackPages({ service: purchases, list: testStore.list, keep: phoneKeep(), sheetStandIn: true }),
};
