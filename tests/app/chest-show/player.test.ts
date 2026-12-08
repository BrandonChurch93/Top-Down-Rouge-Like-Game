// THE PLAYER OF THE CHEST'S SHOW (kit/addenda/030, rules 1 to 11; the lead's order of Dec 5, 2026, 8:27 PM MT,
// RED FIRST): the one thing the app holds through a chest, ridden step by step on the built schedule and the
// game's own data, through every branch: a change ready and not, Not now, a change picked, a Skip at every
// step, Quick Chests, Reduce Motion as the part begins and turned on at every step, Flashing off and moved.
//
// HOW IT IS HELD. The schedule (./schedule.test.ts holds it against the rows of the sounds) says what a part
// plays; this test rides the player from its beginning to its end, one asking a step, and holds each answer
// to the schedule of the ask as it stood on that step: the moment and its place, the cues sent now, the
// fades, the gold's figure, the flash, the rays, and the end. No length, no count and no gold is typed: the
// counts are those of `chest_odds`, the golds those of `chest_gold` and `chest_overflow_gold`, the fade and
// the guard their settings.
import { describe, expect, it, vi } from 'vitest';
import { chestShow, momentAt } from '../../../src/app/chest-show/index';
import type { Ask, Cue, Show } from '../../../src/app/chest-show/index';
import { asked, begin, moved, skipped } from '../../../src/app/chest-show/player';
import type { Now, Opening, Player, Settings } from '../../../src/app/chest-show/player';
import { showData } from '../../../src/app/chest-show/data';
import { settingNumber, settings } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { READS_SHOW_DATA_MS } from './patience';

vi.setConfig({ testTimeout: READS_SHOW_DATA_MS });

const DATA = showData();
/** The counts of places a chest may hold, rising: the counts of `chest_odds`. */
const COUNTS = Object.keys(settings['chest_odds'].value as Record<string, number>).map(Number).sort((a, b) => a - b);
const LEAST = COUNTS[0]!;
const MOST = COUNTS[COUNTS.length - 1]!;
/** A chest's base gold by its count's place (`chest_gold`), and with one place paid in gold beside it. */
const BASE = settings['chest_gold'].value as number[];
const baseOf = (count: number): number => BASE[COUNTS.indexOf(count)]!;
const goldsOf = (count: number): number[] => [baseOf(count), baseOf(count) + settingNumber('chest_overflow_gold')];
const FADE = ticksOf(settingNumber('chest_reduce_motion_fade_s'));
const GUARD = ticksOf(settingNumber('card_input_delay_s'));

const said = (key: string): Cue => ({ trigger: 'app.chestShow', key });
const LID = said('lid');
const LOCK = said('lock');
const SUMMARY = said('summary');
const READY = said('ready');
const SKIP = said('skip');
const CUT = said('cut');
const RUN: Cue = { trigger: 'app.goldCount', key: 'run' };
const END: Cue = { trigger: 'app.goldCount', key: 'end' };
const same = (a: Cue, b: Cue): boolean => a.trigger === b.trigger && a.key === b.key;
const holdsCue = (cues: Cue[], cue: Cue): boolean => cues.some((c) => same(c, cue));

/** The parts a chest has: the show of a plain chest, the show before a choice, and the part after Not now. */
const PARTS = [
  { word: 'a plain chest', ready: false, chosen: 'none' },
  { word: 'a chest with a change ready', ready: true, chosen: 'none' },
  { word: 'the part after Not now', ready: true, chosen: 'notNow' },
] as const;
type Part = (typeof PARTS)[number];

const CALM: Settings = { quickChests: false, reduceMotion: false, flashing: true };
const opening = (count: number, part: Part, over: Partial<Opening> = {}): Opening => ({ places: count, ready: part.ready, chosen: part.chosen, gold: baseOf(count), ...CALM, ...over });
const scheduleOf = (ask: Ask): Show => chestShow(ask, DATA);

/** No ride is longer than the longest show there is, a calm frame and its last asking. */
const LONGEST = scheduleOf(begin(opening(MOST, PARTS[0]), DATA).ask).steps + FADE + 1;

type Tell = (player: Player) => Player;
interface Ride { nows: Now[]; asks: Ask[]; before: Player[]; last: Player }

