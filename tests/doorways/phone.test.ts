// The proof of game-plan/STORES.md section 4, the fourth line: "One doorway for the phone: Back, pause and
// resume, haptics, keep awake, orientation, open a link, the extra try, purchases ... In the browser each
// does nothing or answers no ... Proved by: a list of the doorway's calls, and a test in which each answers
// no and the game goes on." The list is PHONE_CALLS (src/app/doorways/phone.ts) and PURCHASE_CALLS
// (src/app/doorways/purchases.ts); this is the test.
import { describe, expect, it } from 'vitest';
import { createDoorways } from '../../src/app/doorways/index';
import { HAPTIC_KINDS, ORIENTATIONS, PHONE_CALLS, browserPhone } from '../../src/app/doorways/phone';
import type { PhoneDoorway } from '../../src/app/doorways/phone';
import { PURCHASE_CALLS } from '../../src/app/doorways/purchases';
import { firstRideStart, stepHz } from '../../src/sim/index';
import { SEED, makeCore } from '../app/helpers';

// The test's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// rides the real loop names its own limit, of four minutes at least, and stands on no default).
const RIDE_MS = 240_000;

/** Every call of the doorway, made once in the browser's adapter; what each answered. */
async function callAll(phone: PhoneDoorway): Promise<{ answers: Record<string, unknown>; heard: number }> {
  let heard = 0;
  const hear = (): void => { heard++; };
  const ends = [phone.onBack(hear), phone.onPause(hear), phone.onResume(hear)];
  const answers: Record<string, unknown> = {
    backToSystem: await phone.backToSystem(),
    keepAwake: [await phone.keepAwake(true), await phone.keepAwake(false)],
    haptic: await Promise.all(HAPTIC_KINDS.map((kind) => phone.haptic(kind))),
    holdOrientation: await Promise.all(ORIENTATIONS.map((to) => phone.holdOrientation(to))),
    openLink: await phone.openLink('./licences.html'),
    extraTryOnOffer: await phone.extraTryOnOffer(),
    showExtraTry: await phone.showExtraTry(),
  };
  for (const end of ends) end();
  return { answers, heard };
}

describe('the phone\'s doorway in the browser (game-plan/STORES.md section 4)', () => {
  it('the list of the doorway\'s calls names every call, each under the word the plan names it by', () => {
    const phone = browserPhone();
    expect(Object.keys(PHONE_CALLS)).toEqual(['Back', 'pause and resume', 'haptics', 'keep awake', 'orientation', 'open a link', 'the extra try']);
    expect(Object.values(PHONE_CALLS).flat().sort()).toEqual(Object.keys(phone).sort());
    // Purchases: the doorway is `PurchaseService`, with its `none` adapter.
    expect(Object.keys(createDoorways().purchases).sort()).toEqual([...PURCHASE_CALLS].sort());
  });

  it('M12.4: each call of the phone\'s doorway does nothing or answers no in the browser, and the game goes on', async () => {
    // A run in flight; the doorway is called at a tick's end, as the app would call it.
    const ride = (calls: boolean): Promise<string> => (async () => {
      const core = makeCore();
      core.startRun(firstRideStart(), SEED, 'computer');
      const { phone } = createDoorways();
      for (let i = 0; i < stepHz(); i++) {
        expect(core.step()).toBe(true);
        if (calls) {
          const { answers, heard } = await callAll(phone);
          expect(heard).toBe(0); // a listener is taken and never called
          expect(answers).toEqual({
            backToSystem: false,
            keepAwake: [false, false],
            haptic: HAPTIC_KINDS.map(() => false),
            holdOrientation: ORIENTATIONS.map(() => false),
            openLink: false,
            extraTryOnOffer: false,
            showExtraTry: { rewarded: false, why: 'not_on_offer' },
          });
        }
      }
      expect(core.state()).not.toBeNull();
      return String(core.stateHash());
    })();
    // The game goes on: the run with every call made stands where the run with none stands.
    expect(await ride(true)).toBe(await ride(false));
  }, RIDE_MS);
});
