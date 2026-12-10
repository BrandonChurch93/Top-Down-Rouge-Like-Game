// TWO RIDES ASKED OF ONE LAND: A PLAYER WHO BACKS OUT OF THE WAIT AND RIDES ANOTHER LEVEL OF THE SAME LAND
// (the lead's row of Dec 10, 2026, 1:16 PM MT; the sheets builder's finding of that day, his
// tests/world/sheets/two-loads.test.ts judging his loader alone; the road READ by the app's builder at 12:59 PM
// MT and pressed in a browser by the tools builder, his tb179).
//
// THE ROAD, by the app's own presses, of a returning player who has two levels of one land open: the Main Menu,
// the map, the land's view; the first level's seal, START, the Loadout's RIDE OUT (the wait for the land: R119);
// the way back out of the wait, "with the load going on behind" (the lead's ruling of Dec 6, 2026, 7:23 AM MT);
// the way back to the land's view; the OTHER level's seal, START, RIDE OUT, before the first load has answered.
// The app's door (src/app/world.ts `enter`) leaves the first level and enters the second; the land's door
// (src/world/index.ts) forgets the load on its way and begins a second one of the same pack; the first, when it
// answers, is let go.
//
// WHAT A PLAYER SEES WHERE THIS FILE IS RED (MEASURED by the tools builder on the built page of main 57b00891,
// the computer's window, 1:26 PM MT: the second press 1,234 ms after the first, nothing slowed): the second
// ride begins, the field is drawn FLAT, with none of the land's pictures, and the page throws once ("Cannot
// read properties of null (reading 'resource')"). The engine keeps ONE answer an address, so both loads hold
// the same pictures, and the load that was let go destroyed them under the ride that stands.
//
// WHAT IS REAL HERE AND WHAT IS NOT. Real: the app's core and its presses, the app's door to the painted world
// (WorldBoot), the land's own door and its loader. The page between them (src/app/game.ts `asksLand`, its
// beginning of a ride, its `world.card`) needs a browser; its few joins are written out below, line for line
// what the page does of them, and nothing of the kit or of the layouts is waited for. The engine is the double
// of the sheets builder's file (one answer an address, behind a gate the test opens; an unload that destroys):
// a double whose unload does nothing would never go red. The pack is made up, the sizes are this file's own.
// No number of the game is typed: the land is the first of the data, its levels the first two.
// No src is changed by the commit that brings this file: the cure is the sheets builder's (his 1b49b243).
import '../ui/fit/limit-loop';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BACK } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { WorldBoot, installOfWorld } from '../../src/app/world';
import type { Install, WorldDoor } from '../../src/app/world';
import { LANDS_KEPT, emptyKept, levelName } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { sealControl } from '../../src/ui/binders/land_view';
import { SHARED, leave, lookFor } from '../../src/world/index';
import { needsOf } from '../../src/world/sheets/levels';
import { holdSide } from '../../src/world/sheets/load';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { makeCore } from './helpers';

/** The limit of the one test here, its own by name: the core's presses and one ride's beginning; the loop's patience is room enough. */
const TWO_RIDES_MS = RIDES_LOOP_MS;

interface Source { of: string; destroyed: boolean; autoGarbageCollect: boolean }
interface Sheet { source: Source }

/** The engine's answers by address, the unloads asked of it, and the gate its loads wait behind. */
const answers = new Map<string, Promise<Sheet>>();
const unloaded: string[] = [];
let open: () => void = () => undefined;
let gate: Promise<void> = Promise.resolve();
const shutGate = (): void => { gate = new Promise((done) => { open = done; }); };

vi.mock('pixi.js', () => {
  class Texture {
    readonly source: Source;
    constructor(made: { source: Source }) { this.source = made.source; }
    destroy(whole?: boolean): void { if (whole === true) this.source.destroyed = true; }
  }
  return {
    Assets: {
      load: (ask: { alias: string; src: string }) => {
        let answer = answers.get(ask.src);
        if (!answer) {
          answer = gate.then(() => new Texture({ source: { of: ask.src, destroyed: false, autoGarbageCollect: true } }));
          answers.set(ask.src, answer);
        }
        return answer;
      },
      unload: (name: string) => {
        unloaded.push(name);
        const answer = answers.get(name);
        if (!answer) return Promise.resolve();
        return answer.then((sheet) => { answers.delete(name); (sheet as Texture).destroy(true); });
      },
    },
    Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
    Texture,
  };
});

/** The land: the first of the data. Its first level is cleared, so its second is open with it. */
const HOME = LANDS_KEPT[0]!;
const LAND = HOME.code;
const PACK = LAND.toLowerCase();
const [ONE, OTHER] = HOME.levels.map((l) => l.level) as [number, number];
const FIRST_LEVEL = levelName(LAND, ONE);
const OTHER_LEVEL = levelName(LAND, OTHER);
/** A returning player's account: the land's first level won. */
const returning = (): Kept => ({ ...emptyKept(), clears: { [LAND]: [ONE] } });
/** A body both levels show: its group is asked for by each. */
const BODY = needsOf(FIRST_LEVEL)!.find((n) => needsOf(OTHER_LEVEL)!.some((m) => m.look === n.look))!.look;

