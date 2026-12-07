// A CARD'S LAST LINE STANDS IN THE MIDDLE OF ITS ROOM (the lead's order of Dec 7, 2026, 3:33 AM MT: "C1, C2 and
// C4 of table 27: owed in the same round, each measured against the readers figures"; reader 6's table 27, C2,
// as table 28 holds it: "\"Evolves with ...\" 3.5 to 14.5 right, computer").
//
// READ: where a file sets a card's partner line in the middle (the computer and the iPad: the binder's own word
// on `layLower`, "one centred group on the iPad and the computer"), the binder lays the partner's picture and
// the words as ONE group in the middle of the feet's room. It told the words' width by a stand-in (so many
// letters at a share of their size), narrower than the face draws them, so the group stood right of the middle
// by half of what the stand-in lacked.
// MEASURED on the built page of 97129fd9b5's src, the computer, the first hand of the showcase seed (ink
// counted on the still, the picture's box to the words' last inked column): 12.25, 14.0 and 9.4 px right on the
// three cards; the mount's line over it, set by the painter, 0.5 and 1.5 px left.
//
// Held here, on every carried file of the hand that sets the line in the middle, the three Text sizes: a
// partner line of ONE line has the middle of its group (its first picture's left edge to the end of its words
// as the face's own widths tell them, src/ui/own-words.ts `wordWidth`) on the middle of the feet's room (the
// foot rule's own box). No length is typed: every place is read from the file's own boxes and the faces' table.
import { beforeAll, describe, expect, it } from 'vitest';
import type { State } from '../../src/sim/contract/index';
import { each, kids } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/level_up';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { makeCore, toHand } from '../app/helpers';
import { carried } from './binders/g2-kit';
import type { Carried } from './binders/g2-kit';

/** This test reads the carried files of the hand: its own limit, in ms. */
const READS_FILES_MS = 60_000;
const HAND = 'level_up';
const PARTNER = 'run.card.partner_';
const RULE = / foot rule$/;
const X = 0, W = 2;
const HALVES = 2;
/** Places are compared to this many decimals (the files are laid in halves of a point). */
const DECIMALS = 3;
const round = (n: number): number => Number(n.toFixed(DECIMALS));
const isPartner = (el: LayoutElement): boolean => el.text_key?.startsWith(PARTNER) === true;

/** The file sets its partner lines in the middle: none of its own is set from the left. */
const centred = (of: Carried): boolean => {
  const lines = [...each(of.file.elements)].filter(isPartner);
  return lines.length > 0 && lines.every((el) => el.align !== 'left');
};

interface Group { file: string; family: string; line: string; lines: number; group: number; room: number; wider: boolean }

describe("a card's partner line stands in the middle of the feet's room", () => {
  let state: State;
  let ui: RunUi;
  let files: Carried[];
  /** Every shown partner line of the bound hand of a file, with the middle of its group and of its room. */
  const groups = (of: Carried): Group[] => {
    const all = structuredClone(of.file.elements);
    bind(all, { screen: HAND, state, ui, file: of.file });
    const out: Group[] = [];
    for (const card of each(all)) {
      const line = kids(card).find((el) => isPartner(el) && el.hidden !== true);
      const rule = kids(card).find((el) => RULE.test(el.name) && el.hidden !== true);
      if (line === undefined || line.box === undefined || rule === undefined || rule.box === undefined) continue;
      const pictures = kids(card).filter((el) => el.name.startsWith(`${line.name} picture `) && el.box !== undefined);
      const wide = wordWidth(line, of.file);
      if (pictures.length === 0 || wide === null) continue;
      const left = Math.min(...pictures.map((el) => el.box![X]!));
      const right = line.box[X]! + wide;
      out.push({
        file: of.name, family: of.family, line: line.name, lines: line.lines ?? 1,
        group: (left + right) / HALVES, room: rule.box[X]! + rule.box[W]! / HALVES, wider: right - left > rule.box[W]!,
      });
    }
    return out;
  };

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    state = structuredClone(core.state()!);
    ui = core.ui();
    files = carried(HAND).filter(centred);
  }, READS_FILES_MS);

  it('stands on files that set the line in the middle, each with a partner line of one line', () => {
    expect(files.length).toBeGreaterThan(0);
    const families = [...new Set(files.map((of) => of.family))];
    for (const family of families) {
      const one = files.filter((of) => of.family === family).flatMap(groups).filter((g) => g.lines === 1 && !g.wider);
      expect([family, one.length > 0]).toEqual([family, true]);
    }
  }, READS_FILES_MS);

  it('the group of a line that stands on one line has its middle on the middle of the room', () => {
    const off: unknown[] = [];
    for (const of of files) for (const g of groups(of)) {
      if (g.lines !== 1 || g.wider) continue;
      if (round(g.group) !== round(g.room)) off.push([g.file, g.line, round(g.group), 'for', round(g.room), 'off by', round(g.group - g.room)]);
    }
    expect(off).toEqual([]);
  }, READS_FILES_MS);
});
