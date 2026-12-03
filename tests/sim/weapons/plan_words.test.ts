// The weapons' numbers that stand in the plan's words alone (src/sim/weapons/plan_words.ts): each is read
// through the data's prose view when the data holds one, and until then from the plan's own kept cell.
import { describe, expect, it } from 'vitest';
import { planTable, proseNumber, views } from '../../../src/data/index';
import type { ProseValueName } from '../../../src/data/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import type { PlanWord } from '../../../src/sim/weapons/plan_words';

const NAMES: PlanWord[] = [
  'w_pyre_ring_from_L', 'w_pyre_second_ring_after_s', 'w_snares_armed_after_s', 'w_snares_line_first_L', 'w_snares_line_gap_L',
  'w_snares_ring_L_evolved', 'w_snares_ring_first_deg_evolved', 'w_mire_place_gap_radii',
];

describe('the weapons\' numbers of the plan\'s words', () => {
  for (const name of NAMES) {
    it(`${name} is a number the plan gives${name in views.prose ? ', read through the data\'s view' : ' (stand-in: no view holds it yet)'}`, () => {
      const v = planWord(name);
      expect(Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThan(0);
      if (name in views.prose) expect(v).toBe(proseNumber(name as ProseValueName));
    });
  }

  it('the stand-in reads the plan\'s own kept table: the timing table of the weapons holds a row for each key it reads', () => {
    const timing = planTable('BALANCE-weapons').tables.find((t) => t.header.includes('Angles and path'))!;
    for (const key of ['pyre', 'snares']) expect(timing.rows.some((r) => r[0] === key)).toBe(true);
  });
});
