// The five ruled faults of the save as tools/save-states.mjs reads them on a built page (row O2898; the
// lead's tb194 (3): "Put the script under tools/ with a test that holds its figures, red first"). The judge
// of tools/lib/save-states.mjs is held here on readings made of the game's own words (src/data/text.json),
// the plan's words that ask each of the five are read in the plan, and every reading the tool wrote and a
// seat carried into tests/tools/save-states/ is judged again: the cells a report names are the cells the
// judge gives for the reading, or this file is red.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { CONTROLS, FAULT, MET, NOT_READ, SAVE_STATES, SCREENS_2B, TEXT_KEYS, judge, report } from '../../tools/lib/save-states.mjs';

/** This file reads the plan, the game's words and the carried readings: carried files. */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const TEXT = JSON.parse(readFileSync(join(ROOT, 'src/data/text.json'), 'utf8')) as Record<string, unknown>;
/** A word of the game by its key, wherever the table holds it. */
function word(key: string): string {
  const found: string[] = [];
  const walk = (o: unknown): void => {
    if (o === null || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o as Record<string, unknown>)) { if (k === key && typeof v === 'string') found.push(v); else walk(v); }
  };
  walk(TEXT);
  expect(found, `src/data/text.json holds ${key} once`).toHaveLength(1);
  return found[0]!;
}
const WORDS = { otherTab: word(TEXT_KEYS.otherTab), cannotSave: word(TEXT_KEYS.cannotSave), savedOk: word(TEXT_KEYS.savedOk) };

type Look = { laid: string, texts: string[], controls: string[] };
const look = (laid: string, texts: string[], controls: string[] = []): Look => ({ laid, texts, controls });
const OTHER = 'a line of the page that is no word of the save';
/** A reading on which all five are met. */
function met(): any {
  const banner = [WORDS.cannotSave, OTHER];
  return {
    words: WORDS,
    tab: {
      settings: look('settings/a', [WORDS.otherTab], [CONTROLS.takeOver]),
      lost: look('pause/a', [WORDS.otherTab], [CONTROLS.takeOver, CONTROLS.resume]),
      resume: { live: false, pressed: true, tickBefore: 1, tickAfter: 1, pausedAfter: true, noticeAfter: true },
    },
    refused: {
      ...Object.fromEntries(SCREENS_2B.asked.map((n: string) => [n, look(`${n}/a`, banner, [CONTROLS.retry, CONTROLS.exportCode])])),
      ...Object.fromEntries(SCREENS_2B.clear.map((n: string) => [n, look(`${n}/a`, [OTHER])])),
    },
    full: { settings: look('settings/b', banner, [CONTROLS.retry, CONTROLS.exportCode]) },
    changed: { before: look('main/a', banner, [CONTROLS.retry, CONTROLS.exportCode]), after: look('main/a', [WORDS.otherTab, OTHER], [CONTROLS.takeOver]), asWritten: true },
  };
}
const states = (r: any): Record<string, string> => Object.fromEntries(judge(r).map((c: any) => [c.id, c.state]));
const ALL_MET = { '1a': MET, '1b': MET, '2a': MET, '2b': MET, '3a': MET };

