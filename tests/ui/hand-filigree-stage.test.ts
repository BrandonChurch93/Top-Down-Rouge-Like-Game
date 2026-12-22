// 037:4. The live pointer-only choice with the whole kit present, NOT an
// opt-in study binder. Synchronous page identity is the observation boundary;
// these are composition and input assertions, not a browser visibility claim.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { type tablet, tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { filigree } from '../../src/app/hand-filigree';
import type { HandFrame } from '../../src/app/hand-submit';
import { TapWatch } from '../../src/app/inputs/tap';
import { Focus } from '../../src/app/inputs/intents';
import { underBanner } from '../../src/app/leave-banner';
import { overRide, withPaintings } from '../../src/app/title-art';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handCards } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD, CARD_TOOLS, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { iconWidth } from '../../src/ui/beside';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { RANK_WORDS } from '../../src/ui/hand-moment';
import { COMMITTED, COMMITTED_FAULTS, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile, type LayoutElement } from '../../src/ui/layouts';
import { clean, widths } from '../../src/ui/own-words';
import { blockRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const due = [FIRST_CARD, CARD_TOOLS], badge = 'run.card.badge_new', label = 'run.card.rank_new';
const banish = 'run.card.tool_banish', middle = 'card:1', confirm = 'run.card.banish_confirm';
type Input = ReturnType<Parameters<typeof tablet>[1]['command']>;
type Point = { x: number; y: number };
type Shot = { page: Composed; frame: HandFrame | null; file: LayoutFile; laid: LayoutFile;
  original: LayoutElement[]; key: string; host: string };

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    for (const [id, moment] of [['title', 'first_ride'], ['level_up', 'hand_standard'],
      ['level_up', 'hand_pick_banish'], ['banish_confirm', 'banish_new']] as const)
      await loadLayout(id, moment, 'ipad', pct);
    for (const moment of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', moment, 'ipad', pct);
  }
});

function hit(p: Composed, at: Point) {
  return [...p.controls].reverse().find(t => !t.unseen && t.enabled && at.x >= t.hit.x &&
    at.x < t.hit.x + t.hit.width && at.y >= t.hit.y && at.y < t.hit.y + t.hit.height) ?? null;
}
function centre(p: Composed, id: string) {
  const r = p.controls.find(t => !t.unseen && t.enabled && t.id === id)!.hit;
  const at = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  expect(hit(p, at)?.id).toBe(id);
  return at;
}

