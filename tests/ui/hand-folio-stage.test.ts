import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { ringOn } from '../../src/app/focus-ring';
import { handLantern, type LanternPage } from '../../src/app/hand-lantern';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { LiftChoice } from '../../src/app/lift-choice';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { FIRST } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { widths, wordWidth } from '../../src/ui/own-words';
import { ascentOf, capsOf, hangOf, inkRow, lineBase } from '../../src/ui/strip-words';
import { sizeAt } from '../../src/ui/text-size';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });

type Text = Extract<Item, { kind: 'text' }>;
type Owner = 'pointer' | 'keys' | 'pad';
const foot = (r: Rect) => r.y + r.height;
const inside = (r: Rect, box: Rect) => r.x >= box.x && r.y >= box.y &&
  r.x + r.width <= box.x + box.width && foot(r) <= foot(box);
const visible = (i: Item): i is Text => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const targets = (p: Composed) => p.controls.map(c => [c.id, c.name, c.drawn, c.hit, c.enabled]);

// These are conservative face metrics, not a screenshot. The cap-centred
// single row and the baseline-snapped line block have different origins.
function ink(i: Text) {
  const lines = i.told ?? [i.text], pitch = i.sizePx * Math.max(1, i.lineHeight);
  const rise = ascentOf(i.sizePx, i.weight), caps = capsOf(i.sizePx, i.weight);
  expect(rise).not.toBeNull();
  expect(caps).not.toBeNull();
  expect(i.valign).toBe('middle');
  const rect = { ...i.rect, height: i.rect.height - pitch * (lines.length - 1) };
  const first = i.caps && lines.length === 1 ? inkRow(rect, caps!, 0, 1) - (i.lift ?? 0)
    : lineBase({ ...i, rect }, 1);
  expect(first).not.toBeNull();
  return lines.map((text, n) => {
    const base = first! + pitch * n;
    return { text, base, top: base - rise!, bottom: base + (hangOf(text, i.sizePx, i.weight) ?? 0) };
  });
}