describe('the five ruled faults of the save, judged from a reading (row O2898)', () => {
  it('names the five, each by words that stand in the plan file it names', () => {
    expect(SAVE_STATES.map((s: any) => s.id)).toEqual(['1a', '1b', '2a', '2b', '3a']);
    for (const s of SAVE_STATES) expect(readFileSync(join(ROOT, s.plan), 'utf8').includes(s.words), `${s.plan} holds "${s.words}" (${s.id})`).toBe(true);
  });

  it('looks for words the game holds, each under one key, no two the same', () => {
    expect(new Set(Object.values(WORDS)).size).toBe(Object.keys(TEXT_KEYS).length);
  });

  it('says MET five times for a page that shows what is asked, and ends 0', () => {
    expect(states(met())).toEqual(ALL_MET);
    const r = report(judge(met()));
    expect(r.code).toBe(0);
    expect(r.lines).toHaveLength(SAVE_STATES.length + 1);
  });

  it('1a: a saved mark, or no notice, in the Settings of the tab that reads only is a fault', () => {
    const a = met(); a.tab.settings = look('settings/a', [WORDS.savedOk]);
    const b = met(); b.tab.settings = look('settings/a', [WORDS.otherTab, WORDS.savedOk], [CONTROLS.takeOver]);
    expect(states(a)).toEqual({ ...ALL_MET, '1a': FAULT });
    expect(states(b)).toEqual({ ...ALL_MET, '1a': FAULT });
  });

  it('1b: a Pause of the tab that lost the claim with no notice is a fault, whatever RESUME did', () => {
    for (const resume of [null, { live: true, pressed: true, tickBefore: 1, tickAfter: 2, pausedAfter: false, noticeAfter: true }]) {
      const r = met(); r.tab.lost = look('pause/a', [OTHER], [CONTROLS.resume]); r.tab.resume = resume;
      expect(states(r)).toEqual({ ...ALL_MET, '1b': FAULT });
    }
  });

  it('2a: asks the words, Retry save and no saved mark, with the store refused and with it full', () => {
    for (const place of ['refused', 'full']) {
      const noRetry = met(); noRetry[place].settings = look('settings/a', [WORDS.cannotSave], [`${CONTROLS.retry}(off)`]);
      const mark = met(); mark[place].settings = look('settings/a', [WORDS.cannotSave, WORDS.savedOk], [CONTROLS.retry]);
      const silent = met(); silent[place].settings = look('settings/a', [OTHER], [CONTROLS.retry]);
      // The Settings of the refused store are a screen of 2b as well: a page with no words there fails both.
      expect(states(noRetry)).toEqual({ ...ALL_MET, '2a': FAULT });
      expect(states(mark)).toEqual({ ...ALL_MET, '2a': FAULT });
      expect(states(silent)).toEqual({ ...ALL_MET, '2a': FAULT, ...(place === 'refused' ? { '2b': FAULT } : {}) });
    }
  });

  it('2b: every asked screen without the notice is named, and the notice over live play is a fault', () => {
    for (const n of SCREENS_2B.asked) {
      const r = met(); r.refused[n] = look(`${n}/a`, [OTHER], [CONTROLS.retry]);
      const cell = judge(r).find((c: any) => c.id === '2b')!;
      expect(cell.state, n).toBe(FAULT);
      expect(cell.says, n).toContain(`NOT on ${n}`);
    }
    const over = met(); over.refused.live = look('live/a', [WORDS.cannotSave]);
    expect(states(over)).toEqual({ ...ALL_MET, '2b': FAULT });
  });

  it('3a: a Retry that moves nothing a player can see is a fault, and so is one that overwrites the store', () => {
    const same = met(); same.changed.after = { ...same.changed.before };
    const over = met(); over.changed.asWritten = false;
    expect(states(same)).toEqual({ ...ALL_MET, '3a': FAULT });
    expect(states(over)).toEqual({ ...ALL_MET, '3a': FAULT });
    const offer = met(); offer.changed.after = look('main/a', offer.changed.before.texts, [CONTROLS.retry, CONTROLS.exportCode, CONTROLS.takeOver]);
    expect(states(offer)).toEqual(ALL_MET);
    expect(judge(offer).find((c: any) => c.id === '3a')!.says).toContain(CONTROLS.takeOver);
  });

  it('says NOT READ, never MET, for a screen the rider did not reach, and ends 2', () => {
    const r = met(); r.tab.lost = null; r.refused.victory = null; r.changed = null;
    expect(states(r)).toEqual({ ...ALL_MET, '1b': NOT_READ, '2b': NOT_READ, '3a': NOT_READ });
    expect(report(judge(r)).code).toBe(2);
    expect(() => judge({ ...met(), words: { ...WORDS, otherTab: '' } })).toThrow(/menu\.save\.other_tab/);
  });

  it('ends 1 and names the cells at fault in its last line', () => {
    const r = met(); r.tab.settings = look('settings/a', [WORDS.savedOk]); r.changed.asWritten = false;
    const out = report(judge(r));
    expect(out.code).toBe(1);
    expect(out.lines.at(-1)).toContain('(1a, 3a)');
  });
});

describe('the readings the tool wrote, carried in tests/tools/save-states/ (row O2898)', () => {
  const DIR = join(ROOT, 'tests/tools/save-states');
  const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.json')).sort() : [];

  it('holds at least one reading, each named by the full sha of the head it was read on', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const r = JSON.parse(readFileSync(join(DIR, f), 'utf8'));
      expect(f, f).toBe(`${r.head}.json`);
      expect(r.head, f).toMatch(/^[0-9a-f]{40}$/);
    }
  });

  it('each carried reading, judged again, gives the cells written beside it', () => {
    for (const f of files) {
      const r = JSON.parse(readFileSync(join(DIR, f), 'utf8'));
      expect(judge(r.reading), f).toEqual(r.cells);
      expect(r.cells.map((c: any) => c.id), f).toEqual(SAVE_STATES.map((s: any) => s.id));
      expect(r.pagesThrew, f).toEqual([]);
    }
  });
});
