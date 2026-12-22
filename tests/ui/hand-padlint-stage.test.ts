// Held PC 150. From a live first deal; neither the hand nor the seen list is supplied.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { ridePictures } from '../../src/app/ride-list';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { capCode, ownKeys } from '../../src/app/inputs/keyboard';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { formsOf } from '../../src/app/forms';
import { handSignet, type SignetInput } from '../../src/app/hand-signet';
import { handQuay } from '../../src/app/hand-quay';
import { fixedPlaces, ownButtons, PAD, PAD_SOURCES, PadReader, padPlace, padSource, promptsFamily } from '../../src/app/inputs/gamepad';
import { handPressKey } from '../../src/app/hand-baton';
import { LiftChoice } from '../../src/app/lift-choice';
import { handPadlint, padlintPresent } from '../../src/ui/binders/g2/hand-padlint';
import styles from '../../src/data/ui/styles.json';
import { promptsOn, rowsOn } from '../../src/ui/binders/remap_keys';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { itemOf } from '../../src/ui/item-art';
import { addressOf, COMMITTED, heldIn, clearOf, lay, wellOf, codeOf, fillUnder, rampBands,
  floorOf, rimOf, rowOf, wellShape, type Piece } from '../../src/ui/kit-register';
import { wholeBox } from '../../src/ui/whole-px';
import { seatOf } from '../../src/ui/seat';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, saidBy } from '../../src/ui/own-words';
import { paintedClear, wordInk } from '../../src/ui/strip-words';
import { unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, stepTo, windowOf } from '../app/helpers';

type Text = Extract<Item, { kind: 'text' }>;
const visible = (item: Item): item is Text => item.kind === 'text' && item.alpha > 0 && item.color.alpha > 0;
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const foot = (r: Rect) => r.y + r.height;
const inside = (r: Rect, b: Rect) => r.x >= b.x - .001 && r.y >= b.y - .001
  && r.x + r.width <= b.x + b.width + .001 && foot(r) <= foot(b) + .001;
const apart = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x || foot(a) <= b.y || foot(b) <= a.y;


let asks = 0, heldAt = 0;
const forms = formsOf({ asked: () => { asks++; } });
beforeAll(async () => {
  await forms.hold('computer', 150, true);
  expect(forms.state('computer', 150)).toBe('held');
  heldAt = asks;
});
function settle(c: Core) {
  for (let n = 0; n < handLimit(); n++) {
    const { overlay, gateTick, frozen } = c.state()!.run;
    if (!frozen && overlay?.kind === 'hand' && gateTick >= overlay.inputFrom && c.ui().handMoment?.name === 'rest') return;
    c.step();
  }
  throw new Error('No settled hand');
}

type Device = SignetInput['lastDevice'];
type Contact = Parameters<typeof handQuay>[0]['contact'];
function evidence(c: Core, by: Device): SignetInput {
  const bindings = c.bindings();
  const family = bindings.prompts;
  const suffix = family === promptsFamily('auto') ? '' : '_' + family;
  const template = family ? loadedLayout('remap_keys', 'controller_caps' + suffix, c.layout().family, c.store.textSizePct()) : null;
  expect(template && promptsOn(template.elements)).toBe(family);
  return { lastDevice: by, fingerLast: by === 'pointer', bindings, template };
}

function bind(core: Core, contact: Contact = null) {
  const screen = core.screen(), state = core.state()!, ui = core.ui(), layout = core.layout();
  const view = core.view(), flashing = core.flashing(), pct = core.store.textSizePct();
  expect([layout.family, pct]).toEqual(['computer', 150]);
  const sibling = (moment: string) => loadedLayout(screen.id, moment, layout.family, pct);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const carried = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, shut: core.shut,
    deviceScale: core.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const held = forms.state(layout.family, pct) === 'held';
  return { core, screen, state, ui, layout, room, view, flashing, carried, contact, options, held };
}


function open(pad: string) {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setAttached({ keyboard: true, controller: true, pad });
  c.setTextSize(150);
  const focus = new Focus(), reader = new PadReader();
  let device: Device | null = null;
  function read(button?: number) {
    const poll = reader.read({ connected: true, axes: [], buttons: Array.from(
      { length: PAD.right + 1 }, (_, i) => ({ pressed: i === button })) }, false, tabbed(c.screen().id), c.bindings());
    if (poll.active) { device = 'pad'; c.setRideDevice('controller'); }
    return poll;
  }
  function tap(page: Composed, button: number) {
    const down = read(button);
    expect(down.active).toBe(true);
    for (const action of down.intents) takeIntent(c, focus, page.controls, action);
    expect(read().lifted).toEqual([button]);
    return down;
  }
  const menu = composed(c);
  for (let n = 0; n < menu.controls.length && focus.on(c.screen(), menu.controls) !== 'menu.title.ride'; n++) tap(menu, PAD.down);
  expect(focus.on(c.screen(), menu.controls)).toBe('menu.title.ride');
  tap(menu, fixedPlaces(c.bindings().prompts).confirm);
  stepTo(c, 'level_up');
  settle(c);
  const f = bind(c);
  function point(page: Composed) {
    const id = focus.on(c.screen(), page.controls);
    c.handFocus(page.controls.find(t => t.id === id) ?? null);
    return id;
  }
  point(compose(f.carried, f.layout, f.options));
  const press: Pick<Parameters<typeof handPadlint>[0], 'lifts' | 'down'> = { lifts: new LiftChoice(), down: null };
  return { c, focus, read, tap, point, reader, press, device: () => device };
}

function request(session: ReturnType<typeof open>, contact: Contact = null) {
  const { c, focus } = session;
  const f = bind(c, contact), source = f.room.file;
  const controls = compose(f.carried, f.layout, f.options).controls;
  const input = evidence(c, session.device()!);
  const lesson = (m: string, size = c.store.textSizePct()) => loadedLayout('teach_captions', m, f.layout.family, size);
  const first = lesson(HAND_MOMENTS.first), second = lesson(HAND_MOMENTS.second), base = lesson(HAND_MOMENTS.first, 100);
  const stamp = () => JSON.stringify([c.screen(), c.state()?.run.overlay, c.ui(), c.bindings(), c.store.textSizePct(),
    c.fixed(), c.holding(), c.halted(), c.asking(), c.refused(), c.formRefused(), c.banner(), c.fading(),
    c.saveStands(), c.flashing(), focus.peek(c.screen(), controls), session.device()]);
  const start = stamp();
  const current = () => f.state === c.state() && f.layout === c.layout() && f.ui === c.ui() && stamp() === start;
  return { ...f, source, first, second, base, controls, input, ring: focus.peek(c.screen(), controls), current,
    signed: handSignet, capCode, ownKeys, ...session.press,
    confirmSource: padSource(fixedPlaces(input.bindings.prompts).confirm),
    pending: PAD_SOURCES.filter(code => session.press.lifts.holds(code)) };
}
type Request = ReturnType<typeof request>;
function select(f: Request): LayoutFile {
  return handPadlint(f) ?? f.carried;
}

