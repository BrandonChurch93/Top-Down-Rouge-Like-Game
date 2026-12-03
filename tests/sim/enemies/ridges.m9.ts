// The M9 rows of the land rule of src/sim/enemies/ridges.ts, read by m9.test.ts: Sand Ridges rides a Jackal
// Raider's Cut-in in the real module. Its card names no danger mark (game-plan/ENEMIES-behaviours.md l.562:
// a "neutral broken tan bracket"; l.564: "No damage or speed status"): its bracket is a neutral cue, counted
// with the cards that lay none.
// This file is the rule's builder's own.
import { none } from './m9-row';
import type { M9Row } from './m9-row';

export const M9_ROWS: readonly M9Row[] = [
  { heading: 'Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger', form: 'regular', lay: none, own: { land: 'LA4', name: 'Jackal Raider' }, rides: 'Cut-in' },
];
