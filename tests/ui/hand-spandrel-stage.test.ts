// 037 / 038 / 057. Headless current-page submissions; no display or GPU claim.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { measureHandArclet } from '../../src/ui/binders/g2/hand-arclet';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Control } from '../../src/ui/compose';
import { codeOf, COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLaid, loadLaid } from '../../src/ui/laid';
import type { LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, saidBy, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';
import { xpNeed } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { healthVars, rankPlaces } from '../../src/ui/bind';
import { itemOf } from '../../src/ui/item-art';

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

it('Rejects covered hidden displaced and interrupted pictures without granting a lesson or taking a choice', () => {
  const c = earn();
  expect(offer(c, start(c, structuredClone(file)), null)).toEqual(declined);
  expect(offer(c, start(c), null, undefined, false, false)).toEqual(declined);
  expect(offer(c, start(c), null, undefined, true)).toEqual(declined);
  const { picture, frame } = offer(c, start(c), null).received[0]!;
  for (const problem of ['hidden', 'covered', 'replaced', 'missing']) {
    let visible = problem !== 'hidden';
    frame.submit(picture, { visible: () => visible, render: p => {
      if (problem === 'covered') visible = false;
      return problem === 'replaced' ? carried(c).page : problem === 'missing' ? null : p;
    } });
    expect(c.handSubmittedPair()).toBe(false);
    expect(seen(c)).toEqual([]);
  }
  for (const problem of ['mixed', 'twin', 'resize']) {
    const other = earn(), session = start(other);
    const before = JSON.stringify([other.state(), other.replay()]);
    const initial = offer(other, session, null);
    const old = initial.page!, finger = down(other, pick(old));
    if (problem === 'resize') {
      other.setWindow(windowOf('ipad'));
      other.setWindow(windowOf('phoneSideways'));
      expect(initial.received[0]!.frame.current(file, old)).toBe(false);
      initial.received[0]!.frame.submit(old, { visible: () => true, render: p => p });
    }
    expect(offer(other, session, problem === 'twin' ? { ...old } : old, finger, problem === 'mixed')).toEqual(declined);
    expect(finger.release(false, old)).toBeNull();
    expect(offer(other, session, old)).toEqual(declined);
    expect(other.handSubmittedPair()).toBe(false);
    expect(seen(other)).toEqual([]);
    expect(hand(other)!.banishAsk).toBeNull();
    expect(JSON.stringify([other.state(), other.replay()])).toBe(before);
  }
  // A single partial receipt could evade handSubmittedPair. Close and check both.
  expect(c.act('card:0')).toBe('input');
  until(c, () => !hand(c));
  expect(seen(c)).toEqual([]);
  console.info('Spandrel guards', JSON.stringify({ seen: seen(c), charges: c.state()!.charges }));
});

function readAll(c: Core, opening: boolean) {
  const draw = start(c), s = c.state()!;
  const saved = () => JSON.stringify([s, c.replay(), c.ui().lessonsSeen, file]);
  const before = saved();
  const elements = structuredClone(file.elements);
  const refs = bindGeneratedLesson(elements, file, s, c.ui());
  expect(refs.map(e => e.text_key)).toEqual(opening ? lesson : []);
  const facts = { faces: bindGeneratedFace(elements, file, s, c.ui()) };
  expect(facts.faces).toHaveLength(3);
  bindGeneratedHud(elements, file, s, c.ui(), c.flashing());
  const slots = elements.filter(e => /^(weapon|relic) slot [0-9]+$/.test(e.name) && !e.hidden);
  console.info('Spandrel earned', JSON.stringify({ hand: hand(c), xp: s.xp, hp: healthVars(s.rider),
    weapons: s.build.weapons, charges: s.charges, seen: seen(c), slots: slots.map(e => e.name),
    words: facts.faces.map(f => [saidBy(f.title), saidBy(f.effect), f.demand]) }));
  const shown = (previous: Composed | null, press?: Press) => {
    const { page, received } = offer(c, draw, previous, press);
    expect(page, 'A live sideways page for earned hand ' + hand(c)!.handNo).not.toBeNull();
    expect(received).toHaveLength(1);
    const receipt = received[0]!;
    expect(receipt.picture).toBe(page);
    expect(receipt.frame.current(file, page)).toBe(true);
    expect(receipt.frame.current(file, { ...receipt.picture })).toBe(false);
    expect(receipt.key).not.toContain('generated hand lesson/');
    const snapshot = marks(receipt.picture);
    if (opening) {
      for (const key of lesson) {
        const range = receipt.picture.depths!.filter(r => r.name.endsWith('/' + key));
        expect(range).toHaveLength(1);
        const { from, to } = range[0]!;
        const ink = receipt.picture.items.slice(from, to).filter(i => i.kind === 'text').map(i => i.text);
        expect(ink).toEqual([words(key)]);
        expect(snapshot.filter(m => m.text === words(key) && m.fit === 1 && !m.clip)).toHaveLength(1);
      }
    } else {
      for (const key of lesson) {
        expect(snapshot.some(m => m.text === words(key))).toBe(false);
        expect(receipt.picture.depths?.some(r => r.name.endsWith('/' + key)) ?? false).toBe(false);
      }
      expect(snapshot.some(m => m.text === words('run.card.hint_read_all') && m.fit === 1)).toBe(true);
    }
    let submitted: Composed | null = null;
    receipt.frame.submit(receipt.picture, { visible: () => receipt.picture === page, render: p => submitted = p });
    expect(submitted).toBe(page);
    expect(c.handSubmittedPair(), 'Only the visible first pair is pending').toBe(opening);
    expect(seen(c)).toEqual(opening ? [] : lesson);
    return receipt;
  };
  const first = shown(null), baseline = targets(first.picture), fixed = marks(first.picture);
  expect(baseline).toHaveLength(7);
  const items = first.picture.items;
  const original = items.every(i =>
    i.kind === 'text' || !i.piece || COMMITTED.parts[i.piece.part] !== undefined);
  const unknown = items.flatMap(i => i.kind !== 'text' && i.piece &&
    COMMITTED.parts[i.piece.part] === undefined && codeOf(COMMITTED, i.piece) === null ? [i.piece.part] : []);
  const health = items.flatMap(i => {
    if (i.kind === 'text' || i.piece?.part !== 'bar.fill.red' || i.alpha <= 0 ||
        COMMITTED.parts[i.piece.part] !== undefined || i.well?.piece.part !== 'bar.health.track') return [];
    const code = codeOf(COMMITTED, i.piece);
    const r = i.rect, clip = i.clip ?? r;
    const width = Math.min(r.x + r.width, clip.x + clip.width, c.layout().widthPx) - Math.max(r.x, clip.x, 0);
    const height = Math.min(r.y + r.height, clip.y + clip.height, c.layout().heightPx) - Math.max(r.y, clip.y, 0);
    return code?.row.kind === 'ramp' && width > 0 && height > 0
      ? [{ part: code.name, kind: code.row.kind, rect: r, alpha: i.alpha, area: width * height }] : [];
  });
  expect(original).toBe(false);
  expect(unknown).toEqual([]);
  expect(health.length).toBeGreaterThan(0);
  expect(fixed.some(m => m.text === words('run.hud.health', healthVars(s.rider)) && m.fit === 1)).toBe(true);
  expect(slots).toHaveLength(12);
  for (const [i, slot] of s.build.weapons.entries()) {
    const host = slots.find(e => e.name === 'weapon slot ' + (i + 1))!;
    expect(itemOf(host.children!.find(k => k.picture)!.picture!)).toBe(slot.item);
    expect(rankPlaces(host).filter(k => k.state?.includes('filled'))).toHaveLength(slot.rank);
  }
  const expected = compose({ ...file, elements: slots }, c.layout(), carried(c).opt);
  for (const item of expected.items.filter(i => i.alpha > 0))
    expect(items).toContainEqual(item);
  const every = plain(fixed.map(m => m.text).join(' '));
  for (const face of facts.faces) {
    for (const e of [face.title, face.effect, ...face.mount ? [face.mount.gains] : []])
      expect(every).toContain(plain(saidBy(e)));
  }
  console.info('HeldOpening', JSON.stringify({ targets: baseline, text: fixed, keyBytes: Buffer.byteLength(first.key) }));
  let last = first;
  for (const item of owners(first.picture)) {
    const owner = owners(last.picture).find(b => b.id === item.id)!;
    const finger = down(c, owner);
    const pressed = shown(last.picture, finger);
    expect(targets(pressed.picture)).toEqual(baseline);
    expect(pressed.key).toBe(first.key);
    c.handRested(settingNumber('level_up_long_press_s'));
    const read = shown(pressed.picture, finger);
    expect(pressed.frame.current(file, pressed.picture)).toBe(false);
    expect(read.key).not.toBe(first.key);
    expect(targets(read.picture)).toEqual(baseline);
    const all = marks(read.picture), extra = all.slice(fixed.length);
    expect(all.slice(0, fixed.length)).toEqual(fixed);
    expect(extra.length).toBeGreaterThan(0);
    const detail = c.ui().handDetail!;
    const notes = plain(extra.map(m => m.text).join(' '));
    if ('card' in detail) {
      expect(owner.id).toBe('card:' + detail.card);
      const face = facts.faces[detail.card]!;
      expect(notes).toContain(plain(saidBy(face.title)));
      if (face.mount) expect(notes).toContain(plain(saidBy(face.mount.benefit)));
    } else {
      expect(detail.tool).toBe(owner.name);
      expect(notes).toContain(plain(words('run.card.help_' + detail.tool.slice('tool '.length))));
    }
    console.info('Spandrel read', JSON.stringify({ hand: hand(c)!.handNo, owner: item.id, detail,
      extra: extra.map(m => m.text), pending: c.handSubmittedPair(), seen: seen(c) }));
    expect(finger.release(true, read.picture)).toBeNull();
    expect(c.ui().handDetail == null).toBe(true);
    last = shown(read.picture);
    expect(last.key).toBe(first.key);
    expect(targets(last.picture)).toEqual(baseline);
    expect(saved()).toBe(before);
  }
  const slide = down(c, pick(last.picture)), off = shown(last.picture, slide);
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const away = owners(off.picture).find(b => b.id === 'card:1')!.hit;
  expect(slide.taps.stays(slide.pointer, away.x + away.width / 2, away.y + away.height / 2,
    (x, y) => stick.rests(x, y))).toBe(false);
  expect(slide.release(true, off.picture)).toBeNull();
  last = shown(off.picture);
  expect(saved()).toBe(before);
  return { draw, last, shown };
}

it('Reads all seven before a fresh Lance tap and keeps the next earned hand readable without repeat credit', () => {
  const c = earn();
  expect(c.handSubmittedPair()).toBe(false);
  expect(seen(c)).toEqual([]);
  expect(hand(c)!.cards[0]!.item).toBe('knight_lance');
  const { draw, last, shown } = readAll(c, true);
  const fresh = down(c, pick(last.picture)), tapped = shown(last.picture, fresh);
  expect(fresh.release(true, tapped.picture)?.id).toBe('card:0');
  expect(c.act('card:0')).toBe('input');
  // Core.act queues the pick. It cannot invalidate the current rendered page by itself.
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(tapped.frame.current(file, tapped.picture)).toBe(true);
  const pressTick = c.state()!.clock.tick, pressGate = c.state()!.run.gateTick;
  expect(c.step()).toBe(true);
  expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: 0, by: 'pick', chosen: 0 });
  expect(c.state()!.clock.tick).toBe(pressTick);
  expect(c.state()!.run.gateTick).toBe(pressGate);
  expect(tapped.frame.current(file, tapped.picture)).toBe(false);
  expect(offer(c, draw, tapped.picture)).toEqual(declined);
  expect(seen(c)).toEqual([]);
  until(c, () => !hand(c));
  expect(seen(c)).toEqual(lesson);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  earnNext(c);
  expect(firstHandLesson(c.state()!, c.ui())).toBeNull();
  expect(tapped.frame.current(file, tapped.picture)).toBe(false);
  expect(c.handSubmittedPair()).toBe(false);
  expect(seen(c)).toEqual(lesson);
  readAll(c, false);
  expect(JSON.stringify(file)).toBe(original);
  expect(c.handSubmittedPair()).toBe(false);
  expect(seen(c)).toEqual(lesson);
});
