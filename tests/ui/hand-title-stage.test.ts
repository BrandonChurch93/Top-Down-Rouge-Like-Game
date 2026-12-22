// 037 rules 7, 11: the HUD clock yields to LEVEL UP. Exercise the generated
// hand on the real opening schedule, not the carried screen's binder.
import './fit/limit-loop';
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { xpNeed } from '../../src/sim/cards/xp';
import type { State } from '../../src/sim/contract/types';
import { bindHud } from '../../src/ui/bind';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { handHeading, handWordsDrop, wordsEased } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { barMomentFile } from '../../src/ui/hud-top';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { HandMomentNow } from '../../src/ui/hand-moment';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { needOf, saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const window = windowOf('phoneSideways');
const core = createCore({ window, seed: SEED, handMoment: true });
const file: LayoutFile = JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone.json', 'utf8'));
const entrance: HandMomentNow[] = [];
let resting: HandMomentNow;

beforeAll(async () => {
  await widths();
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  expect(core.state()?.run.overlay).toMatchObject({ kind: 'hand', handNo: 1 });
  expect(core.layout().family).toBe(file.shape);
  const total = core.ui().handMoment!.steps!;
  expect(total).toBeGreaterThan(0);
  expect(total).toBeLessThanOrEqual(handLimit());
  for (let step = 0; step < total; step++) {
    const frame = core.ui().handMoment!;
    expect(frame).toMatchObject({ name: 'entrance', step });
    entrance.push(structuredClone(frame));
    expect(core.step()).toBe(true);
  }
  resting = structuredClone(core.ui().handMoment!);
  expect(resting.name).toBe('rest');
});

function draw(sample: LayoutFile, state: State, ui: RunUiFacts, elements = structuredClone(sample.elements)) {
  const result = bindGeneratedTitle(elements, sample, state, ui);
  if (!result.ok) throw new Error(JSON.stringify(result));
  return result.elements;
}

function stage(frame: HandMomentNow | null): LayoutElement[] {
  return draw(file, core.state()!, { ...core.ui(), handMoment: frame });
}

function titles(elements: LayoutElement[]) {
  const page = compose({ ...file, elements }, core.layout(), { overScene: true, deviceScale: window.deviceScale, words, nameOf });
  return page.items.filter(item => item.kind === 'text' && item.alpha > 0 && item.text === words('run.card.title')).length;
}

function afterClock(frame: HandMomentNow | null) {
  const elements = stage(frame);
  expect(elements.find(el => el.name === 'clock')?.hidden).toBe(true);
  expect(titles(elements), 'visible LEVEL UP after clock fade').toBe(1);
}

it('composes the heading once before applying the schedule', () => {
  expect(handHeading(file.elements).map(el => el.name)).toEqual(['head word']);
  expect(titles(structuredClone(file.elements))).toBe(1);
});

it('shows LEVEL UP at the first drop step', () => {
  const first = entrance.find(frame => frame.stage.words !== null)!;
  expect(first.stage).toMatchObject({ centre: 0, words: { fall: 0, light: 1 } });
  afterClock(first);
});

it('shows LEVEL UP at scheduled rest', () => {
  expect(resting.stage).toMatchObject({ centre: 0, words: { fall: 1, light: 1 } });
  afterClock(resting);
});

it('shows LEVEL UP at no-frame rest', () => {
  afterClock(null);
});

const folder = 'src/ui/laid/level_up/';
const samples: LayoutFile[] = readdirSync(folder).sort().map(name => JSON.parse(readFileSync(folder + name, 'utf8')));
const standard = samples.filter(sample => sample.screen === file.screen);
const named = (els: LayoutElement[], name: string) => els.find(el => el.name === name)!;
const visible = (el: LayoutElement) => el.hidden ? 0 : el.opacity ?? 1;
const mid = (box: number[]) => box[0] + box[2] / 2;
const foot = (box: number[]) => box[1] + box[3];
const picture = (sample: LayoutFile, elements: LayoutElement[]) =>
  compose({ ...sample, elements }, core.layout(), { overScene: true, deviceScale: window.deviceScale, words, nameOf });
const read = (sample: LayoutFile, elements: LayoutElement[]) =>
  picture(sample, elements).items.flatMap(item => item.kind === 'text' && item.alpha > 0 ? [item.text] : []);
const caps = ink.weights['700'].caps;

function fit(sample: LayoutFile, elements: LayoutElement[]) {
  const pill = named(elements, 'head pill');
  const pad = named(sample.elements, 'head pill').children![0].box![0];
  const box = pill.box!;
  expect(mid(box)).toBeCloseTo(mid(named(elements, 'head word').box!));
  expect(box[1]).toBe(named(sample.elements, 'head pill').box![1]);
  expect(box[0]).toBeGreaterThanOrEqual(Math.max(...sample.elements
    .filter(el => /^(weapon|relic) slot /.test(el.name))
    .map(el => el.box![0] + el.box![2])) + inputs.rule.rows_clear_pt);
  let x = pad;
  for (const child of pill.children!) {
    const width = wordWidth(child, sample)!;
    const need = needOf(child, sample)!;
    expect(need.lines).toBe(1);
    expect(need.height).toBeLessThanOrEqual(box[3]);
    expect(child.box![0]).toBeCloseTo(x);
    expect(child.box![2]).toBeGreaterThanOrEqual(width);
    expect(child.box![2] - width).toBeLessThanOrEqual(0.101);
    x += child.box![2] + pad;
  }
  expect(x).toBeCloseTo(box[2]);
}

it('centres the actual keyed level and chain on every form while leaving both pick prompts alone', () => {
  expect(samples).toHaveLength(24);
  expect(standard.map(f => f.text_scale)).toEqual([1, 1.25, 1.5]);
  const state = core.state()!;
  let prompts = 0;
  for (const sample of samples) {
    const source = structuredClone(sample);
    const pick = /hand_pick_/.test(sample.screen);
    const original = named(sample.elements, 'hint');
    const alone = draw(sample, state, { ...core.ui(), handChain: null, handMoment: null });
    const pill = named(alone, 'head pill');
    expect(pill.children!.map(saidBy)).toEqual([words('run.hud.level', { run_level: state.xp.level })]);
    fit(sample, alone);
    const handChain = { from: 3, to: 3 };
    const chain = draw(sample, state, { ...core.ui(), handChain });
    const cards = (els: LayoutElement[]) => els.filter(el => el.role === 'row' && el.name.startsWith('card '));
    expect(cards(chain)).toHaveLength(sample.screen.endsWith('hand_fallback_only') ? 2 : 3);
    const counter = words('run.card.queue', handChain);
    const texts = read(sample, chain);
    expect(texts.filter(t => t === counter)).toHaveLength(pick ? 0 : 1);
    expect(texts.filter(t => t === words('run.card.title'))).toHaveLength(1);
    expect(named(chain, 'head pill').children!).toHaveLength(pick ? 1 : 2);
    expect(named(chain, 'hint')).toEqual(original);
    expect(texts).toContain(saidBy(original));
    prompts += Number(pick && original.text_key!.startsWith('run.card.pick_'));
    fit(sample, chain);
    const plate = named(chain, 'head plate').box!;
    const health = named(chain, 'health bar').box!;
    expect(plate[0] - health[0] - health[2]).toBeGreaterThanOrEqual(inputs.heading.clear_pt);
    expect(named(chain, 'gold plate').box![0] - plate[0] - plate[2]).toBeGreaterThanOrEqual(inputs.heading.clear_pt);
    expect(foot(named(chain, 'Pause').box!)).toBeLessThan(pill.box![1]);
    // Ink clearance only. At large Text sizes the translucent hint shade
    // can meet the pill, which requires visual review, not a changed margin.
    const hint = original.box!;
    expect(hint[1] + hint[3] * (1 - caps) / 2).toBeGreaterThan(foot(pill.box!));
    expect(sample).toEqual(source);
  }
  expect(prompts).toBe(6);
});

it('shows the counter through real chain changes and the last choice, never the sample count', () => {
  const ride = createCore({ window, seed: SEED, handMoment: true });
  ride.act('menu.title.ride');
  stepTo(ride, 'level_up');
  const state = ride.state()!;
  expect(state.xp.handQueue).toHaveLength(0);
  for (let i = 0; i < 2; i++) {
    const cost = xpNeed(state.xp.level);
    state.xp.level++;
    state.xp.handQueue.push({ level: state.xp.level, cost });
  }
  const queue = (els: LayoutElement[]) => named(els, 'head pill').children!.slice(1).map(el => el.vars);
  expect(queue(draw(file, state, { ...ride.ui(), handChain: null }))).toEqual([{ from: 1, to: 3 }]);
  expect(queue(draw(file, state, { ...ride.ui(), handChain: { from: 2, to: 2 } }))).toEqual([{ from: 2, to: 4 }]);
  const swaps = new Set<number>();
  let choices = 0;
  let picked = 0;
  for (let step = 0; step < handLimit() && ride.ui().handMoment; step++) {
    const ui = ride.ui();
    const frame = ui.handMoment!;
    const chain = ui.handChain!;
    expect(chain.to).toBe(step === 0 ? 1 : 3);
    const els = draw(file, ride.state()!, ui);
    expect(queue(els)).toEqual([{ from: chain.from, to: 3 }]);
    if (frame.name === 'swap') swaps.add(chain.from);
    if (frame.name === 'choice') {
      expect(chain.from).toBe(3);
      choices++;
    }
    if (frame.name === 'rest') {
      expect(chain.from).toBe(++picked);
      expect(read(file, els)).toContain(words('run.card.queue', { from: picked, to: 3 }));
      expect(ride.act('card:0')).toBe('input');
    }
    expect(ride.step()).toBe(true);
  }
  expect([picked, ...swaps]).toEqual([3, 2, 3]);
  expect(choices).toBeGreaterThan(0);
  expect(ride.state()!.run.overlay).toBeNull();
  expect(ride.ui().handMoment).toBeNull();
});

it('fits long figures without shaving a digit and explicitly declines overfull pills', () => {
  const state = structuredClone(core.state()!);
  for (const [i, sample] of standard.entries()) {
    const digits = [16, 12, 9][i];
    const n = 10 ** (digits - 1);
    state.xp.level = n;
    const ui = { ...core.ui(), handChain: { from: n, to: n } };
    const elements = draw(sample, state, ui);
    fit(sample, elements);
    expect(named(elements, 'head pill').children!.map(saidBy)).toEqual([
      words('run.hud.level', { run_level: n }), words('run.card.queue', { from: n, to: n }),
    ]);
    state.xp.level = Number.MAX_SAFE_INTEGER;
    const from = Number.MAX_SAFE_INTEGER;
    const facts = { ...ui, handChain: { from, to: from } };
    const extreme = bindGeneratedTitle(sample.elements, sample, state, facts);
    expect(extreme.ok).toBe(i === 0);
    if (!extreme.ok) {
      expect(extreme.reason).toBe('space');
      if (extreme.reason !== 'space') throw new Error(extreme.reason);
      expect(extreme.need).toBeGreaterThan(extreme.room);
    }
  }
});

// The boss block is a real top row sample, inserted as HUD input, not
// evidence that the generated form has a live boss binder. Keep all seven
// pieces of the lord (bar, two notches, plate, name, phase pill and text).
function withHud(sample: LayoutFile, state: State, boss: boolean) {
  const elements = structuredClone(sample.elements);
  bindHud(elements, state);
  if (boss) {
    const bar = barMomentFile(core.layout(), sample.text_scale * 100, 'bar_lord_phase');
    const block = bar.elements.filter(el => el.pin === 'top' && !el.name.startsWith('clock'));
    expect(block).toHaveLength(7);
    elements.splice(elements.indexOf(named(elements, 'dim layer')), 0, ...structuredClone(block));
  }
  return elements;
}

function checkFrame(sample: LayoutFile, before: LayoutElement[], state: State, ui: RunUiFacts) {
  const frame = ui.handMoment;
  const centre = frame?.stage.centre ?? 0;
  const share = frame?.stage.words;
  const light = frame == null ? 1 : share?.light ?? 0;
  const elements = draw(sample, state, ui, before);
  for (const original of before.filter(el => el.pin === 'top')) {
    const now = named(elements, original.name);
    expect(now.pin).toBe('top');
    expect(visible(now)).toBeCloseTo((original.name.startsWith('head ') ? light : centre) * visible(original));
  }
  expect(elements.filter(el => el.dim === 'play')).toEqual([named(before, 'dim layer')]);
  expect(elements.filter(el => el.part === 'bar.xp.track')).toEqual([named(before, 'experience bar')]);
  expect(elements.filter(el => el.pin === 'top_left' || el.pin === 'top_right'))
    .toEqual(before.filter(el => el.pin === 'top_left' || el.pin === 'top_right'));
  expect(named(elements, 'level').vars).toEqual({ run_level: state.xp.level });
  const pill = named(elements, 'head pill');
  const level = pill.children![0];
  const roll = frame?.parts.roll ?? 1;
  expect(level.vars).toEqual({ run_level: state.xp.level - Number(roll < 0.5) });
  expect(Math.sign(level.box![1]) || 0).toBe(roll === 0 || roll === 1 ? 0 : roll < 0.5 ? -1 : 1);
  const word = named(elements, 'head word');
  const original = named(before, 'head word');
  const drop = handWordsDrop(before, original);
  expect(drop).toBeGreaterThan(15);
  const eased = share ? wordsEased(share) : { fall: 1, scale: 1 };
  expect(word.size).toBeCloseTo(original.size! * eased.scale);
  expect(word.box![1] + word.box![3] / 2).toBeCloseTo(original.box![1] + original.box![3] / 2 - drop * (1 - eased.fall));
  const page = picture(sample, elements);
  const text = page.items.flatMap(item => item.kind === 'text' && item.alpha > 0 ? [item.text] : []);
  const centreWords = before.filter(el => ['clock', 'boss name', 'phase tag'].includes(el.name));
  for (const el of centreWords) expect(text.filter(t => t === saidBy(el))).toHaveLength(Number(centre > 0));
  const levels = [saidBy(named(before, 'level')), saidBy(level)];
  expect(text.filter(t => levels.includes(t))).toEqual(levels.slice(0, light > 0 ? 2 : 1));
  expect(page.items.filter(item => item.kind !== 'text' && item.piece?.part === 'bar.xp.track')).toHaveLength(1);
  expect(page.items.filter(item => item.kind === 'rect' && item.fill !== null &&
    item.rect.width === core.layout().widthPx && item.rect.height === core.layout().heightPx)).toHaveLength(1);
  const title = page.items.filter(item => item.kind === 'text' && item.text === words('run.card.title') && item.alpha > 0);
  expect(title).toHaveLength(Number(light > 0));
  const depth = (key: string) => page.depths!.find(d => d.name === key)!;
  const rest = depth(HAND_DEPTHS.rest).rect;
  const strike = depth(HAND_DEPTHS.strike).rect;
  expect(rest.y - strike.y).toBeCloseTo(drop * core.layout().pxPerUnit);
  expect(rest.x).toBeCloseTo(strike.x);
  const y = (rect: typeof rest) => rect.y + rect.height / 2;
  expect(page.depths!.filter(d => d.name === HAND_DEPTHS.words)).toHaveLength(Number(light > 0));
  if (light > 0) {
    const moving = depth(HAND_DEPTHS.words);
    expect(y(moving.rect)).toBeCloseTo(y(rest) - (1 - eased.fall) * (rest.y - strike.y));
    expect(depth(HAND_DEPTHS.behindWords).from).toBe(moving.from);
    expect(depth(HAND_DEPTHS.overWords).from).toBe(moving.to);
    expect(title[0].alpha).toBeCloseTo(light);
  }
}

function journey(calm: boolean) {
  const ride = createCore({ window, seed: SEED, handMoment: true, deviceReduceMotion: calm });
  ride.act('menu.title.ride');
  stepTo(ride, 'level_up');
  const state = ride.state()!;
  expect(state.xp.handQueue).toHaveLength(0);
  const lanes = standard.flatMap(sample => [false, true].map(boss => ({
    sample, before: withHud(sample, state, boss),
  })));
  expect(lanes).toHaveLength(6);
  const seen = new Set<string>();
  for (let step = 0; step < handLimit() && ride.ui().handMoment; step++) {
    const ui = ride.ui();
    const frame = ui.handMoment!;
    const share = frame.stage.words;
    seen.add(frame.name);
    if (frame.stage.centre > 0 && frame.stage.centre < 1) seen.add(frame.name + ' centre fade');
    if (frame.name === 'entrance' && share && share.light < 1) seen.add('fade');
    if (frame.parts.roll > 0 && frame.parts.roll < 1) seen.add('roll');
    if (share && share.fall < 1) seen.add('drop');
    if (calm) {
      expect(frame.parts.roll).toBe(1);
      expect(share?.scale ?? 1).toBe(1);
      expect(share?.fall ?? 1).toBe(1);
    }
    for (const lane of lanes) checkFrame(lane.sample, lane.before, state, ui);
    if (frame.name === 'rest') expect(ride.act('card:0')).toBe('input');
    expect(ride.step()).toBe(true);
  }
  expect(ride.state()!.run.overlay).toBeNull();
  expect(ride.ui().handMoment).toBeNull();
  for (const { sample, before } of lanes) {
    expect(bindGeneratedTitle(before, sample, ride.state()!, ride.ui())).toEqual({ ok: false, reason: 'closed' });
    expect(before.filter(el => el.pin === 'top').every(el => visible(el) > 0)).toBe(true);
  }
  expect([...seen].sort()).toEqual([
    'entrance', 'rest', 'choice', 'entrance centre fade', 'choice centre fade', ...(calm ? ['fade'] : ['roll', 'drop']),
  ].sort());
}

it('keeps the real drop, roll, anchors, HUD and return of clock and boss at all sizes', () => {
  journey(false);
});

it('fades without dropping, growing or rolling under Reduce Motion', () => {
  journey(true);
});

it('leaves inputs and pins intact at no-frame rest, on invalid forms and when handParts throws', () => {
  for (const sample of standard) {
    const state = structuredClone(core.state()!);
    const ui = { ...core.ui(), handMoment: null };
    const before = withHud(sample, state, true);
    const original = structuredClone({ state, before, sample });
    checkFrame(sample, before, state, ui);
    const bad = { ...ui, handMoment: { ...resting, stage: { ...resting.stage, centre: 2 } } };
    const saved = structuredClone(bad.handMoment);
    expect(() => bindGeneratedTitle(before, sample, state, bad)).toThrow(/centre/);
    expect(bad.handMoment).toEqual(saved);
    expect({ state, before, sample }).toEqual(original);
    const invalid = before.concat(named(before, 'head word'));
    expect(bindGeneratedTitle(invalid, sample, state, ui)).toEqual({ ok: false, reason: 'layout' });
  }
});
