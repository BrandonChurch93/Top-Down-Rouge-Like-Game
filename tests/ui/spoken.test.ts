// The name of a control drawn with no word (src/ui/spoken.ts; LEAD-RULINGS.md LR242 (5)): the keeper's row
// O1788, `menu.common.close`, which stood in no file of src/ui or src/app. Every expectation is read from the
// carried files and the words' table; no word is typed.
import './fit/limit-files';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { each } from '../../src/ui/bind';
import { ICON_BOX, SPOKEN_KEYS, spokenKey, spokenName } from '../../src/ui/spoken';
import type { LayoutElement } from '../../src/ui/layouts';
import { hasWords, words } from '../../src/ui/words';
import { everyFile } from './binders/screens3_helpers';
import { CLOSE as RESUME_CLOSE } from '../../src/ui/binders/resume_panel';
import { controlOf } from '../../src/ui/binders/codex_armoury';

const SCREENS = readdirSync(fileURLToPath(new URL('../../src/ui/layouts/', import.meta.url)), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
/** Every element of every carried file that wears one of the two icons, with where it stands. */
const worn: { el: LayoutElement; at: string }[] = [];
for (const screen of SCREENS) for (const { moment, family, size, file } of everyFile(screen)) {
  for (const el of each(file.elements)) if (el.icon !== undefined && el.icon in SPOKEN_KEYS) worn.push({ el, at: `${screen}/${moment}_${family}${size} | ${el.name}` });
}
const boxes = (icon: string): { el: LayoutElement; at: string }[] => worn.filter((w) => w.el.icon === icon && w.el.part === ICON_BOX);
const [BACK_ICON, CLOSE_ICON] = Object.keys(SPOKEN_KEYS) as [string, string];

describe('the name of a control drawn with no word (LR242 (5); O1788)', () => {
  it('the two keys are keys of the words\' table', () => {
    for (const key of Object.values(SPOKEN_KEYS)) expect(hasWords(key), key).toBe(true);
  });

  it('the X at a panel\'s corner is named by `menu.common.close` in every carried file that draws it', () => {
    const all = boxes(CLOSE_ICON);
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter((w) => spokenKey(w.el) !== SPOKEN_KEYS[CLOSE_ICON] || spokenName(w.el) !== words(SPOKEN_KEYS[CLOSE_ICON]!)).map((w) => w.at)).toEqual([]);
  });

  it('the arrow of a header is named by `menu.common.back` in every carried file that draws it', () => {
    const all = boxes(BACK_ICON);
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter((w) => spokenKey(w.el) !== SPOKEN_KEYS[BACK_ICON] || spokenName(w.el) !== words(SPOKEN_KEYS[BACK_ICON]!)).map((w) => w.at)).toEqual([]);
  });

  it('a button that wears the X beside its own word is no Close: it has no name here', () => {
    const worded = worn.filter((w) => w.el.part !== ICON_BOX);
    expect(worded.length).toBeGreaterThan(0);
    expect(worded.filter((w) => spokenKey(w.el) !== null).map((w) => w.at)).toEqual([]);
  });

  it('an icon box of another icon has no name here', () => {
    const others: string[] = [];
    let seen = 0;
    for (const screen of SCREENS) for (const { moment, family, size, file } of everyFile(screen)) {
      for (const el of each(file.elements)) {
        if (el.part !== ICON_BOX || (el.icon !== undefined && el.icon in SPOKEN_KEYS)) continue;
        seen += 1;
        if (spokenKey(el) !== null) others.push(`${screen}/${moment}_${family}${size} | ${el.name}`);
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(others).toEqual([]);
  });

  it('the X the Resume panel\'s reducer takes as its close is one of the named', () => {
    const closes = boxes(CLOSE_ICON).filter((w) => w.at.startsWith('resume_panel/'));
    expect(closes.length).toBeGreaterThan(0);
    expect(closes.filter((w) => controlOf(w.el.name) !== RESUME_CLOSE).map((w) => w.at)).toEqual([]);
  });
});
