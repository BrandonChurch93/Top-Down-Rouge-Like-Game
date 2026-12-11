// THE DEV PAGE'S STRIP DRAWS EVERY SHAPE A PAINTED BODY LAYS. Found Dec 10, 2026, 9:36 AM MT, MEASURED:
// `node src/world/bodies/dev/still.mjs --play ... --part body-la1-brigand-crossbowman-elite --clips card` ended 1 with
// "the strip draws a painted body's boxes and points alone, got "diamond"" (src/world/bodies/dev/dev.ts, `strip`):
// since the sight's glint is laid in the game (../../../src/world/bodies/sight.ts; the lead's order bod166) no still
// of a tell of a body with a sight could be made by the strip. What is held: the shapes the effects' painter's glint
// lays (src/world/effects/shots.ts, sightGlint) are of the list the strip draws
// (src/world/bodies/dev/strip-shapes.ts), and a part with a sight lays them through its `over`.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { STRIP_OWN, STRIP_SCENE, STRIP_SHAPES } from '../../../src/world/bodies/dev/strip-shapes';
import { sightOf, sightOver, sightParts } from '../../../src/world/bodies/sight';
import { sightGlint } from '../../../src/world/effects/shots';

/** A sink that writes down the names of the shapes laid on it. */
function named(): { sink: WorldSink; names: Set<string> } {
  const names = new Set<string>();
  return { sink: { now: 0, add: (shape: string) => { names.add(shape); }, picture: () => {} } as unknown as WorldSink, names };
}

describe('THE DEV PAGE\'S STRIP (src/world/bodies/dev/dev.ts): the shapes it draws', () => {
  it('the glint of a sight is made of shapes the strip draws', () => {
    const { sink, names } = named();
    sightGlint(sink, 0, 0, 1, 1);
    expect(names.size).toBeGreaterThan(0);
    expect([...names].filter((n) => !STRIP_SHAPES.includes(n)).sort()).toEqual([]);
  });

  it('every part with a sight lays on its sight\'s key shapes the strip draws, and no other key lays one', () => {
    expect(sightParts().length).toBeGreaterThan(0);
    for (const part of sightParts()) {
      const over = sightOver(part)!;
      const key = sightOf(part)!.key;
      const on = named(), off = named();
      const laid = (frame: string) => ({ frame, share: 1, scale: 1, at: (): [number, number] => [0, 0] });
      over({} as WorldItem, on.sink, laid(key) as never);
      over({} as WorldItem, off.sink, laid(`not-${key}`) as never);
      expect(`${part}: ${on.names.size > 0}`).toBe(`${part}: true`);
      expect(`${part}: ${[...on.names].filter((n) => !STRIP_SHAPES.includes(n)).sort().join(' ')}`).toBe(`${part}: `);
      expect(`${part}: ${off.names.size}`).toBe(`${part}: 0`);
    }
  });

  it('the strip\'s own shapes and the scene\'s are two lists with no name in both', () => {
    expect(STRIP_OWN.filter((n) => STRIP_SCENE.includes(n))).toEqual([]);
  });
});
