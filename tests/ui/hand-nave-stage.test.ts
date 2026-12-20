import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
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
  return input.file;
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
