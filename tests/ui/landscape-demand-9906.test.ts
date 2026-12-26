// The first deal has no gain under the attack. Follow a real Lance choice
// to the next earn, where the cropped and full-width tables put it in
// different places. Use the live pack, contact, receipt and composed words.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { restData } from '../../src/app/hand-moment/data';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { overRide } from '../../src/app/title-art';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import type { TransitDraw, TransitPage } from '../../src/ui/binders/g2/hand-transit';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import type { Line } from '../../src/ui/card-lines';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { fittedTransept } from '../../src/ui/lay-transept';
import { loadLayout, loadedLayout } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { referenceInsets, referenceSize, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo } from '../app/helpers';

const family = 'sideways_phone', pct = 150;
const { id, moment } = HAND_STANDARD;
const held = (s: string, m: string) => loadedLayout(s, m, family, pct);
const norm = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const say = (l: Line) => words(l.key, l.vars);
const foot = (r: Rect) => r.y + r.height;
const inside = (r: Rect, b: Rect) => r.x >= b.x && r.x + r.width <= b.x + b.width && r.y >= b.y && foot(r) <= foot(b);
const hand = (c: Core) => {
  const h = c.state()!.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
type Glass = 'reference' | 'uncut' | 'ordinary';
type Ink = Extract<Item, { kind: 'text' }>;
const ink = (page: Composed, text: string) => page.items.filter((t): t is Ink =>
  t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && norm(t.text) === norm(text));
const target = (page: Composed, key: string) => {
  const shown = page.controls.filter(t => t.id === key && t.enabled && !t.unseen && t.name !== 'card pane');
  expect(shown, key).toHaveLength(1);
  return shown[0]!;
};

beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  const forms = formsOf();
  await forms.hold(family, pct, true);
  expect(forms.state(family, pct)).toBe('held');
});

function picture(c: Core, glass: Glass, previous: TransitPage | null = null, press?: string) {
  const state = c.state()!, facts = c.ui(), h = hand(c)!;
  const room = roomUnderBanner(id, held(id, moment)!, moment, c.banner(), m => held(id, m));
  const view = c.view(), flashing = c.flashing();
  const settled = facts.handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom && !facts.handFocus;
  let projected = false;
  const original = bound(id, room.file, state, facts, true, room.sibling, view, flashing, 'presenter', false,
    () => { projected = true; });
  let contact: TransitDraw['contact'] = null;
  if (previous && press) {
    const t = target(previous.page, press), { x, y, width, height } = t.hit;
    const taps = new TapWatch(), pointer = 1;
    taps.begin({ pointer, screen: id + '/' + moment, id: press, x: x + width / 2, y: y + height / 2, along: .5 });
    contact = { taps, rest: { pointer, id: press, enabled: t.enabled }, page: previous.page, frame: previous.frame };
  }
  const fit = settled && glass !== 'ordinary' ? fittedTransept(original,
    { core: c, state, facts, room, view, flashing, previous, contact }) : null;
  if (settled) expect(fit ? !!fit.standing : projected).toBe(true);
  const dressed = overRide(underBanner(id, c.saveStands(), fit?.laid ?? original, held)!);
  const seal = c.prepareHand(room.file, dressed);
  const page = compose(dressed, c.layout(), { words, nameOf, overScene: true, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: k => !!COMMITTED.parts[k],
    well: (part, rect) => wellOf(COMMITTED, part, rect), iconWidth: (part, z) => iconWidth(COMMITTED, part, z) });
  const frame = seal?.(page) ?? null;
  const standing = fit && frame ? fit.standing?.(page, frame) : null;
  if (fit) expect(standing?.page === page).toBe(true);
  if (settled) expect(frame?.current(room.file, page)).toBe(true);
  frame?.submit(page, { visible: () => true, render: p => p });
  return { shown: standing ?? { page, frame }, page, projected };
}

