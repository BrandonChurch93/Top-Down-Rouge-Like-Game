// THE ICE OVER A MARK, THE TURN ON THE STORED RIDES (the lead's ruling of Dec 4, 2026, 4:12 PM MT, point 3: "the
// largest count of held bodies whose look changes in one tick on the stored rides, and one still pair of that tick;
// if a whole pack turns pale in one tick at a mark's first tick, name it to me with the pair before the hand-in";
// and of 3:33 PM MT: "where the fallback by inMark gives way near a drawn missile ... named in your hand-in with its
// count on a ride"). The measure is a script's on the real loop (src/world/bodies/dev/ice-turn.mjs, the pair by
// ice-turn-still.mjs and assets-src/body-ice/turn-proof.py), kept in assets-src/body-ice/proof/turn-measures.json.
// This file holds what that record says, so that a record of another kind (the fallback alone, rides that are not the
// stored ones, a pack that turns whole) is red here. It rides nothing itself.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

type At = { tick: number; gateTick: number; held: number; toPlain: number; back: number; bodies: number[]; marksFirstListedOnThisTick: number };
type Ride = {
  ride: string; stored: boolean; endsAsStored: boolean; heldMost: number; heldBodyTicks: number; plainBodyTicks: number; plainByPlacesBodyTicks: number;
  plainByBoxNotByPlaces: number; plainByPlacesNotByBox: number; plainByMissileAloneBodyTicks: number; turns: number; turnsToPlain: number; turnsBack: number;
  mostTurns: number; mostTurnsAt: At | null; heldNotPainted: number;
};
const PROOF = 'assets-src/body-ice/proof';
const M = JSON.parse(readFileSync(resolve(PROOF, 'turn-measures.json'), 'utf8')) as {
  by?: string; anyData: boolean; refused: unknown[]; rides: Ride[]; mostTurnsInOneTick: { ride: string; count: number; at: At } | null;
  pair?: { sheet: string; stills: { what: string; tick: number }[]; differPx: { window: number; partShown: number; bodies: number[] } };
};
const sum = (of: (r: Ride) => number): number => M.rides.reduce((n, r) => n + of(r), 0);

/** A stored ride of land 1, by its file's name: the land whose bodies this folder paints. A name of files, no number of the game. */
const OWN_LAND = /\/la1-/;

describe('THE ICE OVER A MARK, THE TURN ON THE STORED RIDES, MEASURED (assets-src/body-ice/proof/turn-measures.json)', () => {
  it('the measure is by the scene\'s own word: a sink with `markOver` (a box of the ground), the fallback by places beside it', () => {
    expect(M.by ?? '').toMatch(/^markOver/);
    for (const r of M.rides) {
      expect(typeof r.plainByPlacesBodyTicks, r.ride).toBe('number');
      // what differs between the two ways is counted each way, and the two counts close the two totals
      expect(r.plainBodyTicks - r.plainByBoxNotByPlaces, r.ride).toBe(r.plainByPlacesBodyTicks - r.plainByPlacesNotByBox);
    }
  });

  it('the rides are the stored ones: none played on another data set, none refused, every held body painted by a painter of this folder; the ride of the pair ends as stored', () => {
    expect(M.rides.length).toBeGreaterThan(0);
    expect(M.anyData).toBe(false);
    expect(M.refused).toHaveLength(0);
    for (const r of M.rides) {
      expect(r.stored, r.ride).toBe(true);
      // a ride of land 1 holds no held body that this folder does not paint; a ride of another land may: those body
      // ticks are counted (heldNotPainted), said on the sheet and are no part of the measure
      if (OWN_LAND.test(r.ride)) expect(r.heldNotPainted, r.ride).toBe(0);
    }
    expect(M.rides.some((r) => OWN_LAND.test(r.ride))).toBe(true);
    expect(sum((r) => r.heldBodyTicks)).toBeGreaterThan(0);
    const most = M.mostTurnsInOneTick;
    expect(most).not.toBeNull();
    expect(M.rides.find((r) => r.ride === most!.ride)?.endsAsStored).toBe(true);
  });

  it('THE MOST TURNS IN ONE TICK is the largest of the rides\', and NO WHOLE PACK TURNS IN ONE TICK: on no ride\'s tick of the most turns does every held body turn, where more than one is held', () => {
    const most = M.mostTurnsInOneTick!;
    expect(most.count).toBe(Math.max(...M.rides.map((r) => r.mostTurns)));
    expect(most.at.toPlain + most.at.back).toBe(most.count);
    expect(most.at.bodies).toHaveLength(most.count);
    for (const r of M.rides) {
      expect(r.turns, r.ride).toBe(r.turnsToPlain + r.turnsBack);
      expect(r.mostTurns, r.ride).toBeLessThanOrEqual(r.turns);
      if (r.mostTurnsAt === null) { expect(r.mostTurns, r.ride).toBe(0); continue; }
      const whole = r.mostTurnsAt.held > 1 && r.mostTurnsAt.toPlain + r.mostTurnsAt.back >= r.mostTurnsAt.held;
      expect(whole, `${r.ride}, tick ${r.mostTurnsAt.tick}: ${r.mostTurnsAt.toPlain + r.mostTurnsAt.back} of ${r.mostTurnsAt.held} held turn in one tick: a whole pack, to be named to the lead with the pair before a hand-in`).toBe(false);
    }
  });

  it('THE FALLBACK\'S KNOWN FAULT is counted (the ice pale by a drawn missile alone), and it is no more than the fallback\'s own pale body ticks', () => {
    for (const r of M.rides) {
      expect(r.plainByMissileAloneBodyTicks, r.ride).toBeGreaterThanOrEqual(0);
      expect(r.plainByMissileAloneBodyTicks, r.ride).toBeLessThanOrEqual(r.plainByPlacesBodyTicks);
    }
  });

  it('THE STILL PAIR is of that tick, its sheet lies in proof/, and the script proved the two stills differ (the window, the part shown, each body that turned)', () => {
    const most = M.mostTurnsInOneTick!;
    expect(M.pair).toBeDefined();
    const pair = M.pair!;
    expect(existsSync(resolve(PROOF, pair.sheet))).toBe(true);
    expect(pair.stills.map((s) => s.what)).toEqual(['before', 'after']);
    expect(pair.stills[1]!.tick).toBe(most.at.tick);
    expect(pair.stills[0]!.tick).toBe(most.at.tick - 1);
    expect(pair.differPx.window).toBeGreaterThan(0);
    expect(pair.differPx.partShown).toBeGreaterThan(0);
    expect(pair.differPx.bodies).toHaveLength(most.count);
    for (const px of pair.differPx.bodies) expect(px).toBeGreaterThan(0);
  });
});
