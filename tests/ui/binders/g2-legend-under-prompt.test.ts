// THE KEY LEGEND OF THE PAUSE UNDER A PROMPT (the keeper's row O3076; floor reader 8's finding and red,
// tests/app/legend-pair-under-prompt.test.ts, which holds the page; the lead's word fr8r209 of Dec 11, 2026,
// 1:12 PM MT: "CANCEL ... under leave_prompt, end_run_confirm and restart_confirm the legend reads Esc CANCEL,
// and no pair names a control that does nothing").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.289, the row "Pause and Leave/Restart confirm", its keyboard cell:
// "`Esc`/`P` resumes or cancels confirm (LR59)"; game-plan/LEAD-RULINGS.md LR242 (5): "On the computer the key
// legend names the key with the word".
//
// THE FAULT WAS A FILE'S: a prompt's file lays the Pause whole under its dim layer, its key legend with it, and
// the legend paired the key that cancels the prompt with RESUME, which takes no press there.
// THE CURE (pipeline/compose/legend.py `told`, laid through each prompt's pipeline/compose/moments/<screen>.py):
// the word of that pair is the prompts' own Cancel, IN THE BOX the Pause's word has, so nothing of the Pause hops
// when a prompt opens or shuts.
//
// HELD HERE, on the carried files alone (src/ui/layouts), every family and every Text size, calm and under each
// banner of the save:
//   1. no file of the three prompts pairs a cap with RESUME, and the Pause's own files still do (a control: the
//      cure is the prompts', not the Pause's);
//   2. where the Pause of a family and a Text size lays a legend, every prompt's file of that family, that size
//      and that room lays the same pairs in the same boxes, cap for cap and word for word, the one word of
//      RESUME alone reading the prompts' Cancel; and where the Pause lays none, the prompt lays none;
//   3. the word the pair names is a control of the prompt's own file (the Cancel its panel holds).
// NOT HELD HERE: what the key does (src/app/inputs/intents.ts; the floor reader's file presses it on the real
// core); the controller-lost panel over a prompt, whose file is its own and lays the Pause's legend as the Pause
// has it; the built page. No number and no word of the game is typed here.
import { describe, expect, it } from 'vitest';
import { screens as PAUSE_SCREENS } from '../../../src/ui/binders/pause';
import { controlId, takesPress } from '../../../src/ui/compose';
import type { LayoutElement } from '../../../src/ui/layouts';
import { carried, G2_READS_FILES_MS, roomOf } from './g2-kit';
import type { Carried } from './g2-kit';

const NONE = [].length;
const [X, Y] = [NONE, [NONE].length];
const PAUSE = 'pause';
const PROMPTS = PAUSE_SCREENS.filter((id) => id !== PAUSE);
/** The word the Pause's legend pairs with the key that resumes, and the word of the prompts' own Cancel. */
const RESUME = 'run.pause.resume';
const CANCEL = 'run.pause.leave_cancel';

/** A pair of a key legend as a file lays it: a plate with its letters and the bare word of a text key just after it, in a group that is no control; each told with its box from the file's corner. */
function pairsOf(list: readonly LayoutElement[], x = NONE, y = NONE, out: string[][] = []): string[][] {
  for (const group of list) {
    if (group.hidden === true) continue;
    const gx = x + (group.box?.[X] ?? NONE);
    const gy = y + (group.box?.[Y] ?? NONE);
    const kids = group.children ?? [];
    const box = (el: LayoutElement): string => [gx + el.box![X]!, gy + el.box![Y]!, ...el.box!.slice(Y + [Y].length)].join(' ');
    if (!takesPress(group)) kids.forEach((word, i) => {
      const cap = kids[i - [word].length];
      if (cap === undefined || cap.part === undefined || cap.text === undefined || cap.role !== undefined) return;
      if (word.text_key === undefined || word.part !== undefined || word.role !== undefined || word.children !== undefined) return;
      out.push([word.text_key, `${cap.part} ${cap.text} ${box(cap)}`, box(word)]);
    });
    pairsOf(kids, gx, gy, out);
  }
  return out;
}
/** The ids the controls of a file are pressed by. */
function controlsOf(list: readonly LayoutElement[], out = new Set<string>()): Set<string> {
  for (const el of list) { if (takesPress(el)) out.add(controlId(el, NONE)); controlsOf(el.children ?? [], out); }
  return out;
}
const at = (screen: string, c: Carried): string => `${screen}/${c.name}`;

