// THE CHEST'S SHOW (kit/addenda/030, rules 2, 8, 10 and 11): three places the other files of this folder leave
// untried. Found by changing src/app/chest-show/index.ts and player.ts a sign at a time
// (work/reports/land-8.md, PIECE 9): those files ask what fades a step INTO each moment and never on a moment's
// first step; hand the schedule no row of no length; and never look at the list of flashes after Reduce Motion
// or Quick Chests was turned on in mid show. Here:
//   1. a Skip, and Reduce Motion turned on, on the first step of each moment: a sound whose row ended on the
//      step before has nothing to fade, and the count's loop still does;
//   2. a row of no length, and a fade of no length, stop the schedule by name (its reading 6);
//   3. Reduce Motion or Quick Chests turned on in mid show with Flashing on: the ask keeps no step of
//      Flashing, and the schedule of the ask still lists the flashes lit before that step.
//
// No cue id, no length and no count is typed: the counts are those of `chest_odds`, the lengths the schedule's
// own moments over the game's data, and a length of none is the absence of one.
import { describe, expect, it, vi } from 'vitest';
import { chestShow } from '../../../src/app/chest-show/index';
import type { Ask, Cue, Show, ShowData } from '../../../src/app/chest-show/index';
import { asked, begin, moved } from '../../../src/app/chest-show/player';
import type { Opening, Player, Settings } from '../../../src/app/chest-show/player';
import { showData } from '../../../src/app/chest-show/data';
import { settings } from '../../../src/data/index';
import { READS_SHOW_DATA_MS } from './patience';

vi.setConfig({ testTimeout: READS_SHOW_DATA_MS });

const DATA = showData();
/** The counts of places a chest may hold, rising: the counts of `chest_odds`. */
const COUNTS = Object.keys(settings['chest_odds'].value as Record<string, number>).map(Number).sort((a, b) => a - b);
/** A chest's base gold by its count's place (`chest_gold`). */
const BASE = settings['chest_gold'].value as number[];

/** The count's loop by its sender's words (kit/addenda/030, rule 4). */
const RUN: Cue = { trigger: 'app.goldCount', key: 'run' };
const same = (a: Cue, b: Cue): boolean => a.trigger === b.trigger && a.key === b.key;

const PLAIN: Omit<Ask, 'places'> = { ready: false, chosen: 'none', quickChests: false, reduceMotion: false, reduceMotionAt: null, flashing: true, skipAt: null };
const plain = (places: number, over: Partial<Ask> = {}, data: ShowData = DATA): Show => chestShow({ ...PLAIN, places, ...over }, data);

describe('what fades on a moment\'s first step (rule 8: "The sounds of the moments skipped fade out"; rule 11)', () => {
  for (const count of COUNTS) {
    it(`a plain chest of ${count}, cut on the first step of each moment after the first: the sound of the moment before ended on the step before and does not fade; the count's loop fades from the second lock to the peak`, () => {
      const whole = plain(count);
      // Each moment is as long as the row that gives it its sound (schedule.test.ts holds that against the rows).
      const later = whole.moments.slice(1);
      expect(later.length).toBeGreaterThan(0);
      let withLoop = 0;
      for (const m of later) {
        // The loop is sent with the first lock and sounds until the peak sends its end: on the first step of
        // every lock after the first, and of the peak.
        const loop = (m.name === 'lock' && m.place !== 0) || m.name === 'peak';
        const want = loop ? [RUN] : [];
        if (loop) withLoop += 1;
        expect(plain(count, { skipAt: m.first }).cut!.fades, `Skip on the first step of ${m.name} ${m.place ?? ''}`).toEqual(want);
        expect(plain(count, { reduceMotion: true, reduceMotionAt: m.first }).cut!.fades, `Reduce Motion on the first step of ${m.name} ${m.place ?? ''}`).toEqual(want);
      }
      // A chest of every count has its peak, and one of more than one place a later lock.
      expect(withLoop).toBe(count);
    });
  }
});

