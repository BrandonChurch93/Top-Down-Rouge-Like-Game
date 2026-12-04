// The pure parts of npm run hostcheck: the address search, the paths a site loads, the size rule.
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { anchorTargets, checkSite, findAddresses, imageSize, isNamespaceName, loadedPaths, pathFault, planSizeLines, sizeVerdict, unitBytes } from '../../tools/hostcheck.mjs';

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
  const dir = mkdtempSync(join(tmpdir(), 'hostcheck-'));
  made.push(dir);
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(join(dir, name, '..'), { recursive: true });
    writeFileSync(join(dir, name), body);
  }
  return dir;
}
afterAll(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });

describe('the address search', () => {
  it('finds http:, https:, ws: and wss: addresses with their line and column', () => {
    const text = 'const a = 1;\nfetch("https://example.com/x.json");\nnew WebSocket(`wss://example.net/s`);\nlet b = "http://example.org";\nopen("ws://h.example/");';
    const found = findAddresses(text);
    expect(found.map((f) => f.address)).toEqual(['https://example.com/x.json', 'wss://example.net/s', 'http://example.org', 'ws://h.example/']);
    expect(found.map((f) => f.line)).toEqual([2, 3, 4, 5]);
    expect(found[0]!.column).toBe(text.split('\n')[1]!.indexOf('https') + 1);
    expect(found.every((f) => f.kind === 'scheme')).toBe(true);
  });
  it('finds a protocol-relative host after a quote, a bracket or an equals sign', () => {
    expect(findAddresses('<script src="//cdn.example.com/a.js"></script>').map((f) => [f.kind, f.address])).toEqual([['relative', '//cdn.example.com/a.js']]);
    expect(findAddresses('a{background:url(//img.example.org/p.png)}').map((f) => f.address)).toEqual(['//img.example.org/p.png']);
    expect(findAddresses("x='//fonts.example.com'").map((f) => f.address)).toEqual(['//fonts.example.com']);
  });
  it('finds a scheme that stands alone in quotes', () => {
    expect(findAddresses('const u = "https:" + "/" + "/" + host;').map((f) => [f.kind, f.address])).toEqual([['bare', 'https:']]);
  });
  it('leaves alone what is no address', () => {
    for (const text of [
      'const o={windows:{wide:1},shadows:2};',       // "ws:" inside a word
      'i(/\\bokhttp\\b/i)',                          // "http" inside a word
      'a = b // a comment about file.name here',     // a comment
      'x = 1; //# sourceMappingURL=index.js.map',    // a source map line
      'const r = /\\/\\/[a-z]+/;',                   // a pattern
      'import("./browserAll.js")',
      'p = a//b.length',
    ]) expect(findAddresses(text), text).toEqual([]);
  });
  it('knows an XML namespace name from an address', () => {
    expect(isNamespaceName('http://www.w3.org/2000/svg')).toBe(true);
    expect(isNamespaceName('http://www.w3.org/1999/xhtml')).toBe(true);
    expect(isNamespaceName('https://www.w3.org/2000/svg')).toBe(false);
    expect(isNamespaceName('http://example.com/2000/svg')).toBe(false);
  });
});

describe('the paths a built site loads', () => {
  it('reads them from HTML, and keeps the links of <a> apart', () => {
    const html = '<link rel="stylesheet" href="./a.css"><script type="module" src="/assets/x.js"></script><img src=\'p/q.png\' srcset="p/q.png 1x, p/r.png 2x"><a href="https://example.com/">out</a><style>body{background:url("img/b.webp")}</style>';
    expect(loadedPaths(html, 'html').map((p) => p.path)).toEqual(['./a.css', '/assets/x.js', 'p/q.png', 'p/q.png', 'p/r.png', 'img/b.webp']);
    expect(anchorTargets(html)).toEqual(['https://example.com/']);
  });
  it('reads them from CSS and from JS', () => {
    expect(loadedPaths('@import "x.css";@font-face{src:url(fonts/V.ttf) format("truetype")}a{b:url( \'i.png\' )}', 'css').map((p) => p.path)).toEqual(['fonts/V.ttf', 'i.png', 'x.css']);
    const js = 'import{a}from"./index.js";const f=()=>import(`./more.js`);throw Error("add import \'pixi.js/advanced-blend-modes\'");const s="/assets/sheet.png";o.format.includes("x")';
    expect(loadedPaths(js, 'js').map((p) => p.path)).toEqual(['./index.js', './more.js', '/assets/sheet.png']);
  });
  it('names why a path is a fault', () => {
    const has = (rel: string) => rel === 'assets/a.js' || rel === 'index.html';
    expect(pathFault('./assets/a.js', 'index.html', has)).toBeNull();
    expect(pathFault('./a.js', 'assets/b.js', has)).toBeNull();
    expect(pathFault('../index.html#top', 'assets/b.js', has)).toBeNull();
    expect(pathFault('data:image/png;base64,AAAA', 'index.html', has)).toBeNull();
    expect(pathFault('/assets/a.js', 'index.html', has)).toMatch(/root of the host/);
    expect(pathFault('https://example.com/a.js', 'index.html', has)).toMatch(/scheme or a host/);
    expect(pathFault('//example.com/a.js', 'index.html', has)).toMatch(/scheme or a host/);
    expect(pathFault('../a.js', 'index.html', has)).toMatch(/leaves the site/);
    expect(pathFault('./assets/gone.js', 'index.html', has)).toMatch(/does not hold/);
  });
});