function walk(c: Core, until: () => boolean, chase = false) {
  const state = c.state()!;
  for (let fuel = handLimit(); fuel > 0 && !until() && !state.run.end; fuel--) {
    if (chase) {
      let dx = 0, dy = 0, near = Infinity;
      for (const g of state.field.gems) {
        const x = g.pos.x - state.rider.pos.x, y = g.pos.y - state.rider.pos.y, d = Math.hypot(x, y);
        if (d > 0 && d < near) { dx = x / d; dy = y / d; near = d; }
      }
      c.steer(Math.round(dx * STEER_GRID), Math.round(dy * STEER_GRID));
    }
    c.step();
  }
  if (chase) c.steer(0, 0);
  expect(until()).toBe(true);
}

async function earn(glass: Glass) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const ref = referenceSize(family), d = glass === 'ordinary' ? 1 : ref.pxPerPt;
  const insets = glass === 'reference' ? referenceInsets(family) : { top: 0, bottom: 0, left: 0, right: 0 };
  const c = createCore({ saves, seed: SEED, handMoment: true, window: { name: null, touch: true,
    width: ref.width * d, height: ref.height * d, deviceScale: d, insets } });
  c.setTextSize(pct);
  c.onLandAsk = () => {};
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  c.landAnswer(true);
  stepTo(c, id);
  const s = c.state()!;
  const unlocked = () => c.ui().handMoment?.name === 'rest' && s.run.gateTick >= hand(c)!.inputFrom;
  expect(hand(c)).toMatchObject({ handNo: 1, op: 1, level: 2 });
  walk(c, unlocked);
  const first = picture(c, glass).page;
  expect(ink(first, words(FIRST_CARD))).toHaveLength(1);
  for (const o of captureHandFaces(s)) {
    expect(ink(first, say(o.partner!))).toHaveLength(0);
    if (o.mount) expect(ink(first, say(o.mount.gains))).toHaveLength(0);
  }
  const lance = target(first, 'card:0');
  expect(c.handRest(lance)).toBe(true);
  expect(c.handLift(0)).toBe('tap');
  expect(c.act(lance.id)).toBe('input');
  walk(c, () => !hand(c));
  expect((await saves.retry()).saved).toBe(true);
  walk(c, () => !!hand(c), true);
  expect(hand(c)).toMatchObject({ handNo: 2, level: 3, op: 1 });
  expect(c.ui().lessonsSeen).toContain(FIRST_CARD);
  const faces = captureHandFaces(s);
  expect(faces.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const detail = faces.map(o => [o.element!, o.partner!, ...o.body.slice(1),
    ...(o.mount ? [o.mount.stageWord, o.mount.gains, o.mount.benefit] : [])].map(say));
  // The generic opening is a different carrier. Record its ink and the
  // changeover; don't make its incidental text a contract of the fitted row.
  const trace = [];
  for (let fuel = handLimit(); !unlocked() && fuel > 0; fuel--) {
    const { page, projected } = picture(c, glass);
    const extra = detail.flat().filter(v => ink(page, v).length);
    trace.push([c.ui().handMoment?.step, s.run.gateTick, projected, extra,
      page.controls.filter(t => t.id.startsWith('card:') && !t.unseen).map(t => t.drawn)]);
    c.step();
  }
  expect(unlocked()).toBe(true);
  const base = picture(c, glass);
  console.info('H2 carrier', glass, JSON.stringify({ trace, at: s.run.gateTick, open: hand(c)!.inputFrom,
    extra: detail.flat().filter(v => ink(base.page, v).length),
    boxes: faces.map((_, i) => target(base.page, 'card:' + i).drawn) }));
  const frozen = () => JSON.stringify([s.build, s.run.overlay, s.xp, s.charges, c.replay()!.inputs,
    c.ui().lessonsSeen, saves.account().first_ride]);
  return { c, faces, base, detail, frozen };
}

