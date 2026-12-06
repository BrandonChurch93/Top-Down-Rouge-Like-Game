// No still of the walk shows an open brace (the lead's row of Dec 6, 2026, 5:14 and 5:22 AM MT; reader 6's H1,
// reader 7 on both phones: the walk's still land_view/level_locked read "Win Level {level} first"). The walk
// opens a screen from outside at a fixed moment, and such a moment is laid as its file stands, with no binder
// (src/ui/bound.ts, `bound`: "The file as it stands when the screen was opened from outside at a fixed moment").
// So what a still of the walk says is, of each element of its layout file, the element's own `text`, or the
// words of its `text_key` with the file's own `vars` (src/ui/compose.ts, the one line of `said`): a blank the
// file gives no value for stays in the still as "{name}" (src/ui/words.ts, `fill`).
// No browser here: every layout file of src/ui/layouts/ as it stands, laid by the game's own `words`.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, composedScreens, layoutNames, walkSteps, layoutFile } from '../../tools/lib/walk-list.mjs';
import { at } from '../../tools/lib.mjs';
import { fill, hasWords, words } from '../../src/ui/words';

type Element = { name?: string; text?: string; text_key?: string; vars?: Record<string, string | number> } & Record<string, unknown>;
/** Every element of a layout, at any depth: an element's lists of elements are walked whatever their key. */
function* each(elements: unknown): Generator<Element> {
  for (const element of Array.isArray(elements) ? elements : []) {
    if (element === null || typeof element !== 'object') continue;
    yield element as Element;
    for (const value of Object.values(element as Element)) if (Array.isArray(value) && value.some((v) => v !== null && typeof v === 'object' && !Array.isArray(v))) yield* each(value);
  }
}
/** What a fixed moment says of an element, as src/ui/compose.ts reads it; null where the element says no word of the data. */
const said = (el: Element): string | null => (el.text !== undefined ? String(el.text) : el.text_key !== undefined ? words(el.text_key, el.vars) : null);
/** A brace of either side: the mark of a blank left open. */
const BRACE = /[{}]/;

/** Every layout file of the tree: [path from the repo's root, its elements]. */
const files: [string, unknown][] = readdirSync(at(LAYOUTS)).sort()
  .filter((id) => statSync(at(LAYOUTS, id)).isDirectory())
  .flatMap((id) => readdirSync(at(LAYOUTS, id)).sort().filter((f) => f.endsWith('.json')).map((f): [string, unknown] => [`${LAYOUTS}/${id}/${f}`, (JSON.parse(readFileSync(at(LAYOUTS, id, f), 'utf8')) as { elements?: unknown }).elements]));

describe('the words of a still of the walk, laid as its file stands', () => {
  it('reads a blank left open as the game leaves it: the brace stays; a blank given a value is filled', () => {
    expect(BRACE.test(fill('Win {level} first', {}))).toBe(true);
    expect(BRACE.test(fill('Win {level} first', { level: 'that one' }))).toBe(false);
    expect(said({ text: 'as typed' })).toBe('as typed');
    expect(said({ name: 'a face' })).toBeNull();
  });

  it('holds every file the walk keeps a still of', () => {
    const names = layoutNames();
    const kept = new Set<string>();
    for (const family of names.families) for (const step of walkSteps(composedScreens(), family, names.textPcts, null, []).steps) kept.add(layoutFile(step.screen, step.moment, family, step.textPct, names));
    expect(kept.size).toBeGreaterThan(0);
    const read = new Set(files.map(([file]) => file));
    expect([...kept].filter((file) => !read.has(file))).toEqual([]);
  });

  // AN EXPECTED FAIL (the lead's word of Dec 6, 2026, 8:33 AM MT: no red on main in round T52): the twelve files
  // src/ui/layouts/land_view/level_locked_* (four layout families, three text sizes) read "Win Level {level} first":
  // their "lock line" (menu.land.level_lock) holds no value for {level}. The cure is the apps builder's, a first
  // row of T53. When it lands this case turns red by itself: `it.fails` then goes back to `it`, and nothing else moves.
  it.fails('shows no open brace: every blank of every word of every layout file has its value in the file', () => {
    let seen = 0;
    const open: string[] = [];
    for (const [file, elements] of files) for (const el of each(elements)) {
      const text = said(el);
      if (text === null) continue;
      seen++;
      if (BRACE.test(text)) open.push(`${file}: "${el.name ?? ''}" (${el.text_key ?? 'its own text'}) reads "${text}"`);
    }
    expect(seen).toBeGreaterThan(files.length);
    expect(open).toEqual([]);
  });

  it('shows no key in brackets: every text key of every layout file is one the data holds', () => {
    const missing = new Set<string>();
    for (const [file, elements] of files) for (const el of each(elements)) if (el.text_key !== undefined && !hasWords(el.text_key)) missing.add(`${file}: ${el.text_key}`);
    expect([...missing]).toEqual([]);
  });
});
