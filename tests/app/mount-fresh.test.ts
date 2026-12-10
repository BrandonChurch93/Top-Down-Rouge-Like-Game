// OWED O354, THE NEW MARK OF A MOUNT WON: the settlement of a lord's first fall gives the profile his mount
// (src/app/settle.ts), and the mount was not marked new.
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends it: "a thing is NEW from the moment
// it is revealed, won or granted until it has stood whole in view once in its own place". The save keeps the
// list (src/app/save/account.ts, `fresh`: "The save keeps the list; who shows a thing takes its id out").
// game-plan/GAME-PLAN-exact-rules.md l.89 (F6): "Lord replays go straight to the World Map without awarding
// the mount": a mount the profile holds is not won again, and is not marked again.
//
// THE MOUNTS' MARKS ALONE are asked here (`mountsNew`): the same settlement lays the deeds' progress and grants
// (OWED O2722, src/app/deeds.ts), and these rides, won with no hit taken, are granted Unscathed's thing and its
// mark by its own rule; tests/app/deeds-settled.test.ts and tests/app/deeds-kept.test.ts hold those.
//
// The ride is tests/app/mount-road.test.ts's: a whole first level on a quiet field, the lord's fall laid in
// the state as the lords' seam lays it. The mount and the lands are the data's; no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, knownIds, landCode, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR, settlementOf } from '../../src/app/settle';
import { firstRideStart } from '../../src/sim/index';
import { WON, landOfMount } from '../../src/ui/binders/mount_won';
import { LANDS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { quietField, SEED, windowOf } from './helpers';

type Draft = Parameters<NonNullable<ReturnType<typeof settlementOf>['also']>>[0];

/** The mounts among the things marked new (the head of this file). */
const mountsNew = (fresh: readonly string[]): string[] => fresh.filter((id) => knownIds().mounts.has(id));

/** A page on an empty store whose first ride ends in a Clear with a lord's victory locked: his mount. */
async function wonPage(): Promise<{ saves: Saves; core: Core; mount: string }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
  core.act('menu.title.ride');
  const state = core.state()!;
  const land = landCode(state.meta.level.land)!;
  const mount = WON.find((m) => landOfMount(m) === land) ?? WON[0]!;
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: next.number };
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await saves.changeAccount((draft) => { draft.clears[land] = others; });
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  await saves.retry();
  return { saves, core, mount };
}

describe('OWED O354, LR430 (1) with LR511 (17)(ae): a mount won is NEW', () => {
  it('the settlement of a lord\'s first fall marks his mount new, once; a mount the profile holds is not marked again', async () => {
    const { saves, core, mount } = await wonPage();
    expect(saves.account().unlocks.mounts).toContain(mount);
    expect(mountsNew(saves.account().fresh)).toEqual([mount]);
    const state = core.state()!;
    const receipt = Object.values(saves.account().receipts)[0]!;
    // The same end settled again by hand names the mark once.
    const again = structuredClone(saves.account()) as Draft;
    settlementOf(state, state.run.end!).also!(again, receipt);
    expect(mountsNew(again.fresh)).toEqual([mount]);
    expect(again.fresh).toEqual(saves.account().fresh);
    // The mount stood in view and its mark was taken out: the lord's fall settled anew marks nothing (F6).
    const seen = structuredClone(saves.account()) as Draft;
    seen.fresh = [];
    settlementOf(state, state.run.end!).also!(seen, receipt);
    expect(seen.fresh).toEqual([]);
    // A profile that names the mark and does not hold the mount (a code may carry such a list): the mount is won, the mark named once.
    const marked = structuredClone(saves.account()) as Draft;
    marked.unlocks.mounts = marked.unlocks.mounts.filter((m) => m !== mount);
    settlementOf(state, state.run.end!).also!(marked, receipt);
    expect(marked.unlocks.mounts).toContain(mount);
    expect(mountsNew(marked.fresh)).toEqual([mount]);
    expect(marked.fresh).toEqual(saves.account().fresh);
    // What the code of the account carries is read back whole.
    expect(saves.previewCode(saves.exportCode())).toMatchObject({ ok: true });
  }, RIDES_LOOP_MS);

  it('a level won with no lord fallen marks no mount', async () => {
    const saves = createSaves({ door: memoryDoor(new Map()) });
    await saves.open();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
    core.act('menu.title.ride');
    const level = core.data.level(firstRideStart().level);
    const limit = level.lengthS * core.data.stepHz * 2;
    for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
    expect(core.state()!.run.end?.route).toBe(CLEAR);
    await saves.retry();
    expect(saves.account().clears).not.toEqual({});
    expect(mountsNew(saves.account().fresh)).toEqual([]);
  }, RIDES_LOOP_MS);
});
