// A HAND OWED: THE WORDS OF THE HAND UNDER THE SEAL DRAWN OVER IT, IN EVERY WINDOW (row O1634 of the keeper's
// list, the app builder's, marked for the first ten minutes of level 1: "LEVEL UP's title stands to the left
// of its seal, on the phone and on the iPad"; the weapons helper on the stills of main 1fe21cdc: "LEVEL UP's
// title 130 px (phone) and 107 px (iPad) left of its seal").
//
// A RED TEST WITHOUT ITS CURE. NO CURE IN IT. Written by the scaffold's builder for the keeper's LOT VW of
// Dec 12, 2026, because the row's red of Dec 10 (this path at 46f9448c on agent/floor_reader_7-lent, floor
// reader 7's) is no file of main: tests/app/hand-title-seal.test.ts, which is main's, holds the same measure
// with no hand owed and, with one owed, only "where the file lays them under it", and so leaves out the one
// window the row still names. This file is written anew from the row's words and from tests/app/hand-head.ts;
// the blob of that file is not in this seat's store, and nothing of it is copied.
//
// What is asked, of a ride from the Title to its first hand with one hand more owed (the counter shown), in
// each window of the showcase at each Text size, composed as the page composes it: wherever a seal is drawn
// over the hand, the middle of the words `run.card.title` is the middle of that seal. A window that draws no
// seal asks nothing (main's test names the phone held sideways as the one that lays none).
// Whether the upright phone's words are to stand under its seal, or the file's lay beside the counter is the
// look that is wanted, is the app builder's and the lead's word (the row's rev 238: "open as a look row"):
// this file holds the row's words as they stand and rules nothing.
// Every place is read from the composed screen; no length is typed.
import { beforeAll, describe, expect, it } from 'vitest';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { HAIR, RIDES_REAL_LOOP_MS, WINDOWS, headOf, middle, openHand, owe } from './hand-head';
import { composed } from './helpers';

// The composer tells a word's lines once the table of widths has come, and the page waits for it.
beforeAll(async () => { await widths(); });

describe('a hand owed: the words of the hand stand under the seal drawn over it (row O1634)', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: the middle of the words is the middle of each seal drawn`, () => {
      const { core, state } = openHand(window, scale);
      owe(state, true);
      const { title, seal } = headOf(composed(core));
      expect(title.length).toBeGreaterThan(0);
      for (const it of seal) {
        const off = middle(title[0]!) - middle(it);
        expect(Math.abs(off), `the middle of the words less the middle of the seal, in px (under nothing: the words stand to its left): ${off.toFixed(1)}`).toBeLessThan(HAIR);
      }
    }, RIDES_REAL_LOOP_MS);
  }

  it('what the cases stand on: with a hand owed a seal is drawn in more windows than draw none', () => {
    const drawn = WINDOWS.map((window) => { const { core, state } = openHand(window, textScales()[0]!); owe(state, true); return headOf(composed(core)).seal.length; });
    expect(drawn.filter((n) => n > 0).length).toBeGreaterThan(drawn.filter((n) => n === 0).length);
  }, RIDES_REAL_LOOP_MS);
});
