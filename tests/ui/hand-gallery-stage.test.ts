// The live renderer is not involved here. The held forms, binding, controls,
// kit measurements, focus, key mapping and synchronous Core receipts are real.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { BACK, createCore, SETTINGS, type Core } from '../../src/app/core';
import { ringOn } from '../../src/app/focus-ring';
import { LESSONS } from '../../src/app/hand-ahead-dress';
import { handPressKey } from '../../src/app/hand-baton';
import { handPortico } from '../../src/app/hand-portico';
import { handSconce } from '../../src/app/hand-sconce';
import type { HandFrame } from '../../src/app/hand-submit';
import { PAD_SOURCES } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys, QUICKS } from '../../src/app/inputs/keyboard';
import { underBanner } from '../../src/app/leave-banner';
import { LiftChoice } from '../../src/app/lift-choice';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handPortal } from '../../src/ui/binders/g2/hand-portal';
import { handTympanum } from '../../src/ui/binders/g2/hand-tympanum';
import { handCards } from '../../src/ui/binders/hand-parts';
import { slotControl } from '../../src/ui/binders/remap_keys';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, lay, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { choiceValue, settingRow } from '../../src/ui/settings-rows';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

type Size = 125 | 150;
const both = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => both.includes(k));
const opening = (c: Core) => handPressKey(c.screen(), c.state()!.run.overlay);
const lit = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0;
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const targets = (p: Composed) => p.controls.map(c =>
  [c.id, c.name, c.enabled, c.unseen, c.hit, c.drawn, c.over.map(o => o.rect)]);
const cost = (c: Core) => {
  const s = c.state()!;
  return JSON.stringify([s.run.overlay, s.build, s.charges, s.xp, c.replay()?.inputs, seen(c)]);
};

