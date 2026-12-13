// THE PLAN'S NAMED FALLBACK, AS THE LIGHT'S CODE LAYS IT, IS MEASURED AS A THING OF ITS OWN (the keeper's row
// O2858; the lead's fb58 of Dec 11, 2026, 10:27 AM MT: "your rows that wait on nothing").
//
// WHY. kit/03-METHOD.md l.154: "Named fallback: no light map. A grade for each land and the coded shadows alone,
// the weapons' glow drawn on the effect itself." The light's code lays that with its map off
// (src/world/light/index.ts, `setMap(false)`; the player's Graphics quality `low`): the land's grade and THE
// CODED SHADOWS. The game as it stands on main lays no light pass at all, so it has NO coded shadow of the
// light's. The two are not one picture. Until this test the offer's file (tests/world/light/the-offer.json)
// called the game without the light "the plan's named fallback" and said of it that (b) of the lead's fb53
// "holds of itself": true of the game without the light, and NOT MEASURED of the fallback as the plan names it,
// whose shadows move with the bodies and were never ridden by the one method. A fault of this seat's words,
// found by its own reading on Dec 11, 2026, 10:30 AM MT.
//
// WHAT IS HELD HERE, from the method's records alone (the effects painter's tool; the lead's fb48):
//   1. the file names the plan's fallback under `plansFallback`, with a word of its own in the records that is
//      not the word of the game without the light;
//   2. it is measured on EVERY stretch of the offer, on the same ride by its bytes, in a record of the method
//      at the method's share of the tick that holds the game without it beside it, counted at the bar's block;
//   3. what the file says of it is what the records say: its standing counted anew here (what it reads at the
//      bar's block beside the game without it; where it fails (b) of fb53 by the place or by the moment; where
//      its places are not counted; each place where it lays more transitions than the game has without it, the
//      lead's fb54, term 2), and the two short words drawn from it, `holdsB` and `laysABlink`.
// Whether the fallback is good to look at is no matter of this test, nor whether it is offered: nothing lands
// before the lead's look (fb38).
//
// The bar's block is the lead's (fb53), read from the offer's file; no number of the game is here. Not about
// the view: no bed is laid.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const HERE = import.meta.dirname;
const PROOF = join(HERE, 'proof');

type Stretch = { level: string; rideSha256?: string; steps: [number, number]; window: string };
type Blinks = { without: string[]; with: string[] };
type Places = { atBlocks: Record<string, { with: Record<string, { theNewPlaces?: { row: number; col: number; transitionsAtPictures: Blinks }[] }> }> };
type Word = { deviceScale: number; byTheMoment: { over: boolean }; atCoarserBlocks: Record<string, { withinOneField_px: number }> };
type Record_ = { terms: { shareOfTheTick?: number }; window: string; wordsNotAtTheMethodsShare: string[]; words: Record<string, Word>; notTheMethods?: string };
type Standing = {
  notMeasuredOn: string[];
  atTheBarsBlock: Record<string, { withoutCssPx2: number; withTheLightCssPx2: number }>;
  failsBOn: string[];
  placesNotCountedOn: string[];
  blinksTheLightLays: { stretch: string; row: number; col: number; transitionsWithout: number; transitionsWithTheLight: number }[];
};
type Fallback = {
  word: string;
  is: string;
  records: { stretch: string; rideSha256: string; record: string; places?: string }[];
  standing: Standing;
  holdsB: boolean;
  laysABlink: boolean;
};
type Offer = { bar: { blockCssPx: number }; without: string; stretches: Stretch[]; plansFallback?: Fallback };

const offer = JSON.parse(readFileSync(join(HERE, 'the-offer.json'), 'utf8')) as Offer;
const fb = offer.plansFallback;
const block = `${offer.bar.blockCssPx} css px`;
const stretchKey = (s: Stretch): string => `${s.level} ${s.window} from step ${s.steps[0]}`;
const read = <T>(name: string | undefined): T | null => (name !== undefined && existsSync(join(PROOF, name)) ? JSON.parse(readFileSync(join(PROOF, name), 'utf8')) as T : null);
const inOneField = (r: Record_, word: string): number => {
  const w = r.words[word];
  return w.atCoarserBlocks[block].withinOneField_px / (w.deviceScale * w.deviceScale);
};

