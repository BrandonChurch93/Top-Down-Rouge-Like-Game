// CASTELLAN VANE, HIS HEAD IN EVERY KEY AFTER THE CUTS (assets-src/body-la1-castellan-vane; work/OWED.md row O1653,
// its fourth: "Phase II heads not of the seven keys ruled, still a tenth off the phase's middle by the head strip:
// p2-v2-tell-3 (24.3 px), p2-v3-strike-1 (24.9), p2-v3-rec-2 (25.4), p2-v3-tell-1 and p2-v2-recopen-1 (by height)";
// the keeper's PICK 1586 of Dec 12, 2026, 6:41 PM MT: "what is left of it ... build it, the failing test first").
// The head strip that said so is of Dec 5 (proof/head-strip.json). Since then the cut made keys smaller and larger
// (Dec 5 and 6), two keys were painted anew and one slid (Dec 10), and heads.json carried or read each box again;
// no script and no test read the strip's own measure on the boxes as they stand. This file does: by the strip's
// measure (a head's width and its height against the middle of its phase's counted keys, a tenth off is off) and by
// the helm table's (the root of the two shares against the phase's guard, its line), and it holds the record
// heads-after.json and the working sheet beside it. THE BOXES ARE READ BY THE PAINTER'S EYE (heads.json, STATED,
// good to about three of the key's pixels): what is held is that the record says what the boxes say today, which of
// the row's five keys the cuts brought in, and which are left. How he reads is a picture's matter, on the sheet.
// No number of the game is typed and no line: the tenth is the strip's record's, the helm's line the table's.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads
// four records, decodes no picture and rides no loop of the game.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const DIR = join(__dirname, '..', '..', '..', 'assets-src', 'body-la1-castellan-vane');
/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** heads.json's own word of its boxes: read by eye, "good to about three of the key's pixels". */
const EYE_PX = 3;
/** PICK: how far a share written to three places may stand from the one reckoned here. */
const SHARE_SLACK = 0.0006;

type Box = [number, number, number, number];
interface Heads { boxes: Record<string, Box>; apart: Record<string, string>; order: { phase: string; what: string; keys: string[] }[]; singles?: { keys: string[] } }
interface Strip { offShare: number; keyToGame: number; phases: { phase: string; off: string[]; byKey: Record<string, { box: Box }> }[] }
interface Table { caughtLine: number }
interface OfKey { box: Box; widthOverMiddle: number; heightOverMiddle: number; helmOverGuard: number; apart?: string }
interface Phase { phase: string; guard: string; counted: number; middle: { width: number; height: number }; off: string[]; caught: string[]; byKey: Record<string, OfKey> }
interface After {
  madeBy: string; says: string; approved: boolean; offShare: number; caughtLine: number; keyToGame: number; phases: Phase[];
  row: { name: string; named: string[]; broughtIn: string[]; left: Record<string, { offBy: string; share: number; helmOverGuard: number; caught: boolean }> };
  boxesNotTheStrips: string[]; sheet: { file: string; bytes: number }; faults: string; pick: string;
}
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(DIR, rel), 'utf8')) as T;
const after = (): After | undefined => (existsSync(join(DIR, 'heads-after.json')) ? json<After>('heads-after.json') : undefined);
const middleOf = (v: number[]): number => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
/** The strip's measure and the helm table's, on the boxes handed in: key px, shares of the phase's middle, the root of the two shares against the guard. */
function reckon(heads: Heads, offShare: number, caughtLine: number): { phase: string; guard: string; counted: number; middle: { width: number; height: number }; off: string[]; caught: string[]; byKey: Record<string, { w: number; h: number; wm: number; hm: number; helm: number }> }[] {
  return heads.order.map((ph, i) => {
    const guard = `p${i + 1}-guard-1`;
    const w = (k: string): number => heads.boxes[k]![2] - heads.boxes[k]![0];
    const h = (k: string): number => heads.boxes[k]![3] - heads.boxes[k]![1];
    const counted = ph.keys.filter((k) => !(k in heads.apart));
    const mw = middleOf(counted.map(w));
    const mh = middleOf(counted.map(h));
    const byKey = Object.fromEntries(ph.keys.map((k) => [k, { w: w(k), h: h(k), wm: w(k) / mw, hm: h(k) / mh, helm: Math.sqrt((w(k) / w(guard)) * (h(k) / h(guard))) }]));
    return {
      phase: ph.phase, guard, counted: counted.length, middle: { width: mw, height: mh },
      off: counted.filter((k) => Math.abs(byKey[k]!.wm - 1) >= offShare || Math.abs(byKey[k]!.hm - 1) >= offShare),
      caught: counted.filter((k) => byKey[k]!.helm >= caughtLine || byKey[k]!.helm <= 1 / caughtLine),
      byKey,
    };
  });
}
const lines = (): { off: number; caught: number } => ({ off: json<Strip>('proof/head-strip.json').offShare, caught: json<Table>('proof/helm-table.json').caughtLine });
const today = (): ReturnType<typeof reckon> => reckon(json<Heads>('heads.json'), lines().off, lines().caught);

