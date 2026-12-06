// THE WALK OF EVERY BAKED OUTLINE FRAME, BY DISCOVERY (the lead's order of Dec 4, 2026, 10:32 PM MT: "A GUARD
// TEST BY DISCOVERY, no typed list. It walks every part under assets-src that has baked outline frames (the edge
// frames) and every pack frame named edge-*"). Nothing here names a part: what is walked is what is found.
//   - a PART is a folder of assets-src/; its CUT KEYS are the PNG files of its `keys/` folder; its BAKED OUTLINE
//     FRAMES are the PNG files of its `edge/` folder and every frame of its part.json named `edge-...`;
//   - a PACK is a folder of public/assets/ with a pack.json; its outline frames are the frames named
//     `<part>/edge-...`, read from the pack's own sheets at the frame's own box.
// TOLD APART BY NAME, never by measure: the knight's hurt outline and the named elites' gold rim are frames named
// `rim-...` (folders `rim/`); the hit's white shape is `flash-...`; the gold rim of an elite of this folder is no
// frame at all (regular.ts lays the flash's shape in the line's colour). None of them is walked.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readPng, type Picture } from './png';

/**
 * A pixel is PALE from this luminance of 255 on (the lead's order: "paler than luminance 96 of 255"; its own
 * measure of 10:22 PM MT counts so). A number of this guard, none of the game. For scale, by the plan's two
 * colours (game-plan/BALANCE-feel.md l.214, l.215): the dark edge stands near 21, the pale line near 230.
 */
export const PALE_FROM = 96;
/**
 * A pixel is OPAQUE over this clearness of 255. A PICK of this guard, MEASURED to be the lead's count: with it the
 * packs of main e72159e3 give the lead's 15 parts, 463 frames, 690,738 px, and the packs of main d45fe8dc its
 * 266,882 pale of 721,656 in 360 frames (at 128 and over they give 693,049 and 723,324).
 */
export const OPAQUE_OVER = 128;

/** Luminance of 255 in thousandths, whole numbers (Rec. 601 weights; a PICK: Rec. 709's give the same counts of the lead's two controls). */
const luminance1000 = (r: number, g: number, b: number): number => 299 * r + 587 * g + 114 * b;

export interface OutlineFrame {
  /** The part's folder name. */
  part: string;
  /** Where the frame lies: a file of assets-src/, or a pack and its frame's name. */
  at: string;
  /** Pixels laid at any clearness above none. */
  laid: number;
  /** Pixels laid opaque (OPAQUE_OVER). */
  opaque: number;
  /** Opaque pixels that are pale (PALE_FROM): the lead's measure. */
  pale: number;
  /** Laid pixels of any clearness that are pale: a faint pale line is a pale line. */
  paleLaid: number;
  /** Why the frame could not be read, where it could not. */
  unread?: string;
}

export interface SourcePart {
  part: string;
  /** How many cut keys the part holds (PNG files of keys/). */
  keys: number;
  frames: OutlineFrame[];
}

export interface PackPart {
  pack: string;
  part: string;
  /** Whether the part's folder of assets-src/ holds cut keys: a body of keys in the game. */
  keyed: boolean;
  frames: OutlineFrame[];
  /**
   * The pack says of the part `edge: 'baked'` (pack.json, parts.<part>.edge; the lead's ruling of Dec 6, 2026,
   * 12:49 AM MT): its outline is painted into its keys and it names no frame `edge-...`. What is laid of its
   * outline is then held at the source: its edge/ files by walkSource, and each baked key to its key and its
   * edge file, pixel for pixel, by baked.test.ts.
   */
  edgeInKeys: boolean;
}

function measure(part: string, at: string, pic: Picture, x: number, y: number, w: number, h: number): OutlineFrame {
  let laid = 0;
  let opaque = 0;
  let pale = 0;
  let paleLaid = 0;
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++) {
      const p = (row * pic.width + col) * 4;
      const a = pic.rgba[p + 3]!;
      if (a === 0) continue;
      laid++;
      const isPale = luminance1000(pic.rgba[p]!, pic.rgba[p + 1]!, pic.rgba[p + 2]!) >= PALE_FROM * 1000;
      if (isPale) paleLaid++;
      if (a > OPAQUE_OVER) {
        opaque++;
        if (isPale) pale++;
      }
    }
  }
  return { part, at, laid, opaque, pale, paleLaid };
}

const pngsOf = (dir: string): string[] => (existsSync(dir) && statSync(dir).isDirectory() ? readdirSync(dir).filter((n) => n.endsWith('.png')).sort() : []);

/** Every part of assets-src/ that holds cut keys or baked outline frames, each outline frame measured. */
export function walkSource(root: string): SourcePart[] {
  const src = join(root, 'assets-src');
  const parts: SourcePart[] = [];
  for (const part of readdirSync(src).sort()) {
    const dir = join(src, part);
    if (!statSync(dir).isDirectory()) continue;
    const files = new Set(pngsOf(join(dir, 'edge')).map((n) => `edge/${n}`));
    const partJson = join(dir, 'part.json');
    if (existsSync(partJson)) {
      const frames = (JSON.parse(readFileSync(partJson, 'utf8')) as { frames?: { name?: string; file?: string }[] }).frames ?? [];
      for (const f of frames) if (typeof f.name === 'string' && f.name.startsWith('edge-') && typeof f.file === 'string') files.add(f.file);
    }
    const keys = pngsOf(join(dir, 'keys')).length;
    if (keys === 0 && files.size === 0) continue;
    const frames: OutlineFrame[] = [];
    for (const file of [...files].sort()) {
      const at = `assets-src/${part}/${file}`;
      try {
        const pic = readPng(join(dir, file));
        frames.push(measure(part, at, pic, 0, 0, pic.width, pic.height));
      } catch (e) {
        frames.push({ part, at, laid: 0, opaque: 0, pale: 0, paleLaid: 0, unread: String((e as Error).message) });
      }
    }
    parts.push({ part, keys, frames });
  }
  return parts;
}

