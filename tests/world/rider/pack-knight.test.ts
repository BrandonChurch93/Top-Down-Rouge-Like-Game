// THE KNIGHT AND THE DESTRIER AS THE SHARED PACK HOLDS THEM (the keeper's LOT RU of Dec 12, 2026, (2); the painted
// rows of the knight and his horse on the keeper's list: O367 the fall, O1241 the dark edge, O1412 the hurt's
// outline, O1570 the plinth's keys, O1900 and O1964 the wing). tests/world/rider/keys.test.ts holds the two
// part.json files and the pictures; this file holds them against public/assets/common/pack.json as it is committed:
// the keys' count, the frames by name, the sizes and the originals. The reader is tests/world/rider/pack-holds.ts.
import { vi } from 'vitest';
import { clausesOf } from './pack-holds';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files and the
// part's pictures are read from the disk (hashed, not decoded); no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

clausesOf(['rider', 'mount-destrier']);