describe('Castellan Vane, his head in every key after the cuts: the strip\'s measure read on the boxes as they stand', () => {
  it('heads.json holds one box for every key of the cut\'s index and names each once in its order, a guard among the counted keys of every phase', () => {
    const heads = json<Heads>('heads.json');
    const index = Object.keys(json<{ keys: Record<string, unknown> }>('keys/index.json').keys).sort();
    expect(Object.keys(heads.boxes).sort()).toEqual(index);
    expect(heads.order.flatMap((p) => p.keys).sort()).toEqual(index);
    for (const p of today()) { expect(p.byKey[p.guard], p.guard).toBeDefined(); expect(p.guard in heads.apart, p.guard).toBe(false); expect(p.counted).toBeGreaterThan(0); }
  });

  it('the record heads-after.json is made by the script, says it is a working sheet and not approved, and takes its two lines and the key\'s share of the game from the strip\'s record and the helm\'s table', () => {
    const rec = after();
    expect(rec, 'assets-src/body-la1-castellan-vane/heads-after.json').toBeDefined();
    expect(rec!.madeBy).toBe('assets-src/body-la1-castellan-vane/heads-after.py');
    expect(rec!.approved).toBe(false);
    expect(rec!.says).toContain('NOT APPROVED');
    expect(rec!.offShare).toBe(lines().off);
    expect(rec!.caughtLine).toBe(lines().caught);
    expect(rec!.keyToGame).toBe(json<Strip>('proof/head-strip.json').keyToGame);
  });

  it('the record says, phase by phase and key by key, what the boxes of heads.json say today: the box, the phase\'s middle, the two shares, the helm against the guard\'s, the keys a tenth off and the keys at the helm\'s line', () => {
    const rec = after();
    expect(rec, 'assets-src/body-la1-castellan-vane/heads-after.json').toBeDefined();
    const heads = json<Heads>('heads.json');
    const now = today();
    expect(rec!.phases.map((p) => p.phase)).toEqual(now.map((p) => p.phase));
    now.forEach((p, i) => {
      const r = rec!.phases[i]!;
      expect(r.guard).toBe(p.guard);
      expect(r.counted).toBe(p.counted);
      expect(r.middle).toEqual(p.middle);
      expect(r.off, `Phase ${p.phase}, off`).toEqual(p.off);
      expect(r.caught, `Phase ${p.phase}, caught`).toEqual(p.caught);
      expect(Object.keys(r.byKey)).toEqual(Object.keys(p.byKey));
      for (const [k, v] of Object.entries(p.byKey)) {
        const s = r.byKey[k]!;
        expect(s.box, k).toEqual(heads.boxes[k]);
        expect(Math.abs(s.widthOverMiddle - v.wm), k).toBeLessThan(SHARE_SLACK);
        expect(Math.abs(s.heightOverMiddle - v.hm), k).toBeLessThan(SHARE_SLACK);
        expect(Math.abs(s.helmOverGuard - v.helm), k).toBeLessThan(SHARE_SLACK);
        expect(s.apart, k).toBe(heads.apart[k]);
      }
    });
  });

  it('is not blind: a head made a tenth broader is named off, and a head made larger by the helm\'s line on both sides is named caught', () => {
    const heads = json<Heads>('heads.json');
    const { off, caught } = lines();
    const p2 = today()[1]!;
    const k = p2.guard;
    expect(p2.off).not.toContain(k);
    expect(p2.caught).not.toContain(k);
    const [x0, y0, x1, y1] = heads.boxes[k]!;
    const broader: Heads = { ...heads, boxes: { ...heads.boxes, 'p2-move-1': [x0, y0, x0 + Math.ceil(p2.middle.width * (1 + off)) + EYE_PX, y1] } };
    expect(reckon(broader, off, caught)[1]!.off).toContain('p2-move-1');
    const larger: Heads = { ...heads, boxes: { ...heads.boxes, 'p2-move-1': [x0, y0, x0 + Math.ceil((x1 - x0) * caught), y0 + Math.ceil((y1 - y0) * caught)] } };
    expect(reckon(larger, off, caught)[1]!.caught).toContain('p2-move-1');
  });

  it('ROW O1653 (4): of the five keys the row named, each key the cut of Dec 6 made smaller now stands within a tenth of its phase\'s middle on both sides; the record names the others as left, each off by ONE side alone and under the helm\'s line', () => {
    const rec = after();
    expect(rec, 'assets-src/body-la1-castellan-vane/heads-after.json').toBeDefined();
    const heads = json<Heads>('heads.json');
    const { off } = lines();
    const p2 = today()[1]!;
    expect(rec!.row.name).toBe('O1653 (4)');
    for (const k of rec!.row.named) expect(heads.order[1]!.keys, k).toContain(k);
    const cut = rec!.row.named.filter((k) => (heads.singles?.keys ?? []).includes(k));
    expect(cut.length).toBeGreaterThan(0);
    expect(rec!.row.broughtIn).toEqual(cut);
    for (const k of cut) expect(p2.off, k).not.toContain(k);
    const left = rec!.row.named.filter((k) => !cut.includes(k));
    expect(Object.keys(rec!.row.left)).toEqual(left);
    expect(left.length).toBeGreaterThan(0);
    for (const k of left) {
      const v = p2.byKey[k]!;
      const sides = [Math.abs(v.wm - 1) >= off, Math.abs(v.hm - 1) >= off];
      expect(sides.filter(Boolean).length, `${k}: off by one side alone`).toBe(1);
      expect(rec!.row.left[k]!.offBy, k).toBe(sides[0] ? 'width' : 'height');
      expect(Math.abs(rec!.row.left[k]!.share - (sides[0] ? v.wm : v.hm)), k).toBeLessThan(SHARE_SLACK);
      expect(p2.caught, k).not.toContain(k);
      expect(rec!.row.left[k]!.caught, k).toBe(false);
    }
  });

  it('the record names the keys whose box is no longer the box of the strip of Dec 5, as this file reads them, and they are more than the strip\'s own off keys that stand in today', () => {
    const rec = after();
    expect(rec, 'assets-src/body-la1-castellan-vane/heads-after.json').toBeDefined();
    const heads = json<Heads>('heads.json');
    const strip = json<Strip>('proof/head-strip.json');
    const moved = heads.order.flatMap((p, i) => p.keys.filter((k) => JSON.stringify(strip.phases[i]!.byKey[k]?.box) !== JSON.stringify(heads.boxes[k])));
    expect(moved.length).toBeGreaterThan(0);
    expect(rec!.boxesNotTheStrips).toEqual(moved);
    const now = today();
    const cameIn = strip.phases.flatMap((p, i) => p.off.filter((k) => !now[i]!.off.includes(k)));
    for (const k of cameIn) expect(moved, `${k}: off on the strip, not off today`).toContain(k);
  });

  it('has its working sheet under proof/: the file the record names, of the bytes it names, under the proofs\' most; its words name what a fresh eye would fault and the painter\'s pick', () => {
    const rec = after();
    expect(rec, 'assets-src/body-la1-castellan-vane/heads-after.json').toBeDefined();
    expect(rec!.sheet.file).toMatch(/^Dusk Knight - .+ - \d+x\d+\.jpg$/);
    const file = join(DIR, 'proof', rec!.sheet.file);
    expect(existsSync(file), rec!.sheet.file).toBe(true);
    expect(statSync(file).size).toBe(rec!.sheet.bytes);
    expect(rec!.sheet.bytes).toBeLessThan(MOST_BYTES);
    expect(rec!.faults.length).toBeGreaterThan(0);
    expect(rec!.pick).toContain('PICK');
  });
});

describe('Castellan Vane, his head in every key: WANTED, NOT SO TODAY', () => {
  it.fails('WANTED, NOT SO TODAY (O1653 (4); waits on the look sample): no counted head of Phase II stands a tenth off its phase\'s middle by its width or its height', () => {
    expect(today()[1]!.off).toEqual([]);
  });
});
