// The two numbers of the chest's show that the data does not hold yet, handed in by the test, here and nowhere
// else, and said so (the lead's order of Dec 5, 2026, 11:10 AM MT: "chest_reduce_motion_fade_s once the datas
// child has it; until then the test hands the number in and says so"). Both are kit/addenda/030's: the fade is
// its one new setting ("chest_reduce_motion_fade_s = 0.20 s", the number of game-plan/GAME-PLAN-settings.md
// l.98), and the most flashes are its rule 11 ("no light of the show flashes more than three times in any one
// second"), which has no name in the data: a row is asked of the data's builder. When the data has them, this
// file goes and src/app/chest-show/data.ts reads them by name.
import type { Handed } from '../../../src/app/chest-show/data';

export const HANDED: Handed = { fadeS: 0.2, flashesMost: 3 };

/** A test of this folder reads the data of the sounds and of the settings: its own time limit, in ms, not vitest's. */
export const READS_SHOW_DATA_MS = 60_000;
