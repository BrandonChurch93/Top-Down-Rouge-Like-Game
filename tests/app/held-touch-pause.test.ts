// Real clock-drive host, listeners, Core, save, forms, composition and submission.
// Node supplies the event targets, RAF timestamps and a non-GPU paint sink.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { addHazard } from '../../src/sim/contract/index';
import { reviveSingle } from './save/review-codes';
import type { Composed } from '../../src/ui/compose';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';

const sink = vi.hoisted(() => ({ shown: null as Composed | null, rendered: null as Composed | null,
  change: (_event: 'lost' | 'restored') => {} }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.rendered = sink.shown; }, destroy() {} },
    context: { lost: () => false, losses: () => 0, onChange(change: typeof sink.change) { sink.change = change; } },
    gl: { isContextLost: () => false },
  }),
  finish() {},
}));
vi.mock('../../src/app/world', async load => {
  const real = await load<typeof import('../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container(), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container();
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

afterEach(() => {
  vi.unstubAllGlobals();
  sink.shown = sink.rendered = null;
});

async function title(withRevive = false, initialPad: 'denied' | null | 0 = null) {
  expect(COMMITTED_FAULTS).toEqual([]);
  let confirm = false;
  let back = false;
  let axis: number | null | 'denied' = initialPad;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => {
    if (axis === 'denied') throw new DOMException('Gamepad access denied', 'SecurityError');
    return axis === null ? [] : [
      { connected: true, id: 'standard', index: 0, mapping: 'standard', axes: [axis, 0, 0, 0],
        buttons: Array.from({ length: 17 }, (_, i) => {
          const pressed = i === 0 && confirm || i === 1 && back;
          return { pressed, value: Number(pressed) };
        }) },
    ];
  } });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1920, innerHeight: 1080, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: initialPad === 0 && q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1920, height: 1080, style: {}, clientWidth: 1920,
    clientHeight: 1080, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1920, height: 1080 }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk) });
  await saves.open();
  if (withRevive) await saves.changeAccount(a => { a.purchases.push(reviveSingle()); });
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;
  const frame = () => {
    next(time += 40);
    if (c.halted()) throw Error('page halted');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
  const press = (code: string) => { key(code); key(code, 'keyup'); frame(); frame(); };
  await game.draw();
  frame();
  expect(game.screen().id).toBe('title');
  return { game, c, frame, saves, key, press, win, canvas,
    hold: (down: boolean) => { confirm = down; frame(); },
    back: (down: boolean) => { back = down; frame(); },
    pad: (x: number | null) => { axis = x; frame(); } };
}

it('controller-only Start held through the lesson cannot pick until a fresh Confirm release', async () => {
  const { game, c, frame, saves, hold, pad } = await title(false, 0);
  try {
    hold(true);
    for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    await saves.retry();
    await game.draw();
    for (let i = 0; i < 25; i++) frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    expect(c.ui().lesson?.device).toBe('controller');
    expect(c.state()!.stats.cards).toBe(0);
    hold(false);
    frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    hold(true);
    frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    expect(c.state()!.stats.cards).toBe(0);
    hold(false);
    for (let i = 0; i < handLimit() && !LIVE_SCREENS.includes(game.screen().id); i++) frame();
    expect(c.state()!.stats.cards).toBe(1);
    expect(game.screen().id).toBe('hud');
    pad(-1);
    frame();
    expect(c.state()!.rider.steer.x).toBeLessThan(0);
  } finally { game.destroy(); }
});

