// THE CAP OF CONFIRM BEARS THE APP'S WORD OF CONFIRM ON EVERY LINE THAT NAMES THE DEED IT DOES
// (found Dec 13, 2026 in a rehearsal in scratch of the data's builder's caps head 013697aa laid over this
// line, rows O3170 and O3171 of the keeper's list, their finder's two files
// tests/app/caps-follow-the-device-doors-and-ending.test.ts and caps-follow-the-device-on-phones.test.ts:
// under a PlayStation controller the cap before the line of Mount won, of the ending and of the Credits' first
// viewing kept the letter the file was laid with, while Back's beside it bore the family's).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254: "On-screen prompts always display the active device
// family's short label"; its table l.258: Confirm is Enter or Space, A, Cross, A (east face); l.259: Back.
//
// WHAT STOOD: src/ui/device-caps.ts `FIXED` named as Confirm's lines `menu.common.confirm` and the World map's
// `menu.map.enter` alone. A legend words Confirm as the deed it does on its screen, and three screens word it
// otherwise: Mount won (`menu.mount_won.continue`), the ending (`menu.common.continue`) and the Credits' first
// viewing (`menu.credits.to_map`). There the cap said no action the app names and kept its file's letters.
//
// WHAT IS HELD HERE, with no app, on every carried file of the three screens that lays a cap before its line
// (today the keys' on the computer; a controller's the day the device's moments are carried):
//   1. CONTROL: each of the three screens carries such a file, and on each the line of Back stands too;
//   2. with the app's word of both fixed buttons, the cap before the screen's line bears Confirm's letters and
//      the cap before Back's line Back's;
//   3. with no word of them (the keys' two are not remapped, l.303) both keep the letters of their file.
// No word of the game and no number of it is typed: letters, parts and names are read from the files; the
// lines are named by their text keys.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { DEVICE_PARTS, bindScreenCaps, capHolders } from '../../src/ui/device-caps';
import type { DeviceCaps } from '../../src/ui/device-caps';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { carried } from './binders/g2-kit';
import type { Carried } from './binders/g2-kit';
import { READS_FILES_MS } from './fit/patience';

/** The screens that word Confirm as the deed it does there, each with the text key of that line. */
const LINES: Readonly<Record<string, string>> = {
  mount_won: 'menu.mount_won.continue',
  campaign_ending: 'menu.common.continue',
  credits: 'menu.credits.to_map',
};
const BACK = 'menu.common.back';
const NONE = 0, BEFORE = 1;
/** Letters no file bears, for the clause that the app's word is written. */
const MARK = 'marked', MARK_2 = 'marked too';
const DEVICES = Object.keys(DEVICE_PARTS) as DeviceCaps['by'][];

const isCap = (el: LayoutElement | undefined): el is LayoutElement => el !== undefined && typeof el.text === 'string' && el.part !== undefined && KEY_CAPS.some((begin) => el.part!.startsWith(begin));
/** The cap that stands right before a line in the legend that holds the line; undefined where no legend holds it or no cap stands there. */
function capBefore(elements: LayoutElement[], line: string): LayoutElement | undefined {
  for (const holder of capHolders(elements)) {
    const kids = holder.children ?? [];
    const at = kids.findIndex((kid) => kid.text_key === line && !isCap(kid));
    if (at >= BEFORE && isCap(kids[at - BEFORE])) return kids[at - BEFORE];
  }
  return undefined;
}
/** The device whose cap an element is. */
const deviceOf = (cap: LayoutElement): DeviceCaps['by'] => DEVICES.find((by) => cap.part!.startsWith(DEVICE_PARTS[by]))!;
const ui = (of: DeviceCaps): RunUi => ({ deviceCaps: of }) as unknown as RunUi;
/** The carried files of a screen that lay a cap before its line of Confirm. */
const withLine = (screen: string): Carried[] => carried(screen).filter((of) => capBefore(of.file.elements, LINES[screen]!) !== undefined);

describe('1. CONTROL: the files are read', () => {
  for (const screen of Object.keys(LINES)) {
    it(`${screen}: a carried file lays a cap before the line that words Confirm there, and one before Back's`, () => {
      const files = withLine(screen);
      expect(files.length, `${screen}: the carried files with a cap before ${LINES[screen]}`).toBeGreaterThan(NONE);
      for (const of of files) expect(capBefore(of.file.elements, BACK), `${of.name}: the cap before ${BACK}`).toBeDefined();
    }, READS_FILES_MS);
  }
});

describe('2. the cap before the line that words Confirm bears the app\'s word of Confirm', () => {
  for (const screen of Object.keys(LINES)) {
    it(`${screen}: on every carried file that lays it, Confirm's letters stand on the cap before its line and Back's on the cap before Back's`, () => {
      for (const of of withLine(screen)) {
        const elements = structuredClone(of.file.elements);
        const by = deviceOf(capBefore(elements, LINES[screen]!)!);
        bindScreenCaps(elements, { ui: ui({ by, words: {}, back: MARK, confirm: MARK_2 }) });
        expect(capBefore(elements, LINES[screen]!)!.text, `${of.name}: the cap before ${LINES[screen]}`).toBe(MARK_2);
        expect(capBefore(elements, BACK)!.text, `${of.name}: the cap before ${BACK}`).toBe(MARK);
      }
    }, READS_FILES_MS);
  }
});

describe('3. with no word of the two fixed buttons the caps keep the letters of their file', () => {
  for (const screen of Object.keys(LINES)) {
    it(`${screen}: nothing moves`, () => {
      for (const of of withLine(screen)) {
        const elements = structuredClone(of.file.elements);
        const by = deviceOf(capBefore(elements, LINES[screen]!)!);
        bindScreenCaps(elements, { ui: ui({ by, words: {}, back: null, confirm: null }) });
        expect(elements, of.name).toEqual(of.file.elements);
      }
    }, READS_FILES_MS);
  }
});
