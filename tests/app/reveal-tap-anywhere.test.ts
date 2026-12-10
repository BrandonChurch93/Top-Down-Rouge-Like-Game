// A TAP ANYWHERE ON A REVEAL SKIPS IT (work/OWED.md row O512, what is left of it, in its owner's own words:
// "Rule 9: no tap-anywhere Skip"; the same left stands under O542).
//
// THE PLAN'S LINES (no button looks live and does nothing, and no place that the plan says acts is dead):
//   game-plan/GAME-PLAN-exact-rules.md l.59, D7: "The plated Skip button is drawn on every reveal and holds focus;
//     a tap anywhere on the reveal also skips, as do `Space`, `Enter`, a click and controller `A`. On a choice and
//     on the summary only the buttons act; a tap elsewhere does nothing. The press that skips is used up (LR358)."
//   game-plan/LEAD-RULINGS.md l.481, LR358: "Skipping a reveal: a tap anywhere, or the one plated Skip button ...
//     Skip never picks, redraws or collects."
//   game-plan/GAME-PLAN-settings.md l.287, the row "Chest opening and Evolution/Fusion": "Tap anywhere during reveal
//     to skip"; `Space`/`Enter`/click skips reveal.
//   game-plan/SCREENS-run.md l.466 (the chest), l.633 and l.677 (the evolution, the fusion: "deliberate `Skip` on
//     Moments 1 to 3 lands on the card at rest (Moment 4), and `CONTINUE` there leaves the reveal").
//
// READ ON MAIN 57b00891 before this file was written: the Skip by its button and by its key is held
// (tests/app/skip.test.ts, tests/app/reveal.test.ts); no test and no line of src/app named a tap that lands on no
// button. The page pressed the control whose hit box holds the point and nothing else (src/app/game.ts,
// `onPointerDown`, `controlAt`), and the Skip's hit box is its own plate's, so a tap beside it was taken by nothing:
// 12 of this file's 16 failed on main and on the app builder's 0af803f3 with this file merged in (d3b64be2).
//
// THE CURE (the app builder's lending of Dec 10, 2026, 1:04 PM MT: the lines of src/app/game.ts where the press is
// read, and no other): the page's `pointerdown` gives a press that lands on no button to the plated Skip that
// takes a press, where one is laid (`skipAnywhere`). No hit box is widened.
//
// THE ONE SEAM (`under`, below) IS A COPY OF THE PAGE'S LINE, MOVED WITH THE CURE, AND NOT THE PAGE: a finger or a
// click at a place is the control the page presses there, the last laid whose hit box holds the point (the same
// reading of the page's `pointerdown` as tests/app/inputs.test.ts, tests/app/store-seams.test.ts,
// tests/app/deaf-moment-core.test.ts and tests/app/pause-unasked-deaf.test.ts), and, where none holds it, the plated
// Skip that takes a press if one is laid. src/app/game.ts stands on a page and no test of this list can call it,
// so what this file judges is the rule laid over the screens as the app composes them: that the Skip is laid and
// live on the reveals and is no button on the choice, on the summary and on the card at rest, that a press of it
// on a reveal does what the plan says, and that it collects nothing. That the page itself gives the press to the Skip is NOT held here: it was measured by real
// presses on a built page (the hand-in of the cure names the run), and a line of the page that says otherwise
// would leave this file green.
//
// WHAT IS HELD:
//   SINCE THE CURE, 1: while a chest's reveal stands and its plated Skip is laid, a tap at a place where no
//     button stands is the Skip: it ends the reveal as the button does, one skip is logged, nothing is collected.
//   SINCE THE CURE, 2: on Moments 1 to 3 of the reveal of an evolution and of a fusion, a tap at a place where
//     no button stands is the Skip: it lands on the card at rest and collects nothing.
//   HELD AS IT STANDS (the other half of the same line, so that a cure cannot pass by making the whole window a
//     button for good): on the choice, on the summary and on the card at rest a tap elsewhere presses nothing.
// The places are the test's own: the window cut in equal parts, each crossing that lies in no button's hit box.
// The chest is dropped under the rider of a real ride and the change chosen through the app's own controls, as
// tests/app/reveal.test.ts makes them. No name and no number of the game is typed.
// NOT HELD HERE: the page itself (a real finger on a built page); the calm frame of Reduce Motion, which lays no
// Skip (tests/ui/binders/chest-calm-no-skip.test.ts); the sounds and the look of a reveal.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { MOMENTS as EVOLUTION } from '../../src/ui/binders/evolution';
import { CONTINUE, MOMENTS as FUSED, SKIP } from '../../src/ui/binders/fusion';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, handLimit, makeCore } from './helpers';

