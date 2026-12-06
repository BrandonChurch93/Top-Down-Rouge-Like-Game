// The field's numbers and an enemy's health mark (Q6, with Q8's pieces; the lead's mail of Dec 3, 2026,
// 3:45 AM MT, D: "The painter of the digits and the health bar under src/world/: ... the marks' painter (Q6),
// with Q8's pieces"). The pictures are Q8's, frames `ui-kit/<name>` of the pack `common`
// (assets-src/ui-kit/part.json, the part `ui-kit`); how they are laid is Q8's word (Q8's mail of Dec 3, 2026,
// 4:00 AM MT; assets-src/ui-kit/field.json, `number.lay` and `health.lay`), followed here line by line.
// A painter reads the item and the sink and nothing else: no clock, no memory.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import styles from '../../data/ui/styles.json';
import { FLAG, frameInfo, lay } from '../index';
import { MOUNT_BAR } from './numbers';

/** The part of the pack `common` that holds the field's pictures (assets-src/ui-kit/part.json, `part`). */
export const FIELD_PART = 'ui-kit';
/** The frames, by Q8's names (assets-src/ui-kit/field.json, `number.frames` and `health.frames`). */
export const DIGIT_FRAMES: readonly string[] = Array.from({ length: 10 }, (_, d) => `${FIELD_PART}/digit_${d}`);
export const HEALTH_FRAMES = { track: `${FIELD_PART}/health_track`, fill: `${FIELD_PART}/health_fill`, rim: `${FIELD_PART}/health_rim` } as const;

// THE PART'S UNIT. A frame's `wL` and `hL` (src/world/sheets/pack.ts, FrameInfo) are what it stands for at
// the part's own size, which is the value of the setting the part names; `scaleFor(part, size)` of pack.ts is
// `size / unitL`. The register gives a painter no part by its name, so the unit is read here from the same
// setting by its name (assets-src/ui-kit/part.json, `size.setting`; field.json, `unit.setting`). The test of
// this folder holds the two names equal wherever the part's file is on disk.
export const FIELD_UNIT_SETTING = 'enemy_giant_body_radius_L';

// THE SHARES OF THE PICTURES (Q8's sums, MEASURED by Q8 in assets-src/ui-kit/field.json; no size of the game).
// A painter cannot read them off a frame (the pack trims a frame to its paint), so they stand here by the
// names field.json gives them, and the test of this folder holds each equal to field.json wherever it is on disk.
/** `number.step_of_em`: the step from digit to digit, as a share of the number's size (its em). */
export const STEP_OF_EM = 0.549996;
/** `number.digit_tall_of_em`: a digit's own height, as a share of the em. */
export const DIGIT_TALL_OF_EM = 0.687647;

// PICK (src/scenes/level/kinds.ts, numberFloorPt: the scene's own pick, BALANCE-feel.md l.153 to l.161 names
// no floor for a damage number: the floor of the smallest mark shown over an enemy, the overhead status
// icon's, in points of the screen, read by its name). The stand-in held it on the height of its stroked
// digit, which was its whole size; a painted number's size is its em, as the type table gives it
// (research/round7/compose/dk/README.md l.48 `mark`, l.55 `hud`; field.json, `number.lay`), so the floor is
// held on the em: no size of the type table is under it, and the table's sizes stand as written.
const FLOOR_SETTING = 'status_icon_min_pt';
// PICK (no line of the plan gives a number's path; src/scenes/level/standin-style.ts l.174 `numberRise` and
// l.178 `numberClear`, and table.ts, `number`: the stand-in starts two of the item's `size` over the body, or
// clear of the health mark's top by three quarters of a digit's height where that is higher, rises as far
// again over its life and thins by the square of the share spent). The painted number takes the same path,
// so that the painted digits change the look of a number and not where it is.
const RISE_OF_SIZE = 2;
const CLEAR_OF_DIGIT = 0.75;
// PICK (the contract gives `sink.numbersPt` as absent "for a list drawn for no screen"; the scene's own two
// ratios are its stand-in's): with no size handed, or no point of the screen, the em is the item's `size`.
// No picture is made of such a list.
const EM_OF_SIZE_NO_SCREEN = 1;

const WHITE = 0xffffff;

export interface FieldNumbers {
  /** The setting's value the part's frames are painted for: `scaleFor` divides by it. */
  readonly unitL: number;
  /** The least size (em) of a number, in points of the screen. */
  readonly floorPt: number;
  /** The face of a big hit's number and of the others'. */
  readonly big: number;
  readonly plain: number;
}

let made: FieldNumbers | null = null;

/**
 * The two colours of a number, as the scene's stand-in reads them (src/scenes/level/kinds.ts, numberColours;
 * research/round7/compose/look/hud/RULES.md rule 44, l.96: "big hits in `value` in gold, the other damage
 * numbers in `small`"): the faces of the styles `number_gold` and `small` of src/data/ui/styles.json.
 */
export const NUMBER_STYLES = { big: 'number_gold', plain: 'small' } as const;

