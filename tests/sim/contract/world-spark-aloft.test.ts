// A SPARK WHOSE STRUCK BODY WAS ALOFT SAYS SO, ON ITS ITEM: the word for kit/REQUESTS.md R160 ("The hit's
// item says the struck body's height over the ground in L", for "a spark laid at the height of a body in
// the air": the Rookery Gargoyle, O1610). The scene builder's answer of Dec 11, 2026, 12:36 AM MT to my
// question of 12:33 AM MT: "NO NUMBER HAS A SOURCE IN THE SCENE TODAY ... LAY THE WORD, NO NUMBER: a spark
// whose struck body was aloft says so. I can fill it truly: the struck body's Enemy.pose is 'air' on the
// hit's tick". So the word is true or absent and tells no height: the rules say a body in the air only as
// a pose (src/sim/contract/types.ts, EnemyPose). Additive (the lead's ct77: an additive word is my pick).
// Held here: the word's form (by tsc too), that it may be absent, has no false and is never written by a
// reader, where it stands in the seam, the pose it follows as the rules' contract types it, and its
// sentence. What the scene lists and what the painter lays are held by their own tests.
// No number of the game is typed: the item's sizes are a setting's, read from the data.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import type { EnemyPose } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
/** The word, and the line that types it. */
const WORD = 'aloft';
const LINE = `  readonly ${WORD}?: true | undefined;`;
/** The line it stands beside: the word of kind shot before it. */
const BY = '  readonly by?: string | undefined;';
/** The pose of the rules it follows, and the poses it does not. */
const AIR: EnemyPose = 'air';
const NOT_AIR: EnemyPose[] = ['ground', 'under', 'out'];

/** A spark's item with no word: the spark of a hit on a body that stood on the ground. */
const bare: WorldItem = {
  kind: 'spark', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: BODY, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: 'base', t: 0, value: 0, flags: 0,
};

/** The seam's lines, and the sentence over one of them as one run of words: the comment's stars and line ends taken out. */
const seam = (): string[] => fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8').split('\n');
function sentenceOver(line: string): string {
  const text = seam().join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.aloft: a spark whose struck body was in the air says so', () => {
  it('the seam types it once, a word that may be absent, beside `by`', () => {
    const lines = seam();
    const typed = lines.filter((line) => line.trimStart().startsWith(`readonly ${WORD}?:`));
    expect(typed).toEqual([LINE]);
    // Beside `by`: nothing but its own sentence stands between the two lines.
    const at = lines.indexOf(LINE);
    const from = lines.lastIndexOf(BY, at);
    expect(from, `${BY} over ${LINE}`).toBeGreaterThan(-1);
    const between = lines.slice(from + 1, at).map((line) => line.trim());
    expect(between.every((line) => line.startsWith('/**') || line.startsWith('*')), 'only its own sentence stands between').toBe(true);
  });

  it('it may be absent, it is true and has no false, it is no number, and a reader never writes it (held by tsc)', () => {
    const optional: undefined extends WorldItem['aloft'] ? true : false = true;
    const onlyTrue: NonNullable<WorldItem['aloft']> extends true ? true : false = true;
    const noNumber: number extends WorldItem['aloft'] ? false : true = true;
    expect([optional, onlyTrue, noNumber]).toEqual([true, true, true]);
    expect(WORD in bare).toBe(false);
    expect(bare.aloft).toBe(undefined);
    const struckInTheAir: WorldItem = { ...bare, aloft: true };
    expect(struckInTheAir.aloft).toBe(true);
    // The spark of a body in the air is the spark with this word: every other field stands on it as before.
    const { aloft: _word, ...rest } = struckInTheAir;
    expect(rest).toEqual(bare);
    // @ts-expect-error the word is the scene's: a reader reads it and never writes it
    struckInTheAir.aloft = undefined;
    // @ts-expect-error there is no false: the spark of a body on the ground says no word
    const onTheGround: WorldItem = { ...bare, aloft: false };
    // @ts-expect-error no number: the rules tell no height, so the item tells none
    const high: WorldItem = { ...bare, aloft: BODY };
    expect([onTheGround.kind, high.kind]).toEqual([bare.kind, bare.kind]);
  });

  it('the sentence names the one pose of the rules it follows and each pose it does not, as the rules\' contract types them', () => {
    const said = sentenceOver(LINE);
    expect(said).toContain(`Enemy.pose (src/sim/contract/types.ts, EnemyPose) was '${AIR}' on that tick`);
    for (const pose of NOT_AIR) expect(said, pose).toContain(`'${pose}'`);
  });

  it('the sentence: on which item, what the word tells, that it tells no height and why, what absent means, and what a painter does without it', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'kind spark',
      'kit/REQUESTS.md R160',
      'The hit\'s item says the struck body\'s height over the ground in L',
      'a spark laid at the height of a body in the air',
      'the scene builder\'s word of Dec 11, 2026, 12:36 AM MT',
      'LAY THE WORD, NO NUMBER: a spark whose struck body was aloft says so',
      'true on the spark of a hit whose struck body was in the air on the hit\'s tick',
      'The same word on every tick the spark is listed',
      'NO NUMBER',
      'the rules say a body in the air only as a pose and tell no height, so the item tells none',
      'How far over the ground the spark is laid is the painter\'s',
      'The height in L that the row asks waits for a source',
      'it comes as a word of its own and this one stays',
      'Absent: where the struck body was not in the air',
      'where the struck thing is no enemy\'s body',
      'where the scene has seen no body of that hit',
      'and on every other kind; there is no false',
      'Every other field of the spark stays what the scene wrote before the word',
      'A painter that does not read it lays the spark as before the word',
      'the one word \'aloft\' of a dead body\'s state',
      'Written by the scene from the rev that fills it; before it no spark says one',
      'A reader reads it and never writes it',
      'To undo: the key and the clause',
    ]) expect(said, bound).toContain(bound);
  });
});
