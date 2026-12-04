// The build's search for outside addresses, and the one kind of file that may hold some: a licence that stands
// beside a font (game-plan/STORES.md l.180, "Licence files stand beside the fonts"; the lead's mail of
// Dec 3, 2026, 5:09 AM MT). tools/build.mjs and tools/hostcheck.mjs read the same rule (tools/lib/outside.mjs).
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { ENDINGS, LICENCE_NAME } from '../../src/app/doorways/rights.mjs';
import { checkSite } from '../../tools/hostcheck.mjs';
import { licencesBesideFonts, outsideAddresses } from '../../tools/lib/outside.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const made: string[] = [];
function site(files: Record<string, string | Buffer>): string {
  const dir = mkdtempSync(join(tmpdir(), 'build-licence-'));
  made.push(dir);
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(join(dir, name, '..'), { recursive: true });
    writeFileSync(join(dir, name), body);
  }
  return dir;
}
afterAll(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });

// A text as a licence reads: it names its own home, the way the Open Font Licence's does.
const HOME = 'https://licence.example.org/text';
const WORDS = `This Font Software is licensed under a licence.\nThe licence is also available at: ${HOME}\n`;
const PAGE = '<!doctype html>\n<p>x</p>';
const FONT = Buffer.from('not a real font: only its name is read');
const fontName = `Face.${ENDINGS.font[0]!}`;
const urls = (list: { url: string }[]) => list.map((l) => l.url);

describe('a licence file beside a font may hold outside addresses', () => {
  it('reads what a licence is called and what a font is from the rights module, with no list of its own', () => {
    const source = readFileSync(join(ROOT, 'tools', 'lib', 'outside.mjs'), 'utf8');
    expect(source).toContain("import { ENDINGS, LICENCE_NAME } from '../../src/app/doorways/rights.mjs';");
    for (const ending of ENDINGS.font) expect(source.includes(`'${ending}'`)).toBe(false);
    expect(LICENCE_NAME.test('OFL.txt')).toBe(true);
  });

  it('names the licence files that stand in a font\'s own folder, under every ending of a font', () => {
    for (const ending of ENDINGS.font) {
      expect([...licencesBesideFonts([`fonts/A.${ending}`, 'fonts/OFL.txt', 'index.html'])]).toEqual(['fonts/OFL.txt']);
    }
    expect([...licencesBesideFonts([`assets/ui/fonts/${fontName}`, 'assets/ui/fonts/LICENSE', 'assets/ui/fonts/COPYING.txt', 'assets/ui/fonts/notes.txt'])].sort())
      .toEqual(['assets/ui/fonts/COPYING.txt', 'assets/ui/fonts/LICENSE']);
  });

  it('does not name a licence in a folder with no font, in a folder above or under the font, or beside a file that only looks like one', () => {
    expect(licencesBesideFonts(['OFL.txt', `fonts/${fontName}`]).size).toBe(0);
    expect(licencesBesideFonts(['fonts/more/OFL.txt', `fonts/${fontName}`]).size).toBe(0);
    expect(licencesBesideFonts(['docs/OFL.txt', 'docs/index.html']).size).toBe(0);
    expect(licencesBesideFonts(['fonts/OFL.txt', `fonts/face-${ENDINGS.font[0]!}.txt`]).size).toBe(0);
  });

  it('the build: the licence\'s addresses are counted apart and are no fault', () => {
    const r = outsideAddresses(site({ 'index.html': PAGE, [`fonts/${fontName}`]: FONT, 'fonts/OFL.txt': WORDS }));
    expect(r.faults).toEqual([]);
    expect(r.licences).toEqual([{ url: HOME, files: ['fonts/OFL.txt'] }]);
  });

  it('the build: a licence with no ending in its name is read too, and passes beside a font', () => {
    const r = outsideAddresses(site({ 'index.html': PAGE, [`fonts/${fontName}`]: FONT, 'fonts/LICENSE': WORDS }));
    expect(r.faults).toEqual([]);
    expect(urls(r.licences)).toEqual([HOME]);
  });

  it('the build: a text that is no licence still fails, beside a font or not', () => {
    const beside = outsideAddresses(site({ 'index.html': PAGE, [`fonts/${fontName}`]: FONT, 'fonts/notes.txt': WORDS, 'fonts/official.txt': WORDS }));
    expect(beside.faults).toEqual([{ url: HOME, files: ['fonts/notes.txt', 'fonts/official.txt'] }]);
    expect(beside.licences).toEqual([]);
    const alone = outsideAddresses(site({ 'index.html': PAGE, 'readme.txt': WORDS }));
    expect(urls(alone.faults)).toEqual([HOME]);
  });

  it('the build: a licence\'s name fails where no font stands beside it', () => {
    const r = outsideAddresses(site({ 'index.html': PAGE, 'OFL.txt': WORDS, [`fonts/${fontName}`]: FONT }));
    expect(r.faults).toEqual([{ url: HOME, files: ['OFL.txt'] }]);
    expect(r.licences).toEqual([]);
  });

  it('the build: the same address in a licence and in a page is the page\'s fault', () => {
    const r = outsideAddresses(site({ 'index.html': `${PAGE}<a href="${HOME}">x</a>`, [`fonts/${fontName}`]: FONT, 'fonts/OFL.txt': WORDS }));
    expect(r.faults).toEqual([{ url: HOME, files: ['index.html'] }]);
    expect(r.licences).toEqual([{ url: HOME, files: ['fonts/OFL.txt'] }]);
  });

  it('the build: an XML namespace is a name still, and a site with no licence reads as before', () => {
    const r = outsideAddresses(site({ 'index.html': PAGE, 'a.svg': '<svg xmlns="http://www.w3.org/2000/svg"/>', 'a.js': 'fetch("https://example.com/x.json")' }));
    expect(urls(r.names)).toEqual(['http://www.w3.org/2000/svg']);
    expect(r.faults).toEqual([{ url: 'https://example.com/x.json', files: ['a.js'] }]);
    expect(r.licences).toEqual([]);
  });

  it('the host check reads the same rule: a note beside a font, a fault anywhere else', () => {
    const good = checkSite(site({ 'index.html': PAGE, [`fonts/${fontName}`]: FONT, 'fonts/OFL.txt': WORDS }));
    expect(good.addressFaults).toEqual([]);
    expect(good.inLicence.map((h) => [h.file, h.address, h.line])).toEqual([['fonts/OFL.txt', HOME, 2]]);
    const bad = checkSite(site({ 'index.html': PAGE, [`fonts/${fontName}`]: FONT, 'fonts/notes.txt': WORDS, 'OFL.txt': WORDS }));
    expect(bad.addressFaults.map((h) => h.file).sort()).toEqual(['OFL.txt', 'fonts/notes.txt']);
    expect(bad.inLicence).toEqual([]);
  });
});
