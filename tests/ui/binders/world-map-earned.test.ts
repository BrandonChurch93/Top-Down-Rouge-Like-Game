import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { ENTER, landControl, newSaveView, press, viewOf } from '../../../src/ui/binders/world_map';
import { bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import { addressOf, COMMITTED } from '../../../src/ui/kit-register';
import { carried, composedOf } from './g2-kit';

it('keeps the newly opened Mire selected after reload, without replaying the fog or moving the knight', () => {
  const cleared = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const account = { ...emptyKept(), rides: 21, last_land: 'LA2', clears: { LA1: cleared, LA2: cleared },
    loadout: { starter: 'greatsword', mount: 'mount_giant_boar' },
    receipts: {
      'r20-s1': { level: 'LA2.10', mount_awarded_id: 'mount_war_wolf' },
      'r9-s1': { level: 'LA1.10', mount_awarded_id: 'mount_giant_boar' },
    } };
  const reopened = viewOf(account);
  expect(reopened).toMatchObject({ knight: 2, picked: 3, lifting: null, mount: 'mount_giant_boar' });
  expect(press(reopened, ENTER)).toMatchObject({ with: { land: 'LA3' } });
  const picked = press(reopened, landControl('LA1'))!.view;
  expect(viewOf(account, press(picked, ENTER)!.view).picked).toBe(1);
  expect(viewOf({ ...account, run: {} }).picked).toBe(2);
  expect(viewOf({ ...account, rides: 22, receipts: { ...account.receipts,
    'r21-s2': { level: 'LA2.10', mount_awarded_id: '' } } }).picked).toBe(2);
});

it('shows the equipped War Wolf at Blackwood while the Mire opens, with its painting held by the menu kit', async () => {
  const mount = 'mount_war_wolf';
  const cleared = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const base = emptyKept();
  const account = { ...base, clears: { LA1: cleared, LA2: cleared }, unlocks: { ...base.unlocks, mounts: [mount] },
    receipts: { lord: { level: 'LA2.10', mount_awarded_id: mount } } };
  const opening = viewOf(account, { ...newSaveView(), picked: 3, lifting: 3 });
  const file = carried('world_map').find(f => f.name === 'fog_lifting_computer.json')!.file;
  const draw = (view: typeof opening) => composedOf(bound('world_map', file, null, freshRunUi(), true, undefined, view)).items;
  const before = draw(opening);
  const equipped = viewOf({ ...account, loadout: { starter: 'greatsword', mount } }, opening);
  const after = draw(equipped);
  expect(equipped).toMatchObject({ knight: 2, picked: 3, lifting: 3 });
  const key = 'picture.' + mount;
  const marker = before.find(item => item.kind === 'rect' && item.art?.address.endsWith('/knight.webp'));
  expect(marker).toBeDefined();
  expect(after.filter(item => item.kind === 'rect' && item.piece?.part === key))
    .toMatchObject([{ rect: marker!.rect }]);
  const fog = (items: typeof before) => items.filter(item => item.kind === 'rect' && item.art?.address.includes('/lift.'));
  expect(fog(before).length).toBeGreaterThan(0);
  expect(fog(after)).toEqual(fog(before));

  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../../src/ui/paint');
  const kit = kitOf(COMMITTED, { load: async () => Texture.WHITE, unload: async () => {} },
    undefined, () => file.shape, false, undefined, null, () => 'world_map');
  await kit.ready;
  await kit.hold!('run', []);
  await kit.hold!('menus');
  const address = addressOf(COMMITTED.parts[key]!.file);
  expect(existsSync('public/' + address)).toBe(true);
  expect(kit.texture(address)).toBeDefined();
});
