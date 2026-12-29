import { existsSync, readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { each } from '../../src/ui/bind';
import { bodyIds, kindOf, pageOf, show } from '../../src/ui/binders/codex_bestiary';
import { artLaid } from '../../src/ui/item-art';
import type { LayoutFile } from '../../src/ui/layouts';
import { addressOf, COMMITTED } from '../../src/ui/kit-register';
import { composedOf } from './binders/g2-kit';

it('shows the resident Codex book until a known detail portrait arrives, never for an unmet entry', async ({ onTestFinished }) => {
  if (typeof navigator === 'undefined') {
    vi.stubGlobal('navigator', { userAgent: '' });
    onTestFinished(() => { vi.unstubAllGlobals(); });
  }
  const { Texture } = await import('pixi.js');
  const { ScreenPainter, STAND_IN_FACE } = await import('../../src/ui/paint');
  const opened = 'enemy_la1_boar_raider';
  const portrait = 'assets/bestiary/' + opened + '.webp';
  const book = addressOf(COMMITTED.parts['icon.book']!.file);
  const detail = (met: string[]) => {
    const file: LayoutFile = JSON.parse(readFileSync('src/ui/layouts/codex_bestiary/entry_upright_phone.json', 'utf8'));
    show(file.elements, { wallet: 0, opened, met, slain: {} });
    return composedOf(file).items.filter(i => i.kind === 'rect' && i.art?.address === portrait);
  };
  expect(detail([])).toHaveLength(0);
  const items = detail([opened]);
  expect(items).toHaveLength(1);
  let arrived = false;
  const requests: string[] = [];
  const painter = new ScreenPainter({
    register: COMMITTED, face: () => STAND_IN_FACE, stamp: () => Number(arrived), ready: Promise.resolve(),
    faults: () => [], ask: address => { requests.push(address); },
    texture: address => address === book || (arrived && address === portrait) ? Texture.WHITE : undefined,
  });
  try {
    const page = { items, controls: [], scrolls: [] };
    painter.show(page, null, null);
    expect(requests).toEqual([portrait]);
    expect(painter.root.getChildByLabel(book, true)).toBeTruthy();
    arrived = true;
    painter.show(page, null, null);
    expect(painter.root.getChildByLabel(book, true)).toBeFalsy();
    expect(painter.root.getChildByLabel(portrait, true)).toBeTruthy();
  } finally { painter.destroy(); }
});

function entry(opened: string, met: string[], moment = 'entry') {
  const file: LayoutFile = JSON.parse(readFileSync(`src/ui/layouts/codex_bestiary/${moment}_computer.json`, 'utf8'));
  show(file.elements, { wallet: 0, opened, met, slain: {} });
  const portraits = (elements: LayoutFile['elements']) => [...each(elements)]
    .filter((el) => el.picture?.startsWith('art/cache/enemy_'))
    .flatMap((el) => artLaid(el, file.screen_id)?.address ?? []);
  return { all: portraits(file.elements), detail: portraits(pageOf(file.elements)) };
}

it('only requests met enemies, including when an unknown boss is selected beside the grid', () => {
  const met = 'enemy_la3_bog_drowned';
  const address = `assets/bestiary/${met}.webp`;
  const locked = entry('enemy_la8_the_dawn_archon', [met]);
  expect(locked.all).toEqual([address]);
  expect(locked.detail).toEqual([]);
  expect(entry(met, [met]).detail).toEqual([address]);
});

it('resolves every unlocked catalogue body to its own file and renders the lord phases', () => {
  const ids = bodyIds();
  const vane = 'enemy_la1_castellan_vane';
  const shown = entry(vane, ids, 'lord_entry');
  expect(new Set(shown.all)).toEqual(new Set([...ids.map((id) => `assets/bestiary/${id}.webp`), ...shown.detail]));
  expect(shown.all.filter((file) => !existsSync(`public/${file}`))).toEqual([]);
  const lords = ids.filter((id) => kindOf(id) === 'Lord');
  expect(lords).toHaveLength(8);
  for (const id of lords) {
    const { detail } = entry(id, [id], 'lord_entry');
    expect(detail).toEqual(['', '.phase2', '.phase3'].map((phase) => `assets/bestiary/${id}${phase}.webp`));
    expect(new Set(detail.map((file) => readFileSync(`public/${file}`, 'base64'))).size).toBe(3);
  }
});
