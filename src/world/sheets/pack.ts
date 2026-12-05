// What a pack is to the game: the JSON `npm run art` writes (pipeline/art/pack.mjs, PACK.md) and the
// frames it names. This file holds no picture and asks for none: the tests and the bots read it freely.
import type { FrameStand, WorldItem, WorldKind, WorldPainter, WorldSink } from '../../contracts/world';

/**
 * One frame of a sheet, as pack.json gives it. `lies` and `top` (FrameStand) stand on a frame whose part's
 * manifest says them, carried untouched by the packer; absent on every other frame.
 */
export interface FrameInfo extends Partial<FrameStand> {
  /** The index of its sheet in `sheets`. */
  readonly sheet: number;
  /** Its box in the sheet, in pixels (trimmed to its paint). */
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  /** The width and the height the frame stands for on the ground, in L. */
  readonly wL: number;
  readonly hL: number;
  /** Its anchor (the point that lies on the thing's place) as shares of the frame; outside 0 to 1 where the anchor lies off the paint. */
  readonly ax: number;
  readonly ay: number;
  /** The tool's untouched files it was made from (their sha256 under `originals`); absent on a frame made by code. */
  readonly from?: readonly string[];
}

export interface PackSheet { readonly file: string; readonly width: number; readonly height: number; readonly bytes: number; readonly sha256: string; /** The quality of a lossy file (an opaque floor); absent, the file is lossless. */ readonly lossy?: number; /** The sheet is one tile that joins itself (a frame "alone" with "repeat"): it is sampled as one repeating picture, so a pixel at the tile's edge is mixed with the far edge. `true`: along both axes. `'x'` or `'y'`: a run that repeats along that axis alone; at its other two sides it is held at its edge, so the far long side never mixes into the near one. */ readonly repeat?: boolean | 'x' | 'y' }

/**
 * The first sheet of a pack that is wider or taller than `side` pixels; null where every sheet fits. The loader
 * asks it with the device's own largest picture before it fetches a sheet (load.ts, deviceSide).
 */
export function overSide(json: Pick<PackJson, 'sheets'>, side: number): PackSheet | null {
  return json.sheets.find((s) => s.width > side || s.height > side) ?? null;
}

/** A part's size: `unitL` is the value of the setting its manifest names (a body's radius), absent for a size picked by hand. */
export interface PackPart { readonly sizeL: number; readonly unitL?: number; readonly setting?: string; readonly pxPerL: number }

/** A line of a manifest's `looks`: the frames of a kind, a look and a form, in named sets. */
export interface PackLook {
  readonly kind: WorldKind;
  readonly look: string;
  readonly form: string;
  readonly part: string;
  readonly sets: Readonly<Record<string, readonly string[]>>;
  /** Ticks of the rules a frame of a set is held; absent, the set's first frame stands. */
  readonly ticksPerFrame?: number;
  /** The pictures look to the left as painted (they are mirrored for a thing that looks to the right). */
  readonly faces?: 'left';
}

export interface PackJson {
  readonly pack: string;
  readonly packer: number;
  readonly format: 'webp' | 'png';
  readonly pxPerL: number;
  readonly sheets: readonly PackSheet[];
  readonly parts: Readonly<Record<string, PackPart>>;
  readonly frames: Readonly<Record<string, FrameInfo>>;
  readonly looks: readonly PackLook[];
  readonly sources: Readonly<Record<string, string>>;
  /** The mark: every original (the picture tool's file, kept untouched) a frame was made from, by its sha256. */
  readonly originals: Readonly<Record<string, string>>;
  /** What the sheets take once loaded: 4 bytes a pixel, no mipmaps. */
  readonly memoryBytes: number;
  /** The looks the pack holds back (pipeline/art/held.json): no painter stands for them, the scene lays its stand-in. */
  readonly held?: readonly PackHeld[];
}

/** A look held back from a pack, and why. */
export interface PackHeld {
  readonly kind: WorldKind;
  readonly look: string;
  readonly form: string;
  readonly part: string;
  readonly why: string;
}

/** Whether a pack holds a line back: its kind and look are held, for this form or for every form. */
export function heldBy(json: PackJson, kind: WorldKind, look: string, form: string): boolean {
  return (json.held ?? []).some((h) => h.kind === kind && h.look === look && (h.form === form || h.form === '*' || form === '*'));
}

/** The shape this reader knows (pipeline/art/pack.mjs, PACKER). */
export const PACKER = 1;

const frames = new Map<string, FrameInfo>();

/** Hold a pack's frames by name (`<part>/<frame>`). The loader calls it; a test may, with no picture at all. */
export function hold(json: PackJson): void {
  if (json.packer !== PACKER) throw new Error(`The pack ${json.pack} was made by packer ${json.packer}; this reader knows ${PACKER}. Run: npm run art`);
  for (const [name, f] of Object.entries(json.frames)) frames.set(name, f);
}

export function drop(json: PackJson): void {
  for (const name of Object.keys(json.frames)) frames.delete(name);
}

/** A frame's facts by its name, or null where no pack held has it. */
export function frameInfo(name: string): FrameInfo | null {
  return frames.get(name) ?? null;
}

/**
 * Lay one frame with its anchor on (x, y), at the size the pack says it stands for, times `scale`.
 * `mirror`: left to right, about the anchor. False where no pack held has the frame (nothing is laid).
 * Painters call this rather than `sink.picture`: the size in L and the anchor are the pack's, never a painter's.
 */
export function lay(sink: WorldSink, name: string, x: number, y: number, scale = 1, mirror = false, rot = 0, tint = 0xffffff, alpha = 1): boolean {
  const f = frames.get(name);
  if (!f) return false;
  sink.picture(name, x, y, (mirror ? -f.wL : f.wL) * scale, f.hL * scale, rot, tint, alpha, f.ax, f.ay);
  return true;
}

/** How much larger than painted a thing of radius `size` is drawn: 1 for a part whose size names no setting. */
export function scaleFor(part: PackPart | undefined, size: number): number {
  return part?.unitL && size > 0 ? size / part.unitL : 1;
}

/**
 * The plain painter of a manifest's look: the set `walk` (or the first set named), a frame held
 * `ticksPerFrame` ticks by `sink.now`, each thing a step apart by its id; scaled by the thing's radius over the
 * part's; mirrored by its facing. A part's own painter, registered by code (`paint` of src/world/index.ts),
 * stands in its place.
 */
export function lookPainter(look: PackLook, part: PackPart | undefined): WorldPainter {
  const set = look.sets.walk ?? Object.values(look.sets)[0] ?? [];
  const per = look.ticksPerFrame ?? 0;
  const left = look.faces === 'left';
  return (item: WorldItem, sink: WorldSink) => {
    if (!set.length) return;
    const i = per > 0 ? (Math.floor((sink.now ?? 0) / per) + item.id) % set.length : 0;
    lay(sink, set[i]!, item.x, item.y, scaleFor(part, item.size), (item.facing < 0) !== left);
  };
}
