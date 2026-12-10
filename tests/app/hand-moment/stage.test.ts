// THE WORDS AND THE TOP STRIP'S CENTRE THROUGH THE LEVEL UP MOMENT (kit/addenda/037, rules 7, 11 to 14; RED
// FIRST). THE RULE (the lead, Dec 6, 2026, 1:12 AM MT): "at no step of the moment do the words stand over a
// piece of the top strip that is above a quarter of its strength".
//
// HOW IT IS HELD. No length and no share is typed: the lengths are the settings', read by the moment's one
// reader (src/app/hand-moment/data.ts), and each expectation is counted from them in the steps of the
// contract's `ticksOf`. THE QUARTER HAS NO NAME IN THE DATA, so the test holds the stricter thing (the lead's
// ruling of 6:26 AM MT): under the words no piece of the centre has ANY strength left (`MOST_UNDER_WORDS`; when
// the data names the quarter that one line reads it). The rule is held three ways:
//   1. step by step, part by part, moving and under Reduce Motion, with no box at all: wherever the words rest;
//   2. ridden through the player's own door on a model of the rules' gate (./model.ts), a hand, a Skip and a chain;
//   3. for the words' fall, on the top strip as the carried layouts lay it (src/ui/layouts/hud and boss_bar) in
//      the four windows at the first and the last Text size: the words GIVEN where addendum 037 rests them, on
//      the strip's centre and under the strip. THE LAYOUTS OF ADDENDUM 037 RULE 8 DO NOT EXIST YET (the apps
//      builder, 6:26 AM MT: none on any branch; the cards' face waits for Brandon), so the words' own box of
//      the built screen is not read: that is the `todo` at the foot.
import { describe, expect, it, vi } from 'vitest';
import { momentData, stageData } from '../../../src/app/hand-moment/data';
import { start } from '../../../src/app/hand-moment/index';
import type { Moment, MomentData } from '../../../src/app/hand-moment/index';
import { dropOf, stageOf, wordsBox } from '../../../src/app/hand-moment/stage';
import type { Box, Stage, StageData, Words } from '../../../src/app/hand-moment/stage';
import { settingNumber } from '../../../src/data/index';
import type { InputBody } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { layoutsOf, loadLayout } from '../../../src/ui/layouts';
import type { LayoutElement } from '../../../src/ui/layouts';
import { FAMILIES, designBox, textScales } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { GUARD_S, secondsOf } from './lengths';
import { pageStep, rules } from './model';
import type { Card, Page, Rules } from './model';
import { READS_MOMENT_DATA_MS } from './patience';

vi.setConfig({ testTimeout: READS_MOMENT_DATA_MS });

/** Shares: none and the whole. Units, not numbers of the game. */
const NONE = 0;
const WHOLE = 1;
const ONE_STEP = 1;
/** Two halves make a whole: a unit. */
const HALVES = 2;
/** A measure for the box's own law: the rules' guard in steps, a length of the data and no measure of a screen. */
const GUARD_BOX = ticksOf(GUARD_S);
/**
 * PICK (the lead's rule of 1:12 AM MT says "a quarter"; no setting names it; ruled 6:26 AM MT): the most a
 * piece of the centre may keep under the words is held as nothing at all, the stricter reading.
 */
const MOST_UNDER_WORDS = NONE;
/** Shares counted in steps differ by no more than the float's own grain. */
const GRAIN = 9;

const DEALT = settingNumber('hand_size');
const FIRST = 0;

interface Counts { from: number; fall: number; fade: number; liftFrom: number; lift: number }
const countsOf = (data: StageData): Counts => ({
  from: ticksOf(data.headingFromS), fall: ticksOf(data.headingS), fade: ticksOf(data.reduceMotionFadeS),
  liftFrom: ticksOf(data.choiceLiftFromS), lift: ticksOf(data.choiceLiftS),
});

interface Parts { entrance: number; calm: number; swap: number; settle: number; choice: number }
const partsOf = (data: MomentData): Parts => ({
  entrance: ticksOf(data.inputOpensS), calm: ticksOf(data.reduceMotionInputOpensS), swap: ticksOf(data.chainSwapS),
  settle: ticksOf(data.chainInputOpensS), choice: ticksOf(data.choiceS),
});

