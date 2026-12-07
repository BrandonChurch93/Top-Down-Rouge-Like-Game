// THE ADDED KEY, ONE SHEET AND NOTHING WIRED (the lead's line of Dec 6, 2026, 10:30 PM MT: "the bodys own key added over
// itself in the hits colour, to keep the darkest lines: ONE SHEET FIRST, yes: a dark body and a pale body, Flashing on and
// reduced, beside the flat shape of today, at true size; nothing wired").
// The measure is a browser's (src/world/bodies/dev/added-hit-still.mjs, assets-src/body-common/added-hit-proof.py), kept
// in assets-src/body-common/proof/added-hit.json. This file holds what the sheet says of it: how the two bodies were
// found, that each way laid what its name says, and the order of the figures the sheet's faults and pick stand on.
// It holds NO way of the game to lay a hit: the game lays the flat shape (boss-hit-cap.test.ts, frozen.test.ts).
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEAD_FUSE } from '../../../src/world/effects/deadfuse';
import { reducedHitTint } from '../../../src/world/bodies/plan';

type Cell = { blownPct: number; nearWhitePct: number; meanL: number; linesL: number; fillL: number; linesKeptPct: number; liftL: number; hitLays: number; addedLays: number };
type Body = { look: string; form: string; bodyPx: number; linesPx: number; fillPx: number; none: { meanL: number; linesL: number; fillL: number }; on: Record<string, Cell>; reduced: Record<string, Cell> };
type Ranked = { look: string; form: string; bodyPx: number; meanL: number };
const PROOF = 'assets-src/body-common/proof';
const M = JSON.parse(readFileSync(resolve(PROOF, 'added-hit.json'), 'utf8')) as {
  tree: string; colours: { name: string; rgb: number }[]; ruled: number; adds: number[]; capped: { rgb: number; alpha: number; ticks: number }; floor: string;
  picked: { window: string; dark: Ranked; pale: Ranked; rank: Ranked[]; left: { look: string; why: string }[] };
  windows: Record<string, Record<string, Body>>;
  sheet: { file: string; bytes: number; width: number; height: number };
};
/** The lead's rule of Dec 3, 2026, 1:03 AM MT for a proof sheet: at most 3 MB a file; and the width the lead reduces a sheet to for his look (his mail of Dec 6, 10:02 PM MT). Numbers of the kit, not of the game. */
const SHEET_LIMIT = 3_000_000, LOOK_WIDTH = 1500;
const FLAT = ['flat-plain', 'flat-ruled'];
const added = (): string[] => M.adds.map((n) => `added-${n}`);
const bodies = (): { at: string; name: string; b: Body }[] => Object.entries(M.windows).flatMap(([w, v]) => Object.entries(v).map(([name, b]) => ({ at: `${w}, ${name}`, name, b })));

