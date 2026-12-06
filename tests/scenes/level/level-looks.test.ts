// levelLooks, the bodies of a level as the scene lists them (src/scenes/level/level-looks.ts; the sheets'
// builder's ask of Dec 5, 2026, 1:22 PM MT: "keep levelLooks a plain reading of levelBodies (same bodies, same
// forms, nothing added by the scene), or tell me what it adds", so that the door and the ledger's table count
// one list). Held here against the director's own word for every level of the data, and against what the
// model says of a body of that level on its item. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { buildData, parseLevelId } from '../../../src/sim/contract/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { levelBodies } from '../../../src/sim/director/index';
import { demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { FURTHER_PICTURE, bodyLook, tougherFromLevel } from '../../../src/scenes/level/kinds';
import { levelLooks } from '../../../src/scenes/level/level-looks';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** A test that reads the data of every level. */
const PACK_LIMIT_MS = 60_000;

const data = buildData();
const LEVELS: LevelId[] = data.tables.levels.flatMap((land) => land.levels.map((l) => `LA${land.number}.${l.level}` as LevelId));

describe('levelLooks: a plain reading of the director\'s levelBodies', () => {
  it('every level: the same bodies in the same order with the same forms, each as its look; nothing added, nothing left out', () => {
    expect(LEVELS.length).toBeGreaterThan(0);
    for (const id of LEVELS) {
      const bodies = levelBodies(data, data.level(id));
      const looks = levelLooks(id);
      expect(bodies.length, id).toBeGreaterThan(0);
      expect(looks.map((l) => [l.look, l.form]), id).toEqual(bodies.map((b) => [bodyLook(b.body).id, b.form]));
      // The same at every asking, and with the data handed in.
      expect(levelLooks(id, data), id).toEqual(looks);
    }
  }, PACK_LIMIT_MS);

  it('the picture: the further one for a regular from the level tier2_from_level on, none said else', () => {
    let tougher = 0;
    let first = 0;
    for (const id of LEVELS) {
      const from = parseLevelId(id).level >= tougherFromLevel();
      for (const l of levelLooks(id)) {
        const further = from && l.form === 'regular';
        expect(l.picture, `${id} ${l.look} ${l.form}`).toBe(further ? FURTHER_PICTURE : undefined);
        if (further) tougher++;
        else first++;
      }
    }
    expect(tougher).toBeGreaterThan(0);
    expect(first).toBeGreaterThan(0);
  }, PACK_LIMIT_MS);

  it('says of a body what the model says on its item: the look, the form and the picture, on a level before the tougher tier and on one of it', () => {
    const before = LEVELS.find((id) => parseLevelId(id).level < tougherFromLevel())!;
    const after = LEVELS.find((id) => parseLevelId(id).land === parseLevelId(before).land && parseLevelId(id).level >= tougherFromLevel())!;
    for (const id of [before, after]) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      state.meta.start.level = id;
      state.enemies = [];
      state.hazards = [];
      const row = levelBodies(data, data.level(id)).find((b) => b.form === 'regular')!;
      const e = placeBody(state, { body: row.body, role: '', hpClass: 'Fodder', form: row.form }, state.view.x, state.view.y);
      const model = new SceneModel();
      model.tick(state, []);
      const item = model.list(state, 1).find((o) => o.kind === 'enemy' && o.id === e.id)!;
      const look = levelLooks(id).find((l) => l.look === item.look && l.form === item.form);
      expect(look, `${id} ${item.look} ${item.form}`).toBeDefined();
      expect(look!.picture, id).toBe(item.picture);
    }
  }, PACK_LIMIT_MS);
});
