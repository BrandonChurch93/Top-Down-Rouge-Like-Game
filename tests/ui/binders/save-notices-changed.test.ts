// THE STORAGE BANNER'S CHANGED STATE, THE NOTICES' REDUCER'S HALF (the keeper's rows O2851 with O2978; the lead's
// ruling sb47 of Dec 11, 2026, 1:06 AM MT, on game-plan/GAME-PLAN-exact-rules.md l.131, H7: "If shared progress
// changed while blocked, do not overwrite it automatically; offer export of temporary progress or return to the
// existing saved profile"): "The banner of rule BN then reads the changed state: one sentence and two small
// buttons. The first is Export code (the key that stands, menu.save.export_btn ...). The second is the return to
// the existing saved profile ... Retry save is not offered in that state."
//
// The four additions to src/ui/binders/save_notices.ts are lent by the screens' helper 3 (his word of Dec 11,
// 2026, 1:19 AM MT): `NoticeView.changed`, `CHANGED_SAYS`, `CHANGED_OFFERS`, the row of the return, and the one
// line of `press` that reads the state. Held here: what a press asks in that state, and that a view that names
// no state is answered as it was. The words are the data's (two marked picks of the data's builder, working
// words until the planning side's or Brandon's word); none is typed here.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { NOTICE_DEED } from '../../../src/app/trouble';
import { CHANGED_OFFERS, CHANGED_SAYS, GROUNDS, OFFERS, SAYS, TROUBLES, press } from '../../../src/ui/binders/save_notices';
import { hasWords, words } from '../../../src/ui/words';

/** The deed a press asks and what follows it, or null where the press is not the notice's. */
const asks = (view: Parameters<typeof press>[0], control: string): { deed: unknown; then: unknown } | null => {
  const step = press(view, control);
  return step !== null && step.kind === 'deed' ? { deed: step.deed.type, then: step.then } : null;
};
/** Every offer any state of any trouble names. */
const EVERY = [...new Set([...TROUBLES.flatMap((trouble) => OFFERS[trouble]), ...CHANGED_OFFERS])];

describe('the storage banner in its changed state (sb47; exact rules H7, l.131)', () => {
  it('says one sentence of its own and offers two ways on, each a line of the data; the first is the storage banner\'s own Export code, and Retry save is none of them', () => {
    expect(hasWords(CHANGED_SAYS)).toBe(true);
    expect(words(CHANGED_SAYS)).not.toBe(words(SAYS.storage!));
    for (const says of Object.values(SAYS)) expect(CHANGED_SAYS).not.toBe(says);
    expect(CHANGED_OFFERS).toHaveLength([OFFERS.storage[0], OFFERS.storage[1]].length);
    for (const offer of CHANGED_OFFERS) expect(hasWords(offer)).toBe(true);
    const exportOf = OFFERS.storage.filter((offer) => asks({ trouble: 'storage', ground: 'title' }, offer)?.deed === NOTICE_DEED.exportCode);
    expect(exportOf).toHaveLength(1);
    expect(CHANGED_OFFERS[0]).toBe(exportOf[0]);
    const retry = OFFERS.storage.filter((offer) => asks({ trouble: 'storage', ground: 'title' }, offer)?.deed === NOTICE_DEED.retry);
    expect(retry).toHaveLength(1);
    expect(CHANGED_OFFERS).not.toContain(retry[0]);
    // The return is no offer of any trouble's plain state.
    for (const trouble of TROUBLES) expect(OFFERS[trouble]).not.toContain(CHANGED_OFFERS[1]);
  });

  it('a press in that state: Export code asks the export, the return asks the store read again, each staying on the screen; Retry save and every other offer are not the notice\'s', () => {
    for (const ground of GROUNDS) {
      const view = { trouble: 'storage', ground, changed: true } as const;
      expect(asks(view, CHANGED_OFFERS[0]), ground).toEqual({ deed: NOTICE_DEED.exportCode, then: 'stay' });
      expect(asks(view, CHANGED_OFFERS[1]), ground).toEqual({ deed: NOTICE_DEED.loadSaved, then: 'stay' });
      for (const control of EVERY) if (!CHANGED_OFFERS.includes(control as (typeof CHANGED_OFFERS)[number])) expect(press(view, control), `${ground}: ${control}`).toBeNull();
    }
  });

  it('the state is the storage banner\'s alone, and a view that names none is answered as it was: the return is asked by no other notice', () => {
    for (const trouble of TROUBLES) {
      for (const ground of GROUNDS) {
        for (const control of EVERY) {
          const plain = press({ trouble, ground }, control);
          expect(plain === null, `${trouble} on ${ground}: ${control}`).toBe(!OFFERS[trouble].includes(control));
          // The step but the view it carries on (the view is the one given, state and all).
          const asked = (step: ReturnType<typeof press>): unknown => (step === null ? null : { ...step, view: null });
          expect(asked(press({ trouble, ground, changed: false }, control))).toEqual(asked(plain));
          if (trouble !== 'storage') expect(asked(press({ trouble, ground, changed: true }, control)), `${trouble} on ${ground}, told the state: ${control}`).toEqual(asked(plain));
        }
      }
    }
  });
});
