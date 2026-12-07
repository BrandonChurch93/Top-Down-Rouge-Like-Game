// The Stormward Snares at the wall of a boss's locked ring: the fusion drops by the Iron Snares' own drop
// (src/sim/weapons/iron_snares.ts, dropOnCooldown, `laid`).
//
// THE PICK (the weapons' helper's, mailed to the lead Dec 6, 2026, 4:52 PM MT; the plan silent on a ring for
// the fusion as for the Snares), by the lead's ruling of 9:58 AM MT for a map's wall: a snare whose trigger
// circle would pass the wall of a locked ring is laid at the wall's inner face, the circle's rim on it.
//
// RED FIRST on the src that laid every snare at the plan's place: every case but the keeps. The cases and
// the bed: ring_bed.ts (snareRingCases). No number of the game is typed here.
import { vi } from 'vitest';
import { fusionRow } from './helper';
import { LOOP_MS } from './made_loop';
import { snareRingCases } from './ring_bed';

vi.setConfig({ testTimeout: LOOP_MS });

const ID = 'stormward_snares';
snareRingCases(ID, [fusionRow(ID)]);
