// 037:3. A generated Banish pick must not jump to the carried rail when its
// modal opens. This is a source-pair check, not approval to show a sample.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { itemCard, legalPicks } from '../../src/sim/cards/hand';
import { confirmIndex, createConfirmReader, loadConfirm, type ConfirmFrame } from '../../src/ui/binders/g2/hand-confirm';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { loadLaid, loadedLaid } from '../../src/ui/laid';
import { layoutPath, layoutsOf, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

const family = 'sideways_phone';
const pick = 'hand_pick_banish';
const screen = 'banish_confirm';
const rows = (f: LayoutFile) => f.elements.filter(e => e.role === 'row' && e.name.startsWith('card ')).map(e => e.box);
const backing = (f: LayoutFile) => f.elements.slice(0, f.elements.findIndex(e => e.dim === 'panel'));
const sample = (id: string, moment: string, pct: number): LayoutFile =>
  JSON.parse(readFileSync(layoutPath(id, moment, family, pct).replace('./layouts/', 'src/ui/laid/'), 'utf8'));

// Exercise the existing prompt path for a live form. The standalone generated
// reader deliberately owns hands only; no assertion asks it to own a prompt.
async function joined(core: ReturnType<typeof makeCore>, pct: number) {
  const { id, moment } = core.screen();
  const key = formMoment(id, moment!, family, pct);
  const epoch = {};
  const pair = await loadConfirm(() => ({ epoch, state: core.state()!, ui: core.ui(), layout: core.layout(), pct, mode: 'live' }));
  expect(pair?.form).toBe(key);
  return pair!.prompt;
}

it('Each generated confirmation has one complete matching pick beneath its panel', () => {
  let seen = 0;
  for (const scale of textScales()) {
    const pct = pctOf(scale);
    const hand = sample('level_up', pick, pct);
    for (const [, moment] of layoutsOf([screen], family, pct)) {
      const file = sample(screen, moment, pct);
      expect(file.elements.filter(e => e.dim === 'panel')).toHaveLength(1);
      expect(isDeepStrictEqual(backing(file), hand.elements)).toBe(true);
      expect(file.elements.slice(hand.elements.length).filter(e => e.role).map(e => e.text_key))
        .toEqual(['run.card.cancel', 'run.card.banish_confirm']);
      seen++;
    }
  }
  expect(seen).toBe(12);
});

it('The confirmation keeps the generated pick rows behind its two modal controls', async () => {
  const pct = 125;
  const core = makeCore('phoneSideways');
  core.setTextSize(pct);
  toHand(core);
  const state = core.state()!;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected the opening hand');
  const at = hand.cards.findIndex(c => c.item !== null);
  expect(at).toBeGreaterThanOrEqual(0);
  const cards = structuredClone(hand.cards);
  const left = state.charges.banish;
  core.act('run.card.tool_banish');
  expect(core.screen()).toMatchObject({ id: 'level_up', moment: pick });
  const file = (await loadLaid('level_up', pick, family, pct))!;
  const original = structuredClone(file);
  expect(rows(file)).toHaveLength(cards.length);
  core.act('card:' + at);
  core.step();
  const kind = cards[at]!.isNew ? 'banish_new' : 'banish_carried';
  expect(core.screen()).toMatchObject({ id: screen, moment: kind });
  expect(hand.banishAsk).toBe(at);
  const asked = structuredClone(hand);
  const prompt = await joined(core, pct);
  const prior = structuredClone(prompt);
  const page = compose({ ...prompt, elements: structuredClone(prompt.elements) }, core.layout(),
    { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  expect(page.controls.filter(c => c.enabled).map(c => c.id)).toEqual(['run.card.cancel', 'run.card.banish_confirm']);
  expect(loadedLaid('level_up', pick, family, pct)).toBe(file);
  expect(file).toEqual(original);
  expect(prompt).toEqual(prior);
  expect(hand).toEqual(asked);
  expect(hand.cards).toEqual(cards);
  expect(state.charges.banish).toBe(left);
  expect(rows(prompt), 'Opening the modal must preserve every generated row box').toEqual(rows(file));
  expect(isDeepStrictEqual(structuredClone(backing(prompt)), original.elements)).toBe(true);
  core.act('run.card.cancel');
  core.step();
  expect(hand.banishAsk).toBeNull();
  expect(hand.cards).toEqual(cards);
  expect(state.charges.banish).toBe(left);
});

function opening() {
  const core = makeCore('phoneSideways');
  toHand(core);
  return core;
}

// A legal source matrix, not a claim that the opening seed deals all cases.
// Replace the cloned cards with actual pool offers; the two core witnesses
// above and below use the unmodified cards and the app's input path.
function fixture(core: ReturnType<typeof makeCore>, fresh = true, pct = 100): ConfirmFrame {
  const state = structuredClone(core.state()!);
  const h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No hand');
  const pool = legalPicks(state).map(id => itemCard(state, id, false, false));
  const target = pool.find(c => c.isNew === fresh)!;
  h.cards = [target, ...pool.filter(c => c !== target)].slice(0, h.cards.length);
  h.banishAsk = h.cards.indexOf(target);
  return { epoch: {}, mode: 'fixed', state, pct, layout: structuredClone(core.layout()),
    ui: { handMode: 'banish', controllerLost: false, pauseTab: core.ui().pauseTab } };
}

it('A held item keeps its deal and reserve through a real ask and cancellation', async () => {
  const core = opening();
  const state = core.state()!;
  const h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No hand');
  const at = h.cards.findIndex(c => c.item !== null);
  core.act('run.card.tool_hold');
  core.act('card:' + at);
  core.step();
  const item = h.cards[at]!.item!;
  expect(h.cards[at]!.held).toBe(true);
  expect(state.xp.held).toBe(item);
  core.act('run.card.tool_banish');
  core.act('card:' + at);
  core.step();
  expect(h.banishAsk).toBe(at);
  const snapshot = structuredClone(state);
  const epoch = {};
  const pair = await loadConfirm(() => ({ state, epoch, pct: 100, mode: 'live', layout: core.layout(), ui: core.ui() }));
  expect(pair?.current()).toBe(true);
  expect(pair!.offers).toEqual(captureHandFaces(state));
  expect(pair!.offers[at]!.card.held).toBe(true);
  expect(pair!.item).toBe(item);
  expect(pair!.panel[3]!.vars?.item).toBe(nameOf(item));
  expect(pair!.panel[2]!.children![0]!.picture).toContain('/' + item + '.');
  expect(state).toEqual(snapshot);
  core.act('run.card.cancel');
  core.step();
  expect(pair!.current()).toBe(false);
  expect(state.xp.held).toBe(item);
  expect(state.charges).toEqual(snapshot.charges);
});

it('All twelve exact form keys share only their own admitted source and never touch carried caches', async () => {
  const core = opening();
  const table = confirmIndex();
  const seen: string[] = [];
  let asks = 0;
  const load = createConfirmReader(() => {
    asks++;
    return Object.fromEntries(Object.entries(table).map(([k, read]) => [k, () => {
      seen.push(k);
      return read();
    }]));
  });
  expect(asks).toBe(0);
  for (const scale of textScales()) for (const fresh of [true, false]) {
    const pct = pctOf(scale);
    const frame = fixture(core, fresh, pct);
    const semantic = fresh ? 'banish_new' : 'banish_carried';
    for (const mode of ['live', 'fixed'] as const) {
      frame.mode = mode;
      frame.epoch = {};
      const form = mode === 'live' ? semantic + '_not_approved' : semantic;
      const path = layoutPath(screen, form, family, pct).replace('./layouts/', '../../laid/');
      const before = loadedLayout(screen, form, family, pct);
      const [a, b] = await Promise.all([load(() => frame), load(() => frame)]);
      expect(a?.current()).toBe(true);
      expect(a!.form).toBe(form);
      expect(a!.path).toBe(path);
      expect(seen.at(-1)).toBe(path);
      expect(a!.prompt).toEqual(sample(screen, form, pct));
      expect(a!.hand).toEqual(sample('level_up', pick, pct));
      expect(a!.prompt).toBe(b!.prompt);
      expect(a!.panel).not.toBe(b!.panel);
      expect(a!.panel[3]!.text_key).toBe('run.card.' + semantic);
      expect(a!.panel[3]!.vars?.item).toBe(nameOf(a!.item));
      expect(Object.isFrozen(a!.panel[3]!.vars)).toBe(true);
      expect(Object.isFrozen(a!.prompt.elements[0]!.children)).toBe(true);
      expect(Object.isFrozen(a!.hand.elements[0]!.box)).toBe(true);
      expect(loadedLayout(screen, form, family, pct)).toBe(before);
      expect(loadedLaid(screen, form, family, pct)).toBeNull();
    }
  }
  expect(asks).toBe(1);
  expect(seen.sort()).toEqual(Object.keys(table).sort());
  expect(seen).toHaveLength(12);
  expect(Object.keys((await import('../../src/ui/laid-map')).default)).toHaveLength(24);
});

it('Inactive and ambiguous deals ask for no table or file', async () => {
  const core = opening();
  let asks = 0;
  const load = createConfirmReader(() => { asks++; return confirmIndex(); });
  expect(await load(() => null)).toBeNull();
  const frame = fixture(core);
  const h = frame.state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No hand');
  for (const pct of [0, 1.25, 110, NaN, Infinity]) expect(await load(() => ({ ...frame, pct }))).toBeNull();
  for (const family of ['ipad', 'computer', 'upright_phone'] as const) {
    expect(await load(() => ({ ...frame, layout: { ...frame.layout, family } }))).toBeNull();
  }
  for (const handMode of ['hold', 'pick'] as const) {
    expect(await load(() => ({ ...frame, ui: { ...frame.ui, handMode } }))).toBeNull();
  }
  expect(await load(() => ({ ...frame, ui: { ...frame.ui, controllerLost: true } }))).toBeNull();
  for (const at of [null, -1, h.cards.length, 0.5]) {
    h.banishAsk = at;
    expect(await load(() => frame)).toBeNull();
  }
  h.banishAsk = 0;
  h.cards[0]!.held = true;
  expect(await load(() => frame)).toBeNull();
  h.cards[0]!.held = false;
  h.cards[0]!.isNew = false;
  expect(await load(() => frame)).toBeNull();
  h.cards[0]!.isNew = true;
  h.cards[1] = h.cards[0]!;
  expect(await load(() => frame)).toBeNull();
  expect(asks).toBe(0);
});

it('A pending read cannot publish over a replacement deal or later window', async () => {
  const core = opening();
  for (const change of ['window', 'deal', 'scale', 'op', 'settings', 'close']) {
    const frame = fixture(core);
    const h = frame.state.run.overlay;
    if (h?.kind !== 'hand') throw new Error('No hand');
    let now: ConfirmFrame | null = frame;
    let release!: (file: LayoutFile) => void;
    const delay = new Promise<LayoutFile>(resolve => { release = resolve; });
    const path = layoutPath(screen, 'banish_new', family, frame.pct).replace('./layouts/', '../../laid/');
    const load = createConfirmReader(() => ({ ...confirmIndex(), [path]: () => delay }));
    const pending = load(() => now);
    if (change === 'window') frame.epoch = {};
    if (change === 'deal') h.cards = structuredClone(h.cards);
    if (change === 'scale') frame.pct = 150;
    if (change === 'op') h.op++;
    if (change === 'settings') frame.ui.promptCaps = { by: 'keys', on: null };
    if (change === 'close') now = null;
    release(sample(screen, 'banish_new', 100));
    expect(await pending, change).toBeNull();
  }
});

it('Malformed sources or an invalid index never yield a mixed pair or implicit retry', async () => {
  const frame = fixture(opening());
  const path = layoutPath(screen, 'banish_new', family, frame.pct).replace('./layouts/', '../../laid/');
  const table = { ...confirmIndex() };
  delete table[path];
  await expect(createConfirmReader(() => table)(() => frame)).rejects.toThrow('Incomplete generated Banish index');
  await expect(createConfirmReader(() => ({ ...table, ['../other.json']: async () => sample(screen, 'banish_new', 100) }))
    (() => frame)).rejects.toThrow('Incomplete generated Banish index');
  let reads = 0;
  const rejected = createConfirmReader(() => ({ ...table, [path]: async () => { reads++; throw new Error('Unavailable'); } }));
  const both = await Promise.allSettled([rejected(() => frame), rejected(() => frame)]);
  expect(both.map(r => r.status)).toEqual(['rejected', 'rejected']);
  expect(reads).toBe(1);
  const good = sample(screen, 'banish_new', 100);
  const wrong = structuredClone(good);
  wrong.elements.at(-1)!.text_key = 'run.card.cancel';
  const stale = structuredClone(good);
  stale.elements[0]!.children![0]!.box![0] += 1;
  const mixed = structuredClone(good);
  mixed.elements.at(-4)!.children![0]!.picture = sample(screen, 'banish_carried', 100).elements.at(-4)!.children![0]!.picture;
  for (const file of [wrong, stale, mixed, sample(screen, 'banish_carried', 100), sample(screen, 'banish_new', 150),
    { ...good, shape: 'ipad' as const }, { ...good, elements: [...good.elements, ...good.elements] }]) {
    const before = structuredClone(file);
    const load = createConfirmReader(() => ({ ...table, [path]: async () => file }));
    await expect(load(() => frame)).rejects.toThrow('Mismatched generated Banish pair');
    expect(file).toEqual(before);
  }
});
