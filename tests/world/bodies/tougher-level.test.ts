// THE TOUGHER FORM IN THE REAL LEVEL, BODY BY BODY (the mapper's rows O1438 and O1426; the lead's row of Dec 7, 2026,
// 9:35 AM MT, his yes of 9:40 AM MT and his order of 3:28 PM MT: "your proof that a tougher body is drawn with its
// further picture in the game on the computer and the upright phone at true size, one sheet"). The plan wants the
// tougher forms from the level the setting `tier2_from_level` names to arrive BY THE CLOCK, one learned role at a
// time beside plain ones (game-plan/ENEMIES-behaviours.md l.717 to l.719); each body carries its own word
// (src/sim/contract/types.ts, Enemy.tougher: `true`, absent = plain, the same from its spawn to its end), the scene
// names the picture of each item by that word (src/scenes/level/model.ts, pictureOf; src/contracts/world.ts,
// WorldItem.picture), and the bodies' painter lays the part that picture names (../../../src/world/bodies/further.ts).
// So a level of the tougher tier is no longer tougher from its first step, and the record no longer holds "each draw
// of the level carried the further picture": it holds ONE GATE, that every drawn picture agrees with the word of its
// body, in each of the four windows (the mapper's row O1995: the iPad and the sideways phone were not done), and plain
// and tougher of one look side by side, on two sheets of two windows each.
// The measure is a browser's (src/world/bodies/dev/tougher-level.mjs, a run a window;
// assets-src/body-common/tougher-level-proof.py), kept in assets-src/body-common/proof/tougher-level.json. The level a
// look's tougher form is sought in is A WORD OF EACH LOOK. No time of the game is typed here: when a role turns is
// the director's (src/sim/director/tier.ts), read from the ride.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { furtherPictures, PAINTED } from '../../../src/world/bodies/index';

/** What the register's painter laid for the bodies of one look that carried one word: the draws, the `picture` their items carried, the part of every frame. */
type Note = { draws: number; pictures: Record<string, number>; parts: Record<string, number> };
/** A look's draws of one level by the word of the body each item names; `disagree`: draws whose picture is not the word's; `noBody`: draws whose item names no body of the state. */
type Said = { plain: Note; tougher: Note; disagree: number; noBody: number };
type Still = { level: string; file: string; sha256: string; side: number; tick: number; id: number; word: 'plain' | 'tougher' };
type Look = {
  /** The level his tougher form was met in: land 1's, from the setting's level on. */
  level: string;
  said: Said;
  /** The first tick of that level a living body of him carrying the word stood well inside the view. */
  firstWord: { tick: number; waveS: number; id: number };
  /** The first tick of that level ANY living body carried the word, and the living regulars without it then: the level is not tougher from its first step. */
  wordFirstHeld: { tick: number; waveS: number; plainHeld: number };
  /** On the tougher still's tick, the living regulars of every look by word: in the view, and in the level. */
  beside: { plain: number; tougher: number }; heldThen: { plain: number; tougher: number };
  /** The two stills at 100 percent. The plain one is of the same level, or of the level `plainElsewhere` names with the reason. */
  stills: { plain: Still; tougher: Still }; plainElsewhere?: string;
};
type Window = {
  width: number; height: number;
  /** The last level before the setting's: no body carries the word there (`wordHeld`: the first tick one did, null). */
  first: { level: string; wordHeld: null | { tick: number }; said: Record<string, Said> };
  looks: Record<string, Look>;
  notMet: Record<string, { level: string; withinS: number; why: string }[]>;
};
const RECORD = 'assets-src/body-common/proof/tougher-level.json';
const M = (existsSync(resolve(RECORD)) ? JSON.parse(readFileSync(resolve(RECORD), 'utf8')) : null) as null | {
  tree: string; sources: Record<string, string>; seed: number; stepHz: number; tier2FromLevel: number; word: string;
  /** The computer and the upright phone, by the names of config/showcase.json. */
  windows: Record<string, Window>;
  /** Every window, every level ridden, every regular with a further picture: draws whose picture did not agree with the body's word. */
  disagreements: number;
  /** `<window> <look>`: how many pixels of the plain still differ from the tougher one's. */
  stillsDiffer: Record<string, number>;
  /** The sheets, one for two windows: the computer with the upright phone, the iPad with the sideways phone. */
  sheets: string[];
};
const WINDOWS = ['ipad', 'phoneSideways', 'phoneUpright', 'wide'];
/** What each sheet's name says its two windows by. */
const SHEETS = ['the computer and the upright phone', 'the iPad and the sideways phone'];
/** A proof sheet is a JPEG of at most its limit a file: the bytes are read by their name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB"), as ring-zoom.test.ts reads them; no figure is typed here. Not a number of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const PROOF_SHEET_BYTES = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
const FROM = settingNumber('tier2_from_level');
const ALL = furtherPictures();
/** The regulars a window's level showed with the word: measured. The others the window names (`notMet`) with the reason. */
const each = (): { name: string; w: Window; lines: typeof ALL }[] => WINDOWS.map((name) => {
  const w = M!.windows[name]!;
  return { name, w, lines: ALL.filter((f) => !(f.id in w.notMet)) };
});
const NONE = 'none';

