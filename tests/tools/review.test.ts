import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as lib from '../../tools/review-lib.mjs';
import { findAddresses } from '../../tools/hostcheck.mjs';

const cfg = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const measured = JSON.parse(readFileSync('references/kit/parts/kit_parts_measured.json', 'utf8')).parts;
const template = readFileSync('review/template.html', 'utf8');
const css = readFileSync('review/page.css', 'utf8');

describe('npm run review, the pure parts', () => {
  it('makes text safe for HTML and paths relative', () => {
    expect(lib.esc('<a href="x">&\'</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
    expect(lib.href('pictures/a b.webp')).toBe('./pictures/a%20b.webp');
    expect(lib.slug('Dusk Knight - Screenshot 01.png')).toBe('dusk-knight-screenshot-01-png');
  });

  it('reads the cut of a plate, of a hollow frame and of a whole piece from the kit measures', () => {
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
