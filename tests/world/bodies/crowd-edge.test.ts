// THE CROWD AT THE SIZE OF THE UPRIGHT PHONE, AS BUILT BESIDE THE DARK EDGE ONE STEP THINNER (the lead's row of Dec 6,
// 2026, 2:14 PM MT: "THE CROWD READS AS ONE DARK MASS AT THE SIZE OF THE UPRIGHT PHONE: one sheet, as built beside the
// outline one step thinner at the scale of the phone alone. The dark outline is the choice of Brandon and stays.").
// A SHEET AND NOTHING BUILT. The measure is a browser's (src/world/bodies/dev/crowd-edge.mjs,
// assets-src/body-common/edge-thin-trial.py, crowd-edge-proof.py), kept in assets-src/body-common/proof/crowd-edge.json.
// This file holds that the trial is what it says: the plan's own widths by name, two stills of one state of the rules
// that differ, and less of the edge's dark in the trial. Whether the crowd reads better is for the eye: no test says it.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';

type Cut = { px: number; differPx: number; seenPx: number; built: { edgeDarkPx: number; luminance: number }; thin: { edgeDarkPx: number; luminance: number } };
const M = JSON.parse(readFileSync(resolve('assets-src/body-common/proof/crowd-edge.json'), 'utf8')) as {
  tree: string; ride: string; window: string; width: number; height: number; pxPerL: number; steps: number; found: { from: number; to: number; step: number; inView: number };
  edge: { darkL: number; insideL: number; darkRgb: string; darkPx: number; insidePx: number };
  thin: { parts: number; files: number; coverageKept: number; script: string };
  rulesHash: Record<'built' | 'thin', string>; stills: Record<'built' | 'built-again' | 'thin', string>;
  inView: number; band: { bodies: number }; square: { side: number; bodies: number }; figures: Record<'window' | 'band' | 'square', Cut>; sheet: string;
};

describe('THE CROWD ON THE UPRIGHT PHONE, THE DARK EDGE ONE STEP THINNER: A TRIAL FOR ONE SHEET (assets-src/body-common/proof/crowd-edge.json)', () => {
  it('the measure is of a tree with no uncommitted file, of a stored ride of the repo, on the upright phone\'s own window', () => {
    expect(M.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(existsSync(resolve(M.ride))).toBe(true);
    expect(existsSync(resolve(M.thin.script))).toBe(true);
    expect(existsSync(resolve('assets-src/body-common/proof', M.sheet))).toBe(true);
    const win = (JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows[M.window]!;
    expect([M.width, M.height]).toEqual([win.width, win.height]);
    expect(M.height).toBeGreaterThan(M.width);
  });

  it('the step is the ride\'s fullest: every step was searched, and the still holds the bodies the search counted', () => {
    expect(M.found.from).toBe(0);
    expect(M.found.to).toBe(M.steps);
    expect(M.found.step).toBeGreaterThan(0);
    expect(M.found.step).toBeLessThanOrEqual(M.steps);
    expect(M.inView).toBe(M.found.inView);
    // a crowd: more bodies than one, and the square shown enlarged holds several of them
    expect(M.square.bodies).toBeGreaterThan(1);
    expect(M.band.bodies).toBeGreaterThanOrEqual(M.square.bodies);
  });

  it('the step thinner is the plan\'s own: the part of the dark edge inside the contour, by name, about one pixel less at this window', () => {
    expect(M.edge.darkL).toBe(settingNumber('edge_dark_L'));
    expect(M.edge.insideL).toBe(settingNumber('edge_dark_inside_L'));
    expect(parseInt(M.edge.darkRgb.slice(1), 16)).toBe(edgeAndShadow().darkRgb);
    expect(M.edge.insideL).toBeLessThan(M.edge.darkL);
    expect(M.edge.darkPx).toBeCloseTo(M.edge.darkL * M.pxPerL, 2);
    expect(M.edge.insidePx).toBeCloseTo(M.edge.insideL * M.pxPerL, 2);
    // one step: the edge drawn loses about a pixel and keeps about one (a line cannot be thinned by less at this size)
    const aPixel = 1, within = 0.25;
    expect(Math.abs(M.edge.darkPx - M.edge.insidePx - aPixel)).toBeLessThan(within);
    expect(Math.abs(M.edge.insidePx - aPixel)).toBeLessThan(within);
    // the trial's sources keep the share of the edge's coverage that the inside part is of the whole edge, or nearly
    const tenth = 0.1;
    expect(Math.abs(M.thin.coverageKept - M.edge.insideL / M.edge.darkL)).toBeLessThan(tenth);
  });

  it('the two stills are of one state of the rules, the picture as built is one picture twice, and the trial is another picture with less of the edge\'s dark', () => {
    expect(M.rulesHash.thin).toBe(M.rulesHash.built);
    expect(M.stills['built-again']).toBe(M.stills.built);
    expect(M.stills.thin).not.toBe(M.stills.built);
    for (const cut of ['window', 'band', 'square'] as const) {
      const f = M.figures[cut];
      // what a reader sees of the difference (differ.py, SEEN) is there, and is the lesser part of what differs at all
      expect(f.seenPx).toBeGreaterThan(0);
      expect(f.seenPx).toBeLessThanOrEqual(f.differPx);
      expect(f.differPx).toBeLessThan(f.px);
      expect(f.thin.edgeDarkPx).toBeLessThan(f.built.edgeDarkPx);
      // less dark laid: the picture is no darker for it
      expect(f.thin.luminance).toBeGreaterThanOrEqual(f.built.luminance);
    }
  });
});