// Resolve every address, not just a part's default row. This is a proof of
// the run's register and single-picture list, not a texture or GPU receipt.
function demands(f: Request, page: Composed) {
  const run = new Set(heldIn(COMMITTED, 'run', f.layout.family, null, f.screen.id));
  const singles = new Set(ridePictures(f.state));
  const seat = seatOf(COMMITTED);
  const report: { at: number; part: string; state?: string; path: string; ok: boolean }[] = [];
  for (const [at, item] of page.items.entries()) {
    const log = (part: string, path: string, ok: boolean, state?: string) =>
      report.push({ at, part, state, path, ok });
    function picture(piece: Piece, rect: Rect) {
      const row = rowOf(COMMITTED, piece);
      const source = lay(COMMITTED, piece, rect);
      const snapped = source.kind === 'slices' ? lay(COMMITTED, piece, wholeBox(rect)) : source;
      const laid = snapped.kind === 'slices' ? snapped : source;
      const file = row && addressOf(row.row.file);
      log(piece.part, [row?.name, laid.kind, file].join(':'), !!file && laid.kind !== 'stand_in'
        && laid.address === file && run.has(file), piece.state);
      const floor = laid.kind === 'slices' && floorOf(COMMITTED, piece, rect);
      if (floor && floor.address && floor.part) log(floor.part, floor.address, run.has(floor.address));
    }
    if (item.kind === 'text') {
      const icon = item.icon;
      if (!icon) continue;
      picture(icon.piece, { ...item.rect, width: iconWidth(COMMITTED, icon.piece, icon.h), height: icon.h });
      if (icon.side === 'left' && seat?.seat.icons.includes(icon.piece.part)) {
        const address = addressOf(seat.row.file);
        log(seat.part, address, run.has(address));
      }
      continue;
    }
    if (item.art) log('art', item.art.address, item.kind === 'rect' && singles.has(item.art.address));
    const piece = item.piece;
    if (!piece) continue;
    const code = codeOf(COMMITTED, piece);
    if (rowOf(COMMITTED, piece) || !code) {
      picture(piece, item.rect);
      if (item.well) log(piece.part, 'unexpected textured fill', false);
      continue;
    }
    // paint.ts inTrack then rimOver then coded. These HUD tracks are
    // already whole-pixel at the supported scale; refuse any other case.
    const track = item.well;
    if (!track || code.row.kind !== 'ramp' || item.kind !== 'rect'
        || lay(COMMITTED, piece, item.rect).kind !== 'stand_in') {
      log(piece.part, 'unsupported code: ' + code.row.kind, false, piece.state);
      continue;
    }
    const box = wholeBox(track.rect);
    picture(track.piece, box);
    const under = fillUnder(COMMITTED, track.piece, box, item.rect);
    const rim = rimOf(COMMITTED, track.piece, box);
    const mask = wellShape(COMMITTED, track.piece, box);
    log(track.piece.part, 'rim:' + rim?.address, !!rim && run.has(rim.address));
    log(track.piece.part, 'well:' + mask?.address, !!mask && run.has(mask.address));
    const bands = under ? rampBands(code.row, under.rect) : [];
    log(piece.part, 'ramp:' + bands.length, box === track.rect && bands.length > 0
      && bands.every(b => b.rect.width > 0 && b.rect.height > 0), piece.state);
  }
  return report;
}

function draw(session: ReturnType<typeof open>) {
  const f = request(session);
  const { core: c, source, layout, options, screen } = f;
  const snapshot = () => JSON.stringify([f.carried, source, f.first, f.second, f.base, f.input, f.ui, f.layout,
    f.state.run.overlay, f.state.build, f.state.charges, f.state.xp, f.state.run.gateTick, c.replay()]);
  const before = snapshot();
  const file = select(f);
  expect(snapshot() === before).toBe(true);
  const key = JSON.stringify([screen, false, layout, c.store.textSizePct(), options.scroll, c.saveStands(), file.elements]);
  const seal = c.prepareHand(source, file);
  const page = compose(file, layout, options);
  // Register proof, not a GPU upload. Never present or infer receipt on failure.
  const parts = demands(f, page);
  const missing = parts.filter(p => !p.ok);
  const kitHolds = f.held && parts.length > 0 && missing.length === 0;
  console.log('PADLINT holds', JSON.stringify({ focus: f.ring, family: f.input.bindings.prompts,
    held: f.held, prepared: !!seal, items: page.items.length, missing, parts }));
  const frame = kitHolds ? seal?.(page) : null;
  expect(asks).toBe(heldAt);
  expect(missing).toEqual([]);
  expect(frame?.current(source, page)).toBe(true);
  return { f, page, key, file, frame, kitHolds };
}

function edges(items: Item[], names: string[]) {
  return items.flatMap(i => {
    if (i.kind === 'text' || !i.piece || !names.includes(i.piece.part) || !(i.alpha > 0)) return [];
    const draw = lay(COMMITTED, i.piece, i.rect);
    // clear_from is omitted on the wide Skip plate. It still has a cut and paint.
    const clear = paintedClear(draw, i.rect, clearOf(COMMITTED, i.piece, i.rect) ?? (draw.kind === 'slices'
      ? { kind: 'plate', left: draw.cut.left * draw.scale, right: draw.cut.right * draw.scale } : { kind: 'piece' }));
    const paint = clear?.paint;
    return paint ? [{ name: i.piece.part, top: i.rect.y + paint.top, bottom: foot(i.rect) - paint.foot,
      left: i.rect.x + paint.left, right: i.rect.x + i.rect.width - paint.right }] : [];
  });
}


const targets = (p: Composed) => p.controls.map(t => [t.id, t.name, t.hit, t.drawn, t.enabled, t.unseen, t.over.map(i => i.rect)]);

