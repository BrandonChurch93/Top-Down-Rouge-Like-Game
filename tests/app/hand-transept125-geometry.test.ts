// 037:4, 038:3, 057 and SCREENS-run:907. Headless public-input composition,
// not texture readiness, a submitted frame, a saved lesson or an activation.
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { formsOf, rideForms, roomForms } from '../../src/app/forms';
import { Focus } from '../../src/app/inputs/intents';
import { playerStick } from '../../src/app/inputs/touch';
import { TapWatch } from '../../src/app/inputs/tap';
import { marginalia } from '../../src/app/hand-marginalia';
import { tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import type { HandFrame } from '../../src/app/hand-submit';
import type { CisternPress } from '../../src/app/hand-cistern';
import { underBanner } from '../../src/app/leave-banner';
import { overRide, withPaintings } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { loadedLayout, loadLayout, type LayoutElement } from '../../src/ui/layouts';
import { loadedLaid } from '../../src/ui/laid';
import { fittedTransept } from '../../src/ui/lay-transept';
import { buildTransept125, transept125Window } from '../../src/ui/lay-transept125';
import type { TransitPage } from '../../src/ui/binders/g2/hand-transit';
import { bound } from '../../src/ui/bound';
import { compose, type Item, type Composed } from '../../src/ui/compose';
import { iconWidth } from '../../src/ui/beside';
import { codeOf, COMMITTED, floorOf, frameIn, lay as kitLay, wellOf } from '../../src/ui/kit-register';
import { itemOf } from '../../src/ui/item-art';
import { nameOf, words } from '../../src/ui/words';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { capsOf, deepTail, inkRow, lineBase, stemRows } from '../../src/ui/strip-words';
import { blockRect, pinnedRect, type Pin, type Rect } from '../../src/ui/window-rule';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD, CARD_TOOLS, RIDE as TUTORIAL, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { firstHandLesson, handLessonPlates, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { RIDE } from '../../src/ui/binders/title';
import { handLimit, SEED } from './helpers';

type Ink = Extract<Item, { kind: 'text' }>;
type Point = Pick<Rect, 'x' | 'y'>;
const family = 'sideways_phone', pct = 125, k = 3;
const right = (r: Rect) => r.x + r.width;
const end = (r: Rect) => r.y + r.height;
const middle = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && right(a) <= right(b) && end(a) <= end(b);
const space = (a: Rect, b: Rect) => Math.max(a.x - right(b), b.x - right(a), a.y - end(b), b.y - end(a));
const norm = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const visible = (p: Composed) => p.items.filter((i): i is Ink => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0);
const pieces = (p: Composed, part: string) => p.items.flatMap(i =>
  i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i.rect] : []);
const geometry = (p: Composed) => p.controls.map(({ id, name, enabled, unseen, drawn, hit }) =>
  ({ id, name, enabled, unseen, drawn, hit }));
const landing = (p: Composed, a: Point) => [...p.controls].reverse().find(b => !b.unseen &&
  a.x >= b.hit.x && a.x < right(b.hit) && a.y >= b.hit.y && a.y < end(b.hit)) ?? null;
const labels = (p: Composed, s: string) => visible(p).filter(i => norm(i.text) === norm(s));
function inkTop(t: Ink) {
  const caps = capsOf(t.sizePx, t.weight)!;
  expect(caps).toBeGreaterThan(0);
  return inkRow(t.rect, caps, 0, 1) - (t.lift ?? 0) - Math.round(caps);
}
function literal(i: Ink, minPt: number) {
  expect(i.sizePx).toBeGreaterThanOrEqual(k * minPt);
  expect([i.fit ?? 1, i.clip, i.fade, i.ends]).toEqual([1, undefined, undefined, undefined]);
  const lines = i.told ?? [i.text], measure = lineMeasure('small', i.weight, i.tracking)!;
  expect(norm(lines.join(' '))).toBe(norm(i.text));
  expect(lines.length).toBeLessThanOrEqual(i.lines);
  const extra = i.icon ? iconWidth(COMMITTED, i.icon.piece, i.icon.h) + i.icon.gap : 0;
  for (const [j, row] of lines.entries()) {
    expect(Math.max(measure(row, i.sizePx), measure(row, i.sizePx, j + 1 < lines.length)) + extra)
      .toBeLessThanOrEqual(i.rect.width + 0.001);
  }
}
const descendants = (e: LayoutElement): LayoutElement[] => [e, ...(e.children ?? []).flatMap(descendants)];

it('fresh sideways 125 keeps both first lessons and all seven stationary touch reads', async () => {
  const storage = new Map<string, string>(), base = memoryDoor(storage), writes: string[] = [];
  const saves = createSaves({ door: { ...base,
    write(key: string, value: string) { writes.push('write ' + key); return base.write(key, value); },
    remove(key: string) { writes.push('remove ' + key); return base.remove(key); },
  } });
  await saves.open();
  const forms = formsOf();
  const c = createCore({ saves, seed: SEED, handMoment: true, forms: (f, n) => forms.state(f, n),
    window: { name: null, width: 2556, height: 1179, deviceScale: k, touch: true,
      insets: { top: 0, right: 0, bottom: 0, left: 0 } } });
  c.setTextSize(pct);
  expect([SEED, c.layout().family, c.store.textSizePct(), saves.rides(), saves.hasRun(), c.screen().moment])
    .toEqual([20261202, family, pct, 0, false, 'first_ride']);
  const title = await loadLayout('title', 'first_ride', family, pct);
  await widths();
  const held = (id: string, moment: string) => loadedLayout(id, moment, family, pct);
  const cut = (part: string) => COMMITTED.parts[part] !== undefined;
  let previous: TransitPage | null = null;
  function draw(study = false, contact: CisternPress | null = null) {
    const state = c.state(), screen = c.screen(), id = screen.id, facts = c.ui(), lay = c.layout();
    const sibling = (moment: string) => held(id, moment);
    const file = sibling(formMoment(id, screen.moment ?? id, family, pct));
    if (!file) throw Error('Unheld screen: ' + id);
    const room = roomUnderBanner(id, file, screen.moment, c.banner(), sibling);
    const original = bound(id, room.file, state, facts, !c.fixed(), room.sibling, c.view(), c.flashing());
    const args = { core: c, room, state, facts, view: c.view(), flashing: c.flashing(), contact };
    if (study && !previous) {
      expect(transept125Window(c)).toBe(true);
      expect(buildTransept125(original, args)).not.toBe(original);
      expect(fittedTransept(original, { ...args, previous, contact: 'mixed' }).laid).toBe(original);
    }
    const candidate = study ? fittedTransept(original, { ...args, previous }) : null;
    if (candidate) expect(candidate.laid).not.toBe(original);
    const dressed = underBanner(id, c.saveStands(), candidate?.laid ?? original, held)!;
    const laid = state ? overRide(dressed) : withPaintings(dressed, cut);
    const key = JSON.stringify([screen, false, lay, pct, {}, c.saveStands(), laid === file ? 0 : laid.elements]);
    const seal = id === HAND_STANDARD.id ? c.prepareHand(room.file, laid) : null;
    const page = compose(laid, lay, { overScene: !!state, words, nameOf, scroll: {}, shut: c.shut,
      deviceScale: c.window().deviceScale, cut, well: (p, b) => wellOf(COMMITTED, p, b),
      iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
    const missing = page.items.flatMap(i => i.kind === 'text' || !i.piece || cut(i.piece.part)
      || codeOf(COMMITTED, i.piece) !== null ? [] : [i.piece.part]);
    const frame = missing.length === 0 && seal ? seal(page) : null;
    if (candidate) {
      previous = frame && candidate.standing?.(page, frame) || null;
      expect(previous?.owns?.(previous, c, room.file, lay.widthPx)).toBe(true);
    }
    return { file: room.file, page, frame, laid, missing, key };
  }
  const first = draw(), taps = new TapWatch(), focus = new Focus();
  const live: { page: Composed; frame: HandFrame | null; touch: ReturnType<typeof tabletTouch>; fingerLast: boolean } =
    { page: first.page, frame: null, touch: null, fingerLast: false };
  const surface = {};
  const current = () => ({ page: live.page, frame: live.frame, stale: false,
    input: { lastDevice: 'pointer' as const, fingerLast: live.fingerLast, touch: live.touch, mixed: false, rest: null, taps },
    blocked: false, keysThere: false, mouseAt: null, surface, losses: 0, pick: null });
  const tablet = tabletRoute(c, current), margin = marginalia(c, current);
  const install = (d: ReturnType<typeof draw>) => { live.page = d.page; live.frame = d.frame; };
  expect(first.file).toBe(title);
  expect(first.missing).toEqual([]);
  const rides = first.page.controls.filter(t => t.enabled && !t.unseen && t.id === RIDE);
  expect(rides).toHaveLength(1);
  const ride = rides[0]!, point = middle(ride.hit);
  const down = { type: 'pointerdown', pointerId: 9, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1 };
  const up = { ...down, type: 'pointerup', buttons: 0 };
  let asked = 0, began = 0;
  c.onLandAsk = () => { ++asked; };
  c.onRun = () => { ++began; };
  margin.down(down, point);
  expect(c.pressed(point)).toBe(true);
  expect(tablet.down(down, point)).toBeUndefined();
  c.setRideDevice('touch');
  live.touch = tabletTouch(c, down, live.page, null, point);
  live.fingerLast = true;
  expect(draw().key).toBe(first.key);
  expect(landing(live.page, point)).toBe(ride);
  focus.press(c.screen(), ride.id);
  expect(c.act(ride.id, (point.x - ride.drawn.x) / ride.drawn.width)).toBe('screen');
  expect([asked, began, c.asking(), c.state()]).toEqual([1, 0, true, null]);
  margin.up(up, up.type === 'pointerup');
  expect([up.pointerId, began, c.asking(), c.state()]).toEqual([down.pointerId, 0, true, null]);

  await forms.hold(family, pct, true);
  expect(forms.state(family, pct)).toBe('held');
  expect(forms.tally(family, pct).come).toBe(rideForms(family, pct).length + roomForms(family, pct).length + 1);
  const carried = held(HAND_STANDARD.id, HAND_STANDARD.moment)!, wave = held('hud', 'hud_wave')!;
  const teach = held('teach_captions', HAND_MOMENTS.first)!, second = held('teach_captions', HAND_MOMENTS.second)!;
  const owners = (e: LayoutElement[]) => platesOf(e).map(p => p.lines.map(l => l.text_key));
  const firstSize = loadedLayout('teach_captions', HAND_MOMENTS.first, family, 100)!;
  const pair = [FIRST_CARD, CARD_TOOLS];
  expect([owners(teach.elements), owners(second.elements), owners(firstSize.elements)]).toEqual([[pair], [], [[FIRST_CARD]]]);
  expect(loadedLaid(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct)).toBeNull();
  const sources = () => JSON.stringify([carried, wave, teach, second, firstSize]);
  const pristine = sources();
  c.landAnswer(true);
  expect([began, c.asking(), c.screen().id]).toEqual([1, false, 'teach_captions']);
  const settle = () => new Promise<void>(resolve => setImmediate(resolve));
  await settle();
  install(draw());
  function pauseRect(page: Composed, enabled: boolean): Rect {
    const controls = page.controls.filter(t => t.id === 'pause');
    expect(controls).toHaveLength(1);
    const t = controls[0]!;
    expect([t.name, t.enabled, t.unseen, t.hit]).toEqual(['Pause', enabled, false, t.drawn]);
    expect(pieces(page, 'button.iconbox.pause')).toEqual([t.drawn]);
    return t.drawn;
  }
  let playPause: Rect | undefined;
  let entrances = 0, hud = false;
  const limit = handLimit();
  for (let tick = 0; tick < limit && c.ui().handMoment?.name !== 'rest'; ++tick) {
    if (!hud && c.screen().id === 'hud') {
      const field = draw();
      hud = field.file === wave;
      if (hud) playPause = structuredClone(pauseRect(field.page, true));
      install(field);
    }
    if (c.ui().handMoment?.name === 'entrance') { install(draw()); ++entrances; }
    c.step();
  }
  await settle();
  const state = c.state()!, h = state.run.overlay;
  if (!h || h.kind !== 'hand') throw Error('No earned hand');
  const due = firstHandLesson(state, c.ui());
  expect([hud, entrances > 0, h.handNo, h.op, state.run.gateTick >= h.inputFrom, c.ui().handMoment?.name,
    c.ui().lesson?.device, due?.moment, due?.keys]).toEqual([true, true, 1, 1, true, 'rest', 'touch',
    HAND_MOMENTS.first, [FIRST_CARD, CARD_TOOLS]]);
  expect([state.run.gateTick, h.inputFrom, state.xp.level, state.xp.handsShown]).toEqual([563, 562, 2, 1]);
  const faces = captureHandFaces(state);
  expect(h.cards.map(t => t.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const unchanged = () => JSON.stringify([state.run.overlay, state.charges, state.xp, writes, [...storage]]);
  const before = unchanged();
  function untouched() {
    expect(c.state()).toBe(state);
    expect(state.run.overlay).toBe(h);
    expect([c.handSubmittedPair(), saves.account().first_ride, c.ui().lessonsSeen])
      .toEqual([false, [TUTORIAL], [TUTORIAL]]);
    expect(unchanged()).toBe(before);
    expect(sources()).toBe(pristine);
  }
  const ordinary = draw();
  untouched();
  expect(ordinary.file).toBe(carried);
  const targets = ['card:0', 'card:1', 'card:2', 'run.card.tool_reroll', 'run.card.tool_hold',
    'run.card.tool_banish', 'run.card.tool_skip'];
  const picks = (p: Composed) => p.controls.filter(t => targets.includes(t.id));
  expect(ordinary.missing).toEqual([]);
  expect(owners(ordinary.laid.elements)).toEqual([]);
  expect(ordinary.frame).toBeNull();
  expect(picks(ordinary.page).filter(t => t.name !== 'card pane').map(t => t.id).sort()).toEqual([...targets].sort());
  expect(picks(ordinary.page).filter(t => t.name === 'card pane').map(t => t.id)).toEqual(['card:0']);
  for (const t of picks(ordinary.page)) {
    expect(t.enabled && !t.unseen).toBe(true);
    expect(landing(ordinary.page, middle(t.hit))).toBe(t);
  }
  console.info('TR125 ordinary', JSON.stringify({ owners: owners(ordinary.laid.elements), hits: picks(ordinary.page).length,
    xp: pieces(ordinary.page, 'bar.xp.track').length, slots: pieces(ordinary.page, 'slot.hud').length }));
  const rest = draw(true);
  install(rest);
  untouched();
  expect(rest.file).toBe(carried);
  const own = owners(rest.laid.elements);
  console.info('TR125', JSON.stringify({ asked, began, earlyUp: up.pointerId, hud, entrances, gate: state.run.gateTick,
    input: h.inputFrom, op: h.op, deal: h.cards, due, held: owners(teach.elements), laid: own, missing: rest.missing,
    sealed: !!rest.frame, controls: geometry(rest.page), seen: c.ui().lessonsSeen, saves: saves.account().first_ride }));
  expect(own).toEqual([pair]);
  expect(picks(rest.page)).toHaveLength(targets.length);
  expect(pieces(rest.page, 'bar.xp.track')).toHaveLength(1);
  expect(pieces(rest.page, 'slot.hud')).toHaveLength(12);

  const safe = c.layout().safe;
  const expected = geometry(rest.page);
  const toolNames = ['reroll', 'hold', 'banish', 'skip'] as const;
  const fact = (l: { key: string; vars: Record<string, string | number> }) => words(l.key, l.vars);
  const details = faces.map(o => [nameOf(o.card.item!), ...o.body.slice(1).map(fact),
    ...(o.mount ? [fact(o.mount.stageWord), fact(o.mount.benefit)] : []),
    fact(o.partner!)]);
  const offeredCost = h.cost;
  const readings: { id: string; wing: Rect; pauseGap: number; targetGap: number;
    fields: { text: string; lines: number; rect: Rect; head: number; foot: number }[] }[] = [];
  const priorFocus = focus.peek(c.screen(), rest.page.controls);
  function rims125(page: Composed, active = -1) {
    const all = picks(page);
    expect([c.ui().handOpen, c.ui().handFocus ?? null, focus.peek(c.screen(), page.controls)])
      .toEqual([0, null, priorFocus]);
    if (active < 0) {
      expect(pieces(page, 'card.frame.gold')).toEqual([all.find(a => a.id === 'card:' + c.ui().handOpen)!.drawn]);
      expect(pieces(page, 'card.frame.default')).toHaveLength(2);
    } else {
      const boxes = targets.slice(0, 3).map(id => all.find(a => a.id === id)!.drawn);
      expect(pieces(page, 'card.frame.gold')).toEqual(boxes.filter((_, i) => i === active));
      expect(pieces(page, 'card.frame.default')).toEqual(boxes.filter((_, i) => i !== active));
    }
  }
  function verify(d: ReturnType<typeof draw>, active = -1) {
    const { page, laid, frame } = d;
    expect(d.missing).toEqual([]);
    expect(frame?.current(carried, page)).toBe(true);
    expect(geometry(page)).toEqual(expected);
    expect(owners(laid.elements)).toEqual([pair]);
    const plate = platesOf(laid.elements)[0]!;
    expect(plate.plate.part).toBe('plate.lesson');
    expect(plate.plate).not.toBe(platesOf(teach.elements)[0]!.plate);
    expect(handLessonPlates(due, laid, { elements: [plate.plate] })).toHaveLength(1);
    expect(plate.lines).toHaveLength(2);
    expect(labels(page, words('run.card.hint_read_all'))).toHaveLength(0);
    const one = (s: string, size = 11) => {
      const found = labels(page, s);
      expect(found, s).toHaveLength(1);
      literal(found[0]!, size);
      return found[0]!;
    };
    const caption = one(words(FIRST_CARD), 13.75), titleWord = one(words('run.card.title'), 44);
    const toolsWord = one(words(CARD_TOOLS), 13.75);
    expect(toolsWord.rect.x - right(caption.rect)).toBeCloseTo(14 * k, 5);
    expect(plate.lines.map(l => l.size)).toEqual([13.75, 13.75]);
    for (const [i, word] of [caption, toolsWord].entries()) {
      const stamp = plate.lines[i]!.depth;
      expect(stamp).toBe('carried hand lesson/' + i + '/' + pair[i]);
      const ranges = page.depths!.filter(d => d.name === stamp);
      expect(ranges).toHaveLength(1);
      const { from, to } = ranges[0]!;
      expect(page.items.slice(from, to).filter(i => i.kind === 'text')).toEqual([word]);
      expect(page.items.slice(to).every(i => !i.alpha || space(i.rect, word.rect) >= 0)).toBe(true);
    }
    const plateRect = pieces(page, 'plate.lesson')[0]!;
    const kitParts = /^(plate\.lesson(\.stud)?|card\.frame\.(default|gold)|slot\.hud|bar\.(xp|health)\.track|button\.iconbox\.pause|pill\.dark(\.plain)?|well\.art|pips|badge\.count(\.wide)?|button\.round\.(gold|iron)|icon\.tool\..+)$/;
    const invalid = page.items.flatMap(i => {
      if (i.kind === 'text' || !i.piece || !i.alpha || !kitParts.test(i.piece.part)) return [];
      const part = kitLay(COMMITTED, i.piece, i.rect);
      if (part.kind !== 'whole' && part.kind !== 'slices') return [i.piece.part];
      const scale = part.kind === 'whole' ? 1 : part.scale;
      const r = { x: part.x, y: part.y, width: part.width * scale, height: part.height * scale };
      return !i.clip && r.x >= i.rect.x - 0.001 && r.y >= i.rect.y - 0.001
        && right(r) <= right(i.rect) + 0.001 && end(r) <= end(i.rect) + 0.001
        && inside(i.rect, safe) ? [] : [i.piece.part];
    });
    expect(invalid).toEqual([]);
    expect(pieces(page, 'plate.lesson')).toHaveLength(1);
    expect(inside(caption.rect, plateRect) && inside(plateRect, safe)).toBe(true);
    const studs = pieces(page, 'plate.lesson.stud');
    expect(studs).toHaveLength(2);
    expect(caption.rect.x - plateRect.x).toBeCloseTo(18 * k, 5);
    expect(right(plateRect) - right(toolsWord.rect)).toBeCloseTo(18 * k, 5);
    expect(caption.rect.x - Math.min(...studs.map(right))).toBeCloseTo(6 * k, 5);
    expect(Math.max(...studs.map(s => s.x)) - right(toolsWord.rect)).toBeCloseTo(6 * k, 5);
    for (const word of [caption, toolsWord]) {
      expect(inside(word.rect, plateRect)).toBe(true);
      for (const stud of studs) expect(inside(stud, plateRect) && space(stud, word.rect) >= 2 * k).toBe(true);
    }
    const hud = wave.elements.filter(e => e.pin && e.box && (['experience bar', 'health bar', 'gold plate',
      'kills plate', 'Pause'].includes(e.name) || e.part === 'slot.hud'));
    expect(hud).toHaveLength(17);
    const pause = pauseRect(page, false);
    expect(pause).toEqual(playPause);
    expect(hud.filter(e => e.name === 'Pause')).toHaveLength(1);
    const row = hud.filter(e => e.name === 'gold plate' || e.name === 'kills plate');
    expect(row.map(e => e.name).sort()).toEqual(['gold plate', 'kills plate']);
    for (const e of hud) {
      const heldPin = laid.elements.filter(a => a.name === e.name);
      expect(heldPin.map(a => [a.pin, a.box, a.part])).toEqual([[e.pin, e.box, e.part]]);
      const [x, y, width, height] = e.box!;
      const raw = pinnedRect(c.layout(), { x, y, width, height }, e.pin as Pin);
      // stripWords centres Pause on the two plates before pinning, in play and under the hand.
      const r = e.name === 'Pause' ? pause : raw;
      if (r === pause) expect([r.x, r.width, r.height]).toEqual([raw.x, raw.width, raw.height]);
      if (row.includes(e)) expect(middle(r).y).toBe(middle(pause).y);
      expect(pieces(page, e.part!)).toContainEqual(r);
      expect(space(plateRect, r)).toBeGreaterThanOrEqual(2 * k);
    }
    const all = picks(page);
    expect(all.map(t => t.id).sort()).toEqual([...targets].sort());
    for (const t of all) {
      expect(t.unseen || !t.enabled).toBe(false);
      expect(inside(t.hit, safe) && inside(t.drawn, safe)).toBe(true);
      expect(Math.min(t.hit.width, t.hit.height)).toBeGreaterThanOrEqual(48 * k);
      expect(landing(page, middle(t.hit))).toBe(t);
      expect(space(t.hit, plateRect)).toBeGreaterThanOrEqual(2 * k);
      for (const other of all) if (other !== t) expect(space(t.hit, other.hit)).toBeGreaterThanOrEqual(9 * k);
    }
    const rims = [...pieces(page, 'button.round.gold'), ...pieces(page, 'button.round.iron')];
    const counts = [...pieces(page, 'badge.count'), ...pieces(page, 'badge.count.wide')];
    expect([rims.length, counts.length]).toEqual([4, 4]);
    const lowest = Math.max(...rims.map(end)), highest = Math.min(...counts.map(r => r.y));
    expect(Math.abs(inkTop(titleWord) - (c.layout().heightPx - lowest))).toBeLessThanOrEqual(k);
    for (const [i, tool] of toolNames.entries()) {
      const t = all.find(a => a.id === targets[3 + i])!;
      const rim = rims.find(r => inside(middleBox(r), t.drawn))!;
      expect([rim.width, rim.height]).toEqual([48 * k, 48 * k]);
      const badge = counts.find(r => inside(middleBox(r), t.drawn))!;
      expect(inside(badge, safe)).toBe(true);
      const amount = tool === 'skip' ? words('run.card.tool_skip_xp',
        { xp: Math.max(SKIP_FLOOR_XP, Math.floor(offeredCost * settingNumber('skip_xp_share'))) }) : String(state.charges[tool]);
      const nums = labels(page, amount).filter(w => inside(middleBox(w.rect), badge));
      expect(nums).toHaveLength(1);
      literal(nums[0]!, 11);
      expect(inside(nums[0]!.rect, badge)).toBe(true);
      const iconId = 'icon.tool.' + tool + (tool === 'skip' ? '.light' : '');
      const icons = pieces(page, iconId);
      expect(icons).toHaveLength(1);
      const icon = icons[0]!;
      expect(inside(icon, rim)).toBe(true);
      if (tool === 'skip') {
        expect(pieces(page, 'button.round.iron')).toEqual([rim]);
        expect(pieces(page, 'icon.tool.skip')).toHaveLength(0);
        const dark = COMMITTED.parts['icon.tool.skip']!, light = COMMITTED.parts['icon.tool.skip.light']!;
        expect([dark.file, light.file, light.ink, light.ink_colour])
          .toEqual(['kit/icon.tool.skip.png', 'kit/icon.tool.skip.png', true, '#f4ecd8']);
        const paint = kitLay(COMMITTED, { part: iconId, pt: k }, icon);
        expect(paint.kind === 'whole' && paint.ink === '#f4ecd8').toBe(true);
      }
      expect([icon.width, icon.height]).toEqual([24 * k, 24 * k]);
      expect(space(icon, badge)).toBeGreaterThanOrEqual(2 * k);
      for (const other of all) if (other !== t) expect(space(badge, other.hit)).toBeGreaterThanOrEqual(9 * k);
      for (const other of counts) if (other !== badge) expect(space(badge, other)).toBeGreaterThanOrEqual(2 * k);
    }
    const pill = pieces(page, 'pill.dark').find(r => middle(r).y < plateRect.y && Math.abs(middle(r).x - safe.x - safe.width / 2) < k)!;
    const cards = handCards(laid.elements);
    expect(cards).toHaveLength(3);
    const gap = handRoom(firstSize)!;
    rims125(page, active);
    const levels = labels(page, words('run.hud.level', { run_level: state.xp.level }));
    expect(levels).toHaveLength(2);
    for (const owner of [pill, pieces(page, 'plate.level')[0]!]) {
      const group = levels.filter(t => inside(middleBox(t.rect), owner));
      expect(group).toHaveLength(1);
      literal(group[0]!, 13.75);
      expect(inside(group[0]!.rect, owner)).toBe(true);
    }
    expect(plateRect.y - end(pill)).toBeGreaterThanOrEqual(2 * k);
    expect(gap).toBeGreaterThanOrEqual(15.5);
    for (const [j, o] of faces.entries()) {
      const t = all.find(a => a.id === targets[j])!, card = cards[j]!, parts = descendants(card);
      const r = t.drawn;
      expect(pieces(page, card.part!)).toContainEqual(r);
      const grounds = page.items.flatMap(i => i.kind !== 'text' && i.piece?.part === card.part
        && i.rect.x === r.x && i.rect.y === r.y ? [floorOf(COMMITTED, i.piece, i.rect)?.part] : []);
      expect(grounds).toEqual(['floor.parchment']);
      expect(r.width).toBe(196 * k);
      expect(Math.abs(inkTop(caption) - end(pill) - (highest - end(r)))).toBeLessThanOrEqual(k);
      const printed = (s: string, size: number) => {
        const found = labels(page, s).filter(w => inside(middleBox(w.rect), r));
        expect(found, s).toHaveLength(1);
        literal(found[0]!, size);
        return found[0]!;
      };
      const kind = printed(words(o.kindKey), 13.75), title = printed(nameOf(o.card.item!), 19);
      const desc = printed(fact(o.effect), 16.25);
      expect((desc.told ?? [desc.text]).length).toBeLessThanOrEqual(3);
      const grade = o.element && printed(fact(o.element), 13.75);
      const gain = o.mount && printed(fact(o.mount.gains), 13.75);
      if (gain && o.mount) {
        expect(gain.text).toContain(fact(o.mount.name));
        expect(gain.rect.y).toBeGreaterThan(end(desc.rect));
      }
      if (grade) expect(inside(grade.rect, r)).toBe(true);
      expect(end(kind.rect) < title.rect.y && end(title.rect) < desc.rect.y).toBe(true);
      const band = Math.max(...['card.frame.default', 'card.frame.gold'].map(p => frameIn(COMMITTED, p, card.slice_pt)!.band));
      expect(Math.min(desc.rect.x - r.x, right(r) - right(desc.rect))).toBeGreaterThanOrEqual((band + 2) * k);
      expect(end(r) - end(desc.rect)).toBeGreaterThanOrEqual((band + 1) * k);
      const last = gain || desc;
      const depth = ((last.told?.length ?? 1) - 1) * last.lineHeight * last.sizePx;
      const low = middle(last.rect).y + (depth + Math.round(capsOf(last.sizePx, last.weight)!) + 1) / 2
        + k / 2 + deepTail(last.sizePx, last.weight)!;
      expect(end(r) - low).toBeGreaterThanOrEqual((band + 1) * k);
      const pips = parts.filter(e => e.part === 'pips');
      expect(pips.map(e => e.state)).toEqual(['star filled', ...Array(4).fill('diamond empty')]);
      const pics = parts.flatMap(e => e.picture ? [itemOf(e.picture)] : []);
      expect(pics).toEqual([o.card.item, ...o.partners]);
      printed(words('run.card.partner_evo'), 13.75);
      const painted = parts.filter(e => !!e.picture || e.part === 'pips' || !!e.style && e.part !== 'pill.dark.plain');
      const interiors = painted.map(e => {
        const [x, y, w, height] = e.box!;
        return { x: r.x + k * x, y: r.y + k * y, width: w * k, height: height * k };
      });
      for (const [i, b] of interiors.entries()) {
        expect(inside(b, r)).toBe(true);
        for (const a of interiors.slice(0, i)) expect(space(a, b)).toBeGreaterThanOrEqual(2 * k - 0.001);
      }
      expect(parts.filter(e => e.part === 'well.art').map(e => e.box!.slice(2))).toEqual([[56, 56]]);
      const tags = parts.filter(e => e.part === 'pill.dark.plain');
      expect(tags.map(e => e.text_key)).toEqual(o.badges);
      for (const tag of tags) {
        const [x, y, w, h] = tag.box!;
        const rect = { x: r.x + x * k, y: r.y + y * k, width: w * k, height: h * k };
        expect(pieces(page, tag.part!)).toContainEqual(rect);
        expect(rect.y).toBeGreaterThanOrEqual(Math.max(121 * k, end(plateRect) + gap * k) - 0.001);
        expect(inside(rect, safe) && rect.x >= r.x && right(rect) <= right(r)).toBe(true);
        const tagInk = labels(page, words(tag.text_key!)).filter(i => inside(middleBox(i.rect), rect));
        expect(tagInk).toHaveLength(1);
        literal(tagInk[0]!, 13.75);
      }
    }
    expect(labels(page, words('run.card.badge_new'))).toHaveLength(3);
    expect(labels(page, words('run.card.badge_mutation'))).toHaveLength(2);
    const demanded = active < 0 ? [] : active < faces.length ? details[active]! :
      [words('menu.remap.' + toolNames[active - 3]), words('run.card.help_' + toolNames[active - 3])];
    const at = all.find(t => t.id === targets[active]);
    const side = laid.elements.filter(e => e.name === 'inspection');
    expect(side).toHaveLength(active < 0 ? 0 : 1);
    if (side.length) {
      const [x, y, w, h] = side[0]!.box!;
      const wing = blockRect(c.layout(), { x, y, width: w, height: h });
      expect(page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0 && i.fill && i.fill.alpha > 0
        ? [i.rect] : [])).toContainEqual(wing);
      expect(space(wing, pause)).toBeGreaterThanOrEqual(9 * k);
      expect(inside(wing, safe)).toBe(true);
      for (const t of all) expect(space(wing, t.hit)).toBeGreaterThanOrEqual(9 * k);
      const ink = visible(page).filter(i => inside(middleBox(i.rect), wing));
      expect(ink.map(i => norm(i.text))).toEqual(demanded.map(norm));
      const fields = ink.map(a => {
        expect(inside(a.rect, wing)).toBe(true);
        expect((a.told?.length ?? 1) * a.lineHeight * a.sizePx).toBeLessThanOrEqual(a.rect.height + 0.001);
        const lines = a.told?.length ?? 1, depth = (lines - 1) * a.lineHeight * a.sizePx;
        const rect = { ...a.rect, height: a.rect.height - depth };
        const caps = capsOf(a.sizePx, a.weight), stem = stemRows(a.sizePx, a.weight), tail = deepTail(a.sizePx, a.weight);
        expect(a.unit).toBe(k);
        expect(a.valign).toBe('middle');
        if (caps === null || stem === null || tail === null) throw Error('Missing inspection metrics');
        const row = lines === 1 && (a.caps || a.ink) ? inkRow(rect, caps, 0, 1) : lineBase({ ...a, rect }, 1);
        if (row === null) throw Error('Missing inspection baseline');
        const base = row - (a.lift ?? 0);
        return { text: a.text, lines, rect: a.rect, head: base - stem, foot: base + Math.ceil(depth) + Math.ceil(tail) };
      });
      readings.push({ id: targets[active]!, wing, pauseGap: space(wing, pause),
        targetGap: Math.min(...all.map(t => space(wing, t.hit))), fields });
    }
    for (const s of demanded) {
      const outside = labels(page, s).filter(i => at && space(i.rect, at.hit) >= 24 * k);
      expect(outside, s).toHaveLength(1);
      const t = outside[0]!;
      literal(t, 13.75);
      expect(inside(t.rect, safe) && space(t.rect, plateRect) >= 2 * k).toBe(true);
      for (const other of all) expect(space(t.rect, other.drawn)).toBeGreaterThanOrEqual(2 * k);
    }
    if (active < 0) for (const o of faces) {
      for (const l of [o.mount?.stageWord, o.mount?.name, o.mount?.benefit, o.partner])
        if (l) expect(labels(page, fact(l))).toHaveLength(0);
    }
    untouched();
  }
  function middleBox(r: Rect) { return { ...middle(r), width: 0, height: 0 }; }
  verify(rest);
  const seconds = settingNumber('level_up_long_press_s');
  const stick = playerStick(key => c.store.setting(key));
  stick.fit(c.layout().scale * c.window().deviceScale);
  let pointer = up.pointerId;
  for (const [i, id] of targets.entries()) {
    for (const mode of ['lift', 'cancel', 'off', 'early-off'] as const) {
      const t = live.page.controls.find(a => a.id === id)!;
      const p = mode === 'early-off' ? { x: t.hit.x + 0.25, y: middle(t.hit).y } : middle(t.hit);
      const contact = { ...down, pointerId: ++pointer };
      margin.down(contact, p);
      expect(c.pressed(p)).toBe(true);
      expect(tablet.down(contact, p)).toBeUndefined();
      c.setRideDevice('touch');
      live.touch = tabletTouch(c, contact, live.page, live.frame, p);
      expect(landing(live.page, p)).toBe(t);
      expect(c.handRest(t)).toBe(true);
      taps.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...p,
        along: (p.x - t.drawn.x) / t.drawn.width });
      const held = { pointer, id, enabled: t.enabled };
      if (mode === 'lift') {
        const waiting = draw(true, { rest: held, taps, page: live.page, frame: live.frame });
        expect(waiting.key).toBe(rest.key);
        expect(geometry(waiting.page)).toEqual(expected);
        expect(waiting.frame?.current(carried, waiting.page)).toBe(true);
        install(waiting);
        rims125(waiting.page);
      }
      if (mode !== 'early-off') {
        c.handRested(seconds);
        expect(c.ui().handDetail).toEqual(i < 3 ? { card: i } : { tool: t.name });
        const open = draw(true, { rest: held, taps, page: live.page, frame: live.frame });
        install(open);
        expect(taps.waiting(pointer)?.id).toBe(id);
        verify(open, i);
      }
      const at = mode === 'cancel' ? null : mode === 'off' ? { x: 0, y: 0 } :
        mode === 'early-off' ? { ...p, x: p.x - 0.5 } : p;
      margin.up({ ...contact, type: at ? 'pointerup' : 'pointercancel', buttons: 0 }, !!at);
      if (at) taps.stays(pointer, at.x, at.y, (dx, dy) => stick.rests(dx, dy));
      if (mode === 'early-off') expect(taps.waits(pointer)).toBe(true);
      expect(releaseHand(c, taps, held, pointer, !!at, mode === 'early-off' ? 0 : seconds,
        q => landing(live.page, q), at)).toBeNull();
      expect(c.ui().handDetail).toBeNull();
      expect(taps.waits(pointer)).toBe(false);
      const closed = draw(true);
      install(closed);
      rims125(closed.page);
      expect(closed.key).toBe(rest.key);
      expect(geometry(closed.page)).toEqual(expected);
      untouched();
    }
  }
  await settle();
  untouched();
  const restored = draw();
  expect(restored.key).toBe(ordinary.key);
  expect(geometry(restored.page)).toEqual(geometry(ordinary.page));
  // Collect every contact before asserting each original strict adjacent-rectangle gap.
  // Repeated opens must keep their complete populations, bounds and ink unchanged.
  expect(readings.map(r => r.id)).toEqual(targets.flatMap(id => [id, id, id]));
  const gaps = readings.flatMap(({ fields, id }, at) => fields.slice(1).map((a, j) => ({
    id, at, j, box: a.rect.y - end(fields[j]!.rect), ink: a.head - fields[j]!.foot,
  })));
  expect(gaps.length).toBeGreaterThan(0);
  console.info('TR125 readings', JSON.stringify({ count: readings.length, first: readings.filter((_, i) => i % 3 === 0),
    gaps, minBox: Math.min(...gaps.map(g => g.box)), minInk: Math.min(...gaps.map(g => g.ink)) }));
  for (const [i, read] of readings.entries()) {
    expect(read).toEqual(readings[i - i % 3]);
    for (const [j, a] of read.fields.entries()) {
      expect(a.head).toBeGreaterThanOrEqual(read.wing.y + 2 * k);
      expect(a.foot).toBeLessThanOrEqual(end(read.wing) - 2 * k);
      if (j) {
        expect(a.rect.y - end(read.fields[j - 1]!.rect)).toBeGreaterThanOrEqual(2 * k);
        expect(a.head - read.fields[j - 1]!.foot).toBeGreaterThanOrEqual(2 * k);
      }
    }
  }
  console.info('TR125 complete', JSON.stringify({ pointer, targets, unchanged: unchanged() === before,
    margin: inkTop(labels(rest.page, words('run.card.title'))[0]!) / k,
    plate: pieces(rest.page, 'plate.lesson'), counts: pieces(rest.page, 'badge.count.wide'),
    xp: pieces(rest.page, 'bar.xp.track'), slots: pieces(rest.page, 'slot.hud').length }));
});