describe('THE TOUGHER FORM IN THE REAL LEVEL, BODY BY BODY: a regular with a further picture is drawn by the word of each body (assets-src/body-common/proof/tougher-level.json)', () => {
  it('the record stands, is of these lines and of a clean tree, and names the word it reads (else: tougher-level.mjs and tougher-level-proof.py again)', () => {
    expect(M, `${RECORD} is not there: node src/world/bodies/dev/tougher-level.mjs, then python3 assets-src/body-common/tougher-level-proof.py`).not.toBeNull();
    expect(Object.keys(M!.sources)).toEqual(['src/world/bodies/index.ts']);
    for (const [path, sum] of Object.entries(M!.sources)) {
      expect(`${path} ${createHash('sha256').update(readFileSync(resolve(path))).digest('hex')}`).toBe(`${path} ${sum}`);
    }
    expect(M!.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M!.stepHz).toBe(settingNumber('sim_step_hz'));
    expect(M!.tier2FromLevel).toBe(FROM);
    expect(M!.word).toBe('Enemy.tougher');
    expect(M!.seed).toBe(JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')).seed);
  });

  it('the record is of the four windows, each at the size config/showcase.json gives it', () => {
    const config = JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> };
    expect(Object.keys(M!.windows).sort()).toEqual(WINDOWS);
    for (const { name, w } of each()) expect({ width: w.width, height: w.height }, name).toEqual({ width: config.windows[name]!.width, height: config.windows[name]!.height });
  });

  it('in the last level before the setting\'s no body carries the word, no draw carried a picture, and every frame laid was of the first part', () => {
    for (const { name, w } of each()) {
      expect(w.first.level, name).toBe(`LA1.${FROM - 1}`);
      expect(w.first.wordHeld, name).toBeNull();
      expect(Object.keys(w.first.said).length, name).toBeGreaterThan(0);
      for (const [id, n] of Object.entries(w.first.said)) {
        const f = ALL.find((x) => x.id === id)!;
        const first = PAINTED.find((b) => b.id === id)!.part;
        expect(n.tougher.draws + n.disagree + n.noBody, `${name} ${id}`).toBe(0);
        expect(n.plain.draws, `${name} ${id}`).toBeGreaterThan(0);
        expect(n.plain.pictures, `${name} ${id}`).toEqual({ [NONE]: n.plain.draws });
        expect(n.plain.parts[f.part] ?? 0, `${name} ${id}: frames of ${f.part}`).toBe(0);
        expect(n.plain.parts[first] ?? 0, `${name} ${id}: frames of ${first}`).toBeGreaterThan(0);
      }
    }
  });

  it('every regular the bodies give a further picture was met with the word in a level of land 1 from the setting\'s on, or is named as not met with the reason: in each window at least one is measured', () => {
    for (const { name, w, lines } of each()) {
      expect(lines.length, name).toBeGreaterThan(0);
      expect(Object.keys(w.looks).sort(), name).toEqual(lines.map((f) => f.id).sort());
      for (const f of ALL.filter((x) => !lines.includes(x))) {
        expect(w.notMet[f.id]!.length, `${name} ${f.id}`).toBeGreaterThan(0);
        for (const u of w.notMet[f.id]!) expect(u.why.length, `${name} ${f.id} in ${u.level}`).toBeGreaterThan(0);
      }
      for (const f of lines) {
        const level = /^LA1\.(\d+)$/.exec(w.looks[f.id]!.level);
        expect(level, `${name} ${f.id}`).not.toBeNull();
        expect(Number(level![1]), `${name} ${f.id}`).toBeGreaterThanOrEqual(FROM);
      }
    }
  });

  it('THE GATE: every drawn picture agrees with the word of its body: a body with the word carried the further picture and laid the tougher part alone, a body without it carried none and laid the first part alone', () => {
    expect(M!.disagreements).toBe(0);
    for (const { name, w, lines } of each()) {
      for (const f of lines) {
        const l = w.looks[f.id]!.said;
        const first = PAINTED.find((b) => b.id === f.id)!.part;
        expect(l.disagree + l.noBody, `${name} ${f.id}`).toBe(0);
        expect(l.tougher.draws, `${name} ${f.id}`).toBeGreaterThan(0);
        expect(l.tougher.pictures, `${name} ${f.id}`).toEqual({ [String(f.picture)]: l.tougher.draws });
        expect(l.tougher.parts[f.part] ?? 0, `${name} ${f.id}: frames of ${f.part}`).toBeGreaterThan(0);
        expect(l.tougher.parts[first] ?? 0, `${name} ${f.id}: frames of ${first} under the word`).toBe(0);
        if (l.plain.draws > 0) {
          expect(l.plain.pictures, `${name} ${f.id}`).toEqual({ [NONE]: l.plain.draws });
          expect(l.plain.parts[f.part] ?? 0, `${name} ${f.id}: frames of ${f.part} without the word`).toBe(0);
          expect(l.plain.parts[first] ?? 0, `${name} ${f.id}: frames of ${first}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('THE LEVEL IS NOT TOUGHER FROM ITS FIRST STEP: the first body with the word comes after the level\'s start, with living regulars without it in the level then; and when a tougher body of a look is cut, regulars without the word live beside', () => {
    for (const { name, w, lines } of each()) {
      for (const f of lines) {
        const l = w.looks[f.id]!;
        expect(l.wordFirstHeld.tick, `${name} ${f.id}`).toBeGreaterThan(0);
        expect(l.wordFirstHeld.plainHeld, `${name} ${f.id}: living regulars without the word at tick ${l.wordFirstHeld.tick}`).toBeGreaterThan(0);
        expect(l.firstWord.tick, `${name} ${f.id}`).toBeGreaterThanOrEqual(l.wordFirstHeld.tick);
        expect(l.beside.tougher, `${name} ${f.id}`).toBeGreaterThan(0);
        expect(l.heldThen.plain, `${name} ${f.id}: living regulars without the word at tick ${l.firstWord.tick}`).toBeGreaterThan(0);
      }
    }
  });

  it('plain and tougher of ONE look stand side by side at 100 percent, cut from the same level (or the record says why not, and one look of each window is of one level), and the two differ', () => {
    for (const { name, w, lines } of each()) {
      let same = 0;
      for (const f of lines) {
        const l = w.looks[f.id]!;
        const { plain, tougher } = l.stills;
        expect([plain.word, tougher.word], `${name} ${f.id}`).toEqual(['plain', 'tougher']);
        expect(tougher.level, `${name} ${f.id}`).toBe(l.level);
        expect(tougher.tick, `${name} ${f.id}`).toBe(l.firstWord.tick);
        if (plain.level === tougher.level) same++;
        else expect((l.plainElsewhere ?? '').length, `${name} ${f.id}: plain of ${plain.level}, tougher of ${tougher.level}`).toBeGreaterThan(0);
        expect(plain.sha256, `${name} ${f.id}`).not.toBe(tougher.sha256);
        expect(M!.stillsDiffer[`${name} ${f.id}`], `${name} ${f.id}`).toBeGreaterThan(0);
      }
      expect(same, `${name}: looks whose two stills are of one level`).toBeGreaterThan(0);
    }
  });

  it('the two sheets it names lie beside it, one for two windows, each a JPEG under the proof sheets\' size that says its windows and the main it is of', () => {
    expect(M!.sheets ?? [], 'the record names its sheets').toHaveLength(SHEETS.length);
    SHEETS.forEach((by, i) => {
      const name = M!.sheets[i]!, sheet = resolve('assets-src/body-common/proof', name);
      expect(name).toMatch(/^Dusk Knight - .* main [0-9a-f]{8}.* - \d+x\d+\.jpg$/);
      expect(name).toContain(`, ${by}, main `);
      expect(existsSync(sheet), name).toBe(true);
      expect(statSync(sheet).size, name).toBeLessThanOrEqual(PROOF_SHEET_BYTES);
    });
  });
});
