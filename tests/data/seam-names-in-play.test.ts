// What the game's own code reads off a card's or a cue's raw words, beside the names the data gives those very
// numbers since Dec 9, 2026 (the lead's yes of 11:04 PM MT: "a name in the data for each number the code reads
// off a cards raw words"; "The move of each place onto its name is its owners half"). Each owner's place still
// reads the plan's words with a pattern of its own; the data names the number. This test MEASURES that the two
// agree, so that an owner may move his place onto the name on a measured line, and so that the two can never
// part unseen while both stand.
//
// WHAT IS MEASURED (the reading function the owner himself exports, beside the data's name):
//   1. the Geometric Formation: `fileMost()` and `parallelLancers()` of src/sim/enemies/formation.ts, and
//      `fileMost(data)` and `fileGapL(data)` of src/sim/director/file.ts;
//   2. the Fae Glamour: `lessonCap()` of src/sim/enemies/glamour.ts;
//   3. the Crow Sweep: `sweepLimitPerBlock(data)` of src/sim/director/sweep.ts, with the setting and without it
//      (since the owner's move, the map's row O2542, the count word of the card's own sentence is read no
//      more: with the setting taken out the hand stops and names the setting);
//   4. the entry key of a cue: `entryKeyOf(cue)` of src/sim/boss/role.ts over EVERY cue of the plan's sound
//      list: where the code reads a key of a cue the data names, the two are one number. Two kinds of
//      difference are let stand and told if they are ever met (the code reads none where the plan writes
//      "Entry pose" and a figure, and the data names the figure; the code reads a key in a row that says
//      UNKNOWN, and the data names none, its pick). Neither is met now: both lists are empty, and every
//      named cue is read alike by the two (MEASURED, Dec 10, 2026; the line ENTRY KEYS of this test);
//   5. the seconds of the bar's end: `momentCount` of src/sim/boss/role.ts, asked as src/sim/boss/runner.ts
//      asks it (by the pattern today, by the data's key once the owner's move lands), for the moment the data
//      keys that cue to.
// NOT MEASURED HERE, and said so: the readings that no owner exports (the Sky-Lord's `keyAfter` in
// src/sim/boss/skylord-la7.ts; the Dawn Archon's and the Gloaming Queen's counts inside their fights,
// src/sim/boss/lords/archon.ts and queen.ts; src/world/marks/dev/slabs.ts).
// WHEN AN OWNER MOVES his place onto the name, his export then asks the data and its line here holds of itself;
// if he drops the export, the line for it goes from this file by a word to the data's builder.
// No card's name, no cue's id, no key and no number of the game is typed here: a card is found by the rule's
// name its hand exports, a cue and its key by the data's own view and the rows of the where file.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { cueNumber, cueNumberHas, enemyCards, landRuleAttackNumber, settingNumber, settings, soundCues, soundTriggers, views, SOUND_KEY_ANY, SOUND_KEY_JOIN } from '../../src/data/index';
import type { CueNumberCue, CueNumberName, LandRuleAttackCard, LandRuleAttackMeasure } from '../../src/data/index';
import { entryKeyOf, momentCount } from '../../src/sim/boss/role';
import type { SimData } from '../../src/sim/contract/index';
import { FILE_CARD, fileGapL, fileMost as sentMost } from '../../src/sim/director/file';
import { sweepLimitPerBlock } from '../../src/sim/director/sweep';
import { FORMATION_RULE, fileMost, parallelLancers } from '../../src/sim/enemies/formation';
import { GLAMOUR_RULE, lessonCap } from '../../src/sim/enemies/glamour';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and one
// file of the pipeline from the disk.
const READS_MADE_DATA_MS = 60_000;
vi.setConfig({ testTimeout: READS_MADE_DATA_MS });

const root = new URL('../../', import.meta.url);

