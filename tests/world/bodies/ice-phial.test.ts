// THE FIFTH WAY'S COST, MEASURED IN THE REAL LEVEL AT A PHIAL'S FREEZE (the lead's order of Dec 6, 2026, 8:18 AM MT:
// "(1) the draws MEASURED, not read: ... on a real level with a Freeze at its fullest (139 held at once if a ride
// gives it), frame at the 95th and draw calls a frame before and after; if it costs more than a tenth of the frame,
// the added lay only over a mark"; and "(4) ONE trial beside it ...: the added lay in the ice's colour and not the
// body's own"). The measure is a browser's (src/world/bodies/dev/ice-phial.mjs, assets-src/body-ice/phial-proof.py),
// kept in assets-src/body-ice/proof/phial-measures.json. This file holds the figures of that measure, and that
// nothing the measure stands on has changed since: a change of the ice or of the bodies' painter after the measure is
// red here until it is measured again. THE TIMES ARE OF A SOFTWARE DRAWING on the builders' machine: what a phone's
// own chip makes of the same draws is UNKNOWN here.
// ON DEC 16, 2026 THE TIME STOOD UNDER THE TENTH (1.073 in the stand-in) AND THE BAR WAS TAKEN OFF (the lead's pr466).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pageRowOf } from '../../../src/world/bodies/dev/rows.mjs';

type Calls = { draws: number; indices: number; frost: number };
type Time = { pictures: number; median: number; ninetyFifth: number; worst: number };
type Share = { median: number; ninetyFifth: number };
type Figures = Record<'tint' | 'all' | 'shape', { luminance: number; blueLessRed: number }>;
type Case = {
  window: string; capRow: string; ride: string; step: number; into: number; freeze: string; inView: number; held: { all: number; inView: number; bakedInView: number };
  drawCalls: Record<'game' | 'built' | 'tint' | 'all' | 'shape', Calls>;
  timeMs: Record<'game' | 'built' | 'tint' | 'all' | 'shape', Time> & Record<'builtOverTint' | 'allOverTint' | 'shapeOverTint', Share>;
  builtNotTintPx?: number; bodies?: Record<'palest' | 'darkest', { part: string; touchedPx: number; pairsLeastPx: number; figures: Figures }>; sheet?: string;
};
const M = JSON.parse(readFileSync(resolve('assets-src/body-ice/proof/phial-measures.json'), 'utf8')) as {
  tree: string; into: number; drawing: string; picturesTimed: number; sources: Record<string, string>; cases: Record<string, Case>;
  notHad: Record<string, string>;
  ownRides: Record<string, { sha256: string; bytes: number }>;
  heaviest: {
    now: { madeAnew: boolean; ofThisTree: boolean; case: string; window: string; heldInView: number; inView: number; ride: string; freeze: string };
    everMeasured: { madeAnew: boolean; ofThisTree: boolean; heldInView: number; inView: number; window: string; ride: string; freeze: string; recordTree: string; from: string; statedByTheLead: string };
    weakerThanEverMeasured: boolean;
    countedBy: string;
    mostHeldInAll: { case: string; window: string; heldInAll: number; heldInView: number; inView: number; ride: string };
  };
};
/** The order's own word: "more than a tenth of the frame". PICK (bodies builder): read as the time of one picture of the level against the same picture with the colour alone. No number of the game. */
const TENTH = 1.1;
/** The draw calls an added picture costs: it ends a batch before it and after it. */
const A_BODY = 2;
/** The real Freezes (the rules' own, by a Stillwater Phial of a stored ride) and the page's stand-in for a fuller screen than any stored ride gives. */
const REAL = ['wide', 'phoneUpright', 'phoneSideways'] as const;
/**
 * THE CASE THE STORED RIDES DID NOT GIVE, AND ITS OWN RIDE (Dec 7, 2026). On the joined head 86ef8dca of round T56 the
 * rides were recorded anew and neither judged ride of the sideways phone bore a Stillwater Phial, so the case stood in
 * `notHad` (the lead's ruling of 4:54 AM MT). RULED 5:54 AM MT: "the ride is YOUR MEASURES OWN, no judged view moves";
 * the capture builder made it by his --ride (LA1.1, rider none, the sideways phone, seed 20261203) and the bodies
 * builder commits it in OWN_RIDES. The case is back among the real ones and nothing is named in `notHad`: a case named
 * there again is red here until this list names it.
 */
