// THE QUARRELMASTER HIT IN HIS OPENING (src/world/bodies/big/quarrelmaster.ts): the game as it is.
// RULED by the lead on Dec 8, 2026, 3:31 AM MT on the look's sheets: "THE FLINCH IN THE OPENING: THE GAME AS IT
// IS ... the winded key recoiled by code keeps him down. FLINCH_IN_THE_OPENING and its lines come OUT of your
// file: a refused look does not sleep in the code of the game." Measured here: he keeps the winded key and no bow
// through every tick of an opening he is hit in, and his file gives out no name of a flinch.
// KILLED IN IT: ./death-in-opening.test.ts.
// Every number is read by name from the body's clips; a tick typed here is a tick of the test's own asking.
import { describe, expect, it } from 'vitest';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { layeredPoseAt } from '../../../../src/world/bodies/big/layered';
import * as quarrelmaster from '../../../../src/world/bodies/big/quarrelmaster';
import { quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';

const body = quarrelmasterBody();
const clips = body.clips;
const LONG = clips.times.opening, FLINCH = clips.flinch.ticks;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, speed: 0, ...over });
const opening = (over: Partial<BigMoment> = {}): BigMoment => at({ state: 'opening', stateSince: 0, until: LONG, open: true, ...over });
/** The ticks of the opening the test hits him at: its first, one in its middle, and the last a whole flinch fits after. */
const HITS = [0, Math.floor(LONG / 2), LONG - FLINCH];
const shows = (m: BigMoment, now: number) => body.lay(layeredPoseAt(body, m, now), body.momentOf ? body.momentOf(m) : m, 0, now);

describe('the Quarrelmaster hit in his opening, as the game is', () => {
  it('holds no look of a flinch in the opening: the refused look is out of his file', () => {
    expect(Object.keys(quarrelmaster).filter((name) => /flinch/i.test(name))).toEqual([]);
  });

  it('keeps the winded key and no bow through every tick of an opening he is hit in', () => {
    expect(FLINCH).toBeGreaterThan(0);
    expect(LONG).toBeGreaterThan(FLINCH);
    for (const hitAt of HITS) {
      for (let now = 0; now < LONG; now++) {
        const m = opening({ hitAt });
        expect(body.ownPose?.(m, now), `hit at ${hitAt}, tick ${now}`).toBeUndefined();
        const pose = layeredPoseAt(body, m, now), s = shows(m, now);
        expect(pose.clip, `hit at ${hitAt}, tick ${now}`).toBe('open');
        expect(s.body.startsWith('open-'), `hit at ${hitAt}, tick ${now}: ${s.body}`).toBe(true);
        expect(s.bow).toBeUndefined();
      }
    }
  });
});
