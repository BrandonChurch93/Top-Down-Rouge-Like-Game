// EVERY NAME THE APP READS FROM THE STORE HAS A ROW (the lead's pr542 (4) of Dec 16, 2026, as floor reader 5 dealt
// it; the apps builder's find of that evening). The store of the app throws for a setting that has no row in the
// plan's table of settings (src/app/store.ts, `value`). The page hands the thumbs that store to read by
// (src/app/game.ts, `new Thumbs(1, (name) => core.store.setting(name))`) and they read the flag of the second
// thumb at every step (src/app/inputs/touch.ts, `SECOND_THUMB`). On a tree that holds the thumbs and not the
// row of that flag the page throws at its first picture, and no test under Node met it: each test handed the
// thumbs a reader of its own. This file hands them the real store, and reads the app's sources for every other
// name they ask the store for.
//
// NOT HELD HERE: the names the store reads by its own table (`NAME` in src/app/store.ts); a name handed on from
// a caller or from a row of the data (`setting(name)`, `read(door.setting)`); a name this file could not
// resolve, which it prints by file and by count and does not pass as held. The page itself is not mounted.
import '../ui/fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SECOND_THUMB, Thumbs } from '../../src/app/inputs/touch';
import { createStore } from '../../src/app/store';
import { settingRows } from '../../src/ui/settings-rows';

type Texts = ReadonlyMap<string, string>;

const APP = '../../src/app/';
const ROOT = fileURLToPath(new URL(APP, import.meta.url));
/** The modules of the app, each loaded only when a name leads to it. */
const MODULES = import.meta.glob<Record<string, unknown>>('../../src/app/**/*.ts');
/** The type a reader of settings has in the sources (src/app/inputs/touch.ts): a text that names it reads by `read(...)`. */
const READER = 'ReadSetting';

const walk = (under = ''): string[] => readdirSync(ROOT + under, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(`${under}${e.name}/`) : [`${under}${e.name}`]));
/** Every source of the app by its path under src/app, with its text. */
const SOURCES: Texts = new Map(walk()
  .filter((p) => p.endsWith('.ts') && !p.endsWith('.d.ts') && !p.endsWith('.test.ts'))
  .sort()
  .map((p): [string, string] => [p, readFileSync(ROOT + p, 'utf8')]));

/** The names of the rows the store is filled from. */
const ROWS = settingRows().map((row) => row.setting);
/** A name no row has: the flag's own name twice. The controls ask the store and the reading for it. */
const NO_ROW = `${SECOND_THUMB}.${SECOND_THUMB}`;

/** `./x` or `../x` seen from a file of the app, as a path under src/app; null when it leaves the app. */
function beside(file: string, from: string, texts: Texts): string | null {
  if (!from.startsWith('.')) return null;
  const parts = file.split('/').slice(0, -1);
  for (const step of from.split('/')) {
    if (step === '.' || step === '') continue;
    if (step !== '..') parts.push(step);
    else if (parts.length === 0) return null;
    else parts.pop();
  }
  const path = parts.join('/');
  return [`${path}.ts`, `${path}/index.ts`].find((p) => texts.has(p)) ?? null;
}

/** Where a file takes a name in from: the file and the name it has there; null when it is not taken in from the app. */
function takenFrom(file: string, name: string, texts: Texts): { file: string; name: string } | null {
  for (const line of (texts.get(file) ?? '').matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*'([^']+)'/g)) {
    for (const spec of (line[1] ?? '').split(',')) {
      const [there, here] = spec.trim().replace(/^type\s+/, '').split(/\s+as\s+/);
      if (there === undefined || (here ?? there) !== name) continue;
      const target = beside(file, line[2] ?? '', texts);
      return target === null ? null : { file: target, name: there };
    }
  }
  return null;
}

/** What a module of the app gives under a name, loaded under Node; undefined when it gives nothing or does not load. */
async function given(file: string, name: string): Promise<unknown> {
  const load = MODULES[`${APP}${file}`];
  if (load === undefined) return undefined;
  try { return (await load())[name]; } catch { return undefined; }
}

/**
 * The words a name of the sources stands for, seen from a file: one for a plain name, every value for a table.
 * By the text first (the word itself, a table of words, another name, a name taken in from a file beside it),
 * then by the module's own value under Node. Null when neither resolves it.
 */
async function wordsOf(file: string, name: string, texts: Texts, seen: readonly string[] = []): Promise<string[] | null> {
  const key = `${file}:${name}`;
  if (seen.includes(key)) return null;
  const text = texts.get(file) ?? '';
  const word = new RegExp(`\\b${name} = '([^']*)'`).exec(text);
  if (word !== null) return [word[1] ?? ''];
  const table = new RegExp(`\\b${name} = \\{([^}]*)\\}`).exec(text);
  const cells = table === null ? [] : [...(table[1] ?? '').matchAll(/:\s*'([^']*)'/g)].map((m) => m[1] ?? '');
  if (cells.length > 0) return cells;
  const other = new RegExp(`\\b${name} = ([A-Z][A-Z0-9_]*)\\s*[;,]`).exec(text);
  if (other !== null) return wordsOf(file, other[1] ?? '', texts, [...seen, key]);
  const from = takenFrom(file, name, texts);
  if (from !== null) return wordsOf(from.file, from.name, texts, [...seen, key]);
  const value = await given(file, name);
  if (typeof value === 'string') return [value];
  const values = typeof value === 'object' && value !== null ? Object.values(value).filter((v): v is string => typeof v === 'string') : [];
  return values.length > 0 ? values : null;
}

