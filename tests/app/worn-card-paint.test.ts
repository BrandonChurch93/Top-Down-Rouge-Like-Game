import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { COMMITTED } from '../../src/ui/kit-register';
import { dressedHand } from '../../src/ui/worn-card';
import { presentHand, SEED, toHand, windowOf } from './helpers';

it('paints the saved CO7 trim on live choices without changing their deal or input', async () => {
  const id = 'card_frame_carved_oak';
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount(account => {
    account.unlocks.cosmetics.push(id);
    account.look['Card Frames'] = id;
  });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  toHand(core);
  const page = presentHand(core);
  const frames = page.items.filter(item => item.kind === 'rect' && item.piece?.part === 'card.frame.default');
  expect(frames.length).toBeGreaterThan(0);
  expect(frames.every(item => item.kind === 'rect' && item.piece?.wears === id)).toBe(true);
  expect(dressedHand(page, id)).toBe(page);

  // A compact layout may have replaced the original row with a new, unnamed face.
  const bare = { ...page, items: frames.map(item => item.kind === 'rect' ? { ...item, piece: { ...item.piece!, wears: undefined } } : item) };
  expect(dressedHand(bare, 'card_frame_default')).toBe(bare);
  const painted = dressedHand(bare, id)!;
  expect(painted.controls).toBe(page.controls);
  expect(painted.items).toEqual(frames);
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  const { ScreenPainter, kitOf } = await import('../../src/ui/paint');
  const { Texture, TextureSource, Sprite } = await import('pixi.js');
  const png = readFileSync('src/ui/co7-borders.png');
  const source = new TextureSource({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) });
  const sheet = new Texture({ source });
  const kit = kitOf(COMMITTED);
  const painter = new ScreenPainter({ ...kit, texture: address => address.endsWith('card.frame.default.png') ? Texture.WHITE : undefined, cardBorders: () => sheet });
  try {
    painter.show({ items: bare.items, controls: [], scrolls: [] }, null, null);
    const plain = painter.root.children.filter(child => child.label === 'card.frame.default');
    expect(plain).toHaveLength(frames.length);
    expect(plain.every(rim => !rim.children.length)).toBe(true);
    painter.show({ items: painted.items, controls: [], scrolls: [] }, null, null);
    const rims = painter.root.children.filter(child => child.label === 'card.frame.default');
    expect(rims).toHaveLength(frames.length);
    for (const rim of rims) {
      const corner = rim.children[0];
      expect(corner).toBeInstanceOf(Sprite);
      expect((corner as InstanceType<typeof Sprite>).texture.source).toBe(source);
      expect((corner as InstanceType<typeof Sprite>).texture.frame.x).toBeGreaterThan(source.width / 3);
      expect((corner as InstanceType<typeof Sprite>).texture.frame.x).toBeLessThan(2 * source.width / 3);
      expect((corner as InstanceType<typeof Sprite>).texture.frame.y).toBeLessThan(source.height / 2);
    }
    expect(core.act('card:0')).toBe('input');
  } finally {
    painter.destroy();
    sheet.destroy(true);
  }
}, 30000);
