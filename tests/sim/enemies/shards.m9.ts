// The M9 rows of the land rule of src/sim/enemies/shards.ts, read by m9.test.ts: Shatter Shards rides a Snow
// Stalker's Cut-in in the real module; its three Bolt lines are the marks counted, each in its tell before
// its disk can hurt (game-plan/ENEMIES-behaviours.md l.573, l.575).
// This file is the rule's builder's own.
import { none } from './m9-row';
import type { M9Row } from './m9-row';

export const M9_ROWS: readonly M9Row[] = [
  { heading: 'Shatter Shards, LA5 Flanker, Skirmisher and Sapper', form: 'regular', lay: none, own: { land: 'LA5', name: 'Snow Stalker' }, rides: 'Cut-in' },
];
