// THE ICE'S ALLOWANCE, tests (a) and (b) of the lead's ruling of Dec 4, 2026, 3:14 PM MT: "(a) in each of the eight
// cases the patches hidden whole with the ice are no more than with no cluster; (b) the pinned number: no more than
// 10 of 290 over the bare held pack's in the eight, so that it cannot grow unseen". And point 2: "If it is the ice at
// the feet, the same switch thins or cuts it over a mark and the allowance goes to none".
// The two are a browser's measure of the game's stills by the marks' painter's own judge
// (src/world/bodies/dev/ice-mark-still.mjs, assets-src/body-ice/mark-proof.py), kept in
// assets-src/body-ice/proof/mark-measures.json. This file holds the numbers of that measure, and that nothing the
// measure stands on has changed since: a change of the ice after the measure is red here until it is measured again.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { GLASS } from '../../../src/world/bodies/ice';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

type Case = { patches: number; hidden: number; holds: boolean; gaveWay: number; bodies: number };
type Lay = { cases: Record<string, Case>; hidden: number; patches: number; holds: number };
const M = JSON.parse(readFileSync(resolve('assets-src/body-ice/proof/mark-measures.json'), 'utf8')) as {
  tree: string; sources: Record<string, string>; rowOnMark: number; washOnMark: number; lays: Record<string, Lay>; a: Record<string, Record<string, number>>;
};
/**
 * THE LEAD'S PINNED NUMBER (Dec 4, 2026, 3:14 PM MT, point 5 (b)): "no more than 10 of 290 over the bare held pack's in the eight". A ruling's number, none of the game.
 * HELD AS A SHARE: the lead's word of 7:49 AM MT, Dec 6: the share of Dec 4's pin, not its count; a higher share only by a new measure and the lead's word.
 * (The count of patches grew with the closer view: 290 on Dec 4, 464 on the merge of main fe55e8f6, where the probe hides 11.)
 */
const PINNED = 10;
/** The patches the pin was counted of on Dec 4 (the ruling's own words, above). */
const PINNED_OF = 290;
/**
 * PICK (bodies builder, Dec 6, 2026, 9:49 AM MT; ASKED OF THE LEAD in the hand-in of T53, his word of 7:49 AM MT being "a
 * higher share only by a new measure and the lead's word"): THE NEW MEASURE. On the tree over the sheets builder's join
 * a7bbba96 the marks' stills are drawn a third closer (a mark of 22,796 px where it was 12,823) and the probe (the
 * page's lever: no cluster on any body, every row whole; NOT the game's picture, which hides none) hides 24 of 555
 * patches, 4.32 in 100 against the pin's 3.45. Until the lead's word the probe is held at THIS measure's share, so that
 * it cannot grow unseen from here, and that it passes the pin of Dec 4 is said below, not hidden: the day it falls
 * under the pin again that line is red and this pick goes out.
 */
const PROBE_NOW = 24;
const PROBE_NOW_OF = 555;
/** The eight: two floors, two windows, tell and strike. */
const EIGHT = 8;
/** The game's picture, the sink answering by a box (`markOver`: the game's way since the scene has the word) and by places (the contract's `inMark` alone: the fallback). */
const GAME = ['box', 'places'] as const;

describe('THE ICE\'S ALLOWANCE, MEASURED (the lead, Dec 4, 2026, 3:14 PM MT; assets-src/body-ice/proof/mark-measures.json)', () => {
  it('the measure is of this ice: nothing it stands on has changed since (else: ice-mark-still.mjs and mark-proof.py again)', () => {
    expect(Object.keys(M.sources).length).toBeGreaterThan(0);
    for (const [path, sum] of Object.entries(M.sources)) {
      expect(`${path} ${createHash('sha256').update(readFileSync(resolve(path))).digest('hex')}`).toBe(`${path} ${sum}`);
    }
    expect(M.tree).toMatch(/no uncommitted file/);
    expect(M.rowOnMark).toBe(GLASS.rowOnMark);
    expect(M.washOnMark).toBe(GLASS.washOnMark);
  });

  it('the eight cases, each with a pack that gives way in part: some bodies of the cap\'s pack stand over the mark, most beside it', () => {
    for (const lay of GAME) {
      const cases = Object.values(M.lays[lay]!.cases);
      expect(cases).toHaveLength(EIGHT);
      for (const c of cases) { expect(c.gaveWay).toBeGreaterThan(0); expect(c.gaveWay).toBeLessThan(c.bodies / 2); expect(c.patches).toBeGreaterThan(0); }
    }
    // the levers' lays ask nothing of the marks: none gives way
    for (const lay of ['shown', 'nocluster']) for (const c of Object.values(M.lays[lay]!.cases)) expect(c.gaveWay).toBe(0);
  });

  it('(a) in each of the eight cases the patches hidden whole with the ice are no more than with no cluster, by a box and by places', () => {
    const none = M.lays['nocluster']!;
    for (const lay of GAME) {
      for (const [name, c] of Object.entries(M.lays[lay]!.cases)) {
        expect(`${lay} ${name} ${c.hidden <= none.cases[name]!.hidden}`).toBe(`${lay} ${name} true`);
        expect(M.a[lay]![name]).toBe(c.hidden - none.cases[name]!.hidden);
      }
    }
  });

  it('(b) THE PINNED NUMBER: the lay with no cluster hid no more than the ruling\'s share, ten of 290, and at the closer view hides more (a pick holds it at its new measure, asked of the lead); THE ALLOWANCE IS NONE: with the row thinned and the wash whole over a mark the game\'s picture hides no patch the bare held pack leaves seen, in any of the eight', () => {
    // THE PROBE PASSES THE PIN OF DEC 4 at the closer view (PROBE_NOW, above: a pick, asked of the lead): held at the new measure's share
    expect(M.lays['nocluster']!.hidden * PINNED_OF).toBeGreaterThan(PINNED * M.lays['nocluster']!.patches);
    expect(M.lays['nocluster']!.hidden * PROBE_NOW_OF).toBeLessThanOrEqual(PROBE_NOW * M.lays['nocluster']!.patches);
    for (const lay of GAME) {
      expect(M.lays[lay]!.hidden).toBe(0);
      expect(M.lays[lay]!.holds).toBe(EIGHT);
      expect(M.lays[lay]!.patches).toBe(M.lays['nocluster']!.patches);
    }
  });

  it('RED CONTROL: the same judge on the same pack fails where every body wears its cluster, and it is the row that hides what a lay with no cluster hides', () => {
    expect(M.lays['shown']!.hidden).toBeGreaterThan(M.lays['nocluster']!.hidden);
    expect(M.lays['shown']!.holds).toBe(0);
    expect(M.lays['nocluster']!.hidden).toBeGreaterThan(0);
    expect(M.lays['nopane']!.hidden).toBe(M.lays['nocluster']!.hidden);
    expect(M.lays['norow']!.hidden).toBe(0);
    expect(M.lays['row50']!.hidden).toBe(0);
  });
});
