// 037:4,9–11. An idle Ride press, the held tablet forms and the actual
// synchronous submit route. Inspect the submitted scene, not GPU pixels.
import '../ui/fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { filigree } from '../../src/app/hand-filigree';
import type { HandFrame } from '../../src/app/hand-submit';
import { tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import { nameOf, words } from '../../src/ui/words';
import { SEED, stepTo } from './helpers';

const pct = 125, family = 'ipad', forms = formsOf();
const { id, moment } = HAND_STANDARD;
const tag = 'run.card.badge_new', rank = 'run.card.rank_new';
const pointer = (pointerId: number) => ({ pointerId, isPrimary: true, pointerType: 'touch' });
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const ink = (page: Composed, key: string) => page.items.filter(i => i.kind === 'text'
  && i.alpha * i.color.alpha > 0 && i.sizePx > 0 && clean(i.text) === clean(words(key)));
const cards = (page: Composed) => page.controls.filter(c => !c.unseen && c.id.startsWith('card:'));
const tools = (page: Composed) => page.controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_'));
type Input = ReturnType<Parameters<typeof filigree>[1]['command']>;
beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
});

function ride() {
  const core = createCore({ seed: SEED, handMoment: true, deviceReduceMotion: false,
    window: { name: null, width: 1024, height: 768, deviceScale: 1, touch: true,
      insets: { left: 0, top: 0, right: 0, bottom: 0 } },
    forms: (f, n) => forms.state(f, n) });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const touch = tabletTouch(core, pointer(1), null, null, core.layout().safe);
  expect(touch).not.toBeNull();
  const input: Input = { lastDevice: 'pointer', fingerLast: true, mixed: false, rest: null, taps: new TapWatch(), touch };
  let page: Composed | null = null, frame: HandFrame | null = null;
  const route = tabletRoute(core, () => ({ page, frame, stale: false, input }));
  core.act('menu.title.ride');
  stepTo(core, id);
  const state = core.state()!, hand = state.run.overlay, layout = core.layout();
  if (hand?.kind !== 'hand') throw new Error('No earned deal');
  const get = (screen: string, m: string) => forms.get(screen, m, family, pct);
  const sibling = (m: string) => get(id, m);
  const source = sibling(formMoment(id, core.screen().moment!, family, pct))!;
  expect(source).toBe(loadedLayout(id, moment, family, pct));
  expect([state.clock.tick, state.run.gateTick, hand.inputFrom, hand.handNo, hand.level, hand.op,
    core.ui().lesson?.device, core.ui().handMode, layout.family, layout.pxPerUnit])
    .toEqual([621, 621, 641, 1, 2, 1, 'touch', 'pick', family, 1]);
  expect(hand.cards.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const options: ComposeOptions = { overScene: true, nameOf, words, scroll: {}, shut: core.shut,
    deviceScale: core.window().deviceScale, cut: p => !!COMMITTED.parts[p],
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h), well: (p, r) => wellOf(COMMITTED, p, r) };
  function select(file = source, command = () => input) {
    const facts = core.ui(), view = core.view(), flashing = core.flashing(), screen = core.screen();
    const room = roomUnderBanner(id, file, screen.moment, core.banner(), sibling);
    const normal = bound(id, room.file, state, facts, true, room.sibling, view, flashing, 'presenter', true, () => {});
    const ordinary = overRide(underBanner(id, core.saveStands(), normal, get)!);
    const draw = { core, room, state, facts, view, flashing, command, page, frame };
    const key = (f: LayoutFile) => JSON.stringify([screen, false, layout, pct, {}, core.saveStands(), f.elements]);
    const choice = filigree(ordinary, draw, key, options);
    return { ordinary, choice };
  }
  function present() {
    const { ordinary, choice } = select();
    const laid = choice.fitted?.laid ?? choice.ordinary;
    const seal = choice.fitted?.seal ?? core.prepareHand(source, laid);
    const picture = compose(laid, layout, options);
    page = picture;
    frame = seal?.(picture) ?? null;
    expect(frame?.current(source, picture)).toBe(true);
    const before = core.handSubmittedPair(), sent: Composed[] = [];
    route.submit(frame!, picture, {
      visible: () => core.layout() === layout && core.screen().id === id && page === picture
        && !core.halted() && !core.holding() && !core.banner() && !core.ui().controllerLost,
      render(p) { expect(core.handSubmittedPair()).toBe(before); sent.push(p); return p; },
    });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toBe(picture);
    return { laid, picture, ordinary, fitted: !!choice.fitted, before };
  }
  return { core, state, hand, source, select, present, route, input };
}

