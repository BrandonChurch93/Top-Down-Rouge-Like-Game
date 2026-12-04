// O173: a value of the plan is read by the data's name wherever the data names it. plan-lines.json (made from
// game-plan/ by plan-lines.mjs) keeps the lines src/data names nowhere, and those the Python scripts of
// assets-src/ read (they read no TypeScript). The day the data names another line under the same name
// (asked of the data's painter, Dec 3: the rim's six, the ring's five and the ice's colour), plan.ts reads it
// there with no edit, and this test stays green as long as the two say the same.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settingWord, settings } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { LINES_IN_DATA, lineColour, lineInData, lineNumber, veteranRing } from '../../../src/world/bodies/plan';
import kept from '../../../src/world/bodies/plan-lines.json';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

type Name = keyof typeof kept.values;
const NAMES = Object.keys(kept.values) as Name[];

describe('the plan\'s values by the data\'s names', () => {
  it('reads the level a veteran is from by the data\'s setting, and keeps no line of its own for it', () => {
    expect(veteranRing().fromLevel).toBe(settingNumber('elite_veteran_from_level'));
    expect(NAMES).not.toContain('veteran_from_level');
  });
  it('takes a line from the data exactly where the data holds its name (red control: a name neither holds)', () => {
    for (const name of NAMES) expect(lineInData(name), name).toBe(Object.hasOwn(settings, name));
    for (const name of LINES_IN_DATA) expect(lineInData(name), name).toBe(true);
    expect(lineInData('no_such_line' as Name)).toBe(false);
  });
  it('says the same by the data\'s name as by the plan\'s line, wherever both stand', () => {
    for (const name of NAMES) {
      const line = kept.values[name];
      if (typeof line.value === 'number') expect(lineNumber(name), name).toBe(line.value);
      else expect(lineColour(name), name).toBe(parseInt(line.value.slice(1), 16));
      if (!Object.hasOwn(settings, name)) continue;
      if (typeof line.value === 'number') expect(settingNumber(name as SettingName), name).toBe(line.value);
      else expect(settingWord(name as SettingName).toLowerCase(), name).toBe(line.value.toLowerCase());
    }
  });
});