function inspect(shot: ReturnType<typeof draw>) {
  const { f, file, page } = shot;
  const { state, layout, ui, controls, input } = f;
  const hand = state.run.overlay;
  const due = firstHandLesson(state, ui);
  const seen = page.items.filter(visible);
  const teaching = [FIRST_CARD, CARD_TOOLS];
  expect([ui.lesson?.device, ui.handMoment?.name, due?.keys]).toEqual(['controller', 'rest', teaching]);
  const spoken = teaching.filter(k => seen.some(t => clean(t.text) === clean(words(k))));
  const title = seen.find(t => clean(t.text).toUpperCase() === words('run.card.title').toUpperCase());
  const caps = edges(page.items, [...new Set(page.items.flatMap(i => i.kind !== 'text' && i.piece
    && KEY_CAPS.some(p => i.piece!.part.startsWith(p)) ? [i.piece.part] : []))]);
  const badges = edges(page.items, ['badge.count', 'badge.count.wide']);
  const top = title ? title.rect.y + (title.rect.height - wordInk(title.text, title.sizePx, title.weight)!.caps) / 2 : Infinity;
  const bottom = layout.heightPx - Math.max(...caps.map(c => c.bottom));
  const unit = layout.pxPerUnit * unitsPerPt(layout.family);
  const faces = captureHandFaces(state);
  const rows = handCards(file.elements);
  const tools = file.elements.filter(e => e.kind === 'tool');
  const lesson = platesOf(file.elements);
  const strip = file.elements.filter(e => e.name === 'detail strip' && !e.hidden);
  // Only the card's over-edge plates are tags. Gold and kills wear that same kit piece.
  const tag = Math.min(...edges(page.controls.filter(t => t.id.startsWith('card:')).flatMap(t => t.over),
    ['pill.dark.plain']).map(a => a.top));
  const pill = edges(page.items, ['pill.dark']);
  const slots = edges(page.items, ['slot.hud', 'slot.hud.final']);
  const start = Math.min(...badges.map(b => b.top));
  console.log('PADLINT 1', JSON.stringify({ family: input.bindings.prompts, focus: f.ring,
    spoken, top, bottom, tag, start, caps, pill, strip: strip[0]?.box, lessons: lesson.map(p => p.plate.box) }));
  expect(spoken, 'Both obligations must be legible together on the live controller hand').toEqual(teaching);
  expect(shot.kitHolds).toBe(true);
  expect(shot.frame?.current(f.source, page)).toBe(true);
  expect(Math.abs(top - bottom), 'LEVEL UP ink and the lowest controller rim must keep equal margins').toBeLessThanOrEqual(inputs.rule.within_pt * unit);
  expect(ui.handMoment?.name).toBe('rest');
  expect(due?.keys).toEqual([FIRST_CARD, CARD_TOOLS]);
  expect(lesson.flatMap(p => p.lines.map(l => l.text_key))).toEqual(due!.keys);
  expect(handRoom(file)).toBeGreaterThanOrEqual(handRoom(f.base!)!);
  expect(rows).toHaveLength(3);
  expect(tools).toHaveLength(4);
  expect(badges).toHaveLength(tools.length);
  expect(slots.length).toBeGreaterThan(0);
  expect(tag - Math.max(...slots.map(s => s.bottom))).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt * unit);
  expect(strip).toHaveLength(1);
  expect(pill).toHaveLength(1);
  const [x, y, width, height] = strip[0].box!;
  const band = { x, y, width, height };
  const upper = tag - pill[0].bottom, lower = start - foot(band);
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(inputs.rule.within_pt * unit);
  expect(page.controls.map(t => [t.id, t.enabled])).toEqual(controls.map(t => [t.id, t.enabled]));
  const target = page.controls.find(t => t.id === f.ring)!;
  const bar = strip[0].children![0];
  expect(bar.name).toBe('detail of ' + target.name);
  expect(bar.box![0] + x).toBeCloseTo(target.drawn.x);
  expect(bar.box![2]).toBeCloseTo(target.drawn.width);
  const readings = seen.filter(i => inside(i.rect, band)).map(i => clean(i.text));
  if (ui.handFocus && 'card' in ui.handFocus) {
    const detail = faces[ui.handFocus.card];
    expect(f.ring).toBe('card:' + ui.handFocus.card);
    expect(readings).toEqual([detail.rankWord, detail.element, ...detail.body.slice(1), detail.mount?.stageWord,
      detail.partner].flatMap(l => l ? [clean(words(l.key, l.vars))] : []));
  } else {
    expect(ui.handFocus).toEqual({ tool: target.name });
    expect(readings).toContain(clean(words('run.card.help_' + target.name.slice('tool '.length))));
  }
  for (const { plate, lines } of lesson) {
    const [x, y, width, height] = plate.box!, area = { x, y, width, height };
    expect(apart(area, band)).toBe(true);
    for (const t of page.controls) for (const r of [t.hit, t.drawn, ...t.over.map(i => i.rect)]) expect(apart(r, area)).toBe(true);
    for (const l of lines) {
      const shown = seen.filter(t => clean(t.text) === words(l.text_key!));
      expect(shown).toHaveLength(1);
      expect(inside(shown[0].rect, area)).toBe(true);
      expect(ui.lessonsSeen).not.toContain(l.text_key);
    }
  }
  for (const [i, row] of rows.entries()) {
    const card = page.controls.find(t => t.id === 'card:' + i)!.drawn;
    const data = faces[i], item = data.card.item!;
    const shown = seen.filter(t => inside(t.rect, card)).map(t => clean(t.text));
    expect(shown).toContain(nameOf(item));
    expect(shown).toContain(words(data.kindKey));
    for (const line of [data.effect, data.mount?.gains, data.mount?.benefit]) {
      if (line) expect(shown).toContain(clean(words(line.key, line.vars)));
    }
    if (data.partners.length) expect(shown).toContain(words('run.card.partner_evo'));
    for (const id of [item, ...data.partners]) {
      expect(row.children!.some(e => e.picture && !e.hidden && itemOf(e.picture) === id)).toBe(true);
    }
    for (const k of data.badges) expect(row.children!.some(e => e.text_key === k && !e.hidden)).toBe(true);
    expect(row.children!.flatMap(e => e.children ?? []).filter(e => e.part === 'pips').map(e => e.state))
      .toEqual(Array.from({ length: settingNumber('rank_cap') }, (_, j) =>
        j + 1 === data.card.rank ? 'star filled' : j + 1 < data.card.rank ? 'diamond filled' : 'diamond empty'));
  }
  // Match the full raw payment, including its non-breaking space.
  const actual = seen.filter(t => t.rect.y >= start).map(t => t.text);
  for (const t of tools) {
    const id = t.name.slice('tool '.length) as 'reroll' | 'hold' | 'banish' | 'skip';
    const legend = (input.bindings.controller?.[id] ?? ownButtons(input.bindings.prompts)[id])[0]!;
    const model = rowsOn(input.template!.elements).find(r => r.action === id)!.slots[0]!.children![0];
    expect(padPlace(legend, input.bindings.prompts)).not.toBeNull();
    const control = page.controls.find(k => k.id === 'run.card.tool_' + id && !k.unseen)!;
    const glyph = caps.filter(p => p.top >= start && p.left >= control.drawn.x && p.right <= control.drawn.x + control.drawn.width);
    expect(glyph.map(p => p.name)).toEqual([model.part]);
    expect(seen.filter(t => inside(t.rect, control.drawn)).map(t => t.text)).toContain(legend);
    expect(inside(control.drawn, control.hit)).toBe(true);
    expect(actual).toContain(id === 'skip' && hand?.kind === 'hand' ? words('run.card.tool_skip_xp',
      { xp: Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[id as 'reroll']));
  }
  for (const t of seen.filter(t => t.rect.y >= tag || lesson.some(p => p.lines.some(l => saidBy(l) === clean(t.text))))) {
    expect(t.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(t.clip).toBeUndefined();
    const lines = t.told ?? [t.text];
    expect(clean(lines.join(' '))).toBe(clean(t.text));
    const measure = lineMeasure('ink_text', t.weight, t.tracking)!;
    for (const line of lines) expect(measure(line, t.sizePx)).toBeLessThanOrEqual(t.rect.width + 0.01);
  }
}

it('A controller first hand teaches both lessons while focus walks the seven unchanged targets', () => {
  for (const pad of ['Xbox', 'DualSense', 'Nintendo']) {
    const s = open(pad), { c } = s;
    expect(c.bindings().prompts).toBe(promptsFamily('auto', pad));
    const first = draw(s);
    inspect(first);
    const order = first.page.controls.filter(t => t.enabled && t.id !== 'pause');
    expect(order).toHaveLength(7);
    const saved = () => JSON.stringify([c.state()!.run.overlay, c.state()!.charges, c.state()!.xp, c.replay()?.inputs, c.ui().lessonsSeen]);
    const start = saved(), keys = new Set([first.key]);
    let previous = first;
    for (const [i, target] of order.entries()) {
      if (i) {
        s.tap(previous.page, PAD.down);
        s.point(previous.page);
        const shot = draw(s);
        inspect(shot);
        expect(targets(shot.page)).toEqual(targets(first.page));
        keys.add(shot.key);
        previous = shot;
      }
      expect(previous.f.ring).toBe(target.id);
    }
    expect(keys.size).toBe(order.length);
    s.tap(previous.page, PAD.up);
    s.point(previous.page);
    expect(draw(s).f.ring).toBe(order.at(-2)!.id);
    expect(saved()).toBe(start);
  }
});

const lessons = (c: Core) => c.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS) ?? [];
const surface = { visible: () => true, render: (p: Composed) => p };
function closed(c: Core) {
  for (let n = 0; n < handLimit(); n++) {
    c.step();
    const overlay = c.state()!.run.overlay;
    if (overlay?.kind !== 'hand' || overlay.handNo !== 1) return lessons(c);
  }
  throw new Error('No hand close');
}

