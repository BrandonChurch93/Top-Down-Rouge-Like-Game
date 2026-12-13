// TWO SLABS OF THE GROUP paving_a RUN INTO ONE ANOTHER WITH NO GAP, AS PAINTED: DOES ANY LEVEL'S FLOOR OF LAND 1 LAY
// THEM WHERE A RIDER SEES THEM? (row O3346 of the keeper's list; his pick 1634 of Dec 12, 2026, 7:59 PM MT: "does any
// level's floor of land 1 lay those two slabs where a rider sees them? Read it from the floor's own placing (a test
// that counts the placings holds it better than a still); if none shows, say so with the test and the row closes on
// its line; if it shows, the still comes when the prober's seat is free and the look goes to the lead".)
//
// THE ANSWER THIS FILE HOLDS: YES, ON EVERY LEVEL OF LAND 1. A MEASURE, NO CURE, GREEN AT ITS BIRTH, SAID PLAINLY:
// no rule is held here and nothing is mended. The day a clause goes red the lay or the cut has moved and the row's
// line is read anew: a red here is that day, not a fault.
//
// WHICH PICTURES HOLD THE PAIR (MEASURED Dec 12, 2026, in scratch by the cut's own measure, assets-src/floor-la1/
// pieces.py, part_group, on assets-src/floor-la1/paving_a.png; LOOKED AT by the floors' builder at six times its
// size; STATED here, this file reads no picture): the two slabs in the middle of the group are ONE joined pale top
// to the cut, the largest of the group, and so lie whole in ONE piece, the fifth (PAIR_PIECE). So the pair is drawn
// wherever the lay draws that piece, the whole group, or the group's quiet twin on a Bridge's deck (look.ts, DECK),
// and nowhere else; no joint holds it (a joint is the dark between two pieces, pieces.py, A SHORT FACE).
//
// WHERE A RIDER SEES THEM, as counted here, each picture counted only where its box lies WHOLLY inside the box read:
//   an Open Field (no wall): the picture a level starts in, about the knight's start, in each of the game's four
//     windows, at the start the data holds (field_zoom_start) AND at a view of 1 by name (the closer view rule);
//   a Walled Courtyard: its whole legal square, laid about its pillars' feet as the game lays it (a rider of the
//     level rides all of it; not about the view);
//   a Bridge: the deck between its two walls along the picture a level starts in, the same windows and views.
// At the player's highest word of the decals (keepShare('high')): the word the game starts with thins nothing.
// HELD: the least that says YES, at least one in each box read. The counts themselves are printed with
// `MERGED_SLABS=say` and held by no expect (the lay may move a lot without this row's line moving).
// NOT HELD, NOT MEASURED: whether a rider's EYE takes the pair for a fault at the game's size (a look, the lead's
// and Brandon's); how much of a deck's group the next course of the deck covers (look.ts, DECK: "a group so lies
// over the course before it"); what stands or walks over a placing in play.
// THE STILL FOR THAT LOOK, no new ride: the whole still of the running game that lies in assets-src/floor-la1/proof/
// (the paving in the running game, LA1.3, the iPad; proof/paving-game-sheet.json) holds the piece in four lots wholly
// in the picture; assets-src/floor-la1/proof_merged_slabs.py cuts them onto a sheet beside the group as painted
// and makes the picture's measure anew (it stops where the largest pale top is not whole in PAIR_PIECE).
// It types no number of the game: the shapes are the plan's (src/sim/field/maps.ts), the levels the data's, the
// windows the showcase's, the view's rule and the Courtyard's and the Bridge's sizes the data's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { levels } from '../../../src/data/index';
import { settingNumber } from '../../../src/data/settings';
import { BRIDGE, OPEN_FIELD, WALLED_COURTYARD, shapeOfLevel } from '../../../src/sim/field/maps';
import { LOTS, decals, feetOf, keepShare, type Deck, type FloorPart } from '../../../src/world/floors/layout';
import { DECK, QUIET_TWIN } from '../../../src/world/floors/look';
import { SUMS_MS } from './limits';
import { box, inside, short } from './off-paving';

// THE TEST'S OWN NAMES, none a number of the game: the group, and the piece of it that holds the pair (see the head).
const GROUP = 'paving_a';
const PAIR_PIECE = `${GROUP}_p5`;
/** The pictures of the field that hold the pair, and the deck's. */
const ON_FIELD: readonly string[] = [PAIR_PIECE, GROUP];
const ON_DECK = `${GROUP}${QUIET_TWIN}`;

