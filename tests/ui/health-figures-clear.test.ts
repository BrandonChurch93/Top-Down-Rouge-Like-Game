// THE HEALTH'S FIGURES STAND CLEAR OF THE END ART OF THEIR TRACK (the keeper's row O609 (1), found by Q8 on
// stills and read by the lead on main: "`79 / 100` runs to the chevron's dot on the upright phone:
// `src/ui/layouts/hud/hud_wave_upright_phone.json` l.429, the box's right edge is past the track's `clear_from`,
// less air than the library asks (`research/round7/compose/SCHEMA.md` l.542)").
//
// THE PLAN'S LINES, research/round7/compose/SCHEMA.md:
//   l.541, `clear_from` on a plate: "where the art of the plate's two ends stops in the rows its content stands
//          in: px in from the left end and px in from the right end of the picture" and "In pt: px times the
//          plate's height in pt, over the picture's height".
//   l.542, the check on a button: "the whole content of the button (icon and word together, the letters as
//          drawn) must stand between the two numbers, with 1 px of the picture or more to each. Content that
//          touches or lies over a rivet is a MISS. The 8 pt of air to the rivet is the library's rule, not this
//          check".
//   l.543, "on any other plate with `clear_from` (a chip, a tab): the same measure, told and not failed
//          (PROPOSAL of the tool builder: the ruling names buttons)".
// and src/data/ui/rules.json l.19, `_tab_label_inset_note`: "a tab's label keeps at least S.pad_s from its
// plate's left and right edges (MISS under it): 8 pt".
//
// WHAT IS ASKED HERE, of the figures as the app draws them (the word of the key `run.hud.health`, composed in
// its family's own window and set by its ink since the lead's rule of Dec 5, 2026: src/ui/strip-words.ts), on
// every carried file of the HUD, at the start of a ride and as carried:
//   (1) the ink of the figures stands between the track's two `clear_from`, a px of the picture or more to
//       each: no figure on the chevron's dot (l.541, l.542);
//   (2) and it keeps the library's air to each: `S.pad_s`, read by its name through the build's own reader
//       (src/ui/sheet-inset.ts `kitInset`: the rules' `label_inset_pt` times the shape's `scale`).
//
// PICK (the row's own words, "less air than the library asks", with l.542 and l.543 above): the library's air
// is held on the health's track as on a button, though the tool's check tells it and does not fail it on a
// plate that is no button. The row names the air as the fault, so the test holds the air.
// PICK (the same lines): the air is measured to `clear_from` as the register carries it, not to the plate's
// face at the figures' own rows (src/ui/part-edges.json), which tests/ui/strip-centred.test.ts reads for the
// middle of the word. `clear_from` is the measure the row and the plan name.
//
// No number of the game is typed: the boxes are the carried files', the track's ends the kit's register's, the
// air the rules', the health the registry's at a ride's start.
import './fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import { bindHud } from '../../src/ui/bind';
import ink from '../../src/ui/face-ink.json';
import { COMMITTED, rowOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import { kitInset } from '../../src/ui/sheet-inset';
import { inkPlace, wordInk } from '../../src/ui/strip-words';
import { FAMILIES, referenceWindow } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { bottom, composed, ready, right, type Word } from './warning-walk';

/** The limit of the bed, its own (the lead's rule 1 of Dec 4, 2026): the core is stepped to a ride's start and every carried file of the HUD is read and composed twice. */
const BED_MS = 240_000;
/** The word of the health's figures (src/data/text.json). */
const HEALTH_KEY = 'run.hud.health';
/** The plan's own least, l.542: "with 1 px of the picture or more to each". A unit of the measure. */
const PICTURE_PX = 1;
/** How many faults a red test shows of all it found. */
const SHOWN = 6;
const HALF = 2;
const HUD = new URL('../../src/ui/layouts/hud/', import.meta.url);
const face = ink as unknown as { rise: number; fall: number };
type Paint = typeof import('../../src/ui/paint');
let paint: Paint;

/** A run on the registry, just begun (as tests/ui/strip-centred.test.ts and tests/ui/binders/hud.test.ts make one). */
function startOfRide() {
  const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
  const core = createCore({ window: referenceWindow('wide', windows['wide']!), seed: showcase.seed });
  core.openScreen('title', 'first_ride');
  core.act('menu.title.ride');
  core.step();
  const state = core.state();
  if (state === null) throw new Error('no run started');
  return state;
}

/**
 * Where the ink of a one-line word is drawn across, in device px: the ink of its first letter to the ink of its
 * last. The reading of tests/ui/strip-centred.test.ts `inkDrawn` (no test file is imported by another): the
 * game's own widths (src/ui/own-words.ts), the painter's own placing (src/ui/paint.ts `lineBox`, `wordPlace`;
 * src/ui/strip-words.ts `inkPlace` for a word set by its ink), less the bearings of the first and last letters.
 */
function inkDrawn(item: Word, el: LayoutElement): Rect {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  const of = wordInk(item.text, item.sizePx, item.weight);
  if (measure === null || of === null || item.unit === undefined) throw new Error(`no measure of ${item.text}`);
  const spacing = (item.tracking ?? 0) * item.sizePx;
  const letters = measure(item.text, item.sizePx);
  const fit = Math.min(1, item.rect.width > 0 ? item.rect.width / Math.max(1, letters) : 1);
  const line = Math.max(1, item.sizePx * Math.max(item.lineHeight, 1));
  const points = item.sizePx / item.unit;
  const box = paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round(face.rise * points), fall: Math.round(face.fall * points), unit: item.unit });
  const row = box.top + (box.base ?? 0);
  const at = item.ink === true ? inkPlace(item.rect, of, letters - spacing, row, fit) : paint.wordPlace(item.rect, item.align, item.valign, letters * fit, box, fit);
  const base = at.y + Math.round(row) * fit;
  return { x: at.x + of.left * fit, y: base - of.caps * fit, width: (letters - spacing - of.left - of.right) * fit, height: of.caps * fit };
}