it('Only a visible current submission can carry a confirm across focus until its own release', () => {
  const s = open('DualSense'), { c, reader, press, focus } = s;
  const shot = draw(s);
  const present = padlintPresent(shot.f, shot.page, shot.frame, surface);
  expect(present).toBeTypeOf('function');
  const { confirm } = fixedPlaces(c.bindings().prompts);
  const handKey = () => handPressKey(c.screen(), c.state()!.run.overlay);
  const initial = JSON.stringify([c.state()!.run.overlay, c.state()!.charges, c.replay()?.inputs]);
  const down = s.read(confirm);
  expect(down.intents.map(i => i.kind)).toEqual(['confirm']);
  expect(down.by).toEqual([confirm]);
  const code = padSource(down.by[0]!);
  const id = focus.peek(c.screen(), shot.page.controls)!;
  expect(c.pressed()).toBe(true);
  press.down = present!(code, id);
  expect(press.down?.id).toBe(id);
  press.lifts.press(code, id, handKey());
  expect(s.read(confirm).intents).toEqual([]);
  const next = reader.read({ connected: true, axes: [], buttons: Array.from({ length: PAD.right + 1 },
    (_, i) => ({ pressed: i === confirm || i === PAD.down })) }, false, tabbed(c.screen().id), c.bindings());
  expect(next.intents.map(i => i.kind)).toEqual(['focus']);
  if (next.active) c.setRideDevice('controller');
  takeIntent(c, focus, shot.page.controls, next.intents[0]);
  expect(s.point(shot.page)).not.toBe(id);
  const held = draw(s);
  expect(targets(held.page)).toEqual(targets(shot.page));
  expect(held.key).not.toBe(shot.key);
  expect(held.frame?.current(held.f.source, held.page)).toBe(true);
  expect(JSON.stringify([c.state()!.run.overlay, c.state()!.charges, c.replay()?.inputs])).toBe(initial);
  expect(lessons(c)).toEqual([]);
  const up = s.read();
  expect(up.lifted).toContain(confirm);
  const landed = up.lifted.flatMap(i => {
    const source = padSource(i);
    return press.lifts.holds(source) ? [press.lifts.lift(source, handKey())] : [];
  });
  expect(landed).toEqual([id]);
  const target = held.page.controls.find(t => t.id === landed[0] && t.enabled && !t.unseen)!;
  expect(c.pressed()).toBe(true);
  c.handFocus(target);
  press.lifts.clear();
  focus.press(c.screen(), target.id);
  expect(c.act(target.id)).toBe('input');
  const earned = closed(c);
  console.log('PADLINT 2', code, id, held.f.ring, earned);
  expect(earned).toEqual([FIRST_CARD, CARD_TOOLS]);
});

