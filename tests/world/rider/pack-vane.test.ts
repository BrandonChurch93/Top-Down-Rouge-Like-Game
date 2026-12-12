// CASTELLAN VANE AND HIS PIKES AS LAND 1'S PACK HOLDS THEM (the keeper's LOT RU of Dec 12, 2026, (2); his painted
// rows on the keeper's list: O1648, O1649, O1650, O1653, O1670, O1690, O1691, O1702, O1703, O1704). The tests
// `vane-*.test.ts` of this folder hold his looks, his stills and his rides; none read the pack. This file holds
// his part and the pikes' against public/assets/la1/pack.json as it is committed: the keys' count, the frames by
// name, the sizes and the originals. The reader is tests/world/rider/pack-holds.ts.
import { vi } from 'vitest';
import { clausesOf } from './pack-holds';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files and the
// part's pictures are read from the disk (hashed, not decoded); no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

clausesOf(['body-la1-castellan-vane', 'body-la1-castellan-vane-pikes']);