beforeAll(async () => {
  await widths();
  for (const pct of [125, 150]) {
    await loadLayout('level_up', 'hand_standard', 'computer', pct);
    await loadLayout('level_up', 'hand_pick_banish', 'computer', pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout(LESSONS, m, 'computer', pct);
  }
  await loadLayout(LESSONS, HAND_MOMENTS.first, 'computer', handRoomPct());
});

function until(c: Core, ready: () => boolean) {
  for (let n = 0; n < handLimit() && !ready(); n++) c.step();
  expect(ready()).toBe(true);
}

function earn(pct: Size, remap?: string, delay?: string): Table {
  const c = createCore({ seed: SEED, window: windowOf('wide'), handMoment: true });
  if (delay !== undefined) {
    c.store.setSetting('card_input_delay_s', choiceValue(delay));
    expect(c.store.cardInputDelayS()).toBe(Number(choiceValue(delay)));
  }
  c.setTextSize(pct);
  c.setRideDevice('keys');
  if (remap) {
    c.setAttached({ keyboard: true });
    expect(c.act(SETTINGS)).toBe('screen');
    expect(c.act('menu.settings.group_controls')).toBe('screen');
    expect(c.act(Object.entries(SETTINGS_OPENS).find(([, id]) => id === 'remap_keys')![0])).toBe('screen');
    expect(c.act(slotControl(QUICKS[1], 1))).toBe('screen');
    expect(c.heard(remap)).toBe('screen');
    expect(c.bindings().keyboard?.[QUICKS[1]]?.[1]).toBe(remap);
    expect(c.act(BACK)).toBe('screen');
    expect(c.act(BACK)).toBe('screen');
    expect(c.screen().id).toBe('title');
  }
  toHand(c);
  until(c, () => c.ui().handMoment?.name === 'rest');
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(both);
  expect(seen(c)).toEqual([]);
  const t: Table = { c, pct, focus: new Focus(), lifts: new LiftChoice(), codes: new Set<string>(),
    page: null, frame: null,
    sconce: handSconce(true), mixed: false, stale: false };
  const f = bind(t);
  t.page = compose(f.ordinary, f.layout, f.options);
  t.focus.on(f.screen, t.page.controls);
  tell(t);
  return t;
}
type Table = {
  c: Core; pct: Size; focus: Focus; lifts: LiftChoice; codes: Set<string>;
  page: Composed | null; frame: HandFrame | null;
  sconce: ReturnType<typeof handSconce>; mixed: boolean; stale: boolean;
};

function tell(t: Table) {
  const all = t.page!.controls, id = t.focus.peek(t.c.screen(), all);
  t.c.handFocus(all.find(k => k.id === id) ?? null);
  return id;
}

function move(t: Table) {
  const i = keyIntent('ArrowRight', 'hand', false, t.c.bindings())!;
  expect(i.kind).toBe('focus');
  takeIntent(t.c, t.focus, t.page!.controls, i);
  return tell(t);
}

function bind({ c }: Table) {
  const screen = c.screen(), layout = c.layout(), ui = c.ui(), state = c.state()!;
  const pct = c.store.textSizePct(), view = c.view(), flashing = c.flashing();
  const get = (id: string, m: string, size = pct) => loadedLayout(id, m, layout.family, size);
  const sibling = (m: string) => get(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const file = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const carried = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    shut: c.shut, scroll: {}, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const f = { core: c, state, ui, layout, screen, room, carried, view, flashing, options, contact: null };
  const ordinary = pct === 125 ? handPortico(f) : carried;
  return { ...f, ordinary, source: room.file, sibling: room.sibling, bindings: c.bindings(), ownKeys, capCode,
    first: get(LESSONS, HAND_MOMENTS.first), second: get(LESSONS, HAND_MOMENTS.second),
    base: get(LESSONS, HAND_MOMENTS.first, handRoomPct()) };
}

function ready(t: Table) {
  const { c } = t;
  return !t.stale && !c.fixed() && !c.halted() && !c.holding() && !c.asking() && !c.banner()
    && !c.fading() && c.formRefused() === null && c.refused() === null;
}

// Independent measurement on the same earned deal, before any down. Neither
// measured file goes through prepareHand or earns a receipt.
function reference(t: Table) {
  const f = bind(t), { c } = t;
  const ring = t.focus.peek(f.screen, t.page!.controls);
  const before = JSON.stringify([f.source, f.carried, f.ui, f.first, f.second, f.base, cost(c)]);
  const current = () => f.state === c.state() && f.ui === c.ui() && f.layout === c.layout()
    && ready(t) && t.focus.peek(c.screen(), t.page!.controls) === ring;
  const file = t.pct === 125
    ? handPortal({ ...f, held: !!(f.first && f.second && f.base), down: null }, loadedLayout)
    : handTympanum({ ...f, clear: ready(t), owner: 'keys', pressed: false, ring, current });
  expect(JSON.stringify([f.source, f.carried, f.ui, f.first, f.second, f.base, cost(c)]) === before).toBe(true);
  expect(file).not.toBeNull();
  return compose(file!, f.layout, f.options);
}

function propose(t: Table) {
  const { c, focus, lifts, codes } = t, f = bind(t);
  const { screen, layout, source, first, second, base, carried, room, state, ui, options, view, flashing } = f;
  const stamp = () => JSON.stringify([state, ui, layout, source, first, second, base, carried, c.bindings(),
    c.replay()?.inputs, t.page, focus.peek(screen, t.page!.controls), [...codes].map(k => lifts.holds(k))]);
  const before = stamp();
  const key = (file: LayoutFile) => JSON.stringify([screen, false, layout, c.store.textSizePct(),
    options.scroll, c.saveStands(), file.elements]);
  const command = () => ({ lastDevice: 'keys' as const, focus, lifts, codes, mixed: t.mixed,
    clear: ready(t), page: t.page, frame: t.frame, controls: t.stale ? [] : t.page!.controls });
  const proposal = t.sconce.propose(carried, { core: c, room, state, facts: ui, view, flashing, options, command }, key);
  expect(before === stamp()).toBe(true);
  return { ...f, key, proposal };
}

function draw(t: Table) {
  const { c, focus } = t;
  const { source, first, second, base, ordinary, proposal, key, layout, options, screen } = propose(t);
  const pristine = JSON.stringify([source, first, second, base]);
  const laid = proposal?.laid ?? ordinary;
  const content = proposal?.key ?? key(ordinary);
  const seal = proposal?.seal ?? c.prepareHand(source, ordinary);
  const page = compose(laid, layout, options);
  const kit = page.items.flatMap(i => {
    const piece = i.kind === 'text' ? i.icon?.piece : i.piece;
    return piece ? [[piece.part, lay(COMMITTED, piece, i.rect).kind]] : [];
  });
  expect(kit.length).toBeGreaterThan(0);
  const frame = seal?.(page) ?? null;
  expect(JSON.stringify([source, first, second, base]) === pristine).toBe(true);
  t.page = page;
  t.frame = frame;
  focus.sees(screen);
  const id = focus.on(screen, page.controls);
  const on = page.controls.find(p => p.id === id && p.enabled && !p.unseen);
  return { source, laid, base, page, frame, content, kit, on, ring: ringOn(on, layout.pxPerUnit) };
}
type Picture = ReturnType<typeof draw>;

function show(p: Picture) {
  expect(p.frame?.current(p.source, p.page)).toBe(true);
  const rendered: Composed[] = [];
  p.frame!.submit(p.page, { visible: () => true, render(q) { rendered.push(q); return q; } });
  expect(rendered).toHaveLength(1);
  expect(rendered[0]).toBe(p.page);
}

function press(t: Table, code: string, id: string) {
  const { c, lifts } = t;
  const slot = t.page!.controls.find(k => k.id === id && k.enabled && !k.unseen)!;
  c.handFocus(slot);
  expect(c.ui().handFocus).toEqual({ card: Number(id.split(':')[1]) });
  tell(t);
  expect(t.sconce.land(code, id, t.page, t.frame)).toBe(id);
  t.codes.add(code);
  lifts.press(code, id, opening(c));
  expect(keyIntent(code, 'hand', false, c.bindings(), true)).toBeNull();
}

function lift(t: Table, code: string, id: string, paid: string[]) {
  const { c, lifts, focus } = t;
  const charges = structuredClone(c.state()!.charges);
  const held = t.page;
  expect(propose(t).proposal).not.toBeNull();
  expect(t.page).toBe(held);
  expect(lifts.lift(code, opening(c))).toBe(id);
  t.sconce.clear();
  expect(c.pressed()).toBe(true);
  const on = held!.controls.find(v => v.id === id && v.enabled && !v.unseen)!;
  c.handFocus(on);
  lifts.clear();
  focus.press(c.screen(), on.id);
  expect(c.act(on.id)).toBe('input');
  expect(lifts.lift(code, opening(c))).toBeNull();
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => 'card:' + i.position)).toEqual([id]);
  expect(c.state()!.charges).toEqual(charges);
  expect(seen(c)).toEqual(paid);
}

