import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { restData } from '../../src/app/hand-moment/data';
import { LiftChoice } from '../../src/app/lift-choice';
import { handNave } from '../../src/ui/binders/g2/hand-nave';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { wordWidth } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { unitsPerPt } from '../../src/ui/window-rule';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { bound } from '../../src/ui/bound';
import type { Line } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, frameIn } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });

type Owner = 'keys' | 'pad' | 'pointer';
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const say = (l: Line) => clean(words(l.key, l.vars));
const inside = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y &&
  r.x + r.width <= b.x + b.width && r.y + r.height <= b.y + b.height;
const readable = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;

function until(core: Core, done: () => boolean) {
  for (let i = 0; i < handLimit() && !done(); i++) core.step();
  expect(done()).toBe(true);
}

function rest(core: Core) {
  until(core, () => {
    const { run } = core.state()!;
    return run.overlay?.kind === 'hand' && run.gateTick >= run.overlay.inputFrom
      && core.ui().handMoment?.name === 'rest' && !run.frozen;
  });
}

function open() {
  const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  core.setTextSize(150);
  toHand(core);
  rest(core);
  const faces = () => captureHandFaces(core.state()!);
  const offer = () => faces().findIndex(f => f.mount && f.partner);
  // Only actual deals. A reroll, if required, belongs to setup, never the read.
  while (offer() < 0 && core.state()!.charges.reroll > 0) {
    const n = core.state()!.charges.reroll;
    expect(core.act('run.card.tool_reroll')).toBe('input');
    until(core, () => core.state()!.charges.reroll < n);
    rest(core);
  }
  const slot = offer();
  expect(slot).toBeGreaterThanOrEqual(0);
  return { core, slot, face: faces()[slot]!, focus: new Focus() };
}

function carried(core: Core) {
  const screen = core.screen(), layout = core.layout();
  const scale = textScales().find(s => s * 100 === core.store.textSizePct())!;
  const sibling = (moment: string) => layoutFile(screen.id, moment, layout.family, scale);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, core.banner(), sibling);
  const ui = core.ui(), state = core.state()!;
  const file = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, core.view(), core.flashing());
  const options: ComposeOptions = { words, nameOf, overScene: true, deviceScale: core.window().deviceScale,
    shut: core.shut, scroll: {}, iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h) };
  return { screen, layout, file, source: room.file, state, ui, options, page: compose(file, layout, options) };
}

type Input = ReturnType<typeof carried> & { owner: Owner; ring: string | null; pressed: boolean };
function readCard(input: Input): LayoutFile {
  return handNave(input) ?? input.file;
}

function tell(core: Core, focus: Focus, page: Composed) {
  const ring = focus.peek(core.screen(), page.controls);
  core.handFocus(page.controls.find(c => c.id === ring) ?? null);
  return ring;
}

function walk(core: Core, focus: Focus, owner: 'keys' | 'pad', slot: number) {
  core.setRideDevice(owner === 'keys' ? 'keys' : 'controller');
  const { page } = carried(core);
  const reader = new PadReader();
  const pad = (down: boolean) => reader.read({ connected: true, axes: [],
    buttons: Array.from({ length: PAD.right + 1 }, (_, i) => ({ pressed: down && i === PAD.right })) }, false, false);
  focus.on(core.screen(), page.controls);
  for (let i = 0; i < page.controls.length; i++) {
    const next = owner === 'keys' ? keyIntent('ArrowRight', 'hand') : pad(true).intents[0];
    if (owner === 'pad') pad(false);
    expect(next?.kind).toBe('focus');
    takeIntent(core, focus, page.controls, next!);
    if (tell(core, focus, page) === 'card:' + slot) break;
  }
  const other = page.controls.find(c => c.id === 'card:' + ((slot + 1) % 3))!;
  // Passive mouse movement tells restOn, not a pointer press or a new owner.
  core.restOn(other.id, 'mouse');
  const ring = tell(core, focus, page);
  expect(ring).toBe('card:' + slot);
  expect(core.ui().handFocus).toEqual({ card: slot });
  return { ...carried(core), owner, ring, pressed: false };
}

function draw(core: Core, input: Input) {
  const { source, file, state, ui, screen, layout, options } = input;
  const snapshot = () => JSON.stringify([source, file, state, ui, layout, input.page, core.replay()?.inputs]);
  const before = snapshot();
  const laid = readCard(input);
  expect(snapshot() === before).toBe(true);
  const key = JSON.stringify([screen, false, layout, core.store.textSizePct(), {}, core.saveStands(), laid.elements]);
  const seal = core.prepareHand(source, laid);
  const page = compose(laid, layout, options);
  expect(page.controls).toEqual(input.page.controls);
  // No new kit or art dependencies. The private browser readiness gate is not simulated here.
  const kit = (p: Composed) => p.items.map(i => i.kind === 'text' ? i.icon?.piece : i.piece ?? i.art).filter(Boolean);
  expect(kit(page)).toEqual(kit(input.page));
  const frame = seal?.(page);
  const shown: Composed[] = [];
  const render = (p: Composed) => { shown.push(p); return p; };
  if (frame) frame.submit(page, { visible: () => true, render });
  else render(page);
  expect(shown[0]).toBe(page);
  return { laid, page, key, frame };
}

