// WHAT THE PACK HOLDS OF A PAINTED PART (the keeper's LOT RU of Dec 12, 2026, 1:08 AM MT, (2): "where no test of
// main holds what is painted (the keys' count, the frames, the sizes, the names in the pack), a test each inside
// your own tests' folder"). No test of tests/world/rider/ read a pack as it is committed: the tests of a part held
// its part.json and its pictures, and the pack was the sheets' builder's to hold. This file is the one reader the
// tests `pack-*.test.ts` of this folder share: it reads a part's part.json, the pictures of its folder and the
// pack.json the part names, as they lie in the tree, and says each thing that does not agree, in words.
// It reads; it writes nothing, runs no packer and decodes no picture. `clausesOf` at its foot makes the tests.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

export const ROOT = join(__dirname, '..', '..', '..');
/** The folder of the parts' sources and the folder of the packs, as the packer names them (pipeline/art/PACK.md). */
const SOURCES = 'assets-src';
const PACKS = 'public/assets';
/** The folder of a part's cut keys, and the kind of file a key is. */
const KEYS = 'keys';
const PNG = '.png';
/** The folders of the pictures a script makes from a key, one a key, under the key's own name (the parts' derive scripts). */
const MADE = ['edge', 'flash', 'baked', 'rim'] as const;
/** One pixel of a sheet: a frame's box may stand that far from its size in L, the packer cutting on whole pixels. */
const ONE_PX = 1;
/** The last figure the pack writes of a size in L (six after the point): a unit of the file, not of the game. */
const WRITTEN = 1e-6;

export interface PartFrame { name: string; file: string; from?: string | string[]; of?: string[] }
export interface Look { kind: string; look: string; form: string; part?: string; sets: Record<string, string[]> }
export interface PartFile { part: string; pack: string; size: { px: number; L: number; closer?: string }; edge?: string; frames: PartFrame[]; looks?: Look[] }
export interface PackFrame { sheet: number; x: number; y: number; w: number; h: number; wL: number; hL: number; from?: string[] }
export interface PackFile {
  pack: string;
  parts: Record<string, { sizeL: number; pxPerL: number; closer?: string; edge?: string }>;
  sheets: { width: number; height: number }[];
  frames: Record<string, PackFrame>;
  looks: Look[];
  sources: Record<string, string>;
}

const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');
/** A part's folder under the sources, by the folder's name. */
export const folderOf = (folder: string): string => `${SOURCES}/${folder}`;
/** A part's part.json, by its folder's name. */
export const partOf = (folder: string): PartFile => json<PartFile>(`${folderOf(folder)}/part.json`);
/** A pack as it is committed, by its name. */
export const packOf = (name: string): PackFile => json<PackFile>(`${PACKS}/${name}/pack.json`);
/** The pictures under a part's keys/, as a frame names a file: `keys/<name>.png`, sorted. */
export const keysUnder = (folder: string): string[] => {
  const at = join(ROOT, folderOf(folder), KEYS);
  return existsSync(at) ? readdirSync(at).filter((f) => f.endsWith(PNG)).map((f) => `${KEYS}/${f}`).sort() : [];
};
/** The key a frame is of: the first picture it is made of where it is made of two, else its own file. */
const keyOf = (f: PartFrame): string => f.of?.[0] ?? f.file;
/** The frames of a part that are a key (and no edge, rim or other picture made from one). */
export const keyFrames = (part: PartFile): PartFrame[] => part.frames.filter((f) => keyOf(f).startsWith(`${KEYS}/`));
/** The names of a part's frames as the pack holds them under the part's name, sorted. */
export const namesInPack = (part: PartFile, pack: PackFile): string[] =>
  Object.keys(pack.frames).filter((k) => k.startsWith(`${part.part}/`)).map((k) => k.slice(part.part.length + 1)).sort();

