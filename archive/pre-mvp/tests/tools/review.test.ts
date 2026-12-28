import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import * as lib from '../../tools/review-lib.mjs';
import { findAddresses, imageSize } from '../../tools/hostcheck.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const cfg = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
// The agents' common clone holds no references/ (but one file): these tests build what they need
// themselves, and the one that reads the repo's own kit measures is skipped by name without them.
const hasKit = existsSync(lib.KIT_MEASURES);

// Made-up measures in the shape of the kit's file: not pieces of the game.
const madeUp = {
  plate: { slice_kind: 'plate', stock_caps_or_slices: 'axis=x caps=30/40 plain=[30, 960]', band_depth_px: 'n/a', filed_size: '1000x100' },
  hollow: { slice_kind: 'hollow', stock_caps_or_slices: 'corners=TL:[21, 20]/TR:[22, 20]/BL:[21, 23]/BR:[22, 23] run=T:[21, 378]', band_depth_px: 'T=20 B=23 L=21 R=22', filed_size: '400x120' },
  fixed: { slice_kind: 'fixed', stock_caps_or_slices: 'fixed whole', band_depth_px: 'n/a', filed_size: '64x48' },
};

/** A made-up picture: the head of a GIF, enough to say its own size. */
function tinyPicture(width: number, height: number): Buffer {
  const b = Buffer.alloc(13);
  b.write('GIF89a', 0, 'latin1');
  b.writeUInt16LE(width, 6);
  b.writeUInt16LE(height, 8);
  return b;
}

const template = readFileSync('review/template.html', 'utf8');
const css = readFileSync('review/page.css', 'utf8');