/** A style's plain colour, or null where it has none. */
export function faceOf(style: string): number | null {
  const st = styles as unknown as { styles: Record<string, { treatment?: string }>; treatments: Record<string, { color?: string }> };
  const treatment = st.styles[style]?.treatment;
  const m = /^#([0-9a-fA-F]{6})$/.exec((treatment !== undefined ? st.treatments[treatment]?.color : undefined) ?? '');
  return m ? parseInt(m[1]!, 16) : null;
}

/**
 * A style's face for the painter. A style that has no plain colour never throws the picture away (the lead's
 * mail of Dec 3, 2026, 7:50 AM MT, cure 3): the digit keeps its own white face, said once on the console. The
 * test of the two styles (`faceOf`, tests/world/marks/field.test.ts) is where it is red.
 */
function face(style: string): number {
  const colour = faceOf(style);
  if (colour !== null) return colour;
  console.warn(`The style "${style}" of src/data/ui/styles.json has no plain colour for a number of the field: its digits keep their white face`);
  return WHITE;
}

/** The numbers of the field's painters: read once from src/data. */
export function fieldNumbers(): FieldNumbers {
  if (!made) made = { unitL: settingNumber(FIELD_UNIT_SETTING), floorPt: settingNumber(FLOOR_SETTING), big: face(NUMBER_STYLES.big), plain: face(NUMBER_STYLES.plain) };
  return made;
}

/** True where the pack held has the field's pictures (the pack `common` once Q1 packs the part `ui-kit`). */
export function fieldPictures(): boolean {
  return frameInfo(DIGIT_FRAMES[0]!) !== null && frameInfo(HEALTH_FRAMES.track) !== null;
}

/** The em of a number in L at this picture: the size the app handed for the window, never under the floor. */
export function numberEmL(it: Pick<WorldItem, 'size' | 'flags'>, sink: Pick<WorldSink, 'numbersPt' | 'pointL'>): number {
  const n = fieldNumbers();
  if (!sink.numbersPt || !sink.pointL) return it.size * EM_OF_SIZE_NO_SCREEN;
  const pt = (it.flags & FLAG.big) !== 0 ? sink.numbersPt.big : sink.numbersPt.plain;
  return Math.max(pt, n.floorPt) * sink.pointL;
}

/**
 * The row `number`: a hit's number over the body it landed on. Each digit is laid at
 * `scaleFor(the part ui-kit, the em)`, its anchor (the cell's middle) a step of the em from the next; the
 * face is white and takes the tint, plain or gold; the dark edge is baked and stays dark. No sign, no comma.
 * `size2` is the top of the body's health mark over its place (0 for a body with none).
 */
export const number: WorldPainter = (it, sink) => {
  const n = fieldNumbers();
  const em = numberEmL(it, sink);
  const scale = em / n.unitL;
  const step = em * STEP_OF_EM;
  const tall = em * DIGIT_TALL_OF_EM;
  const value = Math.max(0, Math.floor(it.value));
  let count = 1;
  for (let v = value; v >= 10; v = Math.floor(v / 10)) count++;
  const rise = it.size * RISE_OF_SIZE;
  const y = it.y - Math.max(rise, it.size2 > 0 ? it.size2 + tall * CLEAR_OF_DIGIT : 0) - rise * it.t;
  const alpha = 1 - it.t * it.t;
  const tint = (it.flags & FLAG.big) !== 0 ? n.big : n.plain;
  let v = value;
  for (let i = count - 1; i >= 0; i--) {
    lay(sink, DIGIT_FRAMES[v % 10]!, it.x + (i - (count - 1) / 2) * step, y, scale, false, 0, tint, alpha);
    v = Math.floor(v / 10);
  }
};

/**
 * An enemy's health mark, with the bar's middle at (x, y): the track at `scaleFor(the part, the body's
 * radius)`; the fill, whose anchor is the middle of its left end, on the groove's left end, its width times
 * the share left (two flat bands: a width of its own changes no pixel of its look); the rim over both.
 * The groove is as wide as the whole fill, and lies in the middle of the track from left to right
 * (field.json, `groove_inset_of_track`: left and right equal), so its left end is half the fill's width
 * left of the bar's middle. False where the pack held has no such pictures (nothing is laid).
 * `look`: with the look of the knight's own bar (numbers.ts, MOUNT_BAR.look) it is that bar, by code, and
 * `radius` is then half its length (mountBar).
 */
export function paintHealth(sink: WorldSink, x: number, y: number, radius: number, share: number, alpha = 1, look?: string): boolean {
  if (look === MOUNT_BAR.look) return mountBar(sink, x, y, radius, share, alpha);
  const fill = frameInfo(HEALTH_FRAMES.fill);
  if (!fill || !(radius > 0)) return false;
  const scale = radius / fieldNumbers().unitL;
  if (!lay(sink, HEALTH_FRAMES.track, x, y, scale, false, 0, WHITE, alpha)) return false;
  const left = Math.min(1, Math.max(0, share));
  if (left > 0) sink.picture(HEALTH_FRAMES.fill, x - (fill.wL * scale) / 2, y, fill.wL * scale * left, fill.hL * scale, 0, WHITE, alpha, fill.ax, fill.ay);
  lay(sink, HEALTH_FRAMES.rim, x, y, scale, false, 0, WHITE, alpha);
  return true;
}

