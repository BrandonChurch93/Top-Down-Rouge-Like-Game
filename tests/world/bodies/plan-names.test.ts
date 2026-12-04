// O173: a value of the plan is read by the data's name where the data names it. plan-lines.json (made from
// game-plan/ by plan-lines.mjs) keeps only the lines src/data names nowhere, and the lines the Python scripts
// of assets-src/ read (LINES_IN_DATA: the same names in both, bound in painter.test.ts).
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../../src/data/index';
import { LINES_IN_DATA, veteranRing } from '../../../src/world/bodies/plan';
import kept from '../../../src/world/bodies/plan-lines.json';

const NAMES = Object.keys(kept.values);
const OWN = NAMES.filter((n) => !(LINES_IN_DATA as readonly string[]).includes(n));

describe('the plan\'s values by the data\'s names', () => {
  it('reads the level a veteran is from by the data\'s setting, and keeps no line of its own for it', () => {
    expect(veteranRing().fromLevel).toBe(settingNumber('elite_veteran_from_level'));
    expect(NAMES).not.toContain('veteran_from_level');
  });
  it('keeps as its own lines only names the data does not hold (red control: a name the data holds)', () => {
    expect(OWN.length).toBeGreaterThan(0);
    for (const name of OWN) expect(Object.hasOwn(settings, name), `${name} is a setting of src/data now: read it by settingNumber or settingWord and add it to LINES_IN_DATA`).toBe(false);
    expect(Object.hasOwn(settings, LINES_IN_DATA[0])).toBe(true);
  });
});
