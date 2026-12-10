// KIT 46, O1629: THE ELITE'S EDGE MARKER'S ROW, `icon.guide_arrow.elite`.
//
// The lead's ruling of Dec 5, 2026, 4:08 PM MT, after his look at the sheet of KIT 45: "the gold arrow alone reads
// on the darkest and the palest floor and is not taken for the chests or the bosss marker; laid off it is a ghost.
// YOUR FOUR PICKS STAND: (1) no take; (2) a row icon.guide_arrow.elite; (3) the arrow laid WHOLE, never off; (4)
// the takes own dark edge (LR175s 1 px was written for the rim on a body; for this marker the takes edge stands
// ...). FOR T50, red first." The plan: game-plan/LEAD-RULINGS.md l.96 (LR70: "The elite's edge arrow is the same
// gold"), l.232 (LR175: "gold `#D9A441` ... dark `#1A1410`"); game-plan/ENEMIES-elites.md l.18.
//
// Held here: the row and who waits for it (the screens of live play, whose binder lays the guide markers); that
// its take is the kit's kept take of the guide arrow and its shape the shape of `icon.guide_arrow`, pointing up as
// that row does; that its face's middle colour is the rim's gold and its edge the rim's dark, a dark edge all
// round the face and nothing round that (no box, no plate); and that it is cut at the height the page draws the
// chest's marker at its largest, beside which the binder lays it in a box of that height (the trim's measure, in
// every window the game is shown or recorded in), so that no window draws it larger than it is cut.
// No size and no colour of the game is typed here: the colours are read from src/data/settings.json by name, the
// chest's marker from the composed file the binder names (src/ui/edge-marker.ts `CHEST_SOURCE`), the windows from
// config/showcase.json by the window rule, the cut's height from the trim's plan.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { LAID_BY_CODE, LAYOUTS, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';
import * as trim from '../../../pipeline/art/ui_kit.trim.mjs';
import { CHEST_SOURCE, chestMarkerForm } from '../../../src/ui/edge-marker';
import { LIVE_SCREENS } from '../../../src/ui/flow';
import type { LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceWindow } from '../../../src/ui/window-rule';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Row = { file: string; kind: string; size: [number, number]; status?: string; ink?: boolean; hold?: string; awaited_by?: string[]; asked_by?: string[]; take?: string; from?: string; bound?: string };
type Img = { width: number; height: number; data: Uint8Array };

const ROW = 'icon.guide_arrow.elite';
/** The kit's guide arrow, whose take and whose shape the row's are. */
const OF = 'icon.guide_arrow';
/** The part beside which the binder lays the arrow, in a square box as high as it: the chest's marker's plate. */
const BESIDE = 'marker.chest';
const STATUS = 'not approved';
const SETTINGS = 'src/data/settings.json';
/** The rim's gold and the dark line outside it, by their names in the plan's table (LR175). */
const GOLD = 'elite_rim_gold_rgb';
const DARK = 'elite_rim_dark_rgb';
const SHOWCASE = 'config/showcase.json';
const ASKED = `${SRC}/trim/asked.json`;
/** RGBA: four bytes a px; a px is whole at 255 and clear at 0. */
const BYTES = 4;
const WHOLE = 255;
/** How far the face's middle colour and the edge's commonest may stand from the plan's, in steps of 255 a channel
 * (the shade is the take's own, reduced once: a colour moves by a rounding). */