const NO_CARDS: readonly Card[] = [];
const steps = (count: number): number[] => Array.from({ length: count }, (_, at) => at);
const entrance = (step: number, of: number): Moment<Card> => ({ name: 'entrance', step, steps: of, since: step });
const choice = (step: number, of: number): Moment<Card> => ({ name: 'choice', step, steps: of, cards: NO_CARDS, by: 'pick', chosen: FIRST, since: step });
const swap = (step: number, of: number): Moment<Card> => ({ name: 'swap', step, steps: of, cards: NO_CARDS, by: 'pick', chosen: FIRST, since: step });
const settle = (step: number, of: number): Moment<Card> => ({ name: 'settle', step, steps: of, since: step });
const REST: Moment<Card> = { name: 'rest', since: NONE };

/** Every frame the player can answer for lengths given, each with a word for the message. */
function framesOf(parts: Parts, calm: boolean): { word: string; moment: Moment<Card> | null }[] {
  const length = calm ? parts.calm : parts.entrance;
  return [
    { word: 'no hand', moment: null },
    ...steps(length).map((step) => ({ word: `entrance ${step} of ${length}`, moment: entrance(step, length) })),
    ...steps(parts.swap).map((step) => ({ word: `swap ${step} of ${parts.swap}`, moment: swap(step, parts.swap) })),
    ...steps(parts.settle).map((step) => ({ word: `settle ${step} of ${parts.settle}`, moment: settle(step, parts.settle) })),
    { word: 'rest', moment: REST },
    ...steps(parts.choice).map((step) => ({ word: `choice ${step} of ${parts.choice}`, moment: choice(step, parts.choice) })),
  ];
}

/** THE RULE with no box: the words stand, so the centre keeps no more than it may. */
function expectRule(stage: Stage, word: string): void {
  expect(stage.centre, `${word}: the centre's light`).toBeGreaterThanOrEqual(NONE);
  expect(stage.centre, `${word}: the centre's light`).toBeLessThanOrEqual(WHOLE);
  if (stage.words === null) return;
  expect(stage.words.light, `${word}: words that stand have light`).toBeGreaterThan(NONE);
  expect(stage.words.light, `${word}: the words' light`).toBeLessThanOrEqual(WHOLE);
  expect(stage.centre, `${word}: the centre under the words`).toBeLessThanOrEqual(MOST_UNDER_WORDS);
}

const FORMS = [{ word: 'moving', calm: false }, { word: 'under Reduce Motion', calm: true }];