it('Missing evidence pending presses and a resized view keep the independent draw', () => {
  const s = open('Nintendo'), { c } = s;
  const shot = draw(s), { f } = shot;
  expect(shot.file).not.toBe(f.carried);
  const before = structuredClone([c.state()!.run.overlay, c.state()!.charges, lessons(c)]);
  for (const unavailable of [{ base: null }, { second: null }, { first: null }, { held: false },
    { ring: null }, { input: { ...f.input, template: null } }, { current: () => false }]) {
    expect(select({ ...f, ...unavailable })).toBe(f.carried);
  }
  let touched = 0;
  for (const absent of [null, undefined]) {
    expect(padlintPresent(f, shot.page, absent, {
      visible() { touched++; return true; }, render(page) { touched++; return page; },
    })).toBeNull();
  }
  expect(touched).toBe(0);
  expect(padlintPresent(f, shot.page, shot.frame, { ...surface, visible: () => false })).toBeNull();
  const down = s.read(fixedPlaces(c.bindings().prompts).confirm);
  const code = padSource(down.by[0]!);
  s.press.lifts.press(code, f.ring!, handPressKey(c.screen(), c.state()!.run.overlay));
  const guarded = request(s);
  expect(select(guarded)).toBe(guarded.carried);
  s.press.lifts.drop(code);
  expect(s.read().lifted.map(padSource)).toContain(code);
  expect(s.press.lifts.holds(code)).toBe(false);
  const wide = windowOf('wide');
  c.setWindow({ ...wide, width: wide.width + 2 * wide.deviceScale });
  for (let n = 0; n < handLimit() && (c.layout() === f.layout || c.state()!.run.frozen); n++) c.step();
  expect(c.layout()).not.toBe(f.layout);
  expect(select(f)).toBe(f.carried);
  const changed = request(s);
  expect(select(changed)).toBe(changed.carried);
  expect([c.state()!.run.overlay, c.state()!.charges, lessons(c)]).toEqual(before);
  console.log('PADLINT 3', code, f.layout.widthPx, changed.layout.widthPx);
});

it('Controller loss during presentation and a covering pause earn no instruction on close', () => {
  const s = open('Xbox'), { c } = s;
  const shot = draw(s);
  const start = { ...c.state()!.charges };
  const shown = padlintPresent(shot.f, shot.page, shot.frame, {
    ...surface, render(page) { c.setControllerLost(true); return page; },
  });
  expect(shown).toBeNull();
  expect(c.screen().id).toBe('controller_lost');
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.screen().id).toBe('pause');
  expect(select(shot.f)).toBe(shot.f.carried);
  shot.frame!.submit(shot.page, surface);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  settle(c);
  expect(c.state()!.charges).toEqual(start);
  expect(c.act('card:0')).toBe('input');
  expect(closed(c)).toEqual([]);
  console.log('PADLINT 4', lessons(c));
});

it('The controller Banish shortcut and its cancellation preserve the original choices and charges', () => {
  const s = open('Nintendo'), { c } = s;
  const shot = draw(s);
  const before = structuredClone([c.state()!.run.overlay, c.state()!.charges, lessons(c)]);
  const family = c.bindings().prompts;
  const name = (c.bindings().controller ?? ownButtons(family)).banish[0]!;
  const button = padPlace(name, family)!;
  expect(s.tap(shot.page, button).intents.map(i => i.kind)).toContain('banish');
  expect(c.ui().handMode).toBe('banish');
  expect(select(shot.f)).toBe(shot.f.carried);
  const target = request(s);
  expect(select(target)).toBe(target.carried);
  const page = compose(target.carried, target.layout, target.options);
  expect(page.controls.some(t => t.id === 'run.card.tool_banish' && t.enabled && !t.unseen)).toBe(true);
  expect(s.tap(page, button).intents.map(i => i.kind)).toContain('banish');
  expect(c.ui().handMode).toBe('pick');
  expect([c.state()!.run.overlay, c.state()!.charges, lessons(c)]).toEqual(before);
  console.log('PADLINT 5', name, button, target.screen.moment, c.screen().moment);
});

it('The HUD and ring strokes clear both plates and every tool keeps its whole payment inside Hit', () => {
  const s = open('DualSense'), { c } = s;
  const { f, page, file } = draw(s);
  const { gold_w, dark_w, offset } = styles.focus_ring;
  const r = gold_w + dark_w + offset;
  const areas = platesOf(file.elements).map(({ plate }) => {
    const [x, y, width, height] = plate.box!;
    return { x, y, width, height };
  });
  expect(areas).toHaveLength(2);
  const other = compose(f.carried, f.layout, f.options);
  const hud = ['slot.hud', 'slot.hud.final', 'bar.health.track', 'bar.xp.track', 'icon.coin', 'icon.boss_skull'];
  const pieces = (items: Item[]) => items.filter(t => t.kind !== 'text' && t.piece && hud.includes(t.piece.part));
  expect(pieces(page.items)).toEqual(pieces(other.items));
  for (const item of pieces(page.items)) for (const rect of areas) expect(apart(rect, item.rect)).toBe(true);
  const hits = page.controls.filter(t => t.id !== 'pause').map(t => {
    const { x, y, width, height } = t.drawn;
    const stroke = { x: x - r, y: y - r, width: width + 2 * r, height: height + 2 * r };
    expect(inside(stroke, f.layout.safe)).toBe(true);
    for (const rect of areas) expect(apart(stroke, rect)).toBe(true);
    return stroke;
  });
  for (const [i, rect] of hits.entries()) for (const b of hits.slice(i + 1)) expect(apart(rect, b)).toBe(true);
  const caps: string[] = [];
  for (const tool of file.elements.filter(e => e.kind === 'tool')) {
    const control = page.controls.find(t => t.name === tool.name)!;
    expect(control.hit).toEqual(control.drawn);
    expect(control.over).toHaveLength(0);
    const [, , quote, cap] = tool.children!;
    const text = page.items.filter(visible).filter(t => inside(t.rect, control.drawn));
    expect(text.map(t => t.text)).toEqual([saidBy(quote), saidBy(cap)]);
    for (const t of text) expect(t.sizePx).toBeCloseTo(inputs.tools.figure_pt * unitsPerPt(f.layout.family));
    caps.push(saidBy(cap));
  }
  console.log('PADLINT 6', JSON.stringify({ caps, areas, hits, room: handRoom(file), charges: c.state()!.charges }));
});

it('A real reroll consumes once and the next operation never reuses the opening', () => {
  const s = open('Xbox'), { c } = s;
  const shot = draw(s);
  const family = c.bindings().prompts;
  const button = padPlace((c.bindings().controller ?? ownButtons(family)).reroll[0]!, family)!;
  const start = { ...c.state()!.charges };
  const action = s.read(button);
  expect(action.intents.map(i => i.kind)).toEqual(['reroll']);
  expect(takeIntent(c, s.focus, shot.page.controls, action.intents[0])).toBe('input');
  expect(s.read(button).intents).toEqual([]);
  c.step();
  expect(c.state()!.charges).toEqual({ ...start, reroll: start.reroll - 1 });
  expect(select(shot.f)).toBe(shot.f.carried);
  expect(s.read().lifted).toEqual([button]);
  settle(c);
  const next = request(s);
  expect(select(next)).toBe(next.carried);
  expect(lessons(c)).toEqual([]);
  console.log('PADLINT 7', start.reroll, c.state()!.charges.reroll, next.screen.moment);
});

