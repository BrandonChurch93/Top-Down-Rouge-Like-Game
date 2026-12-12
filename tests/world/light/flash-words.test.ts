// THE BRIDGE AT THE PLAYER'S THREE WORDS OF FLASHING, MEASURED BY THE ONE METHOD (the keeper's LOT SN (2) of Dec 12,
// 2026, 1:36 AM MT, row O2983: "your measure of Level 5 on main with his cure under it stands at ON only; Reduced
// and Off NOT RIDDEN. Ride the two by your one method ... STATED until a test holds them"). A test alone; no file
// of src.
//
// The stretch is the one of this seat's offer (the-offer.json: the Bridge, a crowd late in the level, on the
// computer), the game as it is on main with no light pass at all. The run at the word `on` is the offer's own run
// of that stretch; the runs at `reduced` and `off` were drawn by the same film with the word handed to the scene
// and to the light as the app hands it (tests/world/light/dev/light-film.mjs --flashing), reduced by the effects
// painter's tool and measured by it, all three into ONE record. the-words.json says what was ridden and what the
// records read; this file counts it anew from the records kept in proof/ and holds the two alike.
//
// WHAT IS HELD:
//   1. the words of the file are the game's three (src/scenes/level/kinds.ts, FLASHING), each a run of the record;
//      the record is the method's (its terms name the share of the tick, no run of another share);
//   2. the stretch is one of the offer's, ride and sha as the-offer.json names them; the run at `on` reads at the
//      bar's block what the offer's record of the same stretch reads (one run, one figure);
//   3. what the file says of each word at the bar's block (the lead's fb53: blocks of 60 CSS px) is what the
//      records say: the px of flashing blocks one field holds in the worst second, its share of the guide's safe
//      area, the places, and under a word the places gone and new; and at the tool's own block;
//   4. THE FINDING: by the place a word takes flashing away, never adds: `reduced` reads no more than `on`, `off`
//      no more than `reduced`; by the moment none is over; and whether each is at most the lead's bar is said in
//      the file as the records have it.
// NOT HELD HERE: any other level, window or stretch; the light (none is laid); whether the bar is the right bar
// (the lead's working pick); what the eye sees; and WHETHER THE RIDE STILL STANDS AS IT WAS RIDDEN. The ride is
// the capture builder's file and a round's record may lay another in its place: this test reads no stored ride,
// so that no record of his turns it red (the lesson of Dec 12, 12:49 AM MT, his cap79); the maker
// (dev/the-words.py) refuses a ride that is not the one named, and the figures are of the ride whose sha the file
// names, of the rules and the painters of that night. When any of the three moves the three are ridden anew: that
// is a row of the keeper's list, not a red. No number of the game is typed: the bar is read from the-offer.json,
// the words from kinds.ts, every figure from the records.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLASHING } from '../../../src/scenes/level/kinds';
import { READ_MS } from '../floors/limits';

const HERE = import.meta.dirname;
const PROOF = join(HERE, 'proof');

type Read = { inOneFieldCssPx2: number; ofTheGuidesSafeArea: number; atMostTheLeadsBar: boolean; places: number; gone?: number; new?: number; overByTheMoment: boolean };
type Words = {
  level: string; ride: string; rideSha256: string; steps: [number, number]; window: string;
  record: string; places: string;
  /** The game's word of flashing, and the name of its run in the record. */
  runs: Record<string, string>;
  atTheBarsBlock: Record<string, Read>;
  atTheToolsBlock: Record<string, { inOneFieldCssPx2: number; ofTheGuidesSafeArea: number }>;
};
type Offer = { bar: { blockCssPx: number; atMostOfTheGuidesBar: number }; without: string; stretches: { level: string; ride: string; rideSha256: string; window: string; steps: [number, number]; record: string }[] };
type Run = { deviceScale: number; pictures: number; byThePlace: { thatWithinOneField_cssPx2: number; shareOfTheSafeArea: number }; byTheMoment: { over: boolean }; atCoarserBlocks: Record<string, { withinOneField_px: number }> };
type Record_ = { terms: { safeAreaCssPx2: number; shareOfTheTick?: number; stretchSteps: number }; window: string; wordsNotAtTheMethodsShare: string[]; words: Record<string, Run>; notTheMethods?: string };
type Places = { without: string; atBlocks: Record<string, { without: { places: number }; with: Record<string, { places: number; new: number; gone: number }> }> };

const words = JSON.parse(readFileSync(join(HERE, 'the-words.json'), 'utf8')) as Words;
const offer = JSON.parse(readFileSync(join(HERE, 'the-offer.json'), 'utf8')) as Offer;
const record = JSON.parse(readFileSync(join(PROOF, words.record), 'utf8')) as Record_;
const places = JSON.parse(readFileSync(join(PROOF, words.places), 'utf8')) as Places;
const BLOCK = `${offer.bar.blockCssPx} css px`;
/** The px of flashing blocks one field holds in the worst second, at the bar's block, in CSS px2. */
const inOneField = (r: Record_, run: string): number => r.words[run]!.atCoarserBlocks[BLOCK]!.withinOneField_px / (r.words[run]!.deviceScale ** 2);
const share = (px: number): number => Number((px / record.terms.safeAreaCssPx2).toFixed(3));
const ON = FLASHING.on, REDUCED = FLASHING.reduced, OFF = FLASHING.off;