async function ride(withRevive = false, initialPad: 'denied' | null = null) {
  const { game, c, frame, saves, key, press, win, canvas, pad, back } = await title(withRevive, initialPad);
  press('Enter');
  expect(c.asking() || c.state() !== null).toBe(true);
  frame();
  frame();
  await game.draw();
  for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  frame();
  await saves.retry();
  await game.draw();
  frame();
  expect(c.window().touch).toBe(true);
  expect(c.ui().handMoment?.name).toBe('rest');
  press('Digit1');
  const live = () => LIVE_SCREENS.includes(game.screen().id) && !c.state()!.run.pause &&
    !c.state()!.run.overlay && !c.state()!.run.frozen && !c.ui().controllerLost && !c.steerWaits();
  for (let i = 0; i < handLimit() && !live(); i++) frame();
  await game.draw();
  frame();
  expect(live()).toBe(true);
  const finger = (id: number, type: string, x: number, y: number) => {
    const e = Object.assign(new Event(type, { cancelable: true }), { pointerId: id, pointerType: 'touch',
      isPrimary: id === 1, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1,
      clientX: x, clientY: y });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
    if (c.halted()) throw Error('pointer event halted page');
  };
  const tap = async (id: string) => {
    await game.draw();
    const b = game.controls().find(k => k.id === id && k.enabled);
    if (!b) throw Error('no live ' + id);
    for (const type of ['pointerdown', 'pointerup']) finger(2, type, b.x + b.width / 2, b.y + b.height / 2);
    frame(); frame();
  };
  const log = () => c.replay()!.inputs.flatMap(i => i.type === 'steer' ? [{ x: i.x, y: i.y }] : []);
  const current = () => ({ ...c.state()!.rider.steer });
  const zero = { x: 0, y: 0 };
  expect(c.store.setting('touch_stick_mode')).toBe('floating');
  finger(1, 'pointerdown', canvas.width / 4, canvas.height * 0.85);
  frame();
  const { middle, reachPx } = game.stick();
  if (!middle) throw Error('missing thumb');
  const dead = reachPx * Number(c.store.setting('touch_stick_deadzone')) / Number(c.store.setting('touch_stick_sensitivity'));
  const lean = (dead + reachPx) / 2;
  expect(dead).toBeGreaterThan(0);
  expect(lean).toBeGreaterThan(dead);
  const move = (dx: number) => { finger(1, 'pointermove', middle.x + dx, middle.y); frame(); };
  const lift = () => { finger(1, 'pointerup', middle.x - lean, middle.y); frame(); };
  move(lean);
  expect(current().x).toBeGreaterThan(0);
  expect(log().at(-1)).toEqual(current());
  return { game, c, live, frame, key, press, tap, finger, move, lift, log, current, zero, lean, dead,
    pad, back };
}

it('keeps a charged Lance aimed by the second thumb after controller Resume', async () => {
  const { game, c, frame, pad, back, finger, move, tap, lean } = await ride();
  try {
    const s = c.state()!;
    s.build.weapons.push({ item: 'knight_lance', rank: 1, form: 'base', since: s.clock.tick, own: {} });
    const lance = s.build.weapons.at(-1)!;
    pad(0);
    move(lean*2);
    finger(3, 'pointerdown', 1450, 800);
    finger(3, 'pointermove', 1450, 800-lean);
    const lane = () => s.shapes.find(q => q.weapon === 'knight_lance');
    for (let n = 0; n < 130 && !(lance.own['couched'] && lane()?.phase === 'tell'); n++) frame();
    expect(lance.own['couched']).toBe(true);
    expect(lane()?.phase).toBe('tell');
    expect(s.rider.faceToldDir?.y).toBe(-1);
    await tap('pause');
    expect(game.screen().id).toBe('pause');
    await game.draw();
    back(true);
    back(false);
    expect(s.run.pause).toBeNull();
    expect(s.rider.steer.x).toBe(0);
    finger(3, 'pointermove', 1450, 800+lean);
    move(-lean*2);
    for (let n = 0; n < 6 && lane()?.phase === 'tell'; n++) frame();
    const hit = lane()?.shape;
    if (hit?.kind !== 'capsule' || lane()?.phase !== 'live') throw Error('Missing live Lance');
    expect(lance.own['couched']).toBe(true);
    expect(s.rider.steer.x).toBeLessThan(0);
    expect(s.rider.faceToldDir?.y).toBe(1);
    expect(hit.y1).toBeGreaterThan(hit.y0);
    expect(hit.x1).toBeCloseTo(hit.x0);
  } finally { game.destroy(); }
});

