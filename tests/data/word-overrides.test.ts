// The words of the plan that a ruling changed (pipeline/WORDS-OVERRIDES.tsv, the sister of pipeline/OVERRIDES.tsv
// for a string; the first row by the lead's ruling of Dec 6, 2026, 2:12 AM MT: the lock line of a locked level
// names the level to win). The data is the plan plus the rows: a string of src/data/text.json is the plan's own
// line's words, or a row's new words where the plan's line still reads the words the row was written against.
// No key and no word is typed here: both are the table's rows and the plan's lines.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import manifest from '../../src/data/MANIFEST.json';
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';
import { strings as held } from '../../src/data/index';
import { BINDERS } from '../../src/ui/bound';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
// The same rule: a test that lays a screen as the app lays it, with the game's data built, has the long limit.
const LAYS_SCREENS_MS = 240_000;
const TABLE = 'pipeline/WORDS-OVERRIDES.tsv';
type Fit = { longest: string; blanks: Record<string, string>; charsPerLine: number; lines: number; longestLine: number; roomLines: number; model: { file: string; line: number; widthShare: number; kMixed: number; kCapitals: number } };
type At = { file: string; line: number; status?: string; room?: { widthPt: number; sizePt: number; lines: number }; overridden?: Record<string, string | number> & { fit?: Fit } };
const prov = textProvenance as unknown as Record<string, At | undefined>;
const data = textData as unknown as { strings: Record<string, string>; placeholders: Record<string, { longest: string | number }> };
const lines = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const [head, ...rows] = lines(TABLE).filter((l) => l !== '');
const HEADER = ['key', 'plan_file', 'plan_line', 'plan_words', 'new_words', 'reason', 'date', 'who_asked'];