/** A player ridden on to its end, one asking a step; before the asking of a step, the tells of that step. */
function rideOn(from: Player, tells: Record<number, Tell[]> = {}): Ride {
  const nows: Now[] = [], asks: Ask[] = [], before: Player[] = [];
  let player = from;
  while (!player.over) {
    if (nows.length > LONGEST) throw new Error(`The player has not ended after ${nows.length} askings`);
    for (const tell of tells[player.step] ?? []) player = tell(player);
    before.push(player);
    asks.push(player.ask);
    const answer = asked(player, DATA);
    nows.push(answer.now);
    player = answer.player;
  }
  return { nows, asks, before, last: player };
}
const ride = (o: Opening, tells: Record<number, Tell[]> = {}): Ride => rideOn(begin(o, DATA), tells);

/** The gold a step shows by the schedule (rule 3): none, the whole, or the count's even share rounded down. */
function goldBy(show: Show, step: number, whole: number): Now['gold'] {
  const moment = momentAt(show, step);
  const word = moment !== null ? moment.gold : show.gold.whole === null ? 'none' : 'stops';
  if (word === 'none') return { word, figure: null };
  if (word === 'stops') return { word, figure: whole };
  const first = show.gold.first!, last = show.gold.whole!;
  return { word, figure: Math.floor((whole * (step - first)) / (last - first)) };
}

/** One answer against the schedule of the ask it was asked with: the lines A2 to A9 of the app's reading. */
function holds(now: Now, show: Show, whole: number): void {
  const step = now.step;
  const moment = momentAt(show, step);
  const cut = show.cut !== null && show.cut.at === step ? show.cut : null;
  expect(now.moment).toEqual(moment === null ? null : { name: moment.name, place: moment.place, step: step - moment.first, steps: moment.steps });
  expect(now.cues).toEqual([...(cut?.cues ?? []), ...(moment !== null && moment.first === step ? moment.cues : [])]);
  expect(now.fades).toEqual(cut?.fades ?? []);
  expect(now.gold).toEqual(goldBy(show, step, whole));
  expect(now.flash).toBe(show.flashes.includes(step));
  expect(now.rays).toBe(show.rays && moment !== null && moment.name === 'peak');
  expect(now.end).toEqual(step >= show.steps ? show.then : null);
}

/** A whole ride against the schedule of each step's ask: its steps run from 0, one asking each, and the last alone ends. */
function holdsAll(r: Ride, whole: number): void {
  expect(r.nows.length).toBeGreaterThan(0);
  r.nows.forEach((now, n) => {
    expect(now.step).toBe(n);
    holds(now, scheduleOf(r.asks[n]!), whole);
    expect(now.end === null).toBe(n < r.nows.length - 1);
  });
  expect(r.last.over).toBe(true);
  expect(r.last.step).toBe(r.nows.length - 1);
}

/** The moments a ride showed, in order, each named once. */
function shown(nows: Now[]): string[] {
  return nows.filter((now) => now.moment !== null && now.moment.step === 0).map((now) => now.moment!.name);
}
const sentBy = (nows: Now[]): Cue[] => nows.flatMap((now) => now.cues);
const endOf = (r: Ride): NonNullable<Now['end']> => r.nows[r.nows.length - 1]!.end!;
/** The end a part comes to by itself or by a Skip (rules 6, 7 and 8). */
const endBy = (part: Part): Now['end'] => (part.chosen === 'notNow'
  ? { by: 'own', shows: 'summary', cues: [SUMMARY], arm: GUARD }
  : part.ready ? { by: 'skip', shows: 'choice', cues: [READY], arm: null } : { by: 'skip', shows: 'summary', cues: [SUMMARY], arm: null });

function frozen<T>(thing: T): T {
  if (typeof thing === 'object' && thing !== null && !Object.isFrozen(thing)) {
    Object.freeze(thing);
    for (const inner of Object.values(thing)) frozen(inner);
  }
  return thing;
}

