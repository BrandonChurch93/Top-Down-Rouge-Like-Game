// THE LENGTHS OF THE LEVEL UP MOMENT AS THE SETTINGS SAY THEM (kit/addenda/037, "The settings"; RED FIRST): the
// one reader of the moment (src/app/hand-moment/data.ts) gives each length by its setting's name, and the
// lengths of the game stand to each other as the moment needs them. No length is typed: each is read off the
// data by its name, and each relation is counted in the steps the contract's own `ticksOf` makes of them.
import { describe, expect, it, vi } from 'vitest';
import { momentData, stageData } from '../../../src/app/hand-moment/data';
import { holds } from '../../../src/app/hand-moment/index';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { READS_MOMENT_DATA_MS } from './patience';

vi.setConfig({ testTimeout: READS_MOMENT_DATA_MS });

const NONE = 0;
/** A whole share: a unit, not a number of the game. */
const WHOLE = 1;

describe('the reader of the Level Up moment', () => {
  it('gives the player each length by its setting of kit/addenda/037, and the guard as the rules hold it', () => {
    expect(momentData()).toEqual({
      inputOpensS: settingNumber('level_up_input_opens_s'),
      reduceMotionInputOpensS: settingNumber('level_up_reduce_motion_input_opens_s'),
      choiceS: settingNumber('level_up_choice_s'),
      chainSwapS: settingNumber('level_up_chain_swap_s'),
      chainInputOpensS: settingNumber('level_up_chain_input_opens_s'),
      guardS: settingNumber('card_input_delay_s'),
    });
  });

  it('gives the stage each length by its setting, the sizes of the words in their order', () => {
    expect(stageData()).toEqual({
      headingFromS: settingNumber('level_up_heading_from_s'),
      headingS: settingNumber('level_up_heading_s'),
      headingScales: settingNumbers('level_up_heading_scales'),
      reduceMotionFadeS: settingNumber('level_up_reduce_motion_fade_s'),
      choiceLiftFromS: settingNumber('level_up_choice_lift_from_s'),
      choiceLiftS: settingNumber('level_up_choice_lift_s'),
    });
  });

  it('is read anew each time: what it gives is no one thing two askers share', () => {
    expect(momentData()).not.toBe(momentData());
    expect(stageData().headingScales).not.toBe(stageData().headingScales);
  });
});

describe('the lengths of the game, as the moment needs them', () => {
  it('holds the rules through an entrance for its length less the guard, in both forms, and through the whole choice', () => {
    const data = momentData();
    const guard = ticksOf(data.guardS);
    expect(holds(data, false)).toEqual({
      entrance: ticksOf(data.inputOpensS) - guard,
      choice: ticksOf(data.choiceS),
      swap: ticksOf(data.chainSwapS) + ticksOf(data.chainInputOpensS) - guard,
    });
    expect(holds(data, true).entrance).toBe(ticksOf(data.reduceMotionInputOpensS) - guard);
    // Each length is the longer: the app's gate, not the rules' guard, says when the first press is heard (rule 10).
    expect(holds(data, false).entrance).toBeGreaterThan(NONE);
    expect(holds(data, true).entrance).toBeGreaterThan(NONE);
    expect(holds(data, false).swap).toBeGreaterThan(NONE);
  });

  it('has the words whole before the gate opens, moving and under Reduce Motion', () => {
    const moment = momentData(), stage = stageData();
    expect(ticksOf(stage.headingFromS) + ticksOf(stage.headingS)).toBeLessThanOrEqual(ticksOf(moment.inputOpensS));
    expect(ticksOf(stage.headingFromS) + ticksOf(stage.reduceMotionFadeS)).toBeLessThanOrEqual(ticksOf(moment.reduceMotionInputOpensS));
  });

  it('has the dim lifted by the step the ride goes on', () => {
    const moment = momentData(), stage = stageData();
    expect(ticksOf(stage.choiceLiftFromS) + ticksOf(stage.choiceLiftS)).toBeLessThanOrEqual(ticksOf(moment.choiceS));
  });

  it('ends the words at their own size: the last of the sizes is the whole', () => {
    const sizes = stageData().headingScales;
    expect(sizes.length).toBeGreaterThan(NONE);
    expect(sizes[sizes.length - 1]).toBe(WHOLE);
    for (const size of sizes) expect(size).toBeGreaterThan(NONE);
  });
});
