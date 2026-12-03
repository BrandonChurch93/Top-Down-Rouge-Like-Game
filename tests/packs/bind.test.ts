// The binder against the composed files: the sample packs, laid by the binder from the list and the store's
// answers, are the composed pages of the sample packs, element for element.
import { describe, expect, it } from 'vitest';
import { A, B, BASE_PCT, LONG, SHAPES, TEXT_PCTS, carried, laid, launched, pack, plain, toList, toPack } from './helpers';

describe('the binder lays what was composed', () => {
  it('the list of the three samples is the composed list, on the four shapes at the three Text sizes', async () => {
    const p = await launched();
    await toList(p);
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      expect(plain(await laid(p, shape.family, pct)), `${shape.family} ${pct}`).toEqual(plain(carried('packs', 'three_packs', shape.family, pct)));
    }
  });
  it('the page of Sample Pack A is the composed page, on the four shapes at the three Text sizes', async () => {
    const p = await launched();
    await toPack(p, A);
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      expect(plain(await laid(p, shape.family, pct)), `${shape.family} ${pct}`).toEqual(plain(carried('pack_page', 's06_cancelled', shape.family, pct)));
    }
  });
  it('the long sample and the owned sample hold their own words and things on the page', async () => {
    for (const id of [B, LONG]) {
      const p = await launched();
      await toPack(p, id);
      for (const shape of SHAPES) {
        const file = await laid(p, shape.family, BASE_PCT);
        const tiles = file.elements.find((el) => el.name === 'contents')!.children!;
        expect(tiles.map((t) => t.children!.find((c) => c.name_id !== undefined)!.name_id)).toEqual(pack(id).gives);
      }
    }
  });
});
