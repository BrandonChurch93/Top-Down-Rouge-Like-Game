// THE DEV PAGE'S STAND-IN ROW OF THE MUSTER LINE IS THE RULES' ROW (src/world/effects/dev/muster-row.ts, musterRow;
// dev.ts, musterHere). A sheet's stand-in, nothing of it in the game.
//
// THE LEAD, Dec 8, 2026, 9:04 AM MT: "Its four lines go after the new rowOf in your next hand-in over the joined
// main, ONE sha, with stills of both and the offset measured on the drawn picture, and a check that fails first
// where one can hold it. Until then no new sheet of the band is made from that page without the line on its face
// that the row ends short of the games."
//
// THE BOSS ROLES BUILDER, Dec 11, 2026, 10:10 AM MT, row O2045 (the lead's order br196 and his term br197: "the head
// of row O2045 rides only TOGETHER with tests/world/effects/muster-dev-row.test.ts and
// src/world/effects/dev/muster-row.ts ... in one round, the round of the movers"): the rules' rowOf lays each side
// as the contract's BOX since his head 822b148c, and this check and the copy are moved after it. ON A TREE WHOSE
// RULES STILL LAY THE CAPSULE (main 567ee9a4) the first two clauses of the row are red: that is the check doing
// its work, and why the two heads ride one round.
//
// WHAT IS HELD: (1) the copy to the rules, line for line: the lines of rowReach and rowOf are read out of
// src/sim/boss/warlord.ts (they are inner functions of the role's maker, not to be called from outside) and each is
// held against a line of musterRow, the names turned; the day the rules move this turns red. (2) What the order
// says of the box, on the copy itself: its first end lies on the aisle's edge and its second ON the wall on the
// row's line nearest the ring's middle, on both sides and at every share of the march, its half width is half the
// row's depth, it holds the row's whole floor, and a side with no floor is a point without size. (3) The band's
// capsule on the page is the scene builder's working from that box (his mail of Dec 11, 2026, 10:34 AM MT), on the
// copy itself: no line of his file is read here.
// No number of the game is typed: the ring, the row's depth and the aisle are read by name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { kitCardNumber, settingNumber } from '../../../src/data/index';
import { musterBandCapsule, musterRow } from '../../../src/world/effects/dev/muster-row';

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
  it('the box across the march: the five lines of rowOf from the half width to the wall stand in the copy, in the rules\' order, the names turned, and the rules lay the box from the aisle\'s edge to that wall', () => {
    const heads = ['const half =', 'const along =', 'const aisle =', 'const inner =', 'const widest =', 'if (half <= 0 ||'];
    const theirs = heads.map((h) => row.find((l) => l.trim().startsWith(h)));
    theirs.forEach((l, i) => expect(l, `the rules' line that begins "${heads[i]}"`).toBeDefined());
    const want = theirs.map((l) => turned(l!));
    const places = want.map((w) => mine.indexOf(w));
    places.forEach((p, i) => expect(p, `the copy's line of "${heads[i]}": ${want[i]}`).toBeGreaterThanOrEqual(0));
    expect([...places].sort((a, b) => a - b)).toEqual(places);
    // the rules lay the box from the aisle's edge, no nearer than the other wall, to this wall, on the row's middle line, its half width the row's
    expect(row.some((l) => bare(l).includes('ringPoint(fight,aim,along,side*Math.max(aisle,-widest))'))).toBe(true);
    expect(row.some((l) => bare(l).includes('ringPoint(fight,aim,along,side*widest)'))).toBe(true);
    expect(row.some((l) => bare(l).includes('returnshapeBox(a.x+0,a.y+0,b.x+0,b.y+0,half);'))).toBe(true);
    // and the copy's two ends are those words
    expect(mine).toContain('constnear=Math.max(aisle,-widest);');
    expect(mine).toContain('constfar=widest;');
    // the capsule's lines are gone from the rules
    expect(row.some((l) => l.trim().startsWith('let r ='))).toBe(false);
  });
  it('the box lies from the aisle\'s edge to the wall on the row\'s line nearest the ring\'s middle, on both sides, at every share of the march and wherever the aisle lies; a side with no floor is a point without size', () => {
    let seen = 0, none = 0;
    for (const share of SHARES) for (const gap of GAPS) for (const side of [1, -1]) {
      const m = musterRow(R, DEEP, AISLE, gap, side, frontAt(share));
      const at = `share ${share} gap ${gap} side ${side}`;
      // the line nearest the middle is one of the row's own, and the wall on it is the ring's
      expect(m.inner, `${at}: the inner line`).toBeGreaterThanOrEqual(Math.min(m.from, m.to) - 1e-12);
      expect(m.inner, `${at}: the inner line`).toBeLessThanOrEqual(m.to + 1e-12);
      expect(Math.hypot(m.inner, m.widest), `${at}: the wall on the inner line`).toBeCloseTo(R, CLOSE);
      if (m.half === 0) {
        none++;
        expect(m.far, `${at}: no floor, a point`).toBe(m.near);
        expect(m.near, `${at}: no floor, on the aisle's edge`).toBe(m.aisle);
        // no floor on any line of the row: the aisle's edge at or beyond the wall on the longest line, or a row of no depth
        expect(m.aisle >= m.widest || m.to - m.from <= 0, `${at}: no floor`).toBe(true);
        continue;
      }
      seen++;
      expect(m.half, `${at}: half the row's depth`).toBeCloseTo((m.to - m.from) / 2, CLOSE);
      expect(m.along, `${at}: the middle line`).toBeCloseTo((m.to + m.from) / 2, CLOSE);
      expect(m.far, `${at}: the far end on the wall`).toBeCloseTo(m.widest, CLOSE);
      expect(m.near, `${at}: the near end on the aisle's edge, no nearer than the other wall`).toBeCloseTo(Math.max(m.aisle, -m.widest), CLOSE);
      expect(m.far).toBeGreaterThan(m.near);
      // the box holds the row's whole floor: the wall on every line of the row is no further out than the box's far end
      for (const line of [m.from, m.along, m.to]) {
        expect(Math.sqrt(Math.max(0, R * R - line * line)), `${at}: the wall on the line ${line}`).toBeLessThanOrEqual(m.far + 1e-9);
      }
    }
    expect(seen).toBeGreaterThan(SHARES.length);
    expect(none).toBeGreaterThan(0);
  });
  it('the band\'s capsule is the scene builder\'s working from the box (his mail of Dec 11, 2026, 10:34 AM MT): its radius the box\'s half width always, its near tip on the box\'s end at the aisle, its second middle the box\'s far end itself, or the first where the box is shorter than its half width', () => {
    let seen = 0;
    for (const share of SHARES) for (const gap of GAPS) for (const side of [1, -1]) {
      const m = musterRow(R, DEEP, AISLE, gap, side, frontAt(share));
      const c = musterBandCapsule(m);
      const at = `share ${share} gap ${gap} side ${side}`;
      if (m.half === 0) { expect(c.r, `${at}: no floor, no band`).toBe(0); continue; }
      seen++;
      expect(c.r, `${at}: the radius`).toBe(m.half);
      expect(c.near - c.r, `${at}: the near tip on the box's end at the aisle`).toBeCloseTo(m.near, CLOSE);
      if (m.far - m.near < m.half) expect(c.far, `${at}: a disc`).toBe(c.near);
      else expect(c.far, `${at}: the second middle on the box's far end`).toBe(m.far);
      expect(c.far).toBeGreaterThanOrEqual(c.near);
      // the band holds the box whole: its far tip at or beyond the box's far end, on the wall or beyond it
      expect(c.far + c.r, `${at}: the far tip`).toBeGreaterThanOrEqual(m.far);
    }
    expect(seen).toBeGreaterThan(SHARES.length);
  });
  it('the row is never nearer the start wall than its own depth, and its depth is the card\'s, the box\'s half width half of it', () => {
    for (const share of SHARES) {
      const m = musterRow(R, DEEP, AISLE, 0, 1, frontAt(share));
      expect(m.to).toBeGreaterThanOrEqual(DEEP - R - 1e-12);
      expect(m.to - m.from).toBeCloseTo(DEEP, CLOSE);
      expect(m.half).toBeCloseTo(DEEP / 2, CLOSE);
    }
  });
  it('the page lays its row by this copy and holds no lines of its own', () => {
    const page = lines('src/world/effects/dev/dev.ts');
    expect(page.filter((l) => l.includes('musterRow(')).length).toBe(1);
    expect(page.some((l) => bare(l).includes('(R-r)*(R-r)-along*along'))).toBe(false);
  });
});
