// The pictures of the mount's mutation stages (public/assets/mutations/pack.json, `note`: "Single pictures a
// screen places by name, two a mutation stage (`<id>.webp` the stall's, `<id>_cue.webp` the cue's)"; the data
// builder's line of Dec 6, 2026, 7:50 PM MT: the cue is made for a fit box, "drawn whole, fit contain, no crop").
// SEEN in the carried files: a layout names a stage's picture `art/cache/<id>.webp` (the Stable's stall, whole)
// and lays the cue of a change (evolution, fusion, evolve_fuse_choice) as the same picture with a `crop` counted
// in the pixels of the planning's own file, which the site does not hold. Held here: the composer tells the
// painter the stall's file where a layout shows the stage whole and the cue's file, whole and with no crop,
// where a layout cuts the cue out of it; every such file lies in the site and is listed by its pack; no cue is
// laid in a box larger than its file; a cue taken off asks no file; no screen that lays no cue is told one.
// Every id is the data's (the mutations' table), every address the code's own; none is typed.
import './fit/limit-files';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dataTable, dataTableIds } from '../../src/data/index';
import { artSize } from '../../src/ui/art-size';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { ITEM_IDS, MUTATIONS_AT, MUTATION_IDS, composedPicture, cueAddress, itemAddress, itemOf, mutationOf, stallAddress } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutsOf, screenFolders, tally } from './fit/walk';
import type { Held } from './fit/walk';

const ROOT = process.cwd();
const SITE = 'public';
/** The pack's own list of its files (pipeline: `sheets[]`, each with its size in pixels). */
const PACK = 'pack.json';
/** The fit of a single picture: whole in its box (research/round7/compose/SCHEMA.md l.95). */
const WHOLE = 'contain';
/** A share of a pixel that is no difference: a box of half points times the window's pixels a point. */
const HAIR = 1e-6;

interface Sheet { file: string; width: number; height: number }
const sheets = (): Sheet[] => (JSON.parse(readFileSync(resolve(ROOT, SITE, MUTATIONS_AT, PACK), 'utf8')) as { sheets: Sheet[] }).sheets;
const fileOf = (address: string): string => address.slice(MUTATIONS_AT.length);

const STAGES: string[] = dataTableIds('mutations').flatMap((line) => (dataTable('mutations').rows[line].stages ?? []).map((stage) => stage.id));
const STALLS = new Set(STAGES.map(stallAddress));
const CUES = new Set(STAGES.map(cueAddress));

/** A stage's picture as a layout lays it, with what is in sight of it: cut (a cue) or whole (the stall's). */
interface Laid { el: LayoutElement; id: string; cut: boolean; paned: boolean }
/** `paned`: under a pane that shows a part of what it holds (`clip`), so the picture may be out of its sight. */
function laidIn(elements: readonly LayoutElement[], paned = false, out: Laid[] = []): Laid[] {
  for (const el of elements) {
    if (el.hidden === true) continue;
    const id = el.picture !== undefined && el.fit === WHOLE ? mutationOf(el.picture) : null;
    if (id !== null) out.push({ el, id, cut: el.crop !== undefined, paned });
    laidIn(el.children ?? [], paned || el.clip !== undefined, out);
  }
  return out;
}
const addressOf = ({ id, cut }: Laid): string => (cut ? cueAddress(id) : stallAddress(id));

function composedOf(file: LayoutFile) {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return { items: compose(file, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale }).items };
}
/** The single pictures of a stage the painter is told of a file, in their order. */
const toldOf = (items: readonly Item[]): { address: string; fit: string; item: Item }[] =>
  items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined && (STALLS.has(item.art.address) || CUES.has(item.art.address)) ? [{ address: item.art.address, fit: item.art.fit, item }] : []));

/** Every carried file that lays a stage's picture in sight, read once. */
const HELD: Held[] = screenFolders().flatMap(layoutsOf);
const WITH: { held: Held; laid: Laid[] }[] = HELD.map((held) => ({ held, laid: laidIn(held.file.elements) })).filter(({ laid }) => laid.length > 0);

