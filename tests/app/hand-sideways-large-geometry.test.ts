// Geometry only. No prepared frame or submission: live press, render,
// credit and reload are proved separately in hand-sideways-large.test.
import '../ui/fit/limit-loop';
import { buildLargeSideways } from '../../src/ui/lay-transept150';
import { capsOf, deepTail, inkRow } from '../../src/ui/strip-words';
import { frameIn } from '../../src/ui/kit-register';
import { handCards } from '../../src/ui/binders/hand-parts';
import { itemOf } from '../../src/ui/item-art';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { Focus } from '../../src/app/inputs/intents';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { ThumbWire } from '../../src/app/thumb-wire';
import { stickRest } from '../../src/app/stick-look';
import { marginalia } from '../../src/app/hand-marginalia';
import { tabletRoute, tabletTouch, tabletThumbs } from '../../src/app/hand-terrace';
import type { LayoutFile } from '../../src/ui/layouts';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide, withPaintings } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED } from './helpers';
import { formsOf } from '../../src/app/forms';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';

const family = 'sideways_phone', pct = 150, lessons = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => lessons.includes(k));
const hand = (c: Core) => {
  const h = c.state()!.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const text = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const at = (p: Composed, q: { x: number; y: number }) => [...p.controls].reverse().find(t =>
  t.enabled && !t.unseen && q.x >= t.hit.x && q.x < right(t.hit) && q.y >= t.hit.y && q.y < foot(t.hit)) ?? null;
const centre = (b: Rect) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await forms.hold(family, pct, true);
  expect(forms.state(family, pct)).toBe('held');
  for (const m of Object.values(HAND_MOMENTS)) expect(loadedLayout(screens[0], m, family, pct)).not.toBeNull();
});
const forms = formsOf();

function advance(c: Core, done: () => boolean) {
  const limit = handLimit();
  for (let i = 0; i < limit && !done() && !c.state()!.run.end; i++) c.step();
  expect(done()).toBe(true);
}

