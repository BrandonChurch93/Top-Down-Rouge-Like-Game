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
  /**
   * True where the frame's part says `"edge": "baked"` (PackPart.edge): its dark edge is painted into the
   * picture, and no frame `edge-...` stands beside it. Said by `frameInfo`, never written on a frame of
   * pack.json; absent on every frame of a part that says nothing.
   */
  readonly baked?: boolean;
}

export interface PackSheet { readonly file: string; readonly width: number; readonly height: number; readonly bytes: number; readonly sha256: string; /** The quality of a lossy file (an opaque floor); absent, the file is lossless. */ readonly lossy?: number; /** The sheet is one tile that joins itself (a frame "alone" with "repeat"): it is sampled as one repeating picture, so a pixel at the tile's edge is mixed with the far edge. `true`: along both axes. `'x'` or `'y'`: a run that repeats along that axis alone; at its other two sides it is held at its edge, so the far long side never mixes into the near one. */ readonly repeat?: boolean | 'x' | 'y'; /** The group the sheet belongs to (PackJson.groups): a sheet with no such word is of the pack's base, loaded whenever the pack is. */ readonly group?: string }

/**
 * The first sheet of a pack that is wider or taller than `side` pixels; null where every sheet fits. The loader
 * asks it with the device's own largest picture before it fetches a sheet (load.ts, deviceSide).
 */
export function overSide(json: Pick<PackJson, 'sheets'>, side: number): PackSheet | null {
  return json.sheets.find((s) => s.width > side || s.height > side) ?? null;
}

/** A part's size: `unitL` is the value of the setting its manifest names (a body's radius), absent for a size picked by hand. */
export interface PackPart {
  readonly sizeL: number;
  readonly unitL?: number;
  readonly setting?: string;
  readonly pxPerL: number;
  /**
   * `'baked'`: the dark edge of the part's bodies is painted into their keys, and the part has no frame
   * `edge-...` (the lead's ruling of Dec 6, 2026, 12:49 AM MT; PACK.md, The manifest, `edge`). Absent: the
   * edge, where the part has one, is a frame of its own, as before the word.
   */
  readonly edge?: 'baked';
  /**
   * THE WORD OF THE CLOSER CUT (PACK.md, The closer view): the name of the start of the view the part was cut
   * for (`field_zoom_start`), where its manifest says `size.closer`. Its `pxPerL` is then the pack's over that
   * setting's value. Or the name of the LIST of the starts a ride may begin at (`field_zoom_start_choices`):
   * its `pxPerL` is then the pack's over the least row of the list (the five status marks). Absent: cut for
   * the view at 1.00, as before the word. A frame's size on the ground (`wL`, `hL`) is the same either way.
   */
  readonly closer?: string;
}

/** A line of a manifest's `looks`: the frames of a kind, a look and a form, in named sets. */
export interface PackLook {
  readonly kind: WorldKind;
  readonly look: string;
  readonly form: string;
  readonly part: string;
  readonly sets: Readonly<Record<string, readonly string[]>>;
  /** Ticks of the rules a frame of a set is held; absent, the set's first frame stands. */
  readonly ticksPerFrame?: number;
  /**
   * Which picture of its body's Bestiary entry the look is, from 2 (src/contracts/world.ts, an item's
   * `picture`: 2 is a regular's tougher form). Absent: 1, the body's first picture. A further picture is a
   * part of its own, so a group of its own (PACK.md, The groups).
   */
  readonly picture?: number;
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
  /**
   * The groups of the pack, by name (PACK.md, The groups): the parts whose frames lie on sheets of their own,
   * loaded for the levels that show them and for no other. Absent, the pack is one whole.
   */
  readonly groups?: Readonly<Record<string, PackGroup>>;
}

/**
 * A group of a pack: its parts, its sheets by their index in `sheets`, and what they take once loaded.
 * `weapons`: on a group of the shared pack alone (src/world/effects/held-by.json, the effects painter's table), the ids of the weapons
 * whose holding draws the group's parts.
 */
export interface PackGroup { readonly parts: readonly string[]; readonly sheets: readonly number[]; readonly memoryBytes: number; readonly weapons?: readonly string[] }

/** The groups a weapon's holding draws, in the pack's order of its groups; none where no group names the weapon. */
export function groupsOfWeapon(json: Pick<PackJson, 'groups'>, weapon: string): string[] {
  return Object.entries(json.groups ?? {}).filter(([, g]) => g.weapons?.includes(weapon) === true).map(([name]) => name);
}

