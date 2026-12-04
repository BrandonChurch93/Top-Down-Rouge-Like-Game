// The player's Guide arrows handed to the scene (the lead's order of Dec 3, 2026, 11:33 PM MT, BUILD-37 point 3 (f):
// "The app must call it with core.store.guideArrows()"; the scene agent's mail of 11:11 PM MT: `setGuideArrows(on)`
// on the level's view, on until it is called, standing through reset(), reached as setFlashing is, through an
// optional member). The cues of the scene that go with it are the gold cues of an elite going off and coming on:
// game-plan/GAME-PLAN-settings.md l.39 ("edge arrows for off-screen chests and elites"; the danger marks stay).
// The level's own scene needs a browser: the page's check (tests/app/page-check.mjs) holds what it was told.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { noWorld, WorldBoot } from '../../src/app/world';
import type { TakesGuideArrows } from '../../src/app/world';
import { makeCore, WINDOW_NAMES } from './helpers';

describe('GUIDE ARROWS: the scene is told the player\'s Guide arrows', () => {
  it('told at boot, at each change and not between; kept in the door\'s report', () => {
    const told: boolean[] = [];
    const scene: TakesGuideArrows = { setGuideArrows: (on) => { told.push(on); } };
    const world = new WorldBoot(noWorld);
    expect(world.report().guideArrows).toBeNull();
    const core = makeCore(WINDOW_NAMES[0]!);
    const first = core.store.guideArrows();
    const tell = (): void => world.guideArrows(scene, core.store.guideArrows());
    tell();
    tell();
    expect(told).toEqual([first]);
    expect(world.report().guideArrows).toBe(first);
    core.store.setGuideArrows(!first); tell(); tell();
    expect(world.report().guideArrows).toBe(!first);
    core.store.setGuideArrows(first); tell();
    expect(told).toEqual([first, !first, first]);
    expect(world.report().guideArrows).toBe(first);
  });

  it('the setting off is told as off: a scene that draws its gold cues only while it was told on draws none', () => {
    // A made-up scene with the level's rule (src/scenes/level/model.ts of the scene's branch: on until called).
    let on = true;
    const cues = (): string[] => (on ? ['going', 'coming'] : []);
    const scene: TakesGuideArrows = { setGuideArrows: (word) => { on = word; } };
    const world = new WorldBoot(noWorld);
    const core = makeCore(WINDOW_NAMES[0]!);
    core.store.setGuideArrows(false);
    world.guideArrows(scene, core.store.guideArrows());
    expect(cues()).toEqual([]);
    core.store.setGuideArrows(true);
    world.guideArrows(scene, core.store.guideArrows());
    expect(cues().length).toBeGreaterThan(0);
  });

  it('a scene with no such part is left alone, and the report does not say it was told', () => {
    const bare = new WorldBoot(noWorld);
    expect(() => bare.guideArrows({}, true)).not.toThrow();
    expect(bare.report().guideArrows).toBeNull();
    // The part comes later (a scene made anew): it is told then.
    const told: boolean[] = [];
    bare.guideArrows({ setGuideArrows: (on) => { told.push(on); } }, true);
    expect(told).toEqual([true]);
  });
});