// A sheet of a pack as raw pixels. A WebP is decoded by python3 with Pillow, the machine's own pair that writes
// the packs (pipeline/art/lib/webp.mjs; kit/PROGRESS.md, Pinned versions); a PNG by this folder's reader.
const DECODE = "import sys\nfrom PIL import Image\nim = Image.open(sys.argv[1]).convert('RGBA')\nsys.stdout.buffer.write(im.width.to_bytes(4, 'big') + im.height.to_bytes(4, 'big') + im.tobytes())\n";

/** Whether this machine can read a WebP sheet. */
export function sheetReader(): { ok: boolean; why: string } {
  const r = spawnSync('python3', ['-c', "from PIL import features\nimport sys\nsys.exit(0 if features.check('webp') else 1)"], { encoding: 'utf8' });
  return r.status === 0 ? { ok: true, why: '' } : { ok: false, why: 'python3 with a Pillow that reads WebP is not on this machine' };
}

function readSheet(path: string): Picture {
  if (path.endsWith('.png')) return readPng(path);
  const r = spawnSync('python3', ['-c', DECODE, path], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`${path}: not decoded (${String(r.stderr).trim().split('\n').pop() ?? 'no word'})`);
  const out = r.stdout as Buffer;
  const width = out.readUInt32BE(0);
  const height = out.readUInt32BE(4);
  return { width, height, rgba: new Uint8Array(out.buffer, out.byteOffset + 8, width * height * 4) };
}

interface PackFile {
  sheets?: { file: string }[];
  parts?: Record<string, unknown> | string[];
  frames?: Record<string, { sheet: number; x?: number; y?: number; w?: number; h?: number }>;
}

/** Every part of every pack of public/assets/ that holds cut keys in assets-src/ or a frame named edge-..., each such frame measured. */
export function walkPacks(root: string): PackPart[] {
  const dir = join(root, 'public', 'assets');
  const out: PackPart[] = [];
  if (!existsSync(dir)) return out;
  for (const pack of readdirSync(dir).sort()) {
    const file = join(dir, pack, 'pack.json');
    if (!existsSync(file)) continue;
    const json = JSON.parse(readFileSync(file, 'utf8')) as PackFile;
    const frames = json.frames ?? {};
    const named = new Set<string>(Array.isArray(json.parts) ? json.parts : Object.keys(json.parts ?? {}));
    const byPart = new Map<string, string[]>();
    for (const name of Object.keys(frames)) {
      const cut = name.indexOf('/');
      if (cut < 0) continue;
      const part = name.slice(0, cut);
      named.add(part);
      if (name.slice(cut + 1).startsWith('edge-')) byPart.set(part, [...(byPart.get(part) ?? []), name]);
    }
    const sheets = new Map<number, Picture>();
    for (const part of [...named].sort()) {
      const keyed = pngsOf(join(root, 'assets-src', part, 'keys')).length > 0;
      const names = (byPart.get(part) ?? []).sort();
      if (!keyed && names.length === 0) continue;
      const measured: OutlineFrame[] = [];
      for (const name of names) {
        const f = frames[name]!;
        const at = `public/assets/${pack}: ${name}`;
        try {
          if (f.x === undefined || f.y === undefined || f.w === undefined || f.h === undefined) throw new Error('the frame has no box on its sheet');
          let sheet = sheets.get(f.sheet);
          if (sheet === undefined) {
            sheet = readSheet(join(dir, pack, json.sheets![f.sheet]!.file));
            sheets.set(f.sheet, sheet);
          }
          measured.push(measure(part, at, sheet, f.x, f.y, f.w, f.h));
        } catch (e) {
          measured.push({ part, at, laid: 0, opaque: 0, pale: 0, paleLaid: 0, unread: String((e as Error).message) });
        }
      }
      const said = Array.isArray(json.parts) ? undefined : (json.parts?.[part] as { edge?: unknown } | undefined)?.edge;
      out.push({ pack, part, keyed, frames: measured, edgeInKeys: said === 'baked' });
    }
  }
  return out;
}

/** The sums of a walk, for a record's one line. */
export function sumOf(parts: readonly { frames: OutlineFrame[] }[]): { parts: number; frames: number; laid: number; opaque: number; pale: number; paleLaid: number; framesWithPale: number } {
  const withFrames = parts.filter((p) => p.frames.length > 0);
  const all = withFrames.flatMap((p) => p.frames);
  const sum = (of: (f: OutlineFrame) => number): number => all.reduce((a, f) => a + of(f), 0);
  return { parts: withFrames.length, frames: all.length, laid: sum((f) => f.laid), opaque: sum((f) => f.opaque), pale: sum((f) => f.pale), paleLaid: sum((f) => f.paleLaid), framesWithPale: all.filter((f) => f.paleLaid > 0).length };
}