it.each(['card:0', 'run.chest.not_now'])('interrupted recipe choice: %s waits for restoration and returns both thumbs', async action => {
  const { game, c, frame, tap, finger, current, zero, lean } = await ride();
  try {
    finger(3, 'pointerdown', 1450, 800);
    finger(3, 'pointermove', 1450, 800 - lean);
    frame();
    const s = c.state()!, weapon = s.build.weapons[0]!;
    const { relic } = factsOf(weapon.item)!;
    weapon.rank = settingNumber('rank_cap');
    s.build.relics.push({ item: relic, rank: 1, form: 'base', since: s.clock.tick, own: {} });
    s.field.chests.push({ id: 1, pos: { ...s.rider.pos }, source: 'elite', baseGold: 60, opened: false, touched: false });
    const waitFor = (id: string) => {
      for (let i = 0; i < 500; i++) {
        if (game.controls().some(k => k.id === id && k.enabled) && s.run.overlay?.kind === 'chest'
          && s.run.gateTick > s.run.overlay.inputFrom && !c.ui().chestShow) return;
        frame();
      }
      throw Error('Missing ' + id + ' on ' + game.screen().id);
    };
    waitFor(action);
    expect(game.screen().id).toBe('evolve_fuse_choice');
    const b = game.controls().find(k => k.id === action && k.enabled)!;
    sink.change('lost');
    for (const type of ['pointerdown', 'pointerup']) finger(2, type, b.x + b.width / 2, b.y + b.height / 2);
    expect(c.holding()).toBe(true);
    expect(s.run.overlay).toMatchObject({ stage: 'choice', places: [] });
    sink.change('restored');
    await game.draw();
    frame(); frame();
    if (game.screen().id === 'pause') {
      await tap('run.pause.resume');
      await game.draw();
      frame(); frame();
    }
    waitFor(action);
    await tap(action);
    if (action === 'card:0') {
      waitFor('run.evolve.continue');
      await tap('run.evolve.continue');
    }
    waitFor('run.chest.collect');
    // Not Now arms Collect only after the reward show has finished.
    for (let i = 0; i <= Math.ceil(settingNumber('card_input_delay_s') / 0.04); i++) frame();
    await tap('run.chest.collect');
    frame(); frame();
    expect(game.screen().id).toBe('hud');
    expect(weapon.form).toBe(action === 'card:0' ? 'evolved' : 'base');
    expect(c.replay()!.inputs.filter(i => i.type === 'prompt' && i.prompt === 'chestChoice')).toHaveLength(1);
    expect(current()).toEqual(zero);
    expect(s.rider.faceTold).toBeUndefined();
    finger(1, 'pointermove', 480 - lean, 918);
    finger(3, 'pointermove', 1450 + lean, 800 - lean);
    frame();
    expect({ steer: current().x < 0, aim: s.rider.faceToldDir?.x }).toEqual({ steer: true, aim: 1 });
  } finally { game.destroy(); }
});