interface Judged {
  file: string;
  family: Family;
  when: string;
  figures: string;
  /** The track the figures stand on, by its part's name. */
  track: string;
  /** Device px in a px of the track's picture, as the track is drawn (l.541: the plate's height over the picture's). */
  scale: number;
  /** The air from the ink to the track's `clear_from`, left and right, in device px. */
  left: number;
  right: number;
  /** The library's air, `S.pad_s`, in device px. */
  air: number;
  /** Device px in a unit of the file (a pt; on the computer a px). */
  unit: number;
}

const judged: Judged[] = [];
/** The carried files read, and those of them that show the health's figures. */
let files = 0;
const shown = new Set<string>();
const withFigures = new Set<string>();

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
  const state = startOfRide();
  for (const name of readdirSync(HUD).filter((n) => n.endsWith('.json')).sort()) {
    files += 1;
    const carried = JSON.parse(readFileSync(new URL(name, HUD), 'utf8')) as LayoutFile;
    const begun = structuredClone(carried);
    bindHud(begun.elements, state);
    for (const [when, file] of [['at the start of a ride', begun], ['as carried', carried]] as const) {
      const el = file.elements.find((e) => e.text_key === HEALTH_KEY && e.hidden !== true && e.box !== undefined);
      if (el === undefined) continue;
      withFigures.add(name);
      const items = composed(file);
      const figures = words(HEALTH_KEY, el.vars);
      const at = items.findIndex((item) => item.kind === 'text' && item.text === figures);
      if (at < 0) throw new Error(`${name}: ${figures} is not composed`);
      const item = items[at] as Word;
      const drawn = inkDrawn(item, el);
      const mid = { x: drawn.x + drawn.width / HALF, y: drawn.y + drawn.height / HALF };
      // The track: the last plate with `clear_from` laid under the figures that holds the middle of their ink.
      let on = -1;
      for (let k = 0; k < at; k += 1) {
        const under = items[k]!;
        const row = under.kind !== 'text' && under.piece !== undefined && !('well' in under) ? rowOf(COMMITTED, under.piece)?.row : undefined;
        const r = under.rect;
        if (row?.clear_from !== undefined && mid.x >= r.x && mid.x <= right(r) && mid.y >= r.y && mid.y <= bottom(r)) on = k;
      }
      if (on < 0) continue;
      shown.add(name);
      const plate = items[on]!;
      if (plate.kind === 'text' || plate.piece === undefined) throw new Error(`${name}: the track is no part`);
      const row = rowOf(COMMITTED, plate.piece)!.row;
      const scale = plate.rect.height / row.size[1];
      const [fromLeft, fromRight] = row.clear_from!;
      judged.push({
        file: name, family: file.shape as Family, when, figures, track: plate.piece.part, scale, unit: item.unit!,
        left: drawn.x - (plate.rect.x + fromLeft * scale),
        right: right(plate.rect) - fromRight * scale - right(drawn),
        air: kitInset({}, file) * item.unit!,
      });
    }
  }
}, BED_MS);

const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });
const inUnits = (px: number, j: Judged): string => (px / j.unit).toFixed(2);
const none = { count: 0, first: [] };

describe('the health\'s figures stand clear of the end art of their track (O609 (1))', () => {
  it('READ: every carried file of the HUD that shows the health\'s figures shows them on a track whose register row tells where its end art stops, in each of the four windows', () => {
    expect(files).toBeGreaterThan(0);
    expect(withFigures.size).toBeGreaterThan(0);
    expect([...withFigures].filter((name) => !shown.has(name))).toEqual([]);
    for (const family of FAMILIES) expect(judged.filter((j) => j.family === family).length, family).toBeGreaterThan(0);
    // Both moments of each file are judged: the ride's start and the file as carried.
    expect(judged.length).toBe(shown.size * HALF);
  });

  it('NOT ON THE ART: the ink of the figures stands between the track\'s two clear_from, a px of the picture or more to each, at the start of a ride and as carried', () => {
    const faults = judged
      .filter((j) => j.left < PICTURE_PX * j.scale || j.right < PICTURE_PX * j.scale)
      .map((j) => `${j.file}, ${j.when}: "${j.figures}" on ${j.track} stands ${inUnits(j.left, j)} from the left end's art and ${inUnits(j.right, j)} from the right end's, in the file's units`);
    expect(told(faults)).toEqual(none);
  });

  for (const family of FAMILIES) {
    it(`THE LIBRARY'S AIR, ${family}: the ink of the figures keeps S.pad_s to the art of each end of its track, at the start of a ride and as carried`, () => {
      const faults = judged
        .filter((j) => j.family === family && (j.left < j.air || j.right < j.air))
        .map((j) => `${j.file}, ${j.when}: "${j.figures}" on ${j.track} keeps ${inUnits(j.left, j)} to the left end's art and ${inUnits(j.right, j)} to the right end's; the library asks ${inUnits(j.air, j)}, in the file's units`);
      expect(told(faults)).toEqual(none);
    });
  }
});
