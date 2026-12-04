// The app's icon by LR159 (game-plan/LEAD-RULINGS.md l.216; game-plan/SCREENS-menus.md l.428 owns the export
// list): one edit of UI9-4's clean 1254x1254 original paints out the four flat mid-grey rounded-corner wedges
// and the grey outer rim, "keeping the interior inside radius 490 px unchanged"; from that opaque sRGB square
// master a script exports the stores' and the web's files. The master and the exports are made by
// assets-src/ui-kit/icon/make.py and recorded in assets-src/ui-kit/icon/icon.json; this file holds them without
// Python: the master against the original's own pixels, every export against the ruling's list, and what the
// kit ships of them. The numbers here are the ruling's, each named where it is used. NOT APPROVED: UI9-4 is
// Brandon's pick; the corner edit is not approved until he has seen it.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every
 * suite of the kit's tests names it. */
const READS_MS = 60_000;

type Img = { width: number; height: number; data: Uint8Array };
type Export = { file: string; size: [number, number]; bytes: number; sha256: string; for: string; ships?: string };
type Record = {
  ruling: string; status: string; keep_radius_px: number; grey: string; corner_px: number;
  original: { file: string; sha256: string; size: [number, number] };
  take: { file: string; sha256: string; model: string };
  master: { file: string; size: [number, number]; bytes: number; sha256: string; from_original_px: number; mixed_px: number; from_take_px: number };
  adaptive: { layer_px: number; foreground_share: number; foreground_px: number; background: string };
  monochrome?: { ink_px: number; slit_px: number; generated: boolean };
  part: { name: string; file: string };
  exports: Export[];
};

const dir = join(ROOT, SRC);
const RECORD = 'icon/icon.json';
const there = existsSync(join(dir, RECORD));
const record = (there ? JSON.parse(readFileSync(join(dir, RECORD), 'utf8')) : {}) as Record;
const bytesOf = (file: string) => readFileSync(join(dir, file));
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const picture = (file: string) => decodePng(bytesOf(file), file) as Img;
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const byFile = (name: string) => record.exports.find((e) => e.file.endsWith(`/${name}`))!;

// The ruling's own numbers (LR159, game-plan/LEAD-RULINGS.md l.216).
const SIDE = 1254; // "UI9-4's clean 1254x1254 original"
const KEEP = 490; // "keeping the interior inside radius 490 px unchanged"
const GREY = '#797773'; // "the four flat mid-grey (#797773) rounded-corner wedges"
const CORNER = 320; // "the four 320 by 320 corners" (game-plan/SCREENS-menus.md l.435)
const GROUND = '#05080D'; // "over #05080D background"
const PLAY_BYTES = 1024 * 1024; // "at or under 1024 KB"
/** The ruling's list: the file's name, its side, and whether it holds an alpha channel (colour type 6) or none (2). */
const LIST: [string, number, 2 | 6][] = [
  ['app-icon-1024.png', 1024, 2], // "1024x1024 PNG for Apple"
  ['play-icon-512.png', 512, 6], // "512x512 32-bit sRGB PNG at or under 1024 KB for Google Play Store"
  ['adaptive-foreground-432.png', 432, 6], // "432x432 ... foreground scaled to 83.3 percent"
  ['adaptive-background-432.png', 432, 2], // "over #05080D background"
  ['adaptive-monochrome-432.png', 432, 6], // "a single-colour helmet silhouette monochrome layer"
  ['icon-maskable-512.png', 512, 2], // "separate purpose maskable and purpose any ... at 512x512 and 192x192"
  ['icon-maskable-192.png', 192, 2],
  ['icon-any-512.png', 512, 2],
  ['icon-any-192.png', 192, 2],
  ['apple-touch-icon.png', 180, 2], // "180x180 apple-touch-icon.png"
  ['favicon-32.png', 32, 2], // "32x32 and 16x16 PNG favicons"
  ['favicon-16.png', 16, 2],
];
const ICO = 'favicon.ico'; // "plus favicon.ico" (16, 32 and 48 px: game-plan/SCREENS-menus.md l.441)
const ICO_SIDES = [16, 32, 48];

