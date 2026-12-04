// The forms of an item of kind rider (R86, the knight's painter's ask; the lead's order of Dec 4, 2026,
// 3:48 AM MT; game-plan/SCREENS-run.md l.1130, "glowing with a clear golden safety aura"): '' on the
// knight's own item, and the painter's word `safetyRing` on the one item more that R85 orders of the scene
// while the knight's own item says the state risen. The word alone is held here; the scene lists the item
// and holds its list, the knight's painter reads it.
import { describe, expect, it } from 'vitest';
import type { RiderItemForm, WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

describe('RiderItemForm: the forms of an item of kind rider', () => {
  it('names the knight\'s own item by no word and the safety\'s ring by its own (held by tsc)', () => {
    const forms = Object.keys({ '': true, safetyRing: true } satisfies Record<RiderItemForm, true>);
    expect(forms.sort()).toEqual(['', 'safetyRing']);
  });

  it('each is a form an item carries, and the two are told apart by the form alone', () => {
    const own: RiderItemForm = '';
    const ring: RiderItemForm = 'safetyRing';
    const items: Pick<WorldItem, 'kind' | 'form'>[] = [{ kind: 'rider', form: own }, { kind: 'rider', form: ring }];
    expect(items.filter((i) => i.kind === 'rider' && i.form !== ring)).toEqual([{ kind: 'rider', form: own }]);
  });
});