/** One reading of a setting by name in a source: what stands between the brackets, and what it resolves to. */
interface Site { file: string; said: string; words: string[] | null; handedOn: boolean }

/**
 * Every place where a source asks for a setting by name: `.setting(x)` in any text, and `read(x)` in a text that
 * names the readers' type. A word in quotes is the name; a name in capitals (alone, or a table of them with
 * its key) is resolved; anything else is a name handed on by a caller or by a row of the data.
 */
async function sitesOf(texts: Texts): Promise<Site[]> {
  const sites: Site[] = [];
  for (const [file, text] of texts) {
    const forms = text.includes(READER) ? /(?:\.setting|\bread)\(([^(),]+)\)/g : /\.setting\(([^(),]+)\)/g;
    for (const found of text.matchAll(forms)) {
      const said = (found[1] ?? '').trim();
      const word = /^'([^']+)'$/.exec(said), name = /^([A-Z][A-Z0-9_]*)(?:\[[^\]]+\])?$/.exec(said);
      if (word !== null) sites.push({ file, said, words: [word[1] ?? ''], handedOn: false });
      else if (name !== null) sites.push({ file, said, words: await wordsOf(file, name[1] ?? '', texts), handedOn: false });
      else sites.push({ file, said, words: null, handedOn: !/^[A-Z]/.test(said) });
    }
  }
  return sites;
}

/** The names among those readings that no row has, each with its file and what the source says. */
const lacking = (sites: readonly Site[]): string[] => sites
  .flatMap((s) => (s.words ?? []).filter((w) => !ROWS.includes(w)).map((w) => `${s.file}: ${s.said} is "${w}"`));

describe('every name the app reads from the store has a row', () => {
  it('the thumbs read by the real store, as the page hands it to them: a touch lands, a step, and nothing throws', () => {
    const store = createStore();
    const thumbs = new Thumbs(1, (name) => store.setting(name));
    expect(() => { thumbs.lands(1, 0, 1, 1); thumbs.step({ x: 0, y: 0 }); }).not.toThrow();
    expect(ROWS).toContain(SECOND_THUMB);
  });

  it('control: the real store throws for a name no row has, so the case above can fall', () => {
    const store = createStore();
    expect(ROWS).not.toContain(NO_ROW);
    expect(() => store.setting(NO_ROW)).toThrow();
  });

  it('each name the sources of the app ask the store for, read from their texts, has a row', async () => {
    const sites = await sitesOf(SOURCES);
    const held = sites.filter((s) => s.words !== null);
    const handedOn = sites.filter((s) => s.handedOn);
    const unresolved = sites.filter((s) => s.words === null && !s.handedOn);
    console.log(`store-names-have-rows: ${sites.length} readings in ${SOURCES.size} sources; ${held.length} held: ${held.map((s) => `${s.file} ${s.said}`).join(', ')}`);
    console.log(`store-names-have-rows: ${handedOn.length} handed on, NOT HELD: ${handedOn.map((s) => `${s.file} ${s.said}`).join(', ')}`);
    console.log(`store-names-have-rows: ${unresolved.length} not resolved, NOT HELD: ${unresolved.map((s) => `${s.file} ${s.said}`).join(', ')}`);
    // The reading is not blind: it meets the thumbs' own reading of the flag.
    expect(held.flatMap((s) => s.words ?? [])).toContain(SECOND_THUMB);
    expect(lacking(held)).toEqual([]);
  });

  it('control: the reading names a name with no row, said outright, by another name, and taken in from a file beside', async () => {
    const outright: Texts = new Map([['made.ts', `const at = core.store.setting('${NO_ROW}');\n`]]);
    const byName: Texts = new Map([['made.ts', `const GONE = OTHER;\nconst OTHER = '${NO_ROW}';\nconst at = this.read(GONE);\n// ${READER}\n`]]);
    const takenIn: Texts = new Map([
      ['made.ts', `import { OTHER as GONE } from './inputs/beside';\nconst at = core.store.setting(GONE);\n`],
      ['inputs/beside.ts', `export const OTHER = '${NO_ROW}';\n`],
    ]);
    expect(lacking(await sitesOf(outright))).toEqual([`made.ts: '${NO_ROW}' is "${NO_ROW}"`]);
    expect(lacking(await sitesOf(byName))).toEqual([`made.ts: GONE is "${NO_ROW}"`]);
    expect(lacking(await sitesOf(takenIn))).toEqual([`made.ts: GONE is "${NO_ROW}"`]);
  });
});
