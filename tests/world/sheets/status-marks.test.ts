// THE FIVE STATUS MARKS IN THE PACK EVERY LAND LOADS (the lead's order of Dec 8, 2026, 8:57 AM MT: "the five
// frames status-mark/<look> (bleed, burn, chill, rot, shock) entered with a pack that every land loads, your
// pick which, so that the sinks picture finds them"; his ruling of 9:18 AM MT on the sheets builder's lines of
// 9:12 and 9:13 AM: the pack `common`, no sheet added, THE FIVE GO IN PIXEL FOR PIXEL by the word of the
// closer cut read on the least row of field_zoom_start_choices, the folder assets-src/status-mark/ the sheets
// builder's, "the copies of the five cuts and of the two references are held byte for byte to the marks
// painters files by your test; his files stay the ones of record").
//
// The pictures are the marks painter's cut files as his list names them (assets-src/marks/status/pack.json):
// working pictures, not approved. Which five, their names and their sizes are read from his module and his
// list; no size of a mark is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { STATUS_MARK, laid, plan } from '../../../pipeline/art/dev/status-mark.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { decodeWebp, webpEncoder } from '../../../pipeline/art/lib/webp.mjs';
import { LIST, ROOT, SHARED_PACK, closeView, readPart } from '../../../pipeline/art/pack.mjs';
import { SHARED } from '../../../src/world/index';
import { STATUS_MARK_LOOKS, STATUS_PICTURE, layStatusPicture, statusFrame } from '../../../src/world/marks/status';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';

/** The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's time, not a number of the game. */
const FILE_LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The list of the starts a ride may begin at: the word the part says. */
const CHOICES = 'field_zoom_start_choices';
const EPS = 1e-5;

interface HisList { pxPerL: number; sheets: { file: string; width: number; height: number; bytes: number; sha256: string }[]; frames: Record<string, { sheet: number; w: number; h: number; from: string[] }>; originals: Record<string, string> }
const his = JSON.parse(readFileSync(join(ROOT, STATUS_MARK.list), 'utf8')) as HisList;
const hisDir = dirname(STATUS_MARK.list);
const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const packFile = (name: string): string => join(ROOT, 'public/assets', SHARED_PACK, name);
const pack = (): PackJson => JSON.parse(readFileSync(packFile('pack.json'), 'utf8')) as PackJson;
/** Every file under a folder, by its path in it. */
const under = (dir: string, at = ''): string[] => readdirSync(join(dir, at)).sort().flatMap((n) => (statSync(join(dir, at, n)).isDirectory() ? under(dir, at ? `${at}/${n}` : n) : [at ? `${at}/${n}` : n]));

describe('the five status marks: the part\'s folder', () => {
  it('is named as the marks painter\'s module asks for its frames, and holds his five', () => {
    expect(basename(STATUS_MARK.part)).toBe(STATUS_PICTURE.part);
    expect(Object.keys(his.frames).sort()).toEqual(STATUS_MARK_LOOKS.map((l) => statusFrame(l)).sort());
    const m = JSON.parse(read(`${STATUS_MARK.part}/part.json`).toString()) as { part: string; pack: string; size: { px: number; L: number; closer: string }; frames: { name: string }[] };
    expect(m.part).toBe(STATUS_PICTURE.part);
    expect(m.frames.map((f) => f.name).sort()).toEqual([...STATUS_MARK_LOOKS].sort());
    // the pack every land loads, by the packer's name of it and by the game's
    expect([m.pack, SHARED_PACK]).toEqual([SHARED, SHARED]);
    // his cut's px a L, and the word that keeps them
    expect(m.size.px / m.size.L).toBe(his.pxPerL);
    expect(m.size.closer).toBe(CHOICES);
  });

  it('holds the five cuts and the two references as COPIES of the marks painter\'s files, byte for byte, each the sha256 his list names', () => {
    for (const look of STATUS_MARK_LOOKS) {
      const f = his.frames[statusFrame(look)]!;
      const sheet = his.sheets[f.sheet]!;
      const mine = read(`${STATUS_MARK.part}/${look}.png`);
      expect(Buffer.compare(mine, read(`${hisDir}/${sheet.file}`)), look).toBe(0);
      expect([mine.length, sha256(mine)], look).toEqual([sheet.bytes, sheet.sha256]);
    }
    const references = Object.entries(his.originals);
    expect(references.length).toBeGreaterThan(0);
    for (const [sum, path] of references) {
      const mine = read(`${STATUS_MARK.part}/${STATUS_MARK.originals}/${basename(path)}`);
      expect(Buffer.compare(mine, read(path)), path).toBe(0);
      expect(sha256(mine), path).toBe(sum);
    }
    // and nothing else lies in the folder but its manifest (and proofs, no file of the pack)
    const want = [...STATUS_MARK_LOOKS.map((l) => `${l}.png`), ...references.map(([, p]) => `${STATUS_MARK.originals}/${basename(p)}`), 'part.json'].sort();
    expect(under(join(ROOT, STATUS_MARK.part)).filter((f) => !f.startsWith('proof/'))).toEqual(want);
  });

  it('is what the script lays: a recut of the marks painter\'s is laid anew by one command and seen by the check', () => {
    expect(laid(ROOT)).toEqual([]);
    expect([...plan(ROOT).keys()].sort()).toEqual(under(join(ROOT, STATUS_MARK.part)).filter((f) => !f.startsWith('proof/')));
  });

  it('is cut at his px a L and not a pixel smaller: the least start of the view, by the word of the list', () => {
    const got = readPart(join(ROOT, STATUS_MARK.part), ROOT) as { part: { px: number; sizeL: number; closer: number; closerBy: string | null }; faults: string[] };
    expect(got.faults).toEqual([]);
    expect(got.part.closerBy).toBe(CHOICES);
    const settings = JSON.parse(read('src/data/settings.json').toString()) as Record<string, { value: number[] }>;
    const starts = settings[CHOICES]!.value;
    expect(got.part.closer).toBeCloseTo(1 / Math.min(...starts), 9);
    // the marks painter's rule (kit/PROGRESS.md l.1284): no fewer px a length than the closest view of any window draws it
    const closest = Math.max(...starts.map((c) => Math.max(...Object.values(closeView(ROOT, c).windows as Record<string, { pxPerL: number }>).map((w) => w.pxPerL))));
    const part = pack().parts[STATUS_PICTURE.part]!;
    expect(part.pxPerL).toBeGreaterThanOrEqual(closest - EPS);
    expect(part.pxPerL).toBeCloseTo(his.pxPerL, 5);
    expect(part.closer).toBe(CHOICES);
  });
});

