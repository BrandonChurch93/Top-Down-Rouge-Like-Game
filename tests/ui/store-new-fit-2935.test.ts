// Check several awards together against the composed controls. A label on
// a different tile, or hidden beyond the scroll clip, is not a pass.
import { describe, expect, it } from 'vitest';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { bind, itemOf, momentOf, newSaveView, STOCK, tabControl, tileControl } from '../../src/ui/binders/store';
import { words } from '../../src/ui/words';
import type { Rect } from '../../src/ui/window-rule';
import { carried, composedOf, contextOf, FAMILIES, G2_READS_FILES_MS, TEXT_SIZES } from './binders/g2-kit';

const files = carried('store');
const grants = ['dye_galaxy', 'dye_many_coloured', 'dye_obsidian_ember', 'armour_winged_helm'];
const intersects = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;
const inside = (a: Rect, b: Rect) => a.x >= b.x - 0.01 && a.x + a.width <= b.x + b.width + 0.01 &&
  a.y >= b.y - 0.01 && a.y + a.height <= b.y + b.height + 0.01;

describe('Store simultaneous awards (2935)', () => {
  it('keeps one readable tag beside Owned, apart from adjacent controls, with both holding tabs marked', () => {
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const forms = files.filter(f => f.family === family && f.size === size);
      for (const id of grants) for (const storage of family === 'sideways_phone' ? [false, true] : [false]) {
        const view = { ...newSaveView(itemOf(id)!.tab), gold: 0, owned: grants, fresh: grants, picked: id };
        const moment = momentOf(view, forms.map(f => f.moment));
        const of = forms.find(f => f.moment === moment)!;
        const room = roomUnderBanner('store', of.file, moment, storage ? 'storage' : null,
          name => forms.find(f => f.moment === name)?.file ?? null);
        const elements = structuredClone(room.file.elements);
        bind(elements, { ...contextOf('store', of, elements, view), sibling: room.sibling });
        const first = composedOf(room.file, elements);
        const reach = first.controls.find(c => c.id === tileControl(id))!.reach ?? 0;
        const p = composedOf(room.file, elements, { scroll: { [STOCK]: reach } });
        const at = [family, size, id, storage].join(' ');
        const tile = p.controls.find(c => c.id === tileControl(id))!;
        expect(tile.enabled && !tile.unseen, at).toBe(true);
        if (storage) expect(p.controls.some(c => c.id === 'menu.save.retry' && !c.unseen && c.enabled), at).toBe(true);
        const marks = p.items.flatMap(i => i.kind === 'text' && i.text === words('menu.main.new') &&
          i.alpha > 0 && i.sizePx > 0 && i.rect.width >= 3 * i.sizePx && i.rect.height >= i.sizePx &&
          (!i.clip || inside(i.rect, i.clip)) ? [i.rect] : []);
        const own = marks.filter(r => inside(r, tile.drawn));
        expect(own, at).toHaveLength(1);
        const labels = p.items.flatMap(i => i.kind === 'text' && i.text === words('menu.store.owned') &&
          inside(i.rect, tile.drawn) ? [i.rect] : []);
        expect(labels, at).toHaveLength(1);
        expect(intersects(own[0]!, labels[0]!), at).toBe(false);
        for (const tab of ['dyes', 'armour']) {
          const c = p.controls.find(c => c.id === tabControl(tab))!;
          const across = marks.filter(r => intersects(r, c.drawn));
          expect(across, at).toHaveLength(1);
          expect(p.controls.some(other => other !== c && !other.unseen && intersects(across[0]!, other.drawn)), at).toBe(false);
        }
      }
    }
  }, G2_READS_FILES_MS);
});