/** What the records say of the fallback, counted anew (tests/world/light/dev/ride-the-offer.mjs --fallback writes the same). */
const standingOf = (f: Fallback): Standing => {
  const st: Standing = { notMeasuredOn: [], atTheBarsBlock: {}, failsBOn: [], placesNotCountedOn: [], blinksTheLightLays: [] };
  for (const s of offer.stretches) {
    const at = stretchKey(s);
    const named = f.records.find((r) => r.stretch === at);
    const record = read<Record_>(named?.record), places = read<Places>(named?.places);
    if (record === null || record.words[f.word] === undefined || record.words[offer.without] === undefined) { st.notMeasuredOn.push(at); continue; }
    const bare = inOneField(record, offer.without), withIt = inOneField(record, f.word);
    st.atTheBarsBlock[at] = { withoutCssPx2: bare, withTheLightCssPx2: withIt };
    if (withIt > bare || (!record.words[offer.without].byTheMoment.over && record.words[f.word].byTheMoment.over)) st.failsBOn.push(at);
    const found = places?.atBlocks[block]?.with[f.word];
    if (found === undefined || found.theNewPlaces === undefined) { if (withIt > 0) st.placesNotCountedOn.push(at); continue; }
    for (const p of found.theNewPlaces) {
      const n = { without: p.transitionsAtPictures.without.length, with: p.transitionsAtPictures.with.length };
      if (n.with > n.without) st.blinksTheLightLays.push({ stretch: at, row: p.row, col: p.col, transitionsWithout: n.without, transitionsWithTheLight: n.with });
    }
  }
  return st;
};

describe('the plan\'s named fallback as the light\'s code lays it (the grade and the coded shadows, no light map), by the one method\'s records', () => {
  it('is named in the offer\'s file as a thing of its own: a word in the records that is not the game without the light', () => {
    expect(fb, 'the offer\'s file names no `plansFallback`: the fallback as laid was never measured').toBeDefined();
    expect(typeof fb!.word === 'string' && fb!.word !== '' && fb!.word !== offer.without, 'its word is the word of the game without the light').toBe(true);
    expect(typeof fb!.is === 'string' && fb!.is.trim() !== '', 'the file does not say what it lays').toBe(true);
  });

  it('is measured on every stretch of the offer, on the same ride, at the method\'s share, beside the game without it and at the bar\'s block', () => {
    expect(fb).toBeDefined();
    const faults: string[] = [];
    for (const s of offer.stretches) {
      const at = stretchKey(s);
      const named = fb!.records.find((r) => r.stretch === at);
      if (named === undefined) { faults.push(`${at}: no record of the fallback named`); continue; }
      if (named.rideSha256 !== s.rideSha256) faults.push(`${at}: the fallback was ridden on another ride than the stretch's`);
      const record = read<Record_>(named.record);
      if (record === null) { faults.push(`${named.record}: no such record in the proof folder`); continue; }
      if (record.terms?.shareOfTheTick === undefined || record.notTheMethods !== undefined) faults.push(`${named.record}: no record of the method`);
      if (record.window !== s.window) faults.push(`${named.record}: its window is ${record.window}, the stretch names ${s.window}`);
      for (const word of [offer.without, fb!.word]) {
        if (record.words[word] === undefined) faults.push(`${named.record}: holds no ${word}`);
        else if (record.wordsNotAtTheMethodsShare.includes(word)) faults.push(`${named.record}: ${word} is not at the method's share of the tick`);
        else if (record.words[word].atCoarserBlocks[block] === undefined) faults.push(`${named.record}: ${word} is not counted at the bar's block`);
      }
    }
    expect(faults).toEqual([]);
  });

  it('is said no better than its records: its standing counted anew, whether it holds (b), whether it lays a blink', () => {
    expect(fb).toBeDefined();
    const st = standingOf(fb!);
    expect(fb!.standing, 'its standing in the offer\'s file is not what the records say').toEqual(st);
    expect(fb!.holdsB, '`holdsB` is not what the records say').toBe(st.notMeasuredOn.length === 0 && st.failsBOn.length === 0);
    expect(fb!.laysABlink, '`laysABlink` is not what the records say').toBe(st.blinksTheLightLays.length > 0);
    // a blink is only known absent where the places are counted wherever the fallback flashes
    if (fb!.holdsB && !fb!.laysABlink) expect(st.placesNotCountedOn, 'it flashes on a stretch whose places are not counted: no blink cannot be said').toEqual([]);
  });
});
