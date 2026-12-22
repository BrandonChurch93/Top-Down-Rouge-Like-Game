// PC125 production ownership seam, not createAppGame or its DOM listeners.
// The surface is synchronous and in memory. The caller owns key cancellation;
// a refused drawing must not infer a landing or choose anything on its own.
import '../ui/fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { handPressKey } from '../../src/app/hand-baton';
import { handPortico } from '../../src/app/hand-portico';
import { handSconce } from '../../src/app/hand-sconce';
import type { HandFrame } from '../../src/app/hand-submit';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { LiftChoice } from '../../src/app/lift-choice';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from './helpers';

const forms = formsOf(), code = 'Digit2';
beforeAll(async () => {
  await forms.hold('computer', 125);
  expect(forms.state('computer', 125)).toBe('held');
});

function until(c: Core, ready: () => boolean) {
  const limit = handLimit();
  for (let i = 0; i < limit && !ready(); i++) c.step();
  expect(ready()).toBe(true);
}

function binding(core: Core) {
  const screen = core.screen(), state = core.state()!, ui = core.ui(), layout = core.layout();
  const view = core.view(), flashing = core.flashing();
  const get = (id: string, m: string) => loadedLayout(id, m, layout.family, core.store.textSizePct());
  const sibling = (m: string) => get(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const file = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
  const carried = overRide(underBanner(screen.id, core.saveStands(), file, get)!);
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  return { core, screen, state, ui, layout, view, flashing, room, carried, options, contact: null };
}

function earned() {
  const c = createCore({ seed: SEED, window: windowOf('wide'), handMoment: true, forms: forms.state });
  c.setTextSize(125);
  c.setAttached({ keyboard: true });
  c.setRideDevice('keys');
  toHand(c);
  until(c, () => c.ui().handMoment?.name === 'rest' && !!c.state()!.run.overlay
    && c.state()!.run.gateTick >= c.state()!.run.overlay!.inputFrom);
  expect([c.layout().family, c.store.textSizePct(), c.ui().lesson?.device]).toEqual(['computer', 125, 'keys']);
  const focus = new Focus(), lifts = new LiftChoice(), taps = new TapWatch(), rail = handSconce(true);
  const first = binding(c);
  let page = compose(handPortico(first), first.layout, first.options);
  let frame: HandFrame | null = null;
  const opening = () => handPressKey(c.screen(), c.state()!.run.overlay);
  const cost = () => {
    const s = c.state()!;
    return JSON.stringify([s.run.overlay, s.charges, s.build, s.xp, c.replay()!.inputs, c.ui().lessonsSeen]);
  };
  function read() {
    const id = focus.peek(c.screen(), page.controls);
    const on = page.controls.find(p => p.id === id && p.enabled && !p.unseen)!;
    c.handFocus(on);
    return on;
  }
  expect(focus.on(c.screen(), page.controls)).toBe('card:0');
  expect(read().id).toBe('card:0');

  function propose(stale = false) {
    const f = binding(c);
    const command = () => ({ lastDevice: 'keys' as const, page, frame, focus, lifts, codes: lifts.sources(),
      controls: page.controls, mixed: taps.other(Number.NaN), clear: !stale && forms.state('computer', 125) === 'held' });
    const plans: ReturnType<typeof rail.propose>[] = [];
    const laid = handPortico(f, reading => {
      const plan = rail.propose(reading.carried, { ...reading, facts: reading.ui, command }, l => JSON.stringify(l.elements));
      plans.push(plan);
      return plan?.laid ?? null;
    });
    expect(plans).toHaveLength(1);
    return { f, laid, plan: plans[0] };
  }
  function show() {
    const { f, laid, plan } = propose();
    expect(plan?.laid).toBe(laid);
    const next = compose(laid, f.layout, f.options);
    const receipt = plan!.seal(next);
    if (!receipt) throw new Error('No protected PC125 frame');
    page = next;
    frame = receipt;
    expect(receipt.current(f.room.file, page)).toBe(true);
    const displayed: Composed[] = [];
    receipt.submit(page, { visible: () => receipt.current(f.room.file, page), render(p) {
      expect(p).toBe(next);
      displayed.push(p);
      return p;
    } });
    expect(displayed).toHaveLength(1);
    expect(receipt.current(f.room.file, page)).toBe(true);
    return { page, frame: receipt };
  }
  function down() {
    const intent = keyIntent(code, 'hand', false, c.bindings());
    if (intent?.kind !== 'quick') throw new Error('Default second quick missing');
    expect(intent.position).toBe(1);
    const card = page.controls.find(p => p.enabled && !p.unseen && p.id === 'card:' + intent.position)!;
    expect(c.pressed()).toBe(true);
    expect(c.ui().handFocus).toEqual({ card: 0 });
    const landed = rail.land(code, card.id, page, frame);
    expect(landed).toBe(card.id);
    lifts.press(code, landed!, opening());
    expect([...lifts.sources()]).toEqual([code]);
    expect(keyIntent(code, 'hand', false, c.bindings(), true)).toBeNull();
  }
  function right() {
    const arrow = keyIntent('ArrowRight', 'hand', false, c.bindings())!;
    expect(arrow.kind).toBe('focus');
    takeIntent(c, focus, page.controls, arrow);
    return read();
  }
  return { c, rail, lifts, taps, opening, cost, show, down, right, propose };
}

const targets = (page: Composed) => page.controls.map(p => [p.id, p.enabled, p.unseen, p.hit, p.drawn]);

it('PC125: Digit2 held from card:0 through a tool reading lifts exactly one second-slot pick', () => {
  const t = earned(), { c, lifts } = t;
  const initial = t.show(), before = t.cost(), charges = structuredClone(c.state()!.charges);
  t.down();
  let held = t.show();
  expect(targets(held.page)).toEqual(targets(initial.page));
  const stops = initial.page.controls.filter(p => p.enabled && !p.unseen && p.id !== 'pause');
  for (const stop of stops.slice(1)) {
    const next = t.right();
    expect(next.id).toBe(stop.id);
    held = t.show();
    expect(targets(held.page)).toEqual(targets(initial.page));
    expect(t.cost()).toBe(before);
    expect(lifts.holds(code)).toBe(true);
    if (next.name.startsWith('tool ')) break;
  }
  const demand = c.ui().handFocus;
  if (!demand || !('tool' in demand)) throw new Error('No tool reached with the key down');
  expect(held.page.controls.some(p => p.name === demand.tool && p.enabled && !p.unseen)).toBe(true);
  const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
  const help = words('run.card.help_' + demand.tool.slice('tool '.length));
  expect(held.page.items.some(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
    && i.sizePx > 0 && !i.clip && clean(i.text) === clean(help))).toBe(true);
  const id = lifts.lift(code, t.opening());
  expect(id).toBe('card:1');
  expect(lifts.lift(code, t.opening())).toBeNull();
  expect(c.pressed()).toBe(true);
  const choice = held.page.controls.find(p => p.id === id && p.enabled && !p.unseen)!;
  c.handFocus(choice);
  expect(c.act(choice.id)).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([1]);
  expect(c.state()!.charges).toEqual(charges);
  expect(c.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS)).toEqual([FIRST_CARD, CARD_TOOLS]);
});