describe('the words and the strip\'s centre on the lengths of the settings', () => {
  const data = stageData();
  const parts = partsOf(momentData());
  const c = countsOf(data);
  const sizes = data.headingScales;
  const atRest: Words = { light: WHOLE, fall: WHOLE, scale: sizes[sizes.length - 1]! };

  it('with no hand open: the centre whole and no words', () => {
    for (const { calm } of FORMS) expect(stageOf(null, calm, data)).toEqual({ words: null, centre: WHOLE });
  });

  describe.each(FORMS)('the entrance, $word', ({ calm }) => {
    const length = calm ? parts.calm : parts.entrance;
    const at = (step: number): Stage => stageOf(entrance(step, length), calm, data);

    it('begins with the centre whole and no words', () => {
      expect(at(FIRST)).toEqual({ words: null, centre: WHOLE });
    });

    it('thins the centre evenly over level_up_heading_from_s and never brings it back (rule 7; PICK P8)', () => {
      for (const step of steps(length)) {
        const want = step >= c.from ? NONE : (c.from - step) / c.from;
        expect(at(step).centre, `step ${step}`).toBeCloseTo(want, GRAIN);
      }
      expect(at(c.from).centre).toBe(NONE);
    });

    it('shows no words before the centre is gone', () => {
      for (const step of steps(c.from)) expect(at(step).words, `step ${step}`).toBeNull();
    });

    if (!calm) {
      it('drops the words in from the step the centre is gone: whole in light, their fall even over level_up_heading_s (rule 11)', () => {
        for (const step of steps(length).filter((s) => s >= c.from)) {
          const words = at(step).words;
          if (words === null) throw new Error(`No words stand on step ${step}`);
          expect(words.light, `step ${step}`).toBe(WHOLE);
          expect(words.fall, `step ${step}`).toBeCloseTo(Math.min(WHOLE, (step - c.from) / c.fall), GRAIN);
        }
        expect(at(c.from).words?.fall).toBe(NONE);
        expect(at(c.from + c.fall).words).toEqual(atRest);
      });

      it('passes the words through the sizes of level_up_heading_scales, each at its even share of the fall', () => {
        const legs = sizes.length - ONE_STEP;
        expect(legs).toBeGreaterThan(NONE);
        for (const [k, size] of sizes.entries()) {
          // A size falls on a whole step where the fall's steps divide by the legs.
          if ((k * c.fall) % legs !== NONE) continue;
          expect(at(c.from + (k * c.fall) / legs).words?.scale, `size ${k}`).toBeCloseTo(size, GRAIN);
        }
        const most = Math.max(...sizes), least = Math.min(...sizes);
        for (const step of steps(length).filter((s) => s >= c.from)) {
          const scale = at(step).words!.scale;
          expect(scale, `step ${step}`).toBeGreaterThanOrEqual(least);
          expect(scale, `step ${step}`).toBeLessThanOrEqual(most);
        }
      });
    } else {
      it('fades the words in at rest, at their own size, over level_up_reduce_motion_fade_s from the step the centre is gone (rule 14; PICK P10)', () => {
        expect(at(c.from).words).toBeNull();
        for (const step of steps(length).filter((s) => s > c.from)) {
          const words = at(step).words;
          if (words === null) throw new Error(`No words stand on step ${step}`);
          expect(words.fall, `step ${step}: nothing flies`).toBe(WHOLE);
          expect(words.scale, `step ${step}: nothing scales`).toBe(atRest.scale);
          expect(words.light, `step ${step}`).toBeCloseTo(Math.min(WHOLE, (step - c.from) / c.fade), GRAIN);
        }
        expect(at(c.from + c.fade).words).toEqual(atRest);
      });
    }

    it('has the words whole at rest on its last step', () => {
      expect(at(length - ONE_STEP)).toEqual({ words: atRest, centre: NONE });
    });
  });

  it.each(FORMS)('at rest, in a swap and as the new cards settle, $word: the words whole at rest and the centre gone (rule 13)', ({ calm }) => {
    const still = [REST, ...steps(parts.swap).map((step) => swap(step, parts.swap)), ...steps(parts.settle).map((step) => settle(step, parts.settle))];
    for (const moment of still) expect(stageOf(moment, calm, data), moment.name).toEqual({ words: atRest, centre: NONE });
  });

  describe.each(FORMS)('the choice, $word', ({ calm }) => {
    const at = (step: number): Stage => stageOf(choice(step, parts.choice), calm, data);

    it('takes the words out evenly over level_up_choice_lift_from_s, at rest and at their own size (PICK P9)', () => {
      expect(at(FIRST)).toEqual({ words: atRest, centre: NONE });
      for (const step of steps(c.liftFrom)) {
        const words = at(step).words;
        if (words === null) throw new Error(`No words stand on step ${step}`);
        expect(words.light, `step ${step}`).toBeCloseTo((c.liftFrom - step) / c.liftFrom, GRAIN);
        expect({ fall: words.fall, scale: words.scale }, `step ${step}`).toEqual({ fall: WHOLE, scale: atRest.scale });
      }
      for (const step of steps(parts.choice).filter((s) => s >= c.liftFrom)) expect(at(step).words, `step ${step}`).toBeNull();
    });

    it('brings the centre back evenly over level_up_choice_lift_s, from the step the words are gone (rule 7: "returns as the dim lifts")', () => {
      for (const step of steps(parts.choice)) {
        const want = step <= c.liftFrom ? NONE : Math.min(WHOLE, (step - c.liftFrom) / c.lift);
        expect(at(step).centre, `step ${step}`).toBeCloseTo(want, GRAIN);
      }
      expect(at(c.liftFrom).centre).toBe(NONE);
      expect(at(parts.choice - ONE_STEP).centre).toBeGreaterThan(NONE);
    });
  });

  it.each(FORMS)('THE RULE, $word: on no frame of any part do the words stand while the centre keeps strength', ({ calm }) => {
    for (const { word, moment } of framesOf(parts, calm)) expectRule(stageOf(moment, calm, data), word);
  });
});