it('The key and pad ring show the offered stage and benefit inside the card before choosing', () => {
  const { core, slot, face, focus } = open();
  const state = core.state()!;
  const spend = () => JSON.stringify([state.run.overlay, state.build, state.charges, state.xp, core.replay()!.inputs, core.ui().lessonsSeen]);
  const before = spend();
  const failures = [];
  for (const owner of ['keys', 'pad'] as const) {
    const input = walk(core, focus, owner, slot);
    const { laid, page } = draw(core, input);
    const rows = handCards(laid.elements), original = handCards(input.file.elements);
    expect(rows).toHaveLength(3);
    expect(rows.filter((_, i) => i !== slot)).toEqual(original.filter((_, i) => i !== slot));
    const card = rows[slot]!;
    const target = page.controls.find(c => c.id === input.ring)!;
    expect(target.enabled).toBe(true);
    expect(target.name).toBe('card ' + face.card.item);
    const said = page.items.filter(readable).filter(i => inside(i.rect, target.drawn)).map(i => clean(i.text));
    const m = face.mount!;
    const due = [...face.body, m.gains, m.stageWord, m.benefit, face.partner!].map(say);
    const absent = due.filter(s => said.filter(t => t === s).length !== 1);
    if (absent.length) failures.push({ owner, absent, said, box: card.box,
      band: frameIn(COMMITTED, card.part!, card.slice_pt)?.band,
      hosts: card.children?.filter(e => !e.hidden).map(e => [e.name, e.box, e.size, saidBy(e)].join(' / ')) });
    expect(spend() === before).toBe(true);
  }
  expect(failures, 'Visible pre-pick words on the owned card').toEqual([]);
});

it('The complete effect and mount fit the frame with the original horse and partner icons', () => {
  const { core, slot, face, focus } = open();
  const input = walk(core, focus, 'keys', slot);
  const { laid, page } = draw(core, input);
  const row = handCards(laid.elements)[slot]!, old = handCards(input.file.elements)[slot]!;
  expect(laid.elements.filter(e => e !== row)).toEqual(input.file.elements.filter(e => e !== old));
  expect(row.box).toEqual(old.box);
  const band = frameIn(COMMITTED, row.part!, row.slice_pt)!.band;
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(laid.shape);
  const guard = band + gap;
  const kids = row.children!;
  const m = face.mount!;
  const lower = [...face.body, m.stageWord, m.gains, m.benefit, face.partner!];
  const target = page.controls.find(c => c.id === input.ring)!;
  const drawn = page.items.filter(readable).filter(i => inside(i.rect, target.drawn));
  expect(kids).toHaveLength(old.children!.length + 2);
  for (const prior of old.children!) {
    const now = kids.find(k => k.name === prior.name)!;
    expect({ ...now, box: prior.box, lines: prior.lines }).toEqual({ ...prior, lines: prior.lines });
    if (prior.name.startsWith('key cap ') || prior.name.startsWith('badge ') || prior.name.endsWith(' art')) {
      expect(now).toEqual(prior);
    }
  }
  const oldGain = old.children!.find(k => k.text_key === m.gains.key)!;
  const rule = kids.find(k => k.name.endsWith(' rule') && !k.name.endsWith(' foot rule'))!;
  let bottom = rule.box![1]! + rule.box![3]!;
  for (const line of lower) {
    const el = kids.find(k => k.text_key === line.key && clean(saidBy(k)) === say(line))!;
    const item = drawn.find(i => clean(i.text) === say(line))!;
    const [x, y, w, h] = el.box!;
    expect(x).toBeGreaterThanOrEqual(guard);
    expect(y! - bottom).toBeGreaterThanOrEqual(gap - 1e-6);
    expect(x! + w!).toBeLessThanOrEqual(row.box![2]! - guard);
    bottom = y! + h!;
    expect(bottom).toBeLessThanOrEqual(row.box![3]! - guard);
    expect(item.sizePx).toBeCloseTo(sizeAt(oldGain, input.file) * input.layout.pxPerUnit);
    expect(item.told?.length).toBe(el.lines);
    expect(item.lines * item.sizePx * item.lineHeight).toBeLessThanOrEqual(item.rect.height + 1e-6);
    const taken = item.icon ? (iconWidth(COMMITTED, item.icon.piece, item.icon.h) + item.icon.gap) / input.layout.pxPerUnit : 0;
    for (const text of item.told!) expect(wordWidth(el, laid, text)).toBeLessThanOrEqual(w! - taken + 1e-6);
    expect(item.fit ?? 1).toBe(1);
  }
  const evo = kids.find(k => k.text_key === face.partner!.key)!.box!;
  const art = kids.find(k => !k.hidden && / foot \d+ picture \d+$/.test(k.name))!.box!;
  expect(art[0]! + art[2]! + gap).toBeLessThanOrEqual(evo[0]!);
  expect(art[1]! + art[3]! / 2).toBeCloseTo(evo[1]! + evo[3]! / 2);
  expect(drawn.find(i => clean(i.text) === say(m.gains))?.icon).toBeDefined();
});