describe('a length of none (the schedule\'s reading 6, rule 2: "Each moving moment lasts as long as its own sound")', () => {
  it('a row of no length is no moment: the schedule stops by the row\'s words, for the show, for the part after Not now and under a Skip', () => {
    const count = COUNTS[COUNTS.length - 1]!;
    for (const m of plain(count).moments) {
      const row = m.sound!;
      const none: ShowData = { ...DATA, lengthS: (cue) => (same(cue, row) ? 0 : DATA.lengthS(cue)) };
      const named = new RegExp(`reads no length at ${row.trigger} ${row.key}`);
      expect(() => plain(count, {}, none), `${m.name}`).toThrow(named);
      expect(() => plain(count, { skipAt: 0 }, none), `${m.name}, skipped`).toThrow(named);
      // After Not now the first two moments are not laid, and their rows are not read.
      const after = (): Show => plain(count, { ready: true, chosen: 'notNow' }, none);
      if (m.name === 'lands' || m.name === 'lid') expect(after().steps, `${m.name}, after Not now`).toBeGreaterThan(0);
      else expect(after, `${m.name}, after Not now`).toThrow(named);
    }
  });

  it('a fade of no length is no calm frame: under Reduce Motion the schedule stops by the setting\'s name; where the frame is not laid the setting is not read', () => {
    const none: ShowData = { ...DATA, fadeS: 0 };
    for (const count of COUNTS) {
      expect(() => plain(count, { reduceMotion: true }, none), `${count}`).toThrow(/reads no length at chest_reduce_motion_fade_s/);
      expect(() => plain(count, { ready: true, reduceMotion: true }, none), `${count}, a change ready`).toThrow(/reads no length at chest_reduce_motion_fade_s/);
      // No Reduce Motion: no frame. After Not now the summary stands at once (rule 10): no frame.
      expect(plain(count, {}, none).steps).toBe(plain(count).steps);
      expect(plain(count, { ready: true, chosen: 'notNow', reduceMotion: true }, none).steps).toBe(0);
    }
  });
});

describe('the flashes lit before Reduce Motion or Quick Chests was turned on in mid show (rule 11)', () => {
  const CALM: Settings = { quickChests: false, reduceMotion: false, flashing: true };
  const opening = (count: number): Opening => ({ places: count, ready: false, chosen: 'none', gold: BASE[COUNTS.indexOf(count)]!, ...CALM });
  /** A player asked on, one asking a step, until the step named is the next to be answered. */
  function rideTo(count: number, step: number): Player {
    let player = begin(opening(count), DATA);
    while (player.step < step) player = asked(player, DATA).player;
    return player;
  }
  const TURNS: [string, Settings][] = [
    ['Reduce Motion', { ...CALM, reduceMotion: true }],
    ['Quick Chests', { ...CALM, quickChests: true }],
  ];

  for (const count of COUNTS) {
    for (const [word, turned] of TURNS) {
      it(`a plain chest of ${count} with Flashing on, ${word} turned on the step after each flash: the ask keeps no step of Flashing, and its schedule lists every flash lit before that step and none after`, () => {
        const whole = plain(count);
        expect(whole.flashes.length).toBeGreaterThan(0);
        for (const flash of whole.flashes) {
          const at = flash + 1;
          // The step after a flash is a step of the show: the light's afterglow is the app's to draw there.
          expect(at).toBeLessThan(whole.steps);
          const told = moved(rideTo(count, at), turned);
          // Flashing was not moved: it stands as the part began with it.
          expect(told.ask.flashing).toBe(true);
          expect(told.ask.flashingAt ?? null).toBeNull();
          const lit = whole.flashes.filter((f) => f < at);
          expect(lit).toContain(flash);
          expect(chestShow(told.ask, DATA).flashes, `after the flash of step ${flash}`).toEqual(lit);
          // And the step answered next rises no light of its own.
          expect(asked(told, DATA).now.flash).toBe(false);
        }
      });
    }
  }
});