describe('THE ADDED KEY: THE SHEET\'S MEASURE (assets-src/body-common/proof/added-hit.json), NOTHING WIRED', () => {
  it('the stills are of a tree with no uncommitted file, of the computer and the upright phone, on the darkest floor, a dark and a pale body', () => {
    expect(M.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(Object.keys(M.windows)).toEqual(['wide', 'phoneUpright']);
    expect(M.floor).toBe('darkest');
    for (const v of Object.values(M.windows)) expect(Object.keys(v)).toEqual(['dark', 'pale']);
    for (const { at, b } of bodies()) { expect(b.bodyPx, at).toBeGreaterThan(0); expect(b.linesPx, at).toBeGreaterThan(0); expect(b.fillPx, at).toBeGreaterThan(b.linesPx); }
  });

  it('the two bodies were found by a measure: the darkest and the palest of the regulars ranked, each ranked once, the flock left out and said', () => {
    const rank = M.picked.rank;
    expect(rank.length).toBeGreaterThan(2);
    expect(new Set(rank.map((r) => r.look)).size).toBe(rank.length);
    rank.forEach((r, n) => { expect(r.form).toBe('regular'); if (n > 0) expect(r.meanL, r.look).toBeGreaterThanOrEqual(rank[n - 1]!.meanL); });
    expect(M.picked.dark).toEqual(rank[0]);
    expect(M.picked.pale).toEqual(rank[rank.length - 1]);
    expect(M.picked.pale.meanL).toBeGreaterThan(M.picked.dark.meanL);
    for (const v of Object.values(M.windows)) { expect(v['dark']!.look).toBe(M.picked.dark.look); expect(v['pale']!.look).toBe(M.picked.pale.look); }
    for (const l of M.picked.left) { expect(rank.some((r) => r.look === l.look), l.look).toBe(false); expect(l.why.length, l.look).toBeGreaterThan(0); }
  });

  it('the colours are the game\'s own by their names: plain the hit\'s own, the ruled one the dead fuse\'s warm white; the pale lay is plan.ts\'s reducedHitTint', () => {
    const rgb = Object.fromEntries(M.colours.map((c) => [c.name, c.rgb]));
    expect(Object.keys(rgb)).toEqual(['plain', 'ruled']);
    expect(rgb['plain']).toBe(reducedHitTint().rgb);
    expect(rgb['ruled']).toBe(DEAD_FUSE.warmWhite);
    expect(M.ruled).toBe(DEAD_FUSE.warmWhite);
    expect(M.capped.rgb).toBe(reducedHitTint().rgb);
    expect(M.capped.alpha).toBe(reducedHitTint().alpha);
  });

  it('each way laid what its name says: a flat shape and no key, or the key so many times for each shape asked', () => {
    expect(M.adds.every((n, i) => Number.isInteger(n) && n > 0 && (i === 0 || n > M.adds[i - 1]!))).toBe(true);
    for (const { at, b } of bodies()) for (const word of ['on', 'reduced'] as const) {
      expect(Object.keys(b[word]), at).toEqual([...FLAT, ...added()]);
      for (const how of FLAT) { expect(b[word][how]!.hitLays, `${at}, ${word}, ${how}`).toBeGreaterThan(0); expect(b[word][how]!.addedLays, `${at}, ${word}, ${how}`).toBe(0); }
      M.adds.forEach((n) => expect(b[word][`added-${n}`]!.addedLays, `${at}, ${word}, added ${n}`).toBe(n * b[word][`added-${n}`]!.hitLays));
    }
  });

  it('with Flashing on the flat shape leaves no line of the body and lifts it most; the added key keeps the lines and lifts more with each add, never as much as the flat shape', () => {
    for (const { at, b } of bodies()) {
      const weakestFlat = Math.min(...FLAT.map((how) => b.on[how]!.liftL));
      for (const how of FLAT) expect(b.on[how]!.linesKeptPct, `${at}, ${how}`).toBeLessThanOrEqual(0);
      added().forEach((how, n) => {
        const c = b.on[how]!;
        expect(c.linesKeptPct, `${at}, ${how}`).toBeGreaterThanOrEqual(100);
        expect(c.linesL, `${at}, ${how}`).toBeLessThan(c.fillL);
        expect(c.liftL, `${at}, ${how}`).toBeGreaterThan(0);
        expect(c.liftL, `${at}, ${how}`).toBeLessThan(weakestFlat);
        if (n > 0) expect(c.liftL, `${at}, ${how}`).toBeGreaterThan(b.on[added()[n - 1]!]!.liftL);
      });
    }
  });

  it('the added key\'s pulse grows with the body\'s own paleness (the sheet\'s fault 3): each count of adds lifts the dark body less than the pale one, in each window and under each word', () => {
    for (const v of Object.values(M.windows)) for (const word of ['on', 'reduced'] as const) for (const how of added()) expect(v['dark']![word][how]!.liftL, `${word}, ${how}`).toBeLessThan(v['pale']![word][how]!.liftL);
    // the flat shape does the other thing: it lifts the dark body more, to the one pale shape
    for (const v of Object.values(M.windows)) for (const how of FLAT) expect(v['dark']!.on[how]!.liftL, how).toBeGreaterThan(v['pale']!.on[how]!.liftL);
  });

  it('under Flashing reduced every way is weaker than under on, and the flat veil keeps a share of the lines between none and all', () => {
    for (const { at, b } of bodies()) {
      for (const how of [...FLAT, ...added()]) { expect(b.reduced[how]!.liftL, `${at}, ${how}`).toBeGreaterThan(0); expect(b.reduced[how]!.liftL, `${at}, ${how}`).toBeLessThan(b.on[how]!.liftL); }
      for (const how of FLAT) { expect(b.reduced[how]!.linesKeptPct, `${at}, ${how}`).toBeGreaterThan(0); expect(b.reduced[how]!.linesKeptPct, `${at}, ${how}`).toBeLessThan(100); }
    }
  });

  it('the one sheet is there, under the limit of a proof sheet, of the size its name says, and no wider than the width the lead looks at', () => {
    const path = resolve(PROOF, M.sheet.file);
    expect(existsSync(path), M.sheet.file).toBe(true);
    expect(statSync(path).size).toBe(M.sheet.bytes);
    expect(M.sheet.bytes).toBeLessThanOrEqual(SHEET_LIMIT);
    expect(M.sheet.file).toMatch(/^Dusk Knight - .*, main [0-9a-f]{8} - \d+x\d+\.jpg$/);
    expect(M.sheet.file.endsWith(` - ${M.sheet.width}x${M.sheet.height}.jpg`)).toBe(true);
    expect(M.sheet.width).toBeLessThanOrEqual(LOOK_WIDTH);
  });
});
