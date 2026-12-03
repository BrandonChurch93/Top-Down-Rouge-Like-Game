// The maker of src/sound/stages.json: the id of every stage of the mount's mutations, by the line's id and
// the stage's number, both as the data's table of the mutations holds them (src/data/tables.json, read from
// game-plan/BALANCE-build.md). The sound keys a mutation's cue by the stage's id (game-plan/SOUND.md l.365 to
// l.382, X007 to X024); the rules tell it the line and the stage's number (the contract's mutationStage).
//
// The file is a stand-in on the sound's side: the whole of the data's tables is 79 KB in the game's chunk for
// these ids alone (MEASURED, work/reports/core_math_builder.md, SOUND 6b). It is made here and never mended by
// hand; tests/sound/contract3.test.ts fails when the table moves and the file does not.
// To write it: SOUND_STAGES_WRITE=1 npx vitest run tests/sound/contract3.test.ts
import { dataTable } from '../../../src/data/index';

export const STAGES_FILE = 'src/sound/stages.json';

/** Line id to stage number to stage id, in the table's order. */
export function makeStages(): Record<string, Record<string, string>> {
  const table = dataTable('mutations');
  return Object.fromEntries(
    table.order.map((line) => [line, Object.fromEntries((table.rows[line]!.stages ?? []).map((stage) => [String(stage.stage), stage.id]))]),
  );
}

export const stagesText = (stages: Record<string, Record<string, string>>): string => `${JSON.stringify(stages, null, 2)}\n`;