describe('the Bridge at the player\'s three words of flashing, by the one method (row O2983; the keeper\'s LOT SN (2))', () => {
  it('the words are the game\'s three, each a run of ONE record of the method, in the window named', { timeout: READ_MS }, () => {
    expect(Object.keys(words.runs).sort()).toEqual([ON, REDUCED, OFF].sort());
    expect(words.runs[ON], 'the run at the setting\'s own start is the game as it is, the offer\'s `without`').toBe(offer.without);
    expect(new Set(Object.values(words.runs)).size).toBe(Object.keys(words.runs).length);
    for (const run of Object.values(words.runs)) {
      expect(record.words[run], run).toBeDefined();
      expect(record.words[run]!.pictures, run).toBe(record.terms.stretchSteps);
    }
    expect(record.terms.shareOfTheTick, 'a record of the method names the share of the tick').toBeDefined();
    expect(record.wordsNotAtTheMethodsShare).toEqual([]);
    expect(record.notTheMethods).toBeUndefined();
    expect(record.window).toBe(words.window);
    expect(words.steps[1] - words.steps[0] + 1).toBe(record.terms.stretchSteps);
    expect(places.without).toBe(words.runs[ON]);
  });

  it('the stretch is one of the offer\'s, ride and sha as it names them, and the run at the setting\'s start reads what the offer\'s record of the same stretch reads', { timeout: READ_MS }, () => {
    const same = offer.stretches.filter((s) => s.level === words.level && s.window === words.window && s.steps[0] === words.steps[0] && s.steps[1] === words.steps[1]);
    expect(same.length, 'the stretch is one of the offer\'s').toBe(1);
    expect([words.ride, words.rideSha256]).toEqual([same[0]!.ride, same[0]!.rideSha256]);
    const theOffers = JSON.parse(readFileSync(join(PROOF, same[0]!.record), 'utf8')) as Record_;
    expect(inOneField(record, words.runs[ON]!)).toBe(inOneField(theOffers, offer.without));
    expect(record.terms.safeAreaCssPx2).toBe(theOffers.terms.safeAreaCssPx2);
  });

  it('what the file says of each word is what the records say, counted anew: at the bar\'s block and at the tool\'s own', { timeout: READ_MS }, () => {
    expect(Object.keys(words.atTheBarsBlock).sort()).toEqual(Object.keys(words.runs).sort());
    expect(Object.keys(words.atTheToolsBlock).sort()).toEqual(Object.keys(words.runs).sort());
    const counted = places.atBlocks[BLOCK]!;
    for (const [word, run] of Object.entries(words.runs)) {
      const said = words.atTheBarsBlock[word]!, px = inOneField(record, run);
      expect(said.inOneFieldCssPx2, word).toBe(px);
      expect(said.ofTheGuidesSafeArea, word).toBe(share(px));
      expect(said.atMostTheLeadsBar, word).toBe(px / record.terms.safeAreaCssPx2 <= offer.bar.atMostOfTheGuidesBar);
      expect(said.overByTheMoment, word).toBe(record.words[run]!.byTheMoment.over);
      if (word === ON) {
        expect(said.places, word).toBe(counted.without.places);
        expect(said.gone, word).toBeUndefined();
        expect(said.new, word).toBeUndefined();
      } else {
        const c = counted.with[run]!;
        expect([said.places, said.gone, said.new], word).toEqual([c.places, c.gone, c.new]);
        // the places add up: those of the game at its start, less the gone, with the new
        expect(c.places, word).toBe(counted.without.places - c.gone + c.new);
      }
      const own = words.atTheToolsBlock[word]!;
      expect(own.inOneFieldCssPx2, word).toBe(record.words[run]!.byThePlace.thatWithinOneField_cssPx2);
      expect(own.ofTheGuidesSafeArea, word).toBe(record.words[run]!.byThePlace.shareOfTheSafeArea);
    }
  });

  it('THE FINDING: by the place a word takes flashing away and adds none: reduced no more than on, off no more than reduced; by the moment none is over', { timeout: READ_MS }, () => {
    const on = inOneField(record, words.runs[ON]!), reduced = inOneField(record, words.runs[REDUCED]!), off = inOneField(record, words.runs[OFF]!);
    expect(reduced, 'Reduced reads more than On at the bar\'s block').toBeLessThanOrEqual(on);
    expect(off, 'Off reads more than Reduced at the bar\'s block').toBeLessThanOrEqual(reduced);
    const tool = (word: string): number => record.words[words.runs[word]!]!.byThePlace.thatWithinOneField_cssPx2;
    expect(tool(REDUCED)).toBeLessThanOrEqual(tool(ON));
    expect(tool(OFF)).toBeLessThanOrEqual(tool(REDUCED));
    for (const run of Object.values(words.runs)) expect(record.words[run]!.byTheMoment.over, run).toBe(false);
  });
});