describe('the five status marks: in the pack every land loads', () => {
  const json = pack();
  afterAll(() => drop(json));

  it('is a pack of the game\'s list', () => {
    const list = JSON.parse(read(LIST).toString()) as { packs: string[] };
    expect(list.packs).toContain(SHARED);
  });

  it('holds each of the five by its name, at the pixels of the marks painter\'s cut', () => {
    for (const look of STATUS_MARK_LOOKS) {
      const f = json.frames[statusFrame(look)];
      const sheet = his.sheets[his.frames[statusFrame(look)]!.sheet]!;
      expect(f, look).toBeDefined();
      expect([f!.w, f!.h], look).toEqual([sheet.width, sheet.height]);
    }
  });

  it('holds them pixel for pixel in the sheet as it ships: every pixel of a cut that shows, and its alpha everywhere', () => {
    expect(webpEncoder().ok).toBe(true);
    const sheets = new Map<number, { width: number; height: number; data: Uint8Array }>();
    for (const look of STATUS_MARK_LOOKS) {
      const f = json.frames[statusFrame(look)]!;
      if (!sheets.has(f.sheet)) {
        const file = json.sheets[f.sheet]!.file;
        expect(existsSync(packFile(file)), file).toBe(true);
        const bytes = readFileSync(packFile(file));
        sheets.set(f.sheet, file.endsWith('.png') ? decodePng(bytes, file) : decodeWebp(bytes));
      }
      const sheet = sheets.get(f.sheet)!;
      const cut = decodePng(read(`${hisDir}/${his.sheets[his.frames[statusFrame(look)]!.sheet]!.file}`), look) as { width: number; height: number; data: Uint8Array };
      expect([f.w, f.h], look).toEqual([cut.width, cut.height]);
      let other = 0;
      let shows = 0;
      for (let y = 0; y < cut.height; y += 1) for (let x = 0; x < cut.width; x += 1) {
        const a = (y * cut.width + x) * 4, b = ((f.y + y) * sheet.width + f.x + x) * 4;
        const alpha = cut.data[a + 3]!;
        if (alpha > 0) shows += 1;
        // under a clear pixel the pack keeps no colour (the packer's clearHidden): nothing of it shows
        const same = alpha === sheet.data[b + 3] && (alpha === 0 || (cut.data[a] === sheet.data[b] && cut.data[a + 1] === sheet.data[b + 1] && cut.data[a + 2] === sheet.data[b + 2]));
        if (!same) other += 1;
      }
      expect(shows, look).toBeGreaterThan(0);
      expect(other, look).toBe(0);
    }
  });

  it('is found by the sink\'s picture: with the pack held, each mark is laid as ONE picture by its frame\'s name', () => {
    for (const look of STATUS_MARK_LOOKS) expect(frameInfo(statusFrame(look)), `${look} before the pack is held`).toBeNull();
    hold(json);
    for (const look of STATUS_MARK_LOOKS) {
      const f = frameInfo(statusFrame(look));
      expect(f, look).not.toBeNull();
      const names: string[] = [];
      let shapes = 0;
      const sink = { add: () => { shapes += 1; }, picture: (name: string) => { names.push(name); } } as unknown as Parameters<typeof layStatusPicture>[0];
      expect(layStatusPicture(sink, look, 0, 0, 1), look).toBe(1);
      expect([names, shapes], look).toEqual([[statusFrame(look)], 0]);
    }
  });
});
