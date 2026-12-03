// The outside addresses of a built site, and the one kind of file that may hold some: a licence beside a font.
//
// The rule (game-plan/STORES.md l.168: "Every file ships with the game and is loaded by a relative path"; the
// build names no outside address) meets the plan's own line l.180: "Rights: the licence files stand beside the
// fonts". The Open Font Licence's text names its own home and its author's page, and the text must travel with
// the font unchanged. So a file whose name is a licence's (`LICENCE_NAME` of src/app/doorways/rights.mjs, the
// one place that says what a licence file is called) and that stands in a folder with a font (`ENDINGS.font` of
// the same file) may hold addresses: they are counted apart and shown, never a fault. Any other text fails as
// before, and so does a licence's name in a folder that holds no font (the lead's mail of Dec 3, 2026,
// 5:09 AM MT). Read by tools/build.mjs and tools/hostcheck.mjs; tests/tools/build-licence.test.ts.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, posix, relative, sep } from 'node:path';
import { ENDINGS, LICENCE_NAME } from '../../src/app/doorways/rights.mjs';

/** Every file under a folder, by its whole path. */
export function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const isFont = (name) => ENDINGS.font.includes(name.split('.').pop().toLowerCase());

/**
 * The licence files that stand beside a font, out of a site's files (each a path from the site's root, with `/`).
 * @param {Iterable<string>} rels
 * @returns {Set<string>}
 */
export function licencesBesideFonts(rels) {
  const list = [...rels];
  const fontFolders = new Set(list.filter((rel) => isFont(posix.basename(rel))).map((rel) => posix.dirname(rel)));
  return new Set(list.filter((rel) => LICENCE_NAME.test(posix.basename(rel)) && fontFolders.has(posix.dirname(rel))));
}

/** An XML namespace is a name, never fetched. */
const isNamespaceName = (url) => /^http:\/\/www\.w3\.org\/(1999|2000)\//.test(url);

/**
 * Addresses in the built site. An XML namespace is a name, never fetched; an address in a licence file beside a
 * font is the licence's own text; anything else is a fault. An address that stands in a licence and in another
 * file too is a fault of the other file.
 * @param {string} dir
 * @returns {{ names: { url: string, files: string[] }[], faults: { url: string, files: string[] }[], licences: { url: string, files: string[] }[] }}
 */
export function outsideAddresses(dir) {
  const files = walk(dir);
  const relOf = (file) => relative(dir, file).split(sep).join('/');
  const licenceFiles = licencesBesideFonts(files.map(relOf));
  const found = new Map();
  const inLicence = new Map();
  for (const file of files) {
    const rel = relOf(file);
    const licence = licenceFiles.has(rel);
    if (!licence && !/\.(html|js|css|json|svg|txt|map)$/.test(file)) continue;
    const into = licence ? inLicence : found;
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'`)<>\\]*/gi)) {
      if (!/^https?:/i.test(m[0])) continue;
      const list = into.get(m[0]) ?? [];
      list.push(rel);
      into.set(m[0], list);
    }
  }
  const names = [];
  const faults = [];
  for (const [url, list] of found) (isNamespaceName(url) ? names : faults).push({ url, files: [...new Set(list)] });
  const licences = [...inLicence].map(([url, list]) => ({ url, files: [...new Set(list)] }));
  return { names, faults, licences };
}