describe('THE RULE on lengths that are not the game\'s: whatever is given, the words and the centre never stand together', () => {
  // Shapes of two lengths the data holds (the rules' guard, the chest's calm fade), as ./lengths.ts builds its own.
  const GUARD = ticksOf(GUARD_S);
  const OTHER = ticksOf(settingNumber('chest_reduce_motion_fade_s'));
  const sizes = stageData().headingScales;
  const shape = (word: string, from: number, fall: number, fade: number, liftFrom: number, lift: number): { word: string; data: StageData } => ({
    word,
    data: { headingFromS: secondsOf(from), headingS: secondsOf(fall), headingScales: sizes, reduceMotionFadeS: secondsOf(fade), choiceLiftFromS: secondsOf(liftFrom), choiceLiftS: secondsOf(lift) },
  });
  const SHAPES = [
    shape('no length at all', NONE, NONE, NONE, NONE, NONE),
    shape('one step each', ONE_STEP, ONE_STEP, ONE_STEP, ONE_STEP, ONE_STEP),
    shape('a long wait and a short fall', GUARD + GUARD, ONE_STEP, OTHER, GUARD, NONE),
    shape('no wait and a long fall', NONE, GUARD + OTHER, GUARD, NONE, GUARD + GUARD),
    shape('each longer than every part', GUARD + GUARD + GUARD, GUARD + GUARD + GUARD, GUARD + GUARD + GUARD, GUARD + GUARD + GUARD, GUARD + GUARD + GUARD),
  ];
  const parts: Parts = { entrance: GUARD + GUARD + OTHER, calm: GUARD + OTHER, swap: OTHER, settle: GUARD, choice: GUARD + OTHER };

  it.each(SHAPES)('$word', ({ data }) => {
    for (const { calm, word: form } of FORMS) {
      for (const { word, moment } of framesOf(parts, calm)) expectRule(stageOf(moment, calm, data), `${form}, ${word}`);
      expect(stageOf(null, calm, data)).toEqual({ words: null, centre: WHOLE });
      expect(stageOf(REST, calm, data).centre).toBe(NONE);
    }
  });

  it('a length that is no length stops by its setting\'s name', () => {
    const data = stageData();
    expect(() => stageOf(entrance(FIRST, ONE_STEP), false, { ...data, headingFromS: Number.NaN })).toThrow(/level_up_heading_from_s/);
    expect(() => stageOf(choice(FIRST, ONE_STEP), false, { ...data, choiceLiftS: -ONE_STEP })).toThrow(/level_up_choice_lift_s/);
    expect(() => stageOf(entrance(FIRST, ONE_STEP), false, { ...data, headingScales: [] })).toThrow(/level_up_heading_scales/);
  });
});

