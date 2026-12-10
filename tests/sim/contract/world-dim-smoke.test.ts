// THE CENSER'S SMOKE OUTSIDE A MARK, AT `dimInMark` (the scene builder's sentence of Dec 8, 2026, 1:08 PM MT
// with his hand-in f617278a; kit/addenda/022 and the lead's addendum 049; the lead's YES of 1:16 PM MT:
// "as he wrote it, words alone, no type and no test moved by it"). The sentence stands word for word as the
// last of the comment over `dimInMark` in src/contracts/world.ts. No field is new and no type moves: the
// word stays `true` or absent, and what it says on the Censer's painter is one more thing the scene reads
// off it.
// Held here: the sentence clause by clause where it stands; that what the comment said before it still
// stands before it; that the cap it gives every other listed ground look is a setting of the data; that the
// name it gives the Censer's cap is named by an addendum of the kit; that the word is still `true` alone
// (held by tsc).
// AND, since the data builder's sha of addendum 049 is under this file (the lead's word of Dec 8, 2026,
// 1:29 PM MT: "one line each after the round lands"): that the Censer's cap is a setting of the data (tsc
// asks that its name is one), and that kit/addenda/049 is one file of the kit, which names that setting.
// What the scene shows (it reads the word off the answer of `lookFor` and holds the smoke to the one cap or
// the other) is held by the scene's own tests on its own head. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldPainter } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** indexOf's word for a thing not found. */
const NOT_FOUND = -1;
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;

/** The name the sentence gives the cap of the Censer's smoke outside a mark, as the addenda write it: a setting of the data (tsc asks that it is one). */
const OUTSIDE: SettingName = 'censer_smoke_alpha_max_outside_mark';
/** The cap the sentence gives every other listed ground look: a setting of the plan (tsc asks that it is one). */
const GROUND: SettingName = 'weapon_ground_alpha_max';
/** The addendum the sentence names, as the contract writes it, and the folder of the kit's addenda. */
const ADDENDUM = 'kit/addenda/049';
const ADDENDA = path.dirname(ADDENDUM);
/** How the sentence opens. */
const OPENING = "On the painter of the Censer's look";
/**
 * What the comment says of a stand-in. First it said that a stand-in "is never listed", which read as a rule
 * on the scene: that it may not thin its own stand-in of a listed weapon. The plan lists WEAPONS, not
 * painters, so that is the scene's to say (the lead's ruling of Dec 8, 2026, 9:43 PM MT, on the builder's
 * reading of 9:18 PM MT), and the comment left it to the scene's rule without saying the rule. Now the scene
 * has one, and the comment says it and where it stands (the lead's order of Dec 9, 2026, 1:06 AM MT, the
 * sentence the scene's builder gave in his mail of 12:58 AM MT; work/OWED.md O2162, O2191).
 */
const STAND_IN = "A stand-in (no painter) says no word: the scene thins every stand-in of a weapon's shape inside a danger mark and round a drawn missile by its own rule (src/scenes/level/view.ts, STAND_INS_THIN).";
/** What the comment said of a stand-in before, each a part of a sentence that stands no more. */
const STAND_IN_BEFORE = ['A stand-in (no painter) is never listed', "whether the scene thins its own stand-in of a listed weapon is the scene's rule"] as const;
/** The file of the scene the sentence names for the rule, as the contract writes it. */
const SCENE_FILE = 'src/scenes/level/view.ts';
/** The plan's file the comment names, and how the comment names two lines of it with the words it quotes of each. */
const PLAN = 'game-plan/BALANCE-weapons.md';
const NAMED = new RegExp(`${PLAN.replace(/[.\/]/g, '\\$&')} l\\.(\\d+), the weapons that "([^"]+)", and l\\.(\\d+), "([^"]+?) \\.\\.\\.; ([^"]+)"`);

