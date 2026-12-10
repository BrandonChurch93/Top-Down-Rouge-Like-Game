// Three lines of the picture seam for the scene's T50 (src/contracts/world.ts, lent by the lead's rows of
// Dec 5, 2026, 6:00 and 6:57 PM MT and his word of 7:56 PM MT that the two rows are the lending): `pose`
// and `poseSince` on the item of a living body of the form `boss` (the scene's ask of 7:08 PM MT, for the
// bodies' builder), and the word 'aloft' a dead body's `state` may say (the scene's ask of 6:06 PM MT). The
// form alone is held here: the scene fills them and the painters read them, each held by its own tests.
// The one length is a setting of the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const R = settingNumber('rider_body_radius_L');

/** A body's item as the scene lists it, with none of the three. */
const body: WorldItem = {
  kind: 'enemy', id: 1, x: R, y: 0, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: 'boss', t: 1, value: 0, flags: 0,
};

/** The sentence beside a line of WorldItem, as one run of words: the comment's stars and line ends taken out. */
function sentence(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf(`  ${line}`);
  expect(at, `the line ${line} in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

describe('a boss\'s item: `pose`, where the body is, and `poseSince`, since when', () => {
  it('both are optional: a body on the ground the scene was not ticked with has neither and is drawn as it was', () => {
    expect('pose' in body).toBe(false);
    expect('poseSince' in body).toBe(false);
    expect(body.pose).toBeUndefined();
    expect(body.poseSince).toBeUndefined();
  });

  it('the word is the body\'s own as its owner wrote it, and a painter reads both off the item with no cast (held by tsc)', () => {
    const optional: [undefined extends WorldItem['pose'] ? true : false, undefined extends WorldItem['poseSince'] ? true : false] = [true, true];
    const poseFits: NonNullable<Enemy['pose']> extends NonNullable<WorldItem['pose']> ? true : false = true;
    const sinceIsATick: NonNullable<WorldItem['poseSince']> extends number ? true : false = true;
    expect([...optional, poseFits, sinceIsATick]).toEqual([true, true, true, true]);
    const air: NonNullable<Enemy['pose']> = 'air';
    const aloft: WorldItem = { ...body, pose: air, poseSince: body.id };
    expect([aloft.pose, aloft.poseSince]).toEqual([air, body.id]);
    // @ts-expect-error the word is the scene's: a painter reads it and never writes it
    aloft.pose = 'out';
  });

  it('the sentence beside the two names whose word it is, that the ground says none, what the tick is and where both are absent', () => {
    const said = sentence('readonly pose?: string | undefined;');
    for (const bound of [
      'a living body of the form `boss`',
      'src/sim/contract/types.ts, Enemy.pose, EnemyPose',
      '`pose` \'air\', \'out\' or \'under\'; absent on the ground (the word \'ground\' and no word are one)',
      '`poseSince`: the first tick the scene saw the body with the word it has now, the ground\'s too; absent in a state the scene was not ticked with',
      'Both are absent on every other form and kind, and on a dead body',
    ]) expect(said, bound).toContain(bound);
  });
});

describe('a dead body\'s item: the word \'aloft\' of `state`', () => {
  it('a dead body may say it, with no tick and no card beside it; one that died on the ground says no state (held by tsc and the sentence)', () => {
    const fallen: WorldItem = { ...body, deadAt: body.id };
    expect('state' in fallen).toBe(false);
    const aloft: WorldItem = { ...fallen, state: 'aloft' };
    expect([aloft.state, aloft.stateSince, aloft.until, aloft.card]).toEqual(['aloft', undefined, undefined, undefined]);
    const said = sentence('readonly state?: string | undefined;');
    for (const bound of [
      'on a dead body but for the one word \'aloft\' and the two ticks of a death in its opening (below)',
      'On a dead body (an item with `deadAt`',
      '`state` \'aloft\' where its owner said the body aloft (Enemy.pose \'air\') at the last tick the scene saw it alive, with no `stateSince`, `until` or `card`',
      'a body that died on the ground says no state, as before',
    ]) expect(said, bound).toContain(bound);
  });
});