it('A withdrawn surface cannot admit a down or rearm the same landing', () => {
  const s = open('Xbox'), { c } = s;
  const shot = draw(s);
  let exposed = true, draws = 0;
  const target = { visible: () => exposed, render(p: Composed) { draws++; return p; } };
  const check = padlintPresent(shot.f, shot.page, shot.frame, target);
  expect(check).toBeTypeOf('function');
  expect(draws).toBe(1);
  const before = structuredClone([c.state()!.run.overlay, c.state()!.charges, c.replay()?.inputs]);
  const confirm = fixedPlaces(c.bindings().prompts).confirm;
  function down() {
    const press = s.read(confirm);
    expect(press.by).toEqual([confirm]);
    expect(c.pressed()).toBe(true);
    expect(shot.f.current()).toBe(true);
    expect(shot.frame!.current(shot.f.source, shot.page)).toBe(true);
    const result = check!(padSource(press.by[0]!), shot.f.ring!);
    expect(s.read().lifted).toEqual([confirm]);
    return result?.id ?? null;
  }
  exposed = false;
  const withdrawn = down();
  exposed = true;
  const restored = down();
  const replay = padlintPresent(shot.f, shot.page, shot.frame, target);
  expect([c.state()!.run.overlay, c.state()!.charges, c.replay()?.inputs]).toEqual(before);
  expect(lessons(c)).toEqual([]);
  console.log('PADLINT 8', withdrawn, restored, !!replay, draws);
  expect([withdrawn, restored, !!replay, draws], 'Withdrawal must retire the landing before down').toEqual([null, null, false, 1]);
});

it('An equal replacement frame retires its predecessor without stealing the fresh confirm', () => {
  const s = open('DualSense'), { c } = s;
  const a = draw(s);
  const first = padlintPresent(a.f, a.page, a.frame, surface);
  const b = draw(s);
  expect(a.page).not.toBe(b.page);
  expect(a.frame).not.toBe(b.frame);
  expect(a.key).toBe(b.key);
  expect(targets(a.page)).toEqual(targets(b.page));
  const second = padlintPresent(b.f, b.page, b.frame, surface);
  expect(first).toBeTypeOf('function');
  expect(second).toBeTypeOf('function');
  expect(a.f.current()).toBe(true);
  expect(a.frame!.current(a.f.source, a.page)).toBe(true);
  const confirm = fixedPlaces(c.bindings().prompts).confirm;
  const read = s.read(confirm);
  expect(read.by).toEqual([confirm]);
  expect(c.pressed()).toBe(true);
  const code = padSource(read.by[0]!), id = b.f.ring!;
  const earlier = first!(code, id), latest = second!(code, id);
  expect(latest?.id).toBe(id);
  expect(second!(code, id)).toBeNull();
  expect(s.read().lifted).toEqual([confirm]);
  expect(lessons(c)).toEqual([]);
  console.log('PADLINT 9', earlier?.id, latest?.id);
  expect(earlier, 'Replacement must retire even a byte equal earlier frame').toBeNull();
});

it('Stale mismatched and hidden candidates leave the sole draw to the independent page', () => {
  const s = open('Nintendo'), { c } = s;
  const old = draw(s);
  s.tap(old.page, PAD.down);
  expect(s.point(old.page)).not.toBe(old.f.ring);
  const first = draw(s), other = draw(s);
  expect(old.f.current()).toBe(false);
  expect(first.f.current()).toBe(true);
  expect(first.frame!.current(first.f.source, other.page)).toBe(false);
  const renders: Composed[] = [];
  const target = { visible: () => true, render(p: Composed) { renders.push(p); return p; } };
  expect(padlintPresent(old.f, old.page, old.frame, target)).toBeNull();
  const stale = renders.length;
  expect(padlintPresent(first.f, other.page, first.frame, target)).toBeNull();
  const mismatch = renders.length - stale;
  expect(padlintPresent(other.f, other.page, other.frame, { ...target, visible: () => false })).toBeNull();
  const hidden = renders.length - stale - mismatch;
  const fresh = request(s);
  const ordinary = compose(fresh.carried, fresh.layout, fresh.options);
  expect(target.render(ordinary)).toBe(ordinary);
  expect(renders.at(-1)).toBe(ordinary);
  expect(c.act(fresh.ring!)).toBe('input');
  expect(closed(c)).toEqual([]);
  console.log('PADLINT 10', stale, mismatch, hidden, renders.length);
  expect([stale, mismatch, hidden, renders.length], 'Rejected candidates must never invoke the renderer').toEqual([0, 0, 0, 1]);
});

it('Interrupted rendering spends the attempt without a second submit or stale lesson receipt', () => {
  const s = open('Xbox'), { c } = s;
  const shot = draw(s);
  let exposed = true, draws = 0;
  const target = {
    visible: () => exposed,
    render(p: Composed) { if (++draws === 1) exposed = false; return p; },
  };
  expect(padlintPresent(shot.f, shot.page, shot.frame, target)).toBeNull();
  expect(draws).toBe(1);
  expect(shot.f.current()).toBe(true);
  expect(shot.frame!.current(shot.f.source, shot.page)).toBe(true);
  exposed = true;
  const again = padlintPresent(shot.f, shot.page, shot.frame, target);
  expect(c.act(shot.f.ring!)).toBe('input');
  const earned = closed(c);
  console.log('PADLINT 11', draws, !!again, earned);
  expect([draws, !!again, earned], 'An interrupted attempt cannot submit the same picture twice').toEqual([1, false, []]);
});

// These imports belong to the appended Settings path only.
import { SETTINGS } from '../../src/app/core';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { CONTROL, slotControl, type RemapView } from '../../src/ui/binders/remap_keys';

