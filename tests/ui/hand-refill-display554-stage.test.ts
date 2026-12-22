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
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { clean, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

const due = [FIRST_CARD, CARD_TOOLS];
const middle = 'card:1', banish = 'run.card.tool_banish', confirm = 'run.card.banish_confirm';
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

type Mode = 'same' | 'gap' | 'paint' | 'stale' | 'never' | 'prior' | 'pen' | 'secondary' | 'mixed' | 'covered' | 'left' | 'shift';
function probe(pct: number, mode: Mode) {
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
  expect(c.act(middle)).toBe('input');
  until(c, () => c.screen().id === 'banish_confirm' && settled());
  expect(h.banishAsk).toBe(1);
  const prompt = composed(c), at = where(prompt, confirm), taps = new TapWatch();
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
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 1 });
  until(c, settled);
  expect(state.run.overlay).toBe(h);
  expect([h.handNo, h.op, h.banishAsk]).toEqual([1, 2, null]);
  expect(state.build.banished).toEqual([initial.cards[1]!.item]);
  expect(state.charges).toEqual({ ...cost, banish: cost.banish - 1 });
  expect([h.cards[0], h.cards[2]]).toEqual([initial.cards[0], initial.cards[2]]);
  const item = h.cards[1]!.item!;
  expect(item).not.toBeNull();
  expect(item).not.toBe(initial.cards[1]!.item);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(due);
  expect(seen(c)).toEqual([]);

  type Input = ReturnType<Parameters<typeof tablet>[1]['command']>;
  const input: Input = { touch, taps, rest: null, lastDevice: 'pointer', fingerLast: true, mixed: false };
  // Mirror the already loaded, ordinary live tablet branch of game.ts. Kit,
  // stage and forms are ready. No transition, command bar or scroll thumb.
  const core = c, plated = false, scrollAt = {};
  const lay = c.layout(), screen = core.screen();
  const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
  const file = sibling(screen.moment!)!;
  const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: c.window().deviceScale,
    scroll: scrollAt, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, n) => iconWidth(COMMITTED, p, n) };
  const composePage = (host: LayoutFile) => compose(host, lay, options);
  let page: Composed | null = null, handFrame: HandFrame | null = null, composedKey = '';
  const command = () => ({ ...input });
  const route = tabletRoute(core, () => ({ page, frame: handFrame, stale: false, input: command() }));
  type Shot = { picture: Composed; frame: HandFrame; serial: number; paired: boolean; labels: string[] };
  let last: Shot | undefined, shown: Shot | undefined, serial = 0;
  const log: unknown[] = [];
  let exposed = true;
  function refresh(reason: string): Shot {
    expect(core.screen()).toEqual(screen);
    expect(core.fading()).toBeNull();
    const facts = core.ui(), view = core.view(), flashing = core.flashing();
    const room = roomUnderBanner(screen.id, file, screen.moment, core.banner(), sibling);
    const ordinary = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    // game.ts:1551-1582: derive the key BEFORE the credit seal tags words.
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, plated, lay, pct, scrollAt, core.saveStands(), host === file ? 0 : host.elements]);
    const plan = tablet(ordinary, { core, room, state, facts, view, flashing, page, frame: handFrame, command }, keyOf);
    let laid = plan?.laid ?? ordinary;
    let key = plan?.key ?? keyOf(laid);
    const seal = plan?.seal ?? core.prepareHand(room.file, laid);
    const equal = key === composedKey;
    if (key === composedKey && (seal ? handFrame?.current(room.file, page) : handFrame === null)) {
      expect(last!.picture).toBe(page);
      expect(last!.frame).toBe(handFrame);
      log.push([reason, 'reuse', last!.serial]);
      return last!;
    }
    let next = composePage(laid);
    let receipt = seal?.(next) ?? null;
    if (plan && !receipt) {
      laid = ordinary;
      key = keyOf(laid);
      const fallback = core.prepareHand(room.file, laid);
      next = composePage(laid);
      receipt = fallback?.(next) ?? null;
    }
    if (!receipt) throw new Error('No carried receipt at ' + reason);
    handFrame = receipt;
    composedKey = key;
    page = next;
    const paired = laid !== ordinary;
    const labels = platesOf(laid.elements).filter(p => !p.plate.hidden).flatMap(p => p.lines.map(l => l.text_key!));
    const text = visible(next);
    for (const k of due) expect(text.filter(s => s === clean(words(k)))).toHaveLength(labels.includes(k) ? 1 : 0);
    expect(geometry(next)).toEqual(geometry(composePage(ordinary)));
    if (paired) expect(labels).toEqual(due);
    last = { picture: next, frame: receipt, serial: ++serial, paired, labels };
    log.push([reason, equal ? 'equal-rebuilt' : 'new-key', serial, paired ? 'pair' : plan ? 'seal-fallback' : 'ordinary', labels.length]);
    return last;
  }
  function paint(reason: string) {
    const shot = refresh(reason);
    let draws = 0;
    route.submit(shot.frame, shot.picture, { visible: () => exposed, render(p) {
      expect(p).toBe(shot.picture);
      draws++;
      return p;
    } });
    expect(draws).toBe(1);
    shown = shot;

    expect(seen(core)).toEqual([]);
    return shot;
  }
  const a = mode === 'never' ? refresh('unsubmitted') : paint('A');
  const point = where(a.picture, middle), targets = geometry(a.picture);
  const current = (s: Shot) => s.frame.current(file, s.picture);
  expect(current(a)).toBe(true);
  const gate = state.run.gateTick;
  if (mode !== 'same' && mode !== 'never') {
    c.step();
    expect(settled()).toBe(true);
    expect(state.run.gateTick).toBe(gate + 1);
  }
  const still = current(a);
  function controlAt(p: typeof point, reason: string) {
    const shot = refresh(reason);
    expect(geometry(shot.picture)).toEqual(targets);
    const row = hit(shot.picture, p);
    expect(row?.enabled).toBe(true);
    return row!;
  }
  if (mode !== 'stale') expect(controlAt(point, 'beforePaint').id).toBe(middle);
  const retained = last === a;
  if (mode === 'same') expect(retained).toBe(true);
  if (mode === 'gap' && !still) expect(retained).toBe(false);
  if (mode === 'paint') paint('B');
  if (mode === 'covered') exposed = false;
  if (mode === 'left') route.leave();
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(lay.scale * c.window().deviceScale);
  const untouched = () => JSON.stringify([h.cards, h.op, state.charges, state.build, state.xp, c.replay()!.inputs]);
  const before = untouched();
  function press(pointer: number) {
    // W538: pressed, route gate, contact observer BEFORE waitBackAt and
    // controlAt refresh. A null observer is NOT a rejected control.
    const event = { ...finger(pointer), pointerType: mode === 'pen' ? 'pen' : 'touch', isPrimary: mode !== 'secondary' };
    expect(core.pressed(point)).toBe(true);
    const pass = route.down(event, point);
    expect(pass).toBeUndefined();
    const prior = last!;
    const onDisplay = shown === prior, valid = current(prior);
    core.setRideDevice('touch');
    input.touch = tabletTouch(core, event, prior.picture, prior.frame, point);
    const proved = input.touch !== null;
    log.push(['down', pointer, prior.serial, onDisplay, valid, proved]);
    expect(proved).toBe(onDisplay && valid && (pointer === 13 || mode === 'same' || mode === 'paint'));
    if (mode === 'mixed') input.mixed = true;
    refresh('waitBackAt');
    const row = controlAt(point, 'controlAt');
    expect(row.id).toBe(middle);
    expect(core.handRest(row)).toBe(true);
    const landing = mode === 'shift' ? where(last!.picture, 'card:0') : point;
    taps.begin({ pointer, id: row.id, screen: screen.id + '/' + screen.moment, ...landing, along: undefined });
    const rest = { pointer, id: row.id, enabled: row.enabled };
    input.rest = rest;
    return { rest, proved };
  }
  function lift(held: NonNullable<Input['rest']>, seconds: number) {
    input.rest = null;
    expect(taps.stays(held.pointer, point.x, point.y, (x, y) => stick.rests(x, y))).toBe(true);
    return releaseHand(core, taps, held, held.pointer, true, seconds, p => controlAt(p, 'up'), point);
  }
  if (mode === 'never') {
    expect(tabletTouch(core, finger(12), a.picture, a.frame, point)).toBeNull();
    expect(shown).toBeUndefined();
    expect(core.act(controlAt(point, 'direct').id)).toBe('input');
  } else {
    const held = press(12);
    const pressed = mode === 'prior' ? refresh('press') : paint('press');
    const ordinary = ['pen', 'secondary', 'mixed', 'covered', 'left', 'shift'].includes(mode);
    if (ordinary) {
      expect(pressed.paired).toBe(false);
      expect(input.touch).toBeNull();
      expect(untouched() === before).toBe(true);
      expect(seen(core)).toEqual([]);
      return;
    }
    const start = state.run.gateTick;
    until(core, () => core.ui().handDetail != null);
    expect(core.ui().handDetail).toEqual({ card: 1 });
    const sheet = mode === 'prior' ? refresh('read') : paint('read');
    expect(input.touch !== null).toBe(held.proved);
    expect(state.run.gateTick - start).toBeGreaterThan(0);
    const captions = [pressed, sheet].map(s => s.labels);
    if (mode !== 'prior') {
      expect(captions, 'Display554 press and detail ' + pct + ' ' + mode).toEqual([due, due]);
      expect(pressed.paired && sheet.paired).toBe(true);
    }
    if (!held.proved && mode !== 'prior') {
      // Rendering the two lines does not convert the old landing to a Touch.
      expect(tabletTouch(core, finger(99), sheet.picture, sheet.frame, point)).toBeNull();
    }
    expect(geometry(sheet.picture)).toEqual(targets);
    expect(visible(sheet.picture)).toContain(clean(nameOf(item)));
    log.push(['heldTicks', state.run.gateTick - start]);
    expect(lift(held.rest, settingNumber('level_up_long_press_s'))).toBeNull();
    expect(core.ui().handDetail).toBeNull();
    expect(untouched() === before).toBe(true);
    expect(picks(core)).toEqual([]);
    expect(seen(core)).toEqual([]);
    // Prior presentation alone counts. Neither this release nor the
    // subsequent direct control action needs to present another frame.
    if (mode === 'prior') {
      expect(core.act(controlAt(point, 'direct').id)).toBe('input');
    } else {
      const restored = paint('released');
      expect(geometry(restored.picture)).toEqual(targets);
      expect(restored.paired).toBe(a.paired);
      const fresh = press(13);
      expect(fresh.proved).toBe(restored.paired);
      const next = paint('tap');
      expect(next.paired).toBe(fresh.proved);
      const tap = lift(fresh.rest, 0);
      expect(tap?.id).toBe(middle);
      expect(untouched() === before).toBe(true);
      expect(core.act(tap!.id, tap!.along)).toBe('input');
    }
  }
  expect(seen(core)).toEqual([]);
  until(core, () => state.run.overlay?.kind !== 'hand');
  expect(picks(core)).toEqual([1]);
  expect(state.build.banished).toEqual([initial.cards[1]!.item]);
  expect(state.charges).toEqual({ ...cost, banish: 0 });
  expect([...state.build.weapons, ...state.build.relics].filter(s => s.item === item)).toHaveLength(1);
  expect(seen(core)).toEqual(mode === 'never' ? [] : due);
  console.log('DISPLAY554', JSON.stringify({ pct, mode, item, point, still, retained, log, closed: seen(core) }));
}

it('keeps both lessons after prepaint refresh at normal size', () => {
  probe(100, 'gap');
});
it('keeps both lessons after prepaint refresh at enlarged size', () => {
  probe(125, 'gap');
});
it('keeps both lessons across a decorative step before down at normal size', () => {
  probe(100, 'stale');
});
it('keeps both lessons across a decorative step before down at enlarged size', () => {
  probe(125, 'stale');
});
it('retains normal proof on unchanged or freshly repainted replacements', () => {
  probe(100, 'same');
  probe(125, 'paint');
});
it('distinguishes prior submission from no rendered frame at close', () => {
  probe(100, 'prior');
  probe(125, 'never');
});
it('does not rescue pen secondary or mixed contacts', () => {
  probe(100, 'pen');
  probe(125, 'secondary');
  probe(100, 'mixed');
});
it('does not rescue covered retired or displaced landings', () => {
  probe(125, 'covered');
  probe(100, 'left');
  probe(125, 'shift');
});
