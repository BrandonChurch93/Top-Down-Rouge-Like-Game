// The returning proof must start the level the player chose. On the Land view the next arrow or
// D-pad step picks another level, whose lock line may replace START (kit/addenda/055, rules 1–3,
// 7–9). Like playproof-map-keys, use the proof's drivers on the app's own parts, not a browser.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { driver, pressRouteLead, SEAM, WINDOWS } from '../../tools/playproof.mjs';
import { Focus, oneEach, takeIntent } from '../../src/app/inputs/intents';
import { PadReader } from '../../src/app/inputs/gamepad';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { STEER_GRID } from '../../src/sim/index';
import { emptyKept, levelName } from '../../src/ui/binders/g2/account';
import { firstRide } from '../../src/ui/binders/g2/ride';
import { screens as main } from '../../src/ui/binders/main_menu';
import { LANDS, screens as map } from '../../src/ui/binders/world_map';
import { isOpenLevel, sealControl, screens as land, START, type LandView } from '../../src/ui/binders/land_view';
import { screens as loadout, RIDE_OUT } from '../../src/ui/binders/loadout';
import { composed, makeCore, windowOf } from '../app/helpers';
import { createFakeGame } from './fake/game';

// The file's own limit in milliseconds, as in playproof-map-keys (time-limits.test.ts).
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const route = SEAM.routes.returning;
const first = LANDS[0]!;
const levels = first.levels.map((row) => row.level);
const pairs = WINDOWS.flatMap((window) => (['keyboard', 'controller'] as const).map((input) => [window, input] as const));
type Input = (typeof pairs)[number][1];
type Screen = { id: string; moment: string | null };
type Box = { id: string; enabled: boolean };
type Look = () => Promise<{ screen: Screen; controls: Box[] }>;
type Device = { press: (control: Box, controls: Box[], screen: Screen, look: Look) => Promise<boolean> };

afterEach(() => { vi.unstubAllGlobals(); });

// The page only connects keys and button polls to the app and reports what it composed. In
// particular it neither sets focus nor implements a press of START. Record every down edge.
function atTitle(window: string, input: Input, opening: typeof route, cleared: number[] = []) {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), clears: { [first.code]: cleared } });
  core.openScreen(opening.screen, opening.moment);
  const focus = new Focus();
  const reader = new PadReader();
  const pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: SEAM.pad.buttons }, () => ({ pressed: false })) };
  const downs: (string | number)[] = [];
  const laid = () => composed(core).controls;
  let accept = true;
  // Game.placed reports the binder's selected mark, which showcase.controls does not carry.
  const game = {
    placed(id: string) {
      const c = laid().find((box) => box.id === id);
      return c ? { picked: c.picked === true, unseen: c.unseen } : null;
    },
  };
  const showcase = {
    screen: () => core.screen(),
    controls: () => oneEach(laid()).map((c) => ({ id: c.id, enabled: c.enabled && !c.unseen })),
    focus: () => downs.length ? focus.peek(core.screen(), laid()) : null,
    advance() {
      if (!accept) return;
      const read = reader.read(pad, false, false, core.bindings());
      for (const intent of read.intents) takeIntent(core, focus, laid(), intent);
    },
  };
  const proofPad = {
    button(index: number, down: boolean) {
      if (down) downs.push(index);
      pad.buttons[index] = { pressed: down };
    },
  };
  const page = {
    keyboard: {
      async press(code: string) {
        downs.push(code);
        if (!accept) return;
        const intent = keyIntent(code, 'page', false, core.bindings());
        if (intent !== null) takeIntent(core, focus, laid(), intent);
      },
    },
    async evaluate(fn: (arg: unknown) => unknown, arg: unknown) {
      vi.stubGlobal('window', { showcase, game, __proofPad: proofPad });
      return fn(arg);
    },
  };
  const look: Look = async () => {
    const all = laid();
    if (downs.length) focus.on(core.screen(), all);
    return { screen: core.screen() as Screen, controls: oneEach(all).map((c) => ({ id: c.id, enabled: c.enabled && !c.unseen })) };
  };
  const device = driver(input, { page, cdp: null }, STEER_GRID, null) as unknown as Device;
  const press = async (box: Box) => {
    const { screen, controls } = await look();
    return device.press(box, controls, screen, look);
  };
  const lead = async () => {
    const { screen, controls } = await look();
    const id = SEAM.lead(screen);
    const box = controls.find((c) => c.id === id && c.enabled);
    if (!box) throw new Error(`${screen.id}: no enabled ${id} among ${controls.map((c) => c.id).join(', ')}`);
    return box;
  };
  // A player's single step before asking the proof to start a different open level.
  const nextSeal = async () => {
    if (input === 'keyboard') await page.keyboard.press(SEAM.keys.next);
    else for (const down of [true, false]) { proofPad.button(SEAM.pad.next, down); showcase.advance(); }
    await look();
  };
  const confirm = input === 'keyboard' ? SEAM.keys.confirm : SEAM.pad.confirm;
  return { core, downs, confirm, look, lead, press, nextSeal, focused: showcase.focus, game, showcase, device, ignoreInput() { accept = false; } };
}

