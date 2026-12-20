// 037:7,11–14. The HUD keeps saying the current level. Look for the
// separate, single figure under LEVEL UP in the actual composed picture.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import type { CisternDraw } from '../../src/app/hand-cistern';
import { handShowFrame } from '../../src/app/hand-show';
import { iconWidth } from '../../src/ui/beside';
import { handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { reserveTemple } from '../../src/ui/binders/g2/hand-temple';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadLaid } from '../../src/ui/laid';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const { id, moment } = HAND_STANDARD;
const pct = pctOf(Math.max(...textScales()));
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const bottom = (r: Rect) => r.y + r.height;
const level = (run_level: number) => words('run.hud.level', { run_level });

beforeAll(async () => {
  await widths();
  for (const p of [pct, handRoomPct()]) await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', p);
  await loadLayout(id, moment, 'ipad', pct);
});

function opened(calm = false) {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true, deviceReduceMotion: calm });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, id);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(c.state()!.run.overlay).toMatchObject({ kind: 'hand', handNo: FIRST });
  expect(c.state()!.xp.handQueue).toHaveLength(0);
  return c;
}

function actual(core: Core) {
  const screen = core.screen(), state = core.state()!, facts = core.ui(), view = core.view(), flashing = core.flashing();
  const sibling = (m: string) => loadedLayout(screen.id, m, core.layout().family, core.store.textSizePct());
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const original = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
  const draw: CisternDraw = { core, state, facts, view, flashing, room, contact: null };
  return { original, draw };
}

type Draw = (original: LayoutFile, draw: CisternDraw) => LayoutFile;
const ordinary: Draw = original => original;
function picture(c: Core, render: Draw) {
  const { original, draw } = actual(c);
  const snapshot = () => JSON.stringify([original, draw.room.file, draw.facts, draw.state, draw.view,
    loadedLayout(screens[0], HAND_MOMENTS.first, 'ipad', pct), c.layout(), c.replay()!.inputs]);
  const before = snapshot();
  const laid = render(original, draw);
  expect(snapshot()).toBe(before);
  const key = JSON.stringify([c.screen(), false, c.layout(), c.store.textSizePct(), {}, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(draw.room.file, laid);
  const page = compose(laid, c.layout(), { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const item of page.items) {
    if (item.kind !== 'text' && item.piece?.part === 'pill.dark') expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
  }
  const frame = seal?.(page) ?? null;
  return { page, original, laid, frame, key, source: draw.room.file };
}

function read(c: Core, v: ReturnType<typeof picture>, calm: boolean) {
  const { page } = v, state = c.state()!, now = c.ui().handMoment!;
  const said = now.stage.words, roll = now.parts.roll;
  const next = state.xp.level, prior = next - 1;
  const text = page.items.filter(ink);
  const figures = text.filter(i => i.text === level(next) || i.text === level(prior));
  const title = text.filter(i => i.text === words('run.card.title'));
  expect(title).toHaveLength(Number(!!said));
  expect(figures.map(i => i.text), 'HUD then one heading level at roll ' + roll)
    .toEqual(said ? [level(next), level(roll < 0.5 ? prior : next)] : [level(next)]);
  if (!said) return;
  const line = figures[1]!, heading = title[0]!;
  expect(heading.alpha).toBeCloseTo(said.light);
  expect(line.alpha).toBeCloseTo(said.light);
  expect(bottom(heading.rect)).toBeLessThanOrEqual(line.rect.y);
  const lesson = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson');
  expect(lesson).toBeDefined();
  expect(bottom(line.rect)).toBeLessThan(lesson!.rect.y);
  expect(platesOf(v.laid.elements).flatMap(p => p.lines.map(k => k.text_key))).toContain(FIRST_CARD);
  const show = handShowFrame({ state, composed: page, moment: now, flashing: c.flashing(),
    reduceMotion: calm, window: c.layout() })!;
  expect(show.words!.box).toEqual(heading.rect);
  expect(show.words!.light).toBeCloseTo(said.light);
  for (const name of [HAND_DEPTHS.words, HAND_DEPTHS.behindWords, HAND_DEPTHS.overWords, HAND_DEPTHS.rest, HAND_DEPTHS.strike]) {
    expect(page.depths!.filter(d => d.name === name)).toHaveLength(1);
  }
  return { line, heading, gap: lesson!.rect.y - bottom(line.rect) };
}

it('The earned tablet entrance rolls once under the title and leaves the lesson and HUD alone', () => {
  for (const calm of [false, true]) {
    const c = opened(calm);
    const count = c.ui().handMoment!.steps!;
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(handLimit());
    const positions = new Set<number>(), heights = new Set<number>();
    let gap = Infinity;
    for (let step = 0; step <= count; step++) {
      const now = c.ui().handMoment!;
      expect(now.name).toBe(step === count ? 'rest' : 'entrance');
      if (calm) expect(now.parts.roll).toBe(1);
      const v = picture(c, ordinary);
      const seen = read(c, v, calm);
      if (seen) {
        positions.add(seen.line.rect.y);
        heights.add(seen.heading.rect.height);
        gap = Math.min(gap, seen.gap);
      }
      if (step !== count) expect(c.step()).toBe(true);
    }
    expect(positions.size > 1).toBe(!calm);
    expect(heights.size > 1).toBe(!calm);
    console.log('tablet entrance', { calm, count, gap, positions: positions.size, heights: heights.size });
  }
});

it('A newly reserved resting Temple already has a single level and will not replace a standing page', () => {
  const c = opened();
  for (let step = 0; step < handLimit(); step++) {
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind === 'hand' && c.ui().handMoment?.name === 'rest' && !state.run.frozen && state.run.gateTick >= hand.inputFrom) break;
    c.step();
  }
  const { original, draw } = actual(c);
  const temple = reserveTemple(original, draw, null);
  expect(temple).not.toBeNull();
  const v = picture(c, temple!);
  expect(v.laid).not.toBe(v.original);
  expect(v.laid.elements.find(e => e.name === 'head pill')?.text_key).toBe('run.hud.level');
  expect(read(c, v, false)!.gap).toBeGreaterThan(0);
  expect(reserveTemple(original, draw, v.page)).toBeNull();
});

it('The generated sideways source keeps its own pinned heading and rolling child', () => {
  const c = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  c.act('menu.title.ride');
  stepTo(c, id);
  const file = (awaitedSideways)!;
  const total = c.ui().handMoment!.steps!;
  expect(total).toBeGreaterThan(0);
  expect(total).toBeLessThanOrEqual(handLimit());
  for (let step = 0; step <= total; step++) {
    const elements = structuredClone(file.elements), state = c.state()!, facts = c.ui();
    const before = JSON.stringify([elements, file, facts, state]);
    const result = bindGeneratedTitle(elements, file, state, facts);
    expect(JSON.stringify([elements, file, facts, state])).toBe(before);
    if (!result.ok) throw new Error(result.reason);
    const pill = result.elements.find(e => e.name === 'head pill')!;
    const roll = facts.handMoment!.parts.roll;
    expect(pill.pin).toBe('top');
    expect(pill.children).toHaveLength(1);
    expect(pill.children![0].vars).toEqual({ run_level: state.xp.level - Number(roll < 0.5) });
    expect(result.elements.filter(e => e.depth === HAND_DEPTHS.words)).toHaveLength(1);
    if (step !== total) expect(c.step()).toBe(true);
  }
});

let awaitedSideways: LayoutFile | null;
beforeAll(async () => {
  awaitedSideways = await loadLaid(id, moment, 'sideways_phone', pctOf(Math.min(...textScales())));
});
