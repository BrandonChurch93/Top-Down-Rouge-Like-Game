import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { newSaveView, viewOf } from '../../../src/ui/binders/world_map';
import { bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import { addressOf, COMMITTED } from '../../../src/ui/kit-register';
import { carried, composedOf } from './g2-kit';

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
