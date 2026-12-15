// THE VICTORY OF A LORD'S FIRST FALL SAYS WHAT WAS WON: THE MOUNT, THE LAND THAT OPENS, A LOOK GRANTED, AND A
// DEED'S COUNT THAT MOVED (OWED O1789: `run.result.mount_won`, `run.result.land_open`, `run.result.look_won`,
// `run.result.achievement_moved`, four of its five; its fifth is held by tests/app/defeat-lord-ring-heading.test.ts).
//
// THE PLAN: game-plan/SCREENS-run.md l.822: "**Unlocks list** ... recording rewards earned (`Mount won: Giant
// Boar` and `Blackwood Weald is open.` on Borderland Keep level 10, with `CONTINUE` opening the `Mount won`
// reveal screen ...). `Mount won: {mount}`, `{land} is open.`, `Weapon revealed: {weapon}` with its price line,
// and `Look won: {look}` stand in one strip directly under" the title. game-plan/GAME-PLAN-text.md l.315 to
// l.318: `Mount won: {mount}`; `{land} is open.`, "Next land after a lord's first defeat"; `Look won: {look}`,
// "Achievement reward granted at settlement"; `{achievement}: {done} of {count}`, "a line on Results when a
// count moves". game-plan/GAME-PLAN-systems.md l.531: "Each count shows on the achievement's row, on its
// reward's Store or Outfitter tile, and as a line on Results when it moves, so the player always knows how far
// he is." src/app/deeds.ts says of itself: "NOT BUILT here: the count on Results \"on change\" is the Results' own."
//
// ON MAIN (c8fa7029), MEASURED in the window `wide`: the Victory of the first land's lord's first fall (moment
// victory_first_clear) draws its figures, its gold and its buttons, and none of the four lines, while the
// settlement beside it holds all four facts: the receipt awards the mount, the next land is owed, a deed's
// count reached its target and its look is the account's, and another deed's count moved under its target.
//
// THE BED is the one of tests/app/ending-asides.test.ts: a land's last level begun through the core on a quiet
// field and ridden whole to its Clear, the lord's victory laid in the state as the lords' seam lays it
// (`state.stats.lordKilled`, with the mount and the land the data's own section of that lord names). No lord
// is fought. The ride takes no hit, so the deed that asks a Clear with none is whole at this settlement; which
// deed that is, and which moved under its target, is READ from the account before and after, not typed.
//
// WHAT IS HELD: that each line is drawn, by the plan's own row of the text filled with the catalogue's names;
// and, as guards that pass on main, that the save holds the four facts and that the level won again says no
// mount, no land and no look a second time. NOT HELD HERE: where the strip stands and how it is laid (the
// second screens' helper's, with the moment the planning calls victory_lord_unlocks, not composed); a line for
// a deed that moved and is whole at once (the look's line is asked for it, a PICK OF MINE: no line of the plan
// says whether its count is said beside its look; UNDO: none needed, the case asks the look alone).
// No number and no name of the game is typed.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { ITEMS, deedTarget } from '../../src/ui/binders/store';
import { LANDS } from '../../src/ui/binders/world_map';
import { nameOf, words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';

const MOUNT_WON = 'run.result.mount_won';
const LAND_OPEN = 'run.result.land_open';
const LOOK_WON = 'run.result.look_won';
const MOVED = 'run.result.achievement_moved';
const VICTORY = 'victory';
const RETRY = 'run.result.retry';
const NONE = 0;
const ONE = 1;

/** The first land and its last level, its lord's. */
const LAND = LANDS[NONE]!;
const LAST = LAND.levels[LAND.levels.length - 1]!.level;
const LEVEL = levelId({ land: LAND.number, level: LAST });

type Counts = Record<string, number>;
/** What a Victory showed, and what the save held beside it. */
interface Seen { texts: string[]; everyStop: string[]; counts: Counts; looks: string[]; receipts: { mount_awarded_id: string; route: string }[]; owed: string[] }

const settled = (saves: Saves): Promise<unknown> => saves.retry();
/** The ride that stands, ridden to its Clear with the land's lord fallen; the Victory stands, settled. */
async function fall(saves: Saves, core: Core): Promise<void> {
  const state = core.state()!;
  expect(state.meta.level).toEqual({ land: LAND.number, level: LAST });
  const lord = lordSection(core.data, LAND.number);
  state.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
  const limit = core.data.level(LEVEL).lengthS * core.data.stepHz * 2;
  for (let n = NONE; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  expect(core.screen().id).toBe(VICTORY);
  await settled(saves);
}
const seen = (saves: Saves, core: Core): Seen => ({
  texts: composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : [])),
  // The words at rest and at every stop of each list that scrolls (l.822: the deeds' lines stand "after the gold lines, in the rows that scroll").
  everyStop: [composed(core), ...composed(core).scrolls.flatMap((list) => Array.from({ length: Math.ceil(list.over / list.rect.height) + ONE }, (_, i) => composed(core, { [list.name]: Math.min(list.over, i * list.rect.height) })))].flatMap((seen) => seen.items).flatMap((item) => (item.kind === 'text' ? [item.text] : [])),
  counts: { ...saves.account().records.achievements },
  looks: [...saves.account().unlocks.cosmetics],
  receipts: Object.values(saves.account().receipts).map((r) => ({ mount_awarded_id: r.mount_awarded_id, route: r.route })),
  owed: saves.account().pending.map((e) => e.land),
});
/** The look a deed gives, as the Store reads the data (src/app/deeds.ts `thingOf` reads the same). */
const lookOf = (deed: string): string | undefined => ITEMS.find((item) => item.lock.kind === 'deed' && item.lock.deed === deed)?.id;

