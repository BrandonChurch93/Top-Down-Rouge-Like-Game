// A DEFEAT INSIDE A LORD'S RING NAMES THE LORD AND HIS PHASE, AND HIS BAR WEARS ITS PHASE MARKS (OWED O1789,
// `run.defeat.ring_heading_lord`, one of its five; the plan's table of cases, J25).
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.105 (G7): "On a terminal loss while inside a formed boss or
// lord ring, store the fight identity, remaining health and maximum health ... Defeat shows that name and exact
// remaining health bar, with phase marks if it was a lord." l.231 (J25): "First Defeat shows the name and bar
// at 22% with phase marks". game-plan/GAME-PLAN-text.md l.324, l.325: `run.defeat.ring_heading` is `{boss}`,
// "Boss whose ring the knight fell in"; `run.defeat.ring_heading_lord` is `{boss}, Phase {phase} of {phases}`,
// "Lord, with its phase marks on the bar". game-plan/SCREENS-run.md l.870: "boss or lord name plus its health
// bar as it stood at defeat, with both phase notches (`2/3` and `1/3`) and phase reached for a lord
// (`Castellan Vane, Phase 2 of 3`, `62%` left ...)".
//
// ON MAIN (c8fa7029), MEASURED in the window `wide`: the Defeat inside a lord's ring (moment defeat_boss_ring)
// draws the lord's name alone, as a boss's (src/ui/binders/results.ts fills `run.defeat.ring_heading` for both),
// and its shapes are, box for box, those of the Defeat inside a boss's ring with the same share left.
//
// THE BED is the one of tests/app/lord-best-kept.test.ts: a ride of the first land's lord's level on a quiet
// field, the fight of the level's row laid by hand with its ring locked about the knight and its body out of
// reach. Laid here as the lords' own module lays a fight (src/sim/boss/lords/frame.ts): the fight's card is the
// lord's own name, and the contract's `phase` and `phases` are written (src/sim/contract/types.ts, B1: "the
// phase the fight is in, from 1, and how many it has"). The health left stands in the MIDDLE of the phase's
// band between the plan's gates (src/sim/boss/lords/numbers.ts `gateHealth`), so a build that reads the phase
// from the fight and one that reads it from the health left say the same. No break is laid, and no gate's edge.
// The knight then falls with no revive (tests/app/helpers.ts `toDefeat`).
//
// WHAT IS HELD: the words drawn (the plan's own row of the text, filled); and, A PICK OF MINE, that the picture
// of the lord's Defeat is not, shape for shape, the picture of a boss's with the same share left: the plan asks
// marks on the bar "if it was a lord", and how the kit draws a mark (a shape of its own, another piece of the
// bar) is not known to me, so the case holds only that the lord's bar is drawn another way than a boss's. WHERE
// the marks stand (the gates' shares) is NOT HELD HERE; it is the builder's test once the form stands. UNDO of
// the pick: drop the one case named "wears its phase marks".
// No number of the game is typed: the phases and the gates are the data's, the names the catalogue's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import { gateHealth, lordSection } from '../../src/sim/boss/lords/numbers';
import { buildData, levelId } from '../../src/sim/contract/data';
import { addEnemy } from '../../src/sim/contract/state';
import type { State } from '../../src/sim/contract/index';
import { receiptOf } from '../../src/sim/field/index';
import { LANDS } from '../../src/ui/binders/world_map';
import { nameOf, words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { composed, quietField, SEED, toDefeat, windowOf } from './helpers';

const HEADING = 'run.defeat.ring_heading';
const HEADING_LORD = 'run.defeat.ring_heading_lord';
const DEFEAT = 'defeat';
const WHOLE = 1;

const DATA = buildData();
/** The first land, the level of it whose row names the lord, and the place of his fight in that row. */
const LAND = LANDS[0]!;
const LEVELS = LAND.levels.map((l) => levelId({ land: LAND.number, level: l.level }));
const LORD_LEVEL = LEVELS.find((id) => DATA.level(id).fights.some((f) => f.row.lord === true))!;
const LORD_FIGHT = DATA.level(LORD_LEVEL).fights.findIndex((f) => f.row.lord === true);
/** A level of the same land whose first fight is a boss's, no lord's. */
const BOSS_LEVEL = LEVELS.find((id) => DATA.level(id).fights.length > 0 && DATA.level(id).fights[0]!.row.lord !== true)!;
const LORD = lordSection(DATA, LAND.number).name;
/** How many phases a lord's fight has, and the share of his health each phase ends at, the last at none. */
const PHASES = settingNumber('lord_phases');
const ENDS = Array.from({ length: PHASES }, (_, n) => gateHealth(WHOLE, n + 1, PHASES));
/** A share of his health in the middle of a phase's band: under the gate before it, over its own. */
const within = (phase: number): number => ((ENDS[phase - 2] ?? WHOLE) + ENDS[phase - 1]!) / 2;

/** A page on an empty store, its field quiet. */
async function page(window: string): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  return createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
}
/**
 * A ride of a level, one step in, a fight of its row laid by hand with `share` of its health left, its ring
 * locked about the knight; then the knight's fall. `lord`: the phase his fight is in, written as the lords'
 * module writes it. Returns the state the ride left.
 */