describe('a part played whole (rules 1 to 7): one asking a step, each answer the schedule\'s', () => {
  for (const count of COUNTS) for (const part of PARTS) for (const flashing of [true, false]) {
    it(`${part.word} of ${count}, Flashing ${flashing ? 'on' : 'not on'}`, () => {
      const o = opening(count, part, { flashing });
      const show = scheduleOf(begin(o, DATA).ask);
      const r = ride(o);
      expect(show.steps).toBeGreaterThan(0);
      expect(r.nows.length).toBe(show.steps + 1);
      holdsAll(r, o.gold);
      expect(shown(r.nows)).toEqual(show.moments.map((m) => m.name));
      expect(sentBy(r.nows)).toEqual(show.moments.flatMap((m) => m.cues));
      expect(r.nows.every((now) => now.fades.length === 0)).toBe(true);
      expect(endOf(r)).toEqual(endBy(part));
      // The places lock in their order, each once (rule 2).
      const locks = r.nows.filter((now) => now.moment !== null && now.moment.name === 'lock' && now.moment.step === 0).map((now) => now.moment!.place);
      expect(locks).toEqual(part.ready && part.chosen === 'none' ? [] : Array.from({ length: count }, (_, place) => place));
    });
  }

  it('a change picked: no moment, no cue, and the reveal follows as built (rule 6)', () => {
    for (const count of COUNTS) {
      const r = ride({ ...opening(count, PARTS[1]), chosen: 'change' });
      expect(r.nows.length).toBe(1);
      expect(r.nows[0]!.moment).toBeNull();
      expect(r.nows[0]!.cues).toEqual([]);
      expect(r.nows[0]!.flash).toBe(false);
      expect(r.nows[0]!.end).toEqual({ by: 'none', shows: 'reveal', cues: [], arm: null });
    }
  });

  it('what is begun is what the schedule takes: a count the data does not name, a choice with no change ready and a gold that is no figure stop by name', () => {
    expect(() => begin({ ...opening(LEAST, PARTS[0]), places: MOST + LEAST }, DATA)).toThrow(/No chest holds/);
    expect(() => begin({ ...opening(LEAST, PARTS[0]), chosen: 'notNow' }, DATA)).toThrow(/no choice made/);
    expect(() => begin({ ...opening(LEAST, PARTS[0]), gold: -baseOf(LEAST) }, DATA)).toThrow(/no figure/);
    expect(() => begin({ ...opening(LEAST, PARTS[0]), gold: Number.NaN }, DATA)).toThrow(/no figure/);
    const player = begin(opening(LEAST, PARTS[0]), DATA);
    expect(player.step).toBe(0);
    expect(player.over).toBe(false);
    expect(player.gold).toBe(baseOf(LEAST));
  });
});

describe('the gold\'s figure (rule 3)', () => {
  for (const count of COUNTS) for (const part of [PARTS[0], PARTS[2]]) for (const whole of goldsOf(count)) {
    it(`${part.word} of ${count} that pays ${whole}: no figure before the first lock, 0 on its first step, never falling, whole from the peak on`, () => {
      const o = opening(count, part, { gold: whole });
      const show = scheduleOf(begin(o, DATA).ask);
      const r = ride(o);
      const first = show.gold.first!, last = show.gold.whole!;
      expect(last).toBeGreaterThan(first);
      let before = 0;
      let counted = 0;
      for (const now of r.nows) {
        if (now.step < first) { expect(now.gold).toEqual({ word: 'none', figure: null }); continue; }
        if (now.step === first) expect(now.gold).toEqual({ word: 'runs', figure: 0 });
        if (now.step < last) {
          expect(now.gold.word).toBe('runs');
          expect(Number.isInteger(now.gold.figure)).toBe(true);
          expect(now.gold.figure!).toBeLessThan(whole);
          counted++;
        } else expect(now.gold).toEqual({ word: 'stops', figure: whole });
        expect(now.gold.figure!).toBeGreaterThanOrEqual(before);
        before = now.gold.figure!;
      }
      expect(counted).toBe(last - first);
      // The last step of the count is within one step's share of the whole.
      expect(whole - r.nows[last - 1]!.gold.figure!).toBeLessThanOrEqual(Math.ceil(whole / (last - first)));
      expect(endOf(r)).not.toBeNull();
      expect(r.nows[r.nows.length - 1]!.gold).toEqual({ word: 'stops', figure: whole });
    });
  }

  it('before a choice no gold is drawn, on any step and at the end (rule 6)', () => {
    for (const count of COUNTS) {
      const r = ride(opening(count, PARTS[1]));
      for (const now of r.nows) expect(now.gold).toEqual({ word: 'none', figure: null });
    }
  });
});