async function inspect(glass: Glass) {
  const { c, faces, base, detail, frozen } = await earn(glass);
  const before = frozen(), delay = restData().longPressS, leaks: string[] = [];
  const check = (page: Composed, when: string, owner = -1) => {
    expect(frozen()).toBe(before);
    expect(ink(page, words(CARD_TOOLS))).toHaveLength(1);
    expect(ink(page, words('run.card.partner_evo'))).toHaveLength(3);
    expect(page.controls.map(t => [t.id, t.hit, t.drawn])).toEqual(base.page.controls.map(t => [t.id, t.hit, t.drawn]));
    const pips = (p: Composed) => p.items.flatMap(t => t.kind === 'rect' && t.alpha && t.piece?.part === 'pips' ? [t.rect] : []);
    expect(pips(page)).toEqual(pips(base.page));
    function whole(text: string) {
      const rows = ink(page, text);
      expect(rows, text).toHaveLength(1);
      const t = rows[0]!, lines = t.told ?? [t.text];
      expect(norm(lines.join(' '))).toBe(norm(text));
      expect(!t.clip && !t.fade && !t.ends && (t.fit ?? 1) === 1 && inside(t.rect, c.layout().safe)).toBe(true);
      expect(lines.length).toBeLessThanOrEqual(t.lines);
      for (const line of lines) expect(lineMeasure('small', t.weight, t.tracking)!(line, t.sizePx)).toBeLessThanOrEqual(t.rect.width + .001);
      return t;
    }
    for (const [i, o] of faces.entries()) {
      const card = target(page, 'card:' + i).drawn;
      const effect = whole(say(o.effect));
      expect(inside(effect.rect, card)).toBe(true);
      expect(effect.rect).toEqual(ink(base.page, say(o.effect))[0]!.rect);
      expect(foot(effect.rect)).toBeLessThan(foot(card));
      expect(ink(page, nameOf(o.card.item!)).filter(t => inside(t.rect, card))).toHaveLength(1);
      expect(pips(page).filter(r => inside(r, card))).toHaveLength(5);
      for (const s of detail[i]!) {
        if (owner === i) whole(s);
        else if (ink(page, s).length) leaks.push(when + ': ' + s);
      }
      if (owner !== i) continue;
      expect(inside(whole(say(o.element!)).rect, card)).toBe(true);
      if (o.mount) {
        const gain = whole(say(o.mount.gains));
        expect(norm(gain.text)).toContain(norm(say(o.mount.name)));
        if (glass === 'reference') expect(inside(gain.rect, card)).toBe(false);
        else {
          whole(say(o.mount.name));
          expect(inside(gain.rect, card)).toBe(true);
          expect(gain.rect.y).toBeGreaterThan(foot(effect.rect));
        }
      }
    }
  };
  check(base.page, 'open');
  for (const [i, key] of ['card:0', 'card:1', 'card:2', 'run.card.tool_hold'].entries()) {
    const t = target(base.page, key);
    expect(c.handRest(t)).toBe(true);
    c.handRested(delay / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    const waiting = picture(c, glass, base.shown, key);
    check(waiting.page, key + ' early');
    c.handRested(delay);
    expect(c.ui().handDetail).toEqual(i < 3 ? { card: i } : { tool: t.name });
    const reading = picture(c, glass, waiting.shown, key);
    check(reading.page, key + ' held', i);
    if (i === 3) expect(ink(reading.page, words('run.card.help_hold'))).toHaveLength(1);
    expect(c.handLift()).toBe('read');
    expect(c.ui().handDetail).toBeNull();
    check(picture(c, glass).page, key + ' lifted');
  }
  const last = target(base.page, 'card:2');
  expect(c.handRest(last)).toBe(true);
  expect(c.handLift(0)).toBe('tap');
  expect(c.act(last.id)).toBe('screen');
  expect(c.ui().handOpen).toBe(2);
  const open = picture(c, glass);
  check(open.page, 'tapped');
  c.handFocus(target(open.page, last.id));
  expect(c.ui().handFocus).toEqual({ card: 2 });
  const focused = picture(c, glass).page;
  for (const line of [faces[2]!.partner!, faces[2]!.mount!.gains]) expect(ink(focused, say(line)).length).toBeGreaterThan(0);
  c.handFocus(null);
  expect(frozen()).toBe(before);
  expect(leaks).toEqual([]);
}

it('keeps the inset Charges deal private until its own card or tool is held', async () => { await inspect('reference'); });
it('reserves the uncut attack and gain without telling the open or adjacent offers', async () => { await inspect('uncut'); });
it('requires demand on the ordinary one-pixel presentation of the same earn', async () => { await inspect('ordinary'); });
