// The values of the plan that the test scene reads. None is typed.
// Every named setting comes from src/data/settings.json, by name (SettingName) and with the check of
// settingNumber: the caps, the visible area and its two aspects, the step, the frame cap, the riding
// speed. Where each was read in the plan
// (file and line) comes from plan-values.json, which tools/plan-values.mjs makes from game-plan/ and
// checks against src/data/: `npm test` and `npm run build` stop when the two differ.
// What src/data/ gives no typed access to stays read from plan-values.json: the number of the row rule
// (not a named setting of the plan), the four reference shapes and the drawn sizes of the enemy classes.
//
// PICK, a stand-in (src/data/index.ts l.4 to l.14): the typed access of src/data/index.ts imports
// every data file at its top, and the bundler keeps them all. Since main 02b9441 the made data names
// no outside address, so the build passes either way; what is left is the size. MEASURED on Dec 2,
// 2026 with `npm run build`, both ways: with settingNumber imported from '../../data' dist/ is
// 2,399,825 bytes (its main file 2,339,888); with settings.json imported here by itself dist/ is
// 515,441 bytes (its main file 455,504). The smaller one is kept: settings.json alone, with the types
// of index.ts (a type-only import, which ships nothing) and the same check as its settingNumber.
// To undo, once index.ts no longer pulls in every file: import settingNumber from '../../data' and
// drop the function below and the import of settings.json.
import values from './plan-values.json';
import settingsJson from '../../data/settings.json';
import type { Setting, SettingName } from '../../data';
import type { CapRow, CapRule, ViewRule } from '../../core/window';

export interface PlanValue { value: number; file: string; line: number }

/** A name of plan-values.json that is a named setting of src/data/ (a name that is not one does not compile). */
type Named = Exclude<keyof typeof values.values, 'cap_row_ipad_min_short_side_pt'> & SettingName;

const settings = settingsJson as unknown as Record<SettingName, Setting>;

/** A setting that is one number: the same check as settingNumber of src/data/index.ts. */
function settingNumber(name: SettingName): number {
  const s = settings[name];
  if (!s || s.kind !== 'number' || typeof s.value !== 'number') throw new Error('setting ' + name + ' is not a number in src/data/settings.json');
  return s.value;
}

function v(name: Named): PlanValue {
  const from = values.values[name];
  return { value: settingNumber(name), file: from.file, line: from.line };
}

/** The plan commit; tools/plan-values.mjs fails when it is not the one of src/data/MANIFEST.json. */
export const PLAN_COMMIT: string = values.planCommit;

export const viewRule: ViewRule = {
  areaL2: v('view_area_L2').value,
  minAspect: v('view_min_aspect').value,
  maxAspect: v('view_max_aspect').value,
};
export const capRule: CapRule = { ipadMinShortSidePt: values.values.cap_row_ipad_min_short_side_pt.value };

export const caps: Record<CapRow, { ordinary: PlanValue; event: PlanValue }> = {
  phone: { ordinary: v('cap_phone'), event: v('cap_event_phone') },
  ipad: { ordinary: v('cap_ipad'), event: v('cap_event_ipad') },
  computer: { ordinary: v('cap_computer'), event: v('cap_event_computer') },
};

export const frameRate: PlanValue = v('frame_cap');
export const simStepHz: PlanValue = v('sim_step_hz');
export const knightRideSpeed: PlanValue = v('knight_ride_speed_L_s');

/** The reference shape of a window of the config: its device scale, whether it is touch, the knight's sprite. */
export const referenceShapes = values.windows as Record<string, {
  shape: string; widthPx: number; heightPx: number; deviceScale: number; touch: boolean;
  visibleWidthL: number; visibleHeightL: number; pxPerL: number; knightSpritePx: number[]; file: string; line: number;
}>;

export const enemyClasses = values.enemyClasses as Record<'Fodder' | 'Light' | 'Medium' | 'Heavy' | 'Elite', {
  drawnLengthL: number; bodyRadiusL: number; hurtRadiusL: number; file: string; line: number;
}>;
export type EnemyClass = keyof typeof enemyClasses;
export const ENEMY_CLASS_NAMES = Object.keys(values.enemyClasses) as EnemyClass[];

/** Every value above with where it came from, for `info()`: a named setting's number is the one of src/data/. */
export const planSources: Record<string, PlanValue & { unit?: string; note?: string }> = Object.fromEntries(
  Object.entries(values.values as Record<string, PlanValue & { unit?: string; note?: string }>).map(([name, from]) => [
    name,
    name === 'cap_row_ipad_min_short_side_pt' ? from : { ...from, value: settingNumber(name as Named) },
  ]),
);
