// The data of the chest's show, read by name (kit/addenda/030, rule 2: "the length is read by the row's name
// from the data of the sounds"; no number is typed and no setting is made for a length).
import { settingNumber, settings, soundCues } from '../../data/index';
import { isLoop } from '../../sound/loops';
import { cuesOf } from '../../sound/pairing';
import type { Cue, ShowData } from './index';

/**
 * The two numbers the data does not hold yet (addendum 030 lands with the data's builder's child): the fade of
 * the calm frame, `chest_reduce_motion_fade_s`, and the most flashes of a light in one second (rule 11). Until
 * the data has them they are handed in, at one place, by the one that asks.
 */
export interface Handed { fadeS: number; flashesMost: number }

/**
 * The one cue a sender's words fire.
 * PICK (kit/addenda/030, rule 2, "read by the row's name"; rule 4 names each row by its sender's words): a row
 * is found by the trigger and the key that fire it in the pairing of the sounds, so no cue id is typed and a
 * row that moves takes its length with it. Words that fire no cue, or more than one, stop here by name.
 */
function cueOf(cue: Cue): string {
  const found = cuesOf({ trigger: cue.trigger, key: cue.key });
  if (found.length !== 1) throw new Error(`The chest's show reads one cue at ${cue.trigger} ${cue.key}; the pairing fires ${found.length}`);
  return found[0]!;
}

/** The counts of places a chest may hold: the counts of `chest_odds`, rising. */
function counts(): number[] {
  const value = settings['chest_odds'].value;
  if (value === null || typeof value !== 'object') throw new Error('The setting chest_odds is no table of odds');
  return Object.keys(value as Record<string, number>).map(Number).sort((a, b) => a - b);
}

export function showData(handed: Handed): ShowData {
  return {
    counts: counts(),
    lengthS(cue) {
      const length = soundCues[cueOf(cue) as keyof typeof soundCues]['length_s'];
      if (typeof length !== 'number') throw new Error(`The cue at ${cue.trigger} ${cue.key} has no length`);
      return length;
    },
    loops: (cue) => isLoop(cueOf(cue)),
    inputDelayS: settingNumber('card_input_delay_s'),
    fadeS: handed.fadeS,
    flashesMost: handed.flashesMost,
  };
}
