// What the tests of the pack pages share: a phone with the test adapter's store behind the doorway, the
// four shapes, and the composed files as they were carried.
import { readFileSync } from 'node:fs';
import showcase from '../../config/showcase.json';
import type { PackWhere } from '../../src/app/doorways/pack-pages';
import { bands } from '../../src/packs/bind';
import { memoryKeep } from '../../src/packs/keep';
import type { Keep, Kept } from '../../src/packs/keep';
import type { PackList } from '../../src/packs/list';
import { createPackPages } from '../../src/packs/pages';
import type { PackPagesModel } from '../../src/packs/pages';
import { createTestStore, sampleList } from '../../src/packs/test-adapter';
import type { TestStore, TestStoreStart } from '../../src/packs/test-adapter';
import { compose } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceWindow, textScales } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
/** The four shapes: Computer, iPad, upright phone and sideways phone, as the reference windows of config/showcase.json. */
export const SHAPES = Object.keys(windows).filter((name) => typeof windows[name] === 'object').map((name) => {
  const lay = layoutWindow(referenceWindow(name, windows[name]!));
  return { window: name, family: lay.family, lay };
});
export const PCT = 100; // per cent: a unit
export const TEXT_PCTS = textScales().map((s) => s * PCT);
export const BASE_PCT = TEXT_PCTS[0]!;

export const HERE: PackWhere = { secondTab: false, fromPause: false };
export const [A, B, LONG] = sampleList.packs.map((p) => p.id) as [string, string, string];
export const pack = (id: string) => sampleList.packs.find((p) => p.id === id)!;

export interface Phone { store: TestStore; keep: Keep; pages: PackPagesModel }
/** A phone: a keep, and the pages on a store. A second launch of the same phone is `phone(store, keep)`. */
export function phone(store: TestStore = createTestStore(), keep: Keep = memoryKeep(), list: PackList = store.list): Phone {
  return { store, keep, pages: createPackPages({ service: store.service, list, keep, sheetStandIn: true }) };
}
/** A phone that was launched and whose answers have all come. */
export async function launched(start?: TestStoreStart, kept: Kept | null = null): Promise<Phone> {
  const p = phone(start ? createTestStore(start) : createTestStore(), memoryKeep(kept));
  await p.pages.launch();
  return p;
}
/** From Main to the list, by a press on the door. */
export async function toList(p: Phone): Promise<void> { p.pages.open(); await p.pages.settled(); }
/** From the list to a pack's page, by a press on its card. */
export async function toPack(p: Phone, id: string): Promise<void> {
  if (p.pages.view() === null) await toList(p);
  if (!p.pages.act(`packs.card.${id}`)) throw new Error(`The card of ${id} took no press.`);
  await p.pages.settled();
}

/** A composed file as it was carried. */
export function carried(id: string, moment: string, family: string, pct: number = BASE_PCT): LayoutFile {
  const tail = pct === BASE_PCT ? '' : `_t${pct}`;
  return JSON.parse(readFileSync(new URL(`../../src/packs/layouts/${id}/${moment}_${family}${tail}.json`, import.meta.url), 'utf8')) as LayoutFile;
}

export function* each(elements: LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { if (el.hidden === true) continue; yield el; if (el.children) yield* each(el.children); }
}
export const named = (file: LayoutFile, name: string): LayoutElement | null => { for (const el of each(file.elements)) if (el.name === name) return el; return null; };
/** The words an element shows. */
export function shown(el: LayoutElement): string {
  if (el.text !== undefined) return el.text;
  if (el.name_id !== undefined) return nameOf(el.name_id);
  return el.text_key !== undefined ? words(el.text_key, el.vars ?? {}) : '';
}
/** Every word the page shows, in the layout's order. */
export const allWords = (file: LayoutFile): string[] => [...each(file.elements)].map(shown).filter((w) => w !== '');
/** The controls the binder named, with whether each takes a press. */
export const controls = (file: LayoutFile): Record<string, boolean> =>
  Object.fromEntries([...each(file.elements)].filter((el) => el.control !== undefined).map((el) => [el.control!, el.off !== true]));
/** The page as the game composes it for a shape. */
export const composedFor = (file: LayoutFile, shape: (typeof SHAPES)[number], scroll: Record<string, number> = {}): Composed =>
  compose(file, shape.lay, { overScene: false, words, nameOf, deviceScale: 1, scroll });

/** The page that stands, laid for a shape. */
export async function laid(p: Phone, family: Family, pct: number = BASE_PCT): Promise<LayoutFile> {
  const file = await p.pages.layout(family, pct);
  if (file === null) throw new Error('No page of the packs stands.');
  return file;
}
/**
 * A file's elements without what the binder adds for the game (the controls' ids) and without the composing
 * round's remarks (`note`, which nothing draws): what is left is what a page shows and where. A band of the
 * dim is read as the binder gives it to the composer (src/packs/bind.ts, `bands`).
 */
export function plain(file: LayoutFile): LayoutElement[] {
  const copy = structuredClone(file);
  const strip = (els: LayoutElement[]): LayoutElement[] => els.filter((el) => el.hidden !== true).map((el) => {
    delete el.control; delete el.off; delete (el as { note?: string }).note;
    if (el.children) el.children = strip(el.children);
    return el;
  });
  copy.elements = strip(copy.elements);
  bands(copy.elements);
  return copy.elements;
}