function follow(pct: number) {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  core.setTextSize(pct);
  const lay = core.layout(), taps = new TapWatch(), focus = new Focus();
  let current: Shot | undefined, shown: Shot | undefined;
  let pointer = 0, fingerLast = false, touch: Input['touch'] = null;
  let rest: Input['rest'] = null, answering = false;
  const finger = () => ({ pointerId: ++pointer, pointerType: 'touch', isPrimary: true });
  // One touch device. No keyboard, pad, mouse, drag, outstanding pick or riding thumb.
  const command = (): Input => ({ lastDevice: 'pointer', fingerLast, touch, rest, taps, mixed: answering });
  const route = tabletRoute(core, () => ({ page: current?.page ?? null, frame: current?.frame ?? null,
    stale: false, input: command() }));
  const cut = (part: string) => COMMITTED.parts[part] !== undefined;
  const options: Omit<ComposeOptions, 'overScene'> = { words, nameOf, scroll: {}, cut, shut: core.shut, deviceScale: core.window().deviceScale,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const seen = () => core.ui().lessonsSeen?.filter(k => due.includes(k));
  const picks = () => core.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  function refresh(): Shot {
    const screen = core.screen(), state = core.state(), facts = core.ui(), view = core.view(), flashing = core.flashing();
    const get = (id: string, moment: string) => loadedLayout(id, moment, lay.family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const file = sibling(screen.moment!);
    if (!file) throw new Error('No held form for ' + JSON.stringify(screen));
    expect([core.fixed(), core.fading(), core.review, core.banner(), core.asking()]).toEqual([false, null, null, null, false]);
    expect(core.layout()).toBe(lay);
    const room = roomUnderBanner(screen.id, file, screen.moment, core.banner(), sibling);
    const normal = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const bannered = underBanner(screen.id, core.saveStands(), normal, get)!;
    const ordinary = state ? overRide(bannered) : withPaintings(bannered, cut);
    const original = structuredClone(handCards(ordinary.elements));
    const hand = screen.id === 'level_up';
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(),
      host === file ? 0 : host.elements]);
    const draw = { core, room, state, facts, view, flashing, command,
      page: current?.page ?? null, frame: current?.frame ?? null };
    // As in game.ts: the mixed-input plan cannot run at these landings.
    if (hand) expect(command().mixed).toBe(false);
    const choice = hand ? filigree(ordinary, draw, keyOf, { ...options, overScene: state !== null }) : null;
    const fitted = choice?.fitted ?? null;
    const h = state?.run.overlay;
    const host = !fitted ? 'ordinary' : h?.kind === 'hand' && h.handNo === 1 && h.op === 2 &&
      state!.build.banished.length === 1 ? 'Aisle' : 'first fit';
    const laid = fitted?.laid ?? choice?.ordinary ?? ordinary, key = fitted?.key ?? keyOf(laid);
    const seal = fitted?.seal ?? (hand ? core.prepareHand(room.file, laid) : null);
    if (current && key === current.key && (seal ? current.frame?.current(room.file, current.page) : !current.frame))
      return current;
    const make = (f: LayoutFile) => compose(f, lay, { ...options, overScene: state !== null });
    const page = make(laid);
    // Whole-kit branch of kitHolds: no asynchronous art requests or partial surface.
    expect(COMMITTED_FAULTS).toEqual([]);
    const frame = seal?.(page) ?? null;
    if (fitted && !frame) {
      const key = keyOf(ordinary), fallback = core.prepareHand(room.file, ordinary);
      const page = make(ordinary);
      current = { page, frame: fallback?.(page) ?? null, file: room.file, laid: ordinary, key, original, host: 'seal fallback' };
    } else current = { page, frame, file: room.file, laid, key, original, host };
    return current;
  }
  function paint() {
    const s = refresh();
    focus.sees(core.screen());
    if (s.frame) {
      expect(s.frame.current(s.file, s.page)).toBe(true);
      let renders = 0;
      route.submit(s.frame, s.page, { visible: () => !core.halted() && !core.holding() && !core.asking() &&
        !core.fading() && core.screen().id === 'level_up' && core.layout() === lay,
      render(page) { expect(page).toBe(s.page); renders++; shown = s; return page; } });
      expect(renders).toBe(1);
    } else { route.leave(); shown = s; }
    expect(shown).toBe(s);
    return s;
  }
  function step() {
    if (core.state()?.run.overlay?.kind === 'hand') core.handFocus(null);
    core.step();
  }
  function until(done: () => boolean, collect = false) {
    for (let i = 0; !done() && i < handLimit(); i++) {
      if (collect) {
        const { rider, field } = core.state()!;
        let best = Infinity, x = 0, y = 0;
        for (const gem of field.gems) {
          const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y, d = Math.hypot(dx, dy);
          if (d > 0 && d < best) { best = d; x = dx / d; y = dy / d; }
        }
        core.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
      }
      step();
    }
    if (collect) core.steer(0, 0);
    expect(done()).toBe(true);
  }
  const ride = 'menu.title.ride', title = paint(), at = centre(title.page, ride), first = finger();
  expect(core.pressed(at)).toBe(true);
  expect(route.down(first, at)).toBeUndefined();
  core.setRideDevice('touch');
  touch = tabletTouch(core, first, title.page, title.frame, at);
  fingerLast = true;
  expect(hit(refresh().page, at)?.id).toBe(ride);
  focus.press(core.screen(), ride);
  core.act(ride);
  until(() => core.screen().id === 'level_up');
  const state = core.state()!;
  function hand() {
    const h = state.run.overlay;
    if (h?.kind !== 'hand') throw new Error('Expected an earned hand');
    return h;
  }
  const ready = () => state.run.gateTick >= hand().inputFrom && core.ui().handMoment?.name === 'rest';
  const screenKey = () => core.screen().id + '/' + core.screen().moment;
  function tap(id: string) {
    const where = centre(shown!.page, id), e = finger(), p = e.pointerId;
    expect(core.pressed(where)).toBe(true);
    const gate = route.down(e, where);
    expect(gate).not.toBeNull();
    core.setRideDevice('touch');
    if (!gate) touch = tabletTouch(core, e, current!.page, current!.frame, where);
    const row = hit(refresh().page, where)!;
    expect(row.id).toBe(id);
    const landing = gate?.(e, where, row);
    if (gate) expect(landing).toBeTruthy();
    expect(core.handRest(row)).toBe(id !== confirm);
    if (landing) touch = landing.touch;
    const screen = screenKey();
    taps.begin({ pointer: p, id, screen, ...where, along: (where.x - row.drawn.x) / row.drawn.width });
    if (id === confirm) {
      const prompt = hand(), deal = JSON.stringify(prompt), charge = { ...state.charges };
      answering = true;
      paint();
      answering = false;
      const up = taps.lift(p)!;
      taps.drop();
      expect(core.pressed()).toBe(true);
      expect(hand()).toBe(prompt);
      expect([screenKey(), JSON.stringify(prompt), state.charges, hit(refresh().page, where)?.id, up.id])
        .toEqual([screen, deal, charge, id, id]);
      focus.press(core.screen(), id);
      expect(core.act(id, up.along)).toBe('input');
      step();
      return;
    }
    const held = { pointer: p, id, enabled: row.enabled };
    rest = held;
    if (hand().op === 2 && id === middle) {
      const geometry = (page: Composed) => page.controls.map(t => [t.id, t.hit, t.drawn, t.enabled, t.unseen]);
      const before = geometry(shown!.page);
      const pressed = paint();
      expect(geometry(pressed.page)).toEqual(before);
      expect([picks(), seen()]).toEqual([[], []]);
    }
    rest = null;
    const up = releaseHand(core, taps, held, p, true, 0, point => {
      const target = hit(refresh().page, point);
      return target && landing && !landing.allow(e, target) ? null : target;
    }, where);
    expect(up?.id).toBe(id);
    expect(core.ui().handDetail).toBeNull();
    focus.press(core.screen(), id);
    expect(core.act(id, up!.along)).toBe(id === banish ? 'screen' : 'input');
  }
  function measure(epoch: string) {
    const h = hand();
    const stable = () => JSON.stringify([h, state.charges, state.build, core.ui().lessonsSeen, core.replay()!.inputs]);
    const before = stable(), s = paint();
    expect(stable() === before).toBe(true);
    expect([core.ui().handMode, core.ui().handMoment?.name, core.ui().lesson?.device]).toEqual(['pick', 'rest', 'touch']);
    const rows = handCards(s.laid.elements);
    expect(rows).toHaveLength(3);
    const ink = s.page.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0 &&
      t.rect.width > 0 && t.rect.height > 0 ? [t] : []);
    const lessons = platesOf(s.laid.elements).flatMap(p => p.lines.map(l => l.text_key));
    for (const k of due) expect(ink.filter(t => clean(t.text) === clean(words(k)))).toHaveLength(lessons.includes(k) ? 1 : 0);
    const counts = rows.map((row, i) => {
      const choice = h.cards[i]!, kids = row.children!.filter(k => !k.hidden);
      centre(s.page, 'card:' + i);
      const pips = kids.find(k => k.name.endsWith(' rank'))!.children!.filter(k => !k.hidden && k.part === 'pips');
      expect(pips).toHaveLength(5);
      expect(pips.map(p => p.state?.includes('filled'))).toEqual(pips.map((_, j) => j < choice.rank));
      const tags = kids.filter(k => k.name.startsWith('badge ') && k.text_key === badge);
      const ranks = kids.filter(k => RANK_WORDS.test(k.name) && k.text_key === label);
      if (epoch !== 'initial') {
        // Compare all card fields, including grade, first line, partner art,
        // mount text and targets, allowing just one duplicate rank visibility flag.
        const stock = s.original[i]!;
        const rank = stock.children!.find(k => RANK_WORDS.test(k.name) && k.text_key === label);
        if (rank && !ranks.length && tags.length === 1 && choice.isNew && !choice.held && choice.item !== state.meta.start.loan)
          rank.hidden = true;
        expect(row).toEqual(stock);
      }
      const [x, y, width, height] = row.box!;
      const origin = blockRect(lay, { x: x!, y: y!, width: width!, height: height! });
      const copies = (host: LayoutElement) => {
        const [dx, dy, w, h] = host.box!, k = lay.pxPerUnit;
        return ink.filter(t => !t.clip && !t.fade && !t.ends && t.text === words(host.text_key!) &&
          t.rect.x === origin.x + dx! * k && t.rect.y === origin.y + dy! * k &&
          t.rect.width === w! * k && t.rect.height === h! * k).length;
      };
      if (!choice.isNew) {
        expect([tags.length, ranks.length]).toEqual([0, 0]);
        const changed = kids.filter(k => RANK_WORDS.test(k.name) && k.text_key === 'run.card.rank_change');
        expect(changed).toHaveLength(1);
        expect(changed[0]!.vars).toEqual({ from: choice.rank - 1, to: choice.rank });
        return 0;
      }
      expect([choice.held, tags.length]).toEqual([false, 1]);
      expect(tags[0]!.box![1]).toBeLessThan(0);
      expect(copies(tags[0]!)).toBe(1);
      expect(words(badge)).toBe(words(label));
      return copies(tags[0]!) + ranks.reduce((n, rank) => n + copies(rank), 0);
    });
    console.log('Filigree', JSON.stringify({ pct, epoch, route: s.host, tick: state.clock.tick, hand: h.handNo,
      op: h.op, offers: h.cards.map(c => c.item), lessons, seen: seen(), frame: !!s.frame, counts, picks: picks() }));
    return { counts, host: s.host, lessons, expected: h.cards.map(c => c.isNew ? 1 : 0) };
  }
  until(ready);
  const cost = { ...state.charges };
  expect(hand().cards.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const initial = measure('initial');
  expect(core.handSubmittedPair()).toBe(true);
  tap(banish);
  paint();
  tap(middle);
  until(() => core.screen().id === 'banish_confirm' && ready());
  expect([hand().banishAsk, state.charges, seen(), picks()]).toEqual([1, cost, [], []]);
  paint();
  tap(confirm);
  expect(core.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 1 });
  until(ready);
  expect([hand().handNo, hand().op, hand().cards[1]!.item, state.build.banished, state.charges])
    .toEqual([1, 2, 'censer', ['blight_curse'], { ...cost, banish: cost.banish - 1 }]);
  const refill = measure('confirmed');
  expect([seen(), picks()]).toEqual([[], []]);
  tap(middle);
  until(() => state.run.overlay?.kind !== 'hand');
  expect([seen(), picks()]).toEqual([due, [1]]);
  expect(state.build.weapons.some(w => w.item === 'censer')).toBe(true);
  until(() => state.run.overlay?.kind === 'hand', true);
  until(ready);
  expect([hand().handNo, hand().level, state.build.banished]).toEqual([2, 3, ['blight_curse']]);
  const next = measure('next');
  expect([initial.host, refill.host, next.host]).toEqual(['first fit', 'Aisle', 'ordinary']);
  expect([initial.lessons, refill.lessons, next.lessons]).toEqual([due, due, []]);
  expect([initial.counts, refill.counts, next.counts], 'Filigree ' + pct + ' visible badge plus interior rank by card')
    .toEqual([initial.expected, refill.expected, next.expected]);
}

it('Keeps one New per card through a confirmed tablet Banish and next earned hand at 100%', () => follow(100));
it('Keeps one New per card through a confirmed tablet Banish and next earned hand at 125%', () => follow(125));
