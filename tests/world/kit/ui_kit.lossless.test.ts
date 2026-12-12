// KIT 108: THE PICTURES THE KIT LETS GO SHIP AS LOSSLESS WEBP (way B of the kit builder's read of Dec 7, 2026,
// 1:28 PM MT; the lead's ruling of 1:33 PM MT: "B: YES, AFTER A, as a second sha over A that can wait a round by
// itself"). A picture held for the menus or for a screen over a land is let go when a land is loaded, and what stays
// of it is its file as fetched (the ledger of picture memory, src/app/doorways/picture-memory.mjs: the kept bytes
// of the let-go files). So the fewer bytes such a file has, the lower the peak beside a land. The same pixels as
// lossless WebP are fewer bytes than as PNG; nothing a player sees changes: every pixel is held equal here.
// WHAT STAYS PNG, each with its reason: `LEFT_AS_PNG` of pipeline/art/ui_kit.mjs (the app's icon that the page's
// manifest names by its path) and every picture of a run, which is never let go and whose file's bytes count nowhere.
// WHAT IS NOT TOUCHED: a picture let go that the kit holds as a WebP already (the record's own file, a painting):
// it ships as before, byte for byte.
// The files are made by pipeline/art/ui_kit.lossless.mjs (Pillow, lossless, exact) into assets-src/ui-kit/lossless/
// and shipped byte for byte; that script's --check decodes every one again and holds it px for px to its PNG.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const READS_MS = 60_000;

const { HOLDS, ROOT, SRC, build } = kitScript;
/** The new names of the script, read loosely so that this file says what is missing where they are. */
const LOSSLESS = (kitScript as unknown as { LOSSLESS?: string }).LOSSLESS;
const LEFT_AS_PNG = (kitScript as unknown as { LEFT_AS_PNG?: Record<string, string> }).LEFT_AS_PNG ?? {};
type Made = { files: Map<string, Uint8Array>; asCut?: Map<string, Uint8Array>; whole?: Map<string, Uint8Array>; register: { parts: Record<string, { file?: string; size?: [number, number] }> }; faults: string[] };
const made = build(ROOT) as unknown as Made;
const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as { sheets: { file: string; bytes: number; sha256: string; hold?: string }[] };
const [, OVER, MENUS] = HOLDS as [string, string, string];
const letGo = pack.sheets.filter((s) => s.hold === MENUS || s.hold === OVER);
/** The kit as cut, with the step left out: what was a PNG there, and what was a WebP already. */
const plain = build(ROOT, { lossless: false }) as unknown as Made;
const plainPack = JSON.parse(Buffer.from(plain.files.get('pack.json')!).toString('utf8')) as typeof pack;
const plainLetGo = plainPack.sheets.filter((s) => s.hold === MENUS || s.hold === OVER);
const asWebp = (file: string) => file.replace(/\.png$/, '.webp');
/** The files that ship as the lossless WebP of a PNG the kit cuts. */
const turned = plainLetGo.filter((s) => s.file.endsWith('.png') && !(s.file in LEFT_AS_PNG)).map((s) => asWebp(s.file)).sort();
const isPng = (b: Uint8Array) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
/** A lossless WebP by its header: RIFF....WEBPVP8L. */
const isLosslessWebp = (b: Uint8Array) => Buffer.from(b.subarray(0, 4)).toString('latin1') === 'RIFF' && Buffer.from(b.subarray(8, 16)).toString('latin1') === 'WEBPVP8L';

