// OWED BY THE RULING'S FIRST READING, RED TODAY: ONE PANEL AT A TIME (row O1720 of the keeper's list; the lead's
// ruling of Dec 6, 2026, 2:20 AM MT, as floor reader 3 quotes it: "one panel at a time: while a prompt stands over
// a dialog (leave over Pause, restart over Pause, resume over the Title), the dialog under it is not drawn, and it
// stands again when the prompt goes; the apps builder builds it red first for T51 unless a layout of the plan
// shows both on purpose (he says which, if any)").
//
// THIS FILE HOLDS THE RULING WITHOUT ITS EXCEPTION: with Leave or Restart up over the Pause, nothing of the Pause
// is drawn under the prompt's shade. It is red today on every window at every Text size: the page draws the
// whole Pause there, as every carried file of the two prompts lays it (tests/app/prompt-over-dialog.test.ts holds
// that, green). Whether the plan's files show both ON PURPOSE is the app's builder's to say: if they do, this
// file goes and the green one stands; if not, the cure is where the prompt's file is bound for a live Pause
// (src/ui/binders/pause.ts, the binder of `leave_prompt` and `restart_confirm`: what the file lays between its
// two dims left out) and is NOT laid here (tests only). No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { OVER_PAUSE, overOf, shadeOf } from './prompt-over';

const NONE = [].length;

describe('OWED (the ruling without its exception): while a prompt stands over the Pause, the Pause is not drawn', () => {
  for (const window of WINDOWS) {
    it(`${window}: nothing but shade is composed under the shade of Leave and of Restart`, () => {
      const drawn: string[] = [];
      for (const scale of textScales()) {
        for (const road of OVER_PAUSE) {
          const { core, before } = road.walk(window, scale);
          const o = overOf(core);
          expect(o.shade, `${window} at ${pctOf(scale)}%, ${road.name}`).not.toBeNull();
          const parts = o.under.filter((it) => shadeOf(it, core) === null).length;
          if (parts > NONE) drawn.push(`${window} at ${pctOf(scale)}%, ${road.name}: ${parts} parts under the prompt's shade (the Pause before the press: ${before.items.length} items)`);
        }
      }
      console.log(`prompt-one-panel: ${window}:${drawn.map((d) => `\n  ${d}`).join('') || ' nothing drawn under a prompt'}`);
      expect(drawn, `${window}: a dialog drawn under a prompt`).toEqual([]);
    }, RIDES_REAL_LOOP_MS);
  }
});
