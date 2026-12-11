// THE LIGHT THAT IS OFFERED LAYS NO FLASHING PLACE OVER WHAT THE GAME HAS WITHOUT IT.
// The lead's fb53 (Dec 11, 2026, 7:27 AM MT), the working pick on the flash measure, as it reached this seat:
//   "the bar is the web guides bar BY THE PLACE at blocks of 60 CSS px with Flashing on, the worst second at most
//    0.8 of it (the 0.8 is my figure for room), in every window and on every level measured; by the moment it must
//    hold too, as it does today; blocks of 10, 20 and 30 are watched figures, not a bar."
//   "THE LIGHT IS OFFERED when, on the game as he cures it, on the same stretches and with the one tool: (a) the
//    game WITH the light reads at most 0.8 at 60 on level 1 and on level 5, the computer first, then each other
//    window he measures; and (b) the light lays no flashing place over what the game has without it, on any
//    stretch measured. ... Your pick between f, h or a third stands by rule 24, with a failing test first that
//    holds (b). ... Until (a) holds the light stays not offered".
// A test alone; no file of src moves with it (the lead's fb44: no setting of src/core/look/index.ts moves before
// Brandon has looked at the look sample). What is offered is named in ONE file of this seat's pick folder,
// tests/world/light/the-offer.json: the light (a word of the method's records and the look's lines it was drawn
// with), the stretches measured, and whether it is offered. The figures are read from THE ONE METHOD'S OWN
// RECORDS (the effects painter's tool, `measure`; the lead's fb48), kept in tests/world/light/proof/: nothing is
// counted anew here and no probe of this seat is read.
//
// WHAT IS HELD:
//   1. the offer names a stretch of the first level and one of level 5 at least, each with a record of the method
//      that stands in the proof folder, on the computer first, and that record holds the game without the light
//      and with the light named;
//   2. (b) BY THE PLACE: at the bar's block, on every stretch, the px of blocks over the guide's flashes that one
//      field holds in the worst second are no more with the light than without it. (The reading the lead ruled
//      by: "offer h (960 px less on level 5) meets (b) today and offer f (3,600 px more) does not".)
//   3. (b) BY THE MOMENT: a stretch that is under the guide's bar by the moment without the light is under it
//      with the light;
//   4. (a) IS NOT SAID BEFORE IT HOLDS: the file says `offered` only where, on every stretch, the game with the
//      light reads at most the bar's share at the bar's block and is not over by the moment;
//   5. THE MEASURE IS OF THIS LIGHT: the look the records were drawn with is the land's own with the offer's lines
//      laid over it as the film lays them (tests/world/light/dev/light-film.mjs), and the light's code is the code
//      they were drawn by; when either moves, the stretches are ridden anew before this is green again.
//   6. THE WATCHED FIGURE IS SAID BY NAME (the lead's fb54, Dec 11, 2026, 7:54 AM MT: "The count of flashing places
//      block by block ... is a WATCHED FIGURE, said by name in the record with each new place and its cause, and no
//      bar"; his term 1: "the record of the offer names that one new place (where, which blinks), so the effects
//      painters cure of the games own blinks can be read against it"; his term 2: "if a new place ever holds a
//      blink that the light itself lays, that is no watched figure: it comes to me"). A stretch whose game with
//      the light has any flashing block at the bar's block names its record of places (tests/world/light/dev/
//      flash-places.py); every place that record finds new with the light is named in the offer's file, where it
//      lies, with the pictures of its blinks as the record holds them and with its cause in words; and no such
//      place holds more transitions over the stretch with the light than without it (one that does holds a blink
//      the game has not without the light: that is the lead's, and this goes red).
//   7. THE RIDE A STRETCH WAS MEASURED ON IS NAMED BY ITS BYTES. A stored ride is stored anew when the rules move
//      (the effects painter's mail of Dec 11, 2026, 8:06 AM MT: the stored ride of level 5 on main is another
//      ride than the one both seats measured, and the steps of its stretch are not in it). So each stretch
//      names the sha256 of the ride's file as it was ridden, and the file says `offered` only where every
//      stretch's ride, as it stands in the tree, is that ride. Where it is another the measure is of an older
//      ride: the light is not offered until the stretches are ridden anew. (This is no red of a join with main:
//      a stretch whose ride moved keeps the file from saying offered, and nothing else.)
//
// The bar's block and its share are the lead's (fb53), kept in the offer's file with his words, typed in no line
// here; the guide's own terms (the field, its quarter) are read from each record's terms. No number of the game
// is here. Not about the view: no bed is laid.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { landLook } from '../../../src/core/look';

const HERE = import.meta.dirname;
const ROOT = join(HERE, '..', '..', '..');
const PROOF = join(HERE, 'proof');

