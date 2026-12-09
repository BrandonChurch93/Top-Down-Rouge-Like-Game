// A TOUGHER BODY THROUGH ITS STATES, LATER LEVELS AND ANOTHER SEED (the mapper's row O1995, by its owner's words:
// "The iPad and the sideways phone; levels after LA1.6; another seed"). The record of the four windows
// (tougher-states.json) is of two levels and the showcase's seed. This one holds COUNTS ALONE, no still and no
// sheet: the same page (src/world/bodies/dev/tougher-states.mjs with --levels and --counts), every draw of a regular
// with a further picture noted on every tick under Flashing on, reduced and off, in a level between the setting's
// and the land's last, in the land's last in two windows, and under another seed than the showcase's.
// The measure is a browser's (assets-src/body-common/tougher-more-proof.py reads the runs and stops where a draw went
// wrong), kept in assets-src/body-common/proof/tougher-more.json. No number of the game is typed here: the setting,
// the land's levels and the showcase's seed are read by name.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { furtherPictures, PAINTED } from '../../../src/world/bodies/index';

type Tag = 'flash' | 'hit' | 'held' | 'heldFlash' | 'dying' | 'dyingHeld' | 'spent' | 'leaving' | 'other';
const TAGS: readonly Tag[] = ['flash', 'hit', 'held', 'heldFlash', 'dying', 'dyingHeld', 'spent', 'leaving', 'other'];
const WORDS = ['on', 'reduced', 'off'];
type Note = { draws: number; bodies: number; wrong: number; nothing: number; pictures: Record<string, number>; parts: Record<string, number> };
type Look = { first: string; further: string; picture: number; unknown: number; draws: { plain: number; tougher: number }; plain: Record<string, Record<Tag, Note>>; tougher: Record<string, Record<Tag, Note>> };
type Level = { level: string; number: number; watchedTicks: number; rideStoodAtTick: number; runEnded: string | null; looks: Record<string, Look> };
type Run = { run: string; window: string; width: number; height: number; seed: number; levels: Level[] };
const RECORD = 'assets-src/body-common/proof/tougher-more.json';
const M = (existsSync(resolve(RECORD)) ? JSON.parse(readFileSync(resolve(RECORD), 'utf8')) : null) as null | {
  tree: string; stepHz: number; tier2FromLevel: number; landLevels: number; word: string; flashings: string[];
  runs: Run[]; draws: number; spent: number; wrong: number; unknown: number;
};
const CONFIG = JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')) as { seed: number; windows: Record<string, { width: number; height: number }> };
const FROM = settingNumber('tier2_from_level');
const LAST = levels.find((l) => l.number === 1)!.levels.length;
const ALL = furtherPictures();
const every = (): { at: string; run: Run; level: Level }[] => M!.runs.flatMap((run) => run.levels.map((level) => ({ at: `${run.run} ${level.level}`, run, level })));

