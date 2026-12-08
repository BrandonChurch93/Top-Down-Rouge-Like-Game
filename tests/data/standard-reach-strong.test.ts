// The reach of the toppled standard of the Warchief's STRONGER form, a pick beside the plain form's
// (`warchief.standard_lie_reach_L`, the lead's ruling to the giants' painter of Dec 6, 2026, 3:56 PM MT: "THE
// ONE DATUM, the reach of the lying pole ... the rules read the row; no number is typed in the rules or in your
// painter"). The plan: game-plan/boss-cards/LA1-borderland-keep.md l.151 "a toppled standard never falls on the
// rider", l.153 "The taller standard is a larger target".
//
// WHAT THE ROW SAYS: how far the lying standard reaches from the foot of its pole, in L, as the game draws it
// for the stronger form. The game draws a standard larger by its target's share (src/world/bodies/big/
// standard.ts, standardPainter: the item's size over the radius the keys were painted for), and the stronger
// form's target is `warchief.standard_radius_strong_L` where the keys were painted for
// `warchief.standard_radius_L`. It shows the stronger form's own toppled key where the pack holds it and the
// plain one otherwise (the same painter, "the stronger form's standard where ... the book holds its key: else
// the plain one's key").
//
// WHAT THIS TEST HOLDS: each row against the giants' painter's own measure of his keys
// (src/world/bodies/big/tops.json, made by his tops.mjs, read here and never written), so that a key cut again
// or a key taken into the pack turns the row red and says the figure it should be. The measure is his; the
// data measures no picture. No figure is typed: the reach is his file's, the two radii are the data's, the
// pack is asked which key it holds.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pickNumber, settingNumber } from '../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read a pack from the disk.
const READS_A_PACK_MS = 60_000;

const PART = 'body-la1-warchief-standard';
const LIES = 'lie-1';
const STRONGER_LIES = 'dreadlie-1';
const STRONGER_STANDS = 'dreadstand-1';
const TOPS = 'src/world/bodies/big/tops.json';
const PACK = 'public/assets/la1/pack.json';

/** A key's corners in the painter's file: `[up, out]` in L (its own note), the farthest of them. */
function measure(key: string): { up: number; out: number } {
  const tops = JSON.parse(fs.readFileSync(TOPS, 'utf8')) as { parts: Record<string, { keys: Record<string, [number, number][]> } | undefined> };
  const corners = tops.parts[PART]?.keys[key];
  if (!corners || corners.length === 0) throw new Error(`${TOPS} holds no key ${key} of the part ${PART}`);
  return { up: Math.max(...corners.map((c) => c[0])), out: Math.max(...corners.map((c) => c[1])) };
}
/** As the plain row was rounded (pipeline/README.md, the picks: "rounded to two decimals"). */
const rounded = (n: number) => Number(n.toFixed(2));
const packHolds = (key: string) => fs.readFileSync(PACK, 'utf8').includes(`"${PART}/${key}"`);
/** The stronger form's share: its target over the target the keys were painted for. */
const larger = () => settingNumber('warchief.standard_radius_strong_L') / settingNumber('warchief.standard_radius_L');

describe('the reach of the Warchief\'s toppled standard, plain and stronger', () => {
  it('the plain row is the painter\'s measure of the toppled key, and the pack holds that key', () => {
    expect(packHolds(LIES)).toBe(true);
    expect(pickNumber('warchief.standard_lie_reach_L')).toBe(rounded(measure(LIES).out));
  }, READS_A_PACK_MS);

  it('the stronger row is the reach of the key the game shows for the stronger form, larger by its target\'s share', () => {
    expect(larger()).toBeGreaterThan(1);
    const own = packHolds(STRONGER_LIES);
    // The giants' painter's word of Dec 6, 2026, 11:15 PM MT: the stronger form's own toppled key is laid "as
    // long from its foot as dreadstand-1 stands tall over its own" (standardLieScale of the stronger keys), so
    // with it in the pack the reach is the planted key's height, not the toppled key's as it is cut; the plain
    // one, shown while the pack holds no other, lies at its own reach (its cut holds that scale to 1).
    const reach = own ? measure(STRONGER_STANDS).up : measure(LIES).out;
    const asked = rounded(reach * larger());
    console.log(`warchief.standard_lie_reach_strong_L: the pack ${PACK} holds ${own ? 'the stronger form\'s own toppled key' : 'no toppled key of the stronger form, so the plain one is shown'}: ${reach} L x ${larger()} = ${asked} L. With the stronger form's own keys in the pack it would be ${rounded(measure(STRONGER_STANDS).up * larger())} L by the file of today (its planted key ${measure(STRONGER_STANDS).up} L tall; the toppled key as it is cut today, ${measure(STRONGER_LIES).out} L, is to be cut again).`);
    expect(pickNumber('warchief.standard_lie_reach_strong_L')).toBe(asked);
    expect(pickNumber('warchief.standard_lie_reach_strong_L')).toBeGreaterThan(pickNumber('warchief.standard_lie_reach_L'));
  }, READS_A_PACK_MS);
});