const SIDE = 8;
const BYTES = SIDE * SIDE * 4;
const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: SIDE, h: SIDE, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, more: object = {}) => ({ file, width: SIDE, height: SIDE, bytes: 1, sha256: '', ...more });
const land = {
  packer: 1, pack: PACK, sheets: [sheet('land-0.webp'), sheet('land-1.webp', { group: 'body' })],
  frames: { 'floor/base': frame(0), 'body/one': frame(1) },
  parts: {}, looks: [{ kind: 'enemy', look: BODY, form: 'regular', part: 'body', sets: { walk: ['body/one'] } }],
  groups: { body: { parts: ['body'], sheets: [1], memoryBytes: BYTES } },
  memoryBytes: 2 * BYTES,
};
const shared = { packer: 1, pack: SHARED, sheets: [sheet('common-0.webp')], frames: { 'kit/one': frame(0) }, parts: {}, looks: [], memoryBytes: BYTES };

/** A page, as far as the land's loader asks of one: a document, a net that gives the two made-up packs, a card that holds their side. */
function page(): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', (url: string) => {
    const json = url.endsWith('pack.json') ? (url.includes(`/${SHARED}/`) ? shared : land) : null;
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) });
  });
  holdSide(SIDE);
}
/** Every promise that is already answered runs to its end (a test's wait, not the game's). */
const settle = (): Promise<void> => new Promise((done) => { setTimeout(done, 0); });

/**
 * The page's joins, as src/app/game.ts makes them: the core's asking goes to the app's door and each asking
 * answers its own press alone (`asksLand`: `landAsk`); what goes to the card is kept (`world.card`, the played
 * game); a picture with no ride ends the level, which is nothing while a land is asked for (`world.end`).
 */
function joined(core: Core): { world: WorldBoot; door: () => WorldDoor; asked: { level: string; answer: Promise<boolean> }[]; sent: Source[]; picture(): void } {
  let made: WorldDoor | null = null;
  const install: Install = (base) => { made = installOfWorld()(base); return made; };
  const world = new WorldBoot(install);
  const asked: { level: string; answer: Promise<boolean> }[] = [];
  const sent: Source[] = [];
  world.card((s) => { sent.push((s as unknown as Sheet).source); }, true);
  let landAsk = 0;
  core.onLandAsk = (level) => {
    const answer = world.ask(level);
    const mine = ++landAsk;
    void answer.then((stands) => { if (mine === landAsk) core.landAnswer(stands); });
    asked.push({ level, answer });
  };
  return { world, door: () => made!, asked, sent, picture: () => { if (core.state() === null) world.end(); } };
}

afterEach(async () => {
  open();
  await settle();
  leave(PACK);
  leave(SHARED);
  await settle();
  holdSide(null);
  vi.unstubAllGlobals();
  answers.clear();
  unloaded.length = 0;
  gate = Promise.resolve();
});

describe('two rides asked of one land: the first left in its wait, the other pressed before the first has answered', () => {
  it('the ride that stands is drawn from pictures no one has destroyed', async () => {
    page();
    const core = makeCore('wide', undefined, undefined, returning());
    const { world, door, asked, sent, picture } = joined(core);
    await door().ready;
    const press = (id: string): void => { expect(core.act(id), `${id} on ${JSON.stringify(core.screen())}`).toBe('screen'); picture(); };

    // The Title of a returning profile (the account is in memory: no save is opened here), then the road to the
    // land's view, and the first level's RIDE OUT: the wait.
    core.openScreen('title', 'returning_main');
    for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter']) press(id);
    const view = core.screen().id;
    shutGate();
    for (const id of [sealControl(ONE), 'menu.land.start', 'menu.loadout.ride_out']) press(id);
    expect(core.asking()).toBe(true);
    await settle();
    // The way back out of the wait, and back to the land's view: the load goes on behind.
    press(BACK);
    expect(core.asking()).toBe(false);
    press(BACK);
    expect(core.screen().id).toBe(view);
    // The other level of the same land, before any sheet of the first has answered.
    for (const id of [sealControl(OTHER), 'menu.land.start', 'menu.loadout.ride_out']) press(id);
    expect(core.asking()).toBe(true);
    expect(asked.map((a) => a.level)).toEqual([FIRST_LEVEL, OTHER_LEVEL]);
    await settle();
    expect(unloaded).toEqual([]);

    // The net answers. The first asking's answer is no press's (the page's `landAsk`); the second begins its ride.
    open();
    await asked[0]!.answer;
    await expect(asked[1]!.answer).resolves.toBe(true);
    await settle();
    expect(core.asking()).toBe(false);
    expect(core.state()?.meta.start.level).toBe(OTHER_LEVEL);
    // The ride's beginning, as the page makes it: the level is the app's door's, with the ride's state.
    expect(await world.begin(core.state()!.meta.start.level, core.state())).toBe(true);
    await settle();

    expect(world.report()).toMatchObject({ level: OTHER_LEVEL, entering: false, painted: true });
    // What the page sends to the card for the ride that stands: every sheet the level draws from, and none destroyed.
    const standing = door().sheets!(OTHER_LEVEL).map((t) => (t as unknown as Sheet).source);
    expect(standing.map((s) => s.of).filter((of) => of.includes(`/${PACK}/`))).toHaveLength(land.sheets.length);
    expect(sent.length).toBeGreaterThan(0);
    expect([...standing, ...sent].filter((s) => s.destroyed).map((s) => s.of), 'pictures destroyed under the ride that stands').toEqual([]);
    expect(unloaded, 'the engine was asked to unload nothing while the land stands').toEqual([]);
    expect(lookFor('enemy', BODY, 'regular')).not.toBeNull();
    expect(door().faults()).toEqual([]);
  }, TWO_RIDES_MS);
});