/** A PNG's header and its chunks' names. */
function chunks(b: Uint8Array): { width: number; height: number; depth: number; colour: number; names: string[] } {
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const names: string[] = [];
  for (let i = 8; i < b.length; i += 12 + view.getUint32(i)) names.push(String.fromCharCode(...b.subarray(i + 4, i + 8)));
  return { width: view.getUint32(16), height: view.getUint32(20), depth: b[24]!, colour: b[25]!, names };
}
const opaque = (img: Img) => { for (let i = 3; i < img.data.length; i += 4) if (img.data[i] !== 255) return false; return true; };

describe('the app\'s icon by LR159: the corner edit of UI9-4 and the exports of the ruling\'s list', { timeout: READS_MS }, () => {
  it('holds a record, the picked original and the one take, each by its sha256; not approved', () => {
    expect(there, `${SRC}/${RECORD}`).toBe(true);
    expect(record.ruling).toContain('LR159');
    expect(record.status).toBe('not approved');
    expect([record.keep_radius_px, record.grey, record.corner_px]).toEqual([KEEP, GREY, CORNER]);
    expect(record.original.file).toBe('original/picked/Rouge lite Game - Round 3 UI9-4 - Clean - 1254x1254.png');
    expect(sha(bytesOf(record.original.file))).toBe(record.original.sha256);
    expect(sha(bytesOf(record.take.file))).toBe(record.take.sha256);
    expect(record.take.file.startsWith('original/takes/')).toBe(true);
    expect(record.take.model.length).toBeGreaterThan(0);
    expect(record.take.model).not.toContain('seedream');
  });

  it('the master: a 1254 px square with no transparent pixel, the original\'s interior inside radius 490 px pixel for pixel, no grey wedge in a corner and no grey rim', () => {
    expect(there, `${SRC}/${RECORD}`).toBe(true);
    const master = picture(record.master.file);
    const original = picture(record.original.file);
    expect([master.width, master.height, original.width, original.height]).toEqual([SIDE, SIDE, SIDE, SIDE]);
    expect(sha(bytesOf(record.master.file))).toBe(record.master.sha256);
    expect(statSync(join(dir, record.master.file)).size).toBe(record.master.bytes);
    expect(opaque(master)).toBe(true);
    expect(chunks(bytesOf(record.master.file)).names).toContain('sRGB');
    // The interior: every pixel whose middle lies within KEEP px of the square's middle is the original's.
    const mid = SIDE / 2;
    let inside = 0;
    let moved = 0;
    let same = 0;
    for (let y = 0; y < SIDE; y++) {
      for (let x = 0; x < SIDE; x++) {
        const i = (y * SIDE + x) * 4;
        const equal = master.data[i] === original.data[i] && master.data[i + 1] === original.data[i + 1] && master.data[i + 2] === original.data[i + 2];
        if (equal) same += 1;
        if (Math.hypot(x + 0.5 - mid, y + 0.5 - mid) > KEEP) continue;
        inside += 1;
        if (!equal) moved += 1;
      }
    }
    expect(inside).toBeGreaterThan(Math.PI * (KEEP - 1) ** 2);
    expect(moved).toBe(0);
    // What the record says of the rest: the pixels left as the original's, those mixed at the seam, those of the take.
    expect(record.master.from_original_px + record.master.mixed_px + record.master.from_take_px).toBe(SIDE * SIDE);
    expect(same).toBeGreaterThanOrEqual(record.master.from_original_px);
    // The corners: the original holds the flat grey there; the master holds no pixel of it, and no flat block near it.
    const [gr, gg, gb] = hex(GREY);
    const near = (img: Img, x: number, y: number, by: number) => { const i = (y * SIDE + x) * 4; return Math.max(Math.abs(img.data[i]! - gr!), Math.abs(img.data[i + 1]! - gg!), Math.abs(img.data[i + 2]! - gb!)) <= by; };
    const BLOCK = 8;
    const count = (img: Img) => {
      let exact = 0;
      let flat = 0;
      for (const [cx, cy] of [[0, 0], [SIDE - CORNER, 0], [0, SIDE - CORNER], [SIDE - CORNER, SIDE - CORNER]] as const) {
        for (let y = cy; y < cy + CORNER; y++) for (let x = cx; x < cx + CORNER; x++) if (near(img, x, y, 0)) exact += 1;
        for (let y = cy; y + BLOCK <= cy + CORNER; y += BLOCK) {
          for (let x = cx; x + BLOCK <= cx + CORNER; x += BLOCK) {
            let all = true;
            for (let v = 0; v < BLOCK && all; v++) for (let u = 0; u < BLOCK && all; u++) all = near(img, x + u, y + v, 3);
            if (all) flat += 1;
          }
        }
      }
      return { exact, flat };
    };
    const was = count(original);
    expect(was.exact).toBeGreaterThan(0);
    expect(was.flat).toBeGreaterThan(0);
    expect(count(master)).toEqual({ exact: 0, flat: 0 });
    // The rim: no run of the grey along any of the four edges (the original's rim is such a run, the whole edge long).
    const RUN = 16;
    const runs = (img: Img) => {
      let longest = 0;
      for (const line of [0, 1, SIDE - 2, SIDE - 1]) {
        for (const across of [true, false]) {
          let run = 0;
          for (let n = 0; n < SIDE; n++) {
            run = near(img, across ? n : line, across ? line : n, 3) ? run + 1 : 0;
            longest = Math.max(longest, run);
          }
        }
      }
      return longest;
    };
    expect(runs(original)).toBeGreaterThanOrEqual(RUN);
    expect(runs(master)).toBeLessThan(RUN);
  });

  it('the 1024 px file for Apple: 1024x1024, opaque (no alpha channel, no transparency chunk), sRGB', () => {
    expect(there, `${SRC}/${RECORD}`).toBe(true);
    const e = byFile('app-icon-1024.png');
    const head = chunks(bytesOf(e.file));
    expect([head.width, head.height, head.depth, head.colour]).toEqual([1024, 1024, 8, 2]);
    expect(head.names).toContain('sRGB');
    expect(head.names).not.toContain('tRNS');
    expect(opaque(picture(e.file))).toBe(true);
  });

  it('the exports are the ruling\'s list and no other, each of its size, by its sha256 and its bytes; every opaque one sRGB with no transparent pixel', () => {
    expect(there, `${SRC}/${RECORD}`).toBe(true);
    expect(record.exports.map((e) => e.file.slice(e.file.lastIndexOf('/') + 1)).sort()).toEqual([...LIST.map(([n]) => n), ICO].sort());
    for (const [name, side, colour] of LIST) {
      const e = byFile(name);
      const b = bytesOf(e.file);
      const head = chunks(b);
      expect([name, head.width, head.height, head.depth, head.colour, e.size]).toEqual([name, side, side, 8, colour, [side, side]]);
      expect([name, sha(b), b.length]).toEqual([name, e.sha256, e.bytes]);
      expect(head.names, name).toContain('sRGB');
      expect(e.for.length, name).toBeGreaterThan(0);
      if (!name.startsWith('adaptive-')) expect(opaque(picture(e.file)), name).toBe(true);
    }
    // Every file of the icon's folder is the record, its maker, the master or an export.
    const walk = (d: string, under = ''): string[] => readdirSync(join(dir, d)).sort().flatMap((n) => (statSync(join(dir, d, n)).isDirectory() ? walk(`${d}/${n}`, `${under}${n}/`) : [`${under}${n}`]));
    expect(walk('icon').map((n) => `icon/${n}`).sort()).toEqual([RECORD, 'icon/make.py', record.master.file, ...record.exports.map((e) => e.file)].sort());
    // Google Play: 32 bits a pixel, at or under 1024 KB.
    expect(byFile('play-icon-512.png').bytes).toBeLessThanOrEqual(PLAY_BYTES);
    // The web's two purposes are two files each, never one entry for both.
    for (const side of [512, 192]) expect(byFile(`icon-maskable-${side}.png`).file).not.toBe(byFile(`icon-any-${side}.png`).file);
  });

  it('the Android adaptive layers: the picture at 83.3 percent in the middle of the foreground, the ground one colour, the monochrome layer one colour', () => {
    expect(there, `${SRC}/${RECORD}`).toBe(true);
    const layer = record.adaptive.layer_px;
    expect([layer, record.adaptive.foreground_share, record.adaptive.background]).toEqual([432, 0.833, GROUND]);
    const box = Math.round(layer * record.adaptive.foreground_share);
    expect(record.adaptive.foreground_px).toBe(box);
    const lead = (layer - box) / 2;
    const inBox = (x: number, y: number) => x >= lead && x < lead + box && y >= lead && y < lead + box;
    const fore = picture(byFile('adaptive-foreground-432.png').file);
    const mono = picture(byFile('adaptive-monochrome-432.png').file);
    const ground = picture(byFile('adaptive-background-432.png').file);
    const [r, g, b] = hex(GROUND);
    const inks = new Set<string>();
    let drawn = 0;
    for (let y = 0; y < layer; y++) {
      for (let x = 0; x < layer; x++) {
        const i = (y * layer + x) * 4;
        // the foreground: whole inside its box, nothing outside it
        expect(fore.data[i + 3], `foreground ${x},${y}`).toBe(inBox(x, y) ? 255 : 0);
        expect([ground.data[i], ground.data[i + 1], ground.data[i + 2], ground.data[i + 3]]).toEqual([r, g, b, 255]);
        if (mono.data[i + 3]! > 0) {
          drawn += 1;
          inks.add(`${mono.data[i]},${mono.data[i + 1]},${mono.data[i + 2]}`);
          expect(inBox(x, y), `monochrome ${x},${y}`).toBe(true);
        }
      }
    }
    expect(inks.size).toBe(1);
    expect(drawn).toBeGreaterThan(0);
    expect(drawn).toBeLessThan(box * box);
  });

  it('the monochrome layer is the helm with its plume and no blob: the eye slit is a hole in it, and it lies on the plume as on the steel (BUILD-41C 3)', () => {
    // The manager's fault of Dec 4, 2026 (the lead's mail of 1:58 AM MT): the layer "reads as a blob and no
    // helmet", against "a single-colour helmet silhouette monochrome layer". What a blob lacks is measured
    // on the layer itself and against the master it was cut from; the numbers are this test's own.
    const SLIT_PX = 400; // the least the eye slit holds of the layer's pixels
    const SLIT_LONG = 2; // the slit is at least this many times as wide as it is tall
    const PLUME = 3; // a pixel of the master is the plume's crimson where its red is this many times its green and its blue
    const PLUME_SHARE = 0.25; // the least share of the ink that lies on the plume
    expect(there, `${SRC}/${RECORD}`).toBe(true);
    const layer = record.adaptive.layer_px;
    const box = Math.round(layer * record.adaptive.foreground_share);
    const lead = (layer - box) / 2;
    const mono = picture(byFile('adaptive-monochrome-432.png').file);
    const master = picture(record.master.file);
    const ink = (x: number, y: number) => mono.data[(y * layer + x) * 4 + 3]! > 0;
    // every pixel with no ink that the layer's border reaches is outside; what is left with no ink is a hole
    const outside = new Uint8Array(layer * layer);
    const walk: number[] = [];
    const reach = (x: number, y: number) => { if (x >= 0 && y >= 0 && x < layer && y < layer && !ink(x, y) && outside[y * layer + x] === 0) { outside[y * layer + x] = 1; walk.push(x, y); } };
    for (let i = 0; i < layer; i++) { reach(i, 0); reach(i, layer - 1); reach(0, i); reach(layer - 1, i); }
    while (walk.length > 0) { const y = walk.pop()!; const x = walk.pop()!; reach(x + 1, y); reach(x - 1, y); reach(x, y + 1); reach(x, y - 1); }
    let hole = 0; let drawn = 0; let plume = 0;
    let [left, top, right, bottom] = [layer, layer, -1, -1];
    for (let y = 0; y < layer; y++) {
      for (let x = 0; x < layer; x++) {
        if (ink(x, y)) {
          drawn += 1;
          const at = (Math.floor(((y - lead + 0.5) / box) * SIDE) * SIDE + Math.floor(((x - lead + 0.5) / box) * SIDE)) * 4;
          const [r, g, b] = [master.data[at]!, master.data[at + 1]!, master.data[at + 2]!];
          if (r > PLUME * g && r > PLUME * b) plume += 1;
        } else if (outside[y * layer + x] === 0) {
          hole += 1;
          [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
        }
      }
    }
    expect(hole, 'the eye slit, a hole in the ink').toBeGreaterThanOrEqual(SLIT_PX);
    expect(right - left + 1, 'the slit is long').toBeGreaterThanOrEqual(SLIT_LONG * (bottom - top + 1));
    expect(plume / drawn, 'the share of the ink on the plume').toBeGreaterThanOrEqual(PLUME_SHARE);
    expect(plume / drawn, 'and the helm is there too').toBeLessThanOrEqual(1 - PLUME_SHARE);
    // the record says what the layer holds, and that nothing of it was generated
    expect(record.monochrome).toEqual({ ...record.monochrome, ink_px: drawn, slit_px: hole, generated: false });
  });

  it('favicon.ico holds the 16, 32 and 48 px pictures', () => {
    expect(there, `${SRC}/${RECORD}`).toBe(true);
    const e = byFile(ICO);
    const b = bytesOf(e.file);
    expect([sha(b), b.length]).toEqual([e.sha256, e.bytes]);
    const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
    expect([view.getUint16(0, true), view.getUint16(2, true), view.getUint16(4, true)]).toEqual([0, 1, ICO_SIDES.length]);
    const sides = ICO_SIDES.map((_, n) => [b[6 + 16 * n]!, b[7 + 16 * n]!]);
    expect(sides.sort((x, y) => x[0]! - y[0]!)).toEqual(ICO_SIDES.map((s) => [s, s]));
  });

  it('the kit ships the web\'s files byte for byte under icon/ and none of the stores\'; the register holds the part as a working picture, not approved', () => {
    expect(there, `${SRC}/${RECORD}`).toBe(true);
    const made = build(ROOT);
    const files = made.files as Map<string, Uint8Array>;
    const shipped = record.exports.filter((e) => e.ships !== undefined);
    expect(shipped.length).toBeGreaterThan(0);
    expect([...files.keys()].filter((f) => f.startsWith('icon/')).sort()).toEqual(shipped.map((e) => e.ships!).sort());
    for (const e of shipped) {
      expect(e.ships!.startsWith('icon/'), e.file).toBe(true);
      expect(Buffer.from(files.get(e.ships!)!).equals(bytesOf(e.file)), e.file).toBe(true);
    }
    // The stores' files stay beside the sources: the built site names none of them.
    for (const name of ['app-icon-1024.png', 'play-icon-512.png', 'adaptive-foreground-432.png', 'adaptive-background-432.png', 'adaptive-monochrome-432.png']) expect(byFile(name).ships, name).toBeUndefined();
    for (const name of ['icon-maskable-512.png', 'icon-maskable-192.png', 'icon-any-512.png', 'icon-any-192.png', 'apple-touch-icon.png', 'favicon-32.png', 'favicon-16.png', ICO]) expect(byFile(name).ships, name).toBe(`icon/${name}`);
    const parts = (made.register as { parts: { [name: string]: { file: string; size: [number, number]; status?: string; kind: string } } }).parts;
    const row = parts[record.part.name]!;
    expect(row, record.part.name).toBeDefined();
    expect([row.file, row.status, row.size]).toEqual([record.part.file, 'not approved', [512, 512]]);
    expect(shipped.map((e) => e.ships)).toContain(row.file);
    expect(made.faults).toEqual([]);
  });
});
