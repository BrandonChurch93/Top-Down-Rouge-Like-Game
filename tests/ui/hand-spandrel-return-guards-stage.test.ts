// 037 / 038 / 057. Headless current-page submissions; no display or GPU claim.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { measureHandArclet } from '../../src/ui/binders/g2/hand-arclet';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Control } from '../../src/ui/compose';
import { codeOf, COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLaid, loadLaid } from '../../src/ui/laid';
import type { LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';
import { xpNeed } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';

const family = 'sideways_phone';
const lesson = [FIRST_CARD, CARD_TOOLS];
const keys = ['level_up', 'hand_standard', family, 125] as const;
let file: LayoutFile, original: string;
beforeAll(async () => {
  await widths();
  file = (await loadLaid(...keys))!;
  expect(loadedLaid(...keys)).toBe(file);
  original = JSON.stringify(file);
});
const plain = (s: string) => s.replace(/[\s\u2060]+/gu, '');
const marks = (page: Composed) => page.items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0
    ? [{ text: i.told?.join(' ') ?? i.text, rect: i.rect, fit: i.fit ?? 1, size: i.sizePx, clip: i.clip }] : []);
const owners = (page: Composed) => page.controls.filter(b => b.name !== 'card pane'
  && (b.id.startsWith('card:') || b.id.startsWith('run.card.tool_')));
const targets = (page: Composed) => owners(page).map(b => [b.id, b.name, b.drawn, b.hit, b.enabled, b.unseen]);

function hand(c: Core) {
  const h = c.state()!.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit() && !c.state()!.run.end; n++) c.step();
  expect(done()).toBe(true);
}
const settled = (c: Core) => !!hand(c) && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom;
function earn() {
  const c = createCore({ seed: SEED, window: windowOf('phoneSideways'), handMoment: true });
  c.setTextSize(125);
  c.setRideDevice('touch');
  toHand(c);
  until(c, () => settled(c));
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(c.screen().moment).toBe(keys[1]);
  expect(c.store.textSizePct()).toBe(keys[3]);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(lesson);
  return c;
}

// The second hand is earned by pursuing gems. No queue, charge, build,
// seed outcome, lesson or time is written by the test.
function earnNext(c: Core) {
  const s = c.state()!, { level, current } = s.xp;
  let gained = 0;
  c.onStep = (_, events) => { for (const e of events) if (e.type === 'xpGained') gained += e.amount; };
  until(c, () => {
    if (hand(c)) return true;
    let least = Infinity, x = 0, y = 0;
    for (const gem of s.field.gems) {
      const dx = gem.pos.x - s.rider.pos.x, dy = gem.pos.y - s.rider.pos.y, d = Math.hypot(dx, dy);
      if (d && d < least) { least = d; x = dx / d; y = dy / d; }
    }
    c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    return false;
  });
  c.steer(0, 0);
  until(c, () => settled(c));
  expect(gained).toBeGreaterThan(0);
  expect(current + gained).toBeCloseTo(xpNeed(level) + s.xp.current);
  expect([s.xp.level, hand(c)!.handNo]).toEqual([3, 2]);
}