const cardOfRule = (rule: string): LandRuleAttackCard => {
  const cards = views.landRuleAttacks.order.filter((c) => c.split(',')[0]!.trim() === rule);
  expect(cards, rule).toHaveLength(1);
  return cards[0]!;
};
/** The keys of a card that its where rows read by one pattern, found by the plan's words the pattern holds. */
const WHERE = 'pipeline/landrule-numbers.where.tsv';
const keyByWords = (card: string, words: string): LandRuleAttackMeasure => {
  const rows = readFileSync(new URL(WHERE, root), 'utf8').split('\n').map((l) => l.split('\t')).filter((r) => r[0] === card && (r[2] ?? '').includes(words));
  expect(rows, `${WHERE}: one row of "${card}" whose read holds "${words}"`).toHaveLength(1);
  return rows[0]![1] as LandRuleAttackMeasure;
};
/** The made data as the rules are handed it: the two tables these readers ask. */
const data = (withSettings: Record<string, unknown>): SimData => ({ tables: { enemyCards, settings: withSettings } }) as unknown as SimData;

describe('the numbers the code reads off a card\'s raw words, beside the data\'s names for them', () => {
  it('the Geometric Formation: the most bodies a file, the gap along it and the parallel Lancers', () => {
    const card = cardOfRule(FORMATION_RULE);
    expect(card).toBe(FILE_CARD);
    const most = keyByWords(card, 'bodies per file/'), gap = keyByWords(card, 'L apart/'), lancers = keyByWords(card, 'parallel Lancers/');
    expect(new Set([most, gap, lancers]).size).toBe(3);
    expect(fileMost()).toBe(landRuleAttackNumber(card, most));
    expect(sentMost(data(settings))).toBe(landRuleAttackNumber(card, most));
    expect(fileGapL(data(settings))).toBe(landRuleAttackNumber(card, gap));
    expect(parallelLancers()).toBe(landRuleAttackNumber(card, lancers));
  });

  it('the Fae Glamour: the cap while a lesson runs', () => {
    const card = cardOfRule(GLAMOUR_RULE);
    expect(lessonCap()).toBe(landRuleAttackNumber(card, keyByWords(card, 'in lessons/')));
  });

  it('the Crow Sweep: the limit a wave block is the setting\'s number, and with the setting taken out the hand stops and names it', () => {
    const NAME = 'crow_sweep_limit_per_block';
    expect(sweepLimitPerBlock(data(settings))).toBe(settingNumber(NAME));
    const without = Object.fromEntries(Object.entries(settings).filter(([k]) => k !== NAME));
    expect(Object.keys(without)).toHaveLength(Object.keys(settings).length - 1);
    // the owner's place reads the name alone now (O2542): no word of the card stands in for a setting that is gone
    expect(() => sweepLimitPerBlock(data(without))).toThrow(NAME);
  });

  it('the entry key of a cue: where the code reads one it is the data\'s; what the code\'s patterns miss and what the data leaves out is told', () => {
    // the name of the entry key: the one name of the view that most cues hold
    const held = (n: CueNumberName): number => views.cueNumbers.order.filter((c) => cueNumberHas(c, n)).length;
    const key = [...views.cueNumbers.names].sort((a, b) => held(b) - held(a))[0]!;
    expect(views.cueNumbers.names.filter((n) => held(n) === held(key)), 'one name is held by the most cues').toEqual([key]);
    const rows = soundCues as Record<string, Record<string, string | number | null>>;
    const agree: string[] = [], codeReadsNone: string[] = [], dataNamesNone: string[] = [];
    for (const cue of Object.keys(rows)) {
      const read = entryKeyOf(cue), words = String(rows[cue]!['plays_when'] ?? '');
      if ((views.cueNumbers.order as string[]).includes(cue) && cueNumberHas(cue as CueNumberCue, key)) {
        const named = cueNumber(cue as CueNumberCue, key);
        expect(named, cue).toBeGreaterThan(0);
        if (read === 0) {
          // THE CODE READS NONE where the plan writes the key as a pose with a figure ("Entry pose 3"): its two
          // patterns ask a word of an order before "entry pose", or "entry key" and a figure. The data's name
          // holds the plan's figure. No place of the code asks these cues today (MEASURED, Dec 10, 2026).
          expect(/entry pose \d/i.test(words), `${cue}: the code reads no entry key of "${words.slice(0, 80)}"`).toBe(true);
          expect(/entry key \d/i.test(words), cue).toBe(false);
          codeReadsNone.push(cue);
        } else {
          expect(read, `${cue}: the code's reading beside the data's ${key}`).toBe(named);
          agree.push(cue);
        }
      } else if (read !== 0) {
        // THE DATA NAMES NONE where the row itself says its moment is UNKNOWN (the data's pick of Dec 9, 2026:
        // a row that says UNKNOWN is left out); the code's pattern finds a key in the words after it.
        expect(words.startsWith('UNKNOWN'), `${cue}: the code reads the entry key ${read} and the data names none: "${words.slice(0, 80)}"`).toBe(true);
        dataNamesNone.push(cue);
      }
    }
    // most of the named cues are read alike by both; the two lists of the others are told and are short
    expect(agree.length).toBeGreaterThan(codeReadsNone.length + dataNamesNone.length);
    console.info(`ENTRY KEYS: ${agree.length} cues read alike by the code and the data (${agree.join(', ')}); the code reads none and the data names the plan's figure: ${codeReadsNone.join(', ') || 'none'}; the code reads one in a row that says UNKNOWN and the data names none: ${dataNamesNone.join(', ') || 'none'}`);
  });

  it('the seconds of the bar\'s end: the count word of the cue\'s name, as the runner asks it', () => {
    // the cue of the view whose number is read from its NAME (the others are read from the words of when they play)
    const prov = JSON.parse(readFileSync(new URL('src/data/provenance/views.json', root), 'utf8')) as { cueNumbers: { cues: Record<string, { names: Record<string, { field: string; read: string }> }> } };
    const fromName = Object.entries(prov.cueNumbers.cues).flatMap(([cue, c]) => Object.entries(c.names).filter(([, n]) => n.field === 'name').map(([key, n]) => ({ cue, key, read: n.read })));
    expect(fromName).toHaveLength(1);
    const { cue, key, read } = fromName[0]!;
    // the moment the data keys the cue to, of every body: the runner's own moment
    const lines = (soundTriggers.cues as Record<string, { trigger: string; key: string }[]>)[cue] ?? [];
    const moments = lines.filter((l) => l.trigger === 'bossBeat' && l.key.startsWith(SOUND_KEY_ANY + SOUND_KEY_JOIN)).map((l) => l.key.slice((SOUND_KEY_ANY + SOUND_KEY_JOIN).length));
    expect(moments, `the moment of ${cue}`).toHaveLength(1);
    // the pattern is the where row's own, so no word of the plan is typed here
    const pattern = new RegExp(/^name\/(.+)\/$/.exec(read)![1]!);
    // THE OWNER'S EXPORT IS ASKED AS IT STANDS IN THE TREE: by the pattern while it reads the cue's name itself
    // (main 57b00891), by the data's key once it asks the data (the boss roles' helper's word of Dec 10, 2026,
    // 7:20 AM MT: on his head "its second word is now the data's name (a CueNumberName), no pattern"; there a
    // pattern is no name and it stops aloud). So this line holds over either, and the two heads may land in
    // either order.
    const ask = momentCount as unknown as (moment: string, second: RegExp | string) => number;
    const byPattern = ((): number => { try { return ask(moments[0]!, pattern); } catch { return 0; } })();
    const asked = byPattern > 0 ? byPattern : ask(moments[0]!, key);
    expect(asked).toBe(cueNumber(cue as CueNumberCue, key as CueNumberName));
    expect(asked).toBeGreaterThan(0);
  });
});
