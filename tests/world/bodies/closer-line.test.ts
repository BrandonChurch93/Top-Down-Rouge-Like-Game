// THE CAUSE MEASURED (the lead's order of Dec 7, 2026, 11:59 PM MT): why the outline judge's numbers against a solid fell
// at the closer cut of the eight regular bodies of land 1. This holds the record of that measure
// (assets-src/body-common/proof/closer-line.json, written by assets-src/body-common/closer-line-proof.py) to the judge's
// own record and to what it was found to say. A measure, no cure: nothing here gates a picture.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const at = (p: string): string => join(__dirname, '..', '..', '..', p);
const FILE = at('assets-src/body-common/proof/closer-line.json');
const JUDGE = at('assets-src/body-common/proof/outline-judge.json');

interface Sum { p10: number; lineLo: number; floor: number; floorWithNoBody: number; floorAwayPx: number; floorAwayPxWholeContour: number }
interface Line { share: number; own: number; ownLightest: number; judgeLo: number; judgeLoLightest: number; frames: string[] }
interface Place {
  pair: string; atPx: [number, number]; sum: { old: Sum; closer: Sum };
  oneThingFromTheOtherCut: { fromOld: { inkOfCloser: number; floorOfCloser: number; contourOfCloser: number }; fromCloser: { inkOfOld: number; floorOfOld: number; contourOfOld: number } };
  line: Record<'old' | 'closer', { share: number; laid: number; behind: number; barePx: number }>;
}
interface Record_ { old: string; closer: string; windows: string[]; places: Place[]; eight: Record<string, Record<string, Record<'stand' | 'walk', Record<'old' | 'closer', Line>>>> }
const record = (existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : null) as Record_ | null;
const judge = JSON.parse(readFileSync(JUDGE, 'utf8')) as { gate: number; windows: string[]; bodies: Record<string, { cut: { pxPerL: number }; windows: Record<string, { touching: { worst: number; atPx: [number, number] } }> }> };

describe('the cause of the lower numbers at the closer cut, measured', () => {
  it('is on record, of two trees, at the three places the lead named', () => {
    expect(record, 'python3 assets-src/body-common/closer-line-proof.py writes it').not.toBeNull();
    expect(record!.old).not.toBe(record!.closer);
    expect(record!.places.map((p) => p.pair)).toEqual(['body-la1-carrion-crow-swarm.regular, phoneSideways', 'body-la1-siege-sapper.regular, ipad', 'body-la1-warhorn-herald.regular, ipad']);
  });

  it('takes the judge\'s own number apart at each place: the closer cut\'s is the record\'s, under the gate; the old cut\'s is over it', () => {
    for (const p of record!.places) {
      const [body, w] = p.pair.split(', ') as [string, string];
      const t = judge.bodies[body]!.windows[w]!.touching;
      expect(p.atPx, p.pair).toEqual(t.atPx);
      expect(p.sum.closer.p10, p.pair).toBe(t.worst);
      expect(p.sum.closer.p10, p.pair).toBeLessThan(judge.gate);
      expect(p.sum.old.p10, p.pair).toBeGreaterThanOrEqual(judge.gate);
    }
  });

  it('finds the dark line no lighter at the closer cut, at each place: it hides more of the floor and lies darker on it', () => {
    for (const p of record!.places) {
      expect(p.line.closer.share, p.pair).toBeGreaterThan(p.line.old.share);
      expect(p.line.closer.laid, p.pair).toBeLessThan(p.line.old.laid);
    }
  });

  it('finds what moved the number: the floor the judge reads, not the ink and not the contour', () => {
    for (const p of record!.places) {
      const one = p.oneThingFromTheOtherCut;
      // the closer cut's floor pixels alone put the old cut under the gate; the old cut's alone lift the closer cut over it
      expect(one.fromOld.floorOfCloser, p.pair).toBeLessThan(judge.gate);
      expect(one.fromCloser.floorOfOld, p.pair).toBeGreaterThanOrEqual(judge.gate);
      // the ink and the contour of the other cut alone move each number less than the floor alone does, from either side
      for (const n of [one.fromOld.inkOfCloser, one.fromOld.contourOfCloser]) expect(Math.abs(p.sum.old.p10 - n), p.pair).toBeLessThan(p.sum.old.p10 - one.fromOld.floorOfCloser);
      for (const n of [one.fromCloser.inkOfOld, one.fromCloser.contourOfOld]) expect(Math.abs(p.sum.closer.p10 - n), p.pair).toBeLessThan(one.fromCloser.floorOfOld - p.sum.closer.p10);
      // and the old cut's ink or contour alone leaves the closer cut under the gate
      for (const n of [one.fromCloser.inkOfOld, one.fromCloser.contourOfOld]) expect(n, p.pair).toBeLessThan(judge.gate);
      // the floor is read darker at the pixels that decide the number, with no body laid on the still at all
      expect(p.sum.closer.floorWithNoBody, p.pair).toBeLessThan(p.sum.old.floorWithNoBody);
      // and nearer to the body over the whole contour: the closer cut leaves more of its box bare
      expect(p.sum.closer.floorAwayPxWholeContour, p.pair).toBeLessThan(p.sum.old.floorAwayPxWholeContour);
      expect(p.line.closer.barePx, p.pair).toBeGreaterThan(p.line.old.barePx);
    }
  });

  it('holds the eight bodies cut closer in the four windows, standing and walking, in both cuts', () => {
    const closer = Object.entries(judge.bodies).filter(([, b]) => b.cut.pxPerL > Math.min(...Object.values(judge.bodies).map((x) => x.cut.pxPerL))).map(([name]) => name);
    const eight = Object.keys(record!.eight);
    expect(eight.length).toBeGreaterThan(0);
    for (const name of eight) expect(closer, name).toContain(name);
    for (const name of eight) {
      expect(Object.keys(record!.eight[name]!).sort(), name).toEqual([...judge.windows].sort());
      for (const w of judge.windows) for (const pose of ['stand', 'walk'] as const) for (const cut of ['old', 'closer'] as const) {
        const m = record!.eight[name]![w]![pose][cut];
        expect(m.frames.length, `${name}, ${w}, ${pose}, ${cut}`).toBeGreaterThan(0);
        expect(m.judgeLoLightest).toBeGreaterThanOrEqual(m.judgeLo);
        expect(m.ownLightest).toBeGreaterThanOrEqual(m.own);
      }
    }
  });

  it('finds the dark line of the eight no lighter at the closer cut: it hides more in every case, and reads darker to the judge in all but the ones counted here', () => {
    let cases = 0, hidesMore = 0, readsLighter = 0, lightestLighter = 0;
    for (const name of Object.keys(record!.eight)) for (const w of judge.windows) for (const pose of ['stand', 'walk'] as const) {
      const { old, closer } = record!.eight[name]![w]![pose];
      cases++;
      if (closer.share > old.share) hidesMore++;
      if (closer.judgeLo > old.judgeLo) readsLighter++;
      if (closer.judgeLoLightest > old.judgeLoLightest) lightestLighter++;
    }
    expect(hidesMore).toBe(cases);
    // MEASURED Dec 8, 2026: one case of the mean and one of the lightest, of all
    expect({ readsLighter, lightestLighter }).toEqual({ readsLighter: 1, lightestLighter: 1 });
  });
});