describe('the pictures the kit lets go ship as lossless WebP (KIT 108)', { timeout: READS_MS }, () => {
  it('builds with no fault', () => {
    expect(made.faults).toEqual([]);
  });

  it('no picture held for the menus or for a screen over a land ships as PNG, but the ones the script names with a reason', () => {
    expect(letGo.length).toBeGreaterThan(0);
    const png = letGo.filter((s) => isPng(made.files.get(s.file)!)).map((s) => s.file).sort();
    expect(png).toEqual(Object.keys(LEFT_AS_PNG).sort());
    for (const why of Object.values(LEFT_AS_PNG)) expect(why.length).toBeGreaterThan(0);
  });

  it('every PNG the kit cuts for them is a lossless WebP by its header and by its name; a WebP of the kit\'s own ships as before; no row names a file that does not ship', () => {
    expect(turned.length).toBeGreaterThan(0);
    for (const file of turned) {
      expect(made.files.has(file), file).toBe(true);
      expect(isLosslessWebp(made.files.get(file)!), file).toBe(true);
      expect(letGo.some((s) => s.file === file), file).toBe(true);
    }
    for (const s of plainLetGo) if (!s.file.endsWith('.png')) expect(Buffer.from(made.files.get(s.file)!).equals(Buffer.from(plain.files.get(s.file)!)), s.file).toBe(true);
    expect(letGo.map((s) => s.file).sort()).toEqual(plainLetGo.map((s) => (s.file in LEFT_AS_PNG ? s.file : asWebp(s.file))).sort());
    const walk = (v: unknown, at: string): void => {
      if (typeof v === 'string') { if (/^(kit|icon)\/[^ ]+\.(png|webp)$/.test(v)) expect(made.files.has(v), `${at}: ${v}`).toBe(true); }
      else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
      else if (v !== null && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'from' && k !== 'of') walk(x, `${at}.${k}`);
    };
    walk(made.register.parts, 'parts');
  });

  it('the index names each with the PNG it was made of, as the kit cuts it today, and with the bytes that ship; each is fewer bytes than its PNG', () => {
    expect(typeof LOSSLESS).toBe('string');
    const index = (JSON.parse(readFileSync(join(ROOT, SRC, LOSSLESS!), 'utf8')) as { files: Record<string, { ships: string; from_sha256: string; from_bytes: number; sha256: string; bytes: number; size: [number, number] }> }).files;
    expect(Object.values(index).map((r) => r.ships).sort()).toEqual(turned);
    expect(Object.keys(index).map(asWebp).sort()).toEqual(turned);
    expect(made.asCut).toBeInstanceOf(Map);
    for (const [was, row] of Object.entries(index)) {
      const cut = made.asCut!.get(row.ships);
      expect(cut, was).toBeDefined();
      expect(isPng(cut!), was).toBe(true);
      expect(kitScript.sha256(Buffer.from(cut!)), was).toBe(row.from_sha256);
      expect(cut!.length, was).toBe(row.from_bytes);
      const sheet = pack.sheets.find((s) => s.file === row.ships)!;
      // KIT 181. A picture written as the strips of its band ships as its pack (the step after this one, STRIPS of
      // the script): the WebP this index holds is the file as it shipped whole (`made.whole`), of which the pack is made.
      const packed = made.whole?.get(row.ships);
      expect(packed === undefined ? [sheet.sha256, sheet.bytes] : [kitScript.sha256(Buffer.from(packed)), packed.length], was).toEqual([row.sha256, row.bytes]);
      expect(row.bytes, was).toBeLessThan(row.from_bytes);
      const png = decodePng(Buffer.from(cut!), was) as { width: number; height: number };
      expect([png.width, png.height], was).toEqual(row.size);
    }
  });

  it('every pixel is the one of the PNG: the script\'s own check decodes each WebP again and holds it px for px', async () => {
    const script = (await import('../../../pipeline/art/ui_kit.lossless.mjs' as string)) as { checkLossless: (root: string) => { faults: string[]; files: number } };
    const said = script.checkLossless(ROOT);
    expect(said.faults).toEqual([]);
    expect(said.files).toBe(turned.length);
  });

  it('nothing else of the register moves: with the step left out every row is the same but the names of the files', () => {
    const renamed = new Map([...(made.asCut ?? new Map<string, Uint8Array>()).keys()].map((ships) => [ships.replace(/\.webp$/, '.png'), ships]));
    const swap = (v: unknown): unknown => (typeof v === 'string' ? renamed.get(v) ?? v : Array.isArray(v) ? v.map(swap) : v !== null && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v);
    // KIT 181. But `strips` on the rows whose file ships as a pack (the step after this one; tests/world/kit/ui_kit.page_strips.test.ts holds it).
    const lessStrips = Object.fromEntries(Object.entries(made.register.parts as Record<string, { file?: string; strips?: unknown }>).map(([name, row]) => {
      if (!(row.file !== undefined && made.whole?.has(row.file))) return [name, row];
      const { strips: _strips, ...rest } = row;
      return [name, rest];
    }));
    expect(swap(plain.register.parts)).toEqual(lessStrips);
    expect([...plain.files.keys()].map((f) => renamed.get(f) ?? f).sort()).toEqual([...made.files.keys()].sort());
    for (const [was, ships] of renamed) expect(Buffer.from(plain.files.get(was)!).equals(Buffer.from(made.asCut!.get(ships)!)), was).toBe(true);
  });
});
