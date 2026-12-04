// "The thing in focus is shown by the Store's own preview, where its kind has one" (game-plan/PACKS.md
// section 5). The Store's binder names the place of each kind's preview (`previewPlaces()`, src/ui/binders/
// store.ts: a weapon in the medallion, a look on the plinth) and reads the place a file holds from the file's
// own parts (`previewOn`). This test holds what the pack pages lay (src/packs/bind.ts) against both.
import { describe, expect, it, vi } from 'vitest';
import catalogue from '../../src/data/catalogue.json';
import { KINDS, kindKey } from '../../src/packs/list';
import { CONTROL } from '../../src/packs/view';
import { previewOn, previewPlaces } from '../../src/ui/binders/store';
import type { LayoutElement } from '../../src/ui/layouts';
import { sampleList } from '../../src/packs/test-adapter';
import { SHAPES, TEXT_PCTS, carried, laid, launched, toPack } from './helpers';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
vi.setConfig({ testTimeout: READ_MS });

const groups = (catalogue as unknown as { groups: Record<string, { order: string[] }> }).groups;
const GROUP = 'Store and Outfitter / ';
/** The Store's place for a thing: the place of the kind whose catalogue group holds it. */
const placeOf = (thing: string) => previewPlaces().find((p) => groups[`${GROUP}${p.kind}`]?.order.includes(thing));
/** What a page shows: without the elements the binder hid. */
const visible = (els: LayoutElement[]): LayoutElement[] => els.filter((e) => e.hidden !== true).map((e) => (e.children ? { ...e, children: visible(e.children) } : e));
/** The shapes for which a page was composed with the medallion (the page at rest shows a weapon in it). */
const withMedallion = (family: string): boolean => previewOn(carried('pack_page', 's06_cancelled', family).elements) === 'medallion';

describe('a pack thing\'s preview is the Store\'s own (PACKS.md section 5)', () => {
  it('the Store names a place for each of the six kinds a pack\'s tile names, and every thing of the sample packs has one', () => {
    const places = previewPlaces();
    for (const place of places) expect(groups[`${GROUP}${place.kind}`], place.kind).toBeDefined();
    const keys = new Set(places.flatMap((place) => groups[`${GROUP}${place.kind}`]!.order.map((id) => kindKey(id))));
    expect([...keys].sort()).toEqual([...KINDS].sort());
    for (const pack of sampleList.packs) for (const thing of pack.gives) expect(placeOf(thing), thing).toBeDefined();
    // Both places are in use, or the test below would hold nothing against one of them.
    expect(new Set(sampleList.packs.flatMap((p) => p.gives.map((t) => placeOf(t)!.where)))).toEqual(new Set(['medallion', 'plinth']));
  });

  it('a thing tapped or in focus stands in the place the Store gives its kind, and never in the other', async () => {
    const seen = new Set<string>();
    for (const pack of sampleList.packs) {
      const p = await launched();
      await toPack(p, pack.id);
      for (const thing of pack.gives) for (const how of ['tapped', 'focus'] as const) {
        p.pages.focus(null);
        if (how === 'tapped') expect(p.pages.act(CONTROL.thing(thing)), thing).toBe(true); else p.pages.focus(CONTROL.thing(thing));
        const want = placeOf(thing)!.where;
        for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
          const at = `${pack.id} ${thing} ${how} ${shape.family} ${pct}`;
          const held = previewOn(visible((await laid(p, shape.family, pct)).elements));
          // A look stands on the plinth on every shape. A weapon stands in the medallion on the shapes composed
          // with one; on the two phones no page was composed with a medallion and the weapon stands in the
          // picture's box with no plinth under it.
          if (want === 'plinth' || withMedallion(shape.family)) expect(held, at).toBe(want);
          else expect(held, at).toBeNull();
          seen.add(`${want} ${shape.family} ${held}`);
        }
      }
    }
    // What was seen, whole: the plinth on four shapes, the medallion on the two it was composed for.
    expect([...seen].sort()).toEqual([
      ...SHAPES.map((s) => `medallion ${s.family} ${withMedallion(s.family) ? 'medallion' : 'null'}`),
      ...SHAPES.map((s) => `plinth ${s.family} plinth`),
    ].sort());
    expect(SHAPES.filter((s) => withMedallion(s.family)).length).toBeGreaterThan(0);
  });
});
