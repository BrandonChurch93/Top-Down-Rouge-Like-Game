// The Stormward Snares at a map's wall (src/sim/weapons/stormward_snares.ts drops by the Iron Snares' own
// drop: iron_snares.ts, dropOnCooldown, `drop`, `laid`).
//
// THE RULING (the lead's, Dec 6, 2026, 9:58 AM MT, the plan silent: game-plan/BALANCE-weapons.md l.1106 keeps
// the Snares' places for the fusion and has no word of a map's wall): "(a) a snare's jaw past a wall laid at
// the face". FOUND by the helper's list of that morning (work/reports/weapons_helper.md): the line behind a
// knight whose back is to a wall lay past the wall, where no foe can come and no snap calls a bolt. The face
// is the wall's inner face in the field's own word (state.field.bounds; a gate lies on it and is the wall
// here). PICK (iron_snares.ts, `laid`): the snare's trigger circle lies inside the face, its rim on it.
//
// RED FIRST on the src that laid every snare at the plan's place: every case but the keep. THE KEEP: where
// no place of a drop comes within the trigger's radius of a face, every snare lies at the plan's place.
// The cases and the bed: wall_bed.ts (snareCases). No number of the game is typed here.
import { vi } from 'vitest';
import { fusionRow } from './helper';
import { LOOP_MS } from './made_loop';
import { snareCases } from './wall_bed';

vi.setConfig({ testTimeout: LOOP_MS });

const ID = 'stormward_snares';

snareCases(ID, [fusionRow(ID)]);