describe('THE RULE ridden through the player\'s door, on the lengths of the settings', () => {
  const moment = momentData();
  const data = stageData();
  const parts = partsOf(moment);
  /** No part is longer than every length together and two guards. */
  const LIMIT = parts.entrance + parts.calm + parts.swap + parts.settle + parts.choice + ticksOf(moment.guardS) + ticksOf(moment.guardS);
  const pick = (position: number): InputBody => ({ type: 'pick', position });
  const skip = (): InputBody => ({ type: 'skip' });
  const pageOf = (calm: boolean, over: Partial<Rules> = {}): Page => ({ data: moment, rules: rules(DEALT, over), player: start(), went: [], reduceMotion: calm, stored: false });

  /** Steps on until the gate stood open. */
  function toOpen(page: Page): void {
    for (let k = 0; ; k++) {
      if (k > LIMIT) throw new Error(`The gate did not open in ${LIMIT} steps`);
      if (pageStep(page).answer.open) return;
    }
  }

  /** Presses and steps on until no hand is open. */
  function toClosed(page: Page, press: InputBody): void {
    pageStep(page, [press]);
    for (let k = 0; page.rules.hand !== null; k++) {
      if (k > LIMIT) throw new Error(`The hand did not close in ${LIMIT} steps`);
      pageStep(page);
    }
  }

  const stages = (page: Page): Stage[] => page.went.map((went) => stageOf(went.moment, page.reduceMotion, data));

  describe.each(FORMS)('$word', ({ calm }) => {
    it.each([{ word: 'a pick', press: pick(FIRST) }, { word: 'a Skip (PICK P1)', press: skip() }])('a hand closed by $word: the rule on every page step, the centre whole again as the ride goes on', ({ press }) => {
      const page = pageOf(calm);
      pageStep(page, [], ONE_STEP);
      toOpen(page);
      toClosed(page, press);
      pageStep(page);
      const seen = stages(page);
      for (const [at, stage] of seen.entries()) expectRule(stage, `page step ${at}`);
      expect(seen[FIRST]).toEqual({ words: null, centre: WHOLE });
      expect(seen.some((stage) => stage.words !== null && stage.words.light === WHOLE && stage.words.fall === WHOLE), 'the words stood whole at rest').toBe(true);
      expect(seen[seen.length - ONE_STEP]).toEqual({ words: null, centre: WHOLE });
      expect(page.went[page.went.length - ONE_STEP]!.moment).toBeNull();
    });

    it('a chain of two hands: the words stay whole and the centre gone from the first hand\'s rest to the last hand\'s press (rule 13)', () => {
      const page = pageOf(calm);
      pageStep(page, [], ONE_STEP + ONE_STEP);
      toOpen(page);
      const from = page.went.length - ONE_STEP;
      pageStep(page, [pick(FIRST)]);
      toOpen(page);
      const to = page.went.length;
      toClosed(page, pick(FIRST));
      pageStep(page);
      const seen = stages(page);
      for (const [at, stage] of seen.entries()) expectRule(stage, `page step ${at}`);
      for (const [at, stage] of seen.slice(from, to).entries()) {
        expect(stage.centre, `chain step ${at}`).toBe(NONE);
        expect(stage.words, `chain step ${at}`).toEqual({ light: WHOLE, fall: WHOLE, scale: data.headingScales[data.headingScales.length - ONE_STEP] });
      }
      expect(page.rules.closed.length).toBe(ONE_STEP + ONE_STEP);
      expect(seen[seen.length - ONE_STEP]).toEqual({ words: null, centre: WHOLE });
    });
  });
});

// THE STRIP AS THE CARRIED LAYOUTS LAY IT. A piece of the top strip is an element of the HUD's file or of a
// top bar's that is pinned to the window's top: the centre is what is pinned "top" (the clock, its flourishes,
// a boss's name plate and bar), what stays is pinned to a top corner or across the top (the experience bar,
// health, the level, the build's slots, gold, kills, Pause). PICK (kit/addenda/037, rule 7, names the pieces;
// the files name them by their pin, and the apps builder read the same names on ebe45feb, 6:26 AM MT): the pin
// is the reading.
const CENTRE_PIN = 'top';
const STAY_PINS: readonly string[] = ['span_top', 'top_left', 'top_right'];
const STRIP_SCREENS: readonly string[] = ['hud', 'boss_bar'];
/** Per cent: a unit. */
const PCT = 100;
const CLOCK = 'run.hud.clock';

interface Strip { word: string; family: Family; centre: Box[]; stays: { name: string; box: Box }[]; clock: Box; top: number }
const boxOf = (el: LayoutElement): Box => {
  const [x, y, w, h] = el.box ?? [];
  if (x === undefined || y === undefined || w === undefined || h === undefined) throw new Error(`"${el.name}" has no box`);
  return { x, y, w, h };
};

