import './fit/limit-files';
import { expect, it } from 'vitest';
import { addressOf, readRegister } from '../../src/ui/kit-register';
import { paintingOf, RIDER_ROW, retryTitleArt } from '../../src/app/title-art';

it('restores only the failed home painting and rider without waiting on them at Main', async () => {
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const names = [paintingOf('computer'), RIDER_ROW, 'other'];
  const parts = Object.fromEntries(names.map(name => [name, { file: `kit/${name}.webp`, size: [8, 8], kind: 'piece', hold: 'menus' }]));
  const { register } = readRegister({ version: 1, fonts: {}, parts });
  const addresses = names.map(name => addressOf(parts[name]!.file));
  let online = false;
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const retries: string[] = [];
  const kit = kitOf(register, {
    async load(address) {
      if (!online) throw new Error('offline');
      retries.push(address);
      await gate;
      return Texture.WHITE;
    },
    async unload() {},
  }, true, null, true);
  await kit.take!(addresses);
  await kit.rest!();
  await kit.hold!('menus');
  expect([...kit.faults()].sort()).toEqual([...addresses].sort());
  online = true;
  const painted = new Promise<void>(resolve => kit.watch!(() => {
    if (addresses.slice(0, 2).every(address => kit.texture(address))) resolve();
  }));
  retryTitleArt(kit, 'computer');
  retryTitleArt(kit, 'computer');
  expect(retries).toEqual(addresses.slice(0, 2));
  expect(kit.lacks!(addresses)).toEqual([]);
  await kit.take!(addresses);
  release();
  await painted;
  expect(kit.faults()).toEqual([addresses[2]]);
});