/** The group a part's frames lie in; null for a part of the pack's base. */
export function groupOfPart(json: Pick<PackJson, 'groups'>, part: string): string | null {
  for (const [name, g] of Object.entries(json.groups ?? {})) if (g.parts.includes(part)) return name;
  return null;
}

/** The word of a form's own keys where a look comes in several forms from one part (see groupOfLine). */
const OWN_FORM = 'regular';

/**
 * The group a painter's line draws from; null for a line of the pack's base (it stands with the pack).
 * The line's kind, look and form are sought in the pack's `looks`: the row of that very form names the part,
 * and the part its group. A form the pack names no row for wears the keys of the look's `regular` row, or of
 * its first row where it has no such form.
 * PICK (src/world/bodies/index.ts l.14 to l.17, after work/SAMPLE-MAP.md l.41 and l.43: the Boar Raider comes
 * as `regular`, as `event` and as a boss's `helper`, "one body, one painter", from the regular's part; its
 * `elite` is "the same body from its elite part"). tests/world/sheets/groups.test.ts holds every line the
 * bodies' folders name to the part its row says. To undo: a painter names its part in `paint`.
 */
export function groupOfLine(json: Pick<PackJson, 'groups' | 'looks'>, kind: WorldKind, look: string, form: string): string | null {
  if (!json.groups) return null;
  const rows = json.looks.filter((l) => l.kind === kind && l.look === look);
  const row = rows.find((l) => l.form === form) ?? rows.find((l) => l.form === OWN_FORM) ?? rows[0];
  return row ? groupOfPart(json, row.part) : null;
}

/** Whether a sheet stands for a list of groups: a sheet of the base always, a group's where the list names it. `null`: every sheet. */
function sheetStands(json: Pick<PackJson, 'sheets'>, sheet: number, groups: readonly string[] | null): boolean {
  if (groups === null) return true;
  const group = json.sheets[sheet]?.group;
  return group === undefined || groups.includes(group);
}

/** The names of the frames that lie on the sheets of one group. */
export function framesOfGroup(json: Pick<PackJson, 'sheets' | 'frames'>, group: string): string[] {
  return Object.entries(json.frames).filter(([, f]) => json.sheets[f.sheet]?.group === group).map(([name]) => name);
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

/**
 * Hold a pack's frames by name (`<part>/<frame>`). The loader calls it; a test may, with no picture at all.
 * `groups`: the groups whose sheets stand; the frames of every other group are not held (a frame is known
 * here only while its sheet can be drawn). Absent or null: every frame of the pack, as before the groups.
 */
export function hold(json: PackJson, groups: readonly string[] | null = null): void {
  if (json.packer !== PACKER) throw new Error(`The pack ${json.pack} was made by packer ${json.packer}; this reader knows ${PACKER}. Run: npm run art`);
  for (const [name, f] of Object.entries(json.frames)) if (sheetStands(json, f.sheet, groups)) frames.set(name, held(json, name, f));
}

/**
 * A frame as it is held: the pack's own record, and for a frame of a part whose edge is baked the same
 * facts with `baked: true` (the word is the part's; no frame of pack.json carries it).
 */
function held(json: Partial<Pick<PackJson, 'parts'>>, name: string, f: FrameInfo): FrameInfo {
  // a pack a test wrote by hand may name no part at all: its frames are held as they stand
  return json.parts?.[name.slice(0, name.indexOf('/'))]?.edge === 'baked' ? { ...f, baked: true } : f;
}

/** Hold the frames of one more group of a pack that is held: its sheets came. */
export function holdGroup(json: PackJson, group: string): void {
  for (const name of framesOfGroup(json, group)) frames.set(name, held(json, name, json.frames[name]!));
}

/** A failed restore hides only that sheet; the pack still owns the original textures. */
export function showSheet(json: PackJson, slot: number, visible: boolean): string[] {
  const changed: string[] = [];
  for (const [name, f] of Object.entries(json.frames)) {
    if (f.sheet !== slot) continue;
    if (visible) frames.set(name, held(json, name, f));
    else frames.delete(name);
    changed.push(name);
  }
  return changed;
}

/** Let the frames of one group go: its sheets left, the pack stays. */
export function dropGroup(json: PackJson, group: string): void {
  for (const name of framesOfGroup(json, group)) frames.delete(name);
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
