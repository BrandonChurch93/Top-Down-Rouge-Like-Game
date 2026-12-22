// Retain a PC hand from the held form through the same picture's receipt, not just a box.
// This is a headless consumer at game.ts's bound seam, not an activation or a GPU test.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { Thumbs } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { toolTold } from '../../src/sim/cards/told';
import { STEER_GRID, stepSeconds } from '../../src/sim/contract/index';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handAlcove } from '../../src/ui/binders/g2/hand-alcove';
import { REASON } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST, FIRST_CARD, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Control, type Item } from '../../src/ui/compose';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { layoutsOf, loadedLayout, loadLayout, type LayoutElement } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { blockRect, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const lessons = [FIRST_CARD, CARD_TOOLS];
const reroll = 'run.card.tool_reroll';
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => lessons.includes(k));
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const stepUntil = (c: Core, done: () => boolean) => {
  const limit = handLimit();
  let n = 0;
  while (n < limit && !done()) { c.step(); n++; }
  expect(done(), JSON.stringify([c.screen(), hand(c)?.handNo, c.ui().handMoment?.name])).toBe(true);
  return n;
};
function ready(c: Core) {
  stepUntil(c, () => {
    const h = hand(c), run = c.state()!.run;
    return !!h && !run.frozen && !run.pause && !c.ui().controllerLost && h.banishAsk === null
      && c.ui().handMoment?.name === 'rest' && run.gateTick >= h.inputFrom;
  });
}
function open() {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setAttached({ keyboard: true, controller: true });
  toHand(c);
  ready(c);
  expect(hand(c)!.handNo).toBe(FIRST);
  expect(seen(c)).toEqual([]);
  return c;
}
function retained(c: Core) {
  const s = c.state()!;
  return structuredClone([hand(c), s.charges, s.build, s.xp, c.ui().handMode, seen(c),
    c.replay()!.inputs.filter(i => i.type === 'pick')]);
}
beforeAll(async () => {
  await widths();
  for (const [id, moment] of layoutsOf(['level_up', 'teach_captions'], 'computer', 100)) {
    await loadLayout(id, moment, 'computer', 100);
  }
});

const help = (e: LayoutElement) => e.part === 'tooltip' && e.name.startsWith('detail tool ');
const side = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const meets = (a: Rect, b: Rect) => a.x < side(b) && b.x < side(a) && a.y < foot(b) && b.y < foot(a);
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && side(a) <= side(b) && foot(a) <= foot(b);
const isText = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const textOf = (p: Composed, k: string) => p.items.filter(isText).filter(i => i.text.replace(/\s+/g, ' ').trim() === words(k));
const shape = (p: Composed) => p.controls.map(({ id, enabled, hit, drawn }) => ({ id, enabled, hit, drawn }));
const visible = { visible: () => true, render: (p: Composed) => p };

