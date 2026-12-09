// THE DEV PAGE'S STAND-IN ROW OF THE MUSTER LINE IS THE RULES' ROW (src/world/effects/dev/muster-row.ts, musterRow;
// dev.ts, musterHere). A sheet's stand-in, nothing of it in the game.
//
// THE LEAD, Dec 8, 2026, 9:04 AM MT: "Its four lines go after the new rowOf in your next hand-in over the joined
// main, ONE sha, with stills of both and the offset measured on the drawn picture, and a check that fails first
// where one can hold it. Until then no new sheet of the band is made from that page without the line on its face
// that the row ends short of the games."
//
// WHAT IS HELD: (1) the copy to the rules, line for line: the lines of rowReach and rowOf are read out of
// src/sim/boss/warlord.ts (they are inner functions of the role's maker, not to be called from outside) and each is
// held against a line of musterRow, the names turned; the day the rules move this turns red. (2) What the ruling of
// Dec 8, 2026, 6:12 AM MT says of the capsule, on the copy itself: its far tip lies ON the wall on the row's middle
// line, on both sides and at every share of the march, and its near tip on the aisle's edge.
// No number of the game is typed: the ring, the row's depth and the aisle are read by name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { kitCardNumber, settingNumber } from '../../../src/data/index';
import { musterRow } from '../../../src/world/effects/dev/muster-row';

const ROOT = join(__dirname, '..', '..', '..');
const lines = (file: string): string[] => readFileSync(join(ROOT, file), 'utf8').split('\n');
const bare = (s: string): string => s.replace(/\s+/g, '');
/** The rules' words turned into the page's: the ring's radius, the row's depth, the aisle's width. */
const turned = (s: string): string => bare(s).replace(/ring\.r/g, 'R').replace(/kit\.muster\.deepL/g, 'deep').replace(/kit\.muster\.gapL/g, 'gapL');

/** The lines of one inner function of the rules, from its head to the line that closes it at the head's own indent. */
function body(src: string[], head: string): string[] {
  const at = src.findIndex((l) => l.includes(head));
  if (at < 0) throw new Error(`${head} is not in the rules' file`);
  const indent = src[at]!.match(/^\s*/)![0];
  const end = src.findIndex((l, i) => i > at && l === `${indent}}`);
  return src.slice(at + 1, end).filter((l) => !l.trim().startsWith('//'));
}

const R = settingNumber('boss_arena_radius_L');
const DEEP = kitCardNumber('W4', 'Tell', 'deep_L');
const AISLE = kitCardNumber('W4', 'Tell', 'wide_L');
/** Shares of the march and places of the aisle of the test's own: none is a number of the game. */
const SHARES = [0, 0.02, 0.06, 0.3, 0.45, 0.5, 0.62, 0.9, 0.98, 1];
const GAPS = [0, 1.2, -1.2, R - AISLE, AISLE - R];
const frontAt = (share: number): number => -R + (R + R) * share;
const CLOSE = 12;

describe("the dev page's stand-in row of the Muster Line is laid as the rules lay it (the lead, Dec 8, 2026, 9:04 AM MT)", () => {
  const rules = lines('src/sim/boss/warlord.ts');
  const reach = body(rules, 'function rowReach(');
  const row = body(rules, 'function rowOf(');
  const mine = lines('src/world/effects/dev/muster-row.ts').map(bare);

  it('the reach along the march: the line of `to` and the line of `from` of rowReach stand in the copy, the names turned', () => {
    const to = reach.find((l) => l.trim().startsWith('const to ='));
    const from = reach.find((l) => l.trim().startsWith('return { from:'));
    expect(to, 'the rules\' line of `to`').toBeDefined();
    expect(from, 'the rules\' line of `from`').toBeDefined();
    expect(mine).toContain(turned(to!));
    const expr = from!.trim().match(/^return \{ from: (.*), to \};$/);
    expect(expr, 'the rules\' return of rowReach reads as it did').not.toBeNull();
    expect(mine).toContain(turned(`const from = ${expr![1]};`));
  });
  it('the capsule across the march: the seven lines of rowOf from the radius to the far middle stand in the copy, in the rules\' order, the names turned', () => {
    const heads = ['let r =', 'const along =', 'const end =', 'const edge =', 'r = Math.max(', 'const near =', 'const far ='];
    const theirs = heads.map((h) => row.find((l) => l.trim().startsWith(h)));
    theirs.forEach((l, i) => expect(l, `the rules' line that begins "${heads[i]}"`).toBeDefined());
    const want = theirs.map((l) => turned(l!));
    const places = want.map((w) => mine.indexOf(w));
    places.forEach((p, i) => expect(p, `the copy's line of "${heads[i]}": ${want[i]}`).toBeGreaterThanOrEqual(0));
    expect([...places].sort((a, b) => a - b)).toEqual(places);
    // the rules draw the capsule from `near` to `far` on the row's middle line, outward on its side
    expect(row.some((l) => bare(l).includes('ringPoint(fight,aim,along,side*near)'))).toBe(true);
    expect(row.some((l) => bare(l).includes('ringPoint(fight,aim,along,side*far)'))).toBe(true);
  });
  it('the far tip of the capsule lies ON the wall on the row\'s middle line, on both sides, at every share of the march and wherever the aisle lies (the ruling of Dec 8, 2026, 6:12 AM MT)', () => {
    let seen = 0;
    for (const share of SHARES) for (const gap of GAPS) for (const side of [1, -1]) {
      const m = musterRow(R, DEEP, AISLE, gap, side, frontAt(share));
      const wall = Math.sqrt(Math.max(0, R * R - m.along * m.along));
      expect(m.end, `share ${share} gap ${gap} side ${side}: the wall on the middle line`).toBeCloseTo(wall, CLOSE);
      expect(m.r).toBeGreaterThanOrEqual(0);
      if (m.r === 0) continue;
      seen++;
      expect(m.far + m.r, `share ${share} gap ${gap} side ${side}: the far tip`).toBeCloseTo(wall, CLOSE);
      expect(m.near - m.r, `share ${share} gap ${gap} side ${side}: the near tip on the aisle's edge`).toBeCloseTo(m.edge, CLOSE);
      expect(m.far).toBeGreaterThanOrEqual(m.near);
      // and both tips' middles inside the ring
      expect(Math.hypot(m.along, m.far)).toBeLessThanOrEqual(R + 1e-9);
    }
    expect(seen).toBeGreaterThan(SHARES.length);
  });
  it('the row is never nearer the start wall than its own depth, and its depth is the card\'s wherever the floor on the line is as long', () => {
    for (const share of SHARES) {
      const m = musterRow(R, DEEP, AISLE, 0, 1, frontAt(share));
      expect(m.to).toBeGreaterThanOrEqual(DEEP - R - 1e-12);
      expect(m.to - m.from).toBeCloseTo(DEEP, CLOSE);
      if (m.end - m.edge >= DEEP) expect(m.r).toBeCloseTo(DEEP / 2, CLOSE);
    }
  });
  it('the page lays its row by this copy and holds no lines of its own', () => {
    const page = lines('src/world/effects/dev/dev.ts');
    expect(page.filter((l) => l.includes('musterRow(')).length).toBe(1);
    expect(page.some((l) => bare(l).includes('(R-r)*(R-r)-along*along'))).toBe(false);
  });
});