/** THE SIZE: the pack has a row of the part, and the row gives the part's own size in L and its own words. */
export const sizeFaults = (part: PartFile, pack: PackFile): string[] => {
  const row = pack.parts[part.part];
  if (row === undefined) return [`the pack ${pack.pack} has no row of the part ${part.part}`];
  const out: string[] = [];
  if (pack.pack !== part.pack) out.push(`the part names the pack ${part.pack}, the pack is ${pack.pack}`);
  if (row.sizeL !== part.size.L) out.push(`the pack gives ${part.part} ${row.sizeL} L, its part.json ${part.size.L} L`);
  if (row.closer !== part.size.closer) out.push(`the pack's closer cut is ${String(row.closer)}, the part's ${String(part.size.closer)}`);
  if (row.edge !== part.edge) out.push(`the pack's word of the edge is ${String(row.edge)}, the part's ${String(part.edge)}`);
  return out;
};

/** THE NAMES: the pack holds every frame the part names, and no frame under the part's name that it does not name. */
export const nameFaults = (part: PartFile, pack: PackFile): string[] => {
  const named = part.frames.map((f) => f.name);
  const held = new Set(namesInPack(part, pack));
  const out = named.filter((n) => !held.has(n)).map((n) => `the pack does not hold ${part.part}/${n}`);
  const names = new Set(named);
  for (const n of held) if (!names.has(n)) out.push(`the pack holds ${part.part}/${n}, which the part does not name`);
  if (names.size !== named.length) out.push(`the part names a frame twice`);
  return out;
};

/** THE KEYS' COUNT: every picture under keys/ is the key of one frame, and every frame of a key has its picture there. */
export const keyFaults = (folder: string, part: PartFile): string[] => {
  const lying = keysUnder(folder);
  const framed = keyFrames(part).map(keyOf).sort();
  const out = lying.filter((k) => !framed.includes(k)).map((k) => `${k} lies in the folder and is the key of no frame`);
  for (const k of framed) if (!lying.includes(k)) out.push(`a frame is of ${k}, which does not lie in the folder`);
  if (new Set(framed).size !== framed.length) out.push('two frames are of one key');
  return out;
};

/** THE FRAMES' ORIGINALS: each frame in the pack comes from the original its part names, and from no other. */
export const fromFaults = (folder: string, part: PartFile, pack: PackFile): string[] => {
  const out: string[] = [];
  for (const f of part.frames) {
    const held = pack.frames[`${part.part}/${f.name}`];
    if (held === undefined) continue;
    const wanted = (f.from === undefined ? [] : typeof f.from === 'string' ? [f.from] : f.from).map((o) => `${folderOf(folder)}/${o}`);
    if (JSON.stringify(held.from ?? []) !== JSON.stringify(wanted)) out.push(`${f.name}: the pack says it comes from ${JSON.stringify(held.from ?? [])}, the part ${JSON.stringify(wanted)}`);
    for (const o of wanted) if (!existsSync(join(ROOT, o))) out.push(`${f.name}: its original ${o} does not lie in the tree`);
  }
  return out;
};

/** THE PICTURES: the pack was made of the pictures as they lie: each frame's file is a source of it by its sha256. */
export const sourceFaults = (folder: string, part: PartFile, pack: PackFile): string[] => {
  const out: string[] = [];
  for (const f of part.frames) {
    const file = `${folderOf(folder)}/${f.file}`;
    if (!existsSync(join(ROOT, file))) { out.push(`${f.name}: ${file} does not lie in the tree`); continue; }
    const was = pack.sources[file];
    if (was === undefined) out.push(`${f.name}: ${file} is no source of the pack`);
    else if (was !== sha(file)) out.push(`${f.name}: ${file} is not the picture the pack was made of`);
  }
  return out;
};

