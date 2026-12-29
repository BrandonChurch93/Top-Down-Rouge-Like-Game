import { expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { show, TO_MAP } from '../../src/ui/binders/credits';
import { CONTINUE } from '../../src/ui/binders/campaign_ending';
import { CHANGED_OFFERS, OFFERS, press } from '../../src/ui/binders/save_notices';
import { compose } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import { underSaveBanner } from '../../src/ui/save-banner';
import { layoutWindow, referenceWindow } from '../../src/ui/window-rule';
import { words, nameOf } from '../../src/ui/words';
import { fileOf, TEXT_SIZES } from './binders/screens3_helpers';

for (const [id, moment, next] of [['campaign_ending', 'ending', CONTINUE], ['credits', 'first_viewing', TO_MAP]] as const) {
  it(`keeps the blocked-save offers and the finale route usable on ${id}`, () => {
    for (const [name, spec] of Object.entries(showcase.windows)) {
      if (typeof spec !== 'object') continue;
      const win = referenceWindow(name, spec), lay = layoutWindow(win);
      for (const size of TEXT_SIZES) {
        const file = fileOf(id, moment, lay.family, size);
        if (id === 'credits') show(file.elements, { names: [] }, 'mount_gryphon', 'longbow');
        const before = structuredClone(file);
        const form = (screen: string, from: string) => fileOf(screen, from, lay.family, size);
        for (const changed of [false, true]) {
          const laid = underSaveBanner(file, 'storage', form, changed)!;
          const made = compose(laid, lay, { words, nameOf, overScene: true, deviceScale: win.deviceScale,
            cut: part => !!COMMITTED.parts[part] });
          const live = made.controls.filter(c => c.enabled && !c.unseen);
          expect(made.items.some(i => i.kind !== 'text' && i.piece?.part === 'art.ending.' + lay.family)).toBe(true);
          const plate = made.items.find(i => i.kind !== 'text' && i.piece?.part === 'banner.save')!.rect;
          const title = made.items.find(i => i.kind === 'text' && i.text === words('menu.ending.title'))!.rect;
          expect(title.y).toBeGreaterThanOrEqual(plate.y + plate.height);
          if (id === 'credits') {
            const rider = made.items.find(i => i.kind !== 'text' && i.art?.starter === 'longbow')!.rect;
            expect(rider.y).toBeGreaterThanOrEqual(title.y + title.height);
            expect(rider.y + rider.height).toBeLessThan(live.find(c => c.id === TO_MAP)!.drawn.y);
          }
          const offers = changed ? CHANGED_OFFERS : OFFERS.storage;
          expect(live.map(c => c.id), name + size).toEqual(expect.arrayContaining([next, ...offers]));
          if (changed) expect(live.some(c => c.id === 'menu.save.retry')).toBe(false);
          for (const c of live.filter(c => offers.some(key => c.id === key))) {
            const deed = c.id === 'menu.save.retry' ? 'retry_save' : c.id === 'menu.save.export_btn' ? 'export' : 'load_saved';
            expect(press({ trouble: 'storage', ground: 'title', changed }, c.id)).toMatchObject({ deed: { type: deed } });
            const a = c.hit;
            for (const other of live.filter(k => k !== c)) {
              const b = other.hit;
              expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y,
                name + size + ' ' + c.id + ' vs ' + other.id).toBe(true);
            }
          }
        }
        expect(file).toEqual(before);
        expect(underSaveBanner(file, null, form)).toBe(file);
      }
    }
  });
}
