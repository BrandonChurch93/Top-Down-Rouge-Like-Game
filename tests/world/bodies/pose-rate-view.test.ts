// THE POSES A SECOND OF A REGULAR'S WALK ARE READ FROM THE DATA'S VIEW (the keeper's row O1448: "The bodies read
// `regular_move_pose_rate_per_s` out of the words of the plan's table by a pattern, and no view of the data is asked
// for it"). The view is the data's (src/data/views.ts, RegularMovePoseRate; its file and line in
// src/data/provenance/views.json). No number of the game is typed here: both sides are read.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { views } from '../../../src/data/index';
import { GAITS, regularClipTable } from '../../../src/world/bodies/plan';

const PLAN_TS = 'src/world/bodies/plan.ts';

describe('THE POSES A SECOND OF A REGULAR\'S WALK ARE THE DATA\'S VIEW (O1448)', () => {
  it('the table of a regular holds the view\'s rate for every gait, and the gaits are the view\'s in its order', () => {
    const view = views.regularMovePoseRate;
    expect([...GAITS]).toEqual(view.order);
    for (const gait of GAITS) {
      expect(regularClipTable().movePoseRate[gait], gait).toBe(view.perS[gait]);
      expect(view.perS[gait], gait).toBeGreaterThan(0);
    }
  });

  it('plan.ts asks the view by name, and reads the plan\'s name by no pattern over the words of a cell', () => {
    const lines = readFileSync(PLAN_TS, 'utf8').split('\n');
    expect(lines.some((l) => l.includes('views.regularMovePoseRate'))).toBe(true);
    expect(lines.filter((l) => l.includes(views.regularMovePoseRate.name) && l.includes('numbers('))).toEqual([]);
  });
});