/** The time limit of every test of this file, by its name (tests/ui/fit/patience.ts): each rides to a chest. */
const LIMIT_MS = RIDES_LOOP_MS;
/** The reference windows (the list's one line that is no window is left out). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const FIRST = 1;
const NONE = 0;
/** The test's own grid, no number of the game: the window is cut in this many equal parts each way. */
const PARTS = 4;
const RIDE = 'menu.title.ride';
const CHEST = 'chest';
const CHOICE = 'evolve_fuse_choice';
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const EVOLVE: Recipe = { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] };
const FUSE: Recipe = { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] };
const KINDS = [
  { name: 'an evolution', recipe: EVOLVE, screen: 'evolution', moments: EVOLUTION as readonly string[] },
  { name: 'a fusion', recipe: FUSE, screen: 'fusion', moments: FUSED as readonly string[] },
];

/** The rules of the game, with one ready recipe and an elite's chest dropped under the rider at the first tick (tests/app/reveal.test.ts). */
function modulesOf(recipe: Recipe): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      weapons: { ...base.weapons, readyRecipes: () => [structuredClone(recipe)] },
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick !== FIRST) return;
          for (const parent of [PARENT_A, PARENT_B]) {
            for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? NONE; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
            ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
          }
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        },
      },
    };
  };
}
/** Steps until the open overlay takes a press (card_input_delay_s). */
function armed(core: Core): void {
  for (let n = NONE; n < handLimit(); n++) {
    const overlay = core.state()!.run.overlay;
    if (overlay === null || core.state()!.run.gateTick >= overlay.inputFrom) return;
    core.step();
  }
}
/** A ride of this window with the motion of a chest on, begun. */
function ridden(window: string, recipe: Recipe, quick = false): Core {
  const core = makeCore(window, undefined, modulesOf(recipe));
  if (core.options().quickChests !== quick) core.setQuickChests(quick);
  core.act(RIDE);
  return core;
}
/** A ride whose chest stands on its reveal, the rules' own stage. */
function atReveal(window: string): Core {
  const core = ridden(window, EVOLVE);
  for (let n = NONE; n < handLimit() && chestOf(core.state()!)?.stage !== 'reveal'; n++) core.step();
  expect(core.screen().id).toBe(CHEST);
  expect(chestOf(core.state()!)!.stage).toBe('reveal');
  return core;
}
/** A ride whose chest stands on the choice of its one change, armed. */
function atChoice(window: string, recipe: Recipe, quick = false): Core {
  const core = ridden(window, recipe, quick);
  for (let n = NONE; n < handLimit() && core.screen().id !== CHOICE; n++) {
    if (core.screen().id === CHEST) core.act(SKIP);
    core.step();
  }
  expect(core.screen().id).toBe(CHOICE);
  armed(core);
  return core;
}
/** The change chosen: the step that takes the choice is taken, and the chest stands on its summary. */
function chosen(window: string, recipe: Recipe, quick = false): Core {
  const core = atChoice(window, recipe, quick);
  expect(core.act('card:0')).toBe('input');
  core.step();
  expect(chestOf(core.state()!)!.stage).toBe('summary');
  return core;
}

interface Place { x: number; y: number }
type Laid = ReturnType<typeof composed>['controls'][number];
const holds = (c: Laid, p: Place): boolean => p.x >= c.hit.x && p.x < c.hit.x + c.hit.width && p.y >= c.hit.y && p.y < c.hit.y + c.hit.height;
/**
 * THE ONE SEAM, a copy of the page's line (src/app/game.ts, `onPointerDown`: `controlAt`, then `skipAnywhere`). The
 * button a finger or a click at this place presses: the last laid whose hit box holds it; where none does, the
 * plated Skip that takes a press, if one is laid.
 */
function under(core: Core, p: Place): string | null {
  const live = composed(core).controls.filter((c) => c.enabled && !c.unseen);
  const on = live.filter((c) => holds(c, p)).pop() ?? live.find((c) => c.id === SKIP);
  return on === undefined ? null : on.id;
}
/** Every crossing of the test's grid over the window. */
function crossings(core: Core): Place[] {
  const { width, height } = core.window();
  const out: Place[] = [];
  for (let i = FIRST; i < PARTS; i++) for (let j = FIRST; j < PARTS; j++) out.push({ x: (width * i) / PARTS, y: (height * j) / PARTS });
  return out;
}
/** The crossings where no button stands: in the drawn plate and in the hit box of none that is laid, live or not. */
function elsewhere(core: Core, plated: readonly Laid[] = composed(core).controls): Place[] {
  return crossings(core).filter((p) => !plated.some((c) => holds(c, p) || holds({ ...c, hit: c.drawn }, p)));
}
const enabled = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && !c.unseen).map((c) => c.id);
const skips = (core: Core): number => core.replay()!.inputs.filter((e) => e.type === 'skip').length;
const at = (p: Place): string => `(${p.x}, ${p.y})`;

