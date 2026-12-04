// A dead control (src/ui/compose.ts): one a binder turned off asks the kit's state `disabled`, its dead plate
// and the dead label's ink, whole, in place of half alpha (Q8 and KIT 5: the lead's mails of Dec 3, 2026,
// 8:18 and 8:46 AM MT); a word of a file's own dead state wears the ink styles.json names under
// `states.<state>.label`, whatever its style (research/round7/compose/SCHEMA.md l.265), and so does a child
// marked `as_label` (l.59). The contrast asked is src/data/ui/rules.json's `contrast.disabled`, measured here
// between the ink and the pixels of the kit's own dead plate under the word.
// A dead plate whose file is no PNG (the kit's `button.disabled.run970` is a WebP, a byte copy of its original,
// and the repo holds no reader of one) is not read here: it is named in a printed line as left to the kit's own
// measure (tests/world/kit), and the PNG plates are read as before, at least one of them (the lead's ruling of
// Dec 3, 2026, 1:19 PM MT).
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEAD_PLATE, DEAD_STATE, PAINTED_DEAD, compose, deadInk } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { COMMITTED, addressOf, rowOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import rules from '../../src/data/ui/rules.json';
import styles from '../../src/data/ui/styles.json';
import { decodePng, isPng } from '../../tools/lib/png.mjs';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

const ASKED = rules.contrast.disabled;
const BYTE = 255;
/** The states whose label styles.json names. */
const LABELLED = Object.entries(styles.states as Record<string, unknown>).filter(([, row]) => typeof row === 'object' && row !== null && 'label' in row).map(([name]) => name);

function composed(file: LayoutFile) {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
}
const wordOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
const shown = (el: LayoutElement, outer: readonly LayoutElement[]): boolean => el.hidden !== true && outer.every((o) => o.hidden !== true);
type Text = Extract<Item, { kind: 'text' }>;
const textsOf = (items: readonly Item[], word: string): Text[] => items.filter((item): item is Text => item.kind === 'text' && item.text === word);

/** The relative luminance of a colour and the contrast of two (WCAG 2: the mathematics of sight, not a number of the game). */
function light(r: number, g: number, b: number): number {
  const part = (c: number): number => { const v = c / BYTE; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * part(r) + 0.7152 * part(g) + 0.0722 * part(b);
}
const contrast = (a: number, b: number): number => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const lightOf = (color: number): number => light((color >> 16) & BYTE, (color >> 8) & BYTE, color & BYTE);

describe('a dead control', () => {
  const ink = deadInk(DEAD_STATE)!;

  it('the dead label\'s ink is styles.json\'s, and reads on the kit\'s own dead plate at rules.json\'s contrast.disabled or more', () => {
    expect(ink).not.toBeNull();
    expect(LABELLED).toContain(DEAD_STATE);
    for (const state of LABELLED) expect(deadInk(state)).toEqual(ink);
    expect(ASKED).toBeGreaterThan(1);
    let plates = 0;
    const left: string[] = [];
    for (const part of PAINTED_DEAD) {
      const hit = rowOf(COMMITTED, { part, pt: 1 });
      if (hit === null) continue; // a plate the kit has not landed yet
      const row = hit.row as unknown as { file: string; size: [number, number]; caps?: [number, number] };
      const bytes = new Uint8Array(readFileSync(new URL(`../../public/${addressOf(row.file)}`, import.meta.url)));
      // No PNG: not decoded here (no reader of it in the repo); named below, left to the kit's own measure.
      if (!isPng(bytes)) { left.push(`${part} (${row.file})`); continue; }
      plates += 1;
      const picture = decodePng(bytes) as { width: number; height: number; data: Uint8Array };
      // The run of the plate between its caps, where the word lies: its middle row of pixels, each one seen whole.
      const [capL, capR] = row.caps ?? [0, 0];
      const y = Math.floor(picture.height / 2);
      const seen: number[] = [];
      for (let x = capL; x < picture.width - capR; x++) {
        const at = (y * picture.width + x) * 4;
        if (picture.data[at + 3] === BYTE) seen.push(contrast(lightOf(ink.color), light(picture.data[at]!, picture.data[at + 1]!, picture.data[at + 2]!)));
      }
      expect(seen.length, part).toBeGreaterThan(0);
      seen.sort((a, b) => a - b);
      console.log(`compose-dead: ${part}: the dead ink on its plate's middle row, ${seen.length} pixels: least ${seen[0]!.toFixed(2)}, middle ${seen[Math.floor(seen.length / 2)]!.toFixed(2)}, most ${seen[seen.length - 1]!.toFixed(2)} to 1; asked ${ASKED}`);
      expect(seen[0], part).toBeGreaterThanOrEqual(ASKED);
    }
    console.log(`compose-dead: ${plates} dead plates read as PNG; ${left.length} not a PNG, not read here, left to the kit's own measure${left.length > 0 ? `: ${left.join(', ')}` : ''}`);
    expect(plates).toBeGreaterThan(0);
  });

  it('the dead plate of a live plate is what the composed files give: the same control of a screen, alive in one file and dead in another', () => {
    const seen = new Map<string, Set<string>>();
    for (const screen of screenFolders()) {
      const alive = new Map<string, Set<string>>();
      const dead = new Map<string, Set<string>>();
      for (const { file } of layoutsOf(screen)) for (const { el, who } of everyElement(file)) {
        if (el.part === undefined || el.role === undefined) continue;
        const into = el.state === DEAD_STATE && PAINTED_DEAD.includes(el.part) ? dead : el.state === undefined ? alive : null;
        if (into === null) continue;
        if (!into.has(who)) into.set(who, new Set());
        into.get(who)!.add(el.part);
      }
      for (const [who, parts] of alive) for (const from of parts) for (const to of dead.get(who) ?? []) {
        if (!seen.has(from)) seen.set(from, new Set());
        seen.get(from)!.add(to);
      }
    }
    console.log(`compose-dead: live plate to dead plate, off the files: ${[...seen].map(([from, to]) => `${from} -> ${[...to].join(' | ')}`).join('; ')}`);
    for (const [from, to] of Object.entries(DEAD_PLATE)) {
      expect(PAINTED_DEAD).toContain(to);
      expect([...(seen.get(from) ?? [])], from).toContain(to);
    }
  }, patience('deadPlateOfLive'));

  it('a control turned off, in every file of the Victory and the Defeat: the kit\'s dead plate in the state `disabled`, whole, and its word in the dead ink, whole', () => {
    let turned = 0;
    for (const screen of ['victory', 'defeat']) for (const { file, name } of layoutsOf(screen)) {
      for (const { el, outer } of everyElement(file)) {
        if (el.part === undefined || DEAD_PLATE[el.part] === undefined || el.state !== undefined || !shown(el, outer)) continue;
        const word = wordOf(el);
        if (word === null || el.size === undefined) continue;
        const live = composed(file).items;
        el.off = true;
        const items = composed(file).items;
        delete el.off;
        turned += 1;
        const was = textsOf(live, word), now = textsOf(items, word);
        expect(now.length, `${name} ${el.name}`).toBe(was.length);
        // The same place and the same alpha as alive; only the ink is the dead label's.
        expect(now.map((t) => [t.rect, t.alpha])).toEqual(was.map((t) => [t.rect, t.alpha]));
        for (const t of now) expect(t.color, `${name} ${el.name}`).toEqual(ink);
        const plate = items.filter((item) => item.kind === 'rect' && item.piece !== undefined && item.piece.part === DEAD_PLATE[el.part!] && item.piece.state === DEAD_STATE);
        const before = live.filter((item) => item.kind === 'rect' && item.piece !== undefined && item.piece.part === el.part && item.piece.state === undefined);
        expect(before.length, `${name} ${el.name}`).toBeGreaterThan(0);
        // As many dead plates more as live plates fewer, and each as whole as the live one was.
        expect(plate.length, `${name} ${el.name}`).toBe(1);
        expect(before.map((b) => JSON.stringify([b.rect, b.alpha]))).toContain(JSON.stringify([plate[0]!.rect, plate[0]!.alpha]));
      }
    }
    expect(turned).toBeGreaterThan(0);
    console.log(`compose-dead: ${turned} controls of the Victory and the Defeat turned off, each on the kit's dead plate with the dead ink, whole`);
  });

  it('every word of a dead state with a label of its own, and every `as_label` child under one, in every carried file: the dead ink', () => {
    let labels = 0, children = 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const wanted: { word: string; who: string }[] = [];
      for (const { el, who, outer } of everyElement(file)) {
        if (!shown(el, outer) || el.size === undefined) continue;
        const word = wordOf(el);
        if (word === null || word === '') continue;
        const parent = outer[outer.length - 1];
        if (el.state !== undefined && LABELLED.includes(el.state)) { wanted.push({ word, who }); labels += 1; }
        else if (el.as_label === true && parent?.state !== undefined && LABELLED.includes(parent.state)) { wanted.push({ word, who }); children += 1; }
      }
      if (wanted.length === 0) continue;
      const items = composed(file).items;
      for (const { word, who } of wanted) {
        const texts = textsOf(items, word);
        if (texts.length === 0) continue; // drawn as a mark of the code, or cut out of its list's window
        expect(texts.some((t) => t.color.color === ink.color && t.color.alpha === ink.alpha), `${screen}/${name} ${who}`).toBe(true);
      }
    }
    expect(labels).toBeGreaterThan(0);
    expect(children).toBeGreaterThan(0);
    console.log(`compose-dead: ${labels} dead labels and ${children} as_label children under one, over every carried file, each in the dead ink`);
  }, patience('deadWords'));
});