const ROOT = join(import.meta.dirname, '..', '..', '..');
const WINDOWS = (JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows;
const RULE = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
const FOUR = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'] as const;
/** The two views the closer view rule names: the data's own start, and a view of 1 by name. */
const STARTS = [{ said: 'the start the data holds', start: settingNumber('field_zoom_start') }, { said: 'a view of 1, by name', start: 1 }] as const;
/** The ground a window shows about a place at a start of the view, in L: its sides at a view of 1 times the start. */
const shown = (window: string, start: number): { w: number; h: number } => {
  const win = WINDOWS[window]!;
  const v = visibleArea(win.width, win.height, RULE);
  return { w: v.widthL * start, h: v.heightL * start };
};
/** The knight's start, the middle of the walls of a walled level (src/sim/field/maps.ts, boundsOf: "about the start (0, 0)"). */
const START = { x: 0, y: 0 } as const;
const KEEP = keepShare('high');

/** The first land's levels by their map shape, in the plan's words. */
const LAND = levels[0]!;
const BY_SHAPE = new Map<string, number[]>();
for (const row of LAND.levels) {
  const shape = shapeOfLevel(row.level);
  BY_SHAPE.set(shape, [...(BY_SHAPE.get(shape) ?? []), row.level]);
}

/** The pictures of a lay named in `names` whose box lies wholly inside the box about (cx, cy), w by h. */
const whole = (parts: readonly FloorPart[], names: readonly string[], cx: number, cy: number, w: number, h: number): FloorPart[] =>
  parts.filter((p) => names.includes(short(p.frame)) && inside(box(p), cx, cy, w, h));
const say = (line: Record<string, unknown>): void => { if (process.env['MERGED_SLABS'] === 'say') console.log(JSON.stringify(line)); };

describe('the two slabs of paving_a that run into one another are laid where a rider sees them, on every level of land 1 (row O3346; a measure, no cure)', () => {
  it('the bed bites: the row of lots holds the piece and the whole group, the deck\'s row its quiet twin, and land 1 has levels of all three shapes', () => {
    const withPiece = LOTS.filter((lot) => lot.parts.some((p) => p.frame === PAIR_PIECE));
    const wholeGroup = LOTS.filter((lot) => lot.parts.length === 1 && lot.parts[0]!.frame === GROUP);
    expect(withPiece.length, `lots that lay ${PAIR_PIECE}`).toBeGreaterThan(0);
    expect(withPiece.every((lot) => lot.group === GROUP)).toBe(true);
    expect(wholeGroup.length, `the lot that is the whole ${GROUP}`).toBe(1);
    expect(DECK['paving']!.frames, 'the deck\'s row of paving').toContain(ON_DECK);
    for (const shape of [OPEN_FIELD, WALLED_COURTYARD, BRIDGE]) expect(BY_SHAPE.get(shape)?.length ?? 0, `levels of land 1 that are a ${shape}`).toBeGreaterThan(0);
    // every level of the land is of one of the three: what the three clauses below read is the whole land
    expect([...BY_SHAPE.values()].flat().length).toBe(LAND.levels.length);
    expect([...BY_SHAPE.keys()].sort()).toEqual([BRIDGE, OPEN_FIELD, WALLED_COURTYARD].sort());
    say({ lots: LOTS.length, lots_with_the_piece: withPiece.length, whole_group_lots: wholeGroup.length, levels: Object.fromEntries(BY_SHAPE) });
  });

  it('an Open Field: the picture a level starts in holds the pair, in each of the four windows, at the data\'s start and at a view of 1', { timeout: SUMS_MS }, () => {
    for (const { said, start } of STARTS) for (const window of FOUR) {
      const { w, h } = shown(window, start);
      const got = whole(decals(START.x, START.y, w, h, KEEP), ON_FIELD, START.x, START.y, w, h);
      say({ shape: OPEN_FIELD, levels: BY_SHAPE.get(OPEN_FIELD), window, start, said, w: +w.toFixed(2), h: +h.toFixed(2), piece: got.filter((p) => short(p.frame) === PAIR_PIECE).length, group: got.filter((p) => short(p.frame) === GROUP).length, nearest_L: got.length ? +Math.min(...got.map((p) => Math.hypot(p.x - START.x, p.y - START.y))).toFixed(2) : null });
      expect(got.length, `${window}, ${said}: pictures that hold the pair, wholly in the picture a level starts in`).toBeGreaterThan(0);
    }
  });

  it('a Walled Courtyard: its legal square holds the pair, laid about its pillars\' feet as the game lays it', { timeout: SUMS_MS }, () => {
    const half = settingNumber('courtyard_size_L') / 2;
    const feet = feetOf({ x0: START.x - half, y0: START.y - half, x1: START.x + half, y1: START.y + half });
    expect(feet, 'the Courtyard has its pillars\' feet').toBeDefined();
    const got = whole(decals(START.x, START.y, 2 * half, 2 * half, KEEP, [], undefined, feet), ON_FIELD, START.x, START.y, 2 * half, 2 * half);
    say({ shape: WALLED_COURTYARD, levels: BY_SHAPE.get(WALLED_COURTYARD), side: 2 * half, piece: got.filter((p) => short(p.frame) === PAIR_PIECE).length, group: got.filter((p) => short(p.frame) === GROUP).length, nearest_L: got.length ? +Math.min(...got.map((p) => Math.hypot(p.x - START.x, p.y - START.y))).toFixed(2) : null });
    expect(got.length, 'pictures that hold the pair, wholly inside the Courtyard\'s walls').toBeGreaterThan(0);
  });

  it('a Bridge: the deck along the picture a level starts in holds the group\'s quiet twin, in each of the four windows, at the data\'s start and at a view of 1', { timeout: SUMS_MS }, () => {
    const half = settingNumber('bridge_width_L') / 2;
    const deck: Deck = { y0: START.y - half, y1: START.y + half };
    for (const { said, start } of STARTS) for (const window of FOUR) {
      const { w } = shown(window, start);
      const got = whole(decals(START.x, START.y, w, 2 * half, KEEP, [], deck), [ON_DECK], START.x, START.y, w, 2 * half);
      say({ shape: BRIDGE, levels: BY_SHAPE.get(BRIDGE), window, start, said, w: +w.toFixed(2), deck: 2 * half, twin: got.length, nearest_L: got.length ? +Math.min(...got.map((p) => Math.hypot(p.x - START.x, p.y - START.y))).toFixed(2) : null });
      expect(got.length, `${window}, ${said}: the deck's ${ON_DECK}, wholly between the walls along the picture a level starts in`).toBeGreaterThan(0);
    }
  });
});
