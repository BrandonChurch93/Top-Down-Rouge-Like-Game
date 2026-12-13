// THE PAGE'S OWN LIST OF THE SCREENS' STAND-INS SAYS WHAT IS DRAWN (the keeper of the look sample's finding of
// Dec 9, 2026, 2:19 PM MT, MEASURED by him at main 988badfc: "the page's own list of the screens' stand-ins
// (standIns().screens of src/app/game.ts) names ui.face, ui.chest-lines, app.land-parts, ui.marks and ui.kit with
// no condition; ui.kit says every part of the kit is a face drawn by code and every icon but Pause a ring, while
// the stills of main show the kit's pictures. The list lags the build ... a row leaves when what it names is no
// longer drawn").
//
// The list is made in one pure place (src/app/screen-stand-ins.ts) from what the page holds: the kit's register,
// the door of the lands, the modules. A row stands where what it names is drawn and nowhere else:
//   ui.face         where the register holds no face of its own (the committed kit holds one);
//   ui.kit          where the register holds no part (no kit in the build);
//   (the parts the register draws by code, its `by_code` rows, are no stand-in: each is the kit's ruled way,
//   "by code (G22 way 5)" in the row's own word, so no row names them);
//   ui.chest-lines  GONE: a chest's row brings the lines of its rank (src/ui/binders/chest.ts `bodyLines`,
//                   tests/ui/binders/chest-lines.test.ts);
//   app.land-parts  where the door of the lands names no count (the real door names one, src/world/index.ts);
//   ui.marks        as before: the two marks are drawn by code (src/ui/compose.ts CODE_MARKS);
//   app.xp, world.pack, ui.kit.file as before, by the facts given.
// No number of the game and no word of it is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import type { SceneStandIn } from '../../src/contracts/level-scene';
import { COMMITTED } from '../../src/ui/kit-register';
import { CODE_MARKS } from '../../src/ui/compose';

/** What the list is made from (src/app/screen-stand-ins.ts `ScreenFacts`), said again so the test compiles red. */
interface Facts { faced: boolean; parts: number; counts: boolean; standInCards: boolean; packs: readonly SceneStandIn[]; kitFaults: readonly string[]; face: string; marks: readonly string[] }
const PLACE = '../../src/app/screen-stand-ins';
const made = async (facts: Facts): Promise<readonly SceneStandIn[]> => {
  const mod = (await import(/* @vite-ignore */ PLACE).catch(() => ({}))) as { screenStandIns?(facts: Facts): readonly SceneStandIn[] };
  expect(mod.screenStandIns, 'src/app/screen-stand-ins.ts exports screenStandIns').toBeTypeOf('function');
  return mod.screenStandIns!(facts);
};
const register = COMMITTED;
const NONE = [].length;
const FACE = 'serif-of-the-test';
const marks = Object.values(CODE_MARKS);
/** The build as it stands: the committed kit, the real door, the real modules, nothing failed. */
const BUILD: Facts = { faced: register.fonts.display !== undefined, parts: Object.keys(register.parts).length, counts: true, standInCards: false, packs: [], kitFaults: [], face: FACE, marks };
/** A build with no kit, a door that counts nothing and the stub's cards. */
const BARE: Facts = { faced: false, parts: NONE, counts: false, standInCards: true, packs: [], kitFaults: [], face: FACE, marks };
const ids = (rows: readonly SceneStandIn[]): string[] => rows.map((row) => row.id);

describe('the page\'s list of the screens\' stand-ins says what is drawn', () => {
  it('the committed kit holds a face and parts', () => {
    expect(BUILD.faced).toBe(true);
    expect(BUILD.parts).toBeGreaterThan(NONE);
  });

  it('on the build as it stands: no word of a browser\'s own face, no kit of faces by code, no chest without its lines, no land of one part; the marks by code stand alone', async () => {
    const rows = await made(BUILD);
    expect(ids(rows)).toEqual(['ui.marks']);
    for (const mark of marks) expect(rows.find((row) => row.id === 'ui.marks')!.what, mark).toContain(mark);
    for (const row of rows) { expect(row.what.length, row.id).toBeGreaterThan(NONE); expect(row.endsWhen.length, row.id).toBeGreaterThan(NONE); }
  });

  it('a build with no kit, a door that names no count and the stub\'s cards says each: the face (by its name), the experience, the land\'s one part, the marks, the kit', async () => {
    const rows = await made(BARE);
    expect(ids(rows)).toEqual(['ui.face', 'app.xp', 'app.land-parts', 'ui.marks', 'ui.kit']);
    expect(rows.find((row) => row.id === 'ui.face')!.what).toContain(FACE);
  });

  it('no list names the chest\'s lines: a chest\'s row brings them', async () => {
    for (const facts of [BUILD, BARE]) expect(ids(await made(facts))).not.toContain('ui.chest-lines');
  });

  it('a pack that failed and a file of the kit that failed are each a row, the packs after the experience and the files before the marks, as before', async () => {
    const pack: SceneStandIn = { id: 'world.pack', what: 'a pack of the test', endsWhen: 'the pack loads' };
    const address = 'kit/a-file-of-the-test.webp';
    const rows = await made({ ...BARE, packs: [pack], kitFaults: [address] });
    expect(ids(rows)).toEqual(['ui.face', 'app.xp', 'world.pack', 'app.land-parts', 'ui.kit.file', 'ui.marks', 'ui.kit']);
    expect(rows[ids(rows).indexOf('world.pack')]).toEqual(pack);
    expect(rows.find((row) => row.id === 'ui.kit.file')!.what).toContain(address);
  });

  it('each fact moves its own row alone', async () => {
    const base = ids(await made(BUILD));
    expect(ids(await made({ ...BUILD, faced: false }))).toEqual(['ui.face', ...base]);
    expect(ids(await made({ ...BUILD, counts: false }))).toEqual(['app.land-parts', ...base]);
    expect(ids(await made({ ...BUILD, standInCards: true }))).toEqual(['app.xp', ...base]);
    expect(ids(await made({ ...BUILD, parts: NONE }))).toEqual([...base, 'ui.kit']);
  });
});
