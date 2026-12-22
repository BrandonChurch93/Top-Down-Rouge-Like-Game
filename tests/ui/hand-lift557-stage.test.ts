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
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { overRide } from '../../src/app/title-art';
import { sliderOf, alongOf } from '../../src/app/inputs/lists';
import { compose, onBar, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { clean, saidBy, widths } from '../../src/ui/own-words';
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
  const route = tabletRoute(c, () => ({ input: command(), page, frame, stale: false }));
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
    const offer = tablet(ordinary, { core: c, state, facts, view, flashing, room, page, frame, command }, keyOf);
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
  return { c, state, item, h, initial, cost, route, input, refresh, trace, file, count: () => renders };
}

function check(pct: number, mode: 'instant' | 'instantRead' | 'paint' | 'paintRead' | 'overlap' | 'hidden') {
  const { c, state, h, item, initial, cost, input, route, refresh, trace, file, count } = deal(pct);
  const baseline = () => JSON.stringify([state.run.overlay, state.charges, state.build, state.xp, c.replay()!.inputs]);
  const before = baseline();
  const landing = refresh('landing', mode !== 'hidden');
  expect(landing.lines).toEqual(due);
  const at = where(landing.picture, first);
  const heldFor = settingNumber('level_up_long_press_s');
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const controlAt = (p: typeof at, tag: string, dimmed = false) => {
    const shot = refresh(tag);
    const row = hit(shot.picture, p);
    return row && (dimmed || row.enabled) ? row : null;
  };
  function down(shot: typeof landing, pointer: number, primary = true) {
    const event = { ...finger(pointer), isPrimary: primary };
    expect(c.pressed(at)).toBe(true);
    const gate = route.down(event, at);
    expect(gate).toBeUndefined(); // refill uses the non-Tracery route
    const priorFinger = input.lastDevice === 'pointer' && input.fingerLast;
    input.lastDevice = 'pointer';
    c.setRideDevice('touch');
    expect(input.rest !== null).toBe(!primary);
    const current = shot.receipt.current(file, shot.picture);
    input.touch = priorFinger && input.rest === null ? tabletTouch(c, event, shot.picture, shot.receipt, at) : null;
    input.fingerLast = true;
    const proof = input.touch?.on?.id ?? null;
    trace.push(['down', pointer, current, proof]);
    const wait = refresh('waitBackAt');
    expect(wait.picture.scrolls.some(sc => onBar(sc, at))).toBe(false);
    const owner = controlAt(at, 'controlAt')!;
    expect(owner.id).toBe(first);
    expect(owner.enabled).toBe(true);
    const groove = sliderOf(wait.picture.items, owner);
    const along = groove ? alongOf(groove, at.x) : owner.drawn.width > 0 ? (at.x - owner.drawn.x) / owner.drawn.width : undefined;
    expect(c.handRest({ id: owner.id, name: owner.name })).toBe(true);
    input.taps.begin({ pointer, id: owner.id, ...at, along, screen: c.screen().id + '/' + c.screen().moment });
    const rest = { pointer, id: owner.id, enabled: owner.enabled };
    input.rest = rest;
    return { rest, proof, current };
  }
  function lift(held: ReturnType<typeof down>, seconds: number, end: typeof at) {
    const { rest } = held, { pointer } = rest;
    input.rest = null;
    const stays = input.taps.stays(pointer, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
    const ids: (string | null)[] = [];
    const tap = releaseHand(c, input.taps, rest, pointer, true, seconds, p => {
      const row = controlAt(p, 'up') ?? controlAt(p, 'dimmed', true);
      ids.push(row?.id ?? null);
      // No drag and the card is off the bars throughout this fixed layout.
      if (landing.picture.scrolls.some(sc => onBar(sc, p))) return null;
      return row;
    }, end);
    trace.push(['lift', pointer, stays, ids, tap?.id ?? null]);
    expect(input.taps.waits(pointer)).toBe(false);
    expect(c.ui().handDetail).toBeNull();
    return { tap, stays, ids };
  }
  const summary = (samples: string[][]) => console.log('LIFT557', JSON.stringify({
    pct, mode, at, item, heldFor, samples, trace, renders: count(), picks: picks(c), charges: state.charges,
    banished: state.build.banished, seen: seen(c),
  }));
  const checkSpend = () => {
    expect(c.replay()!.inputs.filter(i => i.type === 'confirm')).toHaveLength(1);
    expect(state.build.banished).toEqual([initial.cards[0]!.item]);
    expect(state.charges).toEqual({ ...cost, banish: 0 });
  };
  const unspent = () => {
    expect(picks(c)).toEqual([]);
    expect(seen(c)).toEqual([]);
    expect(state.run.overlay).toBe(h);
    expect(baseline() === before).toBe(true);
    checkSpend();
  };
  if (mode === 'hidden') {
    let attempts = 0;
    route.submit(landing.receipt, landing.picture, { visible: () => false, render(p) { attempts++; return p; } });
    expect(attempts).toBe(1);
    expect(route.down(finger(12), at)).toBeUndefined();
    expect(tabletTouch(c, finger(12), landing.picture, landing.receipt, at)).toBeNull();
    expect(count()).toBe(0);
    expect(input.taps.waits(12)).toBe(false);
    unspent();
    // Independent core action to audit end-of-hand lesson credit, not a stale tap.
    expect(c.act(first)).toBe('input');
    until(c, () => state.run.overlay?.kind !== 'hand');
    expect(picks(c)).toEqual([0]);
    expect(seen(c)).toEqual([]);
    checkSpend();
    summary([]);
    return;
  }
  function read24(label: string) {
    for (let tick = 1; tick <= 24; tick++) {
      c.step();
      if (tick < 24) expect(c.ui().handDetail ?? null).toBeNull();
    }
    expect(c.ui().handDetail).toEqual({ card: 0 });
    const detail = refresh(label, true);
    expect(geometry(detail.picture)).toEqual(geometry(landing.picture));
    const sheet = detail.laid.elements.find(e => !e.hidden && e.role === 'read' && e.name.startsWith('detail '))!;
    const text = sheet.children!.filter(e => !e.hidden).map(saidBy).map(clean).filter(Boolean);
    expect(text).toContain(clean(nameOf(item)));
    for (const line of text) expect(visible(detail.picture)).toContain(line);
    return detail;
  }
  function buy(target: ReturnType<typeof down>) {
    const { tap, stays, ids } = lift(target, 0, at);
    expect(stays).toBe(true);
    expect(ids).toEqual([first, first]);
    expect(tap?.id).toBe(first);
    unspent();
    expect(c.act(tap!.id, tap!.along)).toBe('input');
    expect(seen(c)).toEqual([]);
    until(c, () => state.run.overlay?.kind !== 'hand');
    expect(picks(c)).toEqual([0]);
    expect([...state.build.weapons, ...state.build.relics].filter(s => s.item === item)).toHaveLength(1);
    expect(seen(c)).toEqual(due);
    checkSpend();
  }
  const read = down(landing, 12);
  expect(read.proof).toBe(first);
  expect(refresh('held', true).lines).toEqual(due);
  const detail = read24('detail24');
  expect(detail.lines).toEqual(due);
  const submissions = count();
  if (mode === 'overlap') {
    // A nonprimary touch while the original pointer still rests. The ordinary
    // Core may own the new rest, never the original contact's proof.
    const other = down(detail, 13, false);
    expect(other.proof).toBeNull();
    expect(input.taps.waits(12)).toBe(false);
    expect(input.taps.waits(13)).toBe(true);
    expect(count()).toBe(submissions);
    expect(releaseHand(c, input.taps, input.rest, 12, true, heldFor,
      () => { throw new Error('Displaced lift asked for a hit'); }, at)).toBeNull();
    expect(input.taps.waits(13)).toBe(true);
    expect(count()).toBe(submissions);
    unspent();
    const ordinary = refresh('overlap', true);
    expect(tabletTouch(c, finger(14), ordinary.picture, ordinary.receipt, at)).toBeNull();
    input.rest = null;
    expect(releaseHand(c, input.taps, other.rest, 13, false, 0,
      () => { throw new Error('Cancelled finger asked for a hit'); }, null)).toBeNull();
    expect(input.taps.waits(13)).toBe(false);
    unspent();
    const clean = down(refresh('fresh', true), 15);
    expect(clean.proof).toBe(first);
    buy(clean);
    summary([ordinary.lines]);
    return;
  }
  expect(lift(read, heldFor, at)).toEqual({ tap: null, stays: true, ids: [] });
  unspent();
  expect(count()).toBe(submissions);
  const repaint = mode === 'paint' || mode === 'paintRead';
  const shown = repaint ? refresh('repaint', true) : detail;
  const second = down(shown, 13);
  expect(count()).toBe(submissions + Number(repaint));
  expect(second.current).toBe(repaint);
  expect(second.proof).toBe(repaint ? first : null);
  expect(hit(shown.picture, at)?.id).toBe(first);
  const held = refresh('second-held', true);
  expect(geometry(held.picture)).toEqual(geometry(landing.picture));
  const samples = [held.lines];
  if (mode === 'instantRead' || mode === 'paintRead') {
    const next = read24('second-detail24');
    samples.push(next.lines);
    expect(lift(second, heldFor, at)).toEqual({ tap: null, stays: true, ids: [] });
    unspent();
    const fresh = down(refresh('restored', true), 14);
    expect(fresh.proof).toBe(first);
    buy(fresh);
  } else buy(second);
  summary(samples);
  expect(samples, 'Missing complete refill lines at ' + mode + ' ' + pct).toEqual(samples.map(() => due));
}

it('Shows both lessons on immediate purchase at normal text', () => {
  check(100, 'instant');
});

it('Shows both lessons on immediate purchase at larger text', () => {
  check(125, 'instant');
});

it('Shows both lessons on immediate reread at normal text', () => {
  check(100, 'instantRead');
});

it('Shows both lessons on immediate reread at larger text', () => {
  check(125, 'instantRead');
});

it('Shows both lessons on repainted purchase at normal text', () => {
  check(100, 'paint');
});

it('Shows both lessons on repainted purchase at larger text', () => {
  check(125, 'paint');
});

it('Shows both lessons on repainted reread at normal text', () => {
  check(100, 'paintRead');
});

it('Shows both lessons on repainted reread at larger text', () => {
  check(125, 'paintRead');
});

it('Does not promote an overlapping second finger or spend a stale lift at normal text', () => {
  check(100, 'overlap');
});

it('Does not promote an overlapping second finger or spend a stale lift at larger text', () => {
  check(125, 'overlap');
});

it('Does not grant a hidden replacement frame contact or credit at normal text', () => {
  check(100, 'hidden');
});

it('Does not grant a hidden replacement frame contact or credit at larger text', () => {
  check(125, 'hidden');
});