type Stretch = { level: string; ride: string; rideSha256?: string; steps: [number, number]; window: string; record: string; places?: string };
type Blinks = { without: string[]; with: string[] };
type NewPlace = { level: string; window: string; stretchBeginsAtStep: number; row: number; col: number; transitionsAtPictures: Blinks; cause: string };
type Places = {
  tool: { rev: string | null };
  atBlocks: Record<string, { with: Record<string, { new: number; theNewPlaces?: { row: number; col: number; transitionsAtPictures: Blinks }[] }> }>;
};
type Offer = {
  land: string;
  bar: { blockCssPx: number; atMostOfTheGuidesBar: number; byTheLead: string };
  light: { word: string; look: string | null };
  without: string;
  offered: boolean;
  stretches: Stretch[];
  riddenWith: { tool: string; lookLaid: string; lightCode: string };
  watched?: { newPlaces?: NewPlace[] };
};
type Word = {
  deviceScale: number;
  byTheMoment: { over: boolean };
  atCoarserBlocks: Record<string, { withinOneField_px: number }>;
};
type Record_ = {
  terms: { safeAreaCssPx2: number; shareOfTheTick?: number };
  window: string;
  wordsNotAtTheMethodsShare: string[];
  words: Record<string, Word>;
  notTheMethods?: string;
};

const offer = JSON.parse(readFileSync(join(HERE, 'the-offer.json'), 'utf8')) as Offer;
const records = offer.stretches.map((s) => {
  const file = join(PROOF, s.record);
  return { stretch: s, record: existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as Record_ : null };
});
const sha = (text: string): string => createHash('sha256').update(text).digest('hex');
/** Whether the ride of a stretch, as it stands in the tree, is the ride the stretch was measured on. */
const rideStands = (s: Stretch): boolean => {
  const file = join(ROOT, s.ride);
  return existsSync(file) && createHash('sha256').update(readFileSync(file)).digest('hex') === s.rideSha256;
};

/** The px of flashing blocks one field holds in the worst second, at the bar's block, in CSS px2 (the guide's bar is in CSS px). */
const inOneField = (r: Record_, word: string): number => {
  const w = r.words[word];
  return w.atCoarserBlocks[`${offer.bar.blockCssPx} css px`].withinOneField_px / (w.deviceScale * w.deviceScale);
};