describe('a Skip at any step (rule 8)', () => {
  for (const count of COUNTS) for (const part of PARTS) {
    it(`${part.word} of ${count}: R004 on that step, the sounds still sounding fade, the gold whole at once, and the part ends there`, () => {
      const o = opening(count, part);
      const whole = ride(o);
      const steps = whole.nows.length - 1;
      for (let at = 0; at < steps; at++) {
        // The player is pure: the ride up to the step is the whole ride's, and the Skip is told before its asking.
        const r = rideOn(skipped(whole.before[at]!));
        expect(r.nows.length).toBe(1);
        const now = r.nows[0]!;
        const show = scheduleOf({ ...whole.asks[at]!, skipAt: at });
        holds(now, show, o.gold);
        expect(now.step).toBe(at);
        expect(now.moment).toBeNull();
        expect(now.cues).toEqual([SKIP]);
        expect(now.fades).toEqual(show.cut!.fades);
        expect(now.flash).toBe(false);
        expect(now.rays).toBe(false);
        expect(now.gold).toEqual(part.ready && part.chosen === 'none' ? { word: 'none', figure: null } : { word: 'stops', figure: o.gold });
        expect(now.end).toEqual(endBy(part));
        expect(r.last.over).toBe(true);
        // A count that ran is stopped by the Skip's own cue and fades: no end of the count sounds (rule 8).
        const ran = holdsCue(sentBy(whole.nows.slice(0, at)), RUN) && !holdsCue(sentBy(whole.nows.slice(0, at)), END);
        expect(holdsCue(now.fades, RUN)).toBe(ran);
        expect(holdsCue(now.cues, END)).toBe(false);
      }
      // On the step the part ends by itself a Skip cuts nothing: no R004 (rule 7).
      const late = rideOn(skipped(whole.before[steps]!));
      expect(late.nows).toEqual([whole.nows[steps]!]);
    });

    it(`${part.word} of ${count}: a Skip told from the beginning of a ride gives the same as one told to the ride in mid course, and the first Skip told stands`, () => {
      const o = opening(count, part);
      const whole = ride(o);
      const show = scheduleOf(begin(o, DATA).ask);
      for (const at of show.moments.flatMap((m) => [m.first, m.first + m.steps - 1])) {
        const r = ride(o, { [at]: [skipped, skipped] });
        expect(r.nows.slice(0, at)).toEqual(whole.nows.slice(0, at));
        expect(r.nows.slice(at)).toEqual(rideOn(skipped(whole.before[at]!)).nows);
        expect(r.nows.length).toBe(at + 1);
        holdsAll(r, o.gold);
      }
      const told = skipped(whole.before[0]!);
      expect(skipped(told)).toBe(told);
    });
  }
});

describe('Quick Chests (rule 9)', () => {
  for (const count of COUNTS) for (const part of PARTS) {
    it(`${part.word} of ${count}: no moment; R004 once a chest, on the step of chestOpened and not after the choice; the rules stand at their decision already`, () => {
      const o = opening(count, part, { quickChests: true });
      const r = ride(o);
      expect(r.nows.length).toBe(1);
      const now = r.nows[0]!;
      holdsAll(r, o.gold);
      expect(now.moment).toBeNull();
      expect(now.cues).toEqual(part.chosen === 'none' ? [SKIP] : []);
      expect(now.fades).toEqual([]);
      expect(now.flash).toBe(false);
      expect(now.rays).toBe(false);
      expect(now.gold).toEqual(part.ready && part.chosen === 'none' ? { word: 'none', figure: null } : { word: 'stops', figure: o.gold });
      expect(now.end).toEqual(part.ready && part.chosen === 'none' ? { by: 'none', shows: 'choice', cues: [READY], arm: null } : { by: 'none', shows: 'summary', cues: [SUMMARY], arm: null });
    });

    it(`${part.word} of ${count}: Quick Chests told before the first asking is the part begun with it; turned on in mid show it is a Skip on that step; turned off it is nothing`, () => {
      const o = opening(count, part);
      const whole = ride(o);
      const quick: Settings = { ...CALM, quickChests: true };
      expect(ride(o, { 0: [(p) => moved(p, quick)] }).nows).toEqual(ride({ ...o, quickChests: true }).nows);
      const steps = whole.nows.length - 1;
      for (let at = 1; at <= steps; at++) {
        const told = moved(whole.before[at]!, quick);
        const on = rideOn(told);
        expect(on.nows).toEqual(rideOn(skipped(whole.before[at]!)).nows);
        // Told again on the same step it is the same Skip, and R004 sounds on that one asking alone.
        expect(moved(told, quick)).toBe(told);
        expect(on.nows.length).toBe(1);
        expect(on.nows[0]!.cues).toEqual(at < steps ? [SKIP] : whole.nows[steps]!.cues);
        expect(moved(whole.before[at]!, CALM)).toBe(whole.before[at]!);
      }
    });
  }
});