it('keeps one fitted New and the destination face through the earned tablet rise and first open gate', () => {
  const { core, state, hand, present, source, route, input } = ride();
  const offers = captureHandFaces(state), untouched = JSON.stringify([hand, state.charges, state.build, source]);
  const steps = ticksOf(settingNumber('level_up_input_opens_s'));
  const frames = [];
  for (let n = 0; n < steps; n++) {
    const m = structuredClone(core.ui().handMoment!);
    expect([m.name, m.step, m.steps]).toEqual(['entrance', n, steps]);
    const shot = present();
    expect([shot.fitted, shot.before, core.handSubmittedPair()]).toEqual([false, false, false]);
    expect(ink(shot.picture, FIRST_CARD)).toHaveLength(1);
    expect(ink(shot.picture, CARD_TOOLS)).toHaveLength(0);
    const faces = cards(shot.picture);
    expect(faces.map(c => c.id)).toEqual(m.parts.cards.flatMap((c, i) => c.light * c.rise > 0 ? ['card:' + i] : []));
    for (const target of [...faces, ...tools(shot.picture)]) expect(core.handRest(target)).toBe(false);
    expect(tools(shot.picture)).toHaveLength(m.parts.tools > 0 ? 4 : 0);
    frames.push({ ...shot, m, gate: state.run.gateTick });
    core.step();
  }
  expect([frames[0].gate, frames[30].gate, frames[47].gate, state.run.gateTick, core.ui().handMoment?.name])
    .toEqual([621, 624, 641, 642, 'rest']);
  const end = present();
  expect([end.before, end.fitted, core.handSubmittedPair()]).toEqual([false, true, true]);
  expect(ink(end.picture, CARD_TOOLS)).toHaveLength(1);
  expect(ink(end.picture, FIRST_CARD)).toHaveLength(1);
  const final = cards(end.picture), buttons = tools(end.picture);
  expect(final).toHaveLength(3);
  expect(buttons).toHaveLength(4);
  expect(final[0].drawn.x).toBeCloseTo(core.layout().widthPx - final[2].drawn.x - final[2].drawn.width);
  expect([...final, ...buttons].every(c => c.enabled)).toBe(true);
  const changes = new Map<string, number[]>(), moved = new Set<string>();
  const record = (name: string, n: number) => changes.set(name, [...(changes.get(name) ?? []), n]);
  const snapshot = (f: LayoutFile, name: string) => f.elements.find(e => e.name === name)!;
  const slots = (p: Composed) => p.items.flatMap(i => i.kind !== 'text' && i.piece?.part === SLOT_PART && i.alpha > 0 ? [i.rect] : []);
  expect(slots(end.picture)).toHaveLength(12);
  for (const [n, { picture, laid, m }] of [...frames, { ...end, m: core.ui().handMoment! }].entries()) {
    const faces = cards(picture), labels = ink(picture, tag);
    if (labels.length !== faces.length) record('New labels: ' + labels.length + ' on ' + faces.length + ' faces', n);
    if (JSON.stringify(slots(picture)) !== JSON.stringify(slots(end.picture))) record('equipment', n);
    for (const [i, face] of faces.entries()) {
      const a = face.drawn, b = final[i].drawn, share = m.parts.cards[i];
      const rim = labels.filter(v => v.rect.x >= a.x && v.rect.x + v.rect.width <= a.x + a.width
        && v.rect.y < a.y && v.rect.y + v.rect.height > a.y && !v.clip && v.kind === 'text' && (v.fit ?? 1) >= 1);
      if (rim.length !== 1) record('rim ' + face.id, n);
      const row = snapshot(laid, face.name), target = snapshot(end.laid, face.name);
      const keys = row.children!.filter(k => !k.hidden && k.name.startsWith('badge ') && k.text_key !== offers[i].kindKey);
      if (JSON.stringify(keys.map(k => k.text_key)) !== JSON.stringify(offers[i].badges)
          || row.children!.some(k => !k.hidden && k.text_key === rank)) record('badge/rank ' + face.id, n);
      if (!row.children!.some(k => !k.hidden && k.text_key === 'run.card.partner_evo')
          || !row.children!.some(k => !k.hidden && k.children?.some(p => p.part === 'pips'
            && p.state === 'star filled'))) record('Evo or rank pips ' + face.id, n);
      if (JSON.stringify(row.children) !== JSON.stringify(target.children)) record('face layout ' + face.id, n);
      if (a.x !== b.x || a.width !== b.width || a.height !== b.height
          || Math.abs(a.y - b.y - b.height * (1 - share.rise) ** 3 / 4) > 1e-6) record('rise ' + face.id, n);
      if (a.y > b.y && share.rise < 1) moved.add(face.id);
      if (Math.abs((row.opacity ?? 1) - share.light * (1 - (1 - share.rise) ** 3)) > 1e-6) record('light ' + face.id, n);
    }
    for (const t of tools(picture)) {
      const dest = buttons.find(b => b.id === t.id)!;
      if (JSON.stringify(t.drawn) !== JSON.stringify(dest.drawn)
          || (snapshot(laid, t.name).opacity ?? 1) !== m.parts.tools) record('tool ' + t.id, n);
    }
    const title = ink(picture, 'run.card.title');
    if (title.length !== Number(!!m.stage.words?.light) || (m.stage.words?.fall === 1 && m.stage.words.scale === 1
        && JSON.stringify(title[0]?.rect) !== JSON.stringify(ink(end.picture, 'run.card.title')[0].rect))) record('heading', n);
  }
  expect(moved.size).toBe(3);
  expect(JSON.stringify([hand, state.charges, state.build, source])).toBe(untouched);
  const down = final[0], e = pointer(2), at = { x: down.hit.x + down.hit.width / 2, y: down.hit.y + down.hit.height / 2 };
  const gate = route.down(e, at);
  const landing = gate && gate(e, at, down);
  if (!landing) throw new Error('Missing submitted landing');
  expect(core.handRest(down)).toBe(true);
  input.touch = landing.touch;
  input.rest = { pointer: e.pointerId, id: down.id, enabled: down.enabled };
  input.taps.begin({ pointer: e.pointerId, id: down.id, screen: id + '/' + moment, ...at, along: 0.5 });
  core.handRested(settingNumber('level_up_long_press_s'));
  const read = present();
  expect(read.fitted).toBe(true);
  const sheet = read.laid.elements.find(v => v.role === 'read' && v.children?.some(k => k.text_key === rank));
  expect(sheet?.children?.some(k => !k.hidden && k.text_key === rank)).toBe(true);
  expect(core.handLift()).toBe('read');
  expect(core.replay()!.inputs.some(i => i.type === 'pick')).toBe(false);
  expect(JSON.stringify([hand, state.charges, state.build, source])).toBe(untouched);
  expect(Object.fromEntries(changes), 'submitted tablet entry differs from the dealt destination').toEqual({});
});

it('declines copied forms and unproved or mixed contacts even at the last locked step', () => {
  const { core, select, input, source } = ride();
  const last = ticksOf(settingNumber('level_up_input_opens_s')) - 1;
  for (let i = 0; i < last; i++) core.step();
  expect(core.ui().handMoment?.step).toBe(last);
  for (const { ordinary, choice } of [select(structuredClone(source)), select(source, () => ({ ...input, touch: null })),
    select(source, () => ({ ...input, touch: structuredClone(input.touch) })), select(source, () => ({ ...input, mixed: true }))]) {
    expect(choice.fitted).toBeNull();
    expect(choice.ordinary).toBe(ordinary);
    expect(ordinary.elements.filter(e => e.children?.some(k => k.text_key === rank && !k.hidden))).toHaveLength(3);
  }
  expect(core.handSubmittedPair()).toBe(false);
});