/**
 * THE KNIGHT'S OWN BAR UNDER HIS MOUNT (numbers.ts, MOUNT_BAR, PICK 70), with its middle at (x, y) and
 * `half` half its length in L: plain ends, no picture, no gold, no number. The groove: the whole bar in its
 * dark, as high as the red and its two edges. The red: the HUD's two bands, the upper on the lower, from the
 * left end inside the edge, as long as the share left of the length inside the edges; it empties from the
 * right. Heights in points of the screen; with a device pixel handed, whole pixels (the edge one at least).
 * With no point handed (a list drawn for no screen) a point is the bar's length over the layout's.
 * False, and nothing laid, where the length is no length.
 */
function mountBar(sink: WorldSink, x: number, y: number, half: number, share: number, alpha: number): boolean {
  if (!(half > 0)) return false;
  const B = MOUNT_BAR;
  const point = sink.pointL && sink.pointL > 0 ? sink.pointL : (2 * half) / B.longPt;
  const pixel = sink.pixelL && sink.pixelL > 0 ? sink.pixelL : 0;
  const whole = (high: number): number => (pixel > 0 ? Math.max(1, Math.round(high / pixel)) * pixel : high);
  const edge = whole(B.edgePt * point);
  const fill = whole(B.fillPt * point);
  // The upper band: its share of the red, a whole pixel where pixels are handed (none, where the red is one).
  const upper = pixel > 0 ? Math.round((fill * B.split) / pixel) * pixel : fill * B.split;
  sink.add('box', x, y, 2 * half, fill + 2 * edge, 0, B.groove, B.grooveStrength * alpha);
  const left = Math.min(1, Math.max(0, share));
  if (!(left > 0)) return true;
  const long = (2 * half - 2 * edge) * left;
  if (!(long > 0)) return true;
  const mid = x - half + edge + long / 2;
  const top = y - fill / 2;
  sink.add('box', mid, top + upper / 2, long, upper, 0, B.top, alpha);
  sink.add('box', mid, top + upper + (fill - upper) / 2, long, fill - upper, 0, B.bottom, alpha);
  return true;
}

/**
 * How far over the bar's middle the top of the painted health mark stands, for a body of the radius
 * `radius` (in L): the track's share over its anchor, at `scaleFor(the part, the radius)`. 0 where the pack
 * held has no such picture. For the scene's sum of a number's `size2` over a painted health mark
 * (kit/REQUESTS.md R39): the bar's lift and this.
 */
export function healthTopL(radius: number): number {
  const track = frameInfo(HEALTH_FRAMES.track);
  if (!track || !(radius > 0)) return 0;
  return (track.hL * track.ay * radius) / fieldNumbers().unitL;
}

/**
 * Half the width of the painted health mark of a body of the radius `radius` (in L): half the track's width
 * at `scaleFor(the part, the radius)`. 0 where the pack held has no such picture. For a cue laid clear of
 * the mark (paint.ts, the heads of an elite's cue).
 */
export function healthHalfWideL(radius: number): number {
  const track = frameInfo(HEALTH_FRAMES.track);
  if (!track || !(radius > 0)) return 0;
  return (track.wL * radius) / fieldNumbers().unitL / 2;
}

// PICK (src/scenes/level/standin-style.ts l.83, `ALPHA.untargetable`: the scene's stand-in draws a body that
// cannot be aimed at, and its bar, at this strength; no line of the plan sizes it): the painted mark of
// such a body is as faint as the stand-in's.
const UNTARGETABLE_STRENGTH = 0.45;

/**
 * The row `health` (kit/REQUESTS.md R38): the health mark of one living body that has one, an item
 * of its own laid over the bodies: the bar's middle at `x`, `y` (the lift over a painted body is the
 * scene's: R12), the body's radius as `size`, the share of health left as `value`, and of the flags the
 * body's `untargetable` alone, which lays it faint. It lays nothing turned (the scene measures its top by
 * that: R39). Registered by `installField` where the pack held has the pictures.
 */
export const health: WorldPainter = (it, sink) => {
  paintHealthRow(it, sink);
};

/**
 * A row of kind `health`, laid. `mount`: whether a row with the look of the knight's own bar wears that look
 * (numbers.ts, MOUNT_BAR.inGame: false, nothing is wired; the dev lay and the tests ask it by hand). Every
 * other row, and his while the flag is false, is an enemy's mark as before.
 */
export function paintHealthRow(it: WorldItem, sink: WorldSink, mount: boolean = MOUNT_BAR.inGame): void {
  paintHealth(sink, it.x, it.y, it.size, it.value, (it.flags & FLAG.untargetable) !== 0 ? UNTARGETABLE_STRENGTH : 1, mount ? it.look : undefined);
}
