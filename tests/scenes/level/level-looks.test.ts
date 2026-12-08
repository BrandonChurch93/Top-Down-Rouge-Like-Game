// levelLooks, the bodies of a level as the scene lists them (src/scenes/level/level-looks.ts; the sheets'
// builder's ask of Dec 5, 2026, 1:22 PM MT: "keep levelLooks a plain reading of levelBodies (same bodies, same
// forms, nothing added by the scene), or tell me what it adds", so that the door and the ledger's table count
// one list). Held here against the director's own word for every level of the data, and against what the
// model says of a body of that level on its item. No number of the game is typed.
// WHAT IT ADDS, since Dec 7, 2026 (the lead's ruling of 3:07 PM MT, "each row of the form regular is said
// twice, the first picture then the further; nothing else changes"): on a level from tier2_from_level on a
// plain regular and a tougher one of the same body come on one field (Enemy.tougher, the word of each body),
// so the list says both pictures of it there. Before it the list said the further picture alone.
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
  it('every level: the same bodies in the same order with the same forms, each as its look; nothing left out, and one thing added: a regular of a level of the tougher tier is said twice', () => {
    expect(LEVELS.length).toBeGreaterThan(0);
    let twice = 0;
    for (const id of LEVELS) {
      const bodies = levelBodies(data, data.level(id));
      const looks = levelLooks(id);
      expect(bodies.length, id).toBeGreaterThan(0);
      const tier = parseLevelId(id).level >= tougherFromLevel();
      // Each row of the director once; a regular of the tier a second time, right after its first.
      const want = bodies.flatMap((b) => {
        const row = [bodyLook(b.body).id, b.form];
        if (!(tier && b.form === 'regular')) return [row];
        twice++;
        return [row, row];
      });
      expect(looks.map((l) => [l.look, l.form]), id).toEqual(want);
      // The same at every asking, and with the data handed in.
      expect(levelLooks(id, data), id).toEqual(looks);
    }
    expect(twice).toBeGreaterThan(0);
  }, PACK_LIMIT_MS);

  it('the picture: none said on any row but the second saying of a regular of the tougher tier, which says the further one (plain and tougher bodies of one look come on one field there)', () => {
    let further = 0;
    let first = 0;
    for (const id of LEVELS) {
      const tier = parseLevelId(id).level >= tougherFromLevel();
      const looks = levelLooks(id);
      looks.forEach((l, k) => {
        const before = looks[k - 1];
        const second = tier && l.form === 'regular' && before !== undefined && before.look === l.look && before.form === l.form && before.picture === undefined;
        expect(l.picture, `${id} ${l.look} ${l.form} row ${k}`).toBe(second ? FURTHER_PICTURE : undefined);
        if (second) further++;
        else first++;
      });
      // Under the tier no row says a further picture; in it every regular says both.
      const regulars = looks.filter((l) => l.form === 'regular');
      expect(regulars.filter((l) => l.picture === FURTHER_PICTURE).length, id).toBe(tier ? regulars.length / 2 : 0);
    }
    expect(further).toBeGreaterThan(0);
    expect(first).toBeGreaterThan(0);
  }, PACK_LIMIT_MS);

  it('says of a body what the model says on its item: the look, the form and the picture; a plain regular on a level before the tougher tier and on one of it, and one that carries the word on a level of it', () => {
    const before = LEVELS.find((id) => parseLevelId(id).level < tougherFromLevel())!;
    const after = LEVELS.find((id) => parseLevelId(id).land === parseLevelId(before).land && parseLevelId(id).level >= tougherFromLevel())!;
    const cases: { id: LevelId; word: boolean }[] = [{ id: before, word: false }, { id: after, word: false }, { id: after, word: true }];
    for (const { id, word } of cases) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      state.meta.start.level = id;
      state.enemies = [];
      state.hazards = [];
      const row = levelBodies(data, data.level(id)).find((b) => b.form === 'regular')!;
      const e = placeBody(state, { body: row.body, role: '', hpClass: 'Fodder', form: row.form }, state.view.x, state.view.y, word ? { tougher: true } : {});
      const model = new SceneModel();
      model.tick(state, []);
      const item = model.list(state, 1).find((o) => o.kind === 'enemy' && o.id === e.id)!;
      expect(item.picture, `${id} ${word ? 'with the word' : 'plain'}`).toBe(word ? FURTHER_PICTURE : undefined);
      const look = levelLooks(id).find((l) => l.look === item.look && l.form === item.form && l.picture === item.picture);
      expect(look, `${id} ${item.look} ${item.form} ${String(item.picture)}`).toBeDefined();
    }
  }, PACK_LIMIT_MS);
});
