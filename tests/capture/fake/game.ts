// A FAKE of the app (src/app/game.ts, agent G's), for the tests of capture and for the proof's own test page.
// The names of its screens' controls are the app's, as agent G gave them on Dec 2 (mail, 6:51 PM MT).
// It gives every call of Game (src/contracts/game.ts) with the smallest body that keeps the call true: a few
// screens with one control each, a run of the real loop on the registry of ./modules.ts, the three inputs
// turned into input events, counted events in the place of sounds, and a picture of flat boxes.
// It is no part of the game and nothing ships it. Sizes of its boxes are shares of the window, a layout of
// this fake alone; no number of the game is typed here.
import type { ControlBox, Game, GameWindowAsk, LayoutNow, ScreenNow } from '../../../src/contracts/game';
import { STEER_GRID, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import type { CapRowName, InputBody, InputEvent, ReplayFile, RunStart, Sim, State } from '../../../src/sim/index';
import type { Modules } from '../../../src/sim/contract/index';
import { buildModules } from './modules';

/** The screens of a chest's reveal, taken in turn by the chest's number, and its two controls. */
const REVEALS = ['evolution', 'fusion'] as const;
const REVEAL_SKIP = 'run.chest.skip';
const REVEAL_CONTINUE = 'run.evolve.continue';

export interface FakeWindow { width: number; height: number; touch: boolean; deviceScale: number }

/** The page's side of the fake: what a browser gives it. Left out under Node. */
export interface FakeDom {
  canvas: HTMLCanvasElement;
  /** The controllers of the page, as navigator.getGamepads gives them. */
  gamepads(): readonly (Gamepad | null)[];
}

export interface FakeOptions {
  /** The windows by name: size, touch and device scale (config/showcase.json and the plan's reference shapes). */
  windows: Record<string, FakeWindow>;
  window: GameWindowAsk;
  dom?: FakeDom;
  /**
   * The moment after a run's end (kit/addenda/012, rule 4: the death moment, which the app counts): the calls of
   * the loop after the ending step at the last of which the end's screen stands. Till then the field's screen
   * stays and the rules take no step. Not given: the end's screen stands at the ending step.
   */
  endHold?: number;
  /**
   * The fake's rules open a chest each minute (./modules.ts, `chests`), shown on the screen `chest` with its
   * Collect. Not given, and no `reveal` either: no chest.
   */
  chests?: boolean;
  /**
   * The reveal of the change a chest made (kit/addenda/012, rule 9, as the app shows it: G's mail of Dec 3,
   * 2026, 1:59 PM MT). Given: a chest each minute as with `chests`, and every chest shows a reveal before its
   * Collect, on the screen `evolution` and `fusion` in turn: first with the Skip alone, after a press of it
   * with CONTINUE alone, after a press of that the chest's own screen. Neither press is an input of the
   * rules, and the reveal does not pass by itself. Not given: no reveal.
   */
  reveal?: boolean;
  /**
   * The lesson of a first ride (the app's screen `teach_captions`, a screen of live play: src/ui/flow.ts,
   * LIVE_SCREENS; G's mail of Dec 4, 2026, 3:23 AM MT: "a first ridden ride stands on teach_captions from tick 0
   * until first steer"). Given: a run's live screen is `teach_captions`, the HUD with the lesson over it (Pause
   * and the steering are the HUD's), until a device has steered off the rest. Not given: the HUD from the start.
   */
  lesson?: boolean;
  /**
   * The rules of the fake's runs, where a test brings a registry of its own (as ./modules.ts builds one): asked
   * for anew at each run that starts. Not given: the registry of ./modules.ts by `chests` and `reveal`, as before.
   */
  rules?: () => Modules;
}

/** What the fake adds to Game: a press by a control's id, for the tests. */
export interface FakeGame extends Game {
  press(controlId: string): void;
  /** What was called, for the tests: draws, window changes. */
  readonly seen: { draws: { interface: boolean; alpha: number }[]; windows: GameWindowAsk[]; destroyed: boolean };
}

/** The seed of a run started from a screen when none was given: any whole number, no number of the game. */
const OWN_SEED = 1;

const RESULTS = ['victory', 'defeat'];
/** The fake's screens of live play: the HUD, and the HUD with the lesson over it. */
const LIVE = ['hud', 'teach_captions'];
/** Where a control leads, by its id. */
const LEADS: Record<string, string> = {
  'menu.title.main_menu': 'main_menu', level_select: 'land_view', 'menu.land.start': 'loadout', 'run.result.main_menu': 'main_menu',
};
/** The controls of a screen with no run: one each. */
const MENU: Record<string, string> = { main_menu: 'level_select', land_view: 'menu.land.start', loadout: 'menu.loadout.ride_out', victory: 'run.result.main_menu', defeat: 'run.result.main_menu' };
const RIDE = ['menu.title.ride', 'menu.loadout.ride_out'];
/** The buttons of the standard controller mapping (W3C Gamepad): A, Menu, the D-pad. */
const PAD = { a: 0, menu: 9, up: 12, down: 13, left: 14, right: 15 } as const;

export function createFakeGame(options: FakeOptions): FakeGame {
  let spec = windowOf(options.window);
  let textPct = 100;
  let screen: ScreenNow = { id: 'title', moment: 'first_ride' };
  let sim: Sim | null = null;
  let nextSeed: number | null = null;
  let focus: string | null = null;
  let focusOn = '';
  /** A key or a button was used: from then on a picture asks for the focus, as the app's does (src/app/game.ts, paint). */
  let byFocus = false;
  let queued: InputEvent[] = [];
  let waiting: InputBody[] = [];
  /** The calls of the loop still to pass before the end's screen stands (`endHold`). */
  let held = 0;
  /** The reveal on show (`reveal`): the chest it is of and whether it stands at rest; `done` once CONTINUE left it. */
  let reveal: { chestId: number; stage: 'plays' | 'rest' | 'done' } | null = null;
  let steer = { x: 0, y: 0 };
  let sent = { x: 0, y: 0 };
  /** A device has steered off the rest in this run: the lesson of `lesson` is over. */
  let steeredOnce = false;
  const keys = new Set<string>();
  let stick: { id: number; x: number; y: number } | null = null;
  let padWas: boolean[] = [];
  const sounds: Record<string, number> = {};
  const seen: FakeGame['seen'] = { draws: [], windows: [], destroyed: false };
  const dom = options.dom ?? null;

  function windowOf(ask: GameWindowAsk): FakeWindow {
    if (typeof ask === 'string') {
      const w = options.windows[ask];
      if (!w) throw new Error(`There is no window "${ask}". The windows are: ${Object.keys(options.windows).join(', ')}.`);
      return { ...w };
    }
    return { width: ask.width, height: ask.height, touch: ask.touch ?? false, deviceScale: ask.deviceScale ?? 1 };
  }

  /** LR515, point (i), as far as a fake needs it: no touch, Computer; a touch window wider than tall, iPad; else Phone. */
  function capRow(): CapRowName {
    if (!spec.touch) return 'computer';
    return spec.width > spec.height ? 'ipad' : 'phone';
  }

  function box(id: string, x: number, y: number, w: number, h: number, enabled = true): ControlBox {
    return { id, x: Math.round(x * spec.width), y: Math.round(y * spec.height), width: Math.round(w * spec.width), height: Math.round(h * spec.height), enabled };
  }

  function overlay(): State['run']['overlay'] {
    return sim === null ? null : sim.state.run.overlay;
  }

  /** The reveal of the chest that is open, begun when the chest is first seen; null with no chest open or no `reveal` asked. */
  function revealNow(): NonNullable<typeof reveal> | null {
    const open = overlay();
    if (!options.reveal || open === null || open.kind !== 'chest') return null;
    if (reveal === null || reveal.chestId !== open.chestId) reveal = { chestId: open.chestId, stage: 'plays' };
    return reveal;
  }

  function screenNow(): ScreenNow {
    if (sim !== null && !RESULTS.includes(screen.id)) {
      const run = sim.state.run;
      if (run.pause !== null) return { id: 'pause', moment: null };
      const shown = revealNow();
      if (shown !== null && shown.stage !== 'done') return { id: REVEALS[shown.chestId % REVEALS.length]!, moment: null };
      if (run.overlay !== null) return { id: run.overlay.kind === 'hand' ? 'level_up' : run.overlay.kind === 'chest' ? 'chest' : 'revive_prompt', moment: null };
      if (options.lesson === true && !steeredOnce && (steer.x !== 0 || steer.y !== 0)) steeredOnce = true;
      return { id: options.lesson === true && !steeredOnce ? 'teach_captions' : 'hud', moment: null };
    }
    return screen;
  }

  function controls(): ControlBox[] {
    const now = screenNow();
    const open = overlay();
    switch (now.id) {
      case 'title':
        return [box(now.moment === 'first_ride' ? 'menu.title.ride' : 'menu.title.main_menu', 0.3, 0.6, 0.4, 0.1)];
      case 'hud':
      case 'teach_captions':
        return [box('pause', 0.88, 0.02, 0.1, 0.06)];
      case 'level_up': {
        const count = open !== null && open.kind === 'hand' ? open.cards.length : 0;
        const ready = open !== null && sim!.state.run.gateTick >= open.inputFrom;
        // Side by side in a window wider than tall, one over the other in an upright one.
        return Array.from({ length: count }, (_, i) => (spec.width > spec.height
          ? box(`card:${i}`, 0.1 + (0.8 / count) * i, 0.3, (0.8 / count) * 0.9, 0.4, ready)
          : box(`card:${i}`, 0.1, 0.15 + (0.7 / count) * i, 0.8, (0.7 / count) * 0.9, ready)));
      }
      case 'chest':
        // As a hand's cards: it takes a press once the chest's input guard is over.
        return [box('run.chest.collect', 0.3, 0.7, 0.4, 0.1, open === null || sim!.state.run.gateTick >= open.inputFrom)];
      case 'evolution':
      case 'fusion':
        return [box(revealNow()?.stage === 'rest' ? REVEAL_CONTINUE : REVEAL_SKIP, 0.3, 0.7, 0.4, 0.1)];
      case 'pause':
        return [box('run.pause.resume', 0.3, 0.4, 0.4, 0.1)];
      default:
        return MENU[now.id] ? [box(MENU[now.id]!, 0.3, 0.6, 0.4, 0.1)] : [];
    }
  }

  function startRun(start: RunStart, seed: number, row: CapRowName, buildCommit?: string): void {
    sim = createSim(start, seed, row, options.rules?.() ?? buildModules({ chests: options.chests === true || options.reveal === true }), buildCommit === undefined ? {} : { buildCommit });
    screen = { id: 'hud', moment: null };
    queued = [];
    waiting = [];
    held = 0;
    reveal = null;
    sent = { x: 0, y: 0 };
    steeredOnce = false;
  }

  function press(id: string): void {
    const control = controls().find((c) => c.id === id);
    if (!control) throw new Error(`The screen ${screenNow().id} has no control "${id}".`);
    if (!control.enabled) return;
    if (RIDE.includes(id)) {
      const start: RunStart = { ...firstRideStart(), view: viewOf(spec.width / spec.height), firstRun: id === 'menu.title.ride' };
      startRun(start, nextSeed ?? OWN_SEED, capRow());
      nextSeed = null;
      return;
    }
    if (id.startsWith('card:')) waiting.push({ type: 'pick', position: Number(id.slice('card:'.length)) });
    else if (id === 'run.chest.collect') waiting.push({ type: 'prompt', prompt: 'chestCollect' });
    else if (id === REVEAL_SKIP) { const shown = revealNow(); if (shown !== null) shown.stage = 'rest'; }
    else if (id === REVEAL_CONTINUE) { const shown = revealNow(); if (shown !== null) shown.stage = 'done'; }
    else if (id === 'pause') waiting.push({ type: 'pause' });
    else if (id === 'run.pause.resume') waiting.push({ type: 'resume' });
    else if (LEADS[id]) {
      if (RESULTS.includes(screen.id)) sim = null;
      screen = { id: LEADS[id]!, moment: null };
      }
  }

  /** The controls a key or a controller can stand on: every one that takes a press, but the Pause button. */
  function focusable(): ControlBox[] {
    return controls().filter((c) => c.enabled && c.id !== 'pause');
  }
  /** The focus, as the app keeps it: the first control on a new screen; kept while the screen stands; a move goes round. */
  function focused(): string | null {
    const now = screenNow();
    const key = `${now.id}/${now.moment}`;
    const live = focusable();
    if (key !== focusOn || !live.some((c) => c.id === focus)) {
      focusOn = key;
      focus = live[0]?.id ?? null;
    }
    return focus;
  }
  /** What `focused` would answer now, with nothing stored: a reading moves no focus. */
  function focusRead(): string | null {
    if (!byFocus) return null;
    const now = screenNow();
    const live = focusable();
    return `${now.id}/${now.moment}` !== focusOn || !live.some((c) => c.id === focus) ? live[0]?.id ?? null : focus;
  }
  function pressFocused(): void {
    const id = focused();
    if (id !== null) press(id);
  }
  function moveFocus(by: number): void {
    const live = focusable();
    const id = focused();
    if (id === null) return;
    focus = live[(live.findIndex((c) => c.id === id) + by + live.length) % live.length]!.id;
  }

  // ----------------------------------------------------------------------------------------------------
  // The three inputs (work/PHASE-1-MAP.md, 6.2), as far as a fake needs them.

  function keySteer(): void {
    const x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const y = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    const length = Math.hypot(x, y) || 1;
    steer = { x: Math.round((x / length) * STEER_GRID), y: Math.round((y / length) * STEER_GRID) };
  }

  function onKeyDown(e: KeyboardEvent): void {
    if (e.repeat) return;
    byFocus = true;
    const now = screenNow().id;
    if (LIVE.includes(now)) {
      if (e.code === 'Escape' || e.code === 'KeyP') return press('pause');
      keys.add(e.code);
      return keySteer();
    }
    if (now === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) return press('run.pause.resume');
    const digit = /^Digit([1-9])$/.exec(e.code);
    if (now === 'level_up' && digit) {
      const id = `card:${Number(digit[1]) - 1}`;
      if (controls().some((c) => c.id === id)) press(id);
      return;
    }
    if (e.code === 'Enter' || e.code === 'Space') pressFocused();
    else if (e.code === 'ArrowRight' || e.code === 'ArrowDown') moveFocus(1);
    else if (e.code === 'ArrowLeft' || e.code === 'ArrowUp') moveFocus(-1);
  }
  function onKeyUp(e: KeyboardEvent): void {
    keys.delete(e.code);
    keySteer();
  }

  function point(t: Touch): { x: number; y: number } {
    const r = dom!.canvas.getBoundingClientRect();
    return { x: ((t.clientX - r.left) * spec.width) / r.width, y: ((t.clientY - r.top) * spec.height) / r.height };
  }
  /** The stick's reach, in device pixels: a share of the window's shorter side (the fake's own layout). */
  function reach(): number {
    return Math.min(spec.width, spec.height) / 8;
  }
  function onTouchStart(e: TouchEvent): void {
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) {
      const p = point(t);
      const hit = controls().find((c) => p.x >= c.x && p.x < c.x + c.width && p.y >= c.y && p.y < c.y + c.height);
      if (hit) press(hit.id);
      // A finger that lands on no control in the lower part of the window (touch_stick_zone_pct) is the
      // stick, floating at where it landed.
      else if (stick === null && sim !== null && LIVE.includes(screenNow().id) && p.y >= spec.height * (1 - sim.data.number('touch_stick_zone_pct') / 100)) stick = { id: t.identifier, x: p.x, y: p.y };
    }
  }
  function onTouchMove(e: TouchEvent): void {
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) {
      if (stick === null || t.identifier !== stick.id) continue;
      const p = point(t);
      const dx = (p.x - stick.x) / reach();
      const dy = (p.y - stick.y) / reach();
      const over = Math.max(1, Math.hypot(dx, dy));
      steer = { x: Math.round((dx / over) * STEER_GRID), y: Math.round((dy / over) * STEER_GRID) };
    }
  }
  function onTouchEnd(e: TouchEvent): void {
    for (const t of Array.from(e.changedTouches)) {
      if (stick === null || t.identifier !== stick.id) continue;
      stick = null;
      steer = { x: 0, y: 0 };
    }
  }

  /** The controller, read when the proof asks for steps: a fresh press of a button is an action, the left stick steers. */
  function readPad(): void {
    const pad = dom?.gamepads().find((p) => p !== null && p.connected) ?? null;
    if (!pad) return;
    const down = pad.buttons.map((b) => b.pressed);
    if (down.includes(true) || (pad.axes[0] ?? 0) !== 0 || (pad.axes[1] ?? 0) !== 0) byFocus = true;
    const fresh = (i: number): boolean => down[i] === true && padWas[i] !== true;
    const now = screenNow().id;
    if (fresh(PAD.menu) && LIVE.includes(now)) press('pause');
    else if (fresh(PAD.menu) && now === 'pause') press('run.pause.resume');
    if (fresh(PAD.right) || fresh(PAD.down)) moveFocus(1);
    if (fresh(PAD.left) || fresh(PAD.up)) moveFocus(-1);
    if (fresh(PAD.a)) pressFocused();
    padWas = down;
    if (LIVE.includes(now)) {
      const dead = sim!.data.number('gamepad_deadzone');
      const x = pad.axes[0] ?? 0;
      const y = pad.axes[1] ?? 0;
      const tilt = Math.hypot(x, y);
      const over = Math.max(1, tilt);
      steer = tilt < dead ? { x: 0, y: 0 } : { x: Math.round((x / over) * STEER_GRID), y: Math.round((y / over) * STEER_GRID) };
    }
  }

  if (dom) {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    dom.canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    dom.canvas.addEventListener('touchend', onTouchEnd);
    dom.canvas.addEventListener('touchcancel', onTouchEnd);
  }

  function resize(): void {
    if (!dom) return;
    dom.canvas.width = spec.width;
    dom.canvas.height = spec.height;
    dom.canvas.style.width = `${spec.width}px`;
    dom.canvas.style.height = `${spec.height}px`;
  }
  resize();

  function paint(withInterface: boolean): void {
    const g = dom?.canvas.getContext('2d');
    if (!g) return;
    const now = screenNow();
    g.fillStyle = sim !== null ? '#24301f' : '#1c1a2a';
    g.fillRect(0, 0, spec.width, spec.height);
    const unit = Math.min(spec.width, spec.height) / 30;
    if (sim !== null) {
      // The field: a dot for the rider where the steering points, so two pictures of two states differ.
      const s = sim.state;
      g.fillStyle = '#d8c690';
      g.beginPath();
      g.arc(spec.width / 2 + (s.rider.steer.x / STEER_GRID) * unit * 4, spec.height / 2 + (s.rider.steer.y / STEER_GRID) * unit * 4, unit, 0, Math.PI * 2);
      g.fill();
    }
    if (!withInterface) return;
    g.font = `${Math.round(unit * (textPct / 100))}px sans-serif`;
    g.fillStyle = '#ffffff';
    g.fillText(`FAKE ${now.id}${now.moment ? ` / ${now.moment}` : ''}`, unit, unit * 2);
    if (sim !== null) g.fillText(`step ${sim.state.run.gateTick}  wave ${sim.state.clock.wave}  minute ${sim.state.clock.minute}`, unit, unit * 4);
    for (const c of controls()) {
      g.strokeStyle = c.enabled ? '#ffd24a' : '#777777';
      g.lineWidth = Math.max(2, unit / 6);
      g.strokeRect(c.x, c.y, c.width, c.height);
      g.fillText(c.id, c.x + unit / 2, c.y + c.height / 2);
    }
  }

  const game: FakeGame = {
    ready: Promise.resolve(),
    seen,
    screen: screenNow,
    openScreen(id, moment) {
      if (id !== 'title' && !MENU[id]) throw new Error(`The fake has no screen "${id}" to open.`);
      sim = null;
      screen = { id, moment: moment ?? (id === 'title' ? 'first_ride' : null) };
      },
    controls,
    focus: focusRead,
    layout(): LayoutNow {
      const family = !spec.touch ? 'computer' : spec.width > spec.height ? 'ipad' : 'phoneUpright';
      return { family, scale: textPct / 100, capRow: capRow(), widthPx: spec.width, heightPx: spec.height };
    },
    startRun,
    queueInputs(inputs) {
      queued.push(...inputs.map((i) => ({ ...i })));
    },
    advance(steps) {
      if (!Number.isInteger(steps) || steps < 0) throw new Error(`A count of steps is a whole number from 0 up, got ${steps}.`);
      readPad();
      for (let i = 0; i < steps && sim !== null && !RESULTS.includes(screen.id); i++) {
        const over = sim.state.run.end;
        if (over !== null) {
          // The moment after the end: no step of the rules, and the end's screen at its last call.
          held -= 1;
          if (held <= 0) screen = { id: over.route === 'clear' ? 'victory' : 'defeat', moment: null };
          continue;
        }
        const tick = sim.state.run.gateTick;
        const inputs: InputBody[] = [];
        for (const q of queued) {
          if (q.tick !== tick) continue;
          const { tick: _tick, ...body } = q;
          inputs.push(body as InputBody);
        }
        if (steer.x !== sent.x || steer.y !== sent.y) {
          sent = { ...steer };
          inputs.push({ type: 'steer', x: sent.x, y: sent.y });
        }
        inputs.push(...waiting);
        waiting = [];
        const report = sim.step(inputs);
        for (const event of report.events) sounds[event.type] = (sounds[event.type] ?? 0) + 1;
        const end = sim.state.run.end;
        if (end !== null) {
          held = options.endHold ?? 0;
          if (held <= 0) screen = { id: end.route === 'clear' ? 'victory' : 'defeat', moment: null };
        }
      }
    },
    draw(asked = {}) {
      const withInterface = asked.interface ?? true;
      seen.draws.push({ interface: withInterface, alpha: asked.alpha ?? 1 });
      if (byFocus) focused();
      paint(withInterface);
      return Promise.resolve();
    },
    setWindow(ask) {
      spec = windowOf(ask);
      seen.windows.push(ask);
      resize();
    },
    setTextSize(pct) {
      if (!(pct > 0)) throw new Error(`A text size is above 0, got ${pct}.`);
      textPct = pct;
    },
    state: () => (sim === null ? null : sim.state),
    stateHash: () => (sim === null ? null : sim.hash()),
    replay: (): ReplayFile | null => (sim === null ? null : sim.replay()),
    soundCounts: () => sounds,
    standIns: () => ({
      scene: [{ id: 'fake.scene', what: 'the whole field, drawn as a dot on a flat ground', endsWhen: 'the scene of agent F is merged' }],
      screens: [{ id: 'fake.screens', what: 'every screen, drawn as its id and the boxes of its controls', endsWhen: 'the screens of agent G are merged' }],
    }),
    seedNextRun(seed) {
      if (!Number.isInteger(seed)) throw new Error(`A seed is a whole number, got ${seed}.`);
      nextSeed = seed;
    },
    press,
    destroy() {
      seen.destroyed = true;
      if (!dom) return;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.canvas.removeEventListener('touchstart', onTouchStart);
      dom.canvas.removeEventListener('touchmove', onTouchMove);
      dom.canvas.removeEventListener('touchend', onTouchEnd);
      dom.canvas.removeEventListener('touchcancel', onTouchEnd);
    },
  };
  return game;
}