async function returning(window: string, input: Input, cleared: number[] = []) {
  const page = atTitle(window, input, route, cleared);
  const { core, press, lead, look } = page;
  expect(core.screen().id).toBe(route.screen);
  for (const next of [main[0], map[0], land[0]]) {
    expect(await press(await lead())).toBe(true);
    expect((await look()).screen.id).toBe(next);
  }
  return page;
}

async function startsChosen(page: Awaited<ReturnType<typeof returning>>, level: number) {
  const { core, downs, confirm, look, lead, press, focused } = page;
  const view = core.view() as LandView;
  expect(view.land).toBe(first.code);
  expect(view.level).toBe(level);
  expect(isOpenLevel(view, level)).toBe(true);
  expect(focused()).toBe(sealControl(level));
  const start = await lead();
  expect(start.id).toBe(START);
  const before = downs.length;
  const pressed = await press(start);
  const after = await look();
  // A successful return value alone is not proof of starting anything, nor of starting this seal.
  const details = `focus: ${focused()}, enabled: ${after.controls.filter((c) => c.enabled).map((c) => c.id).join(', ')}`;
  expect({ pressed, sent: downs.slice(before), screen: after.screen.id, level: (core.view() as { level: string | number }).level }, details)
    .toEqual({ pressed: true, sent: [confirm], screen: loadout[0], level: levelName(first.code, level) });
  expect(core.view()).toMatchObject({ starter: firstRide().starter, mount: firstRide().mount });
  expect((await lead()).id).toBe(RIDE_OUT);
}

describe('the returning proof through the Land view', () => {
  it.each(pairs)('starts the first ride’s level from its seal in %s by %s', async (window, input) => {
    const page = await returning(window, input);
    await startsChosen(page, levels[0]!);
    expect(page.core.view()).toMatchObject(firstRide());
  });

  it.each(pairs)('starts a different chosen open level without crossing another seal in %s by %s', async (window, input) => {
    const page = await returning(window, input, [levels[0]!]);
    const chosen = levels[1]!;
    if (page.focused() !== sealControl(chosen)) await page.nextSeal();
    await startsChosen(page, chosen);
  });

  it.each(pairs)('cannot use a stale START on a locked seal in %s by %s', async (window, input) => {
    const { core, downs, lead, look, focused, press } = await returning(window, input);
    const start = await lead();
    expect(start.id).toBe(START);
    const locked = levels[1]!;
    const seal = (await look()).controls.find((c) => c.id === sealControl(locked) && c.enabled)!;
    // Walk to and Confirm the real locked seal. It takes the press but opens nothing.
    expect(await press(seal)).toBe(true);
    const here = await look();
    expect(here.screen.id).toBe(land[0]);
    expect(focused()).toBe(seal.id);
    expect((core.view() as LandView).level).toBe(locked);
    expect(isOpenLevel(core.view() as LandView, locked)).toBe(false);
    expect(here.controls.some((c) => c.id === START && c.enabled)).toBe(false);
    const before = downs.length;
    expect(await press(start)).toBe(false);
    expect(downs.length).toBe(before);
    expect((await look()).screen).toEqual(here.screen);
    expect(focused()).toBe(seal.id);
  });

  it('recognises only START from a seal on the Land view, not Back, another action or another screen', async () => {
    const page = await returning(WINDOWS[0]!, 'keyboard');
    const { screen, controls } = await page.look();
    const seals = levels.map(sealControl);
    for (const box of controls) expect(SEAM.confirmedFrom(screen, START, box.id), box.id).toBe(seals.includes(box.id));
    expect(SEAM.confirmedFrom(screen, START, null)).toBe(false);
    for (const seal of seals) {
      expect(SEAM.confirmedFrom(screen, seal, seal)).toBe(false);
      expect(SEAM.confirmedFrom({ id: map[0], moment: null }, START, seal)).toBe(false);
    }
  });
});