describe('the key legend of the Pause under a prompt names the prompts\' own Cancel, in the box of the Pause\'s word (row O3076)', () => {
  const pauses = carried(PAUSE);
  const prompts = PROMPTS.flatMap((screen) => carried(screen).map((c) => ({ screen, c })));

  it('1. no file of the three prompts pairs a cap with RESUME; the Pause\'s own files do (a control)', () => {
    expect(PROMPTS.length).toBeGreaterThan([PAUSE].length);
    expect(pauses.filter((c) => pairsOf(c.file.elements).some(([key]) => key === RESUME)).length, 'files of the Pause with the pair of RESUME').toBeGreaterThan(NONE);
    expect(pauses.flatMap((c) => (pairsOf(c.file.elements).some(([key]) => key === CANCEL) ? [c.name] : [])), 'files of the Pause naming the prompts\' Cancel in a legend').toEqual([]);
    expect(prompts.flatMap(({ screen, c }) => (pairsOf(c.file.elements).some(([key]) => key === RESUME) ? [at(screen, c)] : []))).toEqual([]);
  }, G2_READS_FILES_MS);

  it('2. a prompt\'s file lays the legend of the Pause of its family, Text size and room pair for pair in the same boxes, the word of RESUME alone reading the prompts\' Cancel; and none where the Pause lays none', () => {
    const faults: string[] = [];
    let withLegend = NONE;
    for (const { screen, c } of prompts) {
      const mine = JSON.stringify(pairsOf(c.file.elements));
      // The Pause's moments of that family and size in the room this file stands in (calm, or under its banner).
      const under = pauses.filter((k) => k.family === c.family && k.size === c.size && (roomOf(k.moment)?.trouble ?? null) === (roomOf(c.moment)?.trouble ?? null));
      if (under.length === NONE) { faults.push(`${at(screen, c)}: no file of the Pause of that family, size and room`); continue; }
      const theirs = under.map((k) => JSON.stringify(pairsOf(k.file.elements).map(([key, cap, word]) => [key === RESUME ? CANCEL : key, cap, word])));
      if (!theirs.includes(mine)) faults.push(`${at(screen, c)}: lays ${mine}, no moment of the Pause there lays that (${[...new Set(theirs)].join(' or ')})`);
      else if (pairsOf(c.file.elements).length > NONE) {
        withLegend += [c].length;
        if (pairsOf(c.file.elements).filter(([key]) => key === CANCEL).length !== [c].length) faults.push(`${at(screen, c)}: the pair of the prompts' Cancel stands ${pairsOf(c.file.elements).filter(([key]) => key === CANCEL).length} times`);
      }
    }
    expect(faults).toEqual([]);
    // A control: the legend stands in files of every prompt, so the rule above is asked of files that hold one.
    expect(withLegend).toBeGreaterThanOrEqual(PROMPTS.length);
    console.log(`g2-legend-under-prompt: ${prompts.length} files of ${PROMPTS.length} prompts read, ${withLegend} with a key legend, each the Pause's own with the one word changed`);
  }, G2_READS_FILES_MS);

  it('3. the word the pair names is a control of the prompt\'s own file', () => {
    const lacking = prompts.flatMap(({ screen, c }) => (pairsOf(c.file.elements).some(([key]) => key === CANCEL) && !controlsOf(c.file.elements).has(CANCEL) ? [at(screen, c)] : []));
    expect(lacking).toEqual([]);
  }, G2_READS_FILES_MS);
});
