import { expect, it } from 'vitest';
import { RIDER_AT, RIDER_ROW, withPaintings } from '../../src/app/title-art';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { artLaid } from '../../src/ui/item-art';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import title from '../../src/ui/layouts/title/returning_main_computer.json';
import main from '../../src/ui/layouts/main_menu/early_locked_computer.json';

const held = (part: string) => !!COMMITTED.parts[part];
function bank(file: LayoutFile) {
  const rider = file.elements.find(el => el.name === RIDER_AT)!;
  const [x, y, width, height] = rider.box! as [number, number, number, number];
  const body = lay(COMMITTED, { part: rider.part!, pt: 1 }, { x, y, width, height });
  if (body.kind !== 'whole') throw new Error('No rider painting');
  return body.y + body.height;
}

it('keeps the equipped Gryphon on the UI10 bank with the same starter and resolvable outfit on both home screens', () => {
  const account = { ...emptyKept(), loadout: { mount: 'mount_gryphon', starter: 'longbow' },
    unlocks: { weapons: ['longbow'], mounts: ['mount_gryphon'], cosmetics: ['armour_lion_knight', 'dye_azure_and_gold'] },
    look: { Armour: 'armour_lion_knight', Dyes: 'dye_azure_and_gold' } };
  for (const file of [title, main] as LayoutFile[]) {
    const original = withPaintings(file, held, COMMITTED, emptyKept());
    expect(original.elements.find(el => el.name === RIDER_AT)?.part).toBe(RIDER_ROW);
    const worn = withPaintings(file, held, COMMITTED, account);
    expect(worn.elements.find(el => el.name === RIDER_AT)).toMatchObject({ part: 'picture.mount_gryphon', starter: 'longbow' });
    expect(bank(worn)).toBeCloseTo(bank(original));
    expect(worn.elements.filter(el => el.name.startsWith('worn rider ')).map(el => artLaid(el, file.screen_id)?.address))
      .toEqual(['assets/outfit/loadout/dye_azure_and_gold.webp', 'assets/outfit/loadout/armour_lion_knight-helm.webp']);
  }
});