const NOT_HAD: readonly string[] = [];
/** The folder of the rides that are this measure's own (no judged view, no ride of the gate): the record holds each by its sum. */
const OWN_RIDES = 'src/world/bodies/dev/rides';
const STAND_IN = 'cap';
/**
 * THE STAND-IN AT EACH WINDOW'S CAP (the keeper's row O1216; work/manager/BUILD-53.md point 6 (d): "And MEASURED: the
 * frame's time with a whole pack frozen at each window's cap"): a stand-in a window, each on the judged ride of land 1's
 * first level in that window's own shape, every living body of its fullest view shown frozen. `cap` is the computer's.
 */
const CAPS: Record<string, string> = { cap: 'wide', capIpad: 'ipad', capPhoneUpright: 'phoneUpright', capPhoneSideways: 'phoneSideways' };
const ALL = [...REAL, ...Object.keys(CAPS)];

describe('THE FIFTH WAY\'S COST IN THE REAL LEVEL AT A PHIAL\'S FREEZE, MEASURED (assets-src/body-ice/proof/phial-measures.json)', () => {
  it('the measure is of this ice and this painter: nothing it stands on has changed since (else: ice-phial.mjs and phial-proof.py again)', () => {
    expect(Object.keys(M.sources).sort()).toEqual(['src/world/bodies/ice.ts', 'src/world/bodies/regular.ts']);
    for (const [path, sum] of Object.entries(M.sources)) {
      expect(`${path} ${createHash('sha256').update(readFileSync(resolve(path))).digest('hex')}`).toBe(`${path} ${sum}`);
    }
    expect(M.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
  });

  it('the Freezes: the rules\' own on the computer and on the phone held upright and sideways, every held body in view of a baked part or nearly; the fuller screen is the page\'s stand-in and is said so', () => {
    expect(Object.keys(M.cases).sort()).toEqual([...ALL].sort());
    for (const name of REAL) {
      const c = M.cases[name]!;
      // each real case is of the window it is named by: the caps' window is asked below, a real case's was asked by no line
      expect(c.window, name).toBe(name);
      expect(c.freeze.startsWith('the rules\' own: the Stillwater Phial touched')).toBe(true);
      expect(c.held.bakedInView).toBeGreaterThan(0);
      expect(c.held.inView).toBeLessThanOrEqual(c.inView);
      // drawn some steps into the Freeze, never more than the probe's own count; fewer where the level ends on the Freeze
      expect(c.into).toBeGreaterThan(0);
      expect(c.into).toBeLessThanOrEqual(M.into);
    }
    const cap = M.cases[STAND_IN]!;
    expect(cap.freeze.startsWith('A STAND-IN OF THE PAGE')).toBe(true);
    // fuller than either real Freeze: every body in view held
    expect(cap.held.inView).toBe(cap.inView);
    for (const name of REAL) expect(cap.held.bakedInView).toBeGreaterThan(M.cases[name]!.held.bakedInView);
  });

  it('THE FRAME\'S TIME WITH A WHOLE PACK FROZEN IS MEASURED AT EACH WINDOW\'S CAP (O1216): a stand-in a window, in that window, of its own cap row, every body in view held, fuller than the rules\' own Freeze of that window, each way timed', () => {
    expect(Object.values(CAPS).sort()).toEqual(['ipad', 'phoneSideways', 'phoneUpright', 'wide']);
    for (const [name, window] of Object.entries(CAPS)) {
      const c = M.cases[name];
      expect(c === undefined ? `${name}: not measured` : `${name}: ${c.window}, ${c.capRow}`).toBe(`${name}: ${window}, ${pageRowOf(window)}`);
      if (c === undefined) continue;
      expect(c.freeze.startsWith('A STAND-IN OF THE PAGE'), name).toBe(true);
      expect(c.held.inView, name).toBe(c.inView);
      expect(c.held.inView, name).toBeGreaterThan(0);
      for (const real of REAL) if (M.cases[real]!.window === window) expect(c.held.inView, `${name} beside ${real}`).toBeGreaterThan(M.cases[real]!.held.inView);
      for (const way of ['built', 'tint', 'all', 'shape'] as const) {
        expect(c.timeMs[way].pictures, `${name} ${way}`).toBe(M.picturesTimed);
        expect(c.timeMs[way].median, `${name} ${way}`).toBeGreaterThan(0);
        expect(c.timeMs[way].ninetyFifth, `${name} ${way}`).toBeGreaterThanOrEqual(c.timeMs[way].median);
      }
    }
  });

  it('THE SIDEWAYS PHONE\'S FREEZE IS OF A RIDE THE FOLDERS HOLD, a judged ride of its window or the measure\'s own; the own rides are files of the bodies\' own folder that the record holds by their sums: an own ride made anew is red here until it is measured again', () => {
    const own = readdirSync(resolve(OWN_RIDES)).filter((f) => f.endsWith('.json')).map((f) => `${OWN_RIDES}/${f}`).sort();
    expect(own.length).toBeGreaterThan(0);
    expect(Object.keys(M.ownRides).sort()).toEqual(own);
    for (const path of own) {
      const bytes = readFileSync(resolve(path));
      expect(`${path} ${bytes.length} ${createHash('sha256').update(bytes).digest('hex')}`).toBe(`${path} ${M.ownRides[path]!.bytes} ${M.ownRides[path]!.sha256}`);
    }
    // TURNED BY THE LEAD'S pr466 (3), Dec 16, 2026, 9:41 AM MT, which mends the ruling of Dec 7 in this one point: where
    // a judged ride of the window bears a Phial, the measure takes the fullest of its listed rides (ice-phial.mjs, CASES),
    // and no judged view moves. So the case's ride is a file the judged folder holds in the case's window (by the
    // window's word in the file's name: tools/lib/judged-ride.mjs, replayName), or a file of the bodies' own folder:
    // read from the folders, not typed. It was "a file of the own folder" alone. The own ride stays as it lies.
    // BY THE LEAD'S pr479 (2) AND (3), Dec 16, 2026, 11:26 AM MT: the line stands at the WINDOW alone and no level is
    // typed; and a judged ride is held here BY ITS NAME ALONE: the record holds no sum of a judged ride (the own
    // rides' sums it holds are asked above) and none is typed by hand. Both are asked once the maker writes them.
    const c = M.cases.phoneSideways!, word = c.window.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    const judged = readdirSync(resolve('judged')).filter((f) => new RegExp(`-seed-\\d+-${word}\\.json$`).test(f)).map((f) => `judged/${f}`);
    expect([...own, ...judged]).toContain(c.ride);
  });

  it('THE CASE NOT HAD is said by name with its rides and its reason, and is no case of the record', () => {
    expect(Object.keys(M.notHad).sort()).toEqual([...NOT_HAD].sort());
    for (const name of NOT_HAD) {
      expect(M.cases[name]).toBeUndefined();
      expect(M.notHad[name]).toMatch(/^no stored ride of this window touches a Stillwater Phial \(played with the rules alone: judged\/[^)]*-phone-sideways\.json, judged\/[^)]*-phone-sideways\.json\)$/);
    }
  });

  it('THE HEAVIEST CASE IS SAID TWICE AND NEVER MIXED: the heaviest real case of this tree, made anew and of this tree; and beside it the heaviest ever measured, said as not made anew and not of this tree; and whether the measure is weaker than it was', () => {
    const h = M.heaviest;
    const most = [...REAL].reduce((best, name) => (M.cases[name]!.held.inView > M.cases[best]!.held.inView ? name : best));
    expect(h.now.case).toBe(most);
    expect(h.now.window).toBe(M.cases[most]!.window);
    expect(h.now.ride).toBe(M.cases[most]!.ride);
    expect(h.now.heldInView).toBe(M.cases[most]!.held.inView);
    // the lead's ruling of Dec 7, 2026, 11:53 AM MT: "heaviest.now says madeAnew true and ofThisTree true; everMeasured
    // stays and says both false; weakerThanEverMeasured true until a ride gives 94 or more"
    expect(h.now.madeAnew).toBe(true);
    expect(h.now.ofThisTree).toBe(true);
    expect(h.everMeasured.madeAnew).toBe(false);
    expect(h.everMeasured.ofThisTree).toBe(false);
    expect(h.everMeasured.window).toBe('phoneSideways');
    expect(h.everMeasured.recordTree.slice(0, 40)).not.toBe(M.tree.slice(0, 40));
    // no reader may take this record's heaviest case for the worst of the game while it holds fewer
    expect(h.weakerThanEverMeasured).toBe(h.now.heldInView < h.everMeasured.heldInView);
  });

  // The lead's ruling of Dec 7, 2026, 12:39 PM MT: "heaviest.now by held in view ..., as the 94 is counted; say in the
  // record that the sideways case holds more in all ... and fewer in view". So the record says by which count its
  // heaviest case is the heaviest, and names beside it the real case that holds the most bodies in all, with both counts.
  it('THE COUNT IS NAMED: the heaviest case is the heaviest by the bodies held IN VIEW; the real case that holds the most IN ALL is named beside it with both its counts, so that neither is taken for the other', () => {
    const h = M.heaviest;
    expect(h.countedBy).toBe('held in view');
    const most = [...REAL].reduce((best, name) => (M.cases[name]!.held.all > M.cases[best]!.held.all ? name : best));
    const c = M.cases[most]!;
    expect(h.mostHeldInAll).toEqual({ case: most, window: c.window, heldInAll: c.held.all, heldInView: c.held.inView, inView: c.inView, ride: c.ride });
    expect(h.mostHeldInAll.heldInAll).toBeGreaterThanOrEqual(M.cases[h.now.case]!.held.all);
    expect(h.mostHeldInAll.heldInView).toBeLessThanOrEqual(h.now.heldInView);
  });

  it('THE DRAW CALLS: the fifth way on every held body adds one picture a held baked body and two draw calls a picture; the trial costs the same', () => {
    for (const name of ALL) {
      const d = M.cases[name]!.drawCalls;
      // the added pictures the page counts are those of every painter's call: of the bodies in view, of those a little
      // outside it, and of a call the scene makes to MEASURE a body (which draws nothing): so the draw calls added lie
      // between two a held baked body in view and two an added picture counted
      const held = M.cases[name]!.held.bakedInView, added = d.all.draws - d.tint.draws;
      expect(d.all.frost).toBeGreaterThanOrEqual(held);
      expect(added).toBeGreaterThanOrEqual(A_BODY * held);
      expect(added).toBeLessThanOrEqual(A_BODY * d.all.frost);
      expect([d.shape.draws, d.shape.frost]).toEqual([d.all.draws, d.all.frost]);
      expect(d.tint.frost).toBe(0);
    }
  });

  // WEAKER SINCE THE RIDES OF ROUND T52 (Dec 6, 2026, on main 7e5612b0): the stored rides were made anew and their
  // fullest Freeze by a Phial on the computer holds fewer bodies than the ride this was first measured on. MEASURED in
  // that Freeze, twice the same day, each run alone: the added picture on every held body cost about a tenth and under
  // a tenth at the median (the two figures are in work/reports/bodies_builder.md). So the rules' own Freezes are held
  // to cost MORE than the colour alone. THE TENTH WAS HELD where the screen is fullest, in the stand-in, UNTIL DEC 16,
  // 2026 (the lead's pr466 (4)); since then no time of the stand-in is held to a bar in this test: its lines hold the
  // stand-in's count of draw calls and that its quotient is the division of its two medians. A time of a software
  // drawing moves from run to run: the draw calls (the test above) do not.
  it('THE REASON OF THE ORDER\'S SECOND HALF, BY THE COUNT (pr466): laid on every held body the added picture adds no fewer draw calls over the colour alone than there are held bodies in view on the fullest screen (the stand-in), its quotient is the division of the two medians written, and it costs more than the colour alone in the rules\' own Freezes', () => {
    // TURNED BY THE LEAD'S pr466 (4), Dec 16, 2026, 9:41 AM MT. This line held the stand-in's time over the colour alone
    // to more than a tenth, and that time moves from run to run (1.103 in the record of Dec 6, called narrow then; 1.073
    // on Dec 16). It holds no time to a bar now. It holds the count: the lay on every held body adds no fewer draw calls
    // over the colour alone than there are held bodies in view; and that the quotient written is the division of the two
    // medians written. THE COUNT LINE IS A GUARD BEHIND THE TEST ABOVE (the lead's pr479 (6)), which asks of every case
    // two draw calls a held BAKED body in view: the stronger ask wherever half or more of the held in view are baked
    // (MEASURED Dec 16, 2026 in the record of that day: all were; no line asks it). The order of Dec 6 stands and the game is as built, the added picture over a
    // mark alone (the last test of this file holds its time under a tenth over the colour alone in every case).
    const cap = M.cases[STAND_IN]!;
    expect(cap.drawCalls.all.draws - cap.drawCalls.tint.draws).toBeGreaterThanOrEqual(cap.held.inView);
    expect(cap.timeMs.allOverTint.median).toBeCloseTo(cap.timeMs.all.median / cap.timeMs.tint.median, 3);
    for (const name of REAL) expect(M.cases[name]!.timeMs.allOverTint.median).toBeGreaterThan(1);
    expect(M.picturesTimed).toBeGreaterThanOrEqual(100);
    // every real Freeze's time is of that many pictures, each way: the caps' are asked above (O1216), the real cases' were asked by no line
    for (const name of REAL) for (const way of ['built', 'tint', 'all', 'shape'] as const) expect(M.cases[name]!.timeMs[way].pictures, `${name} ${way}`).toBe(M.picturesTimed);
  });

  it('THE TRIAL BESIDE IT, in the pixels the added picture changes on the bodies shown (the palest and the darkest floor of each window): the ice\'s colour added makes them colder than the body\'s own picture added does, by more than that makes them over the colour alone; and paler, the dark edge with them', () => {
    for (const name of REAL) {
      const shown = M.cases[name]!.bodies!;
      expect(Object.keys(shown).sort()).toEqual(['darkest', 'palest']);
      for (const b of Object.values(shown)) {
        // the sheet sets no two cuts side by side that are one picture
        expect(b.pairsLeastPx).toBeGreaterThan(0);
        // and the added picture touches the body shown: the figures below are of pixels, not of none (found by reading, row of the sweep)
        expect(b.touchedPx).toBeGreaterThan(0);
        const f = b.figures;
        expect(f.shape.blueLessRed - f.all.blueLessRed).toBeGreaterThan(Math.abs(f.all.blueLessRed - f.tint.blueLessRed));
        expect(f.shape.luminance).toBeGreaterThan(f.all.luminance);
        expect(f.all.luminance).toBeGreaterThan(f.tint.luminance);
      }
    }
  });

  it('THE GAME AS BUILT (the added picture over a danger mark alone): its draw calls are the game\'s with no wrap, two a held body over a mark and none for any other, and its picture costs less than a tenth more than the colour alone in every case', () => {
    for (const name of ALL) {
      const c = M.cases[name]!, d = c.drawCalls;
      expect(d.built.draws).toBe(d.game.draws);
      expect(d.built.draws - d.tint.draws).toBeLessThanOrEqual(A_BODY * d.built.frost);
      expect(d.built.frost).toBeLessThan(d.all.frost);
      expect(c.timeMs.builtOverTint.median).toBeLessThan(TENTH);
    }
  });
});
