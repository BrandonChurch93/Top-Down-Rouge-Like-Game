// WORLD BOOT (kit/REQUESTS.md R8): the app calls the one install of src/world/index.ts at boot, the land's enter
// at a level's start before its scene is shown, and its leave at the level's end; the scene is told the player's
// graphics quality at boot and at each change of the option. With no pack (and under Node) every answer is
// false and the game plays on its stand-ins as before. The door here is a fake that keeps what it was asked.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { choicesOf, createStore } from '../../src/app/store';
import { failedPacks, installOfWorld, noWorld, WorldBoot } from '../../src/app/world';
import type { Install } from '../../src/app/world';
import { levels, settingWord } from '../../src/data/index';
import { composed, makeCore, stepTo } from './helpers';

/** A door that keeps its calls; `packs` are the lands it has pictures for. */
function fake(packs: readonly string[]) {
  const calls: string[] = [];
  const answers: ((painted: boolean) => void)[] = [];
  const install: Install = () => {
    calls.push('install');
    return {
      ready: Promise.resolve(true),
      enter(level) { calls.push(`enter ${level}`); return new Promise<boolean>((answer) => answers.push(() => answer(packs.includes(level)))); },
      leave(level) { calls.push(`leave ${level}`); },
      faults: () => [],
    };
  };
  /** The loads asked for so far answer. */
  const land = async (): Promise<void> => { for (const answer of answers.splice(0)) answer(true); await Promise.resolve(); await Promise.resolve(); };
  return { calls, install, land };
}
/** The first level of the first two lands, by the rules' way of naming a level ("LA1.1": the land's code and the level's place, counted from one). */
const [FIRST, SECOND] = levels.map((land) => `${land.code}.${land.bosses.indexOf(land.bosses[0]!) + 1}`) as [string, string];

describe('WORLD BOOT: the one install, the land entered and left', () => {
  it('boot installs once and enters nothing', () => {
    const door = fake([FIRST]);
    const world = new WorldBoot(door.install);
    expect(door.calls).toEqual(['install']);
    expect(world.report()).toMatchObject({ level: null, entering: false, painted: false });
  });

  it('a level\'s start enters its land; until the land answers the scene is not shown; then its pictures stand', async () => {
    const door = fake([FIRST]);
    const world = new WorldBoot(door.install);
    const entered = world.begin(FIRST);
    expect(door.calls).toEqual(['install', `enter ${FIRST}`]);
    expect(world.entering()).toBe(true);
    expect(world.painted()).toBe(false);
    await door.land();
    expect(await entered).toBe(true);
    expect(world.entering()).toBe(false);
    expect(world.painted()).toBe(true);
  });

  it('the same level again (Retry, Restart) is no second load and no leave', async () => {
    const door = fake([FIRST]);
    const world = new WorldBoot(door.install);
    const once = world.begin(FIRST);
    await door.land();
    expect(world.begin(FIRST)).toBe(once);
    expect(door.calls).toEqual(['install', `enter ${FIRST}`]);
    expect(world.painted()).toBe(true);
  });

  it('another level leaves the one before, then enters; a land with no pack answers false and is shown on stand-ins', async () => {
    const door = fake([FIRST]);
    const world = new WorldBoot(door.install);
    void world.begin(FIRST);
    await door.land();
    const other = world.begin(SECOND);
    expect(door.calls).toEqual(['install', `enter ${FIRST}`, `leave ${FIRST}`, `enter ${SECOND}`]);
    expect(world.painted(), 'the pictures of the land left do not stand for the next').toBe(false);
    await door.land();
    expect(await other).toBe(false);
    expect(world.report()).toMatchObject({ level: SECOND, entering: false, painted: false });
  });

  it('a level\'s end leaves its land, once; an answer that comes after it is no answer', async () => {
    const door = fake([FIRST]);
    const world = new WorldBoot(door.install);
    const late = world.begin(FIRST);
    world.end();
    world.end();
    expect(door.calls).toEqual(['install', `enter ${FIRST}`, `leave ${FIRST}`]);
    await door.land();
    expect(await late).toBe(false);
    expect(world.report()).toMatchObject({ level: null, entering: false, painted: false });
  });

  it('with no pack on disk the game plays on stand-ins as before: the door of today answers false and a run rides to its first hand', async () => {
    for (const install of [installOfWorld(), noWorld]) {
      const world = new WorldBoot(install);
      const core = makeCore();
      core.onRun = () => { void world.begin(core.state()!.meta.start.level); };
      core.act('menu.title.ride');
      expect(world.at()).toBe(core.state()!.meta.start.level);
      expect(await world.begin(core.state()!.meta.start.level)).toBe(false);
      expect(world.report()).toMatchObject({ entering: false, painted: false, faults: [] });
      stepTo(core, 'level_up');
      expect(composed(core).controls.some((c) => c.id === 'card:0')).toBe(true);
    }
  });
});

