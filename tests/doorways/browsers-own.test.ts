// THE BROWSER'S OWN PICTURES LEAVE THE LEDGER'S COUNT (the lead's ruling of Dec 5, 2026, 1:53 AM MT: the
// exports of the app's icon "the page never draws" leave the base's count "by a rule that names why (a file
// the browser fetches for itself, never a texture), red first by a test that counts one of them").
// THE RULE (src/app/doorways/picture-memory.mjs, `browsersOwn`, LEFT_OUT_WHY): a picture that the page's own
// head names as its icon, or its web manifest names under `icons`, and that no pack holds by a word of
// `hold`, is the browser's own: the browser fetches it for itself (the tab, the home screen), it is never
// sent to the graphics card, and the ledger counts no byte of it. It keeps a line of its own in the ledger's
// file, so no shipped picture is without one. A picture named there that a pack DOES hold is drawn by the
// page and stays counted. That no page asks for a left-out file is held, played, by
// tests/doorways/picture-memory-check.mjs in the four judged windows.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BASE, CHANNELS, HEAD_OWN, LEDGER, LEFT_OUT, LEFT_OUT_WHY, MENUS, PACK_FILE, PAGE, SHIPS, browsersOwn, holdsOf, ledgerText, measure, pictureFiles } from '../../src/app/doorways/picture-memory.mjs';

const root = resolve(__dirname, '..', '..');
// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or pictures names its own limit, of a minute at least).
const READ_MS = 60_000;
const pixel = CHANNELS.length;

/** A PNG's first bytes: the signature and an IHDR chunk that names a size. */
function pngHeader(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

// A made page and a made manifest: a tab's icon, a home screen's, and two of the manifest's.
const MADE_PAGE = '<head><link rel="icon" sizes="32x32" href="./pics/tab.png" /><link rel="apple-touch-icon" href="./pics/home.png" /><link rel="stylesheet" href="./pics/not-a-picture.css" /><link rel="manifest" href="./app.webmanifest" /></head>';
const MADE_MANIFEST = JSON.stringify({ icons: [{ src: './pics/drawn.png' }, { src: './pics/install.png' }] });
const madeOwn = () => browsersOwn({ page: MADE_PAGE, manifestOf: () => MADE_MANIFEST });

/** A made folder: the four pictures the made page and manifest name, and one more; the pack holds `drawn.png` for the menus. */
function made(): string {
  const dir = mkdtempSync(join(tmpdir(), 'browsers-own-'));
  const files: Record<string, [number, number]> = { 'pics/tab.png': [32, 32], 'pics/home.png': [180, 180], 'pics/drawn.png': [512, 512], 'pics/install.png': [192, 192], 'pics/bar.png': [100, 10] };
  for (const [file, [w, h]] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), pngHeader(w, h));
  }
  writeFileSync(join(dir, 'pics', PACK_FILE), JSON.stringify({ sheets: [{ file: 'tab.png' }, { file: 'home.png' }, { file: 'drawn.png', hold: MENUS }, { file: 'install.png' }, { file: 'bar.png' }] }));
  return dir;
}

