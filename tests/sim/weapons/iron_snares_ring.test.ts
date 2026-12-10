// The Iron Snares at the wall of a boss's locked ring (src/sim/weapons/iron_snares.ts, `laid`, read by `drop`).
//
// THE PICK (the weapons' helper's, mailed to the lead Dec 6, 2026, 4:52 PM MT; the plan silent:
// game-plan/BALANCE-weapons.md l.134 gives the snares their places round the knight and no word of a ring),
// by the lead's ruling of 9:58 AM MT for a map's wall: a snare whose trigger circle would pass the wall of a
// locked ring is laid at the wall's inner face, the circle's rim on it, on its own line to the ring's middle.
// No foe comes past a locked ring's wall to spring a snare laid there.
//
// RED FIRST on the src that laid every snare at the plan's place: every case but the keeps. THE KEEPS: at
// the ring's middle every snare lies at the plan's place; a ring that is not locked, and a fight that is
// dead, are no wall. The cases and the bed: ring_bed.ts (snareRingCases). No number of the game is typed here.
import { vi } from 'vitest';
import { checkRows } from './helper';
import { LOOP_MS } from './made_loop';
import { snareRingCases } from './ring_bed';

vi.setConfig({ testTimeout: LOOP_MS });

const ID = 'iron_snares';
/** The first rank, the last rank (the longest line) and the evolved row of the plan's check. */
snareRingCases(ID, [checkRows(ID)[0]!, checkRows(ID).at(-2)!, checkRows(ID).at(-1)!]);