describe('the light that is offered, by the one method\'s records (the lead\'s fb53, (a) and (b))', () => {
  it('names a stretch of the first level and of level 5, each with a record of the method on the computer that holds the game without the light and with it', () => {
    const levels = [...new Set(offer.stretches.map((s) => s.level))].sort();
    expect(levels.length).toBeGreaterThanOrEqual(2);
    expect(levels.every((l) => l.toUpperCase().startsWith(`${offer.land}.`))).toBe(true);
    const faults: string[] = [];
    for (const { stretch, record } of records) {
      if (record === null) { faults.push(`${stretch.record}: no such record in the proof folder`); continue; }
      if (record.terms?.shareOfTheTick === undefined || record.notTheMethods !== undefined) faults.push(`${stretch.record}: no record of the method`);
      if (record.window !== stretch.window) faults.push(`${stretch.record}: its window is ${record.window}, the stretch names ${stretch.window}`);
      for (const word of [offer.without, offer.light.word]) {
        if (record.words[word] === undefined) faults.push(`${stretch.record}: holds no ${word}`);
        else if (record.wordsNotAtTheMethodsShare.includes(word)) faults.push(`${stretch.record}: ${word} is not at the method's share of the tick`);
        else if (record.words[word].atCoarserBlocks[`${offer.bar.blockCssPx} css px`] === undefined) faults.push(`${stretch.record}: ${word} is not counted at the bar's block`);
      }
    }
    expect(faults).toEqual([]);
    // the computer first: each level named has its stretch there
    for (const level of levels) expect(offer.stretches.some((s) => s.level === level && s.window === 'wide'), `${level} on the computer`).toBe(true);
  });

  it('(b) by the place: at the bar\'s block the light lays no more px of flashing blocks in one field, in the worst second, than the game has without it, on any stretch', () => {
    const over = records.filter(({ record }) => record !== null).map(({ stretch, record }) => ({
      stretch: `${stretch.level} ${stretch.window} from step ${stretch.steps[0]}`, without: inOneField(record as Record_, offer.without), withTheLight: inOneField(record as Record_, offer.light.word),
    })).filter((s) => s.withTheLight > s.without);
    expect(over).toEqual([]);
  });

  it('(b) by the moment: a stretch under the guide\'s bar by the moment without the light is under it with the light', () => {
    const over = records.filter(({ record }) => record !== null)
      .filter(({ record }) => !(record as Record_).words[offer.without].byTheMoment.over && (record as Record_).words[offer.light.word].byTheMoment.over)
      .map(({ stretch }) => `${stretch.level} ${stretch.window}`);
    expect(over).toEqual([]);
  });

  it('(a) is not said before it holds: `offered` only where the game with the light reads at most the bar\'s share on every stretch, and is not over by the moment', () => {
    expect(typeof offer.offered).toBe('boolean');
    const holds = records.every(({ record }) => record !== null
      && inOneField(record, offer.light.word) / record.terms.safeAreaCssPx2 <= offer.bar.atMostOfTheGuidesBar
      && !record.words[offer.light.word].byTheMoment.over);
    if (offer.offered) expect(holds, 'the file says offered, and a stretch reads over the bar with the light').toBe(true);
  });

  it('each stretch names the bytes of the ride it was measured on, and the file says `offered` only where every such ride is the ride that stands in the tree', () => {
    expect(offer.stretches.filter((s) => !/^[0-9a-f]{64}$/.test(s.rideSha256 ?? '')).map((s) => `${s.level} ${s.window}: names no sha256 of its ride`)).toEqual([]);
    if (offer.offered) expect(offer.stretches.filter((s) => !rideStands(s)).map((s) => `${s.level} ${s.window}: the file says offered, and ${s.ride} is another ride than the one measured`)).toEqual([]);
  });

  it('the measure is of this light: the look laid and the light\'s code are those the stretches were ridden with', () => {
    const own = landLook(offer.land) as unknown as Record<string, unknown>;
    expect(own).not.toBeNull();
    const laid: Record<string, unknown> = { ...own };
    if (offer.light.look !== null) {
      // as tests/world/light/dev/light-film.mjs lays an offer: a line of the file in the place of the land's own, a group's lines over the group's
      const lines = JSON.parse(readFileSync(join(ROOT, offer.light.look), 'utf8')) as Record<string, unknown>;
      for (const [k, v] of Object.entries(lines)) {
        const mine = own[k];
        laid[k] = v !== null && typeof v === 'object' && !Array.isArray(v) && mine !== null && typeof mine === 'object' ? { ...(mine as object), ...(v as object) } : v;
      }
    }
    expect(sha(JSON.stringify(laid)), 'the look as it is laid today is not the look the records were drawn with: ride the stretches anew').toBe(offer.riddenWith.lookLaid);
    const dir = join(ROOT, 'src', 'world', 'light');
    const code = sha(readdirSync(dir).filter((f) => f.endsWith('.ts')).sort().map((f) => `${f}\n${readFileSync(join(dir, f), 'utf8')}`).join('\n'));
    expect(code, 'the light\'s code moved since the records were drawn: ride the stretches anew').toBe(offer.riddenWith.lightCode);
    expect(offer.riddenWith.tool).toMatch(/^[0-9a-f]{40}$/);
  });

  it('the watched figure is said by name: each place new with the light, block by block, is named with its blinks and its cause, and holds no blink the game has not without the light', () => {
    const block = `${offer.bar.blockCssPx} css px`;
    const named = offer.watched?.newPlaces ?? [];
    const faults: string[] = [];
    for (const { stretch, record } of records) {
      if (record === null) continue;
      const here = `${stretch.level} ${stretch.window} from step ${stretch.steps[0]}`;
      // a place is of ONE stretch: two stretches may share a level and a window (level 5's two on the computer)
      const ofThis = (n: NewPlace): boolean => n.level === stretch.level && n.window === stretch.window && n.stretchBeginsAtStep === stretch.steps[0];
      if (stretch.places === undefined) {
        // no record of places is owed where the game with the light has no flashing block at all at the bar's block
        if (inOneField(record, offer.light.word) > 0) faults.push(`${here}: the game with the light has flashing blocks at the bar's block and the stretch names no record of places`);
        continue;
      }
      const file = join(PROOF, stretch.places);
      if (!existsSync(file)) { faults.push(`${here}: ${stretch.places}: no such record in the proof folder`); continue; }
      const places = JSON.parse(readFileSync(file, 'utf8')) as Places;
      if (places.tool.rev !== offer.riddenWith.tool) faults.push(`${here}: its places were counted by another rev of the tool`);
      const found = places.atBlocks[block]?.with[offer.light.word];
      if (found === undefined || found.theNewPlaces === undefined) { faults.push(`${here}: its record of places holds no ${offer.light.word} at the bar's block`); continue; }
      if (found.theNewPlaces.length !== found.new) faults.push(`${here}: the record of places counts ${found.new} new and lists ${found.theNewPlaces.length}`);
      for (const p of found.theNewPlaces) {
        const at = `${here}, row ${p.row}, col ${p.col}`;
        const said = named.find((n) => ofThis(n) && n.row === p.row && n.col === p.col);
        if (said === undefined) { faults.push(`${at}: a place new with the light that the offer's file does not name`); continue; }
        if (typeof said.cause !== 'string' || said.cause.trim() === '') faults.push(`${at}: named without its cause`);
        if (JSON.stringify(said.transitionsAtPictures) !== JSON.stringify(p.transitionsAtPictures)) faults.push(`${at}: its blinks are not said as the record of places holds them`);
        if (p.transitionsAtPictures.with.length > p.transitionsAtPictures.without.length) faults.push(`${at}: more transitions over the stretch with the light than without: a blink the light lays, the lead's (fb54, term 2)`);
      }
      for (const n of named.filter(ofThis)) {
        if (!found.theNewPlaces.some((p) => p.row === n.row && p.col === n.col)) faults.push(`${here}, row ${n.row}, col ${n.col}: named in the offer's file and not new in the record of places`);
      }
    }
    expect(faults).toEqual([]);
  });
});