async function stripsOf(): Promise<Strip[]> {
  const scales = textScales();
  const sizes = [scales[FIRST]!, scales[scales.length - ONE_STEP]!].map((scale) => Math.round(scale * PCT));
  const out: Strip[] = [];
  for (const family of FAMILIES) {
    for (const pct of sizes) {
      for (const [id, moment] of layoutsOf(STRIP_SCREENS, family, pct)) {
        const file = await loadLayout(id, moment, family, pct);
        const pinned = file.elements.filter((el) => el.pin !== undefined && el.box !== undefined);
        const clock = pinned.find((el) => el.pin === CENTRE_PIN && el.text_key === CLOCK);
        if (clock === undefined) throw new Error(`${id}/${moment} of ${family} at ${pct}% lays no clock`);
        out.push({
          word: `${id}/${moment}, ${family}, Text ${pct}%`, family,
          centre: pinned.filter((el) => el.pin === CENTRE_PIN).map(boxOf),
          stays: pinned.filter((el) => STAY_PINS.includes(el.pin!)).map((el) => ({ name: el.name, box: boxOf(el) })),
          clock: boxOf(clock), top: designBox(family).y,
        });
      }
    }
  }
  return out;
}

/** A box grown about its middle to a size: the test's own count, beside the stage's `wordsBox`. */
const wordsBoxAtRest = (rest: Box, size: number): Box => ({ x: rest.x + rest.w / HALVES - (rest.w * size) / HALVES, y: rest.y + rest.h / HALVES - (rest.h * size) / HALVES, w: rest.w * size, h: rest.h * size });