describe.each(WINDOWS)('%s: the Victory of a lord\'s first fall says what was won (SCREENS-run.md l.822; OWED O1789)', (window) => {
  let before: Counts = {};
  let first: Seen | undefined;
  let again: Seen | undefined;
  let mount = '';
  let opens = '';

  beforeAll(async () => {
    const saves = createSaves({ door: memoryDoor(new Map()) });
    await saves.open();
    const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
    // The levels before the land's last laid as cleared, as a campaign is ridden.
    await saves.changeAccount((draft) => { draft.clears[LAND.code] = LAND.levels.map((v) => v.level).filter((v) => v !== LAST); });
    const lord = lordSection(core.data, LAND.number);
    mount = lord.mount ?? '';
    opens = LANDS.find((l) => l.number === lord.opensLand)?.name ?? '';
    before = { ...saves.account().records.achievements };
    core.rideAt(LEVEL, true);
    await fall(saves, core);
    first = seen(saves, core);
    // The level won again from the Victory's Retry, on the Loadout as it stands.
    expect(core.act(RETRY)).toBe('screen');
    expect(core.act(RIDE_OUT)).toBe('screen');
    await fall(saves, core);
    again = seen(saves, core);
  }, RIDES_LOOP_MS);

  /** The deeds whose count rose at the first settlement: those whole by it, and those still under their target. */
  const moved = (): { whole: string[]; under: string[] } => {
    const rose = Object.keys(first!.counts).filter((deed) => first!.counts[deed]! > (before[deed] ?? NONE));
    const whole = rose.filter((deed) => deedTarget(deed) !== null && first!.counts[deed]! >= deedTarget(deed)! && (before[deed] ?? NONE) < deedTarget(deed)!);
    return { whole, under: rose.filter((deed) => deedTarget(deed) !== null && first!.counts[deed]! < deedTarget(deed)!) };
  };

  it('the bed (a guard): the save holds the four facts beside the first Victory', () => {
    expect(mount, 'the land\'s lord gives a mount').not.toBe('');
    expect(opens, 'and opens a land').not.toBe('');
    expect(first!.receipts).toEqual([{ mount_awarded_id: mount, route: CLEAR }]);
    expect(first!.owed.map((code) => LANDS.find((l) => l.code === code)?.name)).toEqual([opens]);
    const { whole, under } = moved();
    expect(whole.filter((deed) => lookOf(deed) !== undefined && first!.looks.includes(lookOf(deed)!)), 'a deed whole by this ride, its look the account\'s').not.toHaveLength(NONE);
    expect(under, 'a deed whose count moved under its target').not.toHaveLength(NONE);
  });

  it('"`Mount won: {mount}`": the mount the lord gave', () => {
    expect(first!.texts).toContain(words(MOUNT_WON, { mount: nameOf(mount) }));
  });

  it('"`{land} is open.`": the land his fall opens', () => {
    expect(first!.texts).toContain(words(LAND_OPEN, { land: opens }));
  });

  it('"`Look won: {look}`": the look of a deed made whole by this ride', () => {
    const looks = moved().whole.map(lookOf).filter((look): look is string => look !== undefined && first!.looks.includes(look));
    expect(looks).not.toHaveLength(NONE);
    for (const look of looks) expect(first!.texts, look).toContain(words(LOOK_WON, { look: nameOf(look) }));
  });

  it('"`{achievement}: {done} of {count}`", "a line on Results when it moves": each deed whose count moved under its target', () => {
    const { under } = moved();
    expect(under).not.toHaveLength(NONE);
    for (const deed of under) expect(first!.everyStop, deed).toContain(words(MOVED, { achievement: nameOf(deed), done: first!.counts[deed]!, count: deedTarget(deed)! }));
  });

  it('the level won again (a guard): no mount, no land and no look is said a second time', () => {
    expect(again!.receipts.map((r) => r.mount_awarded_id), 'the replay awards none').toEqual([mount, '']);
    expect(again!.looks, 'and grants no look').toEqual(first!.looks);
    expect(again!.everyStop).not.toContain(words(MOUNT_WON, { mount: nameOf(mount) }));
    expect(again!.everyStop).not.toContain(words(LAND_OPEN, { land: opens }));
    for (const look of first!.looks) expect(again!.everyStop, look).not.toContain(words(LOOK_WON, { look: nameOf(look) }));
  });
});
