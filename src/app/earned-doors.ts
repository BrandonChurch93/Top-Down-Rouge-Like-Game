// MAIN'S TWO EARNED DOORS, what earns each (OWED O286 with O354's doors; kit/REQUESTS.md R42;
// game-plan/GAME-PLAN-exact-rules.md l.145, I3: "Show Codex locked with the first boss kill condition and
// Stable locked with the first mutation condition until earned"; game-plan/GAME-PLAN-systems.md l.580: "Codex
// and Stable show from the start with a lock; they open after the first boss kill and the first mutation").
// The account keeps a door earned (src/app/save/account.ts, `doors`); the save writes none itself, it hears
// no event of a ride. Who hears the rules writes it: src/app/core.ts, `earnDoors`, at the step that tells it.
//
// THE DOORS ARE THE BINDER'S (src/ui/binders/main_menu.ts, `EARNED`): the table below has one row a door of
// that list and can have no other (the compiler holds both), so no door's name stands here that Main does not
// draw, and tests/app/doors-earned.test.ts holds each against the data's lock line.
//
// PICK 1 (I3 says "the first boss kill" and names no fight): a boss is any fight of a level's own list, as
// the rules tell it killed (`bossKilled`), not the lord alone. game-plan/SCREENS-menus.md l.497 reads so: the
// early menu's save "is not Balance seed 21329, which killed its 5:00 boss".
//
// PICK 2 (I3 says "the first mutation"; l.497 against game-plan/BALANCE-build.md l.140). Every ride begins
// with the stage its starter carries (l.140: "Carry one matching weapon to show stage 1"), and the rules tell
// it at the ride's first step (MEASURED, Dec 10, 2026: the first ride's first step tells `mutationStage` of
// the Greatsword's line, at the tick the ride began on). l.497 calls a first ride that held that stage and
// was ended from Pause "no mutation", and shows the Stable locked after it. So a stage the build held before
// the step that tells it is none gained, and opens no door; the first stage a ride GAINS (a weapon of a new
// line taken, a weapon ranked to the second stage, an evolution or a fusion) opens the Stable. To undo: drop
// `held` below, and the first ride's first step opens the Stable.
import type { SimEvent } from '../sim/contract/index';
import { EARNED } from '../ui/binders/main_menu';
import type { Door } from '../ui/binders/main_menu';

/** The event of the rules that earns each door (I3). */
const EARNED_BY: Record<Door, SimEvent['type']> = { codex: 'bossKilled', stable: 'mutationStage' };

/** The stages of the mutations a build holds, by line (src/sim/contract/types.ts, `Build.mutation`). */
export type Stages = Readonly<Record<string, number>>;

/**
 * The doors the events of one step earn, each once, in the order told. `held` is the stages the build held
 * before that step: a stage told that it held already is none gained (pick 2).
 */
export function doorsEarned(events: readonly SimEvent[], held: Stages): Door[] {
  const out: Door[] = [];
  for (const event of events) {
    const door = EARNED.find((d) => EARNED_BY[d] === event.type);
    if (door === undefined || out.includes(door)) continue;
    if (event.type === 'mutationStage' && held[event.element] !== undefined && held[event.element]! >= event.stage) continue;
    out.push(door);
  }
  return out;
}
