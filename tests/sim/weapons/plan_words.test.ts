// The weapons' numbers that stand in the plan's words alone (src/sim/weapons/plan_words.ts): each is read
// through the data's prose view and through nothing else (ruling O9).
import { describe, expect, it } from 'vitest';
import { proseNumber, proseNumbers, views } from '../../../src/data/index';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import type { PlanWord } from '../../../src/sim/weapons/plan_words';
import { checkRows, rowSetting } from './helper';

const NAMES: PlanWord[] = [
  'w_pyre_ring_from_L', 'w_pyre_second_ring_after_s', 'w_snares_armed_after_s', 'w_snares_line_first_L', 'w_snares_line_gap_L',
  'w_snares_ring_L_evolved', 'w_snares_pull_s_evolved', 'w_mire_place_gap_radii',
];

describe('the weapons\' numbers of the plan\'s words', () => {
  for (const name of NAMES) {
    it(`${name} is a view of the data, and is read through it`, () => {
      expect(name in views.prose).toBe(true);
      const v = planWord(name);
      expect(Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThan(0);
      expect(v).toBe(proseNumber(name));
    });
  }

  it('the Maw\'s angles are the view\'s list, one for each jaw of the evolved row', () => {
    const degs = planWords('w_snares_ring_deg_evolved');
    expect(degs).toEqual(proseNumbers('w_snares_ring_deg_evolved'));
    expect(degs.length).toBe(rowSetting('w_snares_count', checkRows('iron_snares').at(-1)!));
  });
});
