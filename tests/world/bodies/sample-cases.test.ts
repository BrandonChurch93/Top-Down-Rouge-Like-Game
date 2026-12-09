// THE LOOK SAMPLE, THE BODIES' SHARE OF `level.enemy.flash` (the lead's b5 of Dec 9, 2026, 1:51 PM MT: "FOR EACH ID
// THAT IS YOURS: ... if it is painted already and the register lags, strike it from its stand-in list with the proof
// (the test or the still)"; the keeper of the look sample, 1:57 PM MT: "does a player of Borderland Keep level 1 ...
// still meet the scene's stand-in line? BUILT: the proof (a test's path that holds it, or the cases open before and
// after your install, with the pack it needs)").
//
// The scene's stand-in `level.enemy.flash` (src/scenes/level/standins.ts l.22) is laid for a case with no painter
// (src/scenes/level/table.ts, standInsWhy: a kind, a look and a form). The bodies' share of it: every body of a level
// in every form it can show (the hit's white and the faint untargetable body are the body's painter's, regular.ts),
// and the scene's item `status frozen` (ice.ts, FROZEN_ITEM). The other looks of the kind `status` are not the
// bodies' and are not read here.
//
// MEASURED here, on the real register (src/world/index.ts, register and lookFor) with the game's two doors of a body
// in the game's order (install: installBodies, then installBig): before them every case of the first level of the
// first land is open; after them none of its bodies' cases is, nor the frozen item's. The level's bodies are the
// sheets' own reading of the plan (src/world/sheets/levels.ts, needsOf), their forms the scene's own cases of that
// land (table.ts, casesOf): no name of a body is typed.
//
// WHAT IT DOES NOT HOLD: that the pack stands. `paint` names a line when its pack's sheets stand (src/world/index.ts
// l.432) and no pack is loaded under Node: here the lines are named as `paint` names them once it stands. The pack
// they need is the first land's.
import { afterAll, describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { FIRST_LAND } from '../../../src/scenes/level/lands';
import { casesOf, standInsWhy } from '../../../src/scenes/level/table';
import * as world from '../../../src/world/index';
import { needsOf } from '../../../src/world/sheets/levels';
import { installBodies } from '../../../src/world/bodies/index';
import { BODIES, installBig } from '../../../src/world/bodies/big/index';
import { FROZEN_ITEM } from '../../../src/world/bodies/ice';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';

/** The stand-in of a hit body, by the scene's own list (src/scenes/level/standins.ts l.22). */
const STAND_IN = 'level.enemy.flash';
/** A book that knows every frame (the register's own knows none with no pack entered): the painters read a frame's size and anchor alone. */
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 1 });
/** The first level of the first land, as the app names a level (src/world/sheets/levels.ts, levelOf). */
const LEVEL = `${FIRST_LAND}.${levels[0]!.levels[0]!.level}`;

/** The lines the doors named in the real register, to take back. */
const named: [kind: Parameters<typeof world.register>[0], look: string, form: string][] = [];
afterAll(() => { for (const [kind, look, form] of named) world.unregister(kind, look, form); });

/** The cases of `level.enemy.flash` in the first land that are the first level's: its bodies in every form the land can show them, and the frozen item. */
function levelCases(): string[] {
  const looks = new Set((needsOf(LEVEL) ?? []).map((n) => n.look));
  const bodies = casesOf('enemy', FIRST_LAND).filter(([look]) => looks.has(look)).map(([look, form]) => `enemy ${look}/${form}`);
  return [...bodies, `${FROZEN_ITEM.kind} ${FROZEN_ITEM.look}/${FROZEN_ITEM.form}`];
}

describe('THE LOOK SAMPLE: the bodies\' cases of the stand-in level.enemy.flash in the first level of the first land', () => {
  it('RED CONTROL, no door: every case of the level\'s bodies and the frozen item is open, and the stand-in is on the scene\'s list', () => {
    const cases = levelCases();
    // the level shows bodies, and each of them in a form
    expect(new Set((needsOf(LEVEL) ?? []).map((n) => n.look)).size).toBeGreaterThan(1);
    expect(cases.length).toBeGreaterThan(new Set((needsOf(LEVEL) ?? []).map((n) => n.look)).size);
    const open = standInsWhy(FIRST_LAND).get(STAND_IN) ?? [];
    for (const c of cases) expect(open, c).toContain(c);
  }, BODY_TEST_LIMIT_MS);

  it('AFTER THE TWO DOORS OF A BODY in the game\'s order (installBodies, installBig): no case of the level\'s bodies is open, nor the frozen item\'s; each has a painter in the register', () => {
    // `paint` as it names a line once its pack stands (src/world/index.ts l.432 to l.449): into the real register
    const paint = vi.spyOn(world, 'paint').mockImplementation((_pack, kind, look, form, painter) => { world.register(kind, look, form, painter); named.push([kind, look, form]); });
    vi.spyOn(world, 'frameInfo').mockImplementation(every as unknown as typeof world.frameInfo);
    expect(installBodies()).toBeGreaterThan(0);
    expect(installBig()).toBe(BODIES.length);
    expect(paint.mock.calls.length).toBeGreaterThan(BODIES.length);
    const open = standInsWhy(FIRST_LAND).get(STAND_IN) ?? [];
    expect(levelCases().filter((c) => open.includes(c))).toEqual([]);
    for (const n of needsOf(LEVEL) ?? []) {
      for (const [look, form] of casesOf('enemy', FIRST_LAND).filter(([l]) => l === n.look)) expect(world.lookFor('enemy', look, form), `${look} ${form}`).not.toBeNull();
    }
    expect(world.lookFor(FROZEN_ITEM.kind, FROZEN_ITEM.look, FROZEN_ITEM.form)).not.toBeNull();
  }, BODY_TEST_LIMIT_MS);
});