const overlaps = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('the words\' fall on the top strip of the carried layouts, the four windows at the first and the last Text size', () => {
  const data = stageData();
  const parts = partsOf(momentData());
  const sizes = data.headingScales;
  const largest: Words = { light: WHOLE, fall: WHOLE, scale: Math.max(...sizes) };

  /**
   * Where addendum 037 rests the words (its point 6): on the strip's centre (the phone held sideways, the
   * computer, the iPad) and under the strip (the upright phone). GIVEN here of the strip's own boxes, no
   * measure typed. ON THE CENTRE: the clock's box, set down where a piece that stays reaches into it (the
   * experience bar does, by the clock's own leading, on the iPad and the phone held sideways) until the words
   * at their largest clear that piece. UNDER THE STRIP: the same box set its own height under the lowest piece
   * that stays.
   */
  const onCentre = (strip: Strip): Box => {
    const clock = strip.clock;
    const big = wordsBoxAtRest(clock, largest.scale);
    const over = strip.stays.filter((s) => s.box.x < big.x + big.w && big.x < s.box.x + s.box.w && s.box.y < clock.y).map((s) => s.box.y + s.box.h);
    return { ...clock, y: Math.max(clock.y, ...over.map((bottom) => bottom + (big.h - clock.h) / HALVES)) };
  };
  const STANCES: { word: string; rest: (strip: Strip) => Box }[] = [
    { word: 'resting on the strip\'s centre', rest: onCentre },
    { word: 'resting under the strip', rest: (strip) => ({ ...strip.clock, y: Math.max(...strip.stays.map((s) => s.box.y + s.box.h)) + strip.clock.h }) },
  ];

  it('reads the strip in every window and size: the four families, two sizes, the HUD and the top bars, each with a centre and pieces that stay', async () => {
    const strips = await stripsOf();
    expect(new Set(strips.map((s) => s.family)).size).toBe(FAMILIES.length);
    for (const strip of strips) {
      expect(strip.centre.length, strip.word).toBeGreaterThan(NONE);
      expect(strip.stays.length, strip.word).toBeGreaterThan(NONE);
    }
    expect(strips.some((s) => s.word.startsWith('boss_bar/'))).toBe(true);
    expect(strips.some((s) => s.word.startsWith('hud/'))).toBe(true);
  });

  it.each(STANCES)('the words $word, as given, stand over no piece that stays even at their largest: the stance is one the rule can hold', async ({ rest }) => {
    for (const strip of await stripsOf()) {
      const box = wordsBoxAtRest(rest(strip), largest.scale);
      for (const stay of strip.stays) expect(overlaps(box, stay.box), `${strip.word}: over "${stay.name}"`).toBe(false);
      expect(strip.centre.some((piece) => overlaps(box, piece)) || rest(strip).y > strip.clock.y + strip.clock.h, `${strip.word}: on the centre or under it`).toBe(true);
    }
  });

  it.each(STANCES)('the words $word: on no step of the entrance, the choice or the rest do they stand over a piece that stays, and the centre under them is gone', async ({ rest }) => {
    for (const strip of await stripsOf()) {
      const at = rest(strip);
      const drop = dropOf(at, strip.stays.map((s) => s.box), strip.top, data);
      expect(drop, `${strip.word}: the drop`).toBeGreaterThanOrEqual(NONE);
      for (const { calm, word: form } of FORMS) {
        for (const { word, moment } of framesOf(parts, calm)) {
          const stage = stageOf(moment, calm, data);
          if (stage.words === null) continue;
          const box = wordsBox(at, drop, stage.words);
          for (const stay of strip.stays) expect(overlaps(box, stay.box), `${strip.word}, ${form}, ${word}: over "${stay.name}"`).toBe(false);
          if (strip.centre.some((piece) => overlaps(box, piece))) expect(stage.centre, `${strip.word}, ${form}, ${word}: the centre under the words`).toBeLessThanOrEqual(MOST_UNDER_WORDS);
        }
      }
    }
  });

  it('the fall begins under the lowest piece that stays over the words: at its start the words at their largest touch it and do not cross (PICK P8)', async () => {
    for (const strip of await stripsOf()) {
      for (const stance of STANCES) {
        const at = stance.rest(strip);
        const stays = strip.stays.map((s) => s.box);
        const drop = dropOf(at, stays, strip.top, data);
        const start = wordsBox(at, drop, { ...largest, fall: NONE });
        const big = wordsBoxAtRest(at, largest.scale);
        const above = stays.filter((s) => s.x < big.x + big.w && big.x < s.x + s.w && s.y + s.h <= big.y).map((s) => s.y + s.h);
        const ceiling = Math.max(strip.top, ...above);
        expect(start.y, `${strip.word}, ${stance.word}`).toBeCloseTo(ceiling, GRAIN);
        const rested = wordsBox(at, drop, { ...largest, fall: WHOLE });
        for (const side of ['x', 'y', 'w', 'h'] as const) expect(rested[side], `${strip.word}, ${stance.word}: at rest, ${side}`).toBeCloseTo(big[side], GRAIN);
      }
    }
  });

  it('the words\' box: at rest and whole it is the box given; a size grows it about its middle; the fall lifts it by the drop still to go', () => {
    const rest: Box = { x: GUARD_BOX, y: GUARD_BOX + GUARD_BOX, w: GUARD_BOX + GUARD_BOX + GUARD_BOX, h: GUARD_BOX };
    const size = Math.max(...sizes);
    expect(wordsBox(rest, GUARD_BOX, { light: WHOLE, fall: WHOLE, scale: WHOLE })).toEqual(rest);
    const grown = wordsBox(rest, GUARD_BOX, { light: WHOLE, fall: WHOLE, scale: size });
    expect(grown.w).toBeCloseTo(rest.w * size, GRAIN);
    expect(grown.h).toBeCloseTo(rest.h * size, GRAIN);
    expect(grown.x + grown.w / HALVES).toBeCloseTo(rest.x + rest.w / HALVES, GRAIN);
    expect(grown.y + grown.h / HALVES).toBeCloseTo(rest.y + rest.h / HALVES, GRAIN);
    expect(wordsBox(rest, GUARD_BOX, { light: WHOLE, fall: NONE, scale: WHOLE })).toEqual({ ...rest, y: rest.y - GUARD_BOX });
    expect(wordsBox(rest, GUARD_BOX, { light: WHOLE, fall: WHOLE / HALVES, scale: WHOLE }).y).toBeCloseTo(rest.y - GUARD_BOX / HALVES, GRAIN);
  });

  it.todo('the words\' own box of the built screen, read off the layouts of addendum 037 rule 8 in the four windows at Text 100 and 150: they do not exist yet (the cards\' face waits for Brandon\'s letter)');
});