it('graphics loss on Rise revives once and accepts fresh drags from both held thumbs', async () => {
  const { game, c, frame, tap, finger, current, zero, lean } = await ride(true);
  try {
    finger(3, 'pointerdown', 1450, 800);
    finger(3, 'pointermove', 1450, 800 - lean);
    frame();
    const s = c.state()!;
    expect(s.rider.faceToldDir?.y).toBeLessThan(0);
    s.rider.hp = 1;
    addHazard(s, { owner: 'enemies', ownerId: -1, attack: 'pool', class: 'Hit', phase: 'live',
      shape: { kind: 'circle', ...s.rider.pos, r: 10 }, liveAt: s.clock.tick, endAt: s.clock.tick + 300, once: false, own: {} });
    const rise = () => game.controls().find(k => k.id === 'run.revive.rise' && k.enabled);
    for (let i = 0; i < handLimit() && !rise(); i++) frame();
    const button = rise()!;
    for (const type of ['pointerdown', 'pointerup']) finger(2, type, button.x + button.width / 2, button.y + button.height / 2);
    expect(c.riseOwed()).toBe(true);
    sink.change('lost');
    frame();
    expect(game.screen().id).toBe('pause');
    sink.change('restored');
    await game.draw();
    frame(); frame();
    await tap('run.pause.resume');
    await game.draw();
    frame(); frame();
    expect(game.screen().id).toBe('post_revive');
    expect(current()).toEqual(zero);
    expect(s.rider.faceTold).toBeUndefined();
    finger(1, 'pointermove', 480 - lean, 918);
    finger(3, 'pointermove', 1450 + lean, 800 - lean);
    frame();
    expect(s.stats.rises).toBe(1);
    expect({ steer: current().x < 0, aim: s.rider.faceToldDir?.x }).toEqual({ steer: true, aim: 1 });
  } finally { game.destroy(); }
});

it('graphics loss on Treasure collection keeps both combat thumbs neutral until fresh drags', async () => {
  const { game, c, frame, tap, finger, current, zero, lean } = await ride();
  try {
    finger(3, 'pointerdown', 1450, 800);
    finger(3, 'pointermove', 1450, 800 - lean);
    frame();
    const s = c.state()!;
    expect(s.rider.faceToldDir?.y).toBeLessThan(0);
    s.field.chests.push({ id: 1, pos: { ...s.rider.pos }, source: 'elite', baseGold: 60, opened: false, touched: false });
    const collect = () => game.controls().find(k => k.id === 'run.chest.collect' && k.enabled);
    for (let i = 0; i < 500 && !collect(); i++) frame();
    for (let i = 0; i < 60 && s.run.overlay?.kind === 'chest' && s.run.gateTick <= s.run.overlay.inputFrom; i++) frame();
    const button = collect()!;
    for (const type of ['pointerdown', 'pointerup']) finger(2, type, button.x + button.width / 2, button.y + button.height / 2);
    expect(c.closeOwed()).toBe(true);
    sink.change('lost');
    frame();
    expect(game.screen().id).toBe('pause');
    sink.change('restored');
    await game.draw();
    frame(); frame();
    await tap('run.pause.resume');
    await game.draw();
    frame(); frame();
    expect(game.screen().id).toBe('hud');
    expect(current()).toEqual(zero);
    expect(s.rider.faceTold).toBeUndefined();
    finger(1, 'pointermove', 480 - lean, 918);
    finger(3, 'pointermove', 1450 + lean, 800 - lean);
    frame();
    expect(c.replay()!.inputs.filter(i => i.type === 'prompt' && i.prompt === 'chestCollect')).toHaveLength(1);
    expect({ steer: current().x < 0, aim: s.rider.faceToldDir?.x }).toEqual({ steer: true, aim: 1 });
  } finally { game.destroy(); }
});

it('a graphics loss in card flight settles once and keeps the aim finger for a fresh drag', async () => {
  const { game, c, frame, tap, finger, lift, lean } = await ride();
  try {
    lift();
    finger(3, 'pointerdown', 1450, 800);
    finger(3, 'pointermove', 1450, 800 - lean);
    frame();
    expect(c.state()!.rider.faceToldDir?.y).toBeLessThan(0);
    for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    const before = c.state()!.stats.cards;
    await tap('card:0');
    for (let i = 0; i < handLimit() && !c.ui().handMoment?.parts.flight; i++) frame();
    expect(c.ui().handMoment?.parts.flight).toBeGreaterThan(0);
    sink.change('lost');
    frame();
    expect(game.screen().id).toBe('pause');
    expect(c.state()!.stats.cards).toBe(before + 1);
    sink.change('restored');
    await game.draw();
    frame(); frame();
    await tap('run.pause.resume');
    await game.draw();
    frame(); frame();
    expect(game.screen().id).toBe('hud');
    expect(c.state()!.rider.faceTold).toBeUndefined();
    finger(3, 'pointermove', 1450 + lean, 800 - lean);
    frame();
    expect(c.state()!.stats.cards).toBe(before + 1);
    expect(c.state()!.rider.faceToldDir?.x).toBe(1);
  } finally { game.destroy(); }
});

