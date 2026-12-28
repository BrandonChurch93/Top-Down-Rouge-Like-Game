// The plinth keeps the equipped beast through starter changes, locked focus and turns.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { pressedAt } from '../../src/app/inputs/lists';
import { CANCEL } from '../../src/ui/binders/buy_confirm';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { wearPortraits } from '../../src/ui/binders/g2/portraits';
import { TURN, turnOf, turnStepDeg } from '../../src/ui/binders/g2/turn';
import { OUTFITTER, RIDE_OUT, STARTERS, tileControl } from '../../src/ui/binders/loadout';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { compose } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import { addressOf, COMMITTED } from '../../src/ui/kit-register';
import { widths } from '../../src/ui/own-words';
import { blockRect } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, layoutFile, makeCore } from './helpers';

const WINDOWS = { wide: 'computer', ipad: 'ipad', phoneUpright: 'upright_phone', phoneSideways: 'sideways_phone' };
const PREVIEW = 'preview rider, mount and weapon';
const SWORD = 'greatsword', LANCE = 'knight_lance', BOW = 'longbow';
const HORSE = 'mount_destrier', WON = 'mount_giant_boar', LOCKED = 'mount_war_wolf';
const tile = (id: string) => tileControl('starter', id);
const mountTile = (id: string) => tileControl('mount', id);
const pictures = (page: Composed) => page.items.flatMap((i) =>
  i.kind === 'rect' && i.alpha > 0 && i.art ? [{ rect: i.rect, art: i.art }] : []);
const within = (box: Rect, r: Rect) =>
  Math.abs(r.x + r.width / 2 - box.x - box.width / 2) < box.width / 2 &&
  Math.abs(r.y + r.height / 2 - box.y - box.height / 2) < box.height / 2;
const control = (page: Composed, id: string) => page.controls.find((c) => c.id === id)!;

// Take each press from a visible control. In particular, bring the starter row
// into view on the sideways phone; the rider's portrait is read at the top.
function open(window: string, weapons: readonly string[]) {
  const account = emptyKept();
  const core = makeCore(window, undefined, undefined, {
    ...account, unlocks: { ...account.unlocks, weapons: [...weapons], mounts: [WON] },
  });
  function press(id: string) {
    const top = composed(core);
    const at = pressedAt(id, top.controls, {});
    const page = at === null ? top : composed(core, at);
    expect(control(page, id), window + ': ' + id).toMatchObject({ enabled: true, unseen: false });
    expect(core.act(id), id).not.toBe('none');
  }
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(id);
  expect(core.fixed()).toBe(false);
  expect(core.screen()).toEqual({ id: 'loadout', moment: 'save_a' });
  expect(core.store.textSizePct()).toBe(100);
  return { core, press };
}