// A LAND ASKED FOR AT A PRESS IS ENTERED ONCE (the lead's YES of Dec 6, 2026, 5:52 AM MT, finding (2) of the
// stand-in red; MEASURED 5:41 AM MT on the built page: the land answered before the layouts and the ride's
// pictures asked beside it, the next picture painted let it go (src/app/game.ts `paint`: no ride stands, so
// `world.end()`), and the ride's beginning entered it a second time: the world's level null 1.6 s after the
// press, entered again at 2.9 s). The page hands the asking what it waits for beside the land; until that
// has answered too, the land is the press's and no picture lets it go.
describe('WORLD BOOT: a land asked for at a press is entered once', () => {
  /** What the press asks beside the land; it answers when the test says. */
  const besideOf = (): { coming: Promise<void>; come(): Promise<void>; fail(): Promise<void> } => {
    let done: () => void = () => undefined;
    let failed: (why: Error) => void = () => undefined;
    const coming = new Promise<void>((yes, no) => { done = yes; failed = no; });
    coming.catch(() => undefined);
    const turns = async (): Promise<void> => { for (let i = 0; i < TURNS; i++) await Promise.resolve(); };
    return { coming, come: async () => { done(); await turns(); }, fail: async () => { failed(new Error('made up')); await turns(); } };
  };
  /** Turns of the queue awaited after an answer: more than the app's door chains (a patience of the test, no number of the game). */
  const TURNS = 8;

  it('the land has answered and the rest has not: a picture painted meanwhile lets nothing go, and the ride\'s beginning enters nothing again', async () => {
    const door = fake([FIRST]);
    const world = new WorldBoot(door.install);
    const beside = besideOf();
    let answered: boolean | null = null;
    const asked = world.ask(FIRST, beside.coming).then((stands) => { answered = stands; return stands; });
    await door.land();
    for (let i = 0; i < TURNS; i++) await Promise.resolve();
    // The asking has not answered: the press still waits, and the page paints (no ride stands: `world.end()`).
    expect(answered).toBe(null);
    world.end();
    world.end();
    expect(door.calls).toEqual(['install', `enter ${FIRST}`]);
    expect(world.at()).toBe(FIRST);
    await beside.come();
    expect(await asked).toBe(true);
    void world.begin(FIRST);
    expect(door.calls).toEqual(['install', `enter ${FIRST}`]);
  });

  it('what was asked beside it fails: the asking answers all the same, and the land is let go by the next picture', async () => {
    const door = fake([FIRST]);
    const world = new WorldBoot(door.install);
    const beside = besideOf();
    const asked = world.ask(FIRST, beside.coming);
    await door.land();
    await beside.fail();
    expect(await asked).toBe(true);
    world.end();
    expect(door.calls).toEqual(['install', `enter ${FIRST}`, `leave ${FIRST}`]);
  });

  it('an asking with nothing beside it answers at the land\'s answer, as before', async () => {
    const door = fake([FIRST]);
    const world = new WorldBoot(door.install);
    const asked = world.ask(FIRST);
    await door.land();
    expect(await asked).toBe(true);
    world.end();
    expect(door.calls).toEqual(['install', `enter ${FIRST}`, `leave ${FIRST}`]);
  });
});

describe('WORLD BOOT: a pack that fails to load', () => {
  it('answers false, the level begins on stand-ins, and each fault is a line of the page\'s stand-ins list', async () => {
    const faults: string[] = [];
    const install: Install = () => ({
      ready: Promise.resolve(false),
      enter(level) { faults.push(`the pack of ${level} did not load`); return Promise.resolve(false); },
      leave: () => {},
      faults: () => faults,
    });
    const world = new WorldBoot(install);
    expect(failedPacks(world.report())).toEqual([]);
    expect(await world.begin(FIRST)).toBe(false);
    expect(world.report()).toMatchObject({ level: FIRST, entering: false, painted: false, faults });
    const lines = failedPacks(world.report());
    expect(lines.length).toBe(faults.length);
    expect(lines[0]!.what).toContain(faults[0]);
  });
});

describe('WORLD BOOT: the scene is told the graphics quality', () => {
  it('at boot the data\'s word, at each change of the option the new word, and nothing between', () => {
    const told: (string | null)[] = [];
    const scene = { setQuality: (word: string | null) => { told.push(word); } };
    const world = new WorldBoot(noWorld);
    const store = createStore();
    world.quality(scene, store.graphicsQuality());
    expect(told).toEqual([settingWord('graphics_quality')]);
    world.quality(scene, store.graphicsQuality());
    expect(told.length).toBe(1);
    const others = choicesOf('graphics_quality').filter((word) => word !== settingWord('graphics_quality'));
    expect(others.length).toBeGreaterThan(0);
    for (const word of others) { store.setGraphicsQuality(word); world.quality(scene, store.graphicsQuality()); world.quality(scene, store.graphicsQuality()); }
    expect(told).toEqual([settingWord('graphics_quality'), ...others]);
    expect(world.report().quality).toBe(others.at(-1));
  });

  it('a word that is no choice of the plan\'s row is refused by name; a scene with no such part is left alone', () => {
    const store = createStore();
    expect(() => store.setGraphicsQuality('finest')).toThrow(/Graphics quality is one of/);
    expect(choicesOf('graphics_quality')).toContain(settingWord('graphics_quality'));
    expect(() => new WorldBoot(noWorld).quality({}, store.graphicsQuality())).not.toThrow();
  });
});

