// The same portrait source comes back after a turn; its old picture and its old
// contact must not. Model only the delivery of local forms and the display.
import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { formsOf, type Forms } from '../../src/app/forms';
import { restData } from '../../src/app/hand-moment/data';
import { Focus } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { Thumbs } from '../../src/app/inputs/touch';
import { windowRestS } from '../../src/app/open';
import { stickRest } from '../../src/app/stick-look';
import { ThumbWire } from '../../src/app/thumb-wire';
import { stepHz } from '../../src/sim/index';
import { optionNumber, ticksOf } from '../../src/sim/contract/index';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Control } from '../../src/ui/compose';
import { addressOf, COMMITTED, heldIn, wellOf } from '../../src/ui/kit-register';
import { hasLayout, layoutPath, type LayoutFile } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

function hand(c: Core) {
  const h = c.state()!.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function until(c: Core, done: () => boolean) {
  for (let i = 0; i < handLimit() && !done(); i++) c.step();
  expect(done()).toBe(true);
}
const ready = (c: Core) => until(c, () => c.screen().id === 'level_up'
  && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom);
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS) ?? [];
const actions = (c: Core) => c.replay()!.inputs.filter(i =>
  ['pick', 'reroll', 'hold', 'skip', 'banish', 'confirm', 'cancel'].includes(i.type));
function deal(c: Core) {
  const { cards, op, handNo, cost, banishAsk } = hand(c)!;
  return structuredClone({ cards, op, handNo, cost, banishAsk, charges: c.state()!.charges,
    tick: c.state()!.clock.tick, mode: c.ui().handMode, open: c.ui().handOpen, actions: actions(c), seen: seen(c) });
}

function picture(c: Core, forms: Forms) {
  const screen = c.screen(), lay = c.layout(), pct = c.store.textSizePct();
  expect(screen.id).toBe('level_up');
  expect(forms.state(lay.family, pct)).toBe('held');
  const sibling = (moment: string) => hasLayout(screen.id, moment, lay.family, pct)
    ? forms.get(screen.id, moment, lay.family, pct) : null;
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const source = room.file;
  const inputs = () => JSON.stringify([source, c.ui(), c.state()!.run.overlay, c.state()!.charges, lay]);
  const before = inputs();
  const laid = bound(screen.id, source, c.state(), c.ui(), !c.fixed(), room.sibling, c.view(), c.flashing());
  const key = JSON.stringify([screen, false, lay, pct, {}, c.saveStands(), laid === source ? 0 : laid.elements]);
  expect(key).not.toContain('carried hand lesson/');
  const seal = c.prepareHand(source, laid);
  const page = compose(laid, lay, { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, cut: part => COMMITTED.parts[part] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h), shut: c.shut });
  // Register residency and form readiness, not a claim about GPU texture uploads.
  const run = heldIn(COMMITTED, 'run', lay.family);
  for (const tool of ['banish', 'reroll', 'hold', 'skip']) {
    expect(run).toContain(addressOf(COMMITTED.parts['icon.tool.' + tool]!.file));
  }
  const frame = seal?.(page) ?? null;
  expect(inputs()).toBe(before);
  return { source, page, frame };
}
type Shot = ReturnType<typeof picture>;
function stale(old: Shot) {
  if (!old.frame) return;
  expect(old.frame.current(old.source, old.page)).toBe(false);
  old.frame.submit(old.page, { visible: () => true, render: p => p });
}
function row(page: Composed, id: string) {
  const control = page.controls.find(t => t.id === id && t.name !== PANE && t.enabled && !t.unseen);
  expect(control, id).toBeDefined();
  return control!;
}
const point = ({ hit }: Control) => ({ x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 });
function under(page: Composed, p: ReturnType<typeof point>) {
  return [...page.controls].reverse().find(({ enabled, unseen, hit }) => enabled && !unseen
    && hit.x <= p.x && p.x < hit.x + hit.width && hit.y <= p.y && p.y < hit.y + hit.height) ?? null;
}