function visible(p: Composed) {
  const ink = p.items.filter(lit);
  return { lessons: both.flatMap(k => ink.filter(i => clean(i.text) === words(k)).map(i => [k, i.rect])),
    choices: p.controls.filter(k => k.id.startsWith('card:')).map(k => k.drawn) };
}

function exercise(pct: Size) {
  const cap = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find(k => !Object.values(ownKeys()).flat().includes(k))!;
  const t = earn(pct, cap), { c } = t, code = capCode(cap)!;
  const due = pct === 125 ? both : [FIRST_CARD];
  const state = c.state()!, faces = captureHandFaces(state), before = cost(c);
  const wanted = reference(t), start = draw(t);
  console.log('Gallery reading', JSON.stringify({ pct, expected: visible(wanted), actual: visible(start.page) }));
  expect(visible(start.page), 'Visible lesson words and choice landings').toEqual(visible(wanted));
  expect(targets(start.page)).toEqual(targets(wanted));
  expect(keyIntent(code, 'hand', false, c.bindings())).toMatchObject({ kind: 'quick', position: 1 });
  expect(t.sconce.land(code, 'card:1', t.page, t.frame)).toBeNull();
  const down = draw(t);
  show(down);
  expect(down.on!.id).not.toBe('card:1');
  press(t, code, 'card:1');
  const stops = down.page.controls.filter(k => k.enabled && k.id !== 'pause');
  expect(stops).toHaveLength(7);
  const readings = new Set<string>();
  for (const [i, stop] of stops.entries()) {
    if (i) expect(move(t)).toBe(stop.id);
    if (i === faces.length) { c.step(); tell(t); }
    const p = draw(t);
    expect(p.on?.id).toBe(stop.id);
    expect(p.ring).not.toBeNull();
    expect(targets(p.page)).toEqual(targets(wanted));
    expect(visible(p.page)).toEqual(visible(wanted));
    expect(platesOf(p.laid.elements).flatMap(l => l.lines.map(k => k.text_key))).toEqual(due);
    expect(handRoom(p.laid)).toBeGreaterThanOrEqual(handRoom(p.base!)!);
    const ink = p.page.items.filter(lit);
    for (const k of due) expect(ink.filter(w => clean(w.text) === words(k))).toHaveLength(1);
    const detail = p.laid.elements.find(k => k.name === 'detail strip' && !k.hidden)!;
    const [x, y, width, height] = detail.box!;
    const bar = detail.children![0];
    expect(bar.name).toBe('detail of ' + stop.name);
    expect(bar.box![0] + x).toBeCloseTo(stop.drawn.x);
    expect(bar.box![2]).toBeCloseTo(stop.drawn.width);
    const reading = ink.filter(w => inside(w.rect, { x, y, width, height }));
    const f = faces[i];
    const expected = f ? [f.rankWord, f.element, ...f.body.slice(1), f.mount?.stageWord,
      pct === 125 ? f.mount?.benefit : f.partner].flatMap(l => l ? [clean(words(l.key, l.vars))] : [])
      : [clean(words('run.card.help_' + stop.name.slice('tool '.length)))];
    // A 125% keyboard detail starts with the name of the face in focus,
    // even while a quick key for a different card is held. Tools have no item.
    const owners = detail.children!.filter(e => !e.hidden && e.name === 'detail owner');
    if (f && pct === 125) {
      const item = f.card.item!, name = clean(nameOf(item));
      expect(stop.id).toBe('card:' + i);
      expect(owners.map(e => e.name_id)).toEqual([item]);
      expect(reading.filter(w => clean(w.text) === name)).toHaveLength(1);
      expected.unshift(name);
    } else expect(owners).toHaveLength(0);
    expect(reading.map(w => clean(w.text))).toEqual(expected);
    for (const w of reading) {
      expect(w.fit ?? 1).toBe(1);
      expect(w.clip).toBeUndefined();
      const measure = lineMeasure('ink_text', w.weight, w.tracking)!;
      for (const line of w.told ?? [w.text]) expect(measure(line, w.sizePx)).toBeLessThanOrEqual(w.rect.width + .01);
    }
    if (!i) {
      const cards = handCards(p.laid.elements);
      expect(cards).toHaveLength(3);
      for (const [j, face] of faces.entries()) {
        const kids = cards[j].children!.filter(k => !k.hidden);
        const lines = ink.filter(w => inside(w.rect, stops[j].drawn)).map(w => clean(w.text));
        expect(lines).toContain(nameOf(face.card.item!));
        expect(lines).toContain(words(face.kindKey));
        expect(lines).toContain(words('run.card.partner_evo'));
        expect(lines).toContain(clean(words(face.effect.key, face.effect.vars)));
        for (const l of [face.mount?.gains, pct === 125 ? face.partner : face.mount?.benefit]) {
          if (l) expect(ink.map(w => clean(w.text))).toContain(clean(words(l.key, l.vars)));
        }
        for (const tag of face.badges) expect(kids.some(k => k.text_key === tag)).toBe(true);
        expect(kids.flatMap(k => k.picture ? [itemOf(k.picture)] : [])).toEqual([face.card.item, ...face.partners]);
        expect(kids.flatMap(k => k.children ?? []).filter(k => k.part === 'pips').map(k => k.state))
          .toEqual(Array.from({ length: settingNumber('rank_cap') }, (_, n) =>
            n + 1 === face.card.rank ? 'star filled' : n + 1 < face.card.rank ? 'diamond filled' : 'diamond empty'));
      }
      for (const tool of stops.slice(cards.length)) {
        const id = tool.name.slice('tool '.length) as 'skip' | 'reroll' | 'hold' | 'banish';
        const h = state.run.overlay;
        const price = id === 'skip' ? words('run.card.tool_skip_xp', {
          xp: Math.max(SKIP_FLOOR_XP, Math.floor((h?.kind === 'hand' ? h.cost : NaN) * settingNumber('skip_xp_share'))),
        }) : String(state.charges[id]);
        const binding = (c.bindings().keyboard?.[id] ?? ownKeys()[id])!.find(Boolean);
        expect(ink.filter(k => inside(k.rect, tool.drawn)).map(k => k.text)).toEqual([price, binding]);
      }
      console.log('Gallery submitted', JSON.stringify({ pct, layout: c.layout(), targets: targets(p.page), kit: p.kit,
        nodes: p.laid.elements.map(e => [e.name, e.box]), ink: ink.map(w => [w.text, w.rect, w.sizePx]),
        room: handRoom(p.laid), required: handRoom(p.base!) }));
    }
    show(p);
    readings.add(p.content);
    expect(cost(c)).toBe(before);
  }
  expect(readings.size).toBe(stops.length);
  lift(t, code, 'card:1', due);
}