it('PC125: a superseded submission cannot supply a new landing', () => {
  const t = earned(), old = t.show(), before = t.cost(), current = t.show();
  expect(current.frame).not.toBe(old.frame);
  expect(targets(current.page)).toEqual(targets(old.page));
  expect(t.rail.land(code, 'card:1', old.page, old.frame)).toBeNull();
  expect(t.lifts.lift(code, t.opening())).toBeNull();
  expect(t.cost()).toBe(before);
});

it('PC125: stale, competing pointer, cleared rail and dropped key cannot lend a held landing', () => {
  const t = earned();
  for (const loss of ['stale', 'pointer', 'blur', 'drop']) {
    const start = t.show(), before = t.cost();
    t.down();
    const held = t.show();
    if (loss === 'pointer') {
      const tool = held.page.controls.find(p => p.name.startsWith('tool ') && p.enabled && !p.unseen)!;
      const { x, y, width, height } = tool.hit, screen = t.c.screen();
      t.taps.begin({ pointer: 1, id: tool.id, screen: screen.id + '/' + screen.moment,
        x: x + width / 2, y: y + height / 2, along: undefined });
      expect(t.taps.waits(1)).toBe(true);
    }
    if (loss === 'blur') t.rail.clear();
    if (loss === 'drop') t.lifts.drop(code);
    expect(t.propose(loss === 'stale').plan, loss).toBeNull();
    t.taps.drop();
    if (t.lifts.holds(code)) expect(t.propose().plan, loss).toBeNull();
    expect(t.rail.land(code, 'card:1', start.page, start.frame), loss).toBeNull();
    expect(t.cost(), loss).toBe(before);
    // Explicit caller cancellation, not a claim that the rail eats keyup.
    t.lifts.drop(code);
    expect(t.lifts.lift(code, t.opening())).toBeNull();
    expect(t.cost(), loss).toBe(before);
  }
});
