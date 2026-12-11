// THE ENTRY-EDGE MARKER OF A BOSS'S WARNING (row O3025, beside O2963; floor reader 1, Dec 11, 2026, MT).
// The plan: game-plan/SCREENS-run.md l.16, the Boss warning screen holds an "always-on entry-edge marker
// (`LR83`)"; l.943, "an always-on entry-edge directional marker showing where the boss will ride in";
// game-plan/LEAD-RULINGS.md l.109 (LR83), the marker that shows where a boss is is always on;
// game-plan/ENEMIES-bosses.md l.60, at 3.0 s "the boss enters from its marker"; l.79, "The boss enters at the
// locked ring's wall on the side its edge marker showed".
// So through the warning a boss's edge marker stands on the screen, and it stands on the side the boss then
// enters by. Nothing more is held here: not where on that side it is pinned, not its form, not how the side is
// told to the screen.
// HOW THE SCREEN IS READ: the carried file of the Boss warning of the fight that stands, as its binder leaves it
// for the state of each step (src/ui/bound.ts, the way the page and tests/app/helpers.ts take a bound file). The
// marker is an element named from `boss edge marker`, its side the word after the comma (the composed file's
// own, `boss edge marker, right`, and src/ui/edge-marker.ts's of a fight, `boss edge marker, <side>`). A cure
// that lays the warning's marker by another door owes this file's one reader, `shownSides`, that door.
// The fight is the level's last (the first level's Siege-Breaker Ogre), its warning made due on the state by
// hand (state.due.bossWarning, as tests/sim/boss/helpers.ts `warn` does), and the knight is turned by hand so
// that the rules pick each side once (src/sim/boss/index.ts: the side the rider faces when the warning starts).
// No word and no number of the game is typed.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { buildData, stepHz } from '../../src/sim/index';
import type { State } from '../../src/sim/index';
import { bound } from '../../src/ui/bound';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const DATA = buildData();
/** The screen of a boss's warning and its two moments (src/ui/edge-marker.ts, markerSource). */
const WARNING = 'boss_warning';
const momentOf = (state: State): string => (state.boss!.last ? 'warning_boss' : 'warning_giant');
/** The name every boss's edge marker begins with (src/ui/edge-marker.ts, FORM). */
const MARKER = 'boss edge marker';
/** The two ways a knight faces (src/sim/contract/types.ts, Rider.facing). */
const FACINGS = [1, -1] as const;
/** The most steps a warning is waited for: the warning's own length twice over. A bound of the test, no number of the game. */
const TWICE = 2;
const limit = (): number => TWICE * DATA.number('boss_warning_s') * stepHz();

/** The sides the screen shows a boss's edge marker on at this step: none where none is shown. */
function shownSides(core: Core, state: State): string[] {
  const lay = core.layout();
  const file = bound(WARNING, layoutFile(WARNING, momentOf(state), lay.family), state, core.ui(), true, () => null, core.view());
  return file.elements
    .filter((el) => el.name.startsWith(MARKER) && el.hidden !== true)
    .map((el) => el.name.slice(el.name.indexOf(',') + 1).trim());
}

/** The side of the ring a body stands on, by the greater of its two offsets from the ring's middle. */
function sideOf(ring: { x: number; y: number }, pos: { x: number; y: number }): string {
  const dx = pos.x - ring.x;
  const dy = pos.y - ring.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'right' : 'left';
  return dy >= 0 ? 'bottom' : 'top';
}

/** The last fight's warning ridden step by step in a window, the knight facing one way when it starts. */
function warningOf(window: string, facing: 1 | -1) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const first = core.state()!;
  first.rider.facing = facing;
  first.due.bossWarning = DATA.level(first.meta.start.level).fights.length - 1;
  let steps = 0;
  let bare = 0;
  const shown = new Set<string>();
  for (let i = 0; i < limit(); i++) {
    core.step();
    const state = core.state()!;
    if (state.boss === null) continue;
    if (state.boss.stage !== 'warning') break;
    steps += 1;
    const sides = shownSides(core, state);
    if (sides.length === 0) bare += 1;
    for (const side of sides) shown.add(side);
  }
  const state = core.state()!;
  const fight = state.boss;
  const body = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId);
  const entered = fight === null || fight.ring === null || body === undefined ? null : sideOf(fight.ring, body.pos);
  return { steps, bare, shown: [...shown], entered };
}

describe('the entry-edge marker of a boss warning (SCREENS-run.md l.16, l.943; LR83; ENEMIES-bosses.md l.60, l.79)', () => {
  for (const window of WINDOWS) {
    for (const facing of FACINGS) {
      it(`${window}, the knight facing ${facing}: every step of the warning shows a boss's edge marker, on the side the boss then enters by`, () => {
        const ride = warningOf(window, facing);
        // The warning stood and the boss came in: what the test rides is there.
        expect(ride.steps, 'steps of the warning').toBeGreaterThan(0);
        expect(ride.entered, 'the side the boss entered by').not.toBeNull();
        expect(ride.bare, `steps of the warning's ${ride.steps} with no boss's edge marker on the screen`).toBe(0);
        expect(ride.shown, 'the sides the marker stood on through the warning').toEqual([ride.entered]);
      });
    }
  }
});
