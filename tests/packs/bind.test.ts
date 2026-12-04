// The binder against the composed files: the sample packs, laid by the binder from the list and the store's
// answers, are the composed pages of the sample packs, element for element.
import { describe, expect, it, vi } from 'vitest';
import type { LayoutElement } from '../../src/ui/layouts';
import { createTestStore } from '../../src/packs/test-adapter';
import { A, B, BASE_PCT, LONG, SHAPES, TEXT_PCTS, carried, laid, launched, pack, phone, plain, toList, toPack } from './helpers';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
vi.setConfig({ testTimeout: READ_MS });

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
  it('the page of the owned sample is the composed page of a pack already owned, box for box', async () => {
    const p = await launched();
    await p.pages.settled();
    await toPack(p, B);
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      expect(plain(await laid(p, shape.family, pct)), `${shape.family} ${pct}`).toEqual(plain(carried('pack_page', 's09_already_owned', shape.family, pct)));
    }
  });
  it('a pack of the eleven things the long page was composed with is that page, box for box', async () => {
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      const composed = carried('pack_page', 'long_pack', shape.family, pct);
      const things = composed.elements.find((el) => el.name === 'contents')!.children!.map((t) => t.children!.find((c) => c.name_id !== undefined)!.name_id!);
      const samples = createTestStore().list;
      const list = { ...samples, packs: samples.packs.map((k) => (k.id === LONG ? { ...k, gives: things } : k)) };
      const p = phone(createTestStore(undefined, list));
      await p.pages.launch();
      await p.pages.settled();
      await toPack(p, LONG);
      expect(plain(await laid(p, shape.family, pct)), `${shape.family} ${pct}`).toEqual(plain(composed));
    }
  });
  it('the long sample of twelve stands on the long page\'s own boxes and grid, a row longer where the twelfth asks one', async () => {
    const p = await launched();
    await toPack(p, LONG);
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      const composed = carried('pack_page', 'long_pack', shape.family, pct).elements.find((el) => el.name === 'contents')! as LayoutElement & { content_h: number };
      const mine = (await laid(p, shape.family, pct)).elements.find((el) => el.name === 'contents')! as LayoutElement & { content_h: number };
      const where = `${shape.family} ${pct}`;
      expect(mine.box, where).toEqual(composed.box);
      const [first, ...rest] = composed.children!;
      const xs = [...new Set(composed.children!.map((t) => t.box![0]))];
      const ys = [...new Set(composed.children!.map((t) => t.box![1]))];
      for (const tile of mine.children!) {
        expect(tile.box!.slice(2), where).toEqual(first!.box!.slice(2));
        expect(xs, where).toContain(tile.box![0]);
      }
      const rows = new Set(mine.children!.map((t) => t.box![1]));
      const more = rows.size - ys.length;
      expect(more === 0 || more === 1, where).toBe(true);
      const step = rest.length > 0 && ys.length > 1 ? ys[1]! - ys[0]! : 0;
      expect(mine.content_h, where).toBe(composed.content_h + more * step);
    }
  });
});