describe('a tap anywhere on a reveal skips it (exact rules D7, LR358)', () => {
  for (const window of WINDOWS) {
    it(`SINCE THE CURE, ${window}: while a chest's reveal stands with its plated Skip, a tap where no button stands is the Skip`, () => {
      const core = atReveal(window);
      armed(core);
      expect(chestOf(core.state()!)!.stage, 'the reveal ended inside its guard').toBe('reveal');
      expect(enabled(core), 'the plated Skip is not laid on the reveal').toContain(SKIP);
      // The plate itself is the Skip, as it was.
      const plate = composed(core).controls.find((c) => c.id === SKIP)!;
      expect(under(core, { x: plate.hit.x + plate.hit.width / [plate, plate].length, y: plate.hit.y + plate.hit.height / [plate, plate].length })).toBe(SKIP);
      // The places where no button was drawn, read before any cure widens a hit box: the drawn plates alone.
      const free = crossings(core).filter((p) => !composed(core).controls.some((c) => holds({ ...c, hit: c.drawn }, p)));
      expect(free.length).toBeGreaterThan(crossings(core).length / [plate, plate].length);
      const dead = free.filter((p) => under(core, p) !== SKIP);
      expect(dead.map(at), `${window}: a tap at these places of the reveal is taken by nothing (of ${free.length} tried)`).toEqual([]);
      // The tap does what the button does and no more: the reveal ends, one skip is logged, nothing is collected.
      const before = skips(core);
      expect(core.act(under(core, free[NONE]!)!)).toBe('input');
      core.step();
      expect(chestOf(core.state()!)?.stage).not.toBe('reveal');
      expect(skips(core) - before).toBe(FIRST);
      expect(core.state()!.run.overlay, 'the chest was collected by the tap').not.toBeNull();
    }, LIMIT_MS);
  }

  for (const { name, recipe, screen, moments } of KINDS) {
    for (const window of WINDOWS) {
      it(`SINCE THE CURE, ${window}, ${name}: on Moments 1 to 3 a tap where no button stands is the Skip, and lands on the card at rest`, () => {
        const rest = moments[moments.length - FIRST]!;
        const faults: string[] = [];
        let tried = NONE;
        for (let moment = NONE; moment < moments.length - FIRST; moment++) {
          const core = chosen(window, recipe);
          for (let n = NONE; n < handLimit() && core.screen().moment !== moments[moment]; n++) core.step();
          expect(core.screen()).toEqual({ id: screen, moment: moments[moment] });
          armed(core);
          if (core.screen().moment !== moments[moment]) continue; // the guard outlasts this moment: its tap is the next moment's
          expect(enabled(core), `${moments[moment]}: the plated Skip is not laid`).toContain(SKIP);
          const free = crossings(core).filter((p) => !composed(core).controls.some((c) => holds({ ...c, hit: c.drawn }, p)));
          expect(free.length).toBeGreaterThan(NONE);
          tried += free.length;
          const dead = free.filter((p) => under(core, p) !== SKIP);
          if (dead.length > NONE) { faults.push(`${moments[moment]}: ${dead.length} of ${free.length} places are taken by nothing, the first ${at(dead[NONE]!)}`); continue; }
          // The tap does what the button does: the card at rest, the chest's summary untouched, nothing collected.
          expect(core.act(under(core, free[NONE]!)!)).toBe('screen');
          expect(core.screen()).toEqual({ id: screen, moment: rest });
          expect(chestOf(core.state()!)!.stage).toBe('summary');
          expect(core.state()!.run.overlay).not.toBeNull();
        }
        expect(tried, 'no moment of the reveal was reached armed').toBeGreaterThan(NONE);
        expect(faults, `${window}, ${name}`).toEqual([]);
      }, LIMIT_MS);
    }
  }
});

describe('on a choice, on the summary and on the card at rest only the buttons act (exact rules D7: "a tap elsewhere does nothing")', () => {
  for (const window of WINDOWS) {
    it(`HELD AS IT STANDS, ${window}: a tap where no button stands presses nothing, and the Skip is no button there`, () => {
      const seen: string[] = [];
      const nothing = (core: Core, where: string): void => {
        expect(enabled(core), `${where}: the Skip is a button here`).not.toContain(SKIP);
        const free = elsewhere(core);
        expect(free.length, `${where}: no place of the grid is free of a button`).toBeGreaterThan(NONE);
        expect(free.filter((p) => under(core, p) !== null).map((p) => `${at(p)} ${under(core, p)}`), where).toEqual([]);
        seen.push(`${where} ${free.length}`);
      };
      // The choice of the change.
      const choice = atChoice(window, EVOLVE);
      nothing(choice, 'the choice');
      // The summary, with the motion of a chest off: no reveal of the change starts and the summary stands at once.
      const summary = chosen(window, EVOLVE, true);
      expect(summary.screen().id).toBe(CHEST);
      armed(summary);
      nothing(summary, 'the summary');
      // The card at rest of each reveal: its one way on is CONTINUE.
      for (const { name, recipe, screen, moments } of KINDS) {
        const core = chosen(window, recipe);
        const rest = moments[moments.length - FIRST]!;
        for (let n = NONE; n < handLimit() && core.screen().moment !== rest; n++) core.step();
        expect(core.screen()).toEqual({ id: screen, moment: rest });
        armed(core);
        expect(enabled(core)).toContain(CONTINUE);
        nothing(core, `the card at rest of ${name}`);
      }
      console.log(`reveal-tap-anywhere, ${window}: a tap elsewhere presses nothing at: ${seen.join('; ')} places`);
    }, LIMIT_MS);
  }
});