function rebound(mode: 'Space' | 'PageDown' | 'controller') {
  const swap = mode === 'controller';
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setTextSize(150);
  c.setAttached({ keyboard: true, controller: true, pad: 'Xbox' });
  const reader = new PadReader(), focus = new Focus();
  let device: Device | null = null;
  function read(button?: number, ride = false, listening = false) {
    const poll = reader.read({ connected: true, axes: [], buttons: Array.from({ length: PAD.right + 1 },
      (_, i) => ({ pressed: i === button })) }, ride, tabbed(c.screen().id), c.bindings(), listening);
    if (poll.active) { device = 'pad'; c.setRideDevice('controller'); }
    return poll;
  }
  function tap(page: Composed, button: number) {
    const press = read(button);
    expect(press.active && c.pressed()).toBe(true);
    for (const action of press.intents) takeIntent(c, focus, page.controls, action);
    expect(read().lifted).toEqual([button]);
    return press;
  }
  function point(page: Composed) {
    const id = focus.on(c.screen(), page.controls);
    c.handFocus(page.controls.find(t => t.id === id) ?? null);
    return id;
  }
  function key(code: string, page: Composed) {
    expect(c.pressed()).toBe(true);
    device = 'keys';
    c.setRideDevice('keys');
    const action = keyIntent(code, 'hand', false, c.bindings())!;
    expect(action.kind).toBe('focus');
    takeIntent(c, focus, page.controls, action);
    return point(page);
  }
  const remap = Object.entries(SETTINGS_OPENS).find(([, id]) => id === 'remap_keys')![0];
  for (const id of [SETTINGS, 'menu.settings.group_controls', remap]) expect(c.act(id)).toBe('screen');
  const view = () => c.view() as RemapView;
  const listen = (by: RemapView['device']) => {
    if (view().device !== by) expect(c.act(CONTROL.tab[by])).toBe('screen');
    expect(c.act(slotControl('reroll', 0))).toBe('screen');
    expect(view().listening).toEqual({ action: 'reroll', slot: 0 });
  };
  if (!swap) {
    listen('keyboard');
    const heard = keyIntent(mode, 'listen', false, c.bindings())!;
    expect(heard.kind).toBe('heard');
    expect(takeIntent(c, focus, composed(c).controls, heard)).toBe('screen');
  }
  const wide = (c.bindings().keyboard?.reroll ?? ownKeys().reroll)[0]!;
  if (!swap) expect(capCode(wide)).toBe(mode);
  const defaults = ownButtons(c.bindings().prompts);
  const place = padPlace(defaults[swap ? 'banish' : 'reroll'][0]!, c.bindings().prompts)!;
  if (swap) {
    listen('controller');
    const capture = read(place, false, true);
    expect(capture.intents.map(i => i.kind)).toEqual(['heard']);
    expect(takeIntent(c, focus, composed(c).controls, capture.intents[0])).toBe('screen');
    expect(read().lifted).toEqual([place]);
    expect(c.bindings().controller!.reroll).toEqual(defaults.banish);
    expect(c.bindings().controller!.banish).toEqual(defaults.reroll);
  }
  for (const id of ['settings', 'title']) {
    const back = keyIntent('Escape', 'page', false, c.bindings())!;
    expect(takeIntent(c, focus, composed(c).controls, back)).toBe('screen');
    expect(c.screen().id).toBe(id);
  }
  if (swap) {
    // Change family on Title, not through a fabricated live reconnect.
    reader.forget();
    c.setAttached({ controller: false });
    c.setAttached({ controller: true, pad: 'DualSense' });
    expect(read().intents).toEqual([]);
    const family = c.bindings().prompts;
    expect(family).toBe(promptsFamily('auto', 'DualSense'));
    expect(c.bindings().controller!.reroll).toEqual(ownButtons(family).banish);
    expect(c.bindings().controller!.banish).toEqual(ownButtons(family).reroll);
    expect(c.bindings().keyboard?.reroll ?? ownKeys().reroll).toEqual(ownKeys().reroll);
  }
  expect(c.act('menu.title.ride')).toBe('screen');
  expect(read(place, true).intents).toEqual([]);
  stepTo(c, 'level_up');
  settle(c);
  const charges = { ...c.state()!.charges };
  expect(read(place).intents).toEqual([]);
  expect(read().lifted).toEqual([place]);
  expect(c.state()!.charges).toEqual(charges);
  const initial = bind(c);
  const page = compose(initial.carried, initial.layout, initial.options);
  for (let n = 0; n < page.controls.length && point(page) !== 'run.card.tool_reroll'; n++) tap(page, PAD.down);
  expect(point(page)).toBe('run.card.tool_reroll');
  const press: Pick<Parameters<typeof handPadlint>[0], 'lifts' | 'down'> = { lifts: new LiftChoice(), down: null };
  return { c, read, tap, point, focus, reader, press, device: () => device, key, wide, place, charges };
}

function toolLook(f: Request, file: LayoutFile, page: Composed, action: 'reroll' | 'banish') {
  const signed = handSignet(f, f.input);
  expect(signed).not.toBe(f.carried);
  const family = f.input.bindings.prompts;
  const label = (f.input.bindings.controller?.[action] ?? ownButtons(family)[action])[0]!;
  const model = rowsOn(f.input.template!.elements).flatMap(r => r.slots)
    .find(slot => slot.children?.[0]?.text === label)!.children![0];
  const tool = (host: LayoutFile) => host.elements.find(e => e.name === 'tool ' + action)!;
  const [rim, icon, badge, cap] = tool(file).children!;
  expect([cap.text, cap.part, cap.style]).toEqual([label, model.part, model.style]);
  expect(badge.text).toBe(String(f.state.charges[action]));
  expect(icon.icon).toBe('icon.tool.' + action);
  const look = (p: Composed) => {
    const box = p.controls.find(t => t.id === 'run.card.tool_' + action && !t.unseen && t.enabled)!.drawn;
    const on = p.items.filter(i => inside({ ...i.rect, x: i.rect.x + i.rect.width / 2,
      y: i.rect.y + i.rect.height / 2, width: 0, height: 0 }, box));
    const labels = on.filter(visible).filter(t => t.text === label || t.text === badge.text);
    expect(labels.map(t => t.text)).toEqual([badge.text, label]);
    const art = on.flatMap(i => i.kind !== 'text' && i.piece && i.alpha > 0
      && [rim.part, icon.icon, badge.part, cap.part].includes(i.piece.part) ? [[i.piece.part, i.ink, i.alpha]] : []);
    expect(art.map(p => p[0])).toEqual([rim.part, icon.icon, badge.part, cap.part]);
    return { art, labels: labels.map(t => [t.text, t.color, t.treatment, t.alpha]) };
  };
  const result = look(page);
  expect(result).toEqual(look(compose(signed, f.layout, f.options)));
  return { ...result, place: padPlace(label, family), label };
}