function carried(c: Core) {
  const screen = c.screen(), lay = c.layout(), pct = c.store.textSizePct();
  const sibling = (moment: string) => layoutFile(screen.id, moment, lay.family, pct / 100);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, c.banner(), sibling);
  const laid = bound(screen.id, room.file, c.state(), c.ui(), !c.fixed(), room.sibling, c.view(), c.flashing());
  const opt: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, cut: p => COMMITTED.parts[p] !== undefined, well: (p, box) => wellOf(COMMITTED, p, box),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h), shut: c.shut };
  const key = JSON.stringify([screen, false, lay, pct, opt.scroll, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, lay, opt);
  return { key, page, seal, opt };
}
function down(c: Core, owner: Control) {
  const { hit, id, enabled } = owner, taps = new TapWatch(), pointer = 1;
  const end = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  expect(c.handRest(owner)).toBe(true);
  taps.begin({ id, pointer, ...end, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
  const release = (up: boolean, page: Composed) => releaseHand(c, taps, { pointer, id, enabled }, pointer,
    up, undefined, p => page.controls.find(b => p.x >= b.hit.x && p.x < b.hit.x + b.hit.width &&
      p.y >= b.hit.y && p.y < b.hit.y + b.hit.height) ?? null, end);
  return { taps, pointer, end, release };
}
const start = (c: Core, held = file) => measureHandArclet(c, held, lineMeasure('small'))!;
type Press = ReturnType<typeof down>;
type Receipt = ReturnType<NonNullable<ReturnType<Core['prepareHand']>>>;
type Picture = { key: string; picture: Composed; frame: Receipt };
function offer(c: Core, project: ReturnType<typeof start>, previous: Composed | null,
    press?: Press, mixed = false, ready = true) {
  const received: Picture[] = [];
  const taps = press?.taps ?? new TapWatch();
  const tap = press && taps.waiting(press.pointer);
  const control = tap && previous?.controls.find(b => b.id === tap.id);
  const rest = tap && control ? { pointer: tap.pointer, id: control.id, enabled: control.enabled } : null;
  const ownership = { previous, rest, taps, mixed,
    accepts: (p: Composed) => {
      const accepted = ready && p.items.every(i =>
        i.kind === 'text' || !i.piece || COMMITTED.parts[i.piece.part] !== undefined ||
        codeOf(COMMITTED, i.piece) !== null);
      return accepted;
    },
    receive: (picture: Composed, key: string, frame: Receipt) => received.push({ picture, key, frame }) };
  const input = { lastDevice: 'pointer' as const, fingerLast: true, ownership };
  const page = project?.(input, carried(c).opt) ?? null;
  return { page, received };
}
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => lesson.includes(k));
const declined = { page: null, received: [] };
const pick = (page: Composed) => owners(page).find(b => b.id === 'card:0')!;

const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);

function show(c: Core, session: ReturnType<typeof start>, previous: Composed | null, press?: Press) {
  const { page, received } = offer(c, session, previous, press);
  expect(page).not.toBeNull();
  expect(received).toHaveLength(1);
  const receipt = received[0]!;
  expect(receipt.picture).toBe(page);
  expect(receipt.frame.current(file, page)).toBe(true);
  const opening = hand(c)!.handNo === 1;
  const ink = marks(receipt.picture);
  for (const k of lesson) expect(ink.filter(m => m.text === words(k) && !m.clip && m.fit === 1))
    .toHaveLength(opening ? 1 : 0);
  if (!opening) expect(ink.some(m => m.text === words('run.card.hint_read_all') && m.fit === 1)).toBe(true);
  let drawn: Composed | null = null;
  receipt.frame.submit(receipt.picture, { visible: () => true, render: p => drawn = p });
  expect(drawn).toBe(page);
  expect(c.handSubmittedPair()).toBe(opening);
  expect(seen(c)).toEqual(opening ? [] : lesson);
  return receipt;
}

function choose(c: Core, session: ReturnType<typeof start>, old: Picture) {
  const finger = down(c, pick(old.picture));
  const current = show(c, session, old.picture, finger);
  const tap = finger.release(true, current.picture);
  expect(tap?.id).toBe('card:0');
  expect(c.act(tap!.id)).toBe('input');
  expect(finger.release(true, current.picture)).toBeNull();
  expect(c.step()).toBe(true);
  expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0 });
  expect(current.frame.current(file, current.picture)).toBe(false);
  expect(offer(c, session, current.picture)).toEqual(declined);
  until(c, () => !hand(c));
  expect(seen(c)).toEqual(lesson);
}