it('At 125 the visible Portal lesson and seven readings stay on the original quick landing', () => {
  exercise(125);
});

it('At 150 the visible Tympanum lesson and seven readings stay on the original quick landing', () => {
  exercise(150);
});

function guards(pct: Size) {
  const row = settingRow('card_input_delay_s');
  if (row?.kind !== 'choice') throw new Error('Missing delay choices');
  for (const [i, delay] of row.choices.entries()) {
    const t = earn(pct, undefined, delay), { c } = t;
    const p = draw(t), id = p.on!.id, code = i % 2 ? 'Space' : 'Enter';
    expect(keyIntent(code, 'hand', false, c.bindings())?.kind).toBe('confirm');
    show(p);
    const before = cost(c);
    press(t, code, id);
    if (i >= row.choices.length / 2) {
      expect(move(t)).not.toBe(id);
      const moved = draw(t);
      expect(targets(moved.page)).toEqual(targets(p.page));
      show(moved);
    }
    expect(cost(c)).toBe(before);
    console.log('Gallery delay', pct, delay, code, c.state()!.run.gateTick, c.state()!.run.overlay!.inputFrom);
    lift(t, code, id, pct === 125 ? both : [FIRST_CARD]);
  }
}

it('Portal accepts immediate and moved confirm lifts at each actual input delay', () => {
  guards(125);
});

