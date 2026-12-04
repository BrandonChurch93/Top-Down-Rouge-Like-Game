// O850 (the lead's order of Dec 3, 2026): the two stand-ins the interface kit ends, `level.number` (the field's
// numbers) and `level.enemy.health` (an enemy's health mark), leave the list the scene gives through its door
// once the field's painters stand (src/world/marks/index.ts, installField: registered where the shared pack
// holds the kit's digits and the health mark's frames), and stay on it where they do not. The pack is the
// committed one (public/assets/common/pack.json), held with no picture at all.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ENEMY_FORMS, blankItem } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { FIRST_LAND, LAND_FLOORS, landCodeOf } from '../../../src/scenes/level/lands';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { DRAW_TABLE, casesOf, layItem, painterOf, standInIdsLeft, standInsWhy } from '../../../src/scenes/level/table';
import { parseLevelId } from '../../../src/sim/contract/index';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { installField } from '../../../src/world/marks/index';
import { fieldPictures } from '../../../src/world/marks/field';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, recorder, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;

/** The two ids, read from the rows of the table that lay them: nothing is named twice. */
const NUMBER_ID = DRAW_TABLE.number.standIns;
const HEALTH_ID = DRAW_TABLE.health.standIns;
const THE_TWO = [...HEALTH_ID, ...NUMBER_ID];
const COMMON: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
const LANDS = [undefined, FIRST_LAND, ...LAND_FLOORS.map((f) => f.land)];

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

/**
 * A test of this file reads the committed pack: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own).
 * No number of the game.
 */
const PACK_TEST_MS = 60_000;

describe('the list through the door, before and after the field\'s painters', () => {
  afterAll(() => {
    unregister('number', ANY, ANY);
    unregister('health', ANY, ANY);
    drop(COMMON);
  });

  it('each of the two is the one stand-in of its row, and a row of the scene\'s list', () => {
    expect(NUMBER_ID.length).toBe(1);
    expect(HEALTH_ID.length).toBe(1);
    for (const id of THE_TWO) expect(STAND_INS.some((s) => s.id === id), id).toBe(true);
  }, PACK_TEST_MS);

  it('with no pack held the painters are not registered and both stay on the list, in every land', () => {
    expect(fieldPictures()).toBe(false);
    expect(installField()).toBe(false);
    for (const land of LANDS) for (const id of THE_TWO) expect(standInIdsLeft(land).has(id), `${land} ${id}`).toBe(true);
  }, PACK_TEST_MS);

  it('with the committed pack held the painters stand and both have left, in every land; no other id moved', () => {
    const before = new Map(LANDS.map((land) => [land, standInIdsLeft(land)]));
    hold(COMMON);
    expect(fieldPictures()).toBe(true);
    expect(installField()).toBe(true);
    for (const land of LANDS) {
      const left = standInIdsLeft(land);
      for (const id of THE_TWO) expect(left.has(id), `${land} ${id}`).toBe(false);
      expect([...left].sort()).toEqual([...before.get(land)!].filter((id) => !THE_TWO.includes(id)).sort());
      const why = standInsWhy(land);
      for (const id of THE_TWO) expect(why.has(id), `${land} ${id}`).toBe(false);
    }
  }, PACK_TEST_MS);

  it('every case of the two rows has the painter, and the row lays its pictures, no shape of the stand-in', () => {
    for (const land of LANDS) {
      for (const kind of ['number', 'health'] as const) {
        const cases = casesOf(kind, land);
        expect(cases.length, `${land} ${kind}`).toBeGreaterThan(0);
        for (const [look, form] of cases) expect(lookFor(kind, look, form), `${land} ${kind} ${look}/${form}`).not.toBeNull();
      }
    }
    const [look, form] = casesOf('health', landCodeOf(parseLevelId(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.meta.start.level).land))[0]!;
    const items: DrawItem[] = [
      { ...blankItem(), kind: 'number', id: 1, size: 1, value: ENEMY_FORMS.length },
      { ...blankItem(), kind: 'health', id: 2, size: 1, value: 1, look, form },
    ];
    for (const it of items) {
      expect(painterOf(it), it.kind).not.toBeNull();
      const rec = recorder();
      layItem(it, rec.sink);
      expect(rec.parts.length, `${it.kind}: shapes of the stand-in`).toBe(0);
      expect(rec.pictures.length, `${it.kind}: pictures`).toBeGreaterThan(0);
    }
  }, PACK_TEST_MS);

  it('the scene\'s own door gives neither, and its list is the table\'s for the land of the level drawn', () => {
    const name = PHASE_1_WINDOWS[0];
    const dev = demoScene(aspectOf(name));
    const scene = new viewModule.LevelView();
    const px = windowPx(name);
    scene.resize(px.width, px.height);
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 0);
    const ids = scene.standIns().map((s) => s.id);
    for (const id of THE_TWO) expect(ids, id).not.toContain(id);
    const land = landCodeOf(parseLevelId(dev.state.meta.start.level).land);
    expect([...ids].sort()).toEqual([...standInIdsLeft(land)].sort());
    scene.destroy();
  }, PACK_TEST_MS);
});
