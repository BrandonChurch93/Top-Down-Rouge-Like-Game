// THE WORD OF THE CLOSER CUT (the lead's order of Dec 6, 2026, 1:56 AM MT, on the knight painter's proposal;
// his ruling of 2:03 AM: ONE way, the word of part.json on the packer's sum cutOf()). A part's manifest may say
// `"size": { ..., "closer": "field_zoom_start" }`: the part is cut at the packer's size OVER that setting's
// value, so the field's closest view draws it at its own pixels and does not enlarge it (at 0.75 the iPad
// draws 131.38 px a L of a pack cut at 98.53: MEASURED soft on the knight). No number is typed: the cut
// follows the data's value. THE LEAD'S THREE HOLDS: a part with the word is cut at size over the setting; a
// part without it is cut as today, byte for byte; a part whose source is smaller than the asked cut is refused
// with its name. His row of Dec 5, 11:22 PM: "a part named in this row is cut at no fewer px a length than the
// closest view of any window draws it".
// THE LIST OF THE STARTS (the lead's ruling of Dec 8, 2026, 9:18 AM MT, way (A) of the sheets builder's line of
// 9:13 AM): the word also takes `field_zoom_start_choices`, the list of the starts a ride may begin at, and
// reads its LEAST row by name. Ground: the marks painter's five status marks are cut for the closest view of
// any start (kit/PROGRESS.md l.1284 as tests/world/marks/status-pictures.test.ts l.9 quotes it), and go into the
// pack pixel for pixel.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { ROOT, buildAll, closeView, closerWaitsOf, cutOf, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { webpEncoder } from '../../../pipeline/art/lib/webp.mjs';

/** The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's time, not an expect of the game. */
const FILE_LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The word, and the setting the lead's order names for it. */
const WORD = 'closer';
const START = 'field_zoom_start';
const CHOICES = 'field_zoom_start_choices';
const EPS = 1e-5;

type Row = { kind?: string; unit?: string; value: number | number[]; raw?: string };
const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, Row>;
const choices = settings[CHOICES].value as number[];
const format: 'webp' | 'png' = webpEncoder().ok ? 'webp' : 'png';

// A SCRATCH ROOT FOR EACH START THE DATA OFFERS: the game's own windows and settings with the start alone
// changed, and the packer's test parts as its assets-src. So the word is held at every start, whatever the
// tree's own start is today.
const WORK = join(ROOT, 'out/work/closer-vitest');
rmSync(WORK, { recursive: true, force: true });
afterAll(() => rmSync(WORK, { recursive: true, force: true }));
const rootAt = (start: number, rows: readonly number[] | null = null): string => {
  const root = join(WORK, `start-${String(start).replace('.', '_')}${rows ? `-rows-${rows.join('_').replace(/\./g, 'p')}` : ''}`);
  if (existsSync(root)) return root;
  mkdirSync(join(root, 'config'), { recursive: true });
  mkdirSync(join(root, 'src/data'), { recursive: true });
  cpSync(join(ROOT, 'config/showcase.json'), join(root, 'config/showcase.json'));
  // `rows`: the choices of the start as another tree might hold them (a list that is no list of starts is refused)
  const listed = rows ? { [CHOICES]: { ...settings[CHOICES], value: [...rows], raw: rows.join(', ') } } : {};
  writeFileSync(join(root, 'src/data/settings.json'), JSON.stringify({ ...settings, [START]: { ...settings[START], value: start, raw: String(start) }, ...listed }));
  cpSync(join(ROOT, 'pipeline/art/test-part'), join(root, 'assets-src'), { recursive: true });
  return root;
};
type Manifest = { size: Record<string, unknown> & { px: number; times?: number } };
type Packed = { pxPerL: number; parts: Record<string, { pxPerL: number; closer?: string }>; frames: Record<string, { w: number; h: number; wL: number; hL: number }>; sheets: { file: string; sha256: string }[] };
/** Pack the test parts of the scratch root at `start`, the body's manifest changed by `change` (and put back after). */
function packAt(start: number, change: ((m: Manifest) => void) | null = null, rows: readonly number[] | null = null): { json: Packed | null; files: Map<string, Uint8Array>; text: string; faults: string[]; root: string } {
  const root = rootAt(start, rows);
  const file = join(root, 'assets-src/test-body/part.json');
  const asWritten = readFileSync(join(ROOT, 'pipeline/art/test-part/test-body/part.json'), 'utf8');
  const m = JSON.parse(asWritten) as Manifest;
  change?.(m);
  writeFileSync(file, JSON.stringify(m));
  try {
    const r = buildAll({ src: join(root, 'assets-src'), format, root }) as { packs: Map<string, { json: Packed; files: Map<string, Uint8Array> }>; faults: string[] };
    const pack = r.packs.get('test');
    return { json: pack?.json ?? null, files: pack?.files ?? new Map(), text: pack ? JSON.stringify(pack.json) : '', faults: r.faults, root };
  } finally { writeFileSync(file, asWritten); }
}
const word = (m: Manifest): void => { m.size[WORD] = START; };
/** The word naming the LIST of the starts the data offers: the least of them is taken (the lead's ruling of Dec 8, 2026, 9:18 AM MT). */
const wordOfAll = (m: Manifest): void => { m.size[WORD] = CHOICES; };
/** The most pixels a length of 1 L takes in any window at ANY start the data offers. */
const closestOfAll = (root: string): number => Math.max(...choices.map((c) => Math.max(...Object.values(closeView(root, c).windows as Record<string, { pxPerL: number }>).map((w) => w.pxPerL))));
/** The most pixels a length of 1 L takes in any window at the start of a root. */
const closest = (root: string): number => Math.max(...Object.values(closeView(root).windows as Record<string, { pxPerL: number }>).map((w) => w.pxPerL));