it('fresh movement of both held thumbs works after graphics recovery without re-touching', async () => {
  const { game, c, frame, tap, finger, current, zero, lean } = await ride();
  try {
    finger(3, 'pointerdown', 1450, 800);
    finger(3, 'pointermove', 1450, 800 - lean);
    frame();
    expect(c.state()!.rider.faceToldDir?.y).toBeLessThan(0);
    sink.change('lost');
    frame();
    expect(game.screen().id).toBe('pause');
    sink.change('restored');
    await game.draw();
    frame(); frame();
    await tap('run.pause.resume');
    await game.draw();
    frame(); frame();
    expect(c.holding()).toBe(false);
    expect(game.screen().id).toBe('hud');
    expect(current()).toEqual(zero);
    expect(c.state()!.rider.faceTold).toBeUndefined();
    finger(1, 'pointermove', 480 - lean, 918);
    finger(3, 'pointermove', 1450 + lean, 800 - lean);
    frame();
    expect({ steer: current().x < 0, aim: c.state()!.rider.faceToldDir?.x }).toEqual({ steer: true, aim: 1 });
    sink.change('lost');
    frame();
    finger(1, 'pointercancel', 480 - lean, 918);
    finger(3, 'lostpointercapture', 1450 + lean, 800 - lean);
    sink.change('restored');
    await game.draw();
    frame(); frame();
    await tap('run.pause.resume');
    await game.draw();
    frame(); frame();
    expect(game.screen().id).toBe('hud');
    for (const id of [1, 2, 3]) finger(id, 'pointermove', 600, 800);
    frame();
    expect(current()).toEqual(zero);
    expect(c.state()!.rider.faceTold).toBeUndefined();
  } finally { game.destroy(); }
});

for (const [pause, resume] of [
  ['Escape', 'Escape'], ['touch', 'touch'], ['touch', 'Escape'], ['Escape', 'touch'],
] as const) {
  const route = pause === resume ? pause : pause + ' then ' + resume;
  it('same thumb reverses after ordinary Pause and Resume by ' + route, async () => {
    const { game, c, live, frame, press, tap, move, lift, log, current, zero, lean } = await ride();
    try {
      if (pause === 'Escape') press('Escape'); else await tap('pause');
      expect(game.screen().id).toBe('pause');
      expect(current()).toEqual(zero);
      expect(game.stick().middle).not.toBeNull();
      await game.draw();
      if (resume === 'Escape') press('Escape'); else await tap('run.pause.resume');
      await game.draw();
      const tick = c.state()!.clock.tick;
      frame(); frame();
      expect(live()).toBe(true);
      expect(c.state()!.clock.tick).toBeGreaterThan(tick);
      expect(game.stick().middle).not.toBeNull();
      // A keyboard Resume clears the old lean (I4); the new drag below is fresh input.
      if (resume === 'Escape') expect(current()).toEqual(zero);
      const from = log().length;
      move(-lean);
      const wanted = game.stick().steer;
      expect(wanted.x).toBeLessThan(0);
      expect(wanted.y).toBe(0);
      expect(log().slice(from).at(-1)).toEqual(wanted);
      expect(current()).toEqual(wanted);
      frame();
      expect(current()).toEqual(wanted);
      lift();
      expect(game.stick().middle).toBeNull();
      expect(log().at(-1)).toEqual(zero);
      expect(current()).toEqual(zero);
    } finally { game.destroy(); }
  });
}

