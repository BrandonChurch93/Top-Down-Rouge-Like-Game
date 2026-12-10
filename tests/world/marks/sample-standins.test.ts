// THE LOOK SAMPLE (the lead's mail mp29 of Dec 9, 2026, 1:51 PM MT: "FOR EACH ID THAT IS YOURS: if a player of
// level 1 still meets a stand-in, build it before any other row; if it is painted already and the register
// lags, strike it from its stand-in list with the proof (the test or the still)"). The register names three
// stand-ins of unit `sample` whose rows are the marks' whole: `level.hazard`, `level.warning`, `level.arena`.
// This is the proof that a player of the look sample's level meets none of the three: with the marks' rows
// named as the app names them at boot (src/world/index.ts, install: installMarks, before any pack is asked
// for; the marks are code and need no pack, paint.ts l.1 to l.3), every case each of the three can be laid for
// has a painter, the scene lays no part of the row's stand-in, and the three have left the list the scene
// gives through its door. THE RED CONTROL is the first test: with no row named, all three stand on the list
// and the stand-in lays its own parts.
// It also holds what is NOT the marks': `level.ring` (the rings of a pickup, a gem, a heal, a level, a chest,
// a revive and the dusts: the effects', index.ts, MARK_ROWS) and `level.elite.going` (the marks' gold cue and
// the bodies' elites share it) stay on the list after the marks' install.
// It says who lays a part, not that a look is finished (the guard of the same mail).
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { HAZARD_SHAPES, WARNING_NEUTRAL, WARNING_SOLID, blankItem } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { FIRST_LAND, landCodeOf } from '../../../src/scenes/level/lands';
import { DRAW_TABLE, layItem, painterOf, standInCases, standInIdsLeft, standInsWhy } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { parseLevelId } from '../../../src/sim/contract/index';
import { ANY, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks, painterFaults } from '../../../src/world/marks/index';
import { fieldPictures } from '../../../src/world/marks/field';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from '../../scenes/level/run';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;

/** The look sample's level (the lead's mail: "Borderland Keep level 1"), by the data's own name of it. */
const SAMPLE_LEVEL = 'LA1.1';
/** The three rows that are the marks' whole, and the stand-in of each, read from the table: nothing is named twice. */
const KINDS = ['hazard', 'warning', 'arena'] as const satisfies readonly ItemKind[];
const THE_THREE = KINDS.flatMap((kind) => [...DRAW_TABLE[kind].standIns]);
/** The stand-ins of the row `ring`: the first the rings' own, the second the cue of an elite's going. */
const [RING_ID, GOING_ID] = DRAW_TABLE.ring.standIns;
/** Where the list is asked: the sample's level, its land whole, and any land. */
const WHERE = [SAMPLE_LEVEL, FIRST_LAND, undefined] as const;

/**
 * A thing of a case, with a size to be laid at: the test's own numbers, none of the game. The mark of a
 * hazard with an effect carries its shape beside its look (kinds.ts, WARNING_SOLID, WARNING_NEUTRAL), as
 * the scene lists it: the first of the shapes here.
 */
function thing(kind: ItemKind, look: string, form: string): DrawItem {
  const shape = look === WARNING_SOLID || look === WARNING_NEUTRAL ? HAZARD_SHAPES[0] : undefined;
  return { ...blankItem(), kind, id: 9, look, form, x: 2, y: 1, x2: 4, y2: 2, size: 2, size2: 1, angle: 0.5, arc: 1, t: 0.5, shape };
}

/** A sink that counts what is laid. */
function counter(): { sink: PictureSink; laid: () => number } {
  let n = 0;
  const sink = { add: () => { n += 1; }, picture: () => { n += 1; }, now: 1, pointL: 1 / 80 } as unknown as PictureSink;
  return { sink, laid: () => n };
}

function marksOff(): void {
  for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
}

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
  marksOff();
});
afterEach(marksOff);
afterAll(() => { vi.unstubAllGlobals(); });

