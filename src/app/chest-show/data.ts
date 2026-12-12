// The data of the chest's show, read by name (kit/addenda/030, rule 2: "the length is read by the row's name
// from the data of the sounds"; no number is typed and no setting is made for a length). The fade of the calm
// frame and the most flashes of a light in one second are the addendum's two settings, read by name too.
import { settingNumber, settings, soundCues } from '../../data/index';
import { isLoop } from '../../sound/loops';
import { cuesOf } from '../../sound/pairing';
import type { Cue, ShowData } from './index';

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

/**
 * `inputDelayS`: the guard the app counts on the summary its own end draws (rule 7), the player's Card input
 * delay as the rules hold it for the ride that stands (fault 46, the keeper's row O3146; the rules'
 * `optionNumber`), handed by the app (src/app/core.ts); where none is handed, the data's start value, which is
 * what the rules count where the player gave none.
 */
export function showData(inputDelayS: number = settingNumber('card_input_delay_s')): ShowData {
  return {
    counts: counts(),
    lengthS(cue) {
      const length = soundCues[cueOf(cue) as keyof typeof soundCues]['length_s'];
      if (typeof length !== 'number') throw new Error(`The cue at ${cue.trigger} ${cue.key} has no length`);
      return length;
    },
    loops: (cue) => isLoop(cueOf(cue)),
    inputDelayS,
    fadeS: settingNumber('chest_reduce_motion_fade_s'),
    flashesMost: settingNumber('chest_flashes_most_per_s'),
  };
}
