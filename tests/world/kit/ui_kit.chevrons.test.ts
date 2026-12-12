// KIT 42: THE ATTACK-ENTRY CHEVRONS' ROW, `icon.chevrons.danger`.
//
// The lead's order of Dec 5, 2026, 12:32 PM MT: "the attack-entry chevrons at the windows border (BALANCE-feel.md
// l.127, pulsing danger-coloured chevrons) are to be drawn from the kits icon.chevrons, the double chevron, in the
// styles danger colour ... with a dark edge and no box"; "The painter inks only register rows with ink true and
// icon.chevrons is not one. YOURS: the row he needs, your pick how (the row made inkable, or a danger row of its
// own with the dark edge painted in), a working look, NOT APPROVED; and the cut large enough for the largest
// place it is drawn".
// PICK: a row of its own with the dark edge painted in (an inked row is one colour, so its edge would be the
// painter's to draw by code, and the kit's own light and shade would be lost). Held here: the row and who waits
// for it (the screens of live play); that the picture's face is the face of icon.chevrons at a whole multiple of
// its size, with one clear margin all round for the wider edge; that the face's middle colour is the styles'
// danger colour; that a dark edge stands all round the face, wider than the icon's own, and nothing round that
// (no box); and that it is as large as the largest marker the composed files give, in each judged window. No size and no colour of the game is typed here: the
// colour is read from src/data/ui/styles.json by name, the marker's box from the composed file the screens name
// (src/ui/edge-marker.ts `CHEVRON_SOURCE`), the windows from config/showcase.json by the window rule.
//
// KIT 44, THE EDGE HALF AGAIN AS WIDE. The lead's ruling of Dec 5, 2026, 2:37 PM MT, on the sheet of KIT 43 (the
// chevrons on a danger mark of their own colour, where they nearly vanish): "RULED: (a), your pick, the dark edge
// half again as wide"; "Build (a) for T50, red first where a test holds the cut". The edge of KIT 42 was the
// icon's own and as wide again outside the shape; half again of that whole is the icon's own inside and TWICE
// that outside. Held here by the last test: of the cut's dark px, those outside the icon's shape are at least
// twice those inside it, and fewer than three times (which would be the whole edge twice as wide).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { LAID_BY_CODE, LAYOUTS, NOT_DRAWN_YET, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';
import { CHEVRON_SOURCE, bossMarkerForm } from '../../../src/ui/edge-marker';
import { LIVE_SCREENS } from '../../../src/ui/flow';
import type { LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceWindow } from '../../../src/ui/window-rule';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Row = { file: string; kind: string; size: [number, number]; status?: string; ink?: boolean; hold?: string; awaited_by?: string[]; asked_by?: string[]; fill_of?: string; take?: string; bound?: string };
type Img = { width: number; height: number; data: Uint8Array };

const ROW = 'icon.chevrons.danger';
/** The kit's own double chevron, whose shape the row is. */
const OF = 'icon.chevrons';
const STATUS = 'not approved';
const STYLES = 'src/data/ui/styles.json';
const SHOWCASE = 'config/showcase.json';
/** RGBA: four bytes a px; a px is whole at 255 and clear at 0. */
const BYTES = 4;
const WHOLE = 255;
/** The lead's ruling of Dec 5, 2026, 2:37 PM MT, "(a) ... the dark edge half again as wide": the edge inside the
 * shape is the icon's own, as drawn, so the edge outside it is twice that (KIT 42 laid it once: the whole edge
 * was two of the icon's, and half again of two is three). No size of the game: a share of the picture's own edge.
 * At three times outside the whole edge would be twice as wide, a cure the lead did not take. */
const OUTSIDE_AT_LEAST = 2;
const OUTSIDE_UNDER = 3;
/** How far the face's middle colour may stand from the style's, in steps of 255 a channel (the shade is the
 * icon's own, enlarged: its middle moves by a rounding). */
const NEAR = 2;

/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };
const parts = made.register.parts;
const picture = (name: string): Img => decodePng(Buffer.from(made.files.get(parts[name]!.file)!), parts[name]!.file) as Img;
const at = (img: Img, x: number, y: number): [number, number, number, number] => {
  const i = (y * img.width + x) * BYTES;
  return [img.data[i]!, img.data[i + 1]!, img.data[i + 2]!, img.data[i + 3]!];
};
/** The luminance of a colour, 0 to 255 (Rec. 709 weights: a name of the standard, no number of the game). */
const lum = (c: readonly number[]): number => 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;

