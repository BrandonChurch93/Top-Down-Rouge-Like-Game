// TWO LEVELS OF ONE LAND: THE LAND IS NOT LEFT BETWEEN THEM (the keeper's row O1562, the third screens' helper's:
// "Between two levels of one land the land's base pictures are decoded again: the app leaves a level before it
// enters the next").
// The app's door to the painted world (src/app/world.ts) leaves the level that stands before it enters another,
// of the same land or not; the land's own door needs no such leave: its enter of another level of a land that
// stands loads what the level adds, lets go what it drops and keeps the rest (tests/world/sheets/groups.test.ts,
// "brings a land that stands to another level"). A leave between them lets the land's base go, and the enter
// after it decodes it again.
// WHAT THIS FILE ASKS, red on main 57b00891 by the first clause and by the third (READ on that main, then run):
// a level of the SAME land begun while another of its levels stands is entered with NO leave between; the level's
// end after it leaves ONCE, the level that stands. The second clause is the control and stands green before and
// after: a level of ANOTHER land still leaves the land before.
// NOT ASKED HERE: whether the land is kept through the menu between two levels (the page's `world.end()` at the
// first picture with no ride): memory against time on a phone, not this file's to say.
// The door is a made-up one that keeps what it was asked, as in tests/app/world-boot.test.ts. No src is changed
// by the commit that brings this file: the cure is its owner's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { WorldBoot } from '../../src/app/world';
import type { Install } from '../../src/app/world';
import { levels } from '../../src/data/index';
import { RIDES_LOOP_MS } from '../ui/fit/patience';

/** The limit of each test here, its own by name: a made-up door and a few calls, no loop ridden; the least of the loop's patience is room enough. */
const SAME_LAND_MS = RIDES_LOOP_MS;

/** A door that keeps its calls and answers each enter when the test says so: every land has pictures. */
function fake() {
  const calls: string[] = [];
  const answers: (() => void)[] = [];
  const install: Install = () => {
    calls.push('install');
    return {
      ready: Promise.resolve(true),
      enter(level) { calls.push(`enter ${level}`); return new Promise<boolean>((answer) => answers.push(() => answer(true))); },
      leave(level) { calls.push(`leave ${level}`); },
      faults: () => [],
    };
  };
  /** The loads asked for so far answer. */
  const land = async (): Promise<void> => { for (const answer of answers.splice(0)) answer(); await Promise.resolve(); await Promise.resolve(); };
  return { calls, install, land };
}

/** A level by the rules' way of naming it: the land's code, a full stop and the level's number, both the data's. */
const named = (land: (typeof levels)[number], at: number): string => `${land.code}.${land.levels[at]!.level}`;
const [HOME, AWAY] = levels as unknown as [(typeof levels)[number], (typeof levels)[number]];
/** The first two levels of the first land, and the first level of the second. */
const FIRST = named(HOME, 0);
const NEXT = named(HOME, 1);
const ELSEWHERE = named(AWAY, 0);

describe('WORLD BOOT: two levels of one land, the land is not left between them (O1562)', () => {
  it('the names are three levels, two of one land and one of another', () => {
    expect(new Set([FIRST, NEXT, ELSEWHERE]).size).toBe([FIRST, NEXT, ELSEWHERE].length);
    expect(HOME.code).not.toBe(AWAY.code);
  }, SAME_LAND_MS);

  it('another level of the SAME land is entered with no leave between', async () => {
    const door = fake();
    const world = new WorldBoot(door.install);
    void world.begin(FIRST);
    await door.land();
    const next = world.begin(NEXT);
    expect(door.calls, 'the land stands: its door brings it to the next level by the enter alone').toEqual(['install', `enter ${FIRST}`, `enter ${NEXT}`]);
    await door.land();
    expect(await next).toBe(true);
    expect(world.report()).toMatchObject({ level: NEXT, entering: false, painted: true });
  }, SAME_LAND_MS);

  it('THE CONTROL: a level of ANOTHER land leaves the land before, then enters', async () => {
    const door = fake();
    const world = new WorldBoot(door.install);
    void world.begin(FIRST);
    await door.land();
    void world.begin(ELSEWHERE);
    expect(door.calls).toEqual(['install', `enter ${FIRST}`, `leave ${FIRST}`, `enter ${ELSEWHERE}`]);
    await door.land();
    expect(world.report()).toMatchObject({ level: ELSEWHERE, entering: false, painted: true });
  }, SAME_LAND_MS);

  it('after two levels of one land the end leaves ONCE, the level that stands', async () => {
    const door = fake();
    const world = new WorldBoot(door.install);
    void world.begin(FIRST);
    await door.land();
    void world.begin(NEXT);
    await door.land();
    world.end();
    world.end();
    expect(door.calls.filter((call) => call.startsWith('leave '))).toEqual([`leave ${NEXT}`]);
    expect(world.report()).toMatchObject({ level: null, entering: false, painted: false });
  }, SAME_LAND_MS);
});