describe('Reduce Motion (rules 10 and 11)', () => {
  for (const count of COUNTS) for (const part of [PARTS[0], PARTS[1]]) {
    it(`${part.word} of ${count}, Reduce Motion on as it begins: the calm frame alone for its fade, R014 on its first step, no flash, then the decision`, () => {
      const o = opening(count, part, { reduceMotion: true });
      const r = ride(o);
      holdsAll(r, o.gold);
      expect(r.nows.length).toBe(FADE + 1);
      expect(shown(r.nows)).toEqual(['calm']);
      r.nows.slice(0, FADE).forEach((now, n) => {
        expect(now.moment).toEqual({ name: 'calm', place: null, step: n, steps: FADE });
        expect(now.cues).toEqual(n === 0 ? [LID] : []);
        expect(now.fades).toEqual([]);
        expect(now.flash).toBe(false);
        expect(now.rays).toBe(false);
        expect(now.gold).toEqual(part.ready ? { word: 'none', figure: null } : { word: 'stops', figure: o.gold });
      });
      expect(endOf(r)).toEqual(endBy(part));
      // The frame has no Skip (the schedule's PICK 3): a Skip told on any step of it changes no answer.
      for (let at = 0; at <= FADE; at++) expect(ride(o, { [at]: [skipped] }).nows).toEqual(r.nows);
      // Told before the first asking, it is the part begun with it.
      expect(ride(opening(count, part), { 0: [(p) => moved(p, { ...CALM, reduceMotion: true })] }).nows).toEqual(r.nows);
    });
  }

  it('after Not now with Reduce Motion on the summary stands at once: one asking, no frame, the app\'s own end and its guard', () => {
    for (const count of COUNTS) {
      const o = opening(count, PARTS[2], { reduceMotion: true });
      const r = ride(o);
      holdsAll(r, o.gold);
      expect(r.nows.length).toBe(1);
      expect(r.nows[0]!.moment).toBeNull();
      expect(r.nows[0]!.cues).toEqual([]);
      expect(r.nows[0]!.gold).toEqual({ word: 'stops', figure: o.gold });
      expect(r.nows[0]!.end).toEqual(endBy(PARTS[2]));
    }
  });

  for (const count of COUNTS) for (const part of PARTS) {
    it(`${part.word} of ${count}, Reduce Motion turned on at any step: the moving part ends there, a running count is cut by its own word, and the frame fades to the decision`, () => {
      const o = opening(count, part);
      const whole = ride(o);
      const steps = whole.nows.length - 1;
      const calm: Settings = { ...CALM, reduceMotion: true };
      let cuts = 0;
      for (let at = 1; at < steps; at++) {
        const told = moved(whole.before[at]!, calm);
        const r = rideOn(told);
        const show = scheduleOf({ ...whole.asks[at]!, reduceMotion: true, reduceMotionAt: at });
        const frame = part.chosen === 'notNow' ? 0 : FADE;
        expect(r.nows.length).toBe(frame + 1);
        r.nows.forEach((now, n) => { expect(now.step).toBe(at + n); holds(now, show, o.gold); });
        const now = r.nows[0]!;
        const before = sentBy(whole.nows.slice(0, at));
        const ran = holdsCue(before, RUN) && !holdsCue(before, END);
        if (ran) cuts++;
        // What ends is sent first, then what begins: the count's cut, then R014 where the lid had not sounded.
        const lid = part.chosen === 'notNow' || holdsCue(before, LID) ? [] : [LID];
        expect(now.cues).toEqual([...(ran ? [CUT] : []), ...lid]);
        expect(holdsCue(now.fades, RUN)).toBe(ran);
        expect(sentBy(r.nows).some((cue) => same(cue, SKIP) || same(cue, END))).toBe(false);
        expect(r.nows.slice(0, frame).every((n) => n.moment!.name === 'calm' && !n.flash && !n.rays)).toBe(true);
        expect(r.nows.slice(1).every((n) => n.cues.length === 0 && n.fades.length === 0)).toBe(true);
        expect(now.gold).toEqual(part.ready && part.chosen === 'none' ? { word: 'none', figure: null } : { word: 'stops', figure: o.gold });
        expect(endOf(r)).toEqual(endBy(part));
        // Told again, and turned off again in mid show (PICK P3), it changes nothing: the frame fades to its end.
        expect(moved(told, calm)).toBe(told);
        expect(moved(told, CALM)).toBe(told);
        if (frame > 0) {
          const off = rideOn(told, { [at + 1]: [(p) => moved(p, CALM)] });
          expect(off.nows).toEqual(r.nows);
        }
      }
      // A count runs through the locks alone: before a choice none is cut, and elsewhere some are.
      expect(cuts > 0).toBe(!(part.ready && part.chosen === 'none'));
      // On the step the part ends by itself nothing is left to cut.
      expect(rideOn(moved(whole.before[steps]!, calm)).nows).toEqual([whole.nows[steps]!]);
    });
  }

  it('a ride told from its beginning gives the same as one told in mid course', () => {
    for (const count of COUNTS) for (const part of PARTS) {
      const o = opening(count, part);
      const whole = ride(o);
      const show = scheduleOf(begin(o, DATA).ask);
      const calm: Tell = (p) => moved(p, { ...CALM, reduceMotion: true });
      for (const at of show.moments.map((m) => m.first + m.steps - 1).filter((step) => step > 0)) {
        const r = ride(o, { [at]: [calm] });
        expect(r.nows.slice(0, at)).toEqual(whole.nows.slice(0, at));
        expect(r.nows.slice(at)).toEqual(rideOn(calm(whole.before[at]!)).nows);
        holdsAll(r, o.gold);
      }
    }
  });
});

