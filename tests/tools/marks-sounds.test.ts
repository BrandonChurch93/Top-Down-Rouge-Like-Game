// Row O151 ("MARKS: no sound file's own mark is read"; not owed while no sound file is in the tree; the
// keeper's pick 2160, Dec 13, 2026). npm run marks asks a picture's own file of its making and asks no sound
// file. The day a sound is laid, its last line would still say PASS and be read as a measure of every file:
// so each sound file among the paths the tool reads is SAID NOT READ by name, with its row of the table Sounds
// or without, none is opened, and the last line counts them. No fault is made of a sound here: the row a
// shipped sound owes is held by tests/doorways/rights.test.ts (M12.13).
//
// Every file here is made up in the test; no sound of the repo is opened (there is none).
import { describe, expect, it } from 'vitest';
import { ENDINGS } from '../../src/app/doorways/rights.mjs';
import { check, MARKS, rightsOf, soundGap, soundLine, soundsOf } from '../../tools/marks.mjs';

const enc = new TextEncoder();
const KEPT = 'audio/music/S001-menu.wav';
const SHIPS = 'public/audio/menu.mp3';
const ledger = [
  '# Assets ledger',
  '',
  '- The model is named: every take names its model in the call; no take is made with `badmodel_5` until Brandon says.',
  '',
  `## ${MARKS.terms}`,
  '',
  '| Tool | Model (the tool\'s name for it) | Maker | Terms read at |',
  '|---|---|---|---|',
  '| `generate_image` | `model_a_1` | GoodMaker | a page |',
  '| `generate_image` | `badmodel_5` | BadMaker | a page |',
  '',
  `## ${MARKS.sounds}`,
  '',
  '| File | Tool | Date |',
  '|---|---|---|',
  `| \`${KEPT}\` | supplied by Brandon | Dec 3, 2026 |`,
  '',
  `## ${MARKS.pictures}`,
  '',
  '| File | Sources passed in | Prompt | Tool and model | Date (MT) | Terms | Account and plan | Kept by |',
  '|---|---|---|---|---|---|---|---|',
  '| `assets-src/part-one/original/gone.png` | `EN1` | the recipe | none | Dec 3, 2026 | row 2 | UNKNOWN | `dropped` Dec 3, 2026 |',
  '',
].join('\n');
const rowLine = ledger.split('\n').findIndex((l) => l.includes(KEPT)) + 1;

/** A source of made-up files; a sound's bytes are never given: to open one is an error of the test. */
const sourceOf = (paths: string[], words: string | null = ledger) => ({
  paths: [...(words === null ? [] : [MARKS.ledger]), ...paths],
  read: (path: string): Uint8Array => {
    if (path === MARKS.ledger && words !== null) return enc.encode(words);
    throw new Error(`the tool opened ${path}`);
  },
});

describe('npm run marks says the sound files it does not read (row O151)', () => {
  it('knows a sound file by the endings of a sound that ships, and by no other', () => {
    for (const e of ENDINGS.sound) {
      expect(MARKS.sound.test(`public/audio/a.${e}`), e).toBe(true);
      expect(MARKS.sound.test(`public/audio/a.${e.toUpperCase()}`), e).toBe(true);
      expect(MARKS.sound.test(`public/audio/a.${e}.md`), e).toBe(false);
    }
    for (const e of [...ENDINGS.picture, ...ENDINGS.font]) expect(MARKS.sound.test(`public/a.${e}`), e).toBe(false);
    const named = /^\\\.\(([a-z0-9|]+)\)\$$/.exec(MARKS.sound.source);
    expect(named?.[1].split('|').sort()).toEqual([...ENDINGS.sound].sort());
  });

  it('finds each sound file among the paths, with the line of its row in the table Sounds or null', () => {
    expect(rowLine).toBeGreaterThan(0);
    expect(soundsOf(sourceOf([SHIPS, 'public/icon.png', KEPT, 'src/a.ts']), ledger)).toEqual([{ file: KEPT, row: rowLine }, { file: SHIPS, row: null }]);
    expect(soundsOf(sourceOf([]), ledger)).toEqual([]);
    expect(soundsOf(sourceOf([KEPT]), '')).toEqual([{ file: KEPT, row: null }]);
  });

  it('says each one NOT READ in the whole check, opens none, and makes no fault of it', () => {
    const none = check(sourceOf([]));
    const some = check(sourceOf([KEPT, SHIPS]));
    expect(none.sounds).toEqual([]);
    expect(none.lines.some((l) => l.includes('NOT READ'))).toBe(false);
    expect(some.sounds).toEqual([{ file: KEPT, row: rowLine }, { file: SHIPS, row: null }]);
    expect(some.faults).toEqual(none.faults);
    expect(some.lines.slice(none.lines.length)).toEqual([
      `${KEPT}: a sound; its own mark NOT READ (this tool asks no sound file); row at ${MARKS.ledger} l.${rowLine}`,
      `${SHIPS}: a sound; its own mark NOT READ (this tool asks no sound file); no row in the table ${MARKS.sounds} of ${MARKS.ledger}`,
    ]);
    expect(some.lines.slice(0, none.lines.length)).toEqual(none.lines);
    expect(soundLine(some.sounds[0])).toBe(some.lines.at(-2));
  });

  it('says them where the ledger is not there or holds no table of pictures', () => {
    const bare = check(sourceOf([SHIPS], null));
    expect(bare.faults).toEqual([`there is no ${MARKS.ledger}`]);
    expect(bare.sounds).toEqual([{ file: SHIPS, row: null }]);
    expect(bare.lines).toEqual([soundLine({ file: SHIPS, row: null })]);
    const noTable = check(sourceOf([SHIPS], '# Assets ledger\n'));
    expect(noTable.faults).toHaveLength(1);
    expect(noTable.sounds).toEqual([{ file: SHIPS, row: null }]);
  });

  it('counts them in the last line beside PASS or FAIL, and says nothing where there is none', () => {
    expect(soundGap([])).toBe('');
    expect(soundGap([{ file: KEPT }])).toBe('; 1 sound file in the tree, its own mark NOT READ');
    expect(soundGap([{ file: KEPT }, { file: SHIPS }])).toBe('; 2 sound files in the tree, their own marks NOT READ');
  });

  it('leaves the one reader of the ledger as it was: a sound\'s row by its file', () => {
    const got = rightsOf({ sounds: [KEPT, SHIPS] }, sourceOf([KEPT, SHIPS]));
    expect(got.sounds).toEqual([{ file: KEPT, row: rowLine }, { file: SHIPS, row: null }]);
  });
});