/** THE FRAMES' SIZES: each frame lies whole on its sheet, and its box is its size in L at the part's pixels a L. */
export const boxFaults = (part: PartFile, pack: PackFile): string[] => {
  const row = pack.parts[part.part];
  if (row === undefined) return [];
  const out: string[] = [];
  const far = ONE_PX / row.pxPerL + WRITTEN;
  for (const f of part.frames) {
    const b = pack.frames[`${part.part}/${f.name}`];
    if (b === undefined) continue;
    const sheet = pack.sheets[b.sheet];
    if (sheet === undefined || b.w <= 0 || b.h <= 0 || b.x < 0 || b.y < 0 || b.x + b.w > sheet.width || b.y + b.h > sheet.height) { out.push(`${f.name}: its box does not lie whole on its sheet`); continue; }
    if (Math.abs(b.w / row.pxPerL - b.wL) > far || Math.abs(b.h / row.pxPerL - b.hL) > far) out.push(`${f.name}: its box of ${b.w} by ${b.h} px is not ${b.wL} by ${b.hL} L at the part's pixels a L`);
  }
  return out;
};

/**
 * THE SETS (the sweep of the painter's folder, LOT RU (3)): the pack holds each look of the part once, with the
 * part's own sets, name for name and key for key; every set plays frames the part names; every key of a part that
 * has a look is played by some set. A part laid by a rig names no look, and the pack holds none of it.
 */
export const lookFaults = (part: PartFile, pack: PackFile): string[] => {
  const looks = part.looks ?? [];
  const held = pack.looks.filter((l) => l.part === part.part);
  const names = new Set(part.frames.map((f) => f.name));
  const played = new Set<string>();
  const out: string[] = [];
  if (held.length !== looks.length) out.push(`the pack holds ${held.length} looks of ${part.part}, the part names ${looks.length}`);
  for (const l of looks) {
    const same = held.filter((h) => h.kind === l.kind && h.look === l.look && h.form === l.form);
    if (same.length !== 1) { out.push(`the pack holds the look ${l.look} (${l.form}) of the part ${same.length} times`); continue; }
    const theirs = same[0]!.sets;
    if (Object.keys(theirs).sort().join() !== Object.keys(l.sets).sort().join()) out.push(`${l.look} (${l.form}): the pack's sets are not the part's by name`);
    for (const [set, keys] of Object.entries(l.sets)) {
      if ((theirs[set] ?? []).join() !== keys.map((k) => `${part.part}/${k}`).join()) out.push(`${l.look} (${l.form}): the set ${set} in the pack is not the part's, key for key`);
      for (const k of keys) { played.add(k); if (!names.has(k)) out.push(`${l.look} (${l.form}): the set ${set} plays ${k}, which is no frame of the part`); }
    }
  }
  if (looks.length > 0) for (const f of keyFrames(part)) if (!played.has(f.name)) out.push(`${f.name} is a key no set of a look plays`);
  return out;
};

/** THE PICTURES MADE FROM A KEY (the same sweep): under edge/, flash/, baked/ and rim/ every picture is of a key, by the key's own name. */
export const madeFaults = (folder: string): string[] => {
  const keys = new Set(keysUnder(folder).map((k) => k.slice(KEYS.length + 1)));
  const out: string[] = [];
  for (const sub of MADE) {
    const at = join(ROOT, folderOf(folder), sub);
    if (!existsSync(at)) continue;
    for (const f of readdirSync(at).filter((x) => x.endsWith(PNG)).sort()) if (!keys.has(f)) out.push(`${sub}/${f} is of no key of the part`);
  }
  return out;
};

/** A copy of a pack that a test may spoil, so that the readers above are shown to say a fault where one is made. */
export const copyOf = (pack: PackFile): PackFile => JSON.parse(JSON.stringify(pack)) as PackFile;

/**
 * THE CLAUSES of a group of parts, one test a clause, made for each folder: the size, the names, the keys' count,
 * the originals, the pictures, the boxes, the sets, the pictures made from a key, and the reader shown not blind
 * on a spoiled copy of the pack.
 */
