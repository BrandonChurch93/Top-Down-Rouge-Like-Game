// EVERY LORD'S NAME INSIDE ITS PLATE, ON THE REAL LOOP (row O1373 of the keeper's list; see
// tests/ui/lord-name-in-plate.test.ts for the row's words and for the same reading of the carried files).
//
// WHAT IS RIDDEN: on each window of the showcase, at each Text size, the first fight of each land that the bar
// shows with a caption under it (src/ui/hud-top.ts `barKindOf`: a lord's), begun as the Ride's deed begins it
// (tests/app/fights-ride.test.ts) and stepped until the lord stands and his bar with him. The screen is then
// composed as the page composes it (tests/app/helpers.ts `composed`), and of the name on its plate are read: the
// name against the data's own (the land's `lord`), its lines, the share it is drawn at, its first and last ink
// against the plate's inner rims (tests/ui/name-ink.ts), the plate inside the window, the size against the floor.
// No name, level, size, part or key is typed here.
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import { levelId } from '../../src/sim/contract/index';
import { pctOf } from '../../src/ui/chest-extras';
import { barKindOf, barMomentsOf } from '../../src/ui/hud-top';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { clearOf, nameDrawn, nameOf, type NameDrawn } from '../ui/name-ink';
import { WINDOWS, RIDES_REAL_LOOP_MS } from './hand-head';
import { composed, layoutFile, makeCore } from './helpers';

/** The test's own patience, not a number of the game: the most steps a lord is waited for (tests/app/fights-ride.test.ts). */
const PATIENCE_STEPS = 200_000;
/** What two drawn places may differ by, in px: a sum's rounding, far under a pixel (tests/ui/boss-name-wide.test.ts). */
const SUM_PX = 0.01;
/** The kind of bar a lord's fight shows: the one with a caption under it. */
const LORDS_BAR = 'captioned';
const FLOORS = rules.shapes as unknown as Record<string, { text_min: number }>;

interface Seen extends NameDrawn { window: string; scale: number; land: number; lord: string; screen: string; family: string; widthPx: number }
const seen: Seen[] = [];
const lands: number[] = [];

beforeAll(async () => {
  await widths();
  for (const window of WINDOWS) for (const scale of textScales()) {
    for (const land of makeCore(window).data.tables.levels) {
      if (land.lord?.name === undefined) continue;
      const core = makeCore(window);
      core.setTextSize(pctOf(scale));
      const found = land.levels.map((row) => levelId({ land: land.number, level: row.level }))
        .map((level) => ({ level, at: core.data.level(level).fights.findIndex((fight) => barKindOf(fight) === LORDS_BAR) })).find((f) => f.at >= 0);
      if (found === undefined) throw new Error(`Land ${land.number} names the lord "${land.lord.name}" and no level of it holds his fight.`);
      if (!lands.includes(land.number)) lands.push(land.number);
      core.rideAt(found.level, true);
      core.state()!.due.bossWarning = found.at;
      const stands = (): boolean => { const boss = core.state()!.boss; return boss !== null && boss.stage !== 'warning'; };
      for (let n = 0; n < PATIENCE_STEPS && !stands(); n++) if (!core.step()) break;
      const screen = core.screen();
      const lay = core.layout();
      const word = nameOf(layoutFile(screen.id, screen.moment ?? screen.id, lay.family, scale))?.word;
      const drawn = word === undefined ? null : nameDrawn(composed(core).items, word);
      if (drawn === null) throw new Error(`${window}, Text ${pctOf(scale)}, land ${land.number}: ${screen.id}/${screen.moment} draws no name on a name's plate.`);
      seen.push({ ...drawn, window, scale, land: land.number, lord: land.lord.name, screen: `${screen.id}/${screen.moment}`, family: lay.family, widthPx: lay.widthPx });
    }
  }
}, RIDES_REAL_LOOP_MS);

describe('every lord\'s name stands inside its plate over his own fight, ridden on the real loop', () => {
  it('each land\'s lord is met on each window at each Text size, under his living bar, by the name the data gives him', () => {
    expect(lands.length).toBeGreaterThan(1);
    expect(seen.length).toBe(WINDOWS.length * textScales().length * lands.length);
    const [living] = barMomentsOf(LORDS_BAR);
    expect(seen.filter((s) => !s.screen.endsWith(`/${living}`)).map((s) => `${s.window} land ${s.land}: ${s.screen}`)).toEqual([]);
    expect(seen.filter((s) => s.name !== s.lord).map((s) => `${s.window} land ${s.land}: "${s.name}" for "${s.lord}"`)).toEqual([]);
  }, RIDES_REAL_LOOP_MS);

  it('no letter of a lord\'s name stands past the inner rims of its plate; none is squeezed; the plate stands whole in the window', () => {
    const worst = seen.reduce((a, b) => (clearOf(b) < clearOf(a) ? b : a));
    console.log(`lord-name-live: ${seen.length} names met (${lands.length} lords, ${WINDOWS.length} windows, ${textScales().length} Text sizes); the least room to an inner rim: ${clearOf(worst).toFixed(1)} px, ${worst.lord} on ${worst.window}; on more than one line: ${seen.filter((s) => s.lines > 1).length}`);
    const off = seen.filter((s) => clearOf(s) < -SUM_PX || s.fit < 1 || s.plate.x < 0 || s.plate.x + s.plate.width > s.widthPx)
      .map((s) => `${s.window} Text ${pctOf(s.scale)} ${s.lord}: ink ${s.inkLeft.toFixed(1)} to ${s.inkRight.toFixed(1)}, rims ${s.rimLeft.toFixed(1)} and ${s.rimRight.toFixed(1)}, the plate ${s.plate.x} to ${s.plate.x + s.plate.width} of ${s.widthPx}, drawn at ${s.fit.toFixed(3)} of its size`);
    expect(off).toEqual([]);
  }, RIDES_REAL_LOOP_MS);

  it('no lord\'s name is drawn under the floor of text of its window', () => {
    const off = seen.filter((s) => s.drawnPx < FLOORS[s.family]!.text_min * s.unit - SUM_PX).map((s) => `${s.window} Text ${pctOf(s.scale)} ${s.lord}: ${s.drawnPx} px, the floor ${FLOORS[s.family]!.text_min * s.unit}`);
    expect(off).toEqual([]);
  }, RIDES_REAL_LOOP_MS);
});
