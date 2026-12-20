// 037:3. A source boundary, not a renderer or a live route. The table owns
// form identity: on the sideways phone the planning and built files currently
// have identical bodies. Never infer a form from a heading or a sample item.
import { itemCard, legalPicks, withFallbacks } from '../../../sim/cards/hand';
import { toolTold } from '../../../sim/cards/told';
import type { State } from '../../../sim/contract/types';
import { each, setVars } from '../../bind';
import { pctOf } from '../../chest-extras';
import { formMoment, runScreen } from '../../flow';
import { showItem } from '../../item-art';
import { loadLaid, loadedLaid } from '../../laid';
import { layoutPath, type LayoutElement, type LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { textScales, type WindowLayout } from '../../window-rule';
import { nameOf } from '../../words';
import { captureHandFaces } from './hand-face';

type Table = Readonly<Record<string, () => Promise<LayoutFile>>>;
const family = 'sideways_phone';
const pick = 'hand_pick_banish';
const screen = 'banish_confirm';
const pathOf = (form: string, pct: number) =>
  layoutPath(screen, form, family, pct).replace('./layouts/', '../../laid/');

// Keep the imports lazy and finite. Neither this module nor a prompt belongs
// in the initial hand map. No live request ever falls back to ./layouts/.
export function confirmIndex(): Table {
  return import.meta.glob<LayoutFile>([
    '../../laid/banish_confirm/banish_carried_sideways_phone.json',
    '../../laid/banish_confirm/banish_carried_sideways_phone_t125.json',
    '../../laid/banish_confirm/banish_carried_sideways_phone_t150.json',
    '../../laid/banish_confirm/banish_carried_not_approved_sideways_phone.json',
    '../../laid/banish_confirm/banish_carried_not_approved_sideways_phone_t125.json',
    '../../laid/banish_confirm/banish_carried_not_approved_sideways_phone_t150.json',
    '../../laid/banish_confirm/banish_new_sideways_phone.json',
    '../../laid/banish_confirm/banish_new_sideways_phone_t125.json',
    '../../laid/banish_confirm/banish_new_sideways_phone_t150.json',
    '../../laid/banish_confirm/banish_new_not_approved_sideways_phone.json',
    '../../laid/banish_confirm/banish_new_not_approved_sideways_phone_t125.json',
    '../../laid/banish_confirm/banish_new_not_approved_sideways_phone_t150.json',
  ], { import: 'default' });
}

function checked(table: Table) {
  const keys = textScales().flatMap(scale => ['banish_carried', 'banish_new'].flatMap(moment =>
    [moment, moment + '_not_approved'].map(form => pathOf(form, pctOf(scale)))));
  if (Reflect.ownKeys(table).length !== keys.length ||
      keys.some(k => typeof Object.getOwnPropertyDescriptor(table, k)?.value !== 'function')) {
    throw new Error('Incomplete generated Banish index');
  }
  return Object.freeze({ ...table });
}

function lock<T>(value: T): T {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) lock(child);
    Object.freeze(value);
  }
  return value;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const box = (e: LayoutElement) => Array.isArray(e.box) && e.box.length === 4 &&
  e.box.every(Number.isFinite) && e.box[2] > 0 && e.box[3] > 0;

function shape(elements: LayoutElement[]): unknown[] {
  return elements.map(e => e.children ? [e.name, shape(e.children)] : e.name);
}

