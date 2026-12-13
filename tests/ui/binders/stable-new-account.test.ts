// THE NEW MARK OF A MOUNT WON, THE ACCOUNT'S HALF (the map's row O2722, G2's half, piece A of three).
// THE PLAN: game-plan/LEAD-RULINGS.md LR247 with LR430: "the NEW badge stands on the new thing, on a tab that
// holds one and on Main's entry to that screen, from the moment the thing is revealed, won or granted until the
// player has focused it once."; LR430 (1) as LR511 (17)(ae) amends it: "a focus or a tap on it counts as that."
// THE FAULT: the app writes a mount won into the account's list of the new (src/app/settle.ts: "The NEW mark of a
// mount won is written here (`fresh`); no screen shows it on a mount or takes it out yet (the Stable's, its
// binder's owner's)"). The Stable's view holds nothing of that list and a tap on a mount's tile asks no deed, so
// the mark of a mount won is never taken out.
// WHAT THIS FILE HOLDS, of the binder's road alone (no file is read, no tag is looked for: the tag in sight is
// piece B and waits on a composed room): the view of an account names its new MOUNTS; a tap on the tile of one
// asks the deed of its seeing (the Store's own, src/ui/binders/store.ts `SEEN_NEW`, which src/app/core.ts takes
// for any id) beside the pick, and keeps the mount marked in the view, with those marked before it, each once; a
// tap on any other tile is the pick alone, as before. No word and no number of the game is typed: mounts, things and the deed are read by name.
import { describe, expect, it } from 'vitest';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { MOUNTS, mountControl, newSaveView, press, viewOf } from '../../../src/ui/binders/stable';
import type { StableView } from '../../../src/ui/binders/stable';
import { ITEMS, SEEN_NEW } from '../../../src/ui/binders/store';

/** The view with what this row adds, read loosely so that the file is typed before and after the cure. */
type Marked = StableView & { fresh?: readonly string[]; tagged?: readonly string[] };
const marked = (view: StableView): Marked => view;
const MOUNT_IDS = MOUNTS.map((m) => m.id);
/** A thing of the Store that is no mount: new in an account, it is no matter of the Stable. */
const OTHER = ITEMS.find((i) => !MOUNT_IDS.includes(i.id));

describe('the new mark of a mount won, the account\'s half (row O2722)', () => {
  it('the fixture: mounts by the data, more than one, and a thing of the Store that is no mount', () => {
    expect(MOUNT_IDS.length).toBeGreaterThan([''].length);
    expect(new Set(MOUNT_IDS).size).toBe(MOUNT_IDS.length);
    expect(OTHER).toBeDefined();
  });

  it('the view of an account names its new mounts, and no other new thing', () => {
    for (const id of MOUNT_IDS) {
      const view = marked(viewOf({ ...emptyKept(), fresh: [OTHER!.id, id] }));
      expect(view.fresh, id).toEqual([id]);
    }
    expect(marked(viewOf({ ...emptyKept(), fresh: [OTHER!.id, ...MOUNT_IDS] })).fresh).toEqual(MOUNT_IDS);
    // In the ACCOUNT'S order, not the data's: the list turned about comes back turned about.
    const turned = [...MOUNT_IDS].reverse();
    expect(turned).not.toEqual(MOUNT_IDS);
    expect(marked(viewOf({ ...emptyKept(), fresh: [...turned, OTHER!.id] })).fresh).toEqual(turned);
  });

  it('an account with no new mount gives the view it gave before: nothing is named', () => {
    for (const fresh of [undefined, [], [OTHER!.id]]) {
      const account = { ...emptyKept(), ...(fresh === undefined ? {} : { fresh }) };
      expect(viewOf(account)).toEqual({ ...newSaveView(), gold: account.gold, owned: [], looks: [], deeds: {} });
    }
  });

  it('a tap on a new mount\'s tile asks the deed of its seeing beside the pick, and the mount stays marked', () => {
    for (const id of MOUNT_IDS) {
      const view: Marked = { ...newSaveView(), fresh: [id] };
      expect(press(view, mountControl(id)), id).toEqual({ kind: 'deed', view: { ...view, picked: id, tagged: [id] }, deed: { type: SEEN_NEW, thing: id }, then: 'stay' });
    }
  });

  it('a tap on a tile of a mount that is not new is the pick alone, in the same view', () => {
    for (const id of MOUNT_IDS) {
      const view: Marked = { ...newSaveView(), fresh: [id] };
      for (const other of MOUNT_IDS.filter((m) => m !== id)) expect(press(view, mountControl(other)), `${id} ${other}`).toEqual({ kind: 'stay', view: { ...view, picked: other } });
    }
    for (const id of MOUNT_IDS) expect(press(newSaveView(), mountControl(id)), id).toEqual({ kind: 'stay', view: { ...newSaveView(), picked: id } });
  });

  it('the mark stays in the view after the account has taken the mount out, and a second tap asks nothing more', () => {
    for (const id of MOUNT_IDS) {
      const start: Marked = { ...newSaveView(), fresh: [id] };
      const tapped = press(start, mountControl(id))!.view;
      const after = marked(viewOf(emptyKept(), tapped));
      expect(after.tagged, id).toEqual([id]);
      expect(after.fresh ?? [], id).toEqual([]);
      expect(press(after, mountControl(id)), id).toEqual({ kind: 'stay', view: { ...after, picked: id } });
    }
  });

  it('the marks gather: two new mounts tapped in turn both stay marked, in the order tapped, and one tapped again stands once', () => {
    for (const a of MOUNT_IDS) {
      for (const b of MOUNT_IDS.filter((m) => m !== a)) {
        const start: Marked = { ...newSaveView(), fresh: [a, b] };
        const one = marked(press(start, mountControl(a))!.view);
        const two = press(one, mountControl(b));
        expect(two, `${a} ${b}`).toEqual({ kind: 'deed', view: { ...one, picked: b, tagged: [a, b] }, deed: { type: SEEN_NEW, thing: b }, then: 'stay' });
        // Tapped again before the page has read the account anew (the view's list still names it): the deed is
        // asked again, which the account takes as nothing to take out, and the mount stands in the marks ONCE.
        const again = press(two!.view, mountControl(a));
        expect(again, `${a} ${b} ${a}`).toEqual({ kind: 'deed', view: { ...two!.view, picked: a }, deed: { type: SEEN_NEW, thing: a }, then: 'stay' });
        expect(marked(again!.view).tagged, `${a} ${b} ${a}`).toEqual([a, b]);
      }
    }
  });
});
