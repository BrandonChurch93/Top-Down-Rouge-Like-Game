// The carried geometry walk does not supply the presenter's stock callback.
// Follow that fork from the actual deal, including the frames with no words.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { underBanner } from '../../src/app/leave-banner';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { clockText, xpShare } from '../../src/ui/bind';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutElement, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { SEED, stepTo } from '../app/helpers';

const family = 'sideways_phone', pct = 150;
beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  const forms = formsOf();
  await forms.hold(family, pct, true);
  expect(forms.state(family, pct)).toBe('held');
});

async function earn(calm: boolean, width = 852) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const c = createCore({ seed: SEED, window: { name: null, width, height: 393, touch: true,
    deviceScale: 1, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  c.setTextSize(pct);
  c.setReduceMotion(calm ? 'on' : 'off');
  c.onLandAsk = () => {};
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  expect(c.asking()).toBe(true);
  c.landAnswer(true);
  stepTo(c, HAND_STANDARD.id);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: 0 });
  expect([c.ui().handMode, c.ui().handOpen, c.ui().handFocus ?? null, c.ui().lesson?.device])
    .toEqual(['pick', 0, null, 'touch']);
  expect(c.state()!.run.overlay).toMatchObject({ kind: 'hand', op: 1, handNo: 1, level: 2 });
  return c;
}

const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
function binding(c: Core, detached = false, live = true) {
  const { id, moment } = HAND_STANDARD, sibling = (m: string) => get(id, m);
  const room = roomUnderBanner(id, sibling(moment)!, moment, c.banner(), sibling);
  const source = detached ? structuredClone(room.file) : room.file;
  const stock: LayoutFile[] = [];
  const file = bound(id, source, c.state(), c.ui(), live, room.sibling, c.view(), c.flashing(),
    'presenter', false, ordinary => { stock.push(ordinary); });
  return { stock, file, source };
}

it('retains the carried page for a copy, a fixed preview, another width and a covered deal', async () => {
  const c = await earn(false);
  expect(binding(c, true).stock).toHaveLength(0);
  expect(binding(c, false, false).stock).toHaveLength(0);
  expect(binding(await earn(false, 844)).stock).toHaveLength(0);
  c.setControllerLost(true);
  expect(c.ui().controllerLost).toBe(true);
  expect(binding(c).stock).toHaveLength(0);
});