function walk(window: string, family: string) {
  const { core, press } = open(window, STARTERS.slice(1));
  const lay = core.layout();
  expect(lay.family).toBe(family);
  const file = layoutFile('loadout', 'save_a', family);
  const [x, y, width, height] = file.elements.find((e) => e.name === PREVIEW)!.box!;
  const box = blockRect(lay, { x, y, width, height });
  const portrait = addressOf(COMMITTED.parts['portrait.knight']!.file);
  const head = (page: Composed) => pictures(page).filter((p) => p.art.address === portrait);
  const stone = (page: Composed) => page.items.flatMap((i) =>
    i.kind === 'rect' && i.alpha > 0 && i.piece?.part.startsWith('picture.mount_') && within(box, i.rect)
      ? [{ rect: i.rect, part: i.piece.part, flip: i.flip }] : []);

  // Independent positions from the carried layout, not the first live frame:
  // even moving the head or a tile on every selection must fail.
  wearPortraits(file.elements);
  const options = { overScene: false, words, nameOf, deviceScale: core.window().deviceScale };
  const sample = compose(file, lay, options);
  const originalHead = head(sample);
  expect(originalHead).toMatchObject([{ art: { fit: 'cover' } }]);
  const scroll = pressedAt(tile(SWORD), sample.controls, {});
  if (window === 'phoneSideways') expect(scroll).not.toBeNull();
  const tray = scroll === null ? sample : compose(file, lay, { ...options, scroll });
  function checkMount(page: Composed, where: string, mount: string, turn = 0) {
    expect(stone(page), where).toEqual([{ rect: box, part: 'picture.' + mount, flip: turn >= 90 && turn < 270 ? 'h' : undefined }]);
  }

  function inspect(starter: string, turn: number, mount = HORSE, focus: string | null = null) {
    const where = [window, starter, mount, turn, focus ?? 'worn'].join('/');
    expect(core.screen(), where).toEqual({ id: 'loadout', moment: 'save_a' });
    const view = core.view() as LoadoutView;
    expect(view, where).toMatchObject({ starter, mount, focus, starters: STARTERS });
    expect(turnOf(view), where).toBe(turn);
    const top = composed(core);
    const page = scroll === null ? top : composed(core, scroll);
    expect(head(top), where).toEqual(originalHead);
    expect(stone(page), where).toEqual(stone(top));
    for (const id of [TURN.left, TURN.right, RIDE_OUT, OUTFITTER, ...[HORSE, WON, LOCKED].map(mountTile)]) {
      expect(control(top, id), where + ': ' + id).toMatchObject({
        enabled: true, unseen: false, drawn: control(sample, id).drawn,
      });
    }
    for (const id of STARTERS) {
      const drawn = control(tray, tile(id)).drawn;
      const live = control(page, tile(id));
      expect(live, where + ': ' + id).toMatchObject({ enabled: true, unseen: false, drawn });
      expect(live.reach).toBeUndefined();
      expect(live.across).toBeUndefined();
      const inTile = (p: { rect: Rect }) => within(drawn, p.rect);
      const art = pictures(page).filter(inTile);
      expect(art, where).toEqual(pictures(tray).filter(inTile));
      expect(art, where).toMatchObject([{ art: { address: itemAddress(id), fit: 'contain' } }]);
      expect(page.items.flatMap((i) => i.kind === 'text' && i.alpha > 0 && inTile(i) ? [i.text] : []), where)
        .toEqual([nameOf(id), words(id === starter ? 'menu.loadout.equipped' : 'menu.loadout.owned')]);
    }
    expect(top.items.some((i) => i.kind === 'text' && i.text === 'TURNED' && within(box, i.rect)), where).toBe(false);
    checkMount(top, where, mount, turn);
  }

  inspect(SWORD, 0);
  press(tile(LANCE));
  inspect(LANCE, 0);
  press(mountTile(LOCKED));
  inspect(LANCE, 0, HORSE, LOCKED);
  press(mountTile(WON));
  inspect(LANCE, 0, WON);
  press(TURN.right);
  inspect(LANCE, turnStepDeg(), WON);
  press(TURN.right);
  inspect(LANCE, turnStepDeg() * 2, WON);
  press(TURN.left);
  press(TURN.left);
  inspect(LANCE, 0, WON);
  press(mountTile(HORSE));
  inspect(LANCE, 0);
  press(tile(SWORD));
  inspect(SWORD, 0);

  // Select each both straight on and one step away. A new choice does not
  // reset the angle; the reverse step must recover the NEW choice.
  for (const id of [...STARTERS].reverse()) {
    press(tile(id));
    inspect(id, 0);
    press(TURN.right);
    inspect(id, turnStepDeg());
    const next = STARTERS[(STARTERS.indexOf(id) + 1) % STARTERS.length]!;
    press(tile(next));
    inspect(next, turnStepDeg());
    press(TURN.left);
    inspect(next, 0);
  }

  // A different live account: ask about the unowned Lance with Longbow
  // equipped. The Buy prompt's own picture can overlap the preview; only
  // the exact underlay box belongs to the plinth. No purchase is made.
  const shop = open(window, [BOW]);
  shop.press(tile(BOW));
  shop.press(tile(LANCE));
  expect(shop.core.screen().id).toBe('buy_confirm');
  expect(shop.core.view()).toMatchObject({ over: 'loadout', thing: LANCE, loadout: { starter: BOW, mount: HORSE } });
  checkMount(composed(shop.core), window + '/Buy', HORSE);
  shop.press(CANCEL);
  expect(shop.core.screen().id).toBe('loadout');
  expect(shop.core.view()).toMatchObject({ starter: BOW, mount: HORSE });
  checkMount(composed(shop.core), window + '/CANCEL', HORSE);
}

describe('Loadout mounted preview', () => {
  it('returns from Outfitter with the worn helm and dyed plate on the chosen beast', async () => {
    await widths();
    const account = emptyKept();
    const core = makeCore('wide', undefined, undefined, {
      ...account, unlocks: { ...account.unlocks, mounts: [WON], cosmetics: ['armour_lion_knight', 'dye_azure_and_gold'] },
    });
    core.openScreen('title', 'returning_main');
    for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start', mountTile(WON)]) expect(core.act(id)).not.toBe('none');
    const before = composed(core).controls;
    for (const id of [OUTFITTER, 'menu.outfitter.look.armour_lion_knight', 'menu.outfitter.equip', 'menu.store.tab_dyes',
      'menu.outfitter.look.dye_azure_and_gold', 'menu.outfitter.equip', 'back']) expect(core.act(id)).not.toBe('none');
    const page = composed(core);
    expect(page.controls).toEqual(before);
    expect(page.items.some(i => i.kind === 'rect' && i.piece?.part === 'picture.' + WON)).toBe(true);
    expect(page.items.some(i => i.kind === 'text' && i.text === nameOf('armour_lion_knight'))).toBe(true);
    const worn = pictures(page).map(p => p.art.address).filter(a => a.startsWith('assets/outfit/loadout/'));
    expect(worn).toEqual(['dye_azure_and_gold', 'armour_lion_knight-helm', 'armour_lion_knight-head'].map(id => 'assets/outfit/loadout/' + id + '.webp'));
  });

  it('keeps the equipped species on the stone through picks and returns', async () => {
    await widths();
    expect(STARTERS).toEqual([SWORD, LANCE, 'spiked_flail', BOW]);
    for (const [window, family] of Object.entries(WINDOWS)) walk(window, family);
  });
});
