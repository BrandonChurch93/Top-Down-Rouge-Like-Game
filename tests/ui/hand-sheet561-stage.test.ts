// Real Core and tablet route. Supply primary pointer facts and a synchronous
// identity surface, not DOM events or a browser. Never seed a lesson or a hit.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { tablet, tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { cardTold } from '../../src/sim/cards/told';
import { handCards } from '../../src/ui/binders/hand-parts';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { overRide } from '../../src/app/title-art';
import { sliderOf, alongOf } from '../../src/app/inputs/lists';
import { compose, onBar, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { clean, needOf, saidBy, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

const due = [FIRST_CARD, CARD_TOOLS];
const first = 'card:0', banish = 'run.card.tool_banish', confirm = 'run.card.banish_confirm';
const finger = (pointerId: number) => ({ pointerId, pointerType: 'touch', isPrimary: true });
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => due.includes(k));
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const geometry = (p: Composed) => p.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn, t.over.map(i => i.rect)]);
const visible = (p: Composed) => p.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0
  && t.sizePx > 0 && t.rect.width > 0 && t.rect.height > 0 ? [clean(t.text)] : []);
const where = (p: Composed, id: string) => {
  const r = p.controls.find(t => !t.unseen && t.enabled && t.id === id)!.hit;
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};
function hit(p: Composed, point: { x: number; y: number }) {
  const rows = [...p.controls].reverse().filter(t => !t.unseen && point.x >= t.hit.x && point.y >= t.hit.y
    && point.x < t.hit.x + t.hit.width && point.y < t.hit.y + t.hit.height);
  return rows.find(t => t.enabled) ?? rows[0] ?? null;
}

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit(); n++) c.step();
  expect(done()).toBe(true);
}

function deal(pct: number) {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('touch');
  toHand(c);
  const state = c.state()!, h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected a level up');
  const settled = () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom;
  until(c, settled);
  const initial = structuredClone(h), cost = { ...state.charges };
  expect([h.handNo, h.op, cost.banish]).toEqual([1, 1, 1]);
  expect(c.act(banish)).toBe('screen');
  expect(c.act(first)).toBe('input');
  until(c, () => c.screen().id === 'banish_confirm' && settled());
  expect(h.banishAsk).toBe(0);
  const prompt = composed(c), at = where(prompt, confirm), taps = new TapWatch();
  expect(c.pressed(at)).toBe(true);
  const touch = tabletTouch(c, finger(11), prompt, null, at);
  expect(touch).toBeNull();
  const answer = hit(prompt, at)!;
  expect(c.handRest(answer)).toBe(false);
  taps.begin({ pointer: 11, ...at, id: answer.id, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
  const up = taps.lift(11)!;
  expect([up.id, hit(prompt, up)?.id, c.pressed()]).toEqual([confirm, confirm, true]);
  expect(state.charges).toEqual(cost);
  expect(c.act(up.id)).toBe('input');
  c.step();
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 0 });
  until(c, settled);
  expect(state.run.overlay).toBe(h);
  expect([h.handNo, h.op, h.banishAsk]).toEqual([1, 2, null]);
  expect(state.build.banished).toEqual([initial.cards[0]!.item]);
  expect(state.charges).toEqual({ ...cost, banish: cost.banish - 1 });
  expect(h.cards.slice(1)).toEqual(initial.cards.slice(1));
  const item = h.cards[0]!.item!;
  expect(item).not.toBeNull();
  expect(item).not.toBe(initial.cards[0]!.item);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(due);
  expect(seen(c)).toEqual([]);

  type Input = ReturnType<Parameters<typeof tablet>[1]['command']>;
  const input: Input = { touch, taps, rest: null, lastDevice: 'pointer', fingerLast: true, mixed: false };
  let page: Composed | null = null, frame: HandFrame | null = null;
  const command = () => ({ ...input });
  const status = { stale: false };
  const route = tabletRoute(c, () => ({ input: command(), page, frame, stale: status.stale }));
  const screen = c.screen(), lay = c.layout();
  const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
  const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: c.window().deviceScale, scroll: {},
    shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, n) => iconWidth(COMMITTED, p, n) };
  let renders = 0;
  // Ready kit, no bar drag, no competing input, no wait or outstanding forms.
  // Mirror game.ts 1551–1584. A hit refresh is not a render.
  let key = '', installed: LayoutFile, host = '', serial = 0;
  const trace: unknown[] = [];
  const file = sibling(screen.moment!)!;
  function refresh(why: string, present = false) {
    const facts = c.ui(), view = c.view(), flashing = c.flashing();
    expect(c.fading()).toBeNull();
    expect(c.asking()).toBe(false);
    const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
    const ordinary = overRide(bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing));
    const keyOf = (f: LayoutFile) => JSON.stringify([c.screen(), false, lay, pct, options.scroll, c.saveStands(), f === file ? 0 : f.elements]);
    const pristine = JSON.stringify([room.file, ordinary, page, facts.handDetail, state.charges, h]);
    const offer = tablet(ordinary, { core: c, state, facts, view, flashing, room, page, frame, command }, keyOf);
    expect(JSON.stringify([room.file, ordinary, page, facts.handDetail, state.charges, h]) === pristine).toBe(true);
    let laid = offer?.laid ?? ordinary;
    let next = offer?.key ?? keyOf(laid);
    const seal = offer?.seal ?? c.prepareHand(room.file, laid);
    const equal = next === key;
    const reuse = equal && (seal ? frame?.current(room.file, page) : frame === null);
    if (!reuse) {
      let picture = compose(laid, lay, options);
      let receipt = seal?.(picture) ?? null;
      host = offer ? 'tablet' : 'ordinary';
      if (offer && !receipt) {
        host = 'ordinary-after-seal';
        laid = ordinary;
        next = keyOf(laid);
        const fallback = c.prepareHand(room.file, laid);
        picture = compose(laid, lay, options);
        receipt = fallback?.(picture) ?? null;
      }
      installed = laid;
      page = picture;
      frame = receipt;
      key = next;
      serial++;
    }
    if (!page || !frame) throw new Error('Missing hand pair at ' + why);
    const picture = page, receipt = frame;
    if (present) {
      const n = renders;
      route.submit(receipt, picture, { visible: () => true, render(p) { expect(p).toBe(picture); renders++; return p; } });
      expect(renders).toBe(n + 1);
    }
    const text = visible(picture);
    const lines = due.filter(k => text.includes(clean(words(k))));
    trace.push([why, host, equal, !!reuse, serial, present, lines.length]);
    expect(geometry(picture)).toEqual(geometry(compose(ordinary, lay, options)));
    expect(platesOf(installed!.elements).map(p => p.lines[0]!.text_key)).toEqual(lines);
    expect(seen(c)).toEqual([]);
    return { picture, receipt, lines, laid: installed! };
  }
  return { c, state, status, h, initial, cost, route, input, refresh, trace, file, count: () => renders };
}