/** The comment over `dimInMark` as one run of plain words: the stars and the backticks taken out. */
function overDimInMark(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf('  readonly dimInMark?:');
  expect(at, 'the word dimInMark in src/contracts/world.ts').toBeGreaterThan(NOT_FOUND);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldPainter.dimInMark, the Censer\'s smoke outside a mark', () => {
  it('the contract says what the word also says on the painter of the Censer\'s look: outside a mark the scene shows its smoke up to its own cap, by the addendum', () => {
    expect(overDimInMark()).toContain(`${OPENING} the word also says that outside a mark the scene shows its smoke up to ${OUTSIDE} (${ADDENDUM});`);
  });

  it('the contract says the cap of every other listed ground look, and of a Censer\'s painter that does not say the word', () => {
    expect(overDimInMark()).toContain(`every other listed ground look, and a Censer's painter that does not say it, up to ${GROUND}.`);
  });

  it('the sentence is the comment\'s last, and what the comment said before it still stands before it', () => {
    const words = overDimInMark();
    expect(words.endsWith(`up to ${GROUND}.`)).toBe(true);
    const sentence = words.indexOf(OPENING);
    expect(sentence, 'the sentence').toBeGreaterThan(NOT_FOUND);
    for (const old of [
      'True on the painter of a look that is dimmed inside an enemy danger mark',
      'the scene reads it off the answer of lookFor.',
      'Absent: the look is not listed and is drawn as it is.',
      STAND_IN,
      'It is never false: a look that is not listed says nothing.',
    ]) {
      const at = words.indexOf(old);
      expect(at, old).toBeGreaterThan(NOT_FOUND);
      expect(at, old).toBeLessThan(sentence);
    }
  });

  it('the contract says a stand-in says no word and that the scene thins every stand-in of a weapon\'s shape by its own rule; it says no more that a stand-in is never listed, nor leaves the rule unsaid', () => {
    const words = overDimInMark();
    expect(words).toContain(STAND_IN);
    for (const before of STAND_IN_BEFORE) expect(words, before).not.toContain(before);
  });

  it('the file the sentence names for the scene\'s rule is a file of the tree', () => {
    expect(STAND_IN).toContain(SCENE_FILE);
    expect(fs.statSync(path.join(ROOT, SCENE_FILE)).isFile()).toBe(true);
  });

  it('the two lines of the plan the comment names hold the words it quotes of them', () => {
    const named = NAMED.exec(overDimInMark());
    expect(named, `the comment names two lines of ${PLAN} with their words`).not.toBeNull();
    const [, listAt, listWords, shareAt, shareOpens, shareCloses] = named!;
    // A line's number counts from one: the file's lines laid after one empty place.
    const lines = ['', ...fs.readFileSync(path.join(ROOT, PLAN), 'utf8').split('\n')];
    expect(lines[Number(listAt)], `${PLAN} l.${listAt}`).toContain(listWords);
    expect(lines[Number(shareAt)], `${PLAN} l.${shareAt}`).toContain(shareOpens);
    expect(lines[Number(shareAt)], `${PLAN} l.${shareAt}`).toContain(shareCloses);
  });

  it('the cap of every other listed ground look is a setting of the data, a number', () => {
    expect(Number.isFinite(settingNumber(GROUND))).toBe(true);
  });

  it('the name the sentence gives the Censer\'s cap is named by an addendum of the kit', () => {
    const naming = fs.readdirSync(path.join(ROOT, ADDENDA))
      .filter((name) => fs.readFileSync(path.join(ROOT, ADDENDA, name), 'utf8').includes(`\`${OUTSIDE}\``));
    expect(naming.length, `the addenda of ${ADDENDA} that name ${OUTSIDE}`).toBeGreaterThan(NONE);
  });

  it('the Censer\'s cap outside a mark is a setting of the data, a number', () => {
    expect(Number.isFinite(settingNumber(OUTSIDE))).toBe(true);
  });

  it('the addendum the sentence names is one file of the kit, and it names the setting', () => {
    const files = fs.readdirSync(path.join(ROOT, ADDENDA)).filter((name) => name.startsWith(`${path.basename(ADDENDUM)}-`));
    expect(files.length, `the files of ${ADDENDA} that open with ${path.basename(ADDENDUM)}`).toBe(ONE);
    expect(fs.readFileSync(path.join(ROOT, ADDENDA, files[NONE]!), 'utf8')).toContain(`\`${OUTSIDE}\``);
  });

  it('the word is still true alone, or absent (held by tsc)', () => {
    const said: NonNullable<WorldPainter['dimInMark']> = true;
    const none: WorldPainter['dimInMark'] = undefined;
    expect(said).toBe(true);
    expect(none).toBeUndefined();
  });
});