describe('the words of the plan that a ruling changed', () => {
  it('are rows of the table, each against the plan\'s own line as it reads now', () => {
    expect(head!.split('\t')).toEqual(HEADER);
    expect(rows.length).toBeGreaterThan(0);
    rows.forEach((row) => {
      const [key, planFile, planLine, planWords] = row.split('\t') as [string, string, string, string];
      const line = lines(planFile)[Number(planLine) - 1]!;
      expect(line.includes(`| \`${key}\` | \`${planWords}\` |`), `${planFile}:${planLine}: ${key}`).toBe(true);
      expect(planFile.startsWith('game-plan/'), key).toBe(true);
    });
  }, READS_CARRIED_FILES_MS);

  it('stand in the data in the place of the plan\'s words, with the plan\'s file and line and the row beside them', () => {
    rows.forEach((row, i) => {
      const [key, planFile, planLine, planWords, newWords, reason, date, whoAsked] = row.split('\t') as [string, string, string, string, string, string, string, string];
      expect(data.strings[key], key).toBe(newWords);
      expect((held as unknown as Record<string, string>)[key], key).toBe(newWords);
      expect(newWords, key).not.toBe(planWords);
      expect(prov[key], key).toMatchObject({ file: planFile, line: Number(planLine) });
      expect(prov[key]!.overridden, key).toMatchObject({ date, new_words: newWords, overridesFile: TABLE, overridesLine: i + 2, plan_words: planWords, reason, who_asked: whoAsked });
      // a word drawn on a picture Brandon passed is not changed by a row
      expect(prov[key]!.status!.startsWith('MEASURED'), key).toBe(false);
    });
    expect((manifest.counts as unknown as { wordOverrideRows: number }).wordOverrideRows).toBe(rows.length);
  }, READS_CARRIED_FILES_MS);

  it('fill each blank from the plan\'s own table of blanks, and are the only strings the data says were changed', () => {
    rows.forEach((row) => {
      const [key, , , , newWords] = row.split('\t') as [string, string, string, string, string];
      for (const m of newWords.matchAll(/\{\s*(\w+)\s*[},]/g)) expect(Object.keys(data.placeholders), `${key}: {${m[1]}}`).toContain(m[1]);
    });
    const keys = rows.map((r) => r.split('\t')[0]!).sort();
    expect(Object.keys(prov).filter((k) => prov[k]!.overridden !== undefined).sort()).toEqual(keys);
  }, READS_CARRIED_FILES_MS);

  it('stay inside the string\'s own Room with every blank at its longest value, by the text file\'s own length model, and leave no bracket', () => {
    rows.forEach((row) => {
      const [key, , , , newWords] = row.split('\t') as [string, string, string, string, string];
      const fit = prov[key]!.overridden!.fit!, room = prov[key]!.room!;
      // the model's three figures stand on the line the record names, as the record holds them
      const said = /Characters per line = floor\((\d+(?:\.\d+)?) x width \/ \(font size x k\)\)\. k = (\d+(?:\.\d+)?) for mixed case and (\d+(?:\.\d+)?) for a string in capitals\./.exec(lines(fit.model.file)[fit.model.line - 1]!)!;
      expect(said.slice(1).map(Number), key).toEqual([fit.model.widthShare, fit.model.kMixed, fit.model.kCapitals]);
      // each blank is judged at the longest value the plan's table of blanks gives it, or at the row's own bound
      let filled = newWords;
      for (const [name, longest] of Object.entries(fit.blanks)) {
        expect(newWords.includes(`{${name}}`), `${key}: {${name}}`).toBe(true);
        if (!/Longest:/.test((prov[key] as unknown as { fills?: string }).fills ?? '')) expect(String(data.placeholders[name]!.longest), `${key}: {${name}}`).toBe(longest);
        filled = filled.replaceAll(`{${name}}`, longest);
      }
      if (!/,\s*plural\s*,/.test(newWords)) expect(fit.longest, key).toBe(filled);
      expect(fit.longest, key).not.toMatch(/[{}]/);
      // the letters a line holds, again from the Room and the model; the lines against the Room's
      const capitals = fit.longest.toUpperCase() === fit.longest && /\p{L}/u.test(fit.longest);
      expect(fit.charsPerLine, key).toBe(Math.floor((fit.model.widthShare * room.widthPt) / (room.sizePt * (capitals ? fit.model.kCapitals : fit.model.kMixed))));
      expect(fit.roomLines, key).toBe(room.lines);
      expect(fit.lines, key).toBeLessThanOrEqual(room.lines);
      expect(fit.longestLine, key).toBeLessThanOrEqual(fit.charsPerLine);
      // one line holds the whole string where it is no longer than a line
      if (fit.longest.length <= fit.charsPerLine) expect([fit.lines, fit.longestLine], key).toEqual([[key].length, fit.longest.length]);
    });
  }, READS_CARRIED_FILES_MS);

  it('leave every other string of the text file as the plan\'s line writes it', () => {
    const keys = new Set(rows.map((r) => r.split('\t')[0]!));
    const cache = new Map<string, string[]>();
    let read = 0;
    for (const [key, p] of Object.entries(prov)) {
      if (keys.has(key) || !p!.file.startsWith('game-plan/') || !p!.file.endsWith('GAME-PLAN-text.md') || data.strings[key] === undefined) continue;
      if (!cache.has(p!.file)) cache.set(p!.file, lines(p!.file));
      expect(cache.get(p!.file)![p!.line - 1]!.includes(`\`${data.strings[key]}\``), `${key} at ${p!.file}:${p!.line}`).toBe(true);
      read += 1;
    }
    expect(read).toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);

  // The lead's ruling of Dec 6, 2026, 2:16 AM MT: "the string and the binder's vars in the SAME round ... your test
  // is red if the lock line can show an unfilled blank". The composed layouts are carried copies of the planning
  // record and stay as they are, so a blank a row brings into a string is filled by the screen's binder alone
  // (src/ui/binders/, found by src/ui/bound.ts). Here every carried layout that names a changed key with a blank
  // is laid by its screen's own binder as the app lays it with no view of its own (the first ride's), and the
  // words of the key, filled with what the binder gave (as src/ui/words.ts fills them: a blank with no value
  // stays as written), hold no curly bracket. RED until the binder of the screen gives the blank its value.
  it('show no blank left open on any carried layout that names them, laid by the screen\'s own binder', () => {
    const blanked = rows.map((r) => r.split('\t') as [string, string, string, string, string]).filter((c) => /\{/.test(c[4]));
    const root = fileURLToPath(new URL('../../src/ui/layouts/', import.meta.url));
    const every = function* (els: LayoutElement[]): Generator<LayoutElement> { for (const el of els) { yield el; const kids = (el as unknown as { children?: LayoutElement[] }).children; if (kids) yield* every(kids); } };
    const left: string[] = [];
    let shown = 0;
    for (const [key, , , , newWords] of blanked) {
      for (const screen of readdirSync(root).filter((d) => statSync(`${root}${d}`).isDirectory())) {
        for (const name of readdirSync(`${root}${screen}`).filter((f) => f.endsWith('.json'))) {
          const text = readFileSync(`${root}${screen}/${name}`, 'utf8');
          if (!text.includes(`"${key}"`)) continue;
          const file = JSON.parse(text) as LayoutFile;
          const binder = BINDERS[screen];
          expect(binder, `${screen}: a carried layout names ${key}, whose blank only a binder can fill, and the screen has no binder`).toBeDefined();
          const copy: LayoutFile = { ...file, elements: structuredClone(file.elements) };
          binder!(copy.elements, { screen, state: null, ui: {} as never, file: copy, sibling: () => null });
          for (const el of every(copy.elements)) {
            if (el.text_key !== key || el.hidden === true) continue;
            shown += 1;
            const vars = (el.vars ?? {}) as Record<string, string | number>;
            const filled = newWords.replace(/\{(\w+)\}/g, (all, n: string) => (n in vars ? String(vars[n]) : all));
            if (/[{}]/.test(filled)) left.push(`${screen}/${name}: ${el.name}: ${filled}`);
          }
        }
      }
    }
    if (blanked.length > 0) expect(shown, 'no carried layout shows a changed string with a blank: nothing is held here').toBeGreaterThan(0);
    expect(left).toEqual([]);
  }, LAYS_SCREENS_MS);
});
