// Tablet trial only. Exercise the actual submitted hand, refreshed hit list,
// core rest and lift, and replay. This is not a browser event or a GPU test.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { terrace, terraceTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { tracery, traceryTouch } from '../../src/ui/binders/g2/hand-tracery';
import { turnstile } from '../../src/ui/binders/g2/hand-turnstile';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

type Point = Pick<Rect, 'x' | 'y'>;
type Input = ReturnType<Parameters<typeof tracery>[1]['command']>;
type Event = Parameters<typeof traceryTouch>[1];
type Picture = { page: Composed; frame: HandFrame | null; file: LayoutFile; key: string; laid: LayoutFile;
  route: 'tracery' | 'terrace' | 'ordinary'; stock: Composed };
const primary = { pointerId: 3, isPrimary: true, pointerType: 'touch' };
const second = { pointerId: 4, isPrimary: false, pointerType: 'touch' };
const pair = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => pair.includes(k));
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const target = (page: Composed, id: string) => page.controls.find(c => c.id === id)!;
function at(page: Composed, point: Point, dimmed = false) {
  return [...page.controls].reverse().find(c => !c.unseen && (dimmed || c.enabled)
    && point.x >= c.hit.x && point.x < c.hit.x + c.hit.width
    && point.y >= c.hit.y && point.y < c.hit.y + c.hit.height) ?? null;
}
function advance(c: Core, done: () => boolean) {
  for (let i = 0; !done() && i < handLimit(); ++i) c.step();
  expect(done()).toBe(true);
}

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function ride(pct: number) {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(core.layout().scale * core.window().deviceScale);
  const input: Input = { lastDevice: 'pointer', fingerLast: true, mixed: false, rest: null,
    taps: new TapWatch(), touch: traceryTouch(core, primary, null, null, core.layout().safe) };
  toHand(core);
  advance(core, () => core.ui().handMoment?.name === 'rest');
  expect(firstHandLesson(core.state()!, core.ui())?.keys).toEqual(pair);
  let current: Picture | undefined;
  function refresh(): Picture {
    const state = core.state()!, screen = core.screen(), lay = core.layout(), facts = core.ui();
    const view = core.view(), flashing = core.flashing();
    const get = (id: string, m: string) => loadedLayout(id, m, lay.family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
    const original = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const carried = overRide(underBanner(screen.id, core.saveStands(), original, get)!);
    const options: ComposeOptions = { overScene: true, nameOf, words, shut: core.shut, scroll: {},
      deviceScale: core.window().deviceScale, cut: id => !!COMMITTED.parts[id],
      iconWidth: (id, h) => iconWidth(COMMITTED, id, h), well: (id, r) => wellOf(COMMITTED, id, r) };
    const draw = { core, state, room, facts, view, flashing, command: () => input,
      page: current?.page ?? null, frame: current?.frame ?? null };
    const snapshot = () => JSON.stringify([state, facts, room.file, carried, draw.page, input,
      get('teach_captions', HAND_MOMENTS.first), loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', 100)]);
    const before = snapshot();
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, {}, core.saveStands(), host.elements]);
    const first = tracery(carried, draw, keyOf);
    const choice = first ?? terrace(carried, draw, keyOf);
    expect(snapshot() === before).toBe(true);
    const laid = choice?.laid ?? carried, key = choice?.key ?? keyOf(laid);
    const seal = choice?.seal ?? core.prepareHand(room.file, laid);
    if (current?.key === key && (seal ? current.frame?.current(room.file, current.page) : !current.frame)) return current;
    const page = compose(laid, lay, options);
    expect(COMMITTED_FAULTS).toEqual([]);
    for (const item of page.items) if (item.kind !== 'text' && item.piece?.part === 'plate.lesson') {
      expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
    }
    const frame = seal?.(page) ?? null;
    // Independent ordinary composition for measuring overlap, never routed as a substitute.
    const stock = choice ? compose(carried, lay, options) : page;
    current = { page, frame, key, file: room.file, laid, stock, route: first ? 'tracery' : choice ? 'terrace' : 'ordinary' };
    return current;
  }
  function submit(p: Picture) {
    let returned: Composed | null = null;
    p.frame!.submit(p.page, {
      visible: () => current === p && current.page === p.page && !core.halted() && !core.holding()
        && !core.asking() && !core.fading() && core.screen().id === p.file.screen_id,
      render(page) { returned = page; return page; },
    });
    expect(returned === p.page).toBe(true);
  }
  const landing = refresh();
  expect(landing.route).toBe('tracery');
  submit(landing);
  expect(landing.frame!.current(landing.file, landing.page)).toBe(true);
  const contacts: unknown[] = [];
  // waitBackAt refreshes even without a pending Back. controlAt refreshes again.
  function controlAt(p: Point, dimmed = false) {
    const picture = refresh(), hit = at(picture.page, p, dimmed);
    contacts.push([picture.route, hit?.id, hit?.hit]);
    return hit;
  }
  function press(e: Event, p: Point) {
    const prior = current!;
    expect(core.pressed(p)).toBe(true);
    core.setRideDevice('touch');
    const check = prior.route === 'tracery' ? turnstile({ ...prior, core, input, stale: false }, e, p) : undefined;
    if (check === null) return;
    if (!check) input.touch = input.rest ? null : traceryTouch(core, e, prior.page, prior.frame, p)
      ?? terraceTouch(core, e, prior.page, prior.frame, p);
    const waited = refresh();
    expect(core.asking()).toBe(false);
    expect(waited.page.scrolls).toHaveLength(0);
    const under = controlAt(p) ?? controlAt(p, true);
    if (check) {
      const contact = check({ ...current!, core, input, stale: false }, e, p, under);
      if (!contact) return;
      input.touch = contact;
    }
    if (!under || !core.handRest(under)) return;
    const screen = core.screen();
    input.taps.begin({ ...p, pointer: e.pointerId, id: under.id, screen: screen.id + '/' + screen.moment,
      along: (p.x - under.drawn.x) / under.drawn.width });
    input.rest = { pointer: e.pointerId, id: under.id, enabled: under.enabled };
  }
  function lift(e: Event, end: Point | null, seconds: number) {
    const held = input.rest;
    if (held?.pointer !== e.pointerId) return null;
    input.rest = null;
    if (end) input.taps.stays(e.pointerId, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
    const tap = releaseHand(core, input.taps, held, e.pointerId, end !== null, seconds,
      p => controlAt(p) ?? controlAt(p, true), end);
    if (tap) {
      expect(core.act(tap.id, tap.along)).toBe('input');
      advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
    }
    return tap?.id ?? null;
  }
  return { core, landing, input, press, lift, refresh, submit, contacts };
}

function challenge(pct: number, occupied: boolean) {
  const { core, landing, input, press, lift, refresh, submit, contacts } = ride(pct);
  const owner = centre(target(landing.page, 'card:0').hit);
  if (occupied) {
    press(primary, owner);
    expect(input.taps.waiting(primary.pointerId)?.id).toBe('card:0');
    submit(refresh());
  }
  const face = target(landing.stock, 'card:1').hit;
  const plates = platesOf(landing.laid.elements);
  expect(plates.map(p => p.lines[0]!.text_key)).toEqual(pair);
  const [x, y, width, height] = plates[1]!.plate.box!;
  const plate = blockRect(core.layout(), { x: x!, y: y!, width: width!, height: height! });
  const top = Math.max(face.y, plate.y), bottom = Math.min(face.y + face.height, plate.y + plate.height);
  const point = { x: centre(plate).x, y: (top + bottom) / 2 };
  expect(bottom).toBeGreaterThan(top);
  expect(at(landing.page, point, true)).toBeNull();
  expect(at(landing.stock, point)?.id).toBe('card:1');
  const e = occupied ? second : primary;
  const prior = refresh();
  expect(at(prior.page, point, true)).toBeNull();
  expect(traceryTouch(core, e, prior.page, prior.frame, point)).toBeNull();
  const before = structuredClone(core.state()!.charges);
  press(e, point);
  const rest = input.rest;
  core.step();
  const next = refresh();
  if (next.frame) submit(next);
  const lifted = lift(e, point, 0);
  const result = { lifted, rest: rest?.id ?? null, picks: picks(core), seen: seen(core) };
  const evidence = JSON.stringify({ pct, point, plate, face, displayed: target(prior.page, 'card:1').hit,
    contacts, next: next.route, result });
  expect(result, evidence).toEqual({ lifted: null, rest: occupied ? 'card:0' : null, picks: [], seen: [] });
  expect(core.state()!.charges).toEqual(before);
  if (occupied) {
    const hold = settingNumber('level_up_long_press_s');
    core.handRested(hold);
    expect(core.ui().handDetail).toMatchObject({ card: 0 });
    expect(lift(primary, owner, hold)).toBeNull();
    expect(core.ui().handDetail).toBeNull();
  }
  const fresh = refresh();
  if (fresh.frame) submit(fresh);
  const choice = centre(target(fresh.page, 'card:2').hit);
  press(primary, choice);
  expect(lift(primary, choice, 0)).toBe('card:2');
  expect(picks(core)).toEqual([2]);
  expect(seen(core)).toEqual(pair);
}

it('leaves a tap on the lower lesson inert at normal tablet text', () => {
  challenge(100, false);
});
it('leaves a tap on the lower lesson inert at larger tablet text', () => {
  challenge(125, false);
});
it('keeps the original reader when a second finger lands on the normal tablet lesson', () => {
  challenge(100, true);
});
it('keeps the original reader when a second finger lands on the larger tablet lesson', () => {
  challenge(125, true);
});

it('requires the same physical landing and still current page without taking a riding thumb', () => {
  const { core, input, landing } = ride(100);
  const original = target(landing.page, 'card:1'), p = centre(original.hit);
  const now = { ...landing, core, input, stale: false };
  const capture = () => turnstile(now, primary, p)!;
  const before = JSON.stringify([core.state(), core.ui(), input, landing.page, core.replay()!.inputs]);
  expect(turnstile(now, second, p)).toBeNull();
  expect(turnstile({ ...now, stale: true }, primary, p)).toBeNull();
  expect(turnstile({ ...now, page: structuredClone(now.page) }, primary, p)).toBeNull();
  const thumb = playerStick(k => core.store.setting(k));
  thumb.fit(core.layout().scale * core.window().deviceScale);
  const safe = core.layout().safe;
  thumb.begin(second.pointerId, safe.x, safe.y + safe.height, safe);
  expect(turnstile({ ...now, input: { ...input, mixed: thumb.pointer !== null } }, primary, p)).toBeNull();
  expect(thumb.pointer).toBe(second.pointerId);
  thumb.end();
  const other = capture();
  expect(other(now, { ...primary }, p, original)).toBeNull();
  expect(other(now, primary, p, original)).toBeNull();
  expect(capture()(now, second, p, original)).toBeNull();
  expect(capture()(now, primary, centre(target(now.page, 'card:0').hit), original)).toBeNull();
  expect(capture()(now, primary, p, target(now.stock, 'card:1'))).toBeNull();
  expect(capture()({ ...now, page: now.stock }, primary, p, original)).toBeNull();
  expect(capture()({ ...now, stale: true }, primary, p, original)).toBeNull();
  const one = capture();
  expect(one(now, primary, p, original)?.on?.id).toBe(original.id);
  expect(one(now, primary, p, original)).toBeNull();
  expect(JSON.stringify([core.state(), core.ui(), input, landing.page, core.replay()!.inputs]) === before).toBe(true);
  const check = capture(), win = core.window();
  core.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(check(now, primary, p, original)).toBeNull();
  expect(picks(core)).toEqual([]);
  expect(seen(core)).toEqual([]);
});

it('keeps Pause independent and does not convert a slide or cancellation into a choice', () => {
  for (const pct of [100, 125]) {
    const { core, landing, input, press, lift, refresh, submit } = ride(pct);
    const pause = landing.page.controls.find(c => c.role === 'pause' && !c.unseen);
    if (pause) {
      expect(turnstile({ ...landing, core, input, stale: false }, primary, centre(pause.hit))).toBeUndefined();
    }
    for (const end of [null, core.layout().safe]) {
      const page = refresh();
      submit(page);
      const control = target(page.page, 'card:0');
      press(primary, centre(control.hit));
      expect(input.taps.waiting(primary.pointerId)?.id).toBe(control.id);
      expect(lift(primary, end, 0)).toBeNull();
      expect(picks(core)).toEqual([]);
    }
    const fresh = refresh();
    submit(fresh);
    const p = centre(target(fresh.page, 'card:1').hit);
    press(primary, p);
    expect(lift(primary, p, 0)).toBe('card:1');
    expect(picks(core)).toEqual([1]);
    expect(seen(core)).toEqual(pair);
  }
});

it('does not turn a pending card press into a Banish target', () => {
  const { core, landing, input } = ride(125);
  const now = { ...landing, core, input, stale: false };
  const card = target(landing.page, 'card:0'), p = centre(card.hit);
  const before = structuredClone(core.state()!.charges);
  const check = turnstile(now, primary, p)!;
  expect(core.act('run.card.tool_banish')).toBe('screen');
  expect(core.ui().handMode).toBe('banish');
  expect(check(now, primary, p, card)).toBeNull();
  expect(core.state()!.charges).toEqual(before);
  expect(picks(core)).toEqual([]);
});

it('rejects the previous operation after a real Reroll without spending again', () => {
  const { core, landing, input } = ride(100);
  const now = { ...landing, core, input, stale: false };
  const tool = target(landing.page, 'run.card.tool_reroll'), p = centre(tool.hit);
  const check = turnstile(now, primary, p)!;
  expect(core.act(tool.id)).toBe('input');
  core.step();
  expect(core.ui().handMoment?.name).toBe('swap');
  const paid = structuredClone(core.state()!.charges);
  expect(check(now, primary, p, tool)).toBeNull();
  expect(core.state()!.charges).toEqual(paid);
  expect(core.replay()!.inputs.filter(i => i.type === 'reroll')).toHaveLength(1);
  expect(picks(core)).toEqual([]);
});