// Match the WHOLE generated pick (including partners, HUD and settings), then
// the single six-piece panel specified by lay-prompt.mjs. Never concatenate
// two hands. The example in the warning identifies its sample, not the deal.
function admit(hand: LayoutFile, file: LayoutFile, moment: string, pct: number) {
  const under = hand.elements;
  const panel = file.elements.slice(under.length);
  const [shade, frame, art, line, cancel, confirm] = panel;
  const parts = [...each(panel)];
  const example = line?.vars?.item;
  const rows = under.filter(e => e.role === 'row' && e.name === 'card ' + example);
  const face = rows[0]?.children;
  const image = art?.children?.[0]?.picture;
  const key = 'run.card.' + moment;
  const base = moment.replace('_', ' ');
  const crest = base + ' head crest';
  const rule = base + ' head rule';
  const structure = ['dim layer', [base, [
    [crest, [crest + ' sprig left', crest + ' sprig right', [crest + ' seal', [crest + ' seal star']]]],
    base + ' head word', [rule, [rule + ' left', rule + ' right', rule + ' diamond']],
  ]], [base + ' art', [base + ' art art']], base + ' line 1', 'CANCEL', 'BANISH'];
  if (hand.screen_id !== 'level_up' || hand.screen !== 'Level-up cards, ' + pick ||
      hand.shape !== family || hand.text_scale !== pct / 100 || Object.hasOwn(hand, 'lessonLane') ||
      under.find(e => e.name === 'hint')?.text_key !== 'run.card.pick_banish' ||
      under.find(e => e.name === 'tool banish')?.state !== 'armed' ||
      file.screen_id !== screen || file.screen !== 'Banish confirm, ' + moment ||
      file.shape !== family || file.text_scale !== hand.text_scale || Object.hasOwn(file, 'lessonLane') ||
      !same(file.elements.slice(0, under.length), under) || !same(shape(panel), structure) ||
      !same([...each(file.elements)].filter(e => e.dim).map(e => e.dim), ['play', 'panel']) ||
      parts.some(e => !box(e) || e.hidden || e.off || e.text !== undefined) ||
      shade.dim !== 'panel' || !shade.bleed || !same(shade.box, under[0].box) ||
      frame.part !== 'panel.frame' || frame.children?.[1]?.text_key !== 'run.card.banish_title' ||
      art.part !== 'slot' || !image || parts.filter(e => e.picture !== undefined).length !== 1 ||
      typeof example !== 'string' || !example || rows.length !== 1 ||
      !face?.some(e => e.name === example + ' art' && e.picture === image) ||
      face.some(e => e.name === 'badge New') !== (moment === 'banish_new') ||
      line.text_key !== key || !same(parts.filter(e => e.text_key).map(e => e.text_key),
        ['run.card.banish_title', key, 'run.card.cancel', 'run.card.banish_confirm']) ||
      parts.filter(e => e.role !== undefined).length !== 2 ||
      cancel.role !== 'secondary' || cancel.part !== 'button.iron' || cancel.text_key !== 'run.card.cancel' ||
      confirm.role !== 'primary' || confirm.part !== 'button.gold' || confirm.text_key !== 'run.card.banish_confirm' ||
      cancel.state === 'disabled' || confirm.state === 'disabled' ||
      cancel.box![0] + cancel.box![2] > confirm.box![0] || cancel.box![1] !== confirm.box![1]) {
    throw new Error('Mismatched generated Banish pair');
  }
}

export interface ConfirmFrame {
  // A fresh object for every opening, including reopening on the same item.
  // Retire it on dismissal, window/ride change or an intervening overlay.
  epoch: object;
  state: State;
  ui: RunUiFacts;
  layout: WindowLayout;
  pct: number;
  mode: 'live' | 'fixed';
}