describe('Flashing (rule 11)', () => {
  for (const count of COUNTS) for (const part of [PARTS[0], PARTS[2]]) {
    it(`${part.word} of ${count}: on, a flash at each lock's first step and the rays on the peak of the greatest count alone; not on, no flash and no rays, and every cue the same`, () => {
      const on = ride(opening(count, part));
      const off = ride(opening(count, part, { flashing: false }));
      expect(off.nows.some((now) => now.flash || now.rays)).toBe(false);
      expect(sentBy(off.nows)).toEqual(sentBy(on.nows));
      expect(off.nows.map((now) => now.moment)).toEqual(on.nows.map((now) => now.moment));
      expect(off.nows.map((now) => now.gold)).toEqual(on.nows.map((now) => now.gold));
      for (const now of on.nows) {
        if (now.moment !== null && now.moment.name === 'lock' && now.moment.step === 0) { expect(now.flash).toBe(true); expect(holdsCue(now.cues, LOCK)).toBe(true); }
        if (now.moment === null || (now.moment.name !== 'lock' && now.moment.name !== 'peak')) expect(now.flash).toBe(false);
        expect(now.rays).toBe(count === MOST && now.moment !== null && now.moment.name === 'peak');
      }
      expect(on.nows.filter((now) => now.flash).length).toBeGreaterThanOrEqual(count);
    });

    it(`${part.word} of ${count}, Flashing moved at any step: it holds from that step by its new word, and no moment, cue or gold moves`, () => {
      const on = ride(opening(count, part));
      const off = ride(opening(count, part, { flashing: false }));
      const steps = on.nows.length - 1;
      for (let at = 1; at <= steps; at++) {
        const dark = rideOn(moved(on.before[at]!, { ...CALM, flashing: false }));
        expect(dark.nows).toEqual(off.nows.slice(at));
        const lit = rideOn(moved(off.before[at]!, CALM));
        expect(lit.nows).toEqual(on.nows.slice(at));
      }
    });

    // The lead's ruling of Dec 7, 2026, 6:36 PM MT ("the ask keeps the step Flashing was turned on at"): the app
    // reads the steps since the newest flash from the schedule of the ask as it stands (src/app/core.ts,
    // `showAsk`), so that list must hold what was told and no flash of before the turn.
    it(`${part.word} of ${count}, Flashing turned on at any step: the schedule of the ask lists the flashes the player told and none before that step`, () => {
      const off = ride(opening(count, part, { flashing: false }));
      const steps = off.nows.length - 1;
      expect(begin(opening(count, part), DATA).ask.flashingAt ?? null).toBeNull();
      for (let at = 1; at <= steps; at++) {
        const turned = moved(off.before[at]!, CALM);
        expect(turned.ask.flashingAt).toBe(at);
        expect(moved(turned, CALM)).toBe(turned);
        const lit = rideOn(turned);
        const told: number[] = [];
        lit.nows.forEach((now, n) => {
          if (now.flash) told.push(now.step);
          expect(scheduleOf(lit.asks[n]!).flashes.filter((f) => f <= now.step), `turned on at step ${at}, on step ${now.step}`).toEqual(told);
        });
      }
      // Told before the first asking, the part begins with it: the list is whole.
      const first = moved(begin(opening(count, part, { flashing: false }), DATA), CALM);
      expect(first.ask.flashingAt ?? null).toBeNull();
      expect(scheduleOf(first.ask)).toEqual(scheduleOf(begin(opening(count, part), DATA).ask));
    });

    // The lead's ruling of Dec 7, 2026, 7:14 PM MT: "after Flashing is turned off in a show, the afterglow of an
    // earlier flash does NOT come back when Flashing is turned on again; what comes after starts from the next
    // flash told."
    it(`${part.word} of ${count}, Flashing turned off after a flash and on again: the flash of before does not come back to the list, and what is told goes on as if it had never been off`, () => {
      const on = ride(opening(count, part));
      const dark: Tell = (p) => moved(p, { ...CALM, flashing: false });
      const bright: Tell = (p) => moved(p, CALM);
      const last = on.nows.length - 1;
      let held = 0;
      for (const flash of on.nows.filter((now) => now.flash).map((now) => now.step)) {
        // Off on the step after the flash, on again on the step after that: its afterglow would still stand.
        const off = flash + 1, again = flash + 1 + 1;
        if (again >= last) continue;
        const r = rideOn(on.before[off]!, { [off]: [dark], [again]: [bright] });
        expect(r.nows[0]!.flash).toBe(false);
        expect(r.nows.slice(again - off)).toEqual(on.nows.slice(again));
        const told: number[] = [];
        r.nows.forEach((now, n) => {
          if (now.step < again) { expect(scheduleOf(r.asks[n]!).flashes, `off on step ${now.step}`).toEqual([]); return; }
          if (now.flash) told.push(now.step);
          expect(scheduleOf(r.asks[n]!).flashes.filter((f) => f <= now.step), `off at ${off}, on again at ${again}, on step ${now.step}`).toEqual(told);
        });
        held += 1;
      }
      expect(held).toBeGreaterThan(0);
    });

    it(`${part.word} of ${count}, Flashing turned off and on twice: the step kept is the one it was last turned on at, so a flash told between the two does not come back either`, () => {
      const on = ride(opening(count, part));
      const dark: Tell = (p) => moved(p, { ...CALM, flashing: false });
      const bright: Tell = (p) => moved(p, CALM);
      const last = on.nows.length - 1;
      // The first time: off on the first step a telling moves the ask of, on again on the step after it.
      const first = 1, second = first + 1;
      let held = 0;
      for (const flash of on.nows.filter((now) => now.flash).map((now) => now.step)) {
        const off = flash + 1, again = flash + 1 + 1;
        if (flash <= second || again >= last) continue;
        const r = rideOn(on.before[first]!, { [first]: [dark], [second]: [bright], [off]: [dark], [again]: [bright] });
        const told: number[] = [];
        r.nows.forEach((now, n) => {
          const ask = r.asks[n]!;
          if (now.step >= second && now.step < off) expect(ask.flashingAt, `on step ${now.step}`).toBe(second);
          if (now.step === flash) expect(now.flash, `the flash of step ${flash} was told`).toBe(true);
          if (now.step < again) return;
          expect(ask.flashingAt, `on step ${now.step}`).toBe(again);
          if (now.flash) told.push(now.step);
          expect(scheduleOf(ask).flashes.filter((f) => f <= now.step), `on again at ${again}, on step ${now.step}`).toEqual(told);
        });
        held += 1;
      }
      expect(held).toBeGreaterThan(0);
    });
  }
});