function fallenIn(core: Core, level: string, index: number, share: number, lord?: { phase: number }): State {
  core.rideAt(level);
  core.step();
  const state = core.state()!;
  const fight = DATA.level(state.meta.start.level).fights[index]!;
  const card = lord === undefined ? fight.card : LORD;
  const maxHp = settingNumber('knight_health');
  const at = { x: state.rider.pos.x + state.view.w, y: state.rider.pos.y };
  const body = addEnemy(state, {
    body: fight.card, role: 'Boss', hpClass: lord === undefined ? 'Boss' : 'Lord', form: 'boss', owner: 'boss', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius: 0, hurtRadius: 0, hp: maxHp * share, maxHp, spawnTick: state.clock.tick, onScreenTick: state.clock.tick,
    targetable: false, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  state.boss = {
    fight: index, last: fight.last, card, enemyId: body.id, stage: 'fight', warningUntil: state.clock.tick,
    ring: { x: state.rider.pos.x, y: state.rider.pos.y, r: state.view.w + state.view.h, locked: true }, open: false, openUntil: state.clock.tick, own: {},
    ...(lord === undefined ? {} : { phase: lord.phase, phases: PHASES }),
  };
  toDefeat(core);
  expect(core.screen().id, 'Defeat stands').toBe(DEFEAT);
  expect(receiptOf(state)?.fight, 'the rules name the fight of the loss (G7)').toMatchObject({ fight: index, card, hp: maxHp * share, maxHp });
  return state;
}
/** The words the screen draws, and its shapes, each whole as composed. */
const drawn = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const shapes = (core: Core): string[] => composed(core).items.filter((item) => item.kind !== 'text').map((item) => JSON.stringify(item));

describe.each(WINDOWS)('%s: a Defeat inside a lord\'s ring (exact rules l.105, G7; J25; OWED O1789)', (window) => {
  it('the bed: the land has a lord\'s level and a boss\'s, the lord more than one phase, and each phase a band of his health', () => {
    expect(LORD_LEVEL).toBeDefined();
    expect(BOSS_LEVEL).toBeDefined();
    expect(PHASES).toBeGreaterThan(WHOLE);
    for (let phase = 1; phase <= PHASES; phase += 1) {
      expect(within(phase), `phase ${phase}`).toBeLessThan(ENDS[phase - 2] ?? WHOLE);
      expect(within(phase), `phase ${phase}`).toBeGreaterThan(ENDS[phase - 1]!);
    }
  });

  it('a boss\'s ring: the heading is the boss\'s name alone, "{boss}" (a guard)', async () => {
    const core = await page(window);
    const state = fallenIn(core, BOSS_LEVEL, 0, within(PHASES));
    expect(drawn(core)).toContain(words(HEADING, { boss: nameOf(state.boss!.card) }));
    expect(drawn(core)).not.toContain(words(HEADING_LORD, { boss: nameOf(state.boss!.card), phase: WHOLE, phases: WHOLE }));
  });

  for (let phase = 1; phase <= PHASES; phase += 1) {
    it(`a lord\'s ring, his phase ${phase} of ${PHASES}: the heading is the plan\'s "{boss}, Phase {phase} of {phases}"`, async () => {
      const core = await page(window);
      fallenIn(core, LORD_LEVEL, LORD_FIGHT, within(phase), { phase });
      expect(drawn(core), `the words drawn hold the lord\'s heading; the boss\'s heading is ${drawn(core).includes(words(HEADING, { boss: nameOf(LORD) })) ? 'drawn' : 'not drawn'}`).toContain(words(HEADING_LORD, { boss: nameOf(LORD), phase, phases: PHASES }));
    });
  }

  it('a lord\'s ring wears its phase marks: its picture is not, shape for shape, the picture of a boss\'s ring with the same share left (a PICK, see the head)', async () => {
    const share = within(PHASES);
    const lords = await page(window), bosss = await page(window);
    fallenIn(lords, LORD_LEVEL, LORD_FIGHT, share, { phase: PHASES });
    fallenIn(bosss, BOSS_LEVEL, 0, share);
    expect(shapes(bosss).length, 'the boss\'s Defeat is drawn').toBeGreaterThan(0);
    expect(shapes(lords), 'G7: "with phase marks if it was a lord"').not.toEqual(shapes(bosss));
  });
});