describe('the pictures of the mount\'s mutation stages', () => {
  it('every stage of the data has a stall\'s address and a cue\'s, each its own and none an item\'s', () => {
    expect(STAGES.length).toBeGreaterThan(0);
    expect(new Set(STAGES)).toEqual(new Set(MUTATION_IDS));
    expect(STALLS.size).toBe(STAGES.length);
    expect(CUES.size).toBe(STAGES.length);
    const items = new Set([...ITEM_IDS].map(itemAddress));
    for (const id of STAGES) {
      expect(ITEM_IDS.has(id), id).toBe(false);
      expect(itemOf(composedPicture(id)), id).toBeNull();
      expect(mutationOf(composedPicture(id)), id).toBe(id);
      expect(STALLS.has(cueAddress(id)), id).toBe(false);
      expect(items.has(stallAddress(id)) || items.has(cueAddress(id)), id).toBe(false);
    }
  });

  it('each address is a file of the site that its pack lists', () => {
    const listed = new Set(sheets().map((sheet) => sheet.file));
    for (const address of [...STALLS, ...CUES]) {
      expect(existsSync(resolve(ROOT, SITE, address)), address).toBe(true);
      expect(listed.has(fileOf(address)), address).toBe(true);
    }
    expect(listed.size).toBe(STALLS.size + CUES.size);
  });

  it('a stage laid whole is told by the stall\'s file and a cue cut out of it by the cue\'s, each whole in its box, in every carried file', () => {
    const counts: Record<string, number> = {};
    let out = 0;
    expect(WITH.length).toBeGreaterThan(0);
    for (const { held, laid } of WITH) {
      const told = toldOf(composedOf(held.file).items);
      const who = `${held.screen}/${held.name}`;
      // Every picture in the open is told; one under a pane is told where the pane has it in sight, and nothing else is.
      const open = laid.filter((one) => !one.paned).map(addressOf).sort();
      const left = told.map((art) => art.address);
      for (const address of open) { const at = left.indexOf(address); expect(at, `${who} ${address}`).toBeGreaterThanOrEqual(0); left.splice(at, 1); }
      const paned = laid.filter((one) => one.paned).map(addressOf);
      for (const address of left) { const at = paned.indexOf(address); expect(at, `${who} ${address}`).toBeGreaterThanOrEqual(0); paned.splice(at, 1); }
      for (const art of told) expect(art.fit, who).toBe(WHOLE);
      for (const art of told) { const k = `${held.screen} ${CUES.has(art.address) ? 'cue' : 'stall'}`; counts[k] = (counts[k] ?? 0) + 1; }
      out += paned.length;
    }
    console.log(`mutation-art: ${WITH.length} of ${HELD.length} carried files lay a stage's picture; told the painter: ${tally(counts)}; out of a pane's sight ${out}`);
    expect(Object.keys(counts).some((k) => k.endsWith(' cue'))).toBe(true);
    expect(Object.keys(counts).some((k) => k.endsWith(' stall'))).toBe(true);
  });

  it('no screen that lays no cue is told a cue\'s file', () => {
    const lays = new Set(WITH.filter(({ laid }) => laid.some(({ cut }) => cut)).map(({ held }) => held.screen));
    const told = new Set<string>();
    for (const held of HELD) if (toldOf(composedOf(held.file).items).some((art) => CUES.has(art.address))) told.add(held.screen);
    console.log(`mutation-art: the screens told a cue's file: ${[...told].sort().join(', ')}`);
    expect(told.size).toBeGreaterThan(0);
    expect([...told].sort()).toEqual([...lays].sort());
  });

  it('no picture of a stage is laid in a box larger than its file: none is drawn smaller than its box asks', () => {
    const sizes = new Map(sheets().map((sheet) => [sheet.file, { width: sheet.width, height: sheet.height }]));
    let seen = 0;
    let fullest = 0;
    for (const { held } of WITH) {
      for (const { address, item } of toldOf(composedOf(held.file).items)) {
        // The painter's own box (src/ui/paint.ts `art`: `artSize(item.rect, texture)`), in the window's pixels.
        const box = { width: item.rect.width, height: item.rect.height };
        // The same box holds every stage in its turn (the binder names the stage; the file shows its sample's).
        for (const file of CUES.has(address) ? CUES : STALLS) {
          const size = sizes.get(fileOf(file))!;
          const fit = Math.min(box.width / size.width, box.height / size.height);
          const drawn = artSize(box, size);
          expect(Math.abs(drawn.width - size.width * fit), `${held.screen}/${held.name} ${fileOf(file)} in ${box.width} by ${box.height}`).toBeLessThan(HAIR + HAIR * size.width);
          fullest = Math.max(fullest, fit);
          seen++;
        }
      }
    }
    console.log(`mutation-art: ${seen} pairs of a box and a file; the fullest box asks ${fullest.toFixed(3)} of its file`);
    expect(seen).toBeGreaterThan(0);
  });

  it('a cue taken off asks no file (the three binders take it off: STAND-IN ui.mount-cue)', () => {
    let hid = 0;
    for (const { held, laid } of WITH) {
      if (!laid.some(({ cut }) => cut)) continue;
      const file = structuredClone(held.file);
      for (const { el, cut } of laidIn(file.elements)) if (cut) { el.hidden = true; hid++; }
      expect(toldOf(composedOf(file).items).filter((art) => CUES.has(art.address)), `${held.screen}/${held.name}`).toEqual([]);
    }
    expect(hid).toBeGreaterThan(0);
  });
});