function bind(c: Core) {
  const state = c.state()!, facts = c.ui(), screen = c.screen(), lay = c.layout();
  const held = (id: string, moment: string) => loadedLayout(id, moment, family, pct);
  const sibling = (m: string) => held(screen.id, m);
  const file = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
  const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
  expect(room.file).toBe(loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct));
  const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, c.view(), c.flashing());
  const dress = (host: LayoutFile) => overRide(underBanner(screen.id, c.saveStands(), host, held)!);
  const ordinary = dress(original);
  const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, {}, c.saveStands(), host === file ? 0 : host.elements]);
  const composePage = (host: LayoutFile) => compose(host, lay, { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  return { room, state, facts, view: c.view(), flashing: c.flashing(), original, ordinary, keyOf, dress, composePage };
}

function title(c: Core, focus: Focus) {
  const screen = c.screen(), lay = c.layout();
  expect(screen).toMatchObject({ id: 'title', moment: 'first_ride' });
  expect([c.state(), lay.family, c.store.textSizePct(), c.window().touch]).toEqual([null, family, pct, true]);
  const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
  const sibling = (m: string) => get(screen.id, m);
  const file = sibling(screen.moment!)!, cut = (p: string) => !!COMMITTED.parts[p];
  function refresh() {
    const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
    const original = bound(screen.id, room.file, c.state(), c.ui(), !c.fixed(), room.sibling, c.view(), c.flashing());
    const laid = withPaintings(underBanner(screen.id, c.saveStands(), original, get)!, cut);
    return compose(laid, lay, { overScene: false, words, nameOf, scroll: {}, shut: c.shut, cut,
      deviceScale: c.window().deviceScale, well: (p, r) => wellOf(COMMITTED, p, r),
      iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  }
  const page = refresh(), surface = {}, taps = new TapWatch(), stick = playerStick(k => c.store.setting(k));
  const thumbs = new Thumbs(1, k => c.store.setting(k)), pxPerPt = () => lay.scale * c.window().deviceScale;
  stick.fit(pxPerPt()); thumbs.fit(pxPerPt());
  const wire = new ThumbWire(thumbs, { pxPerPt, restAt: () => stickRest(c.window(), lay), rest: () => c.steer(0, 0) });
  let fingerLast = false, touch: ReturnType<typeof tabletTouch> = null;
  const live = () => ({ page, frame: null, stale: false, surface, losses: 0, pick: null, mouseAt: null,
    keysThere: false, blocked: tabletThumbs(thumbs) || stick.pointer !== null,
    input: { lastDevice: 'pointer' as const, fingerLast, touch, rest: null, taps, mixed: tabletThumbs(thumbs) } });
  const margin = marginalia(c, live), tablet = tabletRoute(c, live);
  const down = { pointerId: 1, pointerType: 'touch', isPrimary: true, type: 'pointerdown', button: 0, buttons: 1 };
  const ride = page.controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!;
  const point = centre(ride.hit);
  expect(at(page, point)).toBe(ride);
  margin.down(down, point);
  expect(c.pressed(point)).toBe(true);
  expect(tablet.down(down, point)).toBeUndefined();
  c.setRideDevice('touch');
  touch = tabletTouch(c, down, page, null, point);
  fingerLast = true;
  const hit = at(refresh(), point)!;
  expect(hit.id).toBe(ride.id);
  focus.press(c.screen(), hit.id);
  // Outside a list, game.ts acts on DOWN. UP retires the pointer, never a second Ride.
  expect(c.act(hit.id, (point.x - hit.drawn.x) / hit.drawn.width)).toBe('screen');
  const up = { ...down, type: 'pointerup', buttons: 0 };
  margin.up(up, up.type === 'pointerup');
  wire.lifted(up.pointerId); stick.lifted(up.pointerId);
  expect([stick.pointer, thumbs.rides(), thumbs.aims(), taps.waits(up.pointerId)]).toEqual([null, null, null, false]);
  console.info('TITLE742', hit.id, down.type, up.type, JSON.stringify(point));
}

it('keeps the 150% sideways first hand balanced on ink, tails clear of both rims and tools clear of every focus ring', async () => {
  const db = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(db) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.account().first_ride).toEqual([]);
  expect(SEED).toBe(20261202);
  const c = createCore({ seed: SEED, window: { name: null, width: 2556, height: 1179,
    deviceScale: 3, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  c.setTextSize(pct);
  expect(c.window().name).toBeNull();
  expect(saves.account().look).toStrictEqual({});
  expect(Reflect.ownKeys(saves.account().look)).toEqual([]);
  const focus = new Focus();
  let asked = 0;
  c.onLandAsk = () => { asked++; };
  title(c, focus);
  expect([asked, c.asking(), c.state()]).toEqual([1, true, null]);
  c.landAnswer(true);

  expect(c.ui().look).toStrictEqual({});
  advance(c, () => !!hand(c));
  const h = hand(c)!, state = c.state()!;
  expect(c.ui().handMoment?.name).toBe('entrance');
  expect(state.run.gateTick).toBeLessThan(h.inputFrom);
  const opening = bind(c);
  const entrance = opening.composePage(opening.ordinary);
  const controls = entrance.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
  expect(controls.length).toBeGreaterThan(0);
  for (const t of controls) expect(c.handRest(t)).toBe(false);
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(lessons);
  const a = bind(c), arg = { ...a, core: c, contact: null };
  const before = JSON.stringify([a.room.file, a.original, state.xp, h, state.charges]);
  const laid = buildLargeSideways(a.original, arg);
  const page = a.composePage(a.dress(laid));
  expect(JSON.stringify([a.room.file, a.original, state.xp, h, state.charges])).toBe(before);
  const k = c.layout().pxPerUnit, safe = c.layout().safe;
  const pieces = (part: string) => page.items.flatMap(i =>
    i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i.rect] : []);
  const gap = (a: Rect, b: Rect) => Math.max(a.x - right(b), b.x - right(a), a.y - foot(b), b.y - foot(a));
  function read(s: string, size: number, owner: Rect = safe) {
    const found = page.items.filter(text).filter(t => clean(t.text) === clean(s) && t.rect.x >= owner.x
      && t.rect.y >= owner.y && foot(t.rect) <= foot(owner) && right(t.rect) <= right(owner));
    expect(found, s).toHaveLength(1);
    const t = found[0]!;
    expect([t.sizePx, t.fit ?? 1, t.clip, t.fade, t.ends]).toEqual([size * k, 1, undefined, undefined, undefined]);
    const lines = t.told ?? [t.text], measure = lineMeasure('small', t.weight, t.tracking)!;
    expect(clean(lines.join(' '))).toBe(clean(s));
    const extra = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
    lines.forEach((line, i) => expect(Math.max(measure(line, t.sizePx), measure(line, t.sizePx, i + 1 < lines.length))
      + extra).toBeLessThanOrEqual(t.rect.width + .001));
    const caps = capsOf(t.sizePx, t.weight)!;
    const top = inkRow(t.rect, caps, 0, 1) - (t.lift ?? 0) - Math.round(caps);
    const depth = (lines.length - 1) * t.lineHeight * t.sizePx;
    const low = centre(t.rect).y + (depth + Math.round(caps) + 1) / 2 + k / 2 + deepTail(t.sizePx, t.weight)!;
    return { top, low, lines, rect: t.rect };
  }
  const [plate] = pieces('plate.lesson'), [pill] = pieces('pill.dark');
  expect([pieces('plate.lesson').length, pieces('pill.dark').length]).toEqual([1, 1]);
  const visible = page.items.filter(text);
  const labels = (s: string) => visible.filter(t => clean(t.text) === clean(s));
  expect(labels(words(FIRST_CARD))).toHaveLength(1);
  expect(labels(words(CARD_TOOLS))).toHaveLength(0);
  for (const central of [plate, pill]) expect(centre(central).x).toBeCloseTo(centre(safe).x, 5);
  expect(plate.y).toBeGreaterThan(foot(pill));
  const titleInk = read(words('run.card.title'), 44), caption = read(words(FIRST_CARD), 24, plate);
  const buttons = [...pieces('button.round.gold'), ...pieces('button.round.iron')];
  const counts = [...pieces('badge.count'), ...pieces('badge.count.wide')];
  expect([buttons.length, counts.length, pieces('slot.hud').length]).toEqual([4, 4, 12]);
  const outer = c.layout().heightPx - Math.max(...buttons.map(foot));
  const upper = caption.top - foot(pill), highest = Math.min(...counts.map(r => r.y));
  expect(Math.abs(outer - titleInk.top)).toBeLessThanOrEqual(k);
  const minAir = handRoom(loadedLayout(screens[0], HAND_MOMENTS.first, family, handRoomPct())!)!;
  expect(minAir).toBeGreaterThanOrEqual(15.5);
  const targets = page.controls.filter(t => t.enabled && !t.unseen);
  expect(targets).toHaveLength(7);
  for (const t of targets) {
    expect(t.hit).toEqual(t.drawn);
    for (const other of targets) if (other !== t) expect(gap(t.hit, other.hit)).toBeGreaterThanOrEqual(9 * k);
    for (const badge of counts) if (at(page, centre(badge)) !== t) expect(gap(t.hit, badge)).toBeGreaterThanOrEqual(9 * k);
  }
  const cards = handCards(laid.elements);
  // X alone falsely counted the gold and kills supports as two more
  // badges on Troll's Heart. Require every plain pill to have one owner.
  const faces = captureHandFaces(state), plain = pieces('pill.dark.plain');
  const inside = (outerBox: Rect, q: { x: number; y: number }) =>
    q.x >= outerBox.x && q.x < right(outerBox) && q.y >= outerBox.y && q.y < foot(outerBox);
  const contents = (b: Rect) => visible.filter(t => inside(b, centre(t.rect)));
  const owners = new Set<Rect>();
  expect(plain).toHaveLength(7);
  expect(plain.length).toBe(2 + faces.flatMap(o => o.badges).length);
  for (const [i, b] of plain.entries()) {
    for (const other of plain.slice(i + 1)) expect(gap(b, other)).toBeGreaterThan(0);
    for (const central of [plate, pill]) expect(gap(b, central)).toBeGreaterThan(0);
  }
  const hud = laid.elements.filter(e => e.part === 'pill.dark.plain');
  expect(hud.map(e => [e.name, e.pin])).toEqual([['gold plate', 'top_right'], ['kills plate', 'top_right']]);
  const pause = page.controls.find(t => t.id === 'pause')!.drawn;
  for (const [i, [field, part, value]] of ([
    ['gold', 'icon.coin', String(state.gold.collected)], ['kills', 'icon.boss_skull', String(state.stats.kills)],
  ] as const).entries()) {
    expect(laid.elements.filter(e => e.name === field + ' icon').map(e => e.part)).toEqual([part]);
    expect(laid.elements.filter(e => e.name === field).map(e => e.text_key)).toEqual(['run.hud.' + field]);
    const icons = pieces(part);
    expect(icons).toHaveLength(1);
    const supports = plain.filter(b => inside(b, centre(icons[0]!)));
    expect(supports).toHaveLength(1);
    const b = supports[0]!;
    expect(b).toBe(plain[i]);
    expect(contents(b).map(t => clean(t.text))).toEqual([value]);
    expect(labels(value)).toHaveLength(1);
    expect(gap(b, pause)).toBeGreaterThan(0);
    for (const t of targets) expect(gap(b, t.hit)).toBeGreaterThan(0);
    owners.add(b);
  }
  for (const key of new Set(faces.flatMap(o => o.badges)))
    expect(labels(words(key))).toHaveLength(faces.filter(o => o.badges.includes(key)).length);
  const measured = faces.map((o, i) => {
    const r = targets.find(t => t.id === 'card:' + i)!.drawn, row = cards[i]!;
    expect(pieces(i === c.ui().handOpen ? 'card.frame.gold' : 'card.frame.default')).toContainEqual(r);
    expect(row.children!.flatMap(e => e.picture ? [itemOf(e.picture)] : [])).toEqual([o.card.item, ...o.partners]);
    const lower = highest - foot(r);
    expect(Math.abs(upper - lower)).toBeLessThanOrEqual(k);
    const kind = read(words(o.kindKey), 16.5, r), name = read(nameOf(o.card.item!), 19, r);
    const body = read(words(o.effect.key, o.effect.vars), 19.5, r);
    expect(foot(kind.rect)).toBeLessThan(name.rect.y);
    expect(foot(name.rect)).toBeLessThan(body.rect.y);
    expect(body.lines.length).toBeLessThanOrEqual(3);
    read(words('run.card.partner_evo'), 16.5, r);
    const band = Math.max(...['card.frame.default', 'card.frame.gold'].map(p => frameIn(COMMITTED, p, row.slice_pt)!.band));
    const tail = (foot(r) - body.low) / k - band;
    expect(tail).toBeGreaterThanOrEqual(1);
    const tags = plain.filter(b => b.x >= r.x && right(b) <= right(r) && b.y < r.y && foot(b) > r.y);
    expect(row.children!.filter(e => e.part === 'pill.dark.plain').map(e => [e.name, e.text_key]))
      .toEqual(o.badges.map(key => ['badge ' + words(key), key]));
    expect(tags.length).toBe(o.badges.length);
    for (const [j, b] of tags.entries()) {
      expect(owners.has(b)).toBe(false);
      owners.add(b);
      expect(contents(b).map(t => clean(t.text))).toEqual([clean(words(o.badges[j]!))]);
      for (const t of targets) if (t.drawn !== r) expect(gap(b, t.hit)).toBeGreaterThan(0);
      expect(b.y - foot(plate)).toBeGreaterThanOrEqual(minAir * k);
      read(words(o.badges[j]!), 16.5, b);
      for (const slot of pieces('slot.hud')) expect(gap(b, slot)).toBeGreaterThanOrEqual(2 * k);
    }
    return { lower: lower / k, tail, lines: body.lines, card: r, tags };
  });
  expect(owners.size).toBe(plain.length);
  expect([seen(c), saves.account().first_ride.filter(k => lessons.includes(k))]).toEqual([[], []]);
  console.info('BALANCE742', JSON.stringify({ outer: outer / k, title: titleInk.top / k, upper: upper / k,
    minAir, plate, pill, plain, measured, counts, buttons }));
});
