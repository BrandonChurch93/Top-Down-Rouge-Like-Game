import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handLessonLaid } from '../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';

const tips = [FIRST_CARD, CARD_TOOLS];
const lit = (v: Item) => v.alpha > 0 && v.rect.width > 0 && v.rect.height > 0
  && (v.kind === 'text' ? v.color.alpha > 0 && !!v.text : !!(v.piece || v.art || v.fill?.alpha || v.stroke?.alpha));
const foot = (r: Rect) => r.y + r.height;
const laps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < foot(b) && b.y < foot(a);
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.x + a.width <= b.x + b.width && a.y >= b.y && foot(a) <= foot(b);
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

it.each(['visible', 'hidden', 'reduced motion'])('live 1x upright lessons through Lance: %s at 150%', async mode => {
  await widths();
  const reduced = mode === 'reduced motion', visible = mode !== 'hidden';
  const family = 'upright_phone', pct = 150;
  const core = createCore({ seed: 20261202, handMoment: true, window: { name: null, width: 393, height: 852,
    deviceScale: 1, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } } });
  core.setTextSize(pct);
  core.setReduceMotion(reduced ? 'on' : 'off');
  for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
    await loadLayout('level_up', formMoment('level_up', m, family, pct), family, pct);
  await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
  await loadLayout('hud', 'hud_wave', family, pct);
  for (const m of Object.values(HAND_MOMENTS)) await loadLayout(screens[0], m, family, pct);
  core.setRideDevice('touch');
  core.act('menu.title.ride');
  const hand = () => {
    const h = core.state()!.run.overlay;
    return h?.kind === 'hand' ? h : null;
  };
  const seen = () => core.ui().lessonsSeen?.filter(k => tips.includes(k));
  function until(done: () => boolean) {
    for (let i = 0; i < handLimit(); i++) {
      if (done()) return;
      core.step();
    }
    throw new Error('No hand transition from ' + core.screen().id);
  }
  function rest(no: number) {
    until(() => hand()?.handNo === no && core.ui().handMoment?.name === 'rest'
      && core.state()!.run.gateTick >= hand()!.inputFrom);
  }
  function read(label: string, key?: string) {
    const { id, moment } = core.screen(), ui = core.ui();
    expect([ui.lesson?.device, ui.handMoment?.name]).toEqual(['touch', 'rest']);
    const held = (s: string, m: string) => loadedLayout(s, m, family, pct);
    const sibling = (m: string) => held(id, m);
    const file = sibling(formMoment(id, moment!, family, pct))!;
    const room = roomUnderBanner(id, file, moment, core.banner(), sibling);
    const ordinary = bound(id, room.file, core.state(), ui, true, room.sibling, core.view(), core.flashing(),
      'presenter', false, () => {});
    const laid = overRide(underBanner(id, core.saveStands(), ordinary, held)!);
    const seal = id === 'level_up' ? core.prepareHand(room.file, laid) : null;
    const page = compose(laid, core.layout(), { overScene: true, words, nameOf, deviceScale: 1, shut: core.shut,
      cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, s) => iconWidth(COMMITTED, p, s) });
    const ink = page.items.filter(lit);
    const pieces = (part: string) => ink.flatMap(v => v.kind === 'rect' && v.piece?.part === part ? [v.rect] : []);
    const labels = ink.flatMap(v => v.kind === 'text' ? [v] : []);
    const captions = labels.filter(v => tips.some(k => words(k) === clean(v.text)));
    expect(captions.map(v => clean(v.text)), label).toEqual(key ? [words(key)] : []);
    expect(handLessonLaid(core.state()!, ui, core.screen(), family, pct), label).toEqual(key ? [key] : []);
    expect('lessonLane' in laid).toBe(false);
    const plates = pieces('plate.lesson');
    expect(plates, label).toHaveLength(key ? 1 : 0);
    if (key) {
      const host = plates[0]!, text = captions[0]!;
      const lesson = held(screens[0], key === FIRST_CARD ? HAND_MOMENTS.first : HAND_MOMENTS.second)!;
      const sample = platesOf(lesson.elements)[0]!.lines[0]!;
      const rows = text.told ?? [text.text], measure = lineMeasure(sample.style, text.weight, text.tracking)!;
      expect([text.sizePx, text.fit ?? 1, !!(text.clip || text.fade || text.ends), clean(rows.join(' '))])
        .toEqual([sizeAt(sample, lesson), 1, false, words(key)]);
      expect(rows).toHaveLength(sample.lines ?? 1);
      for (const row of rows) expect(measure(row, text.sizePx)).toBeLessThanOrEqual(text.rect.width);
      expect(rows.length * text.lineHeight * text.sizePx).toBeLessThanOrEqual(text.rect.height + 1e-7);
      expect(inside(text.rect, host) && inside(host, core.layout().safe)).toBe(true);
      expect(pieces('plate.lesson.stud')).toHaveLength(2);
      expect(labels.filter(v => laps(host, v.rect))).toEqual([text]);
      expect(ink.slice(ink.indexOf(text) + 1).filter(v => laps(text.rect, v.rect))).toEqual([]);
      expect(page.controls.filter(c => laps(host, c.hit) || laps(host, c.drawn))).toEqual([]);
      // A plate can pass every direct collision test while forcing the
      // presenter to abandon the gear and return the unframed stock page.
      const slots = [...pieces('slot.hud'), ...pieces('slot.hud.final')];
      expect(slots, label).toHaveLength(12);
      expect(pieces('bar.xp.track')).toHaveLength(1);
      const divider = pieces('divider.star')[0]!, tools = pieces('badge.count');
      expect(tools).toHaveLength(3);
      const cards = page.controls.filter(c => c.enabled && c.id.startsWith('card:'));
      expect(cards).toHaveLength(3);
      const tags = labels.filter(v => v.text === words('run.card.badge_new'));
      expect(tags, label).toHaveLength(3);
      const stack = [host, ...cards.map(c => c.drawn), ...tags.map(t => t.rect)];
      const above = Math.min(...stack.map(r => r.y)) - foot(divider);
      const below = Math.min(...tools.map(r => r.y)) - Math.max(...stack.map(foot));
      expect(Math.min(above, below), label).toBeGreaterThanOrEqual(2);
      expect(Math.abs(above - below), label).toBeLessThanOrEqual(1);
      expect(slots.every(r => foot(r) < divider.y)).toBe(true);
      for (const c of hand()!.cards) expect(labels.filter(v => v.text === nameOf(c.item!))).toHaveLength(1);
      for (const t of labels) expect(labels.some(v => v !== t && laps(v.rect, t.rect)), t.text).toBe(false);
      expect(labels.some(v => clean(v.text) === words('run.card.hint_read_all'))).toBe(false);
    }
    // A modeled visible surface. Only what this presenter submitted can earn credit.
    const frame = seal?.(page);
    if (key) expect(frame, label).toBeDefined();
    frame?.submit(page, { visible: () => visible, render: picture => picture });
    expect(seen(), label).toEqual(hand()?.handNo === 2 && visible && !reduced ? [FIRST_CARD] : []);
    return page;
  }
  function tap(page: Composed, id: string, result: 'input' | 'screen') {
    const active = page.controls.filter(t => t.enabled && !t.unseen);
    const target = active.find(t => t.id === id)!;
    const r = target.hit, x = r.x + r.width / 2, y = r.y + r.height / 2;
    expect(active.filter(t => x >= t.hit.x && x < t.hit.x + t.hit.width && y >= t.hit.y
      && y < t.hit.y + t.hit.height).map(t => t.id)).toEqual([id]);
    if (id !== 'run.card.cancel') {
      expect(core.handRest(target)).toBe(true);
      expect(core.handLift()).toBe('tap');
    }
    expect(core.act(id)).toBe(result);
    expect(core.step()).toBe(true);
  }
  rest(1);
  expect(core.layout()).toMatchObject({ family, widthPx: 393, heightPx: 852, pxPerUnit: 1 });
  expect(core.ui().handMoment?.parts.rays).toBe(reduced ? 'still' : 'turning');
  expect(core.state()!.meta.start.level).toBe('LA1.1');
  expect(hand()!.cards[0]).toMatchObject({ item: 'knight_lance', rank: 1 });
  expect(hand()!.cards[1]).toMatchObject({ item: 'blight_curse', isNew: true });
  if (reduced || !visible) {
    // Leave the calm layout alone. A measured normal plate on a hidden
    // surface is no more a receipt than a plate that was never laid.
    tap(read('first', reduced ? undefined : FIRST_CARD), 'card:0', 'input');
    rest(2);
    expect(seen()).toEqual([]);
    tap(read('second', reduced ? undefined : CARD_TOOLS), 'card:0', 'input');
    until(() => hand()?.handNo !== 2);
    expect(seen()).toEqual([]);
    return;
  }
  const hold = 'run.card.tool_hold', banish = 'run.card.tool_banish';
  tap(read('initial', FIRST_CARD), hold, 'screen');
  tap(read('Hold'), hold, 'screen');
  tap(read('Hold off', FIRST_CARD), banish, 'screen');
  tap(read('Banish'), banish, 'screen');
  tap(read('Banish off', FIRST_CARD), banish, 'screen');
  tap(read('Banish again'), 'card:1', 'screen');
  tap(read('Blight open'), 'card:1', 'input');
  expect(hand()!.banishAsk).toBe(1);
  tap(read('Ask'), 'run.card.cancel', 'input');
  rest(1);
  expect(core.ui().handOpen).toBe(1);
  tap(read('Cancel', FIRST_CARD), 'card:0', 'screen');
  expect(seen()).toEqual([]);
  tap(read('Lance open', FIRST_CARD), 'card:0', 'input');
  rest(2);
  expect(core.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
  expect(seen()).toEqual([FIRST_CARD]);
  tap(read('next offer', CARD_TOOLS), 'card:0', 'input');
  until(() => hand()?.handNo !== 2);
  expect(seen()).toEqual(tips);
}, RIDES_LOOP_MS);
