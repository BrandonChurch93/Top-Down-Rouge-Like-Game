// THE FOOT OF THE OUTFITTER UNDER A LOOK AN ACHIEVEMENT OPENS: THE TITLE AND ITS TASK TOGETHER IN THE MIDDLE.
// (The lead's order of Dec 9, 2026, 6:47 AM MT, (3), on the measures of the words' judge,
// tests/ui/words-middle.mjs: "the title Unbroken Oath over its one line of text in a room made for two lines:
// computer -6.5 (Text 100) and -7.5 (125); upright phone -12 (100) and -18 (150); sideways phone -12 (100)".)
// THE RULE: the lead's of Dec 7, 2026, 1:00 PM MT, "every word judged on a container stands with the middle of
// its capitals body within 2 px of the middle of the painted face of its container, up and down"; "where a plate
// carries two lines, the lines taken together".
// WHAT IS READ: the files the page lays under such a look (the moment `momentOf` names for it) in every window at
// every Text size, each bound as the page binds it to a new save with each look of the data that an achievement
// opens picked in its turn; composed as the page composes it; on the foot's plate the body of the two lines
// (tests/ui/binders/g2-row-lines.ts). The drawn pixels are read on the built page by the words' judge.
// No word and no number of the game is typed here.
import '../fit/limit-files';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { bind, momentOf, newSaveView } from '../../../src/ui/binders/outfitter';
import type { OutfitView } from '../../../src/ui/binders/outfitter';
import { ITEMS } from '../../../src/ui/binders/store';
import { LOOK_TABS } from '../../../src/ui/binders/outfitter';
import { widths } from '../../../src/ui/own-words';
import { nameOf } from '../../../src/ui/words';
import { G2_READS_FILES_MS, boundOf, carried, composedOf } from './g2-kit';
import { RULE_PX, painter, rowsRead } from './g2-row-lines';
import type { Paint } from './g2-row-lines';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = 'outfitter';
const NONE = [].length;
const HALF = 2;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;

interface Read { where: string; window: string; off: number | null; out: number | null; lines: number }
const READ: Read[] = [];
const UNREAD: string[] = [];
let files = NONE;
let looks = NONE;
let paint: Paint;

describe('the foot of the Outfitter under a look an achievement opens: the title and its task together in the middle', () => {
  // The hook's own time limit, by its name (the lead's ruling of Dec 9, 2026, 3:57 AM MT): it binds the carried files.
  beforeAll(async () => {
    await widths();
    paint = await painter();
    const deeds = ITEMS.filter((item) => LOOK_TABS.includes(item.tab) && item.lock.kind === 'deed');
    looks = deeds.length;
    const views = deeds.map((item): { deed: string; view: OutfitView } => ({ deed: item.lock.kind === 'deed' ? item.lock.deed : '', view: { ...newSaveView(item.tab), picked: item.id } }));
    for (const of of carried(SCREEN)) {
      // The files the page lays under such a look: the moment the binder names for it.
      const mine = views.filter(({ view }) => momentOf(view) === of.moment);
      if (mine.length === NONE) continue;
      files += [of].length;
      for (const { deed, view } of mine) {
        const where = `${of.name} ${view.picked}`;
        const read = rowsRead(paint, composedOf(of.file, boundOf(bind, SCREEN, of, view)).items)?.find((r) => r.texts.includes(nameOf(deed)));
        if (read === undefined) { UNREAD.push(where); continue; }
        READ.push({ where, window: `${of.family}${of.size}`, off: read.off, out: read.out, lines: read.texts.length });
      }
    }
  }, G2_READS_FILES_MS);

  it('the foot is read: under every such look the title stands on the foot\'s plate with its task, and the tables tell their letters', () => {
    const untold = READ.filter((r) => r.off === null).map((r) => r.where);
    const alone = READ.filter((r) => r.lines < HALF).map((r) => r.where);
    console.log(`outfitter-foot-lines: ${looks} looks an achievement opens, ${files} files, ${READ.length} feet read; the title not on a row plate: ${UNREAD.length} ${UNREAD.slice(NONE, SHOWN).join(', ')}; a word not told: ${untold.length} ${untold.slice(NONE, SHOWN).join(', ')}; the title alone: ${alone.length}`);
    expect(looks).toBeGreaterThan(NONE);
    expect(files).toBeGreaterThan(NONE);
    expect(READ.length).toBe(looks * files);
    expect(untold.slice(NONE, SHOWN)).toEqual([]);
    expect(alone.slice(NONE, SHOWN)).toEqual([]);
  });

  it('NO WORD PASSES THE FOOT: the body of the two lines stands on the painted face of the foot\'s plate', () => {
    const read = READ.filter((r): r is Read & { out: number } => r.out !== null);
    const out = read.filter((r) => r.out > NONE);
    console.log(`outfitter-foot-lines: ${out.length} of ${read.length} feet carry words that pass the painted face${out.slice(NONE, SHOWN).map((r) => `\n  ${r.where}: ${r.out.toFixed(HALF)} px`).join('')}`);
    expect(out.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.out.toFixed(HALF)} px`)).toEqual([]);
  });

  it('THE LINES TOGETHER: the middle of the body of the title and its task stands within the rule of the middle of the foot\'s painted face', () => {
    const read = READ.filter((r): r is Read & { off: number } => r.off !== null);
    const off = read.filter((r) => Math.abs(r.off) > RULE_PX);
    const by = new Map<string, Read & { off: number }>();
    for (const r of read) if (!by.has(r.window) || Math.abs(r.off) > Math.abs(by.get(r.window)!.off)) by.set(r.window, r);
    console.log(`outfitter-foot-lines: ${off.length} of ${read.length} feet stand more than ${RULE_PX} px off the middle of their face (under nought is high); the furthest by window and Text size:${[...by.values()].map((r) => `\n  ${r.where}: ${r.off.toFixed(HALF)} px`).join('')}`);
    expect(read.length).toBeGreaterThan(NONE);
    expect(off.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.off.toFixed(HALF)} px`)).toEqual([]);
  });
});
