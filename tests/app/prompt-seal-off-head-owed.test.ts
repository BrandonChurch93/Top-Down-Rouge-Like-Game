// OWED, RED TODAY: A PROMPT'S SEAL LIES ON THE HEAD OF THE PAGE UNDER ITS SHADE (row O1750 of the keeper's list:
// floor reader 1's P20 of the sideways phone, Dec 6: "a prompt's seal lies on the title or rule of the readable
// page beneath: refund_with_saved_run (over the feet of UPGRADES ...), restart_confirm (seal top y276 at the pause
// rule y252..276), remap capture_pad (over the rule's diamond), remap capture (over the lower half of REMAP KEYS
// ...)"; and of row O1720, floor reader 3: "its seal sits on the word PAUSED of the dialog under it").
//
// THE RULE is the lead's own, of Dec 9, 2026, 4:11 AM MT, held on main for Buy and Refund by
// tests/ui/binders/prompt-over-head.test.ts: "A FAULT OF THE LOOK (a bright seal over a word reads as a slip even
// where the word is dimmed) ... where the prompts seal laps the head word of the dimmed panel, the whole prompt
// moves down by the lap". That test tells the head by the carried files' names (`... head word`, `... head rule`)
// on the files of Buy and Refund. HERE the same is asked of the page as composed, on every road to a prompt, on
// the four windows at the three Text sizes: no seal over the shade lies on a head word under it, nor on a part of
// the rule under that word. The head is told as the test of main tells it, by the carried file of the screen: a
// head word is an element of the file's style `title`, a head's rule one whose name holds ` head rule`; each is
// found on the page by its box. The lap is told box to box, as the test of main tells it.
//
// WHERE IT STANDS TODAY (the red lists every one, with the px): the cure's rule is laid on two binders alone
// (src/ui/binders/buy_confirm.ts, refund_confirm.ts: `cleared`), and tells a head by two name endings
// (src/ui/binders/g2/prompt-clear.ts l.25); the head of the Upgrades on the phones and the iPad is named
// `screen title`, and the prompts of the Pause and of Remap keys are bound by binders that do not call it.
// THE CURE IS NOT LAID HERE (tests only). No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import type { Item } from '../../src/ui/compose';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS, partOf } from './hand-head';
import { layoutFile } from './helpers';
import { LOST_OVER, ROADS, inside, lapOf, laps, overOf, placedPx, round as px, same, told } from './prompt-over';

/** The style of a head word in the carried files, and what the name of a head's rule holds. */
const TITLE = 'title';
const HEAD_RULE = ' head rule';

type Word = Extract<Item, { kind: 'text' }>;
const isWord = (it: Item): it is Word => it.kind === 'text';
const NONE = [].length;

describe('OWED: no seal of a prompt lies on the head of the page under its shade', () => {
  for (const window of WINDOWS) {
    it(`${window}: on every road to a prompt, at every Text size`, () => {
      const faults: string[] = [];
      const headless = new Set<string>();
      let n = NONE;
      for (const scale of textScales()) {
        for (const road of [...ROADS, ...LOST_OVER]) {
          const at = `${window} at ${pctOf(scale)}%, ${road.name}`;
          const { core } = road.walk(window, scale);
          const o = overOf(core);
          expect(o.shade, at).not.toBeNull();
          expect(o.seals.length, `${at}: seals of the prompt`).toBeGreaterThan(NONE);
          const lay = core.layout();
          const file = placedPx(layoutFile(core.screen().id, core.screen().moment ?? core.screen().id, lay.family, scale).elements, lay.pxPerUnit);
          const heads = o.under.filter(isWord).filter((w) => file.some((p) => p.el.style === TITLE && same(p.rect, w.rect)));
          const rules = file.filter((p) => p.el.name.includes(HEAD_RULE));
          const marks = o.under.filter((it) => !isWord(it) && rules.some((p) => inside(it.rect, p.rect)));
          if (heads.length === NONE) headless.add(road.name);
          for (const seal of o.seals) {
            for (const w of heads) if (laps(seal, w.rect)) faults.push(`${at}: the seal ${told(seal)} on "${w.text}" ${told(w.rect)}: ${px(lapOf(seal, w.rect).down)} px down, ${px(lapOf(seal, w.rect).across)} px across`);
            for (const m of marks) if (laps(seal, m.rect)) faults.push(`${at}: the seal ${told(seal)} on the rule's ${partOf(m) ?? m.kind} ${told(m.rect)}: ${px(lapOf(seal, m.rect).down)} px down`);
          }
          n += [road].length;
        }
      }
      expect(n).toBe(textScales().length * (ROADS.length + LOST_OVER.length));
      console.log(`prompt-seal-off-head: ${window}: ${faults.length} laps on ${n} prompts; no head word of the file found under the shade: ${[...headless].join(', ') || 'none'}${faults.map((f) => `\n  ${f}`).join('')}`);
      expect(faults, `${window}: a prompt's seal on the head under its shade`).toEqual([]);
    }, RIDES_REAL_LOOP_MS);
  }
});