function snapshot(frame: ConfirmFrame | null) {
  if (!frame) return null;
  const { epoch, state, ui, layout, pct, mode } = frame;
  const hand = state.run.overlay;
  if (!epoch || typeof epoch !== 'object' || (mode !== 'live' && mode !== 'fixed') ||
      layout.family !== family || !textScales().some(s => pctOf(s) === pct) ||
      hand?.kind !== 'hand' || hand.banishAsk === null || !Number.isSafeInteger(hand.banishAsk) ||
      state.run.frozen || state.run.pause !== null || state.run.end !== null || ui.controllerLost ||
      ui.handMode !== 'banish' || (ui.handMoment && ui.handMoment.name !== 'rest') ||
      state.run.gateTick < hand.inputFrom || hand.handNo !== state.xp.handsShown ||
      ![hand.handNo, hand.op, hand.cost, state.charges.banish].every(n => Number.isFinite(n) && n > 0)) return null;
  const at = hand.banishAsk;
  const item = hand.cards[at]?.item;
  if (!item || toolTold(state, hand).banish !== 'ready') return null;
  const items = hand.cards.filter(c => c.item !== null);
  const legal = legalPicks(state);
  if ((state.xp.held !== null && !items.some(c => c.item === state.xp.held)) ||
      (hand.landedAt != null && (!Number.isInteger(hand.landedAt) || !items[hand.landedAt])) ||
      new Set(items.map(c => c.item)).size !== items.length ||
      items.some(c => !legal.includes(c.item!) || typeof c.guaranteed !== 'boolean') ||
      !withFallbacks(items.map((c, i) =>
        itemCard(state, c.item!, c.item === state.xp.held || i === hand.landedAt, c.guaranteed)))
        .every((expected, i) => {
          const c = hand.cards[i];
          return c && c.item === expected.item && c.kind === expected.kind && c.rank === expected.rank &&
            c.isNew === expected.isNew && c.held === expected.held && c.guaranteed === expected.guaranteed;
        })) return null;
  const { id, moment } = runScreen(state, ui);
  if (id !== screen || (moment !== 'banish_new' && moment !== 'banish_carried')) return null;
  const form = mode === 'live' ? formMoment(screen, moment, family, pct) : moment;
  if (mode === 'live' && form !== moment + '_not_approved') return null;
  const path = pathOf(form, pct);
  const offers = captureHandFaces(state);
  const stamp = JSON.stringify([layout, mode, path, hand, offers, state.charges, state.xp.held,
    ui.promptCaps, ui.handMoment, ui.handOpen, ui.toolKeys]);
  return { epoch, state, hand, cards: [...hand.cards], at, item, pct, form, moment, path, offers, stamp };
}

/** Only sources are shared across requests. The supplier must read the
 * CURRENT frame, or null if it is no longer eligible. A rejected read never
 * supplies a pair. Only a later explicit request can try it again. */
export function createConfirmReader(index: () => Table = confirmIndex) {
  let table: Table | undefined;
  type Sources = { prompt: LayoutFile; hand: LayoutFile; original: LayoutFile };
  const requests = new Map<string, Promise<Sources>>();
  function source(path: string, moment: string, pct: number) {
    const held = requests.get(path);
    if (held) return held;
    table ??= checked(index());
    const read = table[path];
    if (!read) throw new Error('Missing generated Banish prompt');
    const result = Promise.all([Promise.resolve().then(read), loadLaid('level_up', pick, family, pct)])
      .then(([file, hand]) => {
        if (!hand) throw new Error('Missing generated Banish pick');
        const prompt = structuredClone(file);
        admit(hand, prompt, moment, pct);
        return { prompt: lock(prompt), hand, original: lock(structuredClone(hand)) };
      });
    requests.set(path, result);
    result.catch(() => { if (requests.get(path) === result) requests.delete(path); });
    return result;
  }

  return async function load(now: () => ConfirmFrame | null) {
    const start = snapshot(now());
    if (!start) return null;
    const { form, path, moment, pct, at, item, offers } = start;
    const { prompt, hand, original } = await source(path, moment, pct);
    if (underCount(hand) !== offers.length) return null;
    const current = () => {
      const end = snapshot(now());
      return !!end && end.epoch === start.epoch && end.state === start.state && end.hand === start.hand &&
        end.stamp === start.stamp && start.cards.every((c, i) => c === end.cards[i]) &&
        loadedLaid('level_up', pick, family, pct) === hand && same(hand, original);
    };
    if (!current()) return null;
    const panel = structuredClone(prompt.elements.slice(hand.elements.length));
    const name = nameOf(item);
    for (const key of ['run.card.banish_title', 'run.card.' + moment]) {
      setVars(panel, key, { item: name, name, weapon: name });
    }
    for (const part of each(panel)) showItem(part, item);
    // prompt and hand are immutable *sources*. On a current frame, bind fresh
    // hand elements first; append the bound panel exactly once. No approval
    // of fit, no second hand and no cached player-bound picture.
    return Object.freeze({ form, path, pct, at, item, offers, hand: original, prompt, panel: lock(panel), current });
  };
}

function underCount(file: LayoutFile) {
  return file.elements.filter(e => e.role === 'row' && e.name.startsWith('card ')).length;
}

export const loadConfirm = createConfirmReader();
