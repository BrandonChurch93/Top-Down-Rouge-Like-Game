// WHAT A SHOT'S ITEM SAYS IN `look` AND `form`: the seam's two sentences follow the scene (the lead's ruling
// ct89 of Dec 10, 2026, 10:25 PM MT, a working pick: "THE SENTENCE FOLLOWS THE SCENE ... the sentence at
// look and the one at form say what the scene writes for a shot; no line of the scene and no test of the
// painter moves; no stored ride moves. To undo: the sentence"). The fault, found on the way to the word `by`
// (world-shot-by.test.ts): the list at `look` gave a shot the empty word and `form` named no shot, while the
// scene writes a hazard's row on it, the shape `capsule` and the class (src/scenes/level/model.ts,
// `it.look = hazardLook(shape, h.class)`, `it.form = h.phase`), and the effects' painter's own test builds
// on that (tests/world/effects/shots.test.ts).
// THE PLAN names no word of an item for a shot: game-plan/BALANCE-feel.md l.198, "One look for every enemy
// missile that can hurt while it flies", is the drawn dress (shadow, two lines, tail), the painter's.
// Held here: the two sentences, and that the word they say is the scene's own row for each class. What the
// scene lists is held by its own tests. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DAMAGE_CLASSES, hazardLook } from '../../../src/scenes/level/kinds';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The two lines the sentences stand over. */
const LOOK = '  readonly look: string;';
const FORM = '  readonly form: string;';
/** The shape a missile's hazard has (src/scenes/level/footprint.ts, isShot: a live capsule that strikes once). */
const SHAPE = 'capsule';

/** The sentence over a line of the seam as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf(line);
  expect(at, `${line} in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('a shot\'s item: `look` and `form` as the scene writes them', () => {
  it('the scene has a row for a missile of every class, the shape and the class with a point between', () => {
    expect(DAMAGE_CLASSES.length).toBeGreaterThan(0);
    for (const cls of DAMAGE_CLASSES) expect(hazardLook(SHAPE, cls)).toBe(`${SHAPE}.${cls}`);
  });

  it('`look`: a shot says a hazard\'s row, and is no more among the kinds that say the empty word', () => {
    const said = sentenceOver(LOOK);
    for (const bound of [
      'hazard: <shape>.<class> (circle.Heavy)',
      'shot: as a hazard, the shape capsule and the class of its hazard',
      'the lead\'s ruling ct89 of Dec 10, 2026, 10:25 PM MT: the sentence follows the scene',
      'rider, arena, arenaWall, chest, trace, number: \'\'',
    ]) expect(said, bound).toContain(bound);
    // The example the sentence gives is one of the scene's own rows.
    const named = DAMAGE_CLASSES.map((cls) => hazardLook(SHAPE, cls)).filter((look) => said.includes(`(${look})`));
    expect(named.length, 'one row of a missile is named as the example').toBe(1);
    expect(said).not.toContain('chest, shot, trace');
  });

  it('`form`: a shot says its hazard\'s phase, which is live while it is listed', () => {
    const said = sentenceOver(FORM);
    for (const bound of [
      'hazard and warning: the phase (tell, live)',
      'shot: the phase of its hazard, live',
      'a missile is listed while its hazard is live (src/scenes/level/footprint.ts, isShot)',
    ]) expect(said, bound).toContain(bound);
  });
});