describe('a whole site', () => {
  it('passes a site of relative paths and gives its sizes', () => {
    const js = 'export const a = 1;\n';
    const html = '<!doctype html><script type="module" src="./assets/a.js"></script>';
    const r = checkSite(site({ 'index.html': html, 'assets/a.js': js }));
    expect(r.files).toBe(2);
    expect(r.totalBytes).toBe(Buffer.byteLength(html) + Buffer.byteLength(js));
    expect(r.largest).toEqual({ file: 'index.html', bytes: Buffer.byteLength(html) });
    expect(r.addressFaults).toEqual([]);
    expect(r.pathFaults).toEqual([]);
    expect(r.pathsChecked).toBe(1);
  });
  it('fails on an outside address and names the file and the place', () => {
    const r = checkSite(site({ 'index.html': '<!doctype html>\n<link href="https://fonts.example.com/css" rel="stylesheet">', 'a.svg': '<svg xmlns="http://www.w3.org/2000/svg"/>' }));
    expect(r.addressFaults).toEqual([{ file: 'index.html', line: 2, column: 13, kind: 'scheme', address: 'https://fonts.example.com/css' }]);
    expect(r.namespaceNames.map((n) => n.file)).toEqual(['a.svg']);
    expect(r.pathFaults.map((p) => p.path)).toEqual(['https://fonts.example.com/css']);
  });
  it('lets through only the named link, and only in an <a href>', () => {
    const live = 'https://dusk.example/';
    const page = `<!doctype html><a href="${live}">Play</a>`;
    expect(checkSite(site({ 'index.html': page }), { links: [live] }).addressFaults).toEqual([]);
    expect(checkSite(site({ 'index.html': page }), { links: [live] }).linksUsed.length).toBe(1);
    expect(checkSite(site({ 'index.html': page })).addressFaults.length).toBe(1);
    expect(checkSite(site({ 'index.html': `<!doctype html><script src="${live}"></script>` }), { links: [live] }).addressFaults.length).toBe(1);
  });
  it('notes an address inside a binary file without failing on it', () => {
    const r = checkSite(site({ 'index.html': '<!doctype html>', 'f.ttf': Buffer.from('\u0000\u0001 https://scripts.example.org/OFL \u0000', 'latin1') }));
    expect(r.addressFaults).toEqual([]);
    expect(r.inBinary.map((b) => b.file)).toEqual(['f.ttf']);
  });
});

describe('the size rule', () => {
  it('says passed, not passed, or that the data holds no number', () => {
    const measured = Buffer.byteLength('a built site');
    expect(sizeVerdict(measured, measured + 1)).toBe('passed');
    expect(sizeVerdict(measured, measured)).toBe('not passed');          // "under" is strict
    expect(sizeVerdict(measured, measured, { inclusive: true })).toBe('passed'); // "at most" is not
    expect(sizeVerdict(measured, measured - 1)).toBe('not passed');
    expect(sizeVerdict(measured, null)).toBe('no number in the data');
    expect(sizeVerdict(null, measured)).toBe('not measured');
  });
  it('knows the units of size the plan writes', () => {
    expect(unitBytes('MB')).toBe(10 ** 6);
    expect(unitBytes('MiB')).toBe(2 ** 20);
    expect(unitBytes('px')).toBeNull();
  });
  it('finds the size lines in section 4 of the plan, and their number only where the data has one', () => {
    const file = 'game-plan/STORES.md';
    const plan = readFileSync(join(ROOT, file), 'utf8');
    const planLines = plan.split('\n');
    const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8'));
    const provenance = JSON.parse(readFileSync(join(ROOT, 'src/data/provenance/settings.json'), 'utf8'));
    const lines = planSizeLines(plan, settings, provenance, file);
    expect(lines.map((l) => l.id)).toEqual(['total-size', 'sheet-side', 'picture-memory']);
    const start = planLines.findIndex((l) => l.startsWith('## 4. '));
    const end = planLines.findIndex((l, i) => i > start && l.startsWith('## '));
    for (const l of lines) {
      // The line named is in section 4 and holds the words quoted.
      expect(l.line).toBeGreaterThan(start + 1);
      expect(l.line).toBeLessThanOrEqual(end);
      expect(planLines[l.line! - 1]).toContain(l.words!);
      // A number is given only when a setting of the data stands at that plan line.
      const here = Object.entries(provenance as Record<string, { file: string; line: number }>).filter(([, p]) => p.file === file && p.line === l.line);
      if (here.length === 0) expect(l.limit).toBeNull();
      else if (l.setting) expect(l.limit).toBe(settings[l.setting].value);
    }
    // With a setting laid at the line (a made-up data set), the number is read from it.
    const total = lines[0]!;
    const fake = planSizeLines(plan, { build_total_size_mb: { kind: 'number', parsed: true, value: total.line, unit: 'MB' } }, { build_total_size_mb: { file, line: total.line } }, file);
    expect(fake[0]!.setting).toBe('build_total_size_mb');
    expect(fake[0]!.limit).toBe(total.line);
    expect(fake[0]!.unit).toBe('MB');
  });
});

describe('the size of a picture', () => {
  it('reads a PNG of the repo', () => {
    const size = imageSize(readFileSync(join(ROOT, 'out/psnr/test-scene-wide-frame-120.png')));
    const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8'));
    expect(size).toEqual({ width: cfg.windows.wide.width, height: cfg.windows.wide.height, type: 'png' });
  });
  it('gives null for what is no picture', () => {
    expect(imageSize(Buffer.from('not a picture, only words of some length'))).toBeNull();
  });
});