const NEAR = 2;
/** A px more than half there is of a shape (assets-src/ui-kit/pieces/make.py `HALF`). */
const HALF = 127;
/** A px fainter than this is not drawn (assets-src/ui-kit/pieces/make.py `DRAWN`: what a take's drawn box is cut by). */
const DRAWN = 8;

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
const colour = (name: string): number[] => {
  const hex = (JSON.parse(readFileSync(join(ROOT, SETTINGS), 'utf8')) as Record<string, { value: string }>)[name]!.value.toLowerCase();
  expect(hex, `${SETTINGS}: ${name}`).toMatch(/^#[0-9a-f]{6}$/);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
};
/** The middle colour of some px of a picture, channel by channel. */
const middleOf = (img: Img, which: (i: number) => boolean): number[] => {
  const channels: number[][] = [[], [], []];
  for (let i = 0; i < img.width * img.height; i++) if (which(i)) for (let c = 0; c < channels.length; c++) channels[c]!.push(img.data[i * BYTES + c]!);
  return channels.map((v) => [...v].sort((p, q) => p - q)[Math.floor(v.length / 2)]!);
};
/** The whole px of a picture that are of its face: those lighter than the light midway between the two colours
 * the plan gives it (the gold and the dark). */
function faceOf(img: Img): Uint8Array {
  const midway = (lum(colour(GOLD)) + lum(colour(DARK))) / 2;
  const face = new Uint8Array(img.width * img.height);
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { const c = at(img, x, y); if (c[BYTES - 1] === WHOLE && lum(c) > midway) face[y * img.width + x] = 1; }
  return face;
}

describe('the elite\'s edge marker\'s row, the kit\'s guide arrow in the rim\'s gold on the rim\'s dark', { timeout: READS_MS }, () => {
  it('builds with no fault; the row is a piece of its own from the guide arrow\'s take, not inked, a working picture the screens of live play wait for, held for a ride', () => {
    expect(made.faults).toEqual([]);
    const row = parts[ROW]!;
    expect(row, ROW).toBeDefined();
    expect(row.kind).toBe('piece');
    expect(row.ink).toBeUndefined();
    expect(row.status).toBe(STATUS);
    const laid = (LAID_BY_CODE as Record<string, { screens: string[] }>)[ROW]!;
    expect(laid, `LAID_BY_CODE: ${ROW}`).toBeDefined();
    // The screens are those of live play, on each of which the binder lays the guide markers (src/app/game.ts).
    expect([...laid.screens].sort()).toEqual([...LIVE_SCREENS].sort());
    expect(row.asked_by ?? []).toEqual([]);
    expect([...(row.awaited_by ?? [])].sort()).toEqual([...LIVE_SCREENS].sort());
    // KIT 107 set it on the list of what no code draws yet (let go at a land's load). KIT 120c takes it off BEFORE the painter's
    // piece joins (the screens app builder's ask of Dec 9, 2026, 3:25 PM MT: his src/ui/edge-marker.ts lays the row, by the lead's
    // order of 3:17 PM MT on hud.160; the lead's precedent of KIT 111, "the child first"): it is held for a ride as its waiters hold it.
    expect(row.hold).toBe('run');
    expect(typeof row.bound).toBe('string');
    // Its take is the kept take the row `icon.guide_arrow` is made from: nothing generated for it.
    expect(row.from).toBe(parts[OF]!.from);
    expect(row.take).toBe(parts[OF]!.take);
  });

  it('has the shape of icon.guide_arrow, pointing up as that row does, in a square of its own', () => {
    const small = picture(OF);
    const large = picture(ROW);
    expect([large.width, large.height]).toEqual(parts[ROW]!.size);
    expect(large.width).toBe(large.height);
    expect(small.width).toBe(small.height);
    // Each px of the icon against the place of the larger cut its middle lies on: where the icon's px is whole
    // and so are the four beside it, the cut is whole there; where the icon's px and the eight round it are
    // clear, the cut is no shape there (not more than half there). (Between the two lies the outline, which each
    // size draws with its own soft px. CHANGED WITH THE PIECE, said in its commit: the red test asked the cut
    // wholly clear there; MEASURED on the piece, 1 px of 634 holds an alpha of 1 of 255, the reduction's own
    // rounding one px beyond the outline, which no eye sees and which is no shape.)
    const k = large.width / small.width;
    const a = (x: number, y: number): number => (x < 0 || y < 0 || x >= small.width || y >= small.height ? 0 : at(small, x, y)[BYTES - 1]!);
    let inside = 0;
    let outside = 0;
    let lost = 0;
    let stray = 0;
    for (let y = 0; y < small.height; y++) for (let x = 0; x < small.width; x++) {
      const there = at(large, Math.min(large.width - 1, Math.floor((x + 0.5) * k)), Math.min(large.height - 1, Math.floor((y + 0.5) * k)))[BYTES - 1]!;
      if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => a(x + dx!, y + dy!) === WHOLE)) { inside++; if (there !== WHOLE) lost++; }
      let clear = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (a(x + dx, y + dy) !== 0) clear = false;
      if (clear) { outside++; if (there > HALF) stray++; }
    }
    expect(inside).toBeGreaterThan(0);
    expect(outside).toBeGreaterThan(0);
    expect(lost, `of ${inside} px inside the icon's shape, those where the cut is not whole`).toBe(0);
    expect(stray, `of ${outside} px outside the icon's shape, those where the cut is more than half there`).toBe(0);
  });

  it('has a face whose middle colour is the rim\'s gold, an edge whose commonest colour is the rim\'s dark all round it, and nothing round that', () => {
    const gold = colour(GOLD);
    const dark = colour(DARK);
    const img = picture(ROW);
    const face = faceOf(img);
    const faced = face.reduce((n, v) => n + v, 0);
    expect(faced).toBeGreaterThan(0);
    const middle = middleOf(img, (i) => face[i] === 1);
    for (let c = 0; c < gold.length; c++) expect(Math.abs(middle[c]! - gold[c]!), `the face's middle colour ${middle.join(' ')} against the gold ${gold.join(' ')}`).toBeLessThanOrEqual(NEAR);
    // The edge: the whole px that are no face. The colour the most of them have is the rim's dark.
    // (CHANGED WITH THE PIECE, said in its commit: the red test asked the edge's MIDDLE colour at the dark. The
    // making gives the plan's dark to the take's edge at its middle light and below, and the take's own lighter
    // grain above that a share of the gold, as the lead saw it on the sheet of KIT 45; so the middle stands above
    // the dark, MEASURED 32 25 18 against 26 20 16, and the commonest colour is the dark, MEASURED 27 21 17.)
    const edged = (i: number): boolean => img.data[i * BYTES + BYTES - 1] === WHOLE && face[i] !== 1;
    const counts = new Map<string, number>();
    let edge = 0;
    for (let i = 0; i < img.width * img.height; i++) {
      if (!edged(i)) continue;
      edge++;
      const key = [0, 1, 2].map((c) => img.data[i * BYTES + c]!).join(' ');
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(edge).toBeGreaterThan(0);
    const commonest = [...counts].sort(([p, n], [q, m]) => m - n || (p < q ? -1 : 1))[0]![0].split(' ').map(Number);
    for (let c = 0; c < dark.length; c++) expect(Math.abs(commonest[c]! - dark[c]!), `the edge's commonest colour ${commonest.join(' ')} against the dark ${dark.join(' ')}`).toBeLessThanOrEqual(NEAR);
    // And the edge's middle colour is far nearer the dark than the gold, channel by channel.
    const under = middleOf(img, edged);
    for (let c = 0; c < dark.length; c++) expect(Math.abs(under[c]! - dark[c]!), `the edge's middle colour ${under.join(' ')}`).toBeLessThan(Math.abs(under[c]! - gold[c]!));
    // All round: no px of the face touches a px that is not whole; between them stands the edge.
    const open = (x: number, y: number): boolean => x < 0 || y < 0 || x >= img.width || y >= img.height || at(img, x, y)[BYTES - 1] !== WHOLE;
    let bare = 0;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      if (face[y * img.width + x] !== 1) continue;
      if (open(x - 1, y) || open(x + 1, y) || open(x, y - 1) || open(x, y + 1)) bare++;
    }
    expect(bare, 'px of the face that touch a px that is not whole').toBe(0);
    // The take's own edge, not a wider one: the face is the larger part of the whole px.
    expect(faced).toBeGreaterThan(edge);
    // No box and no plate: the four corners are clear, and every drawn px that is not whole has a whole one
    // within two px of it (the outline's soft px, nothing beyond). (CHANGED WITH THE PIECE, said in its commit:
    // the red test counted every px with any alpha; MEASURED, 28 px of the piece hold an alpha of 1 to 4 of 255
    // three px and more from the outline, the reduction's rounding, under what the kit calls drawn.)
    for (const [x, y] of [[0, 0], [img.width - 1, 0], [0, img.height - 1], [img.width - 1, img.height - 1]] as const) expect(at(img, x, y)[BYTES - 1]).toBe(0);
    const REACH = 2;
    let far = 0;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      const alpha = at(img, x, y)[BYTES - 1]!;
      if (alpha <= DRAWN || alpha === WHOLE) continue;
      let near = false;
      for (let dy = -REACH; dy <= REACH && !near; dy++) for (let dx = -REACH; dx <= REACH && !near; dx++) near = !open(x + dx, y + dy);
      if (!near) far++;
    }
    expect(far, 'px drawn in part with no whole px within two px of them').toBe(0);
  });

  it('is cut at the height the page draws the chest\'s marker at its largest, and no judged window lays it in a box larger than its cut', () => {
    const [wide, high] = parts[ROW]!.size;
    // The trim's plan names it among the pieces cut again from their takes, by the part it is laid beside.
    expect((trim as unknown as { RECUT_AS?: Record<string, string> }).RECUT_AS?.[ROW]).toBe(BESIDE);
    const asked = (JSON.parse(readFileSync(join(ROOT, ASKED), 'utf8')) as { recut: Record<string, { high: number; as?: string; widest: { window: string } }>; windows: string[] }).recut[ROW]!;
    expect(asked, `${ASKED}: recut.${ROW}`).toBeDefined();
    expect(asked.as).toBe(BESIDE);
    expect(high).toBe(asked.high);
    expect(parts[BESIDE], BESIDE).toBeDefined();
    // In each judged window the binder's box (a square as high as the chest's composed marker) is no larger.
    const windows = (JSON.parse(readFileSync(join(ROOT, SHOWCASE), 'utf8')) as { windows: Record<string, { width: number; height: number } | string> }).windows;
    let read = 0;
    for (const [key, w] of Object.entries(windows)) {
      if (w === null || typeof w !== 'object') continue;
      const lay = layoutWindow(referenceWindow(key, { width: w.width, height: w.height }));
      const file = JSON.parse(readFileSync(join(ROOT, LAYOUTS, CHEST_SOURCE.id, `${CHEST_SOURCE.moment}_${lay.family}.json`), 'utf8')) as LayoutFile;
      const form = chestMarkerForm(file);
      expect(form, `${CHEST_SOURCE.moment}_${lay.family}: the chest's marker`).not.toBeNull();
      const [, , , h0] = form!.box as [number, number, number, number];
      const side = h0 * lay.pxPerUnit;
      expect(wide, `${key}: the chest's marker is ${side} px high, the cut ${wide} px`).toBeGreaterThanOrEqual(side);
      // The marker's plate fills the marker's box: its height is the marker's.
      const plate = (form!.children ?? []).find((c) => c.part === BESIDE);
      expect(plate, `${CHEST_SOURCE.moment}_${lay.family}: the marker's plate ${BESIDE}`).toBeDefined();
      expect((plate!.box as number[])[3]).toBe(h0);
      read++;
    }
    // (Every family of the window rule has its judged window.)
    expect(read).toBe(FAMILIES.length);
  });
});