describe('A TOUGHER BODY THROUGH ITS STATES, LATER LEVELS AND ANOTHER SEED: every draw noted, counts alone (assets-src/body-common/proof/tougher-more.json)', () => {
  it('the record stands, is of a clean tree, and names the word, the setting and the land\'s levels it reads (else: tougher-states.mjs --levels --counts and tougher-more-proof.py again)', () => {
    expect(M, `${RECORD} is not there: node src/world/bodies/dev/tougher-states.mjs --levels <n,n> --counts --out out/work/bodies/tougher-more/<run>, then python3 assets-src/body-common/tougher-more-proof.py`).not.toBeNull();
    expect(M!.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M!.stepHz).toBe(settingNumber('sim_step_hz'));
    expect(M!.tier2FromLevel).toBe(FROM);
    expect(M!.landLevels).toBe(LAST);
    expect(M!.word).toBe('Enemy.tougher');
    expect(M!.flashings).toEqual(WORDS);
  });

  it('each run is of a window at the size config/showcase.json gives it, each level is land 1\'s and was ridden, and each names every regular with a further picture', () => {
    expect(M!.runs.length).toBeGreaterThan(0);
    for (const { at, run, level } of every()) {
      expect({ width: run.width, height: run.height }, at).toEqual({ width: CONFIG.windows[run.window]!.width, height: CONFIG.windows[run.window]!.height });
      expect(level.level, at).toBe(`LA1.${level.number}`);
      expect(level.number, at).toBeGreaterThanOrEqual(1);
      expect(level.number, at).toBeLessThanOrEqual(LAST);
      expect(level.watchedTicks, at).toBeGreaterThan(0);
      expect(Object.keys(level.looks).sort(), at).toEqual(ALL.map((f) => f.id).sort());
    }
  });

  it('LEVELS AFTER THE SETTING\'S, the showcase\'s seed: a level between the setting\'s and the land\'s last, and the land\'s last in two windows', () => {
    const own = every().filter((e) => e.run.seed === CONFIG.seed);
    expect(own.filter((e) => e.level.number > FROM && e.level.number < LAST).length, 'levels between the setting\'s and the last').toBeGreaterThan(0);
    expect(new Set(own.filter((e) => e.level.number === LAST).map((e) => e.run.window)).size, 'windows the last level was ridden in').toBeGreaterThanOrEqual(2);
  });

  it('ANOTHER SEED than the showcase\'s: the last level before the setting\'s and the setting\'s own', () => {
    const other = every().filter((e) => e.run.seed !== CONFIG.seed);
    expect(new Set(other.map((e) => e.run.seed)).size).toBeGreaterThan(0);
    for (const seed of new Set(other.map((e) => e.run.seed))) {
      expect(other.filter((e) => e.run.seed === seed).map((e) => e.level.number).sort((a, b) => a - b), `seed ${seed}`).toEqual(expect.arrayContaining([FROM - 1, FROM]));
    }
  });

  it('THE GATE: in no level, state or Flashing a body with the word carried another picture than the further or laid a frame of the first part, and none without it carried a picture or laid a frame of the further part', () => {
    expect(M!.wrong).toBe(0);
    expect(M!.unknown).toBe(0);
    let draws = 0;
    for (const { at, level } of every()) {
      for (const f of ALL) {
        const l = level.looks[f.id]!, first = PAINTED.find((b) => b.id === f.id)!.part;
        expect({ first: l.first, further: l.further, picture: l.picture, unknown: l.unknown }, `${at} ${f.id}`).toEqual({ first, further: f.part, picture: f.picture, unknown: 0 });
        for (const word of WORDS) {
          for (const tag of TAGS) {
            const t = l.tougher[word]![tag], p = l.plain[word]![tag], where = `${at} ${f.id}, Flashing ${word}, ${tag}`;
            draws += t.draws + p.draws;
            expect(t.wrong + p.wrong, where).toBe(0);
            expect(t.parts[first] ?? 0, `${where}: frames of ${first} under the word`).toBe(0);
            expect(p.parts[f.part] ?? 0, `${where}: frames of ${f.part} without the word`).toBe(0);
            if (t.draws > 0) expect(t.pictures, where).toEqual({ [String(f.picture)]: t.draws });
            if (p.draws > 0) expect(p.pictures, where).toEqual({ none: p.draws });
            if (tag !== 'spent' && t.draws > 0) expect(t.parts[f.part] ?? 0, `${where}: frames of ${f.part}`).toBeGreaterThan(0);
            if (tag !== 'spent' && p.draws > 0) expect(p.parts[first] ?? 0, `${where}: frames of ${first}`).toBeGreaterThan(0);
          }
        }
      }
    }
    expect(draws).toBe(M!.draws);
    expect(draws).toBeGreaterThan(0);
  });

  it('a level before the setting\'s draws no body with the word; a level from it on draws some', () => {
    for (const { at, level } of every()) {
      const withWord = ALL.reduce((n, f) => n + level.looks[f.id]!.draws.tougher, 0);
      if (level.number < FROM) expect(withWord, at).toBe(0);
      else expect(withWord, at).toBeGreaterThan(0);
    }
  });

  it('THE SPENT ARE NAMED APART: a dead body whose own death is spent lays nothing, and in every other state no draw lays nothing', () => {
    let spent = 0;
    for (const { at, level } of every()) {
      for (const f of ALL) {
        for (const said of ['plain', 'tougher'] as const) {
          for (const word of WORDS) {
            for (const tag of TAGS) {
              const n = level.looks[f.id]![said][word]![tag], where = `${at} ${f.id} ${said}, Flashing ${word}, ${tag}`;
              if (tag === 'spent') {
                spent += n.draws;
                expect({ nothing: n.nothing, parts: n.parts }, `${where}: a spent body laid a frame`).toEqual({ nothing: n.draws, parts: {} });
              } else expect(n.nothing, `${where}: draws that laid no frame of either part`).toBe(0);
            }
          }
        }
      }
    }
    expect(spent).toBe(M!.spent);
    expect(spent).toBeGreaterThan(0);
  });
});