it('tapping Pause cannot return a parked thumb that already yielded to the keyboard', async () => {
  const { game, live, key, frame, press, tap, move, log, current, zero, lean } = await ride();
  try {
    key('KeyA'); frame();
    expect(current().x).toBeLessThan(0);
    key('KeyA', 'keyup'); frame();
    expect(current()).toEqual(zero);
    await tap('pause');
    expect(game.screen().id).toBe('pause');
    await game.draw();
    press('Escape');
    await game.draw();
    frame(); frame();
    expect(live()).toBe(true);
    expect(current()).toEqual(zero);
    const from = log().length;
    move(-lean);
    expect(game.stick().steer.x).toBeLessThan(0);
    expect(current()).toEqual(zero);
    expect(log().length).toBe(from);
  } finally { game.destroy(); }
});

for (const owner of ['keys', 'pad']) {
  it('a held lean and tiny jitter do not steal from ' + owner, async () => {
    const { game, key, frame, move, log, current, lean, dead, pad } = await ride();
    try {
      if (owner === 'keys') { key('KeyA'); frame(); } else { pad(0); pad(-1); }
      const held = current();
      expect(held.x).toBeLessThan(0);
      const n = log().length;
      frame();
      move(lean);
      move(lean - Math.min(dead, lean - dead) / 3);
      expect(game.stick().steer.x).toBeGreaterThan(0);
      expect(current()).toEqual(held);
      expect(log().length).toBe(n);
    } finally { game.destroy(); }
  });
}

it('denied gamepads allow keyboard start and touch steering without hiding later controller loss', async () => {
  const { game, c, pad, current, lift, frame, press } = await ride(false, 'denied');
  try {
    expect(current().x).toBeGreaterThan(0);
    lift();
    pad(0); pad(-1);
    expect(current().x).toBeLessThan(0);
    pad(null);
    expect(c.ui().controllerLost).toBe(true);
    await game.draw();
    press('Escape');
    frame();
    pad(0); pad(1);
    expect(current().x).toBeGreaterThan(0);
  } finally { game.destroy(); }
});

it('I5 is not ordinary Resume: no reclaim through controller loss before neutral', async () => {
  const { game, c, pad, press, frame, move, lift, key, current, zero, lean } = await ride();
  try {
    pad(0); pad(-1);
    expect(current().x).toBeLessThan(0);
    pad(null);
    expect(c.ui().controllerLost).toBe(true);
    await game.draw();
    press('Escape');
    expect(c.ui().controllerLost).toBe(false);
    expect(c.steerWaits()).toBe(true);
    move(-lean);
    expect(current()).toEqual(zero);
    expect(c.steerWaits()).toBe(true);
    lift(); frame();
    expect(c.steerWaits()).toBe(false);
    key('KeyA'); frame();
    expect(current().x).toBeLessThan(0);
  } finally { game.destroy(); }
});

it('jitter before the Resume key lifts does not strand the steering thumb', async () => {
  const { game, live, key, frame, press, move, log, current, zero, lean, dead } = await ride();
  try {
    press('Escape');
    expect(game.screen().id).toBe('pause');
    await game.draw();
    key('Escape');
    frame(); frame();
    await game.draw();
    expect(live()).toBe(true);
    const jitter = Math.min(dead, lean - dead) / 3;
    move(lean - jitter);
    expect(current()).toEqual(zero);
    key('Escape', 'keyup');
    frame();
    move(lean);
    expect(current()).toEqual(zero);
    const from = log().length;
    move(-lean);
    const wanted = game.stick().steer;
    expect(wanted.x).toBeLessThan(0);
    expect(log().slice(from).at(-1)).toEqual(wanted);
    expect(current()).toEqual(wanted);
  } finally { game.destroy(); }
});
