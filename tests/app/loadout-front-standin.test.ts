// O1569, Phase 2 ONLY. SCREENS-menus.md:318,501,582 asks for the equipped weapon on
// the mounted knight. Until those paintings exist, show the starter itself rather
// than a different loadout. Retire this stand-in check when the mounted-art check
// can pass; this is NOT that check. We read composed pictures, not painted pixels.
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
import { MENU_SHEETS, PICTURES_AT } from '../../src/ui/menu-pictures';
import { widths } from '../../src/ui/own-words';
import { blockRect } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, layoutFile, makeCore } from './helpers';

const WINDOWS = { wide: 'computer', ipad: 'ipad', phoneUpright: 'upright_phone', phoneSideways: 'sideways_phone' };
const PREVIEW = 'preview rider, mount and weapon';
const SWORD = 'greatsword', LANCE = 'knight_lance', BOW = 'longbow';
const HORSE = 'mount_destrier', WON = 'mount_giant_boar', LOCKED = 'mount_war_wolf';
const mounted = PICTURES_AT + 'knight.webp';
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
  const stone = (page: Composed) => pictures(page).filter((p) => within(box, p.rect));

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
  const wrong: string[] = [];
  function checkAddress(page: Composed, where: string, wanted: string) {
    const shown = stone(page);
    expect(shown, where).toMatchObject([{ rect: box, art: { fit: 'contain', darken: 0 } }]);
    const got = shown[0]!.art.address;
    if (got !== wanted) wrong.push(where + ': saw ' + got + ', wanted ' + wanted);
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
    // The real turned sibling is still owed art: require its visible word,
    // not merely a missing front picture or a changed angle in the model.
    const turned = top.items.filter((i) => i.kind === 'text' && i.alpha > 0 && i.text === 'TURNED' && within(box, i.rect));
    expect(turned, where).toHaveLength(turn === 0 ? 0 : 1);
    if (turn !== 0) expect(stone(top), where).toEqual([]);
    else checkAddress(top, where, view.starter === LANCE && view.mount === HORSE ? mounted : itemAddress(view.starter));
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
  const under = pictures(composed(shop.core)).filter(({ rect: r }) =>
    r.x === box.x && r.y === box.y && r.width === box.width && r.height === box.height);
  expect(under, window + '/Buy').toMatchObject([{ art: { fit: 'contain' } }]);
  if (under[0]!.art.address !== itemAddress(BOW)) wrong.push(window + '/Buy: saw ' + under[0]!.art.address + ' instead of Longbow');
  shop.press(CANCEL);
  expect(shop.core.screen().id).toBe('loadout');
  expect(shop.core.view()).toMatchObject({ starter: BOW, mount: HORSE });
  checkAddress(composed(shop.core), window + '/CANCEL', itemAddress(BOW));
  return wrong;
}

describe('O1569: temporary Loadout front while mounted art is owed', () => {
  it('keeps the mounted Lance only on the Destrier with Lance equipped and otherwise shows the equipped starter through picks and returns', async () => {
    await widths();
    expect(STARTERS).toEqual([SWORD, LANCE, 'spiked_flail', BOW]);
    expect(MENU_SHEETS.filter((s) => s.name === 'picture.knight')).toMatchObject([{ file: 'knight.webp' }]);
    const wrong = Object.entries(WINDOWS).flatMap(([window, family]) => walk(window, family));
    expect(wrong, 'wrong equipment pictured on the Loadout plinth').toEqual([]);
  });
});