it('Walking the ring restores the old choice and a pointer or no focus restores the whole carried hand', () => {
  const { core, slot, focus } = open();
  const start = walk(core, focus, 'keys', slot);
  const reading = draw(core, start);
  expect(reading.laid).not.toBe(start.file);
  for (const other of [1, 2].map(i => (i + slot) % 3)) {
    const next = walk(core, focus, 'pad', other);
    const view = draw(core, next);
    expect(handCards(view.laid.elements)[slot]).toEqual(handCards(next.file.elements)[slot]);
    expect(view.key).not.toBe(reading.key);
  }
  const held = walk(core, focus, 'keys', slot);
  core.handFocus(held.page.controls.find(c => c.id === held.ring)!);
  const mouse = { ...carried(core), owner: 'pointer' as const, pressed: false, ring: held.ring };
  expect(draw(core, mouse).laid).toBe(mouse.file);
  core.handFocus(null);
  const none = { ...held, ...carried(core) };
  expect(draw(core, none).laid).toBe(none.file);
  expect(handNave({ ...held, ring: null })).toBeNull();
  const tool = held.page.controls.find(c => c.id.startsWith('run.card.tool_'))!;
  core.handFocus(tool);
  expect(handNave({ ...held, ...carried(core), ring: tool.id })).toBeNull();
});

it('Stale text and controls or a missing or narrow host cannot leave a partial preview', () => {
  const { core, slot, face, focus } = open();
  const actual = walk(core, focus, 'pad', slot);
  const preview = handNave(actual)!;
  expect(preview).not.toBeNull();
  expect(handNave({ ...actual, file: preview })).toBeNull();
  expect(handNave({ ...actual, page: null })).toBeNull();
  expect(handNave({ ...actual, state: null })).toBeNull();
  expect(handNave({ ...actual, file: actual.source })).toBeNull();
  expect(handNave({ ...actual, ring: 'card:' + ((slot + 1) % 3) })).toBeNull();
  // Adversarial copies only. They are never submitted or used to earn a hand.
  for (const broken of ['wrong partner', 'stale gain', 'missing icon', 'narrow', 'blank cap', 'disabled']) {
    const file = structuredClone(actual.file);
    const kids = handCards(file.elements)[slot]!.children!;
    const page = structuredClone(actual.page);
    const gain = kids.find(k => k.text_key === face.mount!.gains.key)!;
    if (broken === 'wrong partner') kids.find(k => k.text_key === face.partner!.key)!.text = nameOf(face.card.item!);
    if (broken === 'stale gain') gain.vars = { stage: nameOf(face.card.item!) };
    if (broken === 'missing icon') delete gain.icon;
    if (broken === 'narrow') gain.box![2] = gain.icon_h!;
    if (broken === 'blank cap') kids.find(k => k.name.startsWith('key cap '))!.hidden = true;
    if (broken === 'disabled') page.controls.find(c => c.id === actual.ring)!.enabled = false;
    const copy = structuredClone(file);
    expect(handNave({ ...actual, file, page }), broken).toBeNull();
    expect(file).toEqual(copy);
  }
});

it('A cancelled contact and a long read never buy the highlighted mount and a fresh tap still works', () => {
  const { core, slot, focus, face } = open();
  const input = walk(core, focus, 'keys', slot);
  draw(core, input);
  const target = input.page.controls.find(c => c.id === input.ring)!;
  const before = () => JSON.stringify([core.state()!.build, core.state()!.charges, core.state()!.run.overlay, core.replay()!.inputs]);
  const snapshot = before();
  expect(core.handRest(target)).toBe(true);
  core.handCancel();
  expect(core.handLift()).toBe('none');
  expect(core.handRest(target)).toBe(true);
  core.handRested(restData().longPressS);
  expect(core.ui().handDetail).toEqual({ card: slot });
  core.handFocus(null);
  const contact = { ...input, ...carried(core), owner: 'pointer' as const, ring: null, pressed: true };
  expect(readCard(contact)).toBe(contact.file);
  expect(core.handLift()).toBe('read');
  expect(before()).toBe(snapshot);
  expect(core.handRest(target)).toBe(true);
  expect(core.handLift()).toBe('tap');
  expect(core.act(target.id)).toBe('input');
  const m = face.mount!;
  until(core, () => core.state()!.build.mutation[m.element] === m.stage);
  expect(core.state()!.build.weapons.some(w => w.item === face.card.item)).toBe(true);
});