describe('the look sample: the three stand-ins whose rows are the marks\'', () => {
  it('names the sample\'s level as the data does, each of the three once, and each with a case to be laid for there', () => {
    const ref = parseLevelId(SAMPLE_LEVEL);
    expect([ref.land, ref.level]).toEqual([1, 1]);
    expect(landCodeOf(ref.land)).toBe(FIRST_LAND);
    expect(THE_THREE).toEqual(['level.hazard', 'level.warning', 'level.arena']);
    for (const at of WHERE) for (const id of THE_THREE) expect(standInCases(at).get(id)!.length, `${at} ${id}`).toBeGreaterThan(0);
  });

  it('RED CONTROL: with no row of the marks named, all three stand on the list and the stand-in lays its own parts', () => {
    for (const at of WHERE) for (const id of THE_THREE) expect(standInIdsLeft(at).has(id), `${at} ${id}`).toBe(true);
    for (const id of THE_THREE) {
      let parts = 0;
      for (const [kind, look, form] of standInCases(SAMPLE_LEVEL).get(id)!) {
        const it = thing(kind, look, form);
        expect(painterOf(it), `${kind} ${look}/${form}`).toBeNull();
        const got = counter();
        expect(layItem(it, got.sink), `${kind} ${look}/${form}`).toBe(false);
        parts += got.laid();
      }
      expect(parts, `${id}: the stand-in's parts`).toBeGreaterThan(0);
    }
  });

  it('with the marks\' rows named as at boot and no pack held: every case of the three has a painter, the stand-in lays no part, and exactly the three have left the list', () => {
    const before = WHERE.map((at) => standInIdsLeft(at));
    expect(fieldPictures(), 'no pack is held').toBe(false);
    const faults = painterFaults().length;
    expect(installMarks()).toBe(MARK_ROWS.length);
    for (const id of THE_THREE) {
      for (const [kind, look, form] of standInCases(SAMPLE_LEVEL).get(id)!) {
        const it = thing(kind, look, form);
        const said = `${id}: ${kind} ${look}/${form}`;
        expect(painterOf(it), said).not.toBeNull();
        // What is laid while the painter is at work is the painter's (table.ts, layItem, `painting`); what is
        // laid outside it would be a stand-in's.
        const got = counter();
        let atStart = -1;
        let atEnd = -1;
        expect(layItem(it, got.sink, (on) => { if (on) atStart = got.laid(); else atEnd = got.laid(); }), said).toBe(true);
        expect([atStart, atEnd], `${said}: nothing before the painter and nothing after it`).toEqual([0, got.laid()]);
      }
    }
    // No painter threw on the way: what was laid is the marks' own, not the plain rim of a caught throw.
    expect(painterFaults().length).toBe(faults);
    WHERE.forEach((at, i) => {
      const after = standInIdsLeft(at);
      expect([...before[i]!].filter((id) => !after.has(id)).sort(), String(at)).toEqual([...THE_THREE].sort());
      const why = standInsWhy(at);
      for (const id of THE_THREE) expect(why.has(id), `${at} ${id}`).toBe(false);
    });
  });

  it('the scene says so through its door: its own list of the level in hand holds none of the three once the marks are named, and all three before', () => {
    const lists = [false, true].map((named) => {
      if (named) installMarks();
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      const scene = new viewModule.LevelView();
      const px = windowPx(PHASE_1_WINDOWS[0]);
      scene.resize(px.width, px.height);
      scene.tick(dev.state, dev.events);
      scene.draw(dev.state, 0);
      expect(String(dev.state.meta.start.level)).toBe(SAMPLE_LEVEL);
      return scene.standIns().map((s) => s.id);
    });
    for (const id of THE_THREE) expect(lists[0], `${id} before`).toContain(id);
    for (const id of THE_THREE) expect(lists[1], `${id} after`).not.toContain(id);
    expect(lists[0]!.filter((id) => !lists[1]!.includes(id)).sort()).toEqual([...THE_THREE].sort());
  });

  it('what is not the marks\' stays: the rings\' stand-in keeps every case, and the going\'s keeps the bodies\' alone', () => {
    installMarks();
    for (const at of WHERE) {
      const why = standInsWhy(at);
      // The rings of a pickup, a gem, a heal, a level, a chest, a revive and the dusts: none is a row of the marks.
      expect(why.get(RING_ID!)!.length, `${at} ${RING_ID}`).toBe(standInCases(at).get(RING_ID!)!.length);
      // The cue of an elite's going and coming is the marks' and is answered: what is left open is a body's.
      for (const line of why.get(GOING_ID!) ?? []) expect(line.startsWith('ring '), `${at} ${line}`).toBe(false);
    }
    expect(standInCases(SAMPLE_LEVEL).get(GOING_ID!)!.some(([kind]) => kind === 'ring')).toBe(true);
  });
});