it('Rejects lost ownership on the second earned hand then accepts a fresh Censer choice exactly once', () => {
  const c = earn(), opening = start(c);
  expect(c.handSubmittedPair()).toBe(false);
  choose(c, opening, show(c, opening, null));
  expect(picks(c)).toEqual([0]);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  earnNext(c);
  const second = hand(c)!, state = c.state()!;
  expect(second.cards.map(v => v.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const originalPlay = () => JSON.stringify([state, c.replay(), c.ui().lessonsSeen, file]);
  const before = originalPlay(), charges = structuredClone(state.charges);
  const unchanged = () => {
    expect(hand(c)).toBe(second);
    expect(second.op).toBe(1);
    expect(second.banishAsk).toBeNull();
    expect(picks(c)).toEqual([0]);
    expect(state.charges).toEqual(charges);
    expect(c.handSubmittedPair()).toBe(false);
    expect(seen(c)).toEqual(lesson);
    expect(firstHandLesson(state, c.ui())).toBeNull();
  };
  unchanged();
  // A bare generated copy cannot become a lesson-free receipt.
  expect(c.prepareHand(file, structuredClone(file))).toBeNull();
  const reading = start(c), page = show(c, reading, null);
  const rims = targets(page.picture);
  expect(rims).toHaveLength(7);
  const longbow = owners(page.picture).find(b => b.id === 'card:2')!;
  const touch = down(c, longbow);
  const pressed = show(c, reading, page.picture, touch);
  expect(page.frame.current(file, page.picture)).toBe(false);
  c.handRested(settingNumber('level_up_long_press_s'));
  const read = show(c, reading, pressed.picture, touch);
  expect(c.ui().handDetail).toMatchObject({ card: 2 });
  expect(targets(read.picture)).toEqual(rims);
  const benefit = marks(read.picture).slice(marks(page.picture).length).map(m => m.text).join(' ');
  expect(plain(benefit)).toContain(plain('Now and then your mount breathes a short cold cone that Chills.'));
  expect(offer(c, reading, read.picture, touch, true)).toEqual(declined);
  expect(read.frame.current(file, read.picture)).toBe(false);
  expect(touch.release(false, read.picture)).toBeNull();
  expect(c.ui().handDetail == null).toBe(true);
  expect(offer(c, reading, read.picture)).toEqual(declined);
  unchanged();
  expect(originalPlay()).toBe(before);

  const surface = start(c);
  const held = show(c, surface, null);
  for (const kind of ['hidden', 'covered', 'displaced']) {
    let visible = kind !== 'hidden', renders = 0;
    const fallback = carried(c).page;
    expect(held.frame.current(file, fallback)).toBe(false);
    held.frame.submit(held.picture, { visible: () => visible, render: p => {
      renders++;
      expect(p).toBe(held.picture);
      if (kind === 'covered') visible = false;
      return kind === 'displaced' ? fallback : p;
    } });
    expect(renders).toBe(1);
    unchanged();
    expect(originalPlay()).toBe(before);
  }
  // A visually identical replacement is not the last owned picture.
  const twin = { ...held.picture };
  expect(held.frame.current(file, twin)).toBe(false);
  expect(offer(c, surface, twin)).toEqual(declined);
  expect(held.frame.current(file, held.picture)).toBe(false);
  expect(offer(c, surface, held.picture)).toEqual(declined);
  unchanged();

  // A lost short press cannot be continued with a new watch.
  const short = start(c), on = show(c, short, null);
  const lost = down(c, pick(on.picture)), waiting = show(c, short, on.picture, lost);
  expect(offer(c, short, waiting.picture)).toEqual(declined);
  expect(waiting.frame.current(file, waiting.picture)).toBe(false);
  lost.taps.drop();
  expect(lost.release(true, waiting.picture)).toBeNull();
  unchanged();
  expect(originalPlay()).toBe(before);

  const rotating = start(c), old = show(c, rotating, null), layout = c.layout();
  const stale = () => {
    expect(old.frame.current(file, old.picture)).toBe(false);
    old.frame.submit(old.picture, { visible: () => true, render: p => p });
    unchanged();
  };
  c.setWindow(windowOf('phoneSideways'));
  expect(c.layout()).toBe(layout);
  stale();
  expect(offer(c, start(c), null)).toEqual(declined);
  until(c, () => c.layout() !== layout && !state.run.frozen && settled(c));
  stale();
  expect(offer(c, rotating, old.picture)).toEqual(declined);
  const fresh = start(c), ready = show(c, fresh, null);
  expect(targets(ready.picture)).toEqual(rims);
  unchanged();
  choose(c, fresh, ready);
  expect(picks(c)).toEqual([0, 0]);
  expect(state.build.weapons.map(w => w.item)).toEqual(['greatsword', 'knight_lance', 'censer']);
  expect(state.charges).toEqual(charges);
  expect(c.handSubmittedPair()).toBe(false);
  expect(JSON.stringify(file)).toBe(original);
  console.info('Return guards', JSON.stringify({ picks: picks(c), benefit, seen: seen(c),
    weapons: state.build.weapons.map(w => w.item), charges: state.charges }));
});