/** The whole px of a picture, and of them the face: those lighter than half the middle light of its lighter px,
 * the lighter px being those over the light midway between its darkest and its lightest whole px (a picture of a
 * light face on a dark edge: the edge's px lie far under that half, the face's far over it). KIT 44: the rule
 * was "lighter than half the MIDDLE light of the whole px", which stands only while the face is the larger part:
 * with the edge half again as wide the dark px are more than half of the whole, the middle light is the edge's
 * own, and that rule called the edge a face. */
function faceOf(img: Img): { face: Uint8Array; whole: number; middle: number } {
  const lights: number[] = [];
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { const c = at(img, x, y); if (c[BYTES - 1] === WHOLE) lights.push(lum(c)); }
  const midway = (Math.min(...lights) + Math.max(...lights)) / 2;
  const lighter = lights.filter((l) => l > midway).sort((a, b) => a - b);
  const middle = lighter[Math.floor(lighter.length / 2)]!;
  const face = new Uint8Array(img.width * img.height);
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { const c = at(img, x, y); if (c[BYTES - 1] === WHOLE && lum(c) > middle / 2) face[y * img.width + x] = 1; }
  return { face, whole: lights.length, middle };
}
/** The cut against the icon: how many times its size, and the clear margin all round it. */
function fit(): { times: number; margin: number } {
  const [w, h] = parts[ROW]!.size;
  const [w0, h0] = parts[OF]!.size;
  const times = Math.floor(w / w0);
  return { times, margin: (w - w0 * times) / 2 === (h - h0 * times) / 2 ? (w - w0 * times) / 2 : NaN };
}