describe('the browser\'s own pictures leave the ledger\'s count', () => {
  it('reads them from the page\'s head and from the manifest it names: no file\'s name is typed', () => {
    expect(madeOwn()).toEqual([
      { file: 'pics/drawn.png', by: 'app.webmanifest, icons' },
      { file: 'pics/home.png', by: `${PAGE}, link rel="apple-touch-icon"` },
      { file: 'pics/install.png', by: 'app.webmanifest, icons' },
      { file: 'pics/tab.png', by: `${PAGE}, link rel="icon"` },
    ]);
    expect(HEAD_OWN).toEqual(['icon', 'apple-touch-icon']);
    // A page that names no manifest and no icon has none; a manifest named and not shipped is a throw.
    expect(browsersOwn({ page: '<head></head>', manifestOf: () => null })).toEqual([]);
    expect(() => browsersOwn({ page: '<link rel="manifest" href="./gone.webmanifest" />', manifestOf: () => null })).toThrow(/gone\.webmanifest/);
  }, READ_MS);

  it('RED FIRST: a tab\'s icon that no pack holds is counted with no group: the base is the pictures the page can draw alone', () => {
    const dir = made();
    try {
      const m = measure({ dir, own: madeOwn(), page: null, played: null, forecasts: [] });
      // Counted: the bar (the base) and the picture a pack holds for the menus, though the manifest names it too.
      expect(m.rows.map((r) => [r.group, r.file])).toEqual([[BASE, 'pics/bar.png'], [MENUS, 'pics/drawn.png']]);
      expect(m.groups.find((g) => g.group === BASE)).toEqual({ group: BASE, files: 1, bytes: 100 * 10 * pixel });
      // Left out, each with its size and where it is named; no byte of them in a sum or in the peak.
      expect(m.leftOut.map((r) => [r.file, r.width, r.height, r.bytes, r.by])).toEqual([
        ['pics/home.png', 180, 180, 180 * 180 * pixel, `${PAGE}, link rel="apple-touch-icon"`],
        ['pics/install.png', 192, 192, 192 * 192 * pixel, 'app.webmanifest, icons'],
        ['pics/tab.png', 32, 32, 32 * 32 * pixel, `${PAGE}, link rel="icon"`],
      ]);
      expect(m.groups.reduce((n, g) => n + g.bytes, 0)).toBe((100 * 10 + 512 * 512) * pixel);
      // The same folder with no page read: every picture is counted, as before the rule.
      const all = measure({ dir, own: [], page: null, played: null, forecasts: [] });
      expect(all.rows.length).toBe(5);
      expect(all.leftOut).toEqual([]);
      expect(all.groups.find((g) => g.group === BASE)!.bytes - m.groups.find((g) => g.group === BASE)!.bytes).toBe((180 * 180 + 192 * 192 + 32 * 32) * pixel);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  it('the ledger\'s file keeps a line of each left-out picture and names why; no line of them is a row', () => {
    const dir = made();
    try {
      const lines = ledgerText(measure({ dir, own: madeOwn(), page: null, played: null, forecasts: [] })).split('\n');
      const left = lines.filter((l) => l.startsWith(`# ${LEFT_OUT}\t`));
      expect(left).toEqual([
        `# ${LEFT_OUT}\tpics/home.png\t180\t180\t${180 * 180 * pixel}\t${PAGE}, link rel="apple-touch-icon"`,
        `# ${LEFT_OUT}\tpics/install.png\t192\t192\t${192 * 192 * pixel}\tapp.webmanifest, icons`,
        `# ${LEFT_OUT}\tpics/tab.png\t32\t32\t${32 * 32 * pixel}\t${PAGE}, link rel="icon"`,
        `# ${LEFT_OUT}\t3 files\t0.3 MB\t${LEFT_OUT_WHY}`,
      ]);
      expect(LEFT_OUT_WHY).toMatch(/the browser fetches it for itself/);
      expect(LEFT_OUT_WHY).toMatch(/never a texture/);
      expect(lines.filter((l) => l !== '' && !l.startsWith('#')).length).toBe(1 + 2);
      // A ledger with nothing left out says nothing of it.
      expect(ledgerText(measure({ dir, own: [], page: null, played: null, forecasts: [] }))).not.toContain(`# ${LEFT_OUT}`);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  it('THE TREE: every picture the page\'s head or its manifest names and no pack holds is left out, one a pack holds is counted, and every shipped picture has its line', () => {
    const m = measure();
    const holds = holdsOf(resolve(root, SHIPS));
    const own = browsersOwn();
    expect(own.length, `${PAGE} and its manifest name the app's icon`).toBeGreaterThan(0);
    const free = own.filter((o) => !holds.has(o.file)).map((o) => o.file);
    const held = own.filter((o) => holds.has(o.file)).map((o) => o.file);
    expect(m.leftOut.map((r) => r.file)).toEqual(free);
    for (const file of free) expect(m.rows.some((r) => r.file === file), `${file} is counted`).toBe(false);
    for (const file of held) expect(m.rows.some((r) => r.file === file), `${file} is counted`).toBe(true);
    expect([...m.rows.map((r) => r.file), ...m.leftOut.map((r) => r.file)].sort()).toEqual(pictureFiles(resolve(root, SHIPS)).sort());
    const text = readFileSync(resolve(root, LEDGER), 'utf8');
    for (const file of free) expect(text, file).toContain(`# ${LEFT_OUT}\t${file}\t`);
  }, READ_MS);
});