it('A Space handoff retires the old display without cancelling a newer pad landing', () => {
  const s = rebound('Space'), { c } = s;
  const old = draw(s);
  inspect(old);
  const prior = toolLook(old.f, old.file, old.page, 'reroll');
  const before = structuredClone([c.state()!.charges, c.state()!.run.overlay, c.replay()?.inputs]);
  let renders = 0;
  const rejected = padlintPresent(old.f, old.page, old.frame, {
    visible: surface.visible, render(p) { renders++; expect(s.key('ArrowUp', p)).not.toBe(old.f.ring); return p; },
  });
  expect(rejected).toBeNull();
  expect(renders).toBe(1);
  expect(old.f.current()).toBe(false);
  const keys = request(s);
  expect(keys.input.lastDevice).toBe('keys');
  expect(select(keys)).toBe(keys.carried);
  const keyboard = compose(keys.carried, keys.layout, keys.options);
  expect(keyboard.items.filter(visible).map(t => t.text)).toContain(s.wide);
  expect(keyIntent('Space', 'hand', false, c.bindings())?.kind).toBe('reroll');
  expect(demands(keys, keyboard).filter(p => !p.ok)).toEqual([]);
  expect([c.state()!.charges, c.state()!.run.overlay, c.replay()?.inputs]).toEqual(before);
  expect(lessons(c)).toEqual([]);
  s.tap(keyboard, PAD.up);
  s.point(keyboard);
  const next = draw(s);
  expect(next.f.ring!.startsWith('card:')).toBe(true);
  inspect(next);
  expect(next.frame).not.toBe(old.frame);
  expect(next.page).not.toBe(old.page);
  expect(toolLook(next.f, next.file, next.page, 'reroll')).toEqual(prior);
  const latest = padlintPresent(next.f, next.page, next.frame, surface);
  expect(latest).toBeTypeOf('function');
  expect(padlintPresent(old.f, old.page, old.frame, {
    ...surface, render(p) { renders++; return p; },
  })).toBeNull();
  expect(renders).toBe(1);
  const confirm = fixedPlaces(c.bindings().prompts).confirm;
  const down = s.read(confirm);
  expect(down.by).toEqual([confirm]);
  expect(c.pressed()).toBe(true);
  const id = s.focus.peek(c.screen(), next.page.controls)!;
  const accepted = latest!(padSource(down.by[0]!), id);
  expect(s.read(confirm).intents).toEqual([]);
  expect(s.read().lifted).toEqual([confirm]);
  expect(lessons(c)).toEqual([]);
  expect([c.state()!.charges, c.state()!.run.overlay, c.replay()?.inputs]).toEqual(before);
  console.log('PADLINT 12', s.wide, prior.label, renders, id, accepted?.id);
  expect(accepted?.id, 'A late duplicate must leave the newer visible confirm intact').toBe(id);
});

it('A Settings controller swap keeps its physical button and draws the active family on the full hand', () => {
  const s = rebound('controller'), { c } = s;
  const f = request(s);
  const signed = handSignet(f, f.input);
  const original = toolLook(f, signed, compose(signed, f.layout, f.options), 'reroll');
  expect(original.place).toBe(s.place);
  const other = toolLook(f, signed, compose(signed, f.layout, f.options), 'banish');
  expect(other.place).toBe(padPlace(ownButtons(c.bindings().prompts).reroll[0]!, c.bindings().prompts));
  expect(lessons(c)).toEqual([]);
  expect(c.state()!.charges).toEqual(s.charges);
  expect(f.ring).toBe('run.card.tool_reroll');
  const candidate = handPadlint(f);
  console.log('PADLINT 13', f.input.bindings.prompts, s.place, JSON.stringify(original), !!candidate);
  expect(candidate, 'A current remapped pad cap must keep the complete first hand').not.toBeNull();
  const shot = draw(s);
  inspect(shot);
  expect(toolLook(shot.f, shot.file, shot.page, 'banish')).toEqual(other);
  expect(toolLook(shot.f, shot.file, shot.page, 'reroll')).toEqual(original);
  expect(toolLook(shot.f, shot.file, shot.page, 'banish').place).toBe(
    padPlace(ownButtons(c.bindings().prompts).reroll[0]!, c.bindings().prompts));
  expect(platesOf(shot.file.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD, CARD_TOOLS]);
  expect(padlintPresent(shot.f, shot.page, shot.frame, { ...surface, visible: () => false })).toBeNull();
  expect(c.state()!.charges).toEqual(s.charges);
  const press = s.read(s.place);
  expect(press.intents.map(i => i.kind)).toEqual(['reroll']);
  expect(c.pressed()).toBe(true);
  expect(takeIntent(c, s.focus, shot.page.controls, press.intents[0])).toBe('input');
  expect(s.read(s.place).intents).toEqual([]);
  c.step();
  expect(s.read().lifted).toEqual([s.place]);
  settle(c);
  expect(c.state()!.charges).toEqual({ ...s.charges, reroll: s.charges.reroll - 1 });
  expect(select(shot.f)).toBe(shot.f.carried);
  const fresh = request(s);
  expect(select(fresh)).toBe(fresh.carried);
  expect(c.act('card:0')).toBe('input');
  expect(closed(c)).toEqual([]);
});

it('An unsupported PageDown envelope leaves the stock hand independent and earns no invisible tip', () => {
  const s = rebound('PageDown'), { c } = s;
  const f = request(s);
  const before = structuredClone([c.state()!.charges, c.state()!.run.overlay, c.replay()?.inputs]);
  expect(keyIntent('PageDown', 'hand', false, c.bindings())?.kind).toBe('reroll');
  expect(f.ring).toBe('run.card.tool_reroll');
  const signed = handSignet(f, f.input);
  expect(signed).not.toBe(f.carried);
  const host = (file: LayoutFile) => file.elements.find(e => e.name === 'tool reroll')!;
  expect(host(signed).box![2]).toBeGreaterThan(host(f.carried).box![2]);
  const file = select(f);
  expect(file).toBe(f.carried);
  const key = JSON.stringify([f.screen, false, f.layout, c.store.textSizePct(), f.options.scroll, c.saveStands(), file.elements]);
  const seal = c.prepareHand(f.source, file);
  const page = compose(file, f.layout, f.options);
  const missing = demands(f, page).filter(p => !p.ok);
  expect(seal).toBeNull();
  expect(f.held).toBe(true);
  expect(asks).toBe(heldAt);
  expect(page.items.filter(visible).map(t => t.text)).toContain(s.wide);
  expect(missing.map(p => p.part)).toEqual(['tooltip']);
  expect(firstHandLesson(f.state, f.ui)?.keys).toEqual([FIRST_CARD, CARD_TOOLS]);
  expect([c.state()!.charges, c.state()!.run.overlay, c.replay()?.inputs]).toEqual(before);
  expect(lessons(c)).toEqual([]);
  console.log('PADLINT 14', key.length, host(signed).box, host(file).box, missing, !!seal);
  // No seal, submit or input on the unheld picture. Probe persistence on core close only.
  expect(c.act('card:0')).toBe('input');
  expect(closed(c)).toEqual([]);
  expect(c.state()!.charges).toEqual(s.charges);
});