async function ride(pct: number, submit: boolean, refill: boolean) {
  // The IO seam reads carried files only. Each delivery crosses a microtask,
  // so we can reach the end of the resize rest before the new family arrives.
  const held = new Map<string, LayoutFile>();
  const forms = formsOf({
    loaded: (...args) => held.get(layoutPath(...args)) ?? null,
    async load(id, moment, family, size) {
      const file = layoutFile(id, moment, family, size / 100);
      await Promise.resolve();
      held.set(layoutPath(id, moment, family, size), file);
      return file;
    },
  });
  expect(await forms.hold('upright_phone', pct)).toBe(true);
  let pending: Promise<boolean> | null = null;
  const c = createCore({ window: windowOf('phoneUpright'), seed: SEED, handMoment: true,
    forms(family, size, now) {
      if (now) pending = forms.hold(family, size, true);
      return forms.state(family, size);
    } });
  c.setTextSize(pct);
  toHand(c);
  ready(c);
  expect(hand(c)!.handNo).toBe(FIRST);
  expect(hand(c)!.cards).toHaveLength(3);
  const taps = new TapWatch(), focus = new Focus();
  const thumbs = new Thumbs(1, name => c.store.setting(name));
  const scale = () => c.layout().scale * c.window().deviceScale;
  const wire = new ThumbWire(thumbs, { pxPerPt: scale, restAt: () => stickRest(c.window(), c.layout()),
    rest: () => c.steer(0, 0) });
  const shot = () => picture(c, forms);
  let pointer = 0;
  function down(page: Composed, id: string) {
    const target = row(page, id), p = point(target);
    expect(under(page, p)?.id).toBe(id);
    expect(c.pressed(p)).toBe(true);
    c.setRideDevice('touch');
    expect(c.handRest(target)).toBe(true);
    thumbs.stick.fit(scale());
    const along = (p.x - target.drawn.x) / target.drawn.width;
    taps.begin({ pointer: ++pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...p, along });
    return { pointer, id, enabled: target.enabled };
  }
  function up(contact: ReturnType<typeof down>, page: Composed, id: string, elapsed: number) {
    const end = point(row(page, id));
    expect(under(page, end)?.id).toBe(id);
    taps.stays(contact.pointer, end.x, end.y, (x, y) => thumbs.stick.rests(x, y));
    const tap = releaseHand(c, taps, contact, contact.pointer, true, elapsed, p => under(page, p), end);
    if (!tap) return null;
    focus.press(c.screen(), tap.id);
    return c.act(tap.id, tap.along);
  }
  function tap(id: string) {
    const page = shot().page;
    return up(down(page, id), page, id, 1 / stepHz());
  }
  const portrait = shot();
  if (pct === 125) {
    expect(portrait.frame?.current(portrait.source, portrait.page)).toBe(true);
    expect(portrait.page.items.some(i => i.kind === 'text' && i.alpha > 0
      && i.text.replace(/\s+/g, ' ').trim() === words(FIRST_CARD))).toBe(true);
  }
  if (refill) {
    const prior = deal(c);
    expect(tap('run.card.tool_banish')).toBe('screen');
    expect(tap('card:0')).toBe('input');
    c.step();
    expect(c.screen().id).toBe('banish_confirm');
    expect(hand(c)!.banishAsk).toBe(0);
    expect(c.act('run.card.banish_confirm')).toBe('input');
    c.step();
    expect(hand(c)!.op).toBe(prior.op + 1);
    expect(hand(c)!.cards[0]).not.toEqual(prior.cards[0]);
    expect(c.state()!.charges.banish).toBe(prior.charges.banish - 1);
    expect(actions(c).map(i => i.type)).toEqual(['banish', 'confirm']);
    stale(portrait);
    ready(c);
  }
  const initial = deal(c);
  const read = restData().longPressS;
  for (const sideways of [true, false]) {
    const old = shot();
    const contact = down(old.page, 'card:0');
    for (let n = 1; n < ticksOf(read); n++) c.step();
    expect(c.ui().handDetail ?? null).toBeNull();
    c.step();
    expect(c.ui().handDetail).toEqual({ card: 0 });
    const reading = shot();
    expect(row(reading.page, 'card:0').hit).toEqual(row(old.page, 'card:0').hit);
    const turns = c.turnsLaid(), layout = c.layout(), start = c.replay()!.inputs.length;
    const next = sideways ? 'sideways_phone' : 'upright_phone';
    const rotate = () => c.setWindow(windowOf(sideways ? 'phoneSideways' : 'phoneUpright'));
    if (reading.frame) {
      expect(reading.frame.current(reading.source, reading.page)).toBe(true);
      reading.frame.submit(reading.page, { visible: () => true, render(p) { rotate(); return p; } });
    } else rotate();
    stale(old);
    expect(shot().frame).toBeNull();
    for (let n = 0; n < Math.round(windowRestS() * stepHz()); n++) c.step();
    expect(c.layout()).toBe(layout);
    expect(c.state()!.run.frozen).toBe(true);
    stale(reading);
    expect(deal(c)).toEqual(initial);
    if (sideways) {
      expect(forms.state(next, pct)).toBe('coming');
      c.step();
      expect(c.turnsLaid()).toBe(turns);
      expect(c.layout()).toBe(layout);
      expect(await pending).toBe(true);
    }
    expect(forms.state(next, pct)).toBe('held');
    c.step();
    expect(c.layout().family).toBe(next);
    expect(c.turnsLaid()).toBe(turns + 1);
    expect(c.screen().id).toBe('pause');
    // game.ts turnSeen: only the settled turn retires the page's contact.
    expect(wire.turned(c.turnsLaid())).toBe(true);
    taps.drop();
    c.handCancel();
    expect(wire.turned(c.turnsLaid())).toBe(false);
    const resumedAt = c.state()!.run.gateTick;
    expect(c.pressed()).toBe(true);
    expect(c.act('run.pause.resume')).toBe('input');
    c.step();
    expect(c.state()!.run.gateTick).toBeLessThan(hand(c)!.inputFrom);
    expect(hand(c)!.inputFrom - resumedAt).toBe(ticksOf(optionNumber(c.state()!, c.data, 'cardInputDelayS')));
    expect(c.handRest(row(shot().page, 'card:0'))).toBe(false);
    ready(c);
    const live = shot();
    stale(old);
    stale(reading);
    stale(portrait);
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(up(contact, live.page, sideways ? 'run.card.tool_reroll' : 'card:1', read)).toBeNull();
    c.step();
    expect(deal(c)).toEqual(initial);
    expect(c.replay()!.inputs.slice(start).map(i => i.type).filter(t => ['freeze', 'thaw', 'pause', 'resume'].includes(t)))
      .toEqual(['freeze', 'thaw', 'pause', 'resume']);
  }
  const fresh = shot();
  expect(fresh.source).toBe(portrait.source);
  if (pct === 125) {
    expect(fresh.frame?.current(fresh.source, fresh.page)).toBe(true);
    expect(fresh.frame!.current(fresh.source, portrait.page)).toBe(false);
    fresh.frame!.submit(fresh.page, { visible: () => submit, render: p => p });
  }
  expect(seen(c)).toEqual([]);
  expect(tap('card:1')).toBe('screen');
  expect(c.ui().handOpen).toBe(1);
  expect(actions(c)).toEqual(initial.actions);
  expect(tap('card:1')).toBe('input');
  c.step();
  expect(c.ui().handMoment?.name).toBe('choice');
  until(c, () => hand(c)?.handNo !== FIRST);
  expect(actions(c).slice(initial.actions.length)).toMatchObject([{ type: 'pick', position: 1 }]);
  expect(c.state()!.charges).toEqual(initial.charges);
  expect(seen(c)).toEqual(submit ? [FIRST_CARD] : []);
}

it('Rotating a held card rejects the old lift and receipt but a fresh reading and tap still work', () => {
  return ride(125, false, false).then(() => ride(125, true, false)).then(() => ride(150, false, true));
});
