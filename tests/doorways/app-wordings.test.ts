// game-plan/STORES.md section 4, the line "Words": "the strings that name keys, a mouse, a tab or a browser
// have wordings for touch and for an app, kept beside them (`run.ctrl.lost_body`, `menu.save.other_tab`,
// `menu.settings.save_browser`). The showcase shows its own words unchanged. ... Proved by: the text file
// holds both wordings."
//
// PICK (STORES.md l.183, "Proved by: the text file holds both wordings"; section 16, "These are the store-only
// changes. They are not edited into the other plan files now"): src/data/text.json is made from the plan's
// text file, which the stores do not edit, so the second wording is kept in a made file beside the doorways,
// src/app/doorways/app-wordings.json, written from the plan's own table of section 16 by
// `node src/app/doorways/touch-wordings.mjs --write`; the first wording is the text file's. No build made
// today reads the made file, so the showcase's words cannot move by it.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import text from '../../src/data/text.json';
import { BESIDE, NAMED_BY_THE_PLAN, appWordings, besideText, plainWords, storeRows, touchWordings } from '../../src/app/doorways/touch-wordings.mjs';
import type { AppWordings } from '../../src/app/doorways/touch-wordings.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
vi.setConfig({ testTimeout: READ_MS });

const ROOT = resolve(__dirname, '..', '..');
const strings = (text as unknown as { strings: Record<string, string> }).strings;
const kept = (): AppWordings => JSON.parse(readFileSync(join(ROOT, BESIDE), 'utf8')) as AppWordings;

describe('the words of the store build (game-plan/STORES.md section 4, "Words")', () => {
  it('M12.16: the strings that name keys, a mouse, a tab or a browser have wordings for touch and for an app, kept beside them', () => {
    expect(existsSync(join(ROOT, BESIDE)), BESIDE).toBe(true);
    // The file is the one the plan and the text file give today.
    expect(readFileSync(join(ROOT, BESIDE), 'utf8')).toBe(besideText(appWordings()));
    const made = kept().strings;
    // Every string the search finds stands in it, and none is left open.
    const found = touchWordings().listed.map((s) => s.key);
    expect(Object.keys(made).sort()).toEqual([...found].sort());
    expect(Object.entries(made).filter(([, m]) => m.state === 'open').map(([k]) => k)).toEqual([]);
    // The three the plan names: both wordings, or the plan's word that the string is not shown in an app.
    for (const key of NAMED_BY_THE_PLAN) {
      const m = made[key]!;
      expect(m, key).toBeDefined();
      expect(m.showcase, key).toBe(strings[key]);
      expect(m.from, key).toMatch(/^game-plan\/STORES\.md l\.\d+$/);
      if (m.state === 'not shown') expect(m.app, key).toBeNull();
      else {
        expect(['plan', 'proposal'], key).toContain(m.state);
        expect(m.app, key).not.toBeNull();
        expect(m.app, key).not.toBe(plainWords(m.showcase));
      }
    }
  });
  it('a wording for an app names no key, mouse, tab or browser', () => {
    const made = kept().strings;
    const apps = Object.fromEntries(Object.entries(made).filter(([, m]) => m.app !== null).map(([k, m]) => [k, m.app]));
    expect(Object.keys(apps).length).toBeGreaterThan(0);
    expect(touchWordings({ strings: apps }).listed.map((s) => s.key)).toEqual([]);
  });
  it('each holding is the plan\'s own: its line still says it', () => {
    const rows = new Map(storeRows().map((r) => [r.line, r]));
    for (const [key, m] of Object.entries(kept().strings)) {
      expect(m.from, key).not.toBeNull();
      const [, file, line] = /^(game-plan\/[^ ]+) l\.(\d+)$/.exec(m.from!)!;
      const plan = readFileSync(join(ROOT, file!), 'utf8').split('\n')[Number(line) - 1]!;
      if (m.app !== null) expect(plan, key).toContain(`\`${m.app}\``);
      if (m.state === 'not shown') expect(rows.get(Number(line))!.store, key).toMatch(/^Not shown/);
      if (m.state === 'with its device') expect(plan, key).toMatch(/shown (only with|while)/i);
    }
  });
  it('the showcase shows its own words unchanged: nothing under src/ reads the made file but its maker', () => {
    const name = BESIDE.split('/').pop()!;
    const readers: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(ts|mts|mjs|js|html)$/.test(entry) && readFileSync(path, 'utf8').includes(name)) readers.push(path.slice(ROOT.length + 1).split('\\').join('/'));
      }
    };
    walk(join(ROOT, 'src'));
    expect(readers.sort()).toEqual(['src/app/doorways/touch-wordings.mjs']);
    for (const [key, m] of Object.entries(kept().strings)) expect(strings[key], key).toBe(m.showcase);
  });
});
