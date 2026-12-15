// OWED O2722 (the keeper's PICK 1821 (1)), THE TAKING OUT OF A NEW MARK: the save writes the mark of a thing
// revealed, won or granted (`fresh`: src/app/core.ts the reveal of a found weapon, src/app/settle.ts a mount
// won, src/app/deeds.ts a deed's thing) and nothing of src/app or src/ui ever takes one out: a mark, once
// written, stood for ever.
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends it: "a thing is NEW from the moment
// it is revealed, won or granted until it has stood whole in view once in its own place". The save keeps the
// list (src/app/save/account.ts, `fresh`: "The save keeps the list; who shows a thing takes its id out").
//
// WHAT IS ASKED HERE IS THE SAVE'S HALF ALONE: the one reading by which a mark goes out (`stillNew`: the marks
// left once these things stood in view), and that a mark so taken out stays out over a page loaded again while
// the thing itself stays held. WHAT STOOD WHOLE IN VIEW, and when, is the screen's to say and is not asked
// here: no screen calls the reading yet (the Stable shows no mark on a mount: src/ui/binders/stable.ts).
// That a thing held is not marked a second time is held elsewhere: tests/app/mount-fresh.test.ts (a mount),
// tests/app/deeds-settled.test.ts (a deed's thing).
//
// The reading is taken by its name from what the save gives, so that this file is red by its expects where
// the save lacks it. The ids are the data's (`knownIds`); no number, name or word of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import * as save from '../../src/app/save/index';
import { createSaves, knownIds, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';

type StillNew = (fresh: readonly string[], shown: readonly string[]) => string[];

/** The save's reading of the marks left (the head of this file); the expect is red where the save gives none. */
function reading(): StillNew {
  const given: unknown = Reflect.get(save, 'stillNew');
  expect(typeof given, 'src/app/save gives the reading stillNew').toBe('function');
  return given as StillNew;
}

/** One thing of each kind the account marks: a weapon, a mount, a cosmetic; three ids, no two alike. */
function things(): { weapon: string; mount: string; look: string } {
  const known = knownIds();
  const weapon = [...known.weapons].at(-1);
  const mount = [...known.mounts].at(-1);
  const look = [...known.cosmetics.values()].flatMap((group) => [...group])[0];
  expect(weapon, 'the data holds a weapon').toBeDefined();
  expect(mount, 'the data holds a mount').toBeDefined();
  expect(look, 'the data holds a cosmetic').toBeDefined();
  expect(new Set([weapon, mount, look]).size, 'three things, no two alike').toBe([weapon, mount, look].length);
  return { weapon: weapon!, mount: mount!, look: look! };
}

/** A page on a store, opened. */
async function page(map: Map<string, string> = new Map()): Promise<{ saves: Saves; map: Map<string, string> }> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, map };
}

describe('OWED O2722, LR430 (1) with LR511 (17)(ae): a thing is NEW until it has stood whole in view once', () => {
  it('the save gives one reading of the marks left once things stood in view', () => {
    reading();
  });

  it('a thing that stood in view is new no more; the others stay new, in the order they were marked', () => {
    const stillNew = reading();
    const { weapon, mount, look } = things();
    expect(stillNew([weapon, mount, look], [mount])).toEqual([weapon, look]);
    expect(stillNew([weapon, mount, look], [look, weapon])).toEqual([mount]);
    expect(stillNew([weapon, mount, look], [weapon, mount, look])).toEqual([]);
  });

  it('a thing shown that carried no mark changes nothing, and a view that showed nothing changes nothing', () => {
    const stillNew = reading();
    const { weapon, mount, look } = things();
    expect(stillNew([weapon, look], [mount])).toEqual([weapon, look]);
    expect(stillNew([weapon, look], [])).toEqual([weapon, look]);
    expect(stillNew([], [mount])).toEqual([]);
  });

  it('the list read is left as it was: the marks left are a list of their own', () => {
    const stillNew = reading();
    const { weapon, mount } = things();
    const marked = Object.freeze([weapon, mount]);
    const left = stillNew(marked, [weapon]);
    expect(left).toEqual([mount]);
    expect(marked).toEqual([weapon, mount]);
    expect(left).not.toBe(marked);
  });

  it('a mark taken out stays out over a page loaded again, the thing stays held, and the others stay new', async () => {
    const stillNew = reading();
    const { weapon, mount, look } = things();
    const first = await page();
    const marked = await first.saves.changeAccount((draft) => {
      if (!draft.unlocks.mounts.includes(mount)) draft.unlocks.mounts.push(mount);
      draft.fresh = [weapon, mount, look];
    });
    expect(marked.saved).toBe(true);
    const out = await first.saves.changeAccount((draft) => { draft.fresh = stillNew(draft.fresh, [mount]); });
    expect(out.saved).toBe(true);
    expect(first.saves.account().fresh).toEqual([weapon, look]);
    const again = await page(new Map(first.map));
    expect(again.saves.account().fresh).toEqual([weapon, look]);
    expect(again.saves.account().unlocks.mounts).toContain(mount);
  });
});
