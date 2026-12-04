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
  atTheWindows: Record<string, { patches: { after: number; passes: boolean }[] }>;
};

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

  it('passes at the pixels of each of the four windows too', () => {
    expect(Object.keys(proof.atTheWindows).length).toBe(4);
    for (const [name, w] of Object.entries(proof.atTheWindows)) {
      expect(w.patches.length, name).toBe(9);
      for (const p of w.patches) expect(p.after, name).toBeGreaterThanOrEqual(proof.passAtLeast);
    }
  });
});