const light = (e: LayoutElement) => e.hidden ? 0 : e.opacity ?? 1;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
function picture(c: Core) {
  const m = structuredClone(c.ui().handMoment!), state = c.state()!;
  const facts = () => JSON.stringify([state.run.overlay, state.xp, state.charges, c.ui().handMoment,
    c.ui().handOpen, c.ui().handDetail, c.ui().lessonsSeen, get(HAND_STANDARD.id, HAND_STANDARD.moment)]);
  const before = facts();
  const { source, file, stock } = binding(c);
  const laid = overRide(underBanner(HAND_STANDARD.id, c.saveStands(), file, get)!);
  const seal = c.prepareHand(source, laid);
  const page = compose(laid, c.layout(), { words, nameOf, shut: c.shut, overScene: true, scroll: {},
    deviceScale: c.window().deviceScale, cut: p => !!COMMITTED.parts[p],
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  const frame = seal?.(page);
  expect(facts()).toBe(before);
  const es = laid.elements;
  const labels = (s: string) => page.items.flatMap(i => i.kind === 'text' && i.alpha > 0
    && clean(i.text) === clean(s) ? [i] : []);
  const rows = page.controls.filter(t => t.id.startsWith('card:') && !t.unseen);
  if (m.name === 'entrance') for (const t of rows) expect(c.handRest(t)).toBe(false);
  return { es, page, rows, labels, m, source, frame, stock, file,
    at: (name: string) => es.find(e => e.name === name)! };
}

async function walk(calm: boolean) {
  const c = await earn(calm), state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw Error('missing hand');
  expect(hand.cards.map(card => card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(c.flashing()).toBe(calm ? 'reduced' : 'on');
  const steps = c.ui().handMoment!.steps!, frames: ReturnType<typeof picture>[] = [];
  for (let n = 0; n < steps; n++) {
    expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: n });
    const p = picture(c);
    frames.push(p);
    expect(c.step()).toBe(true);
    expect(p.frame?.current(p.source, p.page)).not.toBe(true);
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  const rest = picture(c);
  expect(rest.rows.map(t => t.id)).toEqual(['card:0', 'card:1', 'card:2']);
  expect(rest.rows.every(t => t.enabled)).toBe(true);
  const hud = ['health bar', 'level', 'gold', 'kills', 'Pause'];
  const poses = (p: typeof rest) => hud.map(name => p.at(name)?.box);
  const slots = (p: typeof rest) => p.es.filter(e => e.part === 'slot.hud' && light(e));
  const old = (p: typeof rest) => p.es.filter(e => ['card pane', 'build strip'].includes(e.name) && light(e));
  const first = frames[0]!;
  expect({ step: first.m.step, rail: old(first).map(e => e.name), nativeSlots: slots(first).length,
    xp: first.es.filter(e => e.part === 'bar.xp.track').length, stockReturned: first.stock.length })
    .toEqual({ step: 0, rail: [], nativeSlots: 12, xp: 1, stockReturned: 1 });
  const rising = new Set<number>(), levels = new Set<number>(), sizes = new Set<number>();
  let pulse = false;
  for (const p of [...frames, rest]) {
    const { parts, stage } = p.m, dim = p.es.findIndex(e => e.dim === 'play');
    expect(p.stock).toHaveLength(1);
    expect(p.stock[0]).not.toBe(p.file);
    expect(p.stock[0]!.elements.some(e => e.name === 'card pane')).toBe(true);
    expect(old(p)).toEqual([]);
    expect(p.es[dim]!.light).toBe(parts.field);
    expect(poses(p)).toEqual(poses(rest));
    for (const name of hud) {
      const e = p.at(name);
      expect(e.pin).toBeTruthy();
      expect(p.es.indexOf(e)).toBeLessThan(dim);
    }
    expect(p.at('Pause').state).toBe('dimmed');
    expect(p.at('level').vars).toEqual({ run_level: hand.level });
    expect(slots(p)).toEqual(slots(rest));
    for (const kind of ['weapon', 'relic']) {
      const row = slots(p).filter(e => e.name.startsWith(kind + ' slot '));
      expect(row).toHaveLength(6);
      expect(row.every(e => e.pin === 'top_left' && p.es.indexOf(e) > dim)).toBe(true);
    }
    const painted = p.page.items.filter(i => i.kind !== 'text' && i.piece?.part === 'slot.hud' && i.alpha === 1);
    expect(painted).toHaveLength(12);
    expect(new Set(painted.map(i => i.rect.y)).size).toBe(2);
    expect(p.labels(words('run.hud.clock', { clock: clockText(state.clock.wave) })).map(t => t.alpha))
      .toEqual(stage.centre ? [stage.centre] : []);
    const tracks = p.es.filter(e => e.part === 'bar.xp.track');
    expect(tracks).toHaveLength(1);
    expect(tracks[0]!.children!.filter(e => e.part === 'bar.fill.cyan').map(e => e.amount)).toEqual([xpShare(state)]);
    const gold = p.page.items.filter(i => i.kind !== 'text' && i.piece?.part === 'bar.fill.gold'
      && i.well?.piece.part === 'bar.xp.track' && i.alpha > 0);
    const alpha = parts.xpPulse === null ? 0 : calm ? 1 : Math.sin(Math.PI * parts.xpPulse);
    expect(gold.map(i => i.alpha)).toEqual(alpha ? [alpha] : []);
    pulse ||= alpha > 0;
    const heading = p.labels(words('run.card.title'));
    expect(heading.map(i => i.alpha)).toEqual(stage.words ? [stage.words.light] : []);
    for (const t of heading) {
      expect(Math.abs(t.rect.x + t.rect.width / 2 - c.layout().widthPx / 2)).toBeLessThanOrEqual(1);
      sizes.add(t.sizePx);
      const level = parts.roll < .5 ? hand.level - 1 : hand.level;
      levels.add(level);
      expect(p.labels(words('run.hud.level', { run_level: level })).filter(i => i.rect.x > 300)).toHaveLength(1);
    }
    expect(p.labels(words(FIRST_CARD))).toHaveLength(1);
    expect(p.labels(words(CARD_TOOLS))).toHaveLength(0);
    expect(p.rows.map(t => t.id)).toEqual(parts.cards.flatMap((a, i) => a.light && a.rise ? ['card:' + i] : []));
    for (const [i, t] of p.rows.entries()) {
      const a = parts.cards[i]!, target = rest.rows[i]!.drawn;
      expect(t.drawn.x).toBe(target.x);
      expect(t.drawn.width).toBe(target.width);
      if (i) expect(t.drawn.x).toBeGreaterThan(p.rows[i - 1]!.drawn.x + p.rows[i - 1]!.drawn.width);
      expect(p.labels(nameOf(hand.cards[i]!.item!))).toHaveLength(1);
      if (a.rise === 1) expect(t.drawn).toEqual(target);
      else if (t.drawn.y > target.y) rising.add(i);
    }
    const tools = p.es.filter(e => e.kind === 'tool');
    expect(tools.map(light)).toEqual(Array(4).fill(parts.tools));
    expect(tools.map(e => e.box)).toEqual(rest.es.filter(e => e.kind === 'tool').map(e => e.box));
  }
  expect(pulse).toBe(true);
  expect([...levels]).toEqual(calm ? [2] : [1, 2]);
  expect(sizes.size > 1).toBe(!calm);
  expect([...rising]).toEqual(calm ? [] : [0, 1, 2]);
  expect(frames.at(-1)!.rows.map(t => t.drawn)).toEqual(rest.rows.map(t => t.drawn));
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
  expect(c.handRest(rest.rows[0]!)).toBe(true);
}

it('brings the earned row up under one native strip from the first beat through unlock', async () => {
  await walk(false);
});
it('fades the same table in place with a steady highlight under Reduce Motion', async () => {
  await walk(true);
});
