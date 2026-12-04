// The pure parts of the helper commands compare, measure and probe (kit/05-ARCHITECTURE.md, the helper commands).
import { describe, expect, it, vi } from 'vitest';
import { contrastRatio, drift, measuresOf, pictureFor } from '../../tools/lib/pictures.mjs';
import { compareName, comparePage } from '../../tools/compare.mjs';
import { driftLine, line } from '../../tools/measure.mjs';
import { readWindow, verdict } from '../../tools/probe.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A picture of one colour a pixel, row by row. */
const picture = (width: number, height: number, colours: [number, number, number][]) => {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) data.set([...colours[i % colours.length], 255], i * 4);
  return { data, width, height };
};

describe('the measures of a picture', () => {
  it('reads black as no light and white as all of it', () => {
    const black = measuresOf(picture(4, 2, [[0, 0, 0]]));
    expect(black).toMatchObject({ width: 4, height: 2, luminance: { mean: 0, p5: 0, p95: 0, deviation: 0 }, colour: { red: 0, green: 0, blue: 0 }, dark: 1, light: 0 });
    const white = measuresOf(picture(4, 2, [[255, 255, 255]]));
    expect(white.luminance.mean).toBe(1);
    expect(white).toMatchObject({ dark: 0, light: 1 });
  });
  it('reads half black and half white as half the light, spread wide', () => {
    const m = measuresOf(picture(2, 2, [[0, 0, 0], [255, 255, 255]]));
    expect(m.luminance).toEqual({ mean: 0.5, p5: 0, p95: 1, deviation: 0.5 });
    expect(m.colour).toEqual({ red: 127.5, green: 127.5, blue: 127.5 });
    expect(m.dark).toBe(0.5);
  });
  it('weighs green over red over blue, as the eye does', () => {
    const of = (c: [number, number, number]) => measuresOf(picture(1, 1, [c])).luminance.mean;
    expect(of([0, 255, 0])).toBeGreaterThan(of([255, 0, 0]));
    expect(of([255, 0, 0])).toBeGreaterThan(of([0, 0, 255]));
    expect(of([255, 0, 0]) + of([0, 255, 0]) + of([0, 0, 255])).toBeCloseTo(1, 3);
  });
  it('stands alone as text, so a page can run it', () => {
    const again = new Function(`return (${measuresOf.toString()})`)() as typeof measuresOf;
    expect(again(picture(2, 1, [[10, 20, 30]]))).toEqual(measuresOf(picture(2, 1, [[10, 20, 30]])));
  });
  it('gives the contrast of two lights, the same either way round', () => {
    expect(contrastRatio(1, 0)).toBe(21);
    expect(contrastRatio(0, 1)).toBe(21);
    expect(contrastRatio(0.3, 0.3)).toBe(1);
  });
  it('gives a frame\'s drift from a picture with its sign', () => {
    const d = drift(measuresOf(picture(1, 1, [[255, 255, 255]])), measuresOf(picture(1, 1, [[0, 0, 0]])));
    expect(d.luminance.mean).toBe(1);
    expect(d.colour).toEqual({ red: 255, green: 255, blue: 255 });
    expect(d.dark).toBe(-1);
    expect(driftLine(d)).toContain('luminance mean +1');
    expect(driftLine(d)).toContain('dark -1');
    expect(line(measuresOf(picture(3, 2, [[0, 0, 0]])))).toContain('3 x 2; luminance mean 0');
  });
});

describe('what a frame is held against', () => {
  const cfg = { keys: [{ key: 'K1', file: 'references/approved/k1.png', what: 'a knight' }] };
  it('is an approved key of the config or a file, and nothing when neither is named', () => {
    expect(pictureFor(cfg, { key: 'K1' })).toEqual({ file: 'references/approved/k1.png', what: 'the approved picture K1 (a knight)', key: 'K1' });
    expect(pictureFor(cfg, { picture: 'a/b.webp' })).toMatchObject({ file: 'a/b.webp', key: null });
    expect(pictureFor(cfg, {})).toBeNull();
    expect(() => pictureFor(cfg, { key: 'K9' })).toThrow('There is no approved key "K9"');
  });
  it('names the comparison image by the key or the picture, then the frame', () => {
    expect(compareName('out/work/stills/a frame.png', { key: 'K1', file: 'x.png' })).toBe('K1__a-frame.png');
    expect(compareName('f.png', { key: null, file: 'gallery/title wide.webp' })).toBe('title-wide__f.png');
  });
  it('makes a page with the two pictures and no address but their own data', () => {
    const html = comparePage({ url: 'data:image/png;base64,AA', caption: 'the frame <1>' }, { url: 'data:image/png;base64,BB', caption: 'the picture' });
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(html).toContain('the frame &lt;1&gt;');
    expect(html).not.toMatch(/https?:|\/\//);
  });
});

describe('npm run probe, a window\'s reading', () => {
  const said = { mode: 'probe', seconds: 2, pictures: 12, contextLost: false, resultsScreen: { reached: true, text: 'line one\nline two' } };
  const w = { window: 'wide', said, faults: [] as string[], outside: [] as string[] };
  it('passes when the page ran by itself to a results screen with text to copy', () => {
    expect(readWindow(w)).toMatchObject({ state: 'PASS' });
    expect(readWindow(w).text).toContain('2 lines to copy');
  });
  it('is not built while the page names no results screen', () => {
    const r = readWindow({ ...w, said: { ...said, resultsScreen: 'not built' } });
    expect(r.state).toBe('NOT BUILT');
    expect(r.text).toContain('"not built"');
  });
  it('fails on a screen not reached, no text, no picture, a fault, an outside request, a page that did not run', () => {
    expect(readWindow({ ...w, said: { ...said, resultsScreen: { reached: false } } }).state).toBe('FAIL');
    expect(readWindow({ ...w, said: { ...said, resultsScreen: { reached: true, text: '' } } }).state).toBe('FAIL');
    expect(readWindow({ ...w, said: { ...said, pictures: 0 } }).text).toContain('showed no picture');
    expect(readWindow({ ...w, faults: ['TypeError: x'] }).state).toBe('FAIL');
    expect(readWindow({ ...w, outside: ['https://elsewhere.example/'] }).text).toContain('1 requests left this machine');
    expect(readWindow({ ...w, said: null, error: 'timeout' }).text).toContain('did not run (timeout)');
    expect(readWindow({ ...w, said: { ...said, mode: 'capture' } }).state).toBe('FAIL');
  });
  it('says FAIL over NOT BUILT over PASS, and FAIL for no window', () => {
    expect(verdict(['PASS', 'NOT BUILT', 'FAIL'])).toBe('FAIL');
    expect(verdict(['PASS', 'NOT BUILT'])).toBe('NOT BUILT');
    expect(verdict(['PASS', 'PASS'])).toBe('PASS');
    expect(verdict([])).toBe('FAIL');
  });
});