describe('WORLD BOOT: the screens\' kit is told the time of its pictures', () => {
  it('nothing at boot, `run` at a ride\'s beginning, `menus` when it is left, each once at the change', () => {
    const told: string[] = [];
    const kit = { hold: (word: 'run' | 'menus') => { told.push(word); return Promise.resolve(); } };
    const world = new WorldBoot(noWorld);
    expect(world.report().held).toBe('menus');
    // Every drawing outside a ride says `menus` again: the kit hears nothing.
    world.holds(kit, 'menus'); world.holds(kit, 'menus');
    expect(told).toEqual([]);
    // A ride, a Retry inside it, and its leaving drawn more than once.
    world.holds(kit, 'run'); world.holds(kit, 'run');
    expect(told).toEqual(['run']);
    expect(world.report().held).toBe('run');
    world.holds(kit, 'menus'); world.holds(kit, 'menus');
    expect(told).toEqual(['run', 'menus']);
    world.holds(kit, 'run');
    expect(told).toEqual(['run', 'menus', 'run']);
  });

  it('a kit with no such part is left alone; a kit whose letting go fails is no fault of the ride', async () => {
    const world = new WorldBoot(noWorld);
    expect(() => world.holds({}, 'run')).not.toThrow();
    expect(world.report().held).toBe('run');
    const unhandled: unknown[] = [];
    const keep = (why: unknown): void => { unhandled.push(why); };
    process.on('unhandledRejection', keep);
    world.holds({ hold: () => Promise.reject(new Error('the loader threw')) }, 'menus');
    await new Promise((done) => setImmediate(done));
    await new Promise((done) => setImmediate(done));
    process.off('unhandledRejection', keep);
    expect(unhandled).toEqual([]);
    expect(world.report().held).toBe('menus');
  });

  it('the menus\' pictures are waited for: holding stands from the telling of `menus` until the kit has answered, well or not, and never for the ride', async () => {
    // The lead's ruling of Dec 3, 2026, 3:30 PM MT (O732): a menu's first frame waits until the menus' pictures
    // have come (src/app/game.ts lays no menu while `holding` stands).
    const answers: { word: string; ok: () => void; no: (why: Error) => void }[] = [];
    const kit = { hold: (word: 'run' | 'menus'): Promise<void> => new Promise<void>((ok, no) => { answers.push({ word, ok, no }); }) };
    const world = new WorldBoot(noWorld);
    expect(world.holding()).toBe(false);
    // Nothing new is told at boot: nothing is waited for.
    expect(world.holds(kit, 'menus')).toBeNull();
    expect(world.holding()).toBe(false);
    // The ride is told and not waited for.
    expect(world.holds(kit, 'run')).toBeNull();
    expect(world.holding()).toBe(false);
    expect(world.report().holding).toBe(false);
    answers[0]!.ok();
    // The ride is left: the answer is handed out to be waited for, and holding stands until it has come.
    const coming = world.holds(kit, 'menus');
    expect(coming).not.toBeNull();
    expect(world.holding()).toBe(true);
    expect(world.report().holding).toBe(true);
    // Said again while it stands (every drawing says it): nothing new, and it stands.
    expect(world.holds(kit, 'menus')).toBeNull();
    expect(world.holding()).toBe(true);
    expect(answers.map((one) => one.word)).toEqual(['run', 'menus']);
    answers[1]!.ok();
    await coming;
    expect(world.holding()).toBe(false);
    expect(world.report().holding).toBe(false);
    // A kit that fails to make them: the wait ends all the same (its stand-ins are its own), and what is handed out never fails.
    world.holds(kit, 'run');
    const failing = world.holds(kit, 'menus');
    expect(world.holding()).toBe(true);
    answers[3]!.no(new Error('the loader threw'));
    await expect(failing).resolves.toBeUndefined();
    expect(world.holding()).toBe(false);
    // A ride begun before the answer: the wait is over at once, and the late answer of the menus changes nothing.
    world.holds(kit, 'run');
    const late = world.holds(kit, 'menus');
    expect(world.holding()).toBe(true);
    world.holds(kit, 'run');
    expect(world.holding()).toBe(false);
    const again = world.holds(kit, 'menus');
    expect(world.holding()).toBe(true);
    answers[5]!.ok();
    await late;
    expect(world.holding()).toBe(true);
    answers[7]!.ok();
    await again;
    expect(world.holding()).toBe(false);
    // A kit with no such part is never waited for.
    const bare = new WorldBoot(noWorld);
    bare.holds({}, 'run');
    expect(bare.holds({}, 'menus')).toBeNull();
    expect(bare.holding()).toBe(false);
  });
});
