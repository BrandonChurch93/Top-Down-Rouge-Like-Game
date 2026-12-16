// THE FOX PLUNDER-RIDER AS LAND 1'S PACK HOLDS IT (the keeper's LOT RU of Dec 12, 2026, (2); its painted row on
// the keeper's list: O2648). The tests `fox-*.test.ts` of this folder hold its last key, its coins and its reach;
// none read the pack. This file holds its part against public/assets/la1/pack.json as it is committed: the keys'
// count, the frames by name, the sizes and the originals. The reader is tests/world/rider/pack-holds.ts.
import { vi } from 'vitest';
import { clausesOf } from './pack-holds';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files and the
// part's pictures are read from the disk (hashed, not decoded); no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

clausesOf(['body-la1-fox-plunder-rider']);