describe('npm run review, the pure parts', () => {
  it('makes text safe for HTML and paths relative', () => {
    expect(lib.esc('<a href="x">&\'</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
    expect(lib.href('pictures/a b.webp')).toBe('./pictures/a%20b.webp');
    expect(lib.slug('Dusk Knight - Screenshot 01.png')).toBe('dusk-knight-screenshot-01-png');
  });

  it('reads the cut of a plate, of a hollow frame and of a whole piece from made-up measures', () => {
    expect(lib.sliceOf(madeUp.plate)).toEqual({ kind: 'plate', width: 1000, height: 100, left: 30, right: 40 });
    expect(lib.sliceOf(madeUp.hollow)).toEqual({ kind: 'hollow', width: 400, height: 120, corner: 23, band: 23 });
    expect(lib.sliceOf(madeUp.fixed)).toEqual({ kind: 'fixed', width: 64, height: 48 });
    expect(() => lib.sliceOf({ ...madeUp.plate, filed_size: 'unknown' })).toThrow();
    expect(() => lib.sliceOf({ ...madeUp.hollow, band_depth_px: 'n/a' })).toThrow();
  });

  it.skipIf(!hasKit)(`reads the cut of the repo's own kit pieces (needs ${lib.KIT_PARTS}/ in the clone; skipped without it)`, () => {
    const measured = JSON.parse(readFileSync(lib.KIT_MEASURES, 'utf8')).parts;
    const plate = lib.sliceOf(measured['button.gold'].normal);
    const size = String(measured['button.gold'].normal.filed_size).split('x').map(Number);
    expect(plate.kind).toBe('plate');
    expect([plate.width, plate.height]).toEqual(size);
    expect((plate.left ?? 0) + (plate.right ?? 0)).toBeLessThan(plate.width);
    expect(plate.left).toBeGreaterThan(0);
    const hollow = lib.sliceOf(measured['plate.row'].row);
    expect(hollow.kind).toBe('hollow');
    expect(hollow.corner ?? 0).toBeGreaterThanOrEqual(hollow.band ?? Infinity);
    expect(lib.sliceOf(measured.seal.seal).kind).toBe('fixed');
  });

  it('names the folders the page is built from, out of the config', () => {
    const needs = lib.neededFolders(cfg);
    expect(needs[0]).toEqual({ folder: lib.KIT_PARTS, files: [lib.KIT_MEASURES] });
    const wanted = [...cfg.keys.map((k: { file: string }) => k.file), ...cfg.paths.contactSheet];
    expect(needs.flatMap((n: { files: string[] }) => n.files).sort()).toEqual([lib.KIT_MEASURES, ...wanted].sort());
    for (const n of needs) for (const f of n.files) expect(dirname(f)).toBe(n.folder);
  });

  it('tells in a made-up clone which needed folders are not held, and stops with one line that names the sparse checkout line', () => {
    const root = mkdtempSync(join(tmpdir(), 'review-test-'));
    try {
      // A made-up slice of the config: two pictures of one folder and a sheet of another.
      const slice = { keys: [{ file: 'made/approved/one.gif' }, { file: 'made/approved/two.gif' }], paths: { contactSheet: ['made/sheets/sheet.gif'] } };
      const needs = lib.neededFolders(slice);
      const exists = (f: string) => existsSync(join(root, f));
      expect(needs.map((n: { folder: string }) => n.folder)).toEqual([lib.KIT_PARTS, 'made/approved', 'made/sheets']);
      expect(lib.foldersNotHeld(needs, exists)).toEqual([lib.KIT_PARTS, 'made/approved', 'made/sheets']);

      // Two tiny pictures: one of the two approved ones (a folder with one file missing is held), and the kit's file.
      for (const [file, bytes] of [['made/approved/one.gif', tinyPicture(3, 2)], [lib.KIT_MEASURES, Buffer.from(JSON.stringify({ parts: { made: { up: madeUp.fixed } } }))], ['made/other/sheet.gif', tinyPicture(5, 4)]] as const) {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), bytes);
      }
      expect(imageSize(readFileSync(join(root, 'made/approved/one.gif')))).toMatchObject({ width: 3, height: 2 });
      expect(lib.foldersNotHeld(needs, exists)).toEqual(['made/sheets']);
      const line = lib.refusal(lib.foldersNotHeld(needs, exists), { sparse: true, cone: false });
      expect(line).toContain("git sparse-checkout add '/made/sheets/'");
      expect(line).toContain('Nothing was written.');
      expect(line.split('\n').length).toBe(1);

      mkdirSync(join(root, 'made/sheets'), { recursive: true });
      writeFileSync(join(root, 'made/sheets/sheet.gif'), tinyPicture(5, 4));
      expect(lib.foldersNotHeld(needs, exists)).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('writes the sparse checkout line for a clone with patterns and for one in cone mode', () => {
    const folders = [lib.KIT_PARTS, 'references/approved'];
    expect(lib.sparseLine(folders, false)).toBe(`git sparse-checkout add '/${lib.KIT_PARTS}/' '/references/approved/'`);
    expect(lib.sparseLine(folders, true)).toBe(`git sparse-checkout add ${lib.KIT_PARTS} references/approved`);
    expect(lib.refusal(folders, { sparse: true, cone: false })).toContain(`${lib.KIT_PARTS}/ and references/approved/`);
    expect(lib.refusal([lib.KIT_PARTS], { sparse: false, cone: false })).not.toContain('sparse-checkout add');
  });

  it('writes a kit rule whose slices are in the pixels of the copy and whose path is relative', () => {
    const cut = { kind: 'plate', width: 2000, height: 200, left: 80, right: 84 };
    const rule = lib.kitRule('.k', './kit/a.webp', cut, 0.5, 50);
    expect(rule).toContain('border-image: url("./kit/a.webp") 0 42 0 40 fill / 0 21px 0 20px stretch');
    expect(rule).toContain('height: 50px');
    const frame = lib.kitRule('.f', './kit/b.webp', { kind: 'hollow', width: 100, height: 100, corner: 54, band: 54 }, 0.5, 14);
    expect(frame).toContain('border: 14px solid transparent');
    expect(frame).toContain('url("./kit/b.webp") 27 / 14px stretch');
    expect(findAddresses(rule + frame)).toEqual([]);
  });

  it('falls back to a serif stack when a font file is missing', () => {
    const present = lib.fontCss([{ family: 'Vollkorn', href: './fonts/V.ttf', weights: '400 900', present: true }]);
    expect(present).toContain('@font-face { font-family: "Vollkorn"; src: url("./fonts/V.ttf")');
    expect(present).toContain('--face: "Vollkorn", Georgia');
    const missing = lib.fontCss([{ family: 'Vollkorn', href: './fonts/V.ttf', weights: '400 900', present: false }]);
    expect(missing).not.toContain('@font-face');
    expect(missing).toContain('--face: Georgia, "Times New Roman", serif');
  });

  it('leaves every address out of a text but the allowed one', () => {
    const scheme = ['https', '://'].join('');
    const copy = `${scheme}working-copy.example.test/x`;
    const live = `${scheme}live.example.test/`;
    const out = lib.withoutAddresses(`Play: ${live} and ${copy} today`, [live]);
    expect(out.removed).toBe(1);
    expect(out.text).toContain(live);
    expect(out.text).not.toContain('working-copy');
    expect(lib.withoutAddresses('kit/PROGRESS.md at 6:12 PM', []).removed).toBe(0);
  });

  it('reads the state of every play review of the config from the progress file', () => {
    const progress = readFileSync(cfg.paths.progress, 'utf8');
    const states = lib.reviewStates(progress, cfg.reviews.stops);
    expect(states.length).toBe(cfg.reviews.stops.length);
    for (const s of states) expect(s.state).not.toBe('not stated in the progress file');
    const made = lib.reviewStates('- Review: play review 1: approved Dec 9. Play review 2: delivered. Play review 3: not reached', cfg.reviews.stops);
    expect(made.map((s: { state: string }) => s.state)).toEqual(['approved Dec 9', 'delivered', 'not reached']);
  });

  it('gives a unit the approved pictures that name it', () => {
    const land = cfg.units['land-1'];
    const pics = lib.picturesOfUnit(land, cfg.keys);
    expect(pics.length).toBeGreaterThan(0);
    for (const p of pics) expect(p.what).toContain(land.name);
    expect(lib.picturesOfUnit({ name: 'No such land of the plan' }, cfg.keys)).toEqual([]);
  });

  it('tells a fixed view from a record or a file name', () => {
    expect(lib.viewOfFile('x.png', { view: 'still3' })).toBe('still3');
    expect(lib.viewOfFile('land-1 Still 2 wide.png', null)).toBe('still2');
    expect(lib.viewOfFile('land-1-clip.mp4', null)).toBe('clip');
    expect(lib.viewOfFile('test-scene-wide-frame-120.png', null)).toBeNull();
  });

  it('reads the riders table and says not run yet without one', () => {
    const t = lib.markdownTable('Riders, 3 seeds\n| Target row (BALANCE.md line) | Rider |\n|---|---|\n| Clear rate | expected |\n\nafter', 'Target row')!;
    expect(t.title).toBe('Riders, 3 seeds');
    expect(t.head).toEqual(['Target row (BALANCE.md line)', 'Rider']);
    expect(t.rows).toEqual([['Clear rate', 'expected']]);
    expect(lib.markdownTable('no table', 'Target row')).toBeNull();
    expect(lib.ridersSection(null)).toContain('Not run yet.');
    expect(lib.ridersSection({ ...t, source: 'out/bots/table.md' })).toContain('<td>Clear rate</td>');
  });

  it('fits a picture into a box without growing it', () => {
    expect(lib.fitBox(2000, 1000, 500, 500)).toEqual({ width: 500, height: 250 });
    expect(lib.fitBox(100, 50, 500, 500)).toEqual({ width: 100, height: 50 });
  });

  it('says in one plain line that no live address exists, and links the live address with the button text of the config', () => {
    const none = lib.playSection({ liveAddress: cfg.hosting.liveAddress && null, buttonText: cfg.export.liveButtonText });
    expect(none).toBe('<p class="plain">No live address exists yet.</p>');
    const live = `${['https', '://'].join('')}live.example.test/`;
    const some = lib.playSection({ liveAddress: live, buttonText: cfg.export.liveButtonText });
    expect(some).toContain(`<a class="kit-button-gold" href="${live}">${cfg.export.liveButtonText}</a>`);
  });

  it('says of a unit without a still that it has none, and shows its pictures beside', () => {
    const land = cfg.units['land-1'];
    const html = lib.unitsSection({
      units: [{ id: 'land-1', name: land.name, covers: land.covers, builtInPhase: land.builtInPhase, picturesPhrase: land.pictures, views: land.views, found: {}, pictures: [{ src: './pictures/a.webp', large: './pictures/b.webp', width: 4, height: 3, caption: 'EN1', alt: 'EN1' }], row: null },
        { id: 'film', name: cfg.units.film.name, covers: '', builtInPhase: cfg.units.film.builtInPhase, picturesPhrase: cfg.units.film.pictures, views: cfg.units.film.views, found: {}, pictures: [], row: null }],
      sheets: [], windows: cfg.windows,
    });
    const stills = Object.keys(land.views).filter((v) => v !== 'clip').length;
    expect(html.split('No still yet.').length - 1).toBe(stills + Object.keys(cfg.units.film.views).filter((v) => v !== 'clip').length);
    expect(html).toContain('<img src="./pictures/a.webp" width="4" height="3"');
    expect(html).toContain(lib.esc(cfg.units.film.pictures));
  });

  it('shows the stand-ins still until the parts file exists, and no film until one exists', () => {
    expect(lib.standInsSection({ parts: null, still: null, partsPath: cfg.paths.parts })).toContain('no still of the stand-ins view exists yet');
    expect(lib.standInsSection({ parts: null, still: { src: './pictures/s.webp', width: 4, height: 3, caption: 'c', alt: 'c' }, partsPath: cfg.paths.parts })).toContain('./pictures/s.webp');
    expect(lib.standInsSection({ parts: { total: 3, standIns: 1, rows: [{ id: 'floor', state: 'stand-in' }] }, still: null, partsPath: cfg.paths.parts })).toContain('1 of 3 parts are stand-ins');
    expect(lib.filmsSection([])).toContain('No film yet.');
  });

  it('keeps the sections in the order of the kit and fills every mark of the template', () => {
    expect(lib.SECTION_ORDER.map((s: { id: string }) => s.id)).toEqual(['play', 'status', 'reviews', 'units', 'riders', 'stand-ins', 'films']);
    const sections = lib.SECTION_ORDER.map((s: object) => ({ ...s, html: '<p>x</p>' }));
    const marks = [...template.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]);
    const values = Object.fromEntries(marks.map((m) => [m, m === 'sections' ? lib.sectionsHtml(sections) : m === 'nav' ? lib.navHtml(sections) : 'x']));
    const page = lib.fillTemplate(template, values);
    expect(page).not.toContain('{{');
    const order = lib.SECTION_ORDER.map((s: { id: string }) => page.indexOf(`<section id="${s.id}">`));
    expect(order.every((n: number, i: number) => n > 0 && (i === 0 || n > order[i - 1]))).toBe(true);
    expect(() => lib.fillTemplate('{{missing}}', {})).toThrow();
  });

  it('names no outside address and no script in the source of the page', () => {
    expect(findAddresses(template)).toEqual([]);
    expect(findAddresses(css)).toEqual([]);
    expect(template).not.toMatch(/<script/i);
    expect(css).not.toMatch(/@import/);
  });
});
