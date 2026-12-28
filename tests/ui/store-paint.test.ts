import { expect, it } from 'vitest';
import { artLaid } from '../../src/ui/item-art';
import * as shop from '../../src/ui/binders/store';
import * as outfit from '../../src/ui/binders/outfitter';
import * as prompt from '../../src/ui/binders/buy_confirm';
import { change } from '../../src/ui/binders/g2/change';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { boundOf, carried, composedOf } from './binders/g2-kit';

const files = carried('store').filter(f => f.family === 'computer' && f.size === '');
it.each(['armour_tourney_champion', 'dye_fire', 'banner_charging_boar', 'card_frame_riveted_iron', 'horse_cloth_pine_leaves'])(
  'paints %s in stock and on the plinth, buys it once and makes it equippable', id => {
    const item = shop.itemOf(id)!;
    const wallet = { ...emptyKept(), gold: item.price! };
    const view = { ...shop.viewOf(wallet), tab: item.tab, picked: id };
    const moment = shop.momentOf(view, files.map(f => f.moment));
    const file = files.find(f => f.moment === moment)!;
    const elements = boundOf(shop.bind, 'store', file, view);
    const tile = shop.tilesOf(elements).find(t => shop.idOn(t) === id)!;
    const address = `assets/outfit/${id}.webp`;
    expect(tile.children?.some(k => artLaid(k, 'store')?.address === address)).toBe(true);
    const page = composedOf(file.file, elements);
    expect(page.items.some(m => m.kind === 'rect' && m.art?.address === address)).toBe(true);
    const open = shop.press(view, shop.BUY);
    if (open?.kind !== 'open') throw new Error('Missing purchase prompt');
    const buy = prompt.press(open.with as prompt.BuyView, prompt.CONFIRM);
    if (buy?.kind !== 'deed') throw new Error('Missing purchase deed');
    const paid = change(wallet, buy.deed)!;
    expect(paid.gold).toBe(0);
    expect(shop.press(shop.viewOf(paid, view), shop.BUY)).toBeNull();
    const wear = outfit.press({ ...outfit.viewOf(paid), tab: item.tab, picked: id }, outfit.EQUIP);
    if (wear?.kind !== 'deed') throw new Error('Missing equip deed');
    expect(change(paid, wear.deed)?.look[shop.kindOf(item.tab)!]).toBe(id);
  },
);
