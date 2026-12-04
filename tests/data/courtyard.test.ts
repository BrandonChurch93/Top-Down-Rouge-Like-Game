// The two rings of the Walled Courtyard's pinned pillars (views.courtyardPillars): the made module against
// the made data and its provenance. No value of the game is typed here.
import { describe, expect, it } from 'vitest';
import { courtyardPillarRing, courtyardPillars, settingNumber, views } from '../../src/data';
import viewsProvenance from '../../src/data/provenance/views.json';

const view = views.courtyardPillars;
const prov = (viewsProvenance as unknown as { courtyardPillars: { file: string; line: number; how: string; agreesWith: { setting: string; file: string; line: number } } }).courtyardPillars;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the pinned pillars of the Walled Courtyard', () => {
  it('holds the rings by the plan\'s words, each with its points and its one offset, as many as the setting says', () => {
    expect(view.order.length).toBeGreaterThan(0);
    expect(prov.file).toMatch(/^game-plan\//);
    expect(prov.line).toBeGreaterThan(0);
    expect(prov.agreesWith.setting).toBe(view.ofSetting);
    let n = 0;
    for (const ring of view.order) {
      const r = courtyardPillarRing(ring);
      expect(r).toBe(view.rings[ring]);
      expect(r.points.length).toBe(r.count);
      for (const p of r.points) {
        expect(Math.abs(p.x_L - view.centre.x_L)).toBe(r.offset_L);
        expect(Math.abs(p.y_L - view.centre.y_L)).toBe(r.offset_L);
      }
      n += r.count;
    }
    expect(n).toBe(settingNumber(view.ofSetting));
    expect(courtyardPillars()).toEqual(view.order.flatMap((ring) => view.rings[ring].points));
    expect(courtyardPillars().length).toBe(n);
    expect(new Set(courtyardPillars().map((p) => `${p.x_L},${p.y_L}`)).size).toBe(n);
  }, READS_MADE_DATA_MS);
  it('throws by name for a ring the plan does not name, with no number fallen back to', () => {
    expect(() => courtyardPillarRing('no such ring')).toThrow(/names no ring/);
  }, READS_MADE_DATA_MS);
});