describe('the count\'s loop through the player (rules 3, 4, 8 and 10)', () => {
  it('in every ride there is, a count begun is ended after it by one of its ends, and the cut is sent for a running count alone', () => {
    const ends = [END, SKIP, CUT];
    let rides = 0;
    let cuts = 0;
    for (const count of COUNTS) for (const part of PARTS) {
      const o = opening(count, part);
      const whole = ride(o);
      const steps = whole.nows.length - 1;
      const tells: Tell[] = [skipped, (p) => moved(p, { ...CALM, reduceMotion: true }), (p) => moved(p, { ...CALM, quickChests: true }), (p) => moved(p, { ...CALM, flashing: false })];
      const all: Now[][] = [whole.nows];
      for (let at = 0; at <= steps; at++) for (const tell of tells) all.push([...whole.nows.slice(0, at), ...rideOn(tell(whole.before[at]!)).nows]);
      for (const nows of all) {
        rides++;
        const sent = nows.flatMap((now) => now.cues.map((cue) => ({ step: now.step, cue })));
        const began = sent.filter((s) => same(s.cue, RUN));
        const ended = sent.filter((s) => ends.some((end) => same(s.cue, end)) && began.length > 0 && s.step > began[0]!.step);
        expect(began.length).toBeLessThanOrEqual(1);
        if (began.length > 0) {
          expect(ended.length).toBeGreaterThan(0);
          // A second end is a Skip told after the count ended by itself: R004's sender too, and it ends nothing.
          for (const later of ended.slice(1)) expect(same(ended[0]!.cue, END) && same(later.cue, SKIP)).toBe(true);
          expect(ended.length).toBeLessThanOrEqual([END, SKIP].length);
        }
        const cut = sent.filter((s) => same(s.cue, CUT));
        cuts += cut.length;
        for (const c of cut) expect(began.length > 0 && c.step > began[0]!.step && !sent.some((s) => same(s.cue, END) && s.step < c.step)).toBe(true);
        // The last asking alone ends the part.
        expect(nows.filter((now) => now.end !== null).length).toBe(1);
        expect(nows[nows.length - 1]!.end).not.toBeNull();
      }
    }
    expect(rides).toBeGreaterThan(0);
    expect(cuts).toBeGreaterThan(0);
  });
});