describe('a Land start must be proved before and after Confirm', () => {
  it('allows the synthetic START alone only for the explicitly requested fake page', async () => {
    const game = createFakeGame({ window: windowOf(WINDOWS[0]!), windows: {} });
    game.openScreen(land[0]);
    vi.stubGlobal('window', { showcase: game });
    const downs: string[] = [];
    const page = {
      async evaluate(fn: (arg: unknown) => unknown, arg: unknown) { return fn(arg); },
      keyboard: {
        async press(code: string) {
          downs.push(code);
          if (code === SEAM.keys.confirm) game.press(START);
        },
      },
    };
    const look: Look = async () => ({ screen: game.screen(), controls: [...game.controls()] });
    const { controls, screen } = await look();
    expect(controls.map((box) => box.id)).toEqual([START]);
    const real = driver('keyboard', { page, cdp: null }, STEER_GRID, null) as unknown as Device;
    expect(await real.press(controls[0]!, controls, screen, look)).toBe(false);
    expect(downs).toEqual([]);
    const fake = driver('keyboard', { page, cdp: null }, STEER_GRID, null, null, { fake: true }) as unknown as Device;
    expect(await fake.press(controls[0]!, controls, screen, look)).toBe(true);
    expect(downs).toEqual([SEAM.keys.confirm]);
    expect(game.screen().id).toBe(loadout[0]);
  });

  it.each(pairs)('still launches directly on the first ride in %s by %s', async (window, input) => {
    const page = atTitle(window, input, SEAM.routes.first);
    expect(await page.press(await page.lead())).toBe(true);
    expect(page.core.state()?.meta.start.level).toBe(firstRide().level);
  });

  for (const input of ['keyboard', 'controller'] as const) {
    it(`refuses missing focus, missing selection and unseen seals without input by ${input}`, async () => {
      const page = await returning(WINDOWS[0]!, input);
      const start = await page.lead();
      const before = page.downs.length;
      const seal = page.focused()!;
      const actual = page.game.placed(seal)!;
      expect(actual.picked).toBe(true);
      const focus = vi.spyOn(page.showcase, 'focus').mockReturnValue(null);
      expect(await page.press(start)).toBe(false);
      focus.mockRestore();
      const placed = vi.spyOn(page.game, 'placed').mockReturnValue(null);
      expect(await page.press(start)).toBe(false);
      placed.mockReturnValue({ ...actual, picked: false });
      expect(await page.press(start)).toBe(false);
      placed.mockReturnValue({ ...actual, unseen: true });
      expect(await page.press(start)).toBe(false);
      placed.mockRestore();
      // The driver was handed the old list; one of its controls no longer takes a press.
      const current = page.showcase.controls();
      const controls = vi.spyOn(page.showcase, 'controls');
      for (const gone of [seal, START]) {
        controls.mockReturnValue(current.filter((c) => c.id !== gone));
        expect(await page.press(start)).toBe(false);
        controls.mockReturnValue(current.map((c) => c.id === gone ? { ...c, enabled: false } : c));
        expect(await page.press(start)).toBe(false);
      }
      controls.mockRestore();
      expect(page.downs.length).toBe(before);
      expect(page.focused()).toBe(seal);
    });

    it(`does not change the choice when focus and selection differ by ${input}`, async () => {
      const page = await returning(WINDOWS[0]!, input, [levels[0]!]);
      const seal = page.focused();
      const other = levels.slice(0, 2).find((level) => sealControl(level) !== seal)!;
      // As a tap does, pick an open seal without moving the player's key focus (055 rule 4).
      page.core.act(sealControl(other));
      const start = await page.lead();
      expect(page.focused()).toBe(seal);
      expect(page.game.placed(sealControl(other))?.picked).toBe(true);
      const before = page.downs.length;
      expect(await page.press(start)).toBe(false);
      expect(page.downs.length).toBe(before);
      expect(page.core.view()).toMatchObject({ level: other });
    });

    it(`stops the route rather than retrying a Confirm that opened nothing by ${input}`, async () => {
      const page = await returning(WINDOWS[0]!, input);
      const { screen, controls } = await page.look();
      const before = page.downs.length;
      page.ignoreInput();
      await expect(pressRouteLead(page.device, screen, controls, SEAM.lead(screen), page.look)).rejects.toThrow(/Loadout/);
      expect(page.downs.slice(before)).toEqual([page.confirm]);
      expect(page.core.screen()).toEqual(screen);
    });
  }
});