function draw(c: Core, kitReady = true) {
  const state = c.state()!, ui = c.ui(), layout = c.layout(), screen = c.screen(), pct = c.store.textSizePct();
  expect([screen.id, layout.family, pct, c.banner(), c.fixed(), c.fading()]).toEqual(['level_up', 'computer', 100, null, false, null]);
  const held = (id: string, moment: string) => loadedLayout(id, moment, layout.family, pct);
  const sibling = (m: string) => held(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  expect(room.file).toBeTruthy();
  expect(room.sibling(screen.moment!)).toBe(room.file);
  const scroll = {}, view = c.view(), flashing = c.flashing();
  const options: ComposeOptions = {
    overScene: c.state() !== null, words, nameOf, deviceScale: c.window().deviceScale, scroll, shut: c.shut,
    cut: part => COMMITTED.parts[part] !== undefined,
    well: (piece, box) => wellOf(COMMITTED, piece, box),
    iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h),
  };
  const facts = { state, ui, layout, options, sibling: room.sibling, view, flashing };
  const before = () => JSON.stringify([room.file, ui, state, layout]);
  const pristine = before();
  const bare = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const unchanged = JSON.stringify(bare);
  const trial = handAlcove(facts);
  expect(JSON.stringify(bare)).toBe(unchanged);
  expect(before()).toBe(pristine);
  const alternate = trial ?? bare;
  if (trial) {
    expect(trial.elements.filter(e => !help(e))).toEqual(bare.elements.filter(e => !help(e)));
    expect(handAlcove({ ...facts, sibling: () => null })).toBeNull();
  } else expect(alternate).toBe(bare);
  const laid = overRide(underBanner(screen.id, c.saveStands(), alternate, held)!);
  const key = JSON.stringify([screen, false, layout, pct, scroll, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  // game.ts returns true immediately for the whole kit. Readiness here is a surface input;
  // check actual register lookups, not browser texture residency.
  expect(COMMITTED_FAULTS).toEqual([]);
  const parts = page.items.flatMap(i => i.kind !== 'text' && i.piece ? [i.piece] : []);
  for (const piece of parts.filter(p => p.part === 'tooltip' || p.part === 'plate.lesson')) {
    expect(rowOf(COMMITTED, piece)).not.toBeNull();
  }
  const frame = kitReady ? seal?.(page) ?? null : null;
  expect(before()).toBe(pristine);
  if (trial) {
    expect(JSON.stringify(bare)).toBe(unchanged);
    const old = compose(overRide(underBanner(screen.id, c.saveStands(), bare, held)!), layout, options);
    expect(page.controls).toEqual(old.controls);
  }
  const at = (e: LayoutElement) => {
    const [x, y, width, height] = e.box!;
    return blockRect(layout, { x: x!, y: y!, width: width!, height: height! });
  };
  const plates = platesOf(laid.elements).filter(p => !p.plate.hidden);
  const owed = hand(c)!.handNo === FIRST ? lessons : [];
  expect(plates.flatMap(p => p.lines.filter(l => !l.hidden).map(l => l.text_key))).toEqual(owed);
  for (const k of lessons) {
    const text = textOf(page, k);
    expect(text).toHaveLength(owed.includes(k) ? 1 : 0);
    for (const t of text) {
      expect(inside(t.rect, layout.safe)).toBe(true);
      expect(page.items.slice(page.items.indexOf(t) + 1).filter(i => i.alpha > 0 && meets(t.rect, i.rect))).toEqual([]);
    }
  }
  const box = trial ? at(laid.elements.find(help)!) : null;
  if (box) {
    const gap = inputs.rule.rows_clear_pt * unitsPerPt(layout.family) * layout.pxPerUnit;
    expect(inside(box, layout.safe)).toBe(true);
    for (const p of plates) expect(box.y).toBeGreaterThanOrEqual(foot(at(p.plate)) + gap);
    for (const b of page.controls) {
      expect([b.hit, b.drawn, ...b.over.map(i => i.rect)].some(r => meets(r, box))).toBe(false);
    }
    const h = hand(c)!;
    const why = REASON[toolTold(state, h).reroll]('reroll');
    const keys = ['run.card.help_reroll', ...(why ? [why] : [])];
    expect(laid.elements.filter(help).map(e => e.name)).toEqual(['detail tool reroll']);
    expect(laid.elements.find(help)!.children!.map(k => k.text_key)).toEqual(keys);
    for (const k of keys) {
      const printed = textOf(page, k);
      expect(printed).toHaveLength(1);
      const t = printed[0]!, rows = t.told ?? [t.text];
      const plain = (s: string) => s.replace(/[\s\u2060]/g, '');
      expect(plain(rows.join(' '))).toBe(plain(words(k)));
      expect(!t.clip && (t.fit ?? 1) >= 1 && inside(t.rect, box) && rows.length <= t.lines).toBe(true);
      expect(t.sizePx * rows.length).toBeLessThanOrEqual(t.rect.height);
      const measure = lineMeasure('small', t.weight, t.tracking)!;
      for (const row of rows) expect(measure(row, t.sizePx)).toBeLessThanOrEqual(t.rect.width);
    }
  }
  return { key, page, frame, box, source: room.file, oldBox: bare.elements.find(help) ? at(bare.elements.find(help)!) : null,
    lessons: plates.map(p => at(p.plate)), facts };
}
type Picture = ReturnType<typeof draw>;
function hit(page: Composed, p: { x: number; y: number }, dim = false) {
  return [...page.controls].reverse().find(b => !b.unseen && (dim || b.enabled)
    && p.x >= b.hit.x && p.x < side(b.hit) && p.y >= b.hit.y && p.y < foot(b.hit)) ?? null;
}
function centre(b: Control) {
  return { x: b.hit.x + b.hit.width / 2, y: b.hit.y + b.hit.height / 2 };
}
const button = (p: Composed, id = reroll) => p.controls.find(b => b.id === id)!;
function hover(c: Core, base: Picture) {
  const at = hit(base.page, centre(button(base.page)), true)!;
  expect(at.id).toBe(reroll);
  c.handFocus(at);
  const reading = draw(c);
  expect(reading.box).not.toBeNull();
  expect(shape(reading.page)).toEqual(shape(base.page));
  return reading;
}
function navigate(c: Core, page: Composed, device: 'keys' | 'controller') {
  const focus = new Focus(), pad = new PadReader();
  const signal = (down: boolean) => pad.read({ connected: true, axes: [],
    buttons: Array.from({ length: PAD.down + 1 }, (_, i) => ({ pressed: down && i === PAD.down })) }, false, false, c.bindings());
  c.setRideDevice(device);
  for (let i = 0; i < page.controls.length; ++i) {
    const intent = device === 'keys' ? keyIntent('ArrowDown', 'hand', false, c.bindings()) : signal(true).intents[0];
    expect(c.pressed()).toBe(true);
    expect(intent?.kind).toBe('focus');
    expect(takeIntent(c, focus, page.controls, intent!)).toBe('screen');
    if (device === 'controller') expect(signal(false).lifted).toContain(PAD.down);
    const id = focus.peek(c.screen(), page.controls);
    const on = page.controls.find(b => b.id === id)!;
    c.handFocus(on);
    if (id === reroll) {
      const reading = draw(c);
      expect(reading.box).not.toBeNull();
      expect(shape(reading.page)).toEqual(shape(page));
      expect(focus.peek(c.screen(), reading.page.controls)).toBe(id);
      return reading;
    }
  }
  throw new Error('Reroll not reachable by ' + device);
}
function down(c: Core, page: Composed, id = reroll) {
  // A mouse hovers; its tool down would act immediately. Use the non-mouse pointer path for a rest.
  const pointer = 1, taps = new TapWatch(), screen = c.screen(), point = centre(button(page, id));
  const thumbs = new Thumbs(1, k => c.store.setting(k));
  thumbs.fit(c.layout().scale * c.window().deviceScale);
  const under = hit(page, point) ?? hit(page, point, true)!;
  expect(under.id).toBe(id);
  expect(c.handRest(under)).toBe(true);
  taps.begin({ pointer, id, screen: screen.id + '/' + screen.moment, ...point, along: undefined });
  const held = { pointer, id, enabled: under.enabled };
  return (now: Composed, how: 'up' | 'cancel' | 'slide', steps: number) => {
    const end = how === 'cancel' ? null : how === 'slide' ? centre(button(now, 'card:0')) : point;
    if (end) expect(taps.stays(pointer, end.x, end.y, (x, y) => thumbs.stick.rests(x, y))).toBe(how !== 'slide');
    const tap = releaseHand(c, taps, held, pointer, !!end, steps * stepSeconds(),
      p => hit(now, p) ?? hit(now, p, true), end);
    expect(taps.waits(pointer)).toBe(false);
    return tap;
  };
}
function rest(c: Core, base: Picture) {
  const before = retained(c);
  const lift = down(c, base.page);
  const pressed = draw(c);
  expect(pressed.box).toBeNull();
  expect(shape(pressed.page)).toEqual(shape(base.page));
  const n = stepUntil(c, () => !!c.ui().handDetail);
  const held = draw(c);
  expect(held.box).not.toBeNull();
  expect(held.page.controls).toEqual(base.page.controls);
  c.step();
  const still = draw(c);
  expect(still.box).toEqual(held.box);
  expect(still.page.controls).toEqual(held.page.controls);
  expect(lift(still.page, 'up', n + 1)).toBeNull();
  expect(c.ui().handDetail ?? null).toBeNull();
  const back = draw(c);
  expect(back.box).toBeNull();
  expect(back.page.controls).toEqual(base.page.controls);
  for (const way of ['slide', 'cancel'] as const) {
    expect(down(c, back.page)(back.page, way, 0)).toBeNull();
    expect(draw(c).page.controls).toEqual(back.page.controls);
  }
  expect(retained(c)).toEqual(before);
  console.log('SILL ' + JSON.stringify({ hand: hand(c)!.handNo, op: hand(c)!.op, steps: n, safe: c.layout().safe,
    enabled: button(held.page).enabled, old: held.oldBox, side: held.box, plates: held.lessons, target: button(held.page).hit }));
  return back;
}
function close(c: Core, page: Composed) {
  const no = hand(c)!.handNo;
  const tap = down(c, page, 'card:0')(page, 'up', 0);
  expect(tap?.id).toBe('card:0');
  expect(c.act(tap!.id, tap!.along)).toBe('input');
  stepUntil(c, () => hand(c)?.handNo !== no);
  expect(c.state()!.run.end).toBeNull();
}
function earnSecond(c: Core) {
  // No queued XP fixture: follow the nearest live gem using the contract's steering grid.
  const steps = stepUntil(c, () => {
    if (hand(c) || c.state()!.run.end) return true;
    const { field, rider } = c.state()!;
    let best = Infinity, x = 0, y = 0;
    for (const gem of field.gems) {
      const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < best) { best = d; x = dx / d; y = dy / d; }
    }
    c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    return false;
  });
  c.steer(0, 0);
  expect(hand(c)?.handNo).toBe(FIRST + 1);
  ready(c);
  console.log('SILL earned ' + JSON.stringify({ steps, level: c.state()!.xp.level, seen: seen(c) }));
}

it('Keeps both PC instructions through mixed Reroll reads and credits both on close before an earned second hand', () => {
  const c = open(), before = retained(c), base = draw(c);
  const mouse = hover(c, base);
  expect(mouse.key).not.toBe(base.key);
  expect(mouse.oldBox).not.toEqual(mouse.box);
  expect(navigate(c, base.page, 'keys').box).toEqual(mouse.box);
  expect(navigate(c, base.page, 'controller').box).toEqual(mouse.box);
  expect(retained(c)).toEqual(before);
  c.handFocus(null); // pointer leaves, not a change made for fitting
  const back = rest(c, draw(c));
  const now = hover(c, back);
  expect(now.frame!.current(now.source, now.page)).toBe(true);
  now.frame!.submit(now.page, visible);
  expect(retained(c)).toEqual(before);
  c.handFocus(null);
  close(c, draw(c).page);
  expect(seen(c)).toEqual(lessons);
  earnSecond(c);
  expect(now.frame!.current(now.source, now.page)).toBe(false);
  now.frame!.submit(now.page, visible);
  const next = draw(c);
  expect(next.frame).toBeNull();
  hover(c, next);
  c.handFocus(null);
  const after = rest(c, draw(c));
  expect(seen(c)).toEqual(lessons);
  close(c, after.page);
  expect(seen(c)).toEqual(lessons);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(2);
});

it('Rejects a retained picture across a real redeal and keeps disabled Reroll readable without another spend', () => {
  const c = open(), old = hover(c, draw(c)), op = hand(c)!.op;
  c.handFocus(null);
  const page = draw(c).page, tap = down(c, page)(page, 'up', 0);
  expect(tap?.id).toBe(reroll);
  expect(c.act(tap!.id, tap!.along)).toBe('input');
  stepUntil(c, () => hand(c)!.op !== op);
  ready(c);
  expect(c.state()!.charges.reroll).toBe(0);
  expect(old.frame!.current(old.source, old.page)).toBe(false);
  old.frame!.submit(old.page, visible);
  const disabled = draw(c);
  expect(button(disabled.page).enabled).toBe(false);
  const dim = hover(c, disabled);
  expect(textOf(dim.page, REASON.used('reroll')!)).toHaveLength(1);
  c.handFocus(null);
  const back = rest(c, draw(c));
  expect(down(c, back.page)(back.page, 'up', 0)).toBeNull();
  expect(draw(c).box).not.toBeNull();
  expect(down(c, back.page)(back.page, 'up', 0)).toBeNull();
  expect(draw(c).box).toBeNull();
  expect(c.replay()!.inputs.filter(i => i.type === 'reroll')).toHaveLength(1);
  close(c, back.page);
  expect(seen(c)).toEqual([]);
});

it('Keeps the PC fallback independent through inset changes and refuses unready hidden swapped or interrupted receipts', () => {
  const c = open(), old = hover(c, draw(c)), win = windowOf('wide');
  const inset = inputs.rule.inset_plus_pt;
  c.setWindow({ ...win, insets: { ...win.insets, left: inset, right: inputs.rule.rows_clear_pt } });
  expect(old.frame!.current(old.source, old.page)).toBe(false);
  old.frame!.submit(old.page, visible);
  stepUntil(c, () => c.layout() !== old.facts.layout);
  ready(c);
  expect(c.layout().insetsPx.left).toBe(inset * win.deviceScale);
  expect(old.frame!.current(old.source, old.page)).toBe(false);
  old.frame!.submit(old.page, visible);
  c.handFocus(null);
  const changed = hover(c, draw(c));
  expect(draw(c, false).frame).toBeNull();
  const { frame, page, facts } = changed;
  frame!.submit(page, { ...visible, visible: () => false });
  frame!.submit(page, { ...visible, render: p => structuredClone(p) });
  frame!.submit(page, { ...visible, render(p) { c.setControllerLost(true); return p; } });
  expect(c.ui().controllerLost).toBe(true);
  expect(handAlcove(facts)).toBeNull();
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  c.steer(0, 0);
  ready(c);
  const fresh = hover(c, draw(c));
  expect(c.act('pause')).toBe('input');
  c.step();
  expect(c.state()!.run.pause).not.toBeNull();
  expect(handAlcove(fresh.facts)).toBeNull();
  fresh.frame!.submit(fresh.page, visible);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  ready(c);
  c.handFocus(null);
  const before = structuredClone([hand(c)!.cards, c.state()!.charges]);
  const previous = hover(c, draw(c));
  expect(c.act('run.card.tool_hold')).toBe('screen');
  expect(c.ui().handMode).toBe('hold');
  previous.frame!.submit(previous.page, visible);
  expect(c.act('run.card.tool_hold')).toBe('screen');
  expect(c.ui().handMode).toBe('pick');
  expect(draw(c).page.controls).toEqual(previous.page.controls);
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(c.act('card:0')).toBe('input');
  c.step();
  expect(hand(c)!.banishAsk).not.toBeNull();
  expect(handAlcove(previous.facts)).toBeNull();
  previous.frame!.submit(previous.page, visible);
  expect(c.act('run.card.cancel')).toBe('input');
  c.step();
  ready(c);
  expect([hand(c)!.cards, c.state()!.charges]).toEqual(before);
  c.handFocus(null);
  close(c, draw(c).page);
  expect(seen(c)).toEqual([]);
});

it('Releases only the unobstructed PC lesson when its neighbour acquires an opaque cover', () => {
  for (const covered of lessons) {
    const c = open(), { frame, page } = hover(c, draw(c));
    const line = textOf(page, covered)[0]!;
    page.items.push({ kind: 'rect', rect: { ...line.rect }, fill: { ...line.color, alpha: 1 },
      stroke: null, strokeW: 0, radius: 0, alpha: 1 });
    frame!.submit(page, visible);
    expect(seen(c)).toEqual([]);
    c.handFocus(null);
    close(c, draw(c).page);
    expect(seen(c)).toEqual(lessons.filter(k => k !== covered));
  }
});