export const clausesOf = (folders: readonly string[]): void => {
  describe.each([...folders])('%s: its part as the committed pack holds it', (folder) => {
    const part = partOf(folder);
    const pack = packOf(part.pack);

    it('is a part of the pack it names, at its own size in L, with its own words of the closer cut and the edge', () => {
      expect(sizeFaults(part, pack)).toEqual([]);
    });

    it('has every frame it names in the pack, and the pack holds no frame under its name that it does not name', () => {
      expect(nameFaults(part, pack)).toEqual([]);
      expect(namesInPack(part, pack)).toHaveLength(part.frames.length);
    });

    it('has as many keys as pictures lie under keys/: each picture there the key of one frame, each such frame with its picture', () => {
      expect(keyFaults(folder, part)).toEqual([]);
      expect(keyFrames(part)).toHaveLength(keysUnder(folder).length);
      expect(keysUnder(folder).length).toBeGreaterThan(0);
    });

    it('has each frame in the pack from the original its part names, and that original lies in the tree', () => {
      expect(fromFaults(folder, part, pack)).toEqual([]);
    });

    it('is in the pack as it is painted now: each frame\'s picture is a source of the pack by its sha256', () => {
      expect(sourceFaults(folder, part, pack)).toEqual([]);
    });

    it('has each frame whole on its sheet, its box its size in L at the part\'s pixels a L within one pixel', () => {
      expect(boxFaults(part, pack)).toEqual([]);
    });

    it('plays in the pack the sets its part names, name for name and key for key, every key of a part with a look in some set; a part laid by a rig has no look there', () => {
      expect(lookFaults(part, pack)).toEqual([]);
    });

    it('holds under edge/, flash/, baked/ and rim/ no picture that is of no key of the part', () => {
      expect(madeFaults(folder)).toEqual([]);
    });

    it('is read by a reader that is not blind: a frame taken out, a frame put in, another size, another original, another picture, a narrower box, a key lost, a set cut short and a look put in are each said', () => {
      const first = part.frames[0]!;
      const at = `${part.part}/${first.name}`;
      const gone = copyOf(pack); delete gone.frames[at];
      expect(nameFaults(part, gone)).toHaveLength(1);
      const more = copyOf(pack); more.frames[`${part.part}/${first.name} again`] = more.frames[at]!;
      expect(nameFaults(part, more)).toHaveLength(1);
      const sized = copyOf(pack); sized.parts[part.part]!.sizeL += sized.parts[part.part]!.sizeL;
      expect(sizeFaults(part, sized)).toHaveLength(1);
      const other = copyOf(pack); other.frames[at]!.from = [];
      expect(fromFaults(folder, part, other)).toHaveLength(1);
      const repainted = copyOf(pack);
      for (const file of Object.keys(repainted.sources)) if (file.endsWith(`/${first.file}`)) repainted.sources[file] = '';
      expect(sourceFaults(folder, part, repainted).length).toBeGreaterThan(0);
      const narrow = copyOf(pack); narrow.frames[at]!.w -= narrow.frames[at]!.w / 2;
      expect(boxFaults(part, narrow)).toHaveLength(1);
      const lost = { ...part, frames: part.frames.filter((f) => f !== keyFrames(part)[0]) };
      expect(keyFaults(folder, lost)).toHaveLength(1);
      const unplayed = copyOf(pack);
      for (const look of unplayed.looks.filter((l) => l.part === part.part)) for (const keys of Object.values(look.sets)) keys.pop();
      expect(lookFaults(part, unplayed).length).toBe((part.looks ?? []).reduce((n, l) => n + Object.keys(l.sets).length, 0));
      const stray = copyOf(pack); stray.looks.push({ kind: '', look: '', form: '', part: part.part, sets: {} });
      expect(lookFaults(part, stray)).toHaveLength(1);
    });
  });
};