it('Tympanum accepts immediate and moved confirm lifts at each actual input delay', () => {
  guards(150);
});

it('A secondary quick can lift before another paint and a plain down cannot authorize another reading', () => {
  for (const pct of [125, 150] as const) {
    const cap = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find(k => !Object.values(ownKeys()).flat().includes(k))!;
    const t = earn(pct, cap), p = draw(t), code = capCode(cap)!;
    show(p);
    expect(p.on!.id).not.toBe('card:1');
    if (pct === 125) {
      const f = bind(t);
      expect(handPortal({ ...f, held: !!(f.first && f.second && f.base),
        down: { id: 'card:1', previous: p.page } }, loadedLayout)).toBeNull();
    }
    press(t, code, 'card:1');
    lift(t, code, 'card:1', pct === 125 ? both : [FIRST_CARD]);
  }
});

function conflicts(pct: Size) {
  const t = earn(pct), { c, lifts } = t, before = cost(c);
  const code = 'Enter';
  lifts.press(PAD_SOURCES[0], 'card:0', opening(c));
  expect(propose(t).proposal).toBeNull();
  lifts.clear();
  for (const why of ['Space', PAD_SOURCES[0], 'mixed', 'stale', 'blur', 'missing', 'altered', 'unshown']) {
    const p = draw(t);
    show(p);
    press(t, code, p.on!.id);
    if (why === 'stale') t.stale = true;
    else if (why === 'mixed') t.mixed = true;
    else if (why === 'blur') t.sconce.clear();
    else if (why === 'missing') lifts.drop(code);
    else if (why === 'altered') p.on!.hit.x += 1;
    else if (why === 'unshown') {
      const never = draw(t);
      expect(never.frame?.current(never.source, never.page)).toBe(true);
    } else lifts.press(why, p.on!.id, opening(c));
    expect(propose(t).proposal, why).toBeNull();
    t.mixed = t.stale = false;
    lifts.drop(why);
    if (lifts.holds(code)) expect(propose(t).proposal).toBeNull();
    // The caller owns cancellation. Never ask LiftChoice to choose by inference.
    lifts.drop(code);
    t.sconce.clear();
    expect(lifts.lift(code, opening(c))).toBeNull();
    expect(cost(c)).toBe(before);
  }
}