function ride(scale: number) {
  const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  core.setTextSize(scale * 100);
  toHand(core);
  for (let n = 0; n < handLimit() && (core.state()!.run.frozen || core.ui().handMoment?.name !== 'rest'); n++) core.step();
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected an earned first hand');
  expect(core.ui().handMoment?.name).toBe('rest');
  expect(hand.handNo).toBe(FIRST);
  expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  const faces = captureHandFaces(state);
  expect(faces.map(f => f.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const heart = faces[2]!, body = heart.body.map(l => words(l.key, l.vars));
  expect(body).toHaveLength(3);
  expect(body.slice(0, 2)).toEqual(['More health, and you heal slowly.', 'Max health +10%']);
  const screen = core.screen(), layout = core.layout();
  const sibling = (m: string) => layoutFile(screen.id, m, layout.family, scale);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, core.banner(), sibling);
  const source = room.file, original = JSON.stringify(source);
  const sample = handCards(source.elements)[2]!.children!.find(e => e.name.endsWith(' description'))!;
  const options: ComposeOptions = { words, nameOf, overScene: true, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: part => COMMITTED.parts[part] !== undefined,
    well: (part, r) => wellOf(COMMITTED, part, r), iconWidth: (part, h) => iconWidth(COMMITTED, part, h) };
  const focus = new Focus(), lifts = new LiftChoice(), reader = new PadReader();
  let previous: LanternPage | null = null;
  let controls: Composed['controls'] = [];
  const account = () => JSON.stringify([hand, state.build, state.charges, core.replay()?.inputs]);
  const initial = account();
  function draw(owner: Owner) {
    const ui = core.ui();
    const inputs = () => JSON.stringify([state, ui, source, layout, controls, focus]);
    const saved = inputs();
    const file = bound(screen.id, source, state, ui, !core.fixed(), room.sibling, core.view(), core.flashing());
    const ordinary = compose(structuredClone(file), layout, options);
    const before = JSON.stringify(file);
    const view = handLantern({ core, source, file, focus, lastDevice: owner, controls, lifts, contact: null, previous });
    expect(inputs() === saved && JSON.stringify(file) === before).toBe(true);
    if (owner === 'pointer' || scale !== textScales().at(-1)) expect(view.laid).toBe(file);
    const key = JSON.stringify([screen, false, layout, core.store.textSizePct(), {}, core.saveStands(), view.laid.elements]);
    const seal = core.prepareHand(source, view.laid);
    const page = compose(view.laid, layout, options);
    expect(targets(page)).toEqual(targets(ordinary));
    const frame = seal?.(page), accept = view.seal?.(page);
    const shown: Composed[] = [];
    const render = (p: Composed) => { shown.push(p); return p; };
    const live = () => core.layout() === layout && core.screen().id === screen.id &&
      !core.fading() && !core.ui().controllerLost && !core.halted();
    if (frame) frame.submit(page, { visible: live, render }); else render(page);
    expect(shown).toHaveLength(1);
    expect(shown[0]).toBe(page);
    previous = live() ? accept?.(shown[0]!) ?? null : null;
    controls = page.controls;
    focus.sees(screen);
    const id = owner === 'pointer' ? null : focus.on(screen, controls);
    expect(account()).toBe(initial);
    expect(JSON.stringify(source) === original).toBe(true);
    return { page, ordinary, key, id, previous, accept };
  }
  function walk(owner: 'keys' | 'pad', at: number) {
    core.setRideDevice(owner === 'keys' ? 'keys' : 'controller');
    const pad = (right: boolean) => reader.read({ connected: true, axes: [],
      buttons: Array.from({ length: PAD.right + 1 }, (_, n) => ({ pressed: right && n === PAD.right })) },
    false, false, core.bindings());
    for (let n = 0; n < controls.length; n++) {
      const next = owner === 'keys' ? keyIntent('ArrowRight', 'hand', false, core.bindings()) : pad(true).intents[0];
      if (owner === 'pad') pad(false);
      expect(next?.kind).toBe('focus');
      takeIntent(core, focus, controls, next!);
      const id = focus.peek(screen, controls);
      core.handFocus(controls.find(c => c.id === id) ?? null);
      const shot = draw(owner);
      expect(shot.id).toBe(id);
      if (id === 'card:' + at) {
        expect(ringOn(controls.find(c => c.id === id), layout.pxPerUnit)).not.toBeNull();
        return shot;
      }
    }
    throw new Error('No focus stop for the earned choice');
  }
  function measure(page: Composed) {
    const cards = page.controls.filter(c => c.id.startsWith('card:'));
    expect(cards).toHaveLength(3);
    const card = cards.find(c => c.id === 'card:2')!;
    expect(card.name).toBe('card ' + heart.card.item);
    const labels = page.items.filter(visible).filter(i => inside(i.rect, card.drawn));
    const rows = body.map(s => {
      const hits = labels.filter(i => i.text === s);
      expect(hits).toHaveLength(1);
      const i = hits[0]!;
      expect(i.fit ?? 1).toBe(1);
      expect(i.sizePx).toBe(sizeAt(sample, source) * layout.pxPerUnit);
      expect(!i.clip || inside(i.rect, i.clip)).toBe(true);
      const lines = ink(i);
      expect(plain(lines.map(l => l.text).join(' '))).toBe(plain(s));
      expect(lines.length).toBeLessThanOrEqual(i.lines);
      for (const line of lines) {
        expect((wordWidth(sample, source, line.text) ?? Infinity) * layout.pxPerUnit).toBeLessThanOrEqual(i.rect.width);
        const limit = scale === textScales().at(-1) ? i.rect : card.drawn;
        expect(line.top).toBeGreaterThanOrEqual(Math.max(limit.y, i.clip?.y ?? -Infinity));
        expect(line.bottom).toBeLessThanOrEqual(Math.min(foot(limit), i.clip ? foot(i.clip) : Infinity));
      }
      return { text: i.text, rect: i.rect, size: i.sizePx, lines };
    });
    const all = rows.flatMap(r => r.lines);
    const inkGaps = all.slice(1).map((l, n) => l.top - all[n]!.bottom);
    expect(Math.min(...inkGaps)).toBeGreaterThan(0);
    const gaps = rows.slice(1).map((r, n) => r.rect.y - foot(rows[n]!.rect));
    return { rows, inkGaps, gaps };
  }
  return { core, draw, walk, measure, faces, lifts, screen, hand };
}

it('Keeps the full first relic and its normal fallback at the smaller wide text settings', () => {
  for (const scale of textScales().slice(0, -1)) {
    const { draw, measure } = ride(scale);
    const shown = draw('pointer');
    expect(shown.previous).toBeNull();
    expect(shown.page.items).toEqual(shown.ordinary.items);
    const reading = measure(shown.page);
    expect(Math.min(...reading.gaps)).toBeGreaterThanOrEqual(0);
  }
});

it('Separates the first wide relic description and both stats through keyboard and controller focus', () => {
  const { core, draw, walk, measure, faces, lifts, screen, hand } = ride(textScales().at(-1)!);
  const first = draw('pointer'), regular = measure(first.page);
  expect(first.previous).not.toBeNull();
  expect(regular.rows[0]!.lines).toHaveLength(2);
  const slot = faces.findIndex(f => f.mount && f.partner);
  expect(slot).toBeGreaterThanOrEqual(0);
  const mount = faces[slot]!.mount!;
  const scans = [regular];
  for (const device of ['keys', 'pad'] as const) {
    if (device === 'pad') core.setAttached({ controller: true });
    const reading = walk(device, slot);
    expect(reading.previous).not.toBeNull();
    expect(targets(reading.page)).toEqual(targets(first.page));
    const benefit = words(mount.benefit.key, mount.benefit.vars);
    expect(reading.page.items.filter(visible).map(t => plain(t.text))).toContain(plain(benefit));
    const compared = measure(reading.page);
    expect(compared).toEqual(regular);
    scans.push(compared);
    const key = [screen.id, screen.moment, hand.handNo].join('/');
    lifts.press('Space', reading.id!, key);
    const waiting = draw(device);
    expect(waiting.page.items).toEqual(waiting.ordinary.items);
    expect(lifts.lift('Space', key)).toBe(reading.id);
    const focused = walk(device, 2);
    expect(focused.id).toBe('card:2');
    expect(targets(focused.page)).toEqual(targets(first.page));
    scans.push(measure(focused.page));
    expect(focused.accept?.(null)).toBeNull();
  }
  console.info('Folio', JSON.stringify({ regular, gaps: scans.map(s => s.gaps), targets: targets(first.page),
    labels: first.page.items.filter(visible).map(i => [i.text, i.rect, i.sizePx]),
    art: first.page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art ? [[i.art, i.rect]] : []) }));
  const layout = core.layout();
  core.setWindow(windowOf('wide'));
  for (let n = 0; n < handLimit() && (core.layout() === layout || core.state()!.run.frozen); n++) core.step();
  expect(core.layout()).not.toBe(layout);
  expect(first.accept?.(first.page)).toBeNull();
  // Distinct allocations, not just nonintersecting glyphs. At rest the
  // entire detail of this comparison card must still have its own room.
  expect(Math.min(...scans.flatMap(s => s.gaps)), 'Clear space between composed relic rows').toBeGreaterThan(0);
});