it('Only the original confirm lift can grant the previewed benefit and no absent lesson earns credit', () => {
  const { core, slot, focus, face } = open();
  const input = walk(core, focus, 'keys', slot);
  const preview = draw(core, input);
  const hand = core.state()!.run.overlay!;
  if (hand.kind !== 'hand') throw new Error('No standing hand');
  const stamp = [input.screen.id, input.screen.moment, hand.handNo].join('/');
  const held = new LiftChoice();
  const key = 'Enter';
  expect(keyIntent(key, 'hand')?.kind).toBe('confirm');
  const before = core.replay()!.inputs.length;
  held.press(key, input.ring!, stamp);
  const pressed = { ...input, ...carried(core), pressed: held.holds(key) };
  expect(readCard(pressed)).toBe(pressed.file);
  held.drop(key);
  expect(held.lift(key, stamp)).toBeNull();
  expect(core.replay()!.inputs.length).toBe(before);
  const target = preview.page.controls.find(c => c.id === focus.peek(core.screen(), preview.page.controls))!;
  held.press(key, target.id, stamp);
  const pick = held.lift(key, stamp)!;
  expect(pick).toBe(input.ring);
  expect(held.lift(key, stamp)).toBeNull();
  focus.press(core.screen(), pick);
  expect(core.act(pick)).toBe('input');
  until(core, () => core.state()!.run.overlay !== hand);
  const m = face.mount!;
  expect(core.state()!.build.mutation[m.element]).toBe(m.stage);
  for (const lesson of [FIRST_CARD, CARD_TOOLS]) {
    const visible = preview.page.items.filter(readable).some(i => clean(i.text) === clean(words(lesson)));
    if (!visible) expect(core.ui().lessonsSeen ?? []).not.toContain(lesson);
  }
});

it('A lost controller or a pause cannot use a previously written offer', () => {
  const { core, slot, focus } = open();
  const input = walk(core, focus, 'pad', slot);
  draw(core, input);
  const snapshot = structuredClone([input.state.run.overlay, input.state.charges]);
  core.setControllerLost(true);
  expect(core.ui().controllerLost).toBe(true);
  expect(handNave({ ...input, ui: core.ui() })).toBeNull();
  expect(core.act('run.ctrl.lost_resume')).toBe('screen');
  expect(core.act('pause')).not.toBe('none');
  core.step();
  expect(core.state()!.run.pause).not.toBeNull();
  expect(handNave({ ...input, ui: core.ui(), state: core.state() })).toBeNull();
  expect([core.state()!.run.overlay, core.state()!.charges]).toEqual(snapshot);
});

it('Banish targeting retains the ordinary card face and does not spend a charge', () => {
  const { core, slot, focus } = open();
  const input = walk(core, focus, 'keys', slot);
  const before = structuredClone([input.state.charges, input.state.run.overlay]);
  const banish = input.page.controls.find(c => c.id === 'run.card.tool_banish')!;
  expect(banish.enabled).toBe(true);
  expect(core.act(banish.id)).toBe('screen');
  const armed = { ...input, ...carried(core) };
  expect(armed.ui.handMode).toBe('banish');
  expect(readCard(armed)).toBe(armed.file);
  expect(core.act(banish.id)).toBe('screen');
  expect(core.ui().handMode).toBe('pick');
  expect([core.state()!.charges, core.state()!.run.overlay]).toEqual(before);
});

it('A changed window rejects the stale drawn ring and smaller text uses the carried path', () => {
  const { core, slot, focus } = open();
  const old = walk(core, focus, 'keys', slot);
  const visible = draw(core, old);
  const wide = windowOf('wide');
  core.setWindow({ ...wide, width: wide.width + 2 * wide.deviceScale });
  until(core, () => core.layout() !== old.layout && !core.state()!.run.frozen);
  rest(core);
  if (visible.frame) expect(visible.frame.current(old.source, visible.page)).toBe(false);
  const next = walk(core, focus, 'keys', slot);
  expect(handNave({ ...next, page: old.page })).toBeNull();
  expect(handNave(next)).not.toBeNull();
  for (const pct of [125, 100]) {
    core.setTextSize(pct);
    const smaller = { ...next, ...carried(core) };
    expect(smaller.file.text_scale).toBe(pct / 100);
    expect(readCard(smaller)).toBe(smaller.file);
  }
});