describe('the word of the closer cut', () => {
  it('cuts a part that says it at the packer\'s size over the setting, at every start the data offers, and lays it at the same size', () => {
    for (const start of choices) {
      const plain = packAt(start);
      const near = packAt(start, word);
      expect([plain.faults, near.faults], `at ${start}`).toEqual([[], []]);
      const size = sharpest(near.root).pxPerL;
      expect(near.json!.pxPerL).toBeCloseTo(size, 5);
      const part = near.json!.parts['test-body'];
      expect(part.pxPerL, `at ${start}`).toBeCloseTo(size / start, 5);
      expect(part.closer, `at ${start}`).toBe(START);
      // the lead's row of 11:22 PM: no fewer px a length than the closest view of any window draws it
      expect(part.pxPerL, `at ${start}`).toBeGreaterThanOrEqual(closest(near.root) - EPS);
      // the same frames, each the same size on the ground, its picture larger by the same share
      const names = Object.keys(near.json!.frames).filter((n) => n.startsWith('test-body/'));
      expect(names).toEqual(Object.keys(plain.json!.frames).filter((n) => n.startsWith('test-body/')));
      for (const name of names) {
        const a = plain.json!.frames[name], b = near.json!.frames[name];
        expect([b.wL, b.hL], name).toEqual([a.wL, a.hL]);
        if (start < 1) expect(b.w * b.h, name).toBeGreaterThan(a.w * a.h);
        // a pixel of rounding on each side of each cut
        expect(Math.abs(b.w - a.w / start), name).toBeLessThanOrEqual(1 / start + 1);
      }
    }
  });

  it('cuts a part that does not say it as today, byte for byte, whatever the start', () => {
    const whole = Math.max(...choices);
    const today = packAt(whole);
    expect(today.faults).toEqual([]);
    for (const start of choices) {
      // no part says the word: the pack's list and every file of it are the same bytes at every start
      const plain = packAt(start);
      expect(plain.faults).toEqual([]);
      expect(plain.text, `at ${start}`).toBe(today.text);
      expect([...plain.files.keys()]).toEqual([...today.files.keys()]);
      for (const [name, bytes] of plain.files) expect(Buffer.compare(Buffer.from(bytes), Buffer.from(today.files.get(name)!)), `${name} at ${start}`).toBe(0);
      // the body says it: the floor beside it, which does not, keeps its part and its frames to the number, and says no word
      const near = packAt(start, word);
      expect(near.json!.parts['test-floor'], `at ${start}`).toEqual(today.json!.parts['test-floor']);
      expect(near.json!.parts['test-floor'].closer).toBeUndefined();
      for (const name of Object.keys(today.json!.frames).filter((n) => n.startsWith('test-floor/'))) {
        const a = today.json!.frames[name], b = near.json!.frames[name];
        expect([b.w, b.h, b.wL, b.hL], `${name} at ${start}`).toEqual([a.w, a.h, a.wL, a.hL]);
      }
    }
    // and no part of the packs of the game is told the word where its manifest does not say it
    const waiting = (closerWaitsOf(ROOT) as { part: string }[]).map((r) => r.part);
    for (const pack of readdirSync(join(ROOT, 'public/assets'))) {
      const file = join(ROOT, 'public/assets', pack, 'pack.json');
      if (!existsSync(file)) continue;
      const json = JSON.parse(readFileSync(file, 'utf8')) as Packed;
      for (const [name, has] of Object.entries(json.parts ?? {})) {
        const m = JSON.parse(readFileSync(join(ROOT, 'assets-src', name, 'part.json'), 'utf8')) as Manifest;
        const part = (readPart(join(ROOT, 'assets-src', name), ROOT) as { part: { px: number; sizeL: number; upTo: number; closer: number } }).part;
        // a part whose closer cut waits (pipeline/art/held.json, "closer_waits") keeps its word and is packed without it
        const waits = waiting.includes(name);
        expect(has.closer, name).toBe(waits ? undefined : m.size[WORD]);
        expect(has.pxPerL, name).toBeCloseTo(cutOf(part, json.pxPerL) as number, 4);
        if (m.size[WORD] === undefined || waits) expect(part.closer, name).toBe(1);
        else expect(has.pxPerL, name).toBeGreaterThanOrEqual((m.size[WORD] === CHOICES ? closestOfAll(ROOT) : closest(ROOT)) - EPS);
        if (waits) expect(has.pxPerL, name).toBeLessThan(closest(ROOT) - EPS);
      }
    }
  });

  it('lets a closer cut wait by a row of held.json alone: the row names a part that carries the word, says why, and the part is cut at the pack\'s own size', () => {
    const rows = closerWaitsOf(ROOT) as { part: string; why: string }[];
    expect(new Set(rows.map((r) => r.part)).size).toBe(rows.length);
    for (const row of rows) {
      expect(row.why.trim().length, row.part).toBeGreaterThan(0);
      const m = JSON.parse(readFileSync(join(ROOT, 'assets-src', row.part, 'part.json'), 'utf8')) as Manifest;
      expect([START, CHOICES], row.part).toContain(m.size[WORD]);
      const read = readPart(join(ROOT, 'assets-src', row.part), ROOT) as { part: { closer: number; closerBy: string | null }; faults: string[] };
      expect(read.faults, row.part).toEqual([]);
      expect([read.part.closer, read.part.closerBy], row.part).toEqual([1, null]);
    }
  });

  it('refuses by its name a part whose source is smaller than the asked cut, and packs it without the word', () => {
    const least = Math.min(...choices);
    const root = rootAt(least);
    const size = sharpest(root).pxPerL;
    const body = JSON.parse(readFileSync(join(ROOT, 'pipeline/art/test-part/test-body/part.json'), 'utf8')) as Manifest;
    const source = (readPart(join(root, 'assets-src/test-body'), root) as { part: { px: number; sizeL: number } }).part;
    // the source made to hold more than the pack's size and less than the size over the start: its `times` stretched
    const between = (size + size / least) / 2;
    const times = (body.size.times ?? 1) * (source.px / source.sizeL) / between;
    const small = (m: Manifest): void => { m.size.times = times; };
    const plain = packAt(least, small);
    expect(plain.faults).toEqual([]);
    expect(plain.json!.parts['test-body'].pxPerL).toBeCloseTo(size, 5);
    const refused = packAt(least, (m) => { small(m); word(m); });
    expect(refused.json).toBeNull();
    expect(refused.faults.length).toBe(1);
    expect(refused.faults[0]).toMatch(/test-body\/part\.json/);
    expect(refused.faults[0]).toContain(`"size.${WORD}"`);
    expect(refused.faults[0]).toContain(START);
    // at a start of the whole view the same part asks for no more than the pack's size, and is packed
    const whole = packAt(Math.max(...choices), (m) => { small(m); word(m); });
    expect(whole.faults).toEqual([]);
    expect(whole.json!.parts['test-body'].pxPerL).toBeCloseTo(size, 5);
  });

  it('takes the LIST of the starts by its name and cuts at the packer\'s size over its LEAST row, whatever start the tree stands at', () => {
    const least = Math.min(...choices);
    for (const start of choices) {
      const plain = packAt(start);
      const near = packAt(start, wordOfAll);
      expect([plain.faults, near.faults], `at ${start}`).toEqual([[], []]);
      const size = sharpest(near.root).pxPerL;
      const part = near.json!.parts['test-body'];
      // the same cut at every start of the tree: the list is read, the start that stands is not
      expect(part.pxPerL, `at ${start}`).toBeCloseTo(size / least, 5);
      expect(part.closer, `at ${start}`).toBe(CHOICES);
      // the marks painter's rule (kit/PROGRESS.md l.1284): no fewer px a length than the closest view of any window draws it
      expect(part.pxPerL, `at ${start}`).toBeGreaterThanOrEqual(closestOfAll(near.root) - EPS);
      // the same frames, each the same size on the ground
      const names = Object.keys(near.json!.frames).filter((n) => n.startsWith('test-body/'));
      expect(names).toEqual(Object.keys(plain.json!.frames).filter((n) => n.startsWith('test-body/')));
      for (const name of names) {
        const a = plain.json!.frames[name], b = near.json!.frames[name];
        expect([b.wL, b.hL], name).toEqual([a.wL, a.hL]);
        expect(Math.abs(b.w - a.w / least), name).toBeLessThanOrEqual(1 / least + 1);
      }
      // the floor beside it, which says no word, keeps its part to the number
      expect(near.json!.parts['test-floor'], `at ${start}`).toEqual(plain.json!.parts['test-floor']);
    }
    // the word of the one start is not moved by the list: at the start that stands it cuts as before
    const one = packAt(Math.max(...choices), word);
    expect(one.faults).toEqual([]);
    expect(one.json!.parts['test-body'].pxPerL).toBeCloseTo(sharpest(one.root).pxPerL / Math.max(...choices), 5);
  });

  it('refuses a list that is no list of starts: no row, a row over the whole view, a row that is not above 0', () => {
    const start = Math.max(...choices);
    for (const rows of [[], [Math.min(...choices), 1 + Math.min(...choices)], [0, Math.min(...choices)]]) {
      const r = packAt(start, wordOfAll, rows);
      expect(r.json, rows.join(', ')).toBeNull();
      expect(r.faults.length, rows.join(', ')).toBe(1);
      expect(r.faults[0], rows.join(', ')).toMatch(/test-body\/part\.json/);
      expect(r.faults[0], rows.join(', ')).toContain(`"size.${WORD}"`);
    }
  });

  it('refuses a word that names no start of the view: no setting, a length, a list that is not of starts, a value over the whole view', () => {
    const start = Math.max(...choices);
    const length = Object.keys(settings).find((k) => settings[k].kind === 'number' && settings[k].unit === 'L')!;
    const over = Object.keys(settings).find((k) => settings[k].kind === 'number' && settings[k].unit === undefined && typeof settings[k].value === 'number' && (settings[k].value as number) > 1 && !/_s$|_L$/.test(k))!;
    // a list of the data that is no list of starts: its rows are not all plain numbers above 0 and not over 1
    const otherList = Object.keys(settings).find((k) => settings[k].kind === 'list' && !(Array.isArray(settings[k].value) && (settings[k].value as unknown[]).length > 0 && (settings[k].value as unknown[]).every((v) => typeof v === 'number' && v > 0 && v <= 1)))!;
    expect(otherList).toBeDefined();
    for (const name of ['no_such_setting', length, otherList, over, 7]) {
      const r = packAt(start, (m) => { m.size[WORD] = name; });
      expect(r.json, String(name)).toBeNull();
      expect(r.faults.length, String(name)).toBe(1);
      expect(r.faults[0], String(name)).toContain(`"size.${WORD}"`);
    }
  });

  it('is the one way: the packer keeps no list of its own of the parts cut closer', () => {
    expect(existsSync(join(ROOT, 'pipeline/art/close.json'))).toBe(false);
    expect(statSync(join(ROOT, 'pipeline/art/pack.mjs')).isFile()).toBe(true);
    expect(readFileSync(join(ROOT, 'pipeline/art/pack.mjs'), 'utf8')).not.toContain('close.json');
  });
});
