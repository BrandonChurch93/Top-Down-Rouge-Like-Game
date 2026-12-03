// The files of the plan and the data the riders' tests read, as they stand in the clone.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildData, levelId } from '../../src/sim/contract/index';
import { BALANCE_FILE, BUILD_FILE, CORRECTED_OUTPUT_FILE, MODEL_FILE, MODEL_OUTPUT_FILE, SYSTEMS_FILE } from '../../bots/plan';
import { levelFactsOf } from '../../bots/command';

export const ROOT = join(__dirname, '..', '..');
export const read = (file: string): string => readFileSync(join(ROOT, file), 'utf8');

export const data = buildData();
/** The level of Phase 1 (ruling O1): the first level of the first land, as the data's own id. */
export const LEVEL_ID = levelId({ land: data.tables.levels[0]!.number, level: data.tables.levels[0]!.levels[0]!.level });
export const level = levelFactsOf(LEVEL_ID, data);

export const balanceText = read(BALANCE_FILE);
export const modelOutputText = read(MODEL_OUTPUT_FILE);
/** The corrected copy's output (kit/addenda/004-the-model-corrected.md, rule 1): the model's reading for the riders. */
export const correctedOutputText = read(CORRECTED_OUTPUT_FILE);
export const modelText = read(MODEL_FILE);
export const systemsText = read(SYSTEMS_FILE);
export const buildText = read(BUILD_FILE);

/** The plan's tables as the pipeline made them: the riders' own reader is checked against it. */
export const balanceTables = (JSON.parse(read('src/data/plan-tables/BALANCE.json')) as { tables: { header: string[]; id: string; rows: string[][] }[] }).tables;
