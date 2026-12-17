// THE BRIGAND CROSSBOWMAN, THE WARHORN HERALD AND THEIR TOUGHER FORMS AS LAND 1'S PACK HOLDS THEM (the keeper's LOT
// RU of Dec 12, 2026, (2); their painted rows on the keeper's list: O1571, O1626, O1663). bodies-part.test.ts,
// bodies-baked.test.ts and bodies-tougher.test.ts of this folder hold the four part.json files and the pictures;
// this file holds them against public/assets/la1/pack.json as it is committed: the keys' count, the frames by
// name, the sizes and the originals. The reader is tests/world/rider/pack-holds.ts.
import { vi } from 'vitest';
import { clausesOf } from './pack-holds';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files and the
// part's pictures are read from the disk (hashed, not decoded); no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

clausesOf(['body-la1-brigand-crossbowman', 'body-la1-brigand-crossbowman-tougher', 'body-la1-warhorn-herald', 'body-la1-warhorn-herald-tougher']);