describe('the attack-entry chevrons\' row, the kit\'s double chevron in the danger colour', { timeout: READS_MS }, () => {
  it('builds with no fault; the row is a piece of its own, not inked, a working picture the screens of live play wait for, held for a run as they hold it', () => {
    expect(made.faults).toEqual([]);
    const row = parts[ROW]!;
    expect(row, ROW).toBeDefined();
    expect(row.kind).toBe('piece');
    expect(row.ink).toBeUndefined();
    expect(row.status).toBe(STATUS);
    const laid = (LAID_BY_CODE as Record<string, { screens: string[] }>)[ROW]!;
    expect(laid, `LAID_BY_CODE: ${ROW}`).toBeDefined();
    // The screens are those of live play, each of which the chevrons are laid on (src/ui/flow.ts).
    expect([...laid.screens].sort()).toEqual([...LIVE_SCREENS].sort());
    expect(row.asked_by ?? []).toEqual([]);
    expect([...(row.awaited_by ?? [])].sort()).toEqual([...LIVE_SCREENS].sort());
    // KIT 107 (the lead's ruling of Dec 7, 2026, 1:33 PM MT, way A) let it go at a land's load while no code of the game drew it (pipeline/art/ui_kit.mjs NOT_DRAWN_YET).
    // KIT 169: it is off that list BEFORE the painter's piece joins (the scene builder's ask of Dec 11, 2026, 6:56 PM MT, row O1371: his cure lays the lane's entry
    // chevron from this row; the lead's precedent, "YES, the child first"; tests/world/kit/ui_kit.let_go.test.ts). So it is held as its waiters hold it, for a run,
    // and a picture of a ride's base ships as the PNG.
    expect(row.hold).toBe('run');
    expect(row.file).toBe('kit/icon.chevrons.danger.png');
    expect(Object.keys(NOT_DRAWN_YET as Record<string, unknown>)).not.toContain(ROW);
    expect(typeof row.bound).toBe('string');
    // Its take is the kit's own picture of the double chevron, the file the row `icon.chevrons` ships.
    expect(`${SRC}/${row.take}`).toBe((parts[OF] as Row & { from?: string }).from);
  });

  it('has the face of icon.chevrons at a whole multiple of its size, one clear margin of whole px all round', () => {
    const small = picture(OF);
    const large = picture(ROW);
    const { times, margin } = fit();
    expect(times).toBeGreaterThanOrEqual(1);
    expect(Number.isInteger(margin) && margin >= 0, `the margin: ${margin}`).toBe(true);
    expect([large.width, large.height]).toEqual(parts[ROW]!.size);
    // Each px of the icon against the px of the larger cut that lie on it: where the icon's px is of its face
    // (whole and light), all of them are of the face; where the icon's px is less than half painted, none is.
    // (Between the two lies the icon's own soft rim, a px or two wide, which the larger cut draws sharp.)
    const a = faceOf(small);
    const b = faceOf(large);
    let faced = 0;
    let lost = 0;
    let beyond = 0;
    for (let y = 0; y < small.height; y++) {
      for (let x = 0; x < small.width; x++) {
        let sum = 0;
        for (let dy = 0; dy < times; dy++) for (let dx = 0; dx < times; dx++) sum += b.face[(margin + y * times + dy) * large.width + margin + x * times + dx]!;
        if (a.face[y * small.width + x] === 1) { faced++; if (sum !== times * times) lost++; }
        else if (at(small, x, y)[BYTES - 1]! * 2 < WHOLE && sum > 0) beyond++;
      }
    }
    expect(faced).toBeGreaterThan(0);
    expect(lost, `px of the icon's face (${faced}) not wholly of the cut's`).toBe(0);
    expect(beyond, 'px of the icon less than half painted with the cut\'s face on them').toBe(0);
    // And no px of the cut's face lies in the margin.
    let inside = 0;
    for (let y = margin; y < large.height - margin; y++) for (let x = margin; x < large.width - margin; x++) inside += b.face[y * large.width + x]!;
    expect(inside).toBe(b.face.reduce((n, v) => n + v, 0));
  });

  it('has a face whose middle colour is the styles\' danger colour, a dark edge all round it wider than the icon\'s own, and nothing round that', () => {
    const styles = JSON.parse(readFileSync(join(ROOT, STYLES), 'utf8')) as { treatments: Record<string, { color: string }> };
    const row = parts[ROW]!;
    expect(typeof row.fill_of).toBe('string');
    const fill = styles.treatments[row.fill_of!]!.color.toLowerCase();
    expect(fill, `${STYLES}: treatments.${row.fill_of}.color`).toMatch(/^#[0-9a-f]{6}$/);
    const style = [1, 3, 5].map((i) => parseInt(fill.slice(i, i + 2), 16));
    const img = picture(ROW);
    const small = picture(OF);
    const { face, whole } = faceOf(img);
    // The face's middle colour, channel by channel, is the style's.
    const channels: number[][] = [[], [], []];
    for (let i = 0; i < face.length; i++) if (face[i] === 1) for (let c = 0; c < channels.length; c++) channels[c]!.push(img.data[i * BYTES + c]!);
    const middle = channels.map((v) => [...v].sort((p, q) => p - q)[Math.floor(v.length / 2)]!);
    for (let c = 0; c < style.length; c++) expect(Math.abs(middle[c]! - style[c]!), `the face's middle colour ${middle.join(' ')} against ${fill}`).toBeLessThanOrEqual(NEAR);
    // The edge: every whole px that is no face is dark, under half the style's own light.
    let dark = 0;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      const c = at(img, x, y);
      if (c[BYTES - 1] !== WHOLE || face[y * img.width + x] === 1) continue;
      expect(lum(c)).toBeLessThan(lum(style) / 2);
      dark++;
    }
    // All round: no px of the face touches a px that is not whole; between them stands the edge.
    const open = (x: number, y: number): boolean => x < 0 || y < 0 || x >= img.width || y >= img.height || at(img, x, y)[BYTES - 1] !== WHOLE;
    let bare = 0;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      if (face[y * img.width + x] !== 1) continue;
      if (open(x - 1, y) || open(x + 1, y) || open(x, y - 1) || open(x, y + 1)) bare++;
    }
    expect(bare, 'px of the face that touch a px that is not whole').toBe(0);
    // Wider than the icon's own: more of the cut's whole px are edge than of the icon's.
    const own = faceOf(small);
    const ownDark = own.whole - own.face.reduce((n, v) => n + v, 0);
    expect(dark / whole, `the edge's share of the whole px: the cut's against the icon's ${ownDark / own.whole}`).toBeGreaterThan(ownDark / own.whole);
    // No box: the four corners are clear, and so is every px of the cut that lies on a px of the icon with
    // nothing painted within the margin's reach of it.
    for (const [x, y] of [[0, 0], [img.width - 1, 0], [0, img.height - 1], [img.width - 1, img.height - 1]] as const) expect(at(img, x, y)[BYTES - 1]).toBe(0);
    const { times, margin } = fit();
    const reach = Math.ceil(margin / times) + 1;
    const painted = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < small.width && y < small.height && at(small, x, y)[BYTES - 1]! > 0;
    let far = 0;
    let stray = 0;
    for (let y = 0; y < small.height; y++) for (let x = 0; x < small.width; x++) {
      let near = false;
      for (let dy = -reach; dy <= reach && !near; dy++) for (let dx = -reach; dx <= reach && !near; dx++) near = painted(x + dx, y + dy);
      if (near) continue;
      far++;
      for (let dy = 0; dy < times; dy++) for (let dx = 0; dx < times; dx++) if (at(img, margin + x * times + dx, margin + y * times + dy)[BYTES - 1] !== 0) stray++;
    }
    expect(far, 'px of the icon with nothing painted near them').toBeGreaterThan(0);
    expect(stray, 'px painted where the icon holds nothing near').toBe(0);
  });

  it('is as large as the largest marker the composed files give in each of the judged windows, and no whole multiple less would be', () => {
    const windows = (JSON.parse(readFileSync(join(ROOT, SHOWCASE), 'utf8')) as { windows: Record<string, { width: number; height: number } | string> }).windows;
    const [wide] = parts[ROW]!.size;
    const [own] = parts[OF]!.size;
    const { times, margin } = fit();
    let largest = 0;
    let read = 0;
    for (const [key, w] of Object.entries(windows)) {
      if (w === null || typeof w !== 'object') continue;
      const lay = layoutWindow(referenceWindow(key, { width: w.width, height: w.height }));
      const file = JSON.parse(readFileSync(join(ROOT, LAYOUTS, CHEVRON_SOURCE.id, `${CHEVRON_SOURCE.moment}_${lay.family}.json`), 'utf8')) as LayoutFile;
      const form = bossMarkerForm(file);
      expect(form, `${CHEVRON_SOURCE.moment}_${lay.family}: its marker`).not.toBeNull();
      const [, , w0, h0] = form!.box as [number, number, number, number];
      const side = Math.max(w0, h0) * lay.pxPerUnit;
      expect(wide, `${key}: the marker's box is ${side} px, the cut ${wide} px`).toBeGreaterThanOrEqual(side);
      largest = Math.max(largest, side);
      read++;
    }
    // (Every family of the window rule has its judged window.)
    expect(read).toBe(FAMILIES.length);
    expect(own * (times - 1) + margin + margin, `the largest marker is ${largest} px`).toBeLessThan(largest);
  });

  it('has its dark edge half again as wide as the icon\'s own laid once more outside: outside the icon\'s shape lies twice the edge that lies inside it', () => {
    const small = picture(OF);
    const img = picture(ROW);
    const { face } = faceOf(img);
    const { times, margin } = fit();
    expect(Number.isInteger(margin) && margin >= 0, `the margin: ${margin}`).toBe(true);
    // A dark px of the cut is INSIDE the shape where the px of the icon it lies on is at least half painted, and
    // OUTSIDE it otherwise (in the margin too, which lies on no px of the icon).
    let inside = 0;
    let outside = 0;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      if (at(img, x, y)[BYTES - 1] !== WHOLE || face[y * img.width + x] === 1) continue;
      const x0 = Math.floor((x - margin) / times);
      const y0 = Math.floor((y - margin) / times);
      const within = x0 >= 0 && y0 >= 0 && x0 < small.width && y0 < small.height && at(small, x0, y0)[BYTES - 1]! * 2 >= WHOLE;
      if (within) inside++; else outside++;
    }
    expect(inside).toBeGreaterThan(0);
    expect(outside, `dark px outside the icon's shape (${outside}) against those inside it (${inside})`).toBeGreaterThanOrEqual(inside * OUTSIDE_AT_LEAST);
    expect(outside, `dark px outside the icon's shape (${outside}) against those inside it (${inside})`).toBeLessThan(inside * OUTSIDE_UNDER);
    // And the margin is no wider than that edge needs: the picture's painted px come within a px of each side.
    let left = img.width; let right = -1; let top = img.height; let bottom = -1;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      if (at(img, x, y)[BYTES - 1] === 0) continue;
      left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    for (const [what, gap] of [['left', left], ['top', top], ['right', img.width - 1 - right], ['bottom', img.height - 1 - bottom]] as const) expect(gap, `clear px at the ${what}`).toBeLessThanOrEqual(1);
  });
});
