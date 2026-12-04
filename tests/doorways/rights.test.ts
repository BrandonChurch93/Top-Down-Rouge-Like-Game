// The rights of what ships (game-plan/STORES.md section 4, l.180). Since the first sheets were packed into
// public/ (main d8ad8b5) the test reads real files: each sheet's originals by its pack.json, each original's
// row in ASSETS.md, by the one reader of the ledger (tools/marks.mjs, `rightsOf`). No sound and no font file
// ships yet, so no sound's row and no licence file is owed yet; the test is what catches the first sheet,
// sound or font that is laid without its row or its licence.
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ENDINGS, LICENCE_NAME, READER, licenceBeside, owed, readLedger, shipped, type LedgerRead, type Shipped } from '../../src/app/doorways/rights.mjs';

const none: LedgerRead = { pictures: [], sounds: [] };
// The test's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or pictures names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;

describe('the rights of what ships (game-plan/STORES.md section 4)', () => {
  // Green on real sheets since main d8ad8b5; of sounds and fonts none ships yet.
  it('M12.13: every picture, sound and font that ships has its row in the ledger, and every font its licence file beside it', async () => {
    const files = shipped();
    const faults = owed(files, await readLedger(files));
    expect(faults, `${files.length} files ship`).toEqual([]);
  }, READ_MS);

  it('finds what ships under a root by its ending, and nothing else', () => {
    const root = mkdtempSync(join(tmpdir(), 'rights-'));
    mkdirSync(join(root, 'public', 'fonts'), { recursive: true });
    mkdirSync(join(root, 'src', 'art'), { recursive: true });
    mkdirSync(join(root, 'elsewhere'), { recursive: true });
    const [picture, sound, font] = [ENDINGS.picture[0]!, ENDINGS.sound[0]!, ENDINGS.font[0]!];
    for (const f of [`public/fonts/face.${font}`, `public/hit.${sound}`, `src/art/sheet.${picture}`, 'src/art/notes.md', `elsewhere/lost.${picture}`]) writeFileSync(join(root, f), '');
    expect(shipped(root)).toEqual([
      { kind: 'font', file: `public/fonts/face.${font}` },
      { kind: 'sound', file: `public/hit.${sound}` },
      { kind: 'picture', file: `src/art/sheet.${picture}` },
    ]);
    expect(licenceBeside(`public/fonts/face.${font}`, root)).toBe(false);
    writeFileSync(join(root, 'public', 'fonts', 'OFL.txt'), '');
    expect(licenceBeside(`public/fonts/face.${font}`, root)).toBe(true);
    expect(['OFL.txt', 'LICENSE', 'LICENCE.md', 'license-vollkorn.txt'].every((n) => LICENCE_NAME.test(n))).toBe(true);
    expect(['face.ttf', 'official.txt'].some((n) => LICENCE_NAME.test(n))).toBe(false);
  });

  it('owes a row for a picture: a pack.json that names its sheet, and a row for each original', () => {
    const sheet: Shipped = { kind: 'picture', file: 'public/lands/sheet.png' };
    expect(owed([sheet], none).length).toBe(1);
    expect(owed([sheet], { pictures: [{ file: sheet.file, originals: null }], sounds: [] }).length).toBe(1);
    expect(owed([sheet], { pictures: [{ file: sheet.file, originals: [] }], sounds: [] }).length).toBe(1);
    expect(owed([sheet], { pictures: [{ file: sheet.file, originals: [], code: [] }], sounds: [] }).length).toBe(1);
    // A sheet of parts that code made owes no original.
    expect(owed([sheet], { pictures: [{ file: sheet.file, originals: [], code: ['body-common'] }], sounds: [] })).toEqual([]);
    const part = { pictures: [{ file: sheet.file, originals: [{ path: 'a.png', row: 60 }, { path: 'b.png', row: null }] }], sounds: [] };
    expect(owed([sheet], part)).toEqual([`${sheet.file}: its original b.png has no row in ASSETS.md`]);
    const whole = { pictures: [{ file: sheet.file, originals: [{ path: 'a.png', row: 60 }] }], sounds: [] };
    expect(owed([sheet], whole)).toEqual([]);
  }, READ_MS);

  it('owes a row for a sound and a licence file beside a font', () => {
    const sound: Shipped = { kind: 'sound', file: 'public/hit.ogg' };
    const font: Shipped = { kind: 'font', file: 'public/fonts/face.woff2' };
    expect(owed([sound], none).length).toBe(1);
    expect(owed([sound], { pictures: [], sounds: [{ file: sound.file, row: null }] }).length).toBe(1);
    expect(owed([sound], { pictures: [], sounds: [{ file: sound.file, row: 53 }] })).toEqual([]);
    expect(owed([font], none, () => false)).toEqual([`${font.file}: a font that ships with no licence file beside it`]);
    expect(owed([font], none, () => true)).toEqual([]);
  }, READ_MS);

  it('does not pass a picture or a sound it could not ask the ledger about', () => {
    const faults = owed([{ kind: 'picture', file: 'public/sheet.png' }, { kind: 'sound', file: 'public/hit.ogg' }], null, () => true);
    expect(faults.length).toBe(1);
    expect(faults[0]).toContain(READER);
    expect(owed([], null)).toEqual([]);
  }, READ_MS);
});
