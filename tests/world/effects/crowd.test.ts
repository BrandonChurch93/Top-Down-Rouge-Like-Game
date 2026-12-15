// WHO STANDS ABOUT THE KNIGHT ON ONE STEP (src/world/effects/dev/crowd.ts) AND THE STILLS TOOL'S WORD THAT ASKS IT (src/world/effects/dev/
// still.mjs, `--crowd`; dev.ts, crowdNow). WHY: the knight painter's row kp131 (Dec 13, 2026) asks stills of the knight "in a crowd of
// Land 1 with foes on every side within about three of his lengths and none over him", two of them with him inside a danger mark; the
// tool's search of a ride (`--floor`) told the floor's light about him and the count of bodies in the field, and nothing of where they
// stand, of a foe over him, of the view's zoom as the state holds it, or of a mark under him. So a search could not find those steps.
//
// WHAT THIS FILE PROVES AND WHAT NOT: the helper's answers on rounds of this file's own (no number of the game); and, by THE TOOL'S OWN
// TEXT (the tool starts a browser and no test of the quick list may), that the word is read and laid into a sample of the search. It
// does NOT prove a drawn still nor a ride: those are runs of the tool, said in the record of the row.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { crowdAbout } from '../../../src/world/effects/dev/crowd';
import type { Round } from '../../../src/world/effects/dev/crowd';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

// This file's own rounds, none of the game's: the knight at a place off the nought, a reach, a foe's radius.
const KNIGHT: Round = { x: 10, y: 20, r: 0.5 };
const REACH = 3;
const FOE_R = 0.25;
/** A foe so far from the knight, right and down. */
const foe = (dx: number, dy: number, r: number = FOE_R): Round => ({ x: KNIGHT.x + dx, y: KNIGHT.y + dy, r });
const RIGHT = foe(2, 0), DOWN = foe(0, 2), LEFT = foe(-2, 0), UP = foe(0, -2);

describe('the crowd about the knight on one step', () => {
  it('a foe in each quarter within the reach: every side, each counted in its own quarter, none over him', () => {
    expect(crowdAbout(KNIGHT, [RIGHT, DOWN, LEFT, UP], REACH)).toEqual({ reachL: REACH, within: 4, quarters: [1, 1, 1, 1], everySide: true, over: 0 });
  });

  it('one quarter empty is not every side, whichever quarter it is', () => {
    const all = [RIGHT, DOWN, LEFT, UP];
    for (let gone = 0; gone < all.length; gone++) {
      const got = crowdAbout(KNIGHT, all.filter((_, i) => i !== gone), REACH);
      expect(got.everySide, `quarter ${gone} empty`).toBe(false);
      expect(got.quarters[gone], `quarter ${gone} empty`).toBe(0);
      expect(got.within).toBe(3);
    }
  });

  it('a foe beyond the reach fills no quarter; one on the reach\'s rim does', () => {
    expect(crowdAbout(KNIGHT, [RIGHT, DOWN, LEFT, foe(0, -(REACH + 0.01))], REACH)).toMatchObject({ within: 3, everySide: false });
    expect(crowdAbout(KNIGHT, [RIGHT, DOWN, LEFT, foe(0, -REACH)], REACH)).toMatchObject({ within: 4, everySide: true });
  });

  it('a foe whose round overlaps his is over him; one that only touches is not; a far great one that overlaps is counted though beyond the reach', () => {
    const touch = KNIGHT.r + FOE_R;
    expect(crowdAbout(KNIGHT, [foe(touch, 0)], REACH).over).toBe(0);
    expect(crowdAbout(KNIGHT, [foe(touch - 0.01, 0)], REACH).over).toBe(1);
    expect(crowdAbout(KNIGHT, [foe(REACH + 1, 0, REACH + 1)], REACH)).toMatchObject({ within: 0, over: 1 });
  });

  it('a middle on a diagonal goes to the right or the left; a middle that is his own is within, over him and in no quarter', () => {
    expect(crowdAbout(KNIGHT, [foe(1, 1), foe(-1, -1), foe(1, -1), foe(-1, 1)], REACH).quarters).toEqual([2, 0, 2, 0]);
    expect(crowdAbout(KNIGHT, [foe(0, 0)], REACH)).toMatchObject({ within: 1, quarters: [0, 0, 0, 0], over: 1 });
  });

  it('nothing given is changed', () => {
    const foes = [RIGHT, DOWN, LEFT, UP];
    const before = JSON.stringify([KNIGHT, foes]);
    crowdAbout(KNIGHT, foes, REACH);
    expect(JSON.stringify([KNIGHT, foes])).toBe(before);
  });
});

describe('the stills tool and the dev page: the word --crowd', () => {
  const tool = readFileSync('src/world/effects/dev/still.mjs', 'utf8');
  const page = readFileSync('src/world/effects/dev/dev.ts', 'utf8');
  /** A landmark stands once in a text, or the clause fails. */
  function once(text: string, mark: string): number {
    const at = text.indexOf(mark);
    expect(at, `the text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
    expect(text.indexOf(mark, at + 1), `the text holds "${mark}" more than once`).toBe(-1);
    return at;
  }

  it('the tool reads the word as a reach in L and lays the page\'s answer into each sample of the search of a ride', () => {
    once(tool, "const crowdBy = typeof a.crowd === 'string' ? Number(a.crowd) : null;");
    const laid = once(tool, 'crowd: window.effectsDev.crowdNow(reach)');
    const search = once(tool, "if (typeof a.floor === 'string') {");
    const next = tool.indexOf('// THE CHAIN OF THE CENSER HAULED BACK');
    expect(laid).toBeGreaterThan(search);
    expect(laid).toBeLessThan(next);
  });

  it('the page answers by the helper, on the state\'s own places and radii, with the view\'s zoom as the state holds it and the marks under him', () => {
    const at = once(page, '  crowdNow(reachL: number): CrowdNow {');
    const body = page.slice(at, page.indexOf('\n  },', at));
    expect(body).toContain('crowdAbout(');
    expect(body).toContain("settingNumber('rider_body_radius_L')");
    expect(body).toContain('viewZoom: st.view.zoom');
    expect(body).toContain('inHazardItem(');
    expect(body).toContain('inMark(');
  });
});