it('Portal rejects mixed lost altered and unsubmitted contacts without reentry or spend', () => {
  conflicts(125);
});

it('Tympanum rejects mixed lost altered and unsubmitted contacts without reentry or spend', () => {
  conflicts(150);
});

it('Invisible substituted and interrupted pictures earn nothing on actual close after loss and pause', () => {
  for (const pct of [125, 150] as const) {
    const t = earn(pct), { c } = t, charges = structuredClone(c.state()!.charges);
    for (const how of ['hidden', 'replacement', 'lost']) {
      const p = draw(t);
      expect(p.frame?.current(p.source, p.page)).toBe(true);
      p.frame!.submit(p.page, { visible: () => how !== 'hidden', render(page) {
        if (how === 'lost') c.setControllerLost(true);
        return how === 'replacement' ? { ...page } : page;
      } });
      expect(p.frame!.current(p.source, p.page)).toBe(false);
      expect(t.sconce.land('Enter', p.on!.id, t.page, t.frame)).toBeNull();
    }
    expect(c.act('run.ctrl.lost_resume')).toBe('screen');
    expect(c.act('pause')).not.toBe('none');
    c.step();
    expect(c.state()!.run.pause).not.toBeNull();
    expect(c.act('run.pause.resume')).toBe('input');
    c.step();
    until(c, () => {
      const { run } = c.state()!, h = run.overlay;
      return c.screen().id === 'level_up' && !run.frozen && c.ui().handMoment?.name === 'rest'
        && h?.kind === 'hand' && run.gateTick >= h.inputFrom;
    });
    expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([]);
    expect(c.act('card:0')).toBe('input');
    until(c, () => c.state()!.run.overlay?.kind !== 'hand');
    expect(seen(c)).toEqual([]);
    expect(c.state()!.charges).toEqual(charges);
  }
});

it('Banish cancellation and pending resize do not revive a visible keyboard owner', () => {
  for (const pct of [125, 150] as const) {
    const t = earn(pct), { c } = t, before = cost(c);
    const p = draw(t);
    show(p);
    expect(c.act('run.card.tool_banish')).toBe('screen');
    expect(c.ui().handMode).toBe('banish');
    const ordinary = propose(t);
    expect(ordinary.proposal).toBeNull();
    expect(ordinary.ordinary).toBe(ordinary.carried);
    expect(c.act(BACK)).toBe('screen');
    expect(t.sconce.land('Enter', p.on!.id, p.page, p.frame)).toBeNull();
    tell(t);
    const q = draw(t), win = c.window();
    show(q);
    c.setWindow({ ...win, name: null, width: win.width - 1 });
    expect(q.frame!.current(q.source, q.page)).toBe(false);
    expect(t.sconce.land('Enter', q.on!.id, q.page, q.frame)).toBeNull();
    expect(cost(c)).toBe(before);
  }
});
