// levelLooks, the bodies of a level as the scene lists them (src/scenes/level/level-looks.ts; the sheets'
// builder's ask of Dec 5, 2026, 1:22 PM MT: "keep levelLooks a plain reading of levelBodies (same bodies, same
// forms, nothing added by the scene), or tell me what it adds", so that the door and the ledger's table count
// one list). Held here against the director's own word for every level of the data, and against what the
// model says of a body of that level on its item. No number of the game is typed.
// THE PICTURE (the lead's order of Dec 7, 2026, 9:40 AM MT, and his yes of 9:44 AM MT: "level-looks.ts is
// yours, both rows of a regular listed from the tougher level on ...; his lists of the packs and yours must
// name the same rows, and one test of yours holds that"): a body says its picture by its own word and plain
// and tougher regulars stand on one field from that level on, so a regular is listed there as the first
// picture AND as the further one, and the sheets' own list of the level (src/world/sheets/levels.ts, needsOf)
// names the same.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildData, parseLevelId } from '../../../src/sim/contract/index';
import type { Enemy, LevelId } from '../../../src/sim/contract/index';
import { levelBodies } from '../../../src/sim/director/index';
import { demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { FIRST_PICTURE, FURTHER_PICTURE, bodyLook, tougherFromLevel } from '../../../src/scenes/level/kinds';
import { levelLooks } from '../../../src/scenes/level/level-looks';
import { SceneModel } from '../../../src/scenes/level/model';
import { needsOf } from '../../../src/world/sheets/levels';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** A test that reads the data of every level. */
const PACK_LIMIT_MS = 60_000;

/** The form whose bodies can be of the tougher tier (model.ts, pictureOf). */
const REGULAR = 'regular';
/** Plain and tougher, the two words a body can be born with. */
const WORDS = [false, true] as const;
/** The body's own word of its tier, as the rules lay it at its spawn (Enemy.tougher: true, or absent = plain). */
function bear(e: Enemy, tougher: boolean): void {
  // STAND-IN CAST until the contract's word is under this branch (the contract builder's rev of Dec 7, 2026).
  const body = e as Enemy & { tougher?: true };
  if (tougher) body.tougher = true;
  else delete body.tougher;
}

const data = buildData();
const LEVELS: LevelId[] = data.tables.levels.flatMap((land) => land.levels.map((l) => `LA${land.number}.${l.level}` as LevelId));

describe('levelLooks: a plain reading of the director\'s levelBodies', () => {
  it('every level: the same bodies in the same order with the same forms, each as its look; no body added, none left out; a regular of a level of the tougher tier twice, side by side', () => {
    expect(LEVELS.length).toBeGreaterThan(0);
    for (const id of LEVELS) {
      const bodies = levelBodies(data, data.level(id));
      const looks = levelLooks(id);
      expect(bodies.length, id).toBeGreaterThan(0);
      const twice = parseLevelId(id).level >= tougherFromLevel();
      const rows = bodies.flatMap((b) => { const row = [bodyLook(b.body).id, b.form]; return twice && b.form === REGULAR ? [row, row] : [row]; });
      expect(looks.map((l) => [l.look, l.form]), id).toEqual(rows);
      // The same at every asking, and with the data handed in.
      expect(levelLooks(id, data), id).toEqual(looks);
    }
  }, PACK_LIMIT_MS);

  it('the picture: a regular from the level tier2_from_level on is listed as the first picture and then as the further one; under that level, and every other body on every level, none said', () => {
    let both = 0;
    let first = 0;
    for (const id of LEVELS) {
      const from = parseLevelId(id).level >= tougherFromLevel();
      const looks = levelLooks(id);
      const seen = new Set<string>();
      for (let k = 0; k < looks.length; k++) {
        const l = looks[k]!;
        const what = `${id} ${l.look} ${l.form}`;
        if (!(from && l.form === REGULAR)) {
          expect(l.picture, what).toBeUndefined();
          first++;
          continue;
        }
        // The two rows of one regular lie together: the first picture (none said), then the further.
        if (seen.has(l.look)) continue;
        seen.add(l.look);
        const next = looks[k + 1];
        expect(l.picture, what).toBeUndefined();
        expect(next, what).toBeDefined();
        expect([next!.look, next!.form, next!.picture], what).toEqual([l.look, l.form, FURTHER_PICTURE]);
        expect(looks.filter((o) => o.look === l.look && o.form === l.form).length, what).toBe(WORDS.length);
        both++;
      }
    }
    expect(both).toBeGreaterThan(0);
    expect(first).toBeGreaterThan(0);
  }, PACK_LIMIT_MS);

  it('says of a body what the model says on its item: the look, the form and the picture; a body born plain on a level before the tougher tier and on one of it, a body born tougher on one of it', () => {
    const before = LEVELS.find((id) => parseLevelId(id).level < tougherFromLevel())!;
    const after = LEVELS.find((id) => parseLevelId(id).land === parseLevelId(before).land && parseLevelId(id).level >= tougherFromLevel())!;
    const said: (number | undefined)[] = [];
    for (const [id, tougher] of [[before, false], [after, false], [after, true]] as const) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
      state.meta.start.level = id;
      state.enemies = [];
      state.hazards = [];
      const row = levelBodies(data, data.level(id)).find((b) => b.form === REGULAR)!;
      const e = placeBody(state, { body: row.body, role: '', hpClass: 'Fodder', form: row.form }, state.view.x, state.view.y);
      bear(e, tougher);
      const model = new SceneModel();
      model.tick(state, []);
      const item = model.list(state, 1).find((o) => o.kind === 'enemy' && o.id === e.id)!;
      const rows = levelLooks(id).filter((l) => l.look === item.look && l.form === item.form && l.picture === item.picture);
      expect(rows.length, `${id} ${item.look} ${item.form} picture ${item.picture}`).toBe(1);
      said.push(item.picture);
    }
    // The three were the three cases: none said twice, then the further one.
    expect(said).toEqual([undefined, undefined, FURTHER_PICTURE]);
    // Under the tier's level the rules bear no tougher regular, and the list names no further picture there.
    expect(levelLooks(before).some((l) => l.picture !== undefined)).toBe(false);
  }, PACK_LIMIT_MS);

  it('the sheets\' own list of a level names the same rows of its regulars: every regular the scene lists, in the pictures the scene lists it in, no more and no fewer', () => {
    let held = 0;
    for (const id of LEVELS) {
      const needs = needsOf(id);
      expect(needs, id).not.toBeNull();
      const looks = levelLooks(id).filter((l) => l.form === REGULAR);
      for (const look of new Set(looks.map((l) => l.look))) {
        const mine = looks.filter((l) => l.look === look).map((l) => l.picture ?? FIRST_PICTURE).sort();
        const his = needs!.filter((n) => n.look === look && n.form === REGULAR).map((n) => n.picture ?? FIRST_PICTURE).sort();
        expect(his, `${id} ${look}: the pictures of the sheets' list beside the scene's`).toEqual(mine);
        held++;
      }
    }
    expect(held).toBeGreaterThan(LEVELS.length);
  }, PACK_LIMIT_MS);
});
