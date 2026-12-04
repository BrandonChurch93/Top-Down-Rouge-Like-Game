// The pass number of the rider's edge (game-plan/BALANCE-feel.md, the bullet `Pass number`): what
// assets-src/rider/contrast-pass.py measured, held against the plan's own line, and held to the rig that stands.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const read = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');
const proof = JSON.parse(read('assets-src/rider/proof/contrast.json')) as {
  plan: string; passAtLeast: number; percentile: number; reachPx: number; rigHeightPx: number;
  madeFrom: { sha256: string };
  atThePlansHeight: { patches: { patch: string; before: number; after: number; passes: boolean; keys: Record<string, { after: number }> }[] };
  atTheWindows: Record<string, { pxPerL: number; patches: { patch: string; after: number; before: number; band: number; bare: number; passes: boolean }[] }>;
  windowsFloor: { land: string; value: number; by: string };
};
const marks = JSON.parse(read('assets-src/rider/contrast-marks.json')) as { windowsFloor: { land: string; value: number; by: string } };

describe('the contrast pass of the rider\'s edge', () => {
  it('is measured by the plan\'s own numbers, read out of the plan\'s line', () => {
    const line = read('game-plan/BALANCE-feel.md').split('\n').find((l) => l.startsWith('- **Pass number:**'));
    expect(line).toBeDefined();
    const [, height, patches, percentile, pass, reach] = /at (\d+) px full rig height, on each of (\w+) representative floor patches, the (\d+)th-percentile contour contrast must be at least `([\d.]+):1`.*?within (\d+) px/.exec(line!)!;
    expect(proof.rigHeightPx).toBe(Number(height));
    expect(proof.percentile).toBe(Number(percentile));
    expect(proof.passAtLeast).toBe(Number(pass));
    expect(proof.reachPx).toBe(Number(reach));
    expect(patches).toBe('nine');
    expect(proof.atThePlansHeight.patches.length).toBe(9);
  });

  it('was made on the rig that stands: every key and edge of both folders and rig.json, by their sha256', () => {
    const files: string[] = [];
    for (const part of ['mount-destrier', 'rider']) {
      for (const dir of ['keys', 'edge']) {
        for (const name of readdirSync(join(ROOT, 'assets-src', part, dir))) files.push(`assets-src/${part}/${dir}/${name}`);
      }
    }
    files.push('src/world/rider/rig.json');
    const sha = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');
    const lines = files.sort().map((f) => `${f} ${sha(f)}`);
    expect(createHash('sha256').update(lines.join('\n')).digest('hex')).toBe(proof.madeFrom.sha256);
  });

  it('passes on each of the nine floor patches of LA1 at the plan\'s rig height, on every key of the gallop and the halt, and the edge lowers no patch', () => {
    for (const p of proof.atThePlansHeight.patches) {
      expect(p.passes, p.patch).toBe(true);
      expect(p.after, p.patch).toBeGreaterThanOrEqual(proof.passAtLeast);
      expect(p.after, p.patch).toBeGreaterThanOrEqual(p.before);
      for (const [key, k] of Object.entries(p.keys)) expect(k.after, `${p.patch} ${key}`).toBeGreaterThanOrEqual(proof.passAtLeast);
    }
  });

  // Until Dec 4, 2026, 3:55 PM MT this clause held the plan's line at the windows' own pixels too. With the
  // standing pale line gone (the lead's ruling of 2:47 PM MT: `the knight keeps 3.0 as his gate (he holds 3.15 at
  // the least)`) he holds the line at the plan's height, which is the gate of the clause above, and falls under it
  // at the pixels of three windows (MEASURED, assets-src/rider/proof/contrast.json, `summary`).
  // PICK (the knight's painter's, named to the lead in the hand-in of the outline's bake; game-plan/BALANCE-feel.md
  // l.217 names one size, `91 px full rig height`): the gate is the plan's height alone; at the windows' pixels the
  // number is REPORTED, each patch saying truly whether it holds the line, and with the whole pale line (the
  // strength at 1) the line is held there as before.
  it('is measured at the pixels of each of the four windows too, nine patches each, each saying truly whether it holds the plan\'s line; with the whole pale line it holds it', () => {
    const strength = (JSON.parse(read('src/data/settings.json')) as Record<string, { value: number }>)['edge_ivory_strength']!.value;
    expect(Object.keys(proof.atTheWindows).length).toBe(4);
    for (const [name, w] of Object.entries(proof.atTheWindows)) {
      expect(w.patches.length, name).toBe(9);
      for (const p of w.patches) {
        expect(p.passes, name).toBe(p.after >= proof.passAtLeast);
        if (strength === 1) expect(p.after, name).toBeGreaterThanOrEqual(proof.passAtLeast);
      }
    }
  });

  // The lead's ruling of Dec 4, 2026, 3:56 PM MT, point 3: `A marked floor at the windows on land 1: no patch's band
  // under 2.5 (your least is 2.70, the iPad). A patch under it stops the bake and comes to me. A working pick for
  // land 1 alone`. The number lies in assets-src/rider/contrast-marks.json and nowhere else; the script reads it,
  // writes it into the proof and writes no proof at all when a patch lies under it.
  it('holds the marked floor of the windows on land 1: the proof was measured against the mark that stands, and no patch\'s band lies under it', () => {
    expect(marks.windowsFloor.land).toBe('la1');
    expect(marks.windowsFloor.by).toContain('3:56 PM MT');
    expect(marks.windowsFloor.value).toBeLessThan(proof.passAtLeast);
    expect(proof.windowsFloor).toEqual(marks.windowsFloor);
    for (const [name, w] of Object.entries(proof.atTheWindows)) {
      for (const p of w.patches) expect(p.band, `${name}, ${p.patch}`).toBeGreaterThanOrEqual(marks.windowsFloor.value);
    }
  });

  // The same ruling, point 2: `At the windows report TWO numbers a patch: the band as measured today (the dark edge
  // against the ground) and the figure inside the edge against the same ground`.
  it('says two numbers a patch at the windows: the band, and the figure inside the edge against the same ground', () => {
    const said: string[] = [];
    for (const [name, w] of Object.entries(proof.atTheWindows)) {
      for (const p of w.patches) {
        expect(p.band, `${name}, ${p.patch}`).toBe(p.after);
        expect(p.bare, `${name}, ${p.patch}`).toBe(p.before);
        for (const n of [p.band, p.bare]) expect(Number.isFinite(n) && n >= 1, `${name}, ${p.patch}`).toBe(true);
      }
      said.push(`${name} (${w.pxPerL} px a L), band / the figure inside the edge: ${w.patches.map((p) => `${p.patch} ${p.band.toFixed(2)} / ${p.bare.toFixed(2)}`).join('; ')}`);
    }
    expect(said.length).toBe(4);
    console.info(`the knight at the windows' own pixels, the pass ${proof.passAtLeast}, the marked floor ${proof.windowsFloor.value}\n${said.join('\n')}`);
  });
});