type Case = 'thirdRead' | 'thirdTap' | 'crossRead' | 'crossTap' | 'recycle' | 'repaint'
  | 'overlap' | 'hidden' | 'stale' | 'mixed';
const apart = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x
  || a.y + a.height <= b.y || b.y + b.height <= a.y;

function run(pct: number, mode: Case) {
  const { c, state, h, initial, cost, input, route, refresh, trace, file, count, status } = deal(pct);
  const snap = () => JSON.stringify([state.run.overlay, state.charges, state.build, state.xp, c.replay()!.inputs]);
  const start = snap();
  const spend = () => {
    expect(c.replay()!.inputs.filter(i => i.type === 'confirm')).toHaveLength(1);
    expect(state.build.banished).toEqual([initial.cards[0]!.item]);
    expect(state.charges).toEqual({ ...cost, banish: 0 });
  };
  function unspent() {
    expect(picks(c)).toEqual([]);
    expect(seen(c)).toEqual([]);
    expect(state.run.overlay).toBe(h);
    expect(snap() === start).toBe(true);
    spend();
  }
  const unseen = mode === 'hidden' || mode === 'stale' || mode === 'mixed';
  const firstPage = refresh('replacement', !unseen);
  expect(firstPage.lines).toEqual(due);
  const cards = h.cards.map((card, i) => {
    const id = 'card:' + i;
    const row = firstPage.picture.controls.find(t => t.id === id && !t.unseen && t.enabled)!;
    expect(row.hit.width > 0 && row.hit.height > 0).toBe(true);
    return { id, at: where(firstPage.picture, id), hit: row.hit, title: nameOf(card.item!) };
  });
  expect(cards).toHaveLength(3);
  const layout = c.layout(), safe = layout.safe;
  const controls = geometry(firstPage.picture);
  const reference = platesOf(firstPage.laid.elements).map(p => p.plate.box);
  const samples: { stage: string; lines: string[] }[] = [];
  const measured: unknown[] = [];
  const seconds = settingNumber('level_up_long_press_s');
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(layout.scale * c.window().deviceScale);
  function log() {
    console.log('SHEET561', JSON.stringify({ pct, mode, cards, seconds, samples, trace, measured,
      renders: count(), picks: picks(c), charges: state.charges, banished: state.build.banished, seen: seen(c) }));
  }
  type Shot = typeof firstPage;
  type Point = typeof cards[number]['at'];
  function measure(shot: Shot, stage: string) {
    expect(geometry(shot.picture)).toEqual(controls);
    samples.push({ stage, lines: shot.lines });
    const plates = platesOf(shot.laid.elements);
    const row = handCards(shot.laid.elements);
    expect(row).toHaveLength(3);
    const top = Math.min(...row.map(card => card.box![1]! + Math.min(0,
      ...card.children!.filter(e => !e.hidden && e.opacity !== 0 && e.box).map(e => e.box![1]!))));
    const gap = handRoom(loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', 100)!)!;
    const metrics = plates.map(({ plate, lines }, i) => {
      const line = lines[0]!, [x, y, width, height] = plate.box!;
      const rect = blockRect(layout, { x, y, width, height });
      const text = shot.picture.items.find(t => t.kind === 'text' && clean(t.text) === clean(saidBy(line)));
      if (!text || text.kind !== 'text') throw new Error('Missing measured text');
      expect(text.alpha * text.color.alpha * text.sizePx).toBeGreaterThan(0);
      if (shot.lines.length === due.length) {
        expect(needOf(line, shot.laid)?.lines).toBe(1);
        for (const sheet of shot.laid.elements.filter(e => !e.hidden && e.role === 'read' && e.name.startsWith('detail '))) {
          const [x, y, width, height] = sheet.box!;
          expect(apart(rect, blockRect(layout, { x, y, width, height }))).toBe(true);
        }
        expect(plate.box).toEqual(reference[i]);
        expect(top - y - height).toBeGreaterThanOrEqual(gap);
        expect(rect.x >= safe.x && rect.y >= safe.y && rect.x + rect.width <= safe.x + safe.width
          && rect.y + rect.height <= safe.y + safe.height).toBe(true);
        for (const t of shot.picture.controls) for (const r of [t.hit, t.drawn, ...t.over.map(k => k.rect)]) {
          expect(apart(rect, r)).toBe(true);
        }
      }
      return [line.text_key, text.sizePx, text.rect, top - y - height, gap];
    });
    measured.push([stage, metrics]);
  }
  measure(firstPage, 'replacement');
  if (unseen) {
    status.stale = mode === 'stale';
    input.mixed = mode === 'mixed';
    let attempts = 0;
    route.submit(firstPage.receipt, firstPage.picture, { visible: () => mode !== 'hidden', render(p) { attempts++; return p; } });
    expect(attempts).toBe(1);
    const point = cards[0]!.at, e = finger(20);
    expect(route.down(e, point)).toBeUndefined();
    expect(tabletTouch(c, e, firstPage.picture, firstPage.receipt, point)).toBeNull();
    expect(input.taps.other(Number.NaN)).toBe(false);
    unspent();
    // No withheld action. A new independent Core decision tests what actually earned credit.
    status.stale = false;
    input.mixed = false;
    expect(c.act(first)).toBe('input');
    until(c, () => state.run.overlay?.kind !== 'hand');
    expect(picks(c)).toEqual([0]);
    expect(seen(c)).toEqual([]);
    spend();
    log();
    return;
  }
  const controlAt = (p: Point, label: string, dim = false) => {
    const shot = refresh(label), t = hit(shot.picture, p);
    return t && (dim || t.enabled) ? t : null;
  };
  function down(shot: Shot, index: number, pointer: number, primary = true) {
    const { id, at } = cards[index]!;
    const e = { ...finger(pointer), isPrimary: primary };
    const n = count();
    expect(c.pressed(at)).toBe(true);
    expect(route.down(e, at)).toBeUndefined();
    const prior = input.lastDevice === 'pointer' && input.fingerLast;
    input.lastDevice = 'pointer';
    c.setRideDevice('touch');
    const current = shot.receipt.current(file, shot.picture);
    expect(input.rest !== null).toBe(!primary);
    input.touch = !status.stale && prior && input.rest === null
      ? tabletTouch(c, e, shot.picture, shot.receipt, at) : null;
    input.fingerLast = true;
    const proof = input.touch?.on?.id ?? null;
    trace.push(['down', pointer, id, current, proof]);
    const wait = refresh('waitBackAt');
    expect(wait.picture.scrolls.some(sc => onBar(sc, at))).toBe(false);
    const owner = controlAt(at, 'controlAt')!;
    expect([owner.id, owner.enabled]).toEqual([id, true]);
    expect(count()).toBe(n);
    const groove = sliderOf(wait.picture.items, owner);
    const along = groove ? alongOf(groove, at.x) : owner.drawn.width > 0 ? (at.x - owner.drawn.x) / owner.drawn.width : undefined;
    expect(c.handRest({ id: owner.id, name: owner.name })).toBe(true);
    input.taps.begin({ pointer, id, ...at, along, screen: c.screen().id + '/' + c.screen().moment });
    const rest = { pointer, id, enabled: owner.enabled };
    input.rest = rest;
    return { rest, proof, at, index, current };
  }
  type Press = ReturnType<typeof down>;
  function lift(press: Press, duration: number, cancel = false) {
    const { rest, at } = press, { pointer } = rest;
    expect(input.rest).toBe(rest);
    input.rest = null;
    if (!cancel) expect(input.taps.stays(pointer, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(true);
    const ids: string[] = [];
    const n = count();
    const tap = releaseHand(c, input.taps, rest, pointer, !cancel, duration, p => {
      const t = controlAt(p, 'up') ?? controlAt(p, 'dimmed', true);
      if (t) ids.push(t.id);
      if (firstPage.picture.scrolls.some(sc => onBar(sc, p))) return null;
      return t;
    }, cancel ? null : at);
    trace.push(['up', pointer, cancel, ids, tap?.id ?? null]);
    expect(ids).toEqual(cancel || duration >= seconds ? [] : [rest.id, rest.id]);
    expect(count()).toBe(n);
    expect(input.taps.waits(pointer)).toBe(false);
    expect(c.ui().handDetail).toBeNull();
    unspent();
    return tap;
  }
  function buy(press: Press) {
    const card = h.cards[press.index]!;
    const tap = lift(press, 0);
    expect(tap?.id).toBe(press.rest.id);
    expect(c.act(tap!.id, tap!.along)).toBe('input');
    expect(seen(c)).toEqual([]);
    until(c, () => state.run.overlay?.kind !== 'hand');
    expect(picks(c)).toEqual([press.index]);
    expect([...state.build.weapons, ...state.build.relics].filter(s => s.item === card.item)).toHaveLength(1);
    expect(seen(c)).toEqual(due);
    spend();
  }
  function sheet(press: Press, label: string) {
    const { index } = press;
    for (let i = 1; i <= 24; i++) {
      c.step();
      if (i < 24) expect(c.ui().handDetail ?? null).toBeNull();
    }
    expect(c.ui().handDetail).toEqual({ card: index });
    const shot = refresh(label, true);
    measure(shot, label);
    const sheets = shot.laid.elements.filter(e => e.role === 'read' && !e.hidden && e.name.startsWith('detail '));
    expect(sheets).toHaveLength(1);
    const text = sheets[0]!.children!.filter(e => !e.hidden).map(saidBy).map(clean).filter(Boolean);
    const ink = visible(shot.picture);
    for (const line of text) expect(ink).toContain(line);
    const card = h.cards[index]!;
    expect(text).toContain(clean(cards[index]!.title));
    const lines = bodyLines(card.kind, card.item, card.rank, state.meta.level.land);
    const partner = partnerLine(card.kind, card.item);
    for (const l of [...lines, ...(partner ? [partner] : [])]) expect(text).toContain(clean(words(l.key, l.vars)));
    const mount = cardTold(state, card).mount;
    if (mount) for (const key of ['name', 'line']) expect(text).toContain(clean(words('card.mutation.' + mount.id + '.' + key)));
    trace.push([label, index, sheets[0]!.box, text]);
    unspent();
    return shot;
  }
  const one = down(firstPage, 0, 12);
  expect(one.proof).toBe(first);
  measure(refresh('held', true), 'held');
  const open = sheet(one, 'detail');
  expect(samples.map(s => s.lines)).toEqual([due, due, due]);
  if (mode === 'overlap') {
    const other = down(open, 1, 13, false);
    expect(other.proof).toBeNull();
    expect(input.taps.waits(12)).toBe(false);
    expect(input.taps.waits(13)).toBe(true);
    expect(releaseHand(c, input.taps, input.rest, 12, true, seconds,
      () => { throw new Error('Lost owner asked for a hit'); }, one.at)).toBeNull();
    const displaced = refresh('overlap', true);
    expect(tabletTouch(c, finger(14), displaced.picture, displaced.receipt, one.at)).toBeNull();
    expect(lift(other, 0, true)).toBeNull();
    const restored = down(refresh('fresh', true), 2, 15);
    expect(restored.proof).toBe('card:2');
    buy(restored);
    log();
    return;
  }
  expect(lift(one, seconds)).toBeNull();
  const paint = mode === 'repaint';
  const cross = mode === 'crossRead' || mode === 'crossTap' || paint;
  const n = count();
  const second = down(paint ? refresh('repaint', true) : open, cross ? 1 : 0, mode === 'recycle' ? 12 : 13);
  expect(second.rest).not.toBe(one.rest);
  expect(second.current).toBe(paint);
  expect(second.proof).toBe(paint ? second.rest.id : null);
  expect(count()).toBe(n + Number(paint));
  const held = refresh('second-held', true);
  measure(held, 'second-held');
  if (!paint) expect(tabletTouch(c, finger(21), held.picture, held.receipt, second.at)).toBeNull();
  if (mode === 'crossTap') buy(second);
  else {
    const again = sheet(second, 'second-detail');
    expect(lift(second, seconds)).toBeNull();
    if (mode === 'thirdTap' || mode === 'thirdRead') {
      expect(held.lines).toEqual(due);
      expect(again.lines).toEqual(due);
      const previous = count();
      const third = down(again, 0, 14);
      expect(count()).toBe(previous);
      expect(third.rest).not.toBe(second.rest);
      expect(third.current).toBe(false);
      expect(third.proof).toBeNull();
      measure(refresh('third-held', true), 'third-held');
      if (mode === 'thirdTap') buy(third);
      else {
        sheet(third, 'third-detail');
        expect(lift(third, seconds)).toBeNull();
      }
    }
    if (mode !== 'thirdTap') {
      const reset = refresh('settled', true);
      measure(reset, 'settled');
      const choice = down(reset, 2, 15);
      expect(choice.proof).toBe('card:2');
      buy(choice);
    }
  }
  log();
  expect(samples.map(s => s.lines), 'Replacement instructions through ' + mode + ' ' + pct)
    .toEqual(samples.map(() => due));
}

it('Keeps both instructions through three consecutive reads at 100 percent', () => {
  run(100, 'thirdRead');
});

it('Keeps both instructions through three consecutive reads at 125 percent', () => {
  run(125, 'thirdRead');
});

it('Keeps both instructions on the third press before purchase at 100 percent', () => {
  run(100, 'thirdTap');
});

it('Keeps both instructions on the third press before purchase at 125 percent', () => {
  run(125, 'thirdTap');
});

it('Shows both instructions while reading a different choice immediately at 100 percent', () => {
  run(100, 'crossRead');
});

it('Shows both instructions while reading a different choice immediately at 125 percent', () => {
  run(125, 'crossRead');
});

it('Shows both instructions when tapping a different choice immediately at 100 percent', () => {
  run(100, 'crossTap');
});

it('Shows both instructions when tapping a different choice immediately at 125 percent', () => {
  run(125, 'crossTap');
});

it('Keeps both instructions when a new finger reuses the former pointer number at 100 percent', () => {
  run(100, 'recycle');
});

it('Keeps both instructions when a new finger reuses the former pointer number at 125 percent', () => {
  run(125, 'recycle');
});

it('Preserves both instructions and ordinary input after repaint at 100 percent', () => {
  run(100, 'repaint');
});

it('Preserves both instructions and ordinary input after repaint at 125 percent', () => {
  run(125, 'repaint');
});

it('Rejects displaced and cancelled actions without blocking a fresh choice at 100 percent', () => {
  run(100, 'overlap');
});

it('Rejects displaced and cancelled actions without blocking a fresh choice at 125 percent', () => {
  run(125, 'overlap');
});

it('Gives a hidden submission no contact or lesson credit at 100 percent', () => {
  run(100, 'hidden');
});

it('Gives a hidden submission no contact or lesson credit at 125 percent', () => {
  run(125, 'hidden');
});

it('Gives a stale submission no contact or lesson credit at 100 percent', () => {
  run(100, 'stale');
});

it('Gives a stale submission no contact or lesson credit at 125 percent', () => {
  run(125, 'stale');
});

it('Gives a mixed input submission no contact or lesson credit at 100 percent', () => {
  run(100, 'mixed');
});

it('Gives a mixed input submission no contact or lesson credit at 125 percent', () => {
  run(125, 'mixed');
});