describe('the player is plain data, and its end is told once', () => {
  it('asked twice with the same player it answers the same and changes nothing handed to it', () => {
    for (const count of COUNTS) for (const part of PARTS) {
      const whole = ride(opening(count, part));
      for (const player of whole.before) {
        const kept = frozen(structuredClone(player));
        const first = asked(kept, DATA);
        expect(asked(kept, DATA)).toEqual(first);
        expect(kept).toEqual(player);
        expect(first.player.step).toBe(first.now.end === null ? kept.step + 1 : kept.step);
        expect(first.player.over).toBe(first.now.end !== null);
        skipped(kept);
        moved(kept, { quickChests: true, reduceMotion: true, flashing: false });
        expect(kept).toEqual(player);
      }
    }
  });

  it('after the end nothing more is answered: no moment, no cue, no fade, no flash and no second end; a Skip and a setting told then are nothing (PICK P4)', () => {
    for (const count of COUNTS) for (const part of PARTS) {
      const o = opening(count, part);
      const r = ride(o);
      const after = asked(r.last, DATA);
      expect(after.player).toBe(r.last);
      expect(after.now).toEqual({ step: r.last.step, moment: null, cues: [], fades: [], gold: r.nows[r.nows.length - 1]!.gold, flash: false, rays: false, end: null });
      expect(skipped(r.last)).toBe(r.last);
      expect(moved(r.last, { quickChests: true, reduceMotion: true, flashing: false })).toBe(r.last);
    }
  });
});
