// O2673, 037, 038, 057. Measure the earned picture, not an approval or
// a display. The separate generated specimen never enters the page cache.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { measureHandArclet } from '../../src/ui/binders/g2/hand-arclet';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Control } from '../../src/ui/compose';
import { codeOf, COMMITTED, frameIn, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLaid, loadLaid } from '../../src/ui/laid';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { designBox } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });
const family = 'sideways_phone';
const lesson = [FIRST_CARD, CARD_TOOLS];
const specimen: LayoutFile = JSON.parse(readFileSync(
  'src/ui/laid/level_up/hand_standard_sideways_phone_t125.json', 'utf8'));
const source = JSON.stringify(specimen);
const keys = ['level_up', 'hand_standard', family, 125] as const;
const room100 = handRoom(layoutFile('teach_captions', HAND_MOMENTS.first, family))!;
const plain = (s: string) => s.replace(/[\s\u2060]+/gu, '');
const marks = (page: Composed) => page.items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0
    ? [{ text: i.told?.join(' ') ?? i.text, rect: i.rect, fit: i.fit ?? 1, size: i.sizePx, clip: i.clip }] : []);
const owners = (page: Composed) => page.controls.filter(b => b.name !== 'card pane'
  && (b.id.startsWith('card:') || b.id.startsWith('run.card.tool_')));
const targets = (page: Composed) => owners(page).map(b => [b.id, b.name, b.drawn, b.hit, b.enabled, b.unseen]);

function earn() {
  const c = createCore({ seed: SEED, window: windowOf('phoneSideways'), handMoment: true });
  c.setTextSize(125);
  c.setRideDevice('touch');
  toHand(c);
  for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; ++i) c.step();
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(c.screen().moment).toBe(keys[1]);
  expect(c.store.textSizePct()).toBe(keys[3]);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(lesson);
  return c;
}

const projection = new WeakMap<Core, ReturnType<typeof measureHandArclet>>();
function carried(c: Core) {
  const screen = c.screen(), lay = c.layout(), pct = c.store.textSizePct();
  const sibling = (moment: string) => layoutFile(screen.id, moment, lay.family, pct / 100);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, c.banner(), sibling);
  const laid = bound(screen.id, room.file, c.state(), c.ui(), !c.fixed(), room.sibling, c.view(), c.flashing());
  const opt: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, cut: p => COMMITTED.parts[p] !== undefined, well: (p, box) => wellOf(COMMITTED, p, box),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h), shut: c.shut };
  const key = JSON.stringify([screen, false, lay, pct, opt.scroll, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, lay, opt);
  // No renderer or kit receipt is supplied here. Do not submit a composition.
  // This page alone is a detached measurement. Key and seal remain those
  // of the ordinary route; neither is used to submit the alternative.
  const trial = projection.get(c)?.({ lastDevice: 'pointer', fingerLast: true }, opt);
  return { key, page: trial ?? page, prepared: !!seal, opt };
}

// Project only the original hosts and the read's own boxes. Do not call
// sample art, layout words or unbound partner slots live card content.
function measure(c: Core) {
  const s = c.state()!, ui = c.ui(), elements = structuredClone(specimen.elements);
  const refs = bindGeneratedLesson(elements, specimen, s, ui);
  const faces = bindGeneratedFace(elements, specimen, s, ui);
  bindGeneratedHud(elements, specimen, s, ui, c.flashing());
  const tools = bindQuotedTools(elements, specimen, s, ui, { lastDevice: 'pointer', fingerLast: true });
  const head = bindGeneratedTitle(elements, specimen, s, ui);
  const on = head.ok ? head.elements : elements;
  const detail = head.ok && tools.status === 'bound' ? bindGeneratedRead(on, specimen, s, ui) : null;
  const rows = faces.map(f => f.row.box!);
  const shade = on.find(e => e.name === 'hint shade')!.box!;
  const top = Math.min(...faces.flatMap(f => f.row.children!.filter(e => e.name.startsWith('badge '))
    .map(e => f.row.box![1] + e.box![1])));
  const wings = on.filter(e => e.name.startsWith('read wing ')).map(e => {
    const [x, y, w, h] = e.box!;
    return { box: e.box, covered: rows.map(([a, b, u, v]) =>
      Math.max(0, Math.min(x + w, a + u) - Math.max(x, a)) *
      Math.max(0, Math.min(y + h, b + v) - Math.max(y, b))), text: e.children?.map(k => saidBy(k)) };
  });
  const need = (e: LayoutElement) => [saidBy(e), sizeAt(e, specimen), wordWidth(e, specimen)];
  const guard = on.filter(e => /^(health|gold|level |experience|pause|weapon slot|relic slot|head |tool )/.test(e.name))
    .map(e => [e.name, e.box, e.hidden, e.vars, e.children?.map(k => [k.name, k.box, k.vars, k.text])]);
  const fields = faces.map(f => ({ item: f.facts.card, demand: f.demand, partners: f.facts.partners,
    pipCount: f.pips.length, frame: frameIn(COMMITTED, f.row.part!, f.row.slice_pt),
    fields: [f.kind, f.title, ...f.tags, ...f.evo ? [f.evo] : [], f.effect,
      ...f.mount ? [f.mount.gains, f.mount.stageWord, f.mount.benefit] : []].map(need) }));
  expect(JSON.stringify(specimen)).toBe(source);
  return { faces, slots: { safe: designBox(family), room100, shade, top, gap: top - shade[1] - shade[3],
    rows, lines: refs.map(e => [e.box, need(e)]), fields, guard, title: head.ok, tools }, detail, wings };
}

function down(c: Core, owner: Control) {
  const { hit, id, enabled } = owner, taps = new TapWatch(), pointer = 1;
  const end = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  expect(c.handRest(owner)).toBe(true);
  taps.begin({ id, pointer, ...end, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
  const release = (up: boolean, page: Composed) => releaseHand(c, taps, { pointer, id, enabled }, pointer,
    up, undefined, p => page.controls.find(b => p.x >= b.hit.x && p.x < b.hit.x + b.hit.width &&
      p.y >= b.hit.y && p.y < b.hit.y + b.hit.height) ?? null, end);
  return { taps, pointer, end, release };
}

it('Registry trial retains both first instructions and effects during all seven cold measurements', () => {
  const c = earn();
  projection.set(c, measureHandArclet(c, specimen, lineMeasure('small')));
  const base = carried(c), start = measure(c);
  const save = () => JSON.stringify([c.state(), c.replay(), c.ui().lessonsSeen, specimen]);
  const saved = save(), list = owners(base.page);
  expect(list).toHaveLength(start.faces.length + inputs.tools.order.length);
  expect(start.faces).toHaveLength(3);
  expect(room100).toBeGreaterThan(0);
  expect(start.slots.gap).toBeGreaterThanOrEqual(room100);
  expect(start.slots.lines).toHaveLength(lesson.length);
  console.info('Opening', JSON.stringify({ window: c.layout(), charges: c.state()!.charges,
    held: !!loadedLaid(...keys), prepared: base.prepared, targets: targets(base.page),
    text: marks(base.page), specimen: start.slots }));
  const defects: string[] = [];
  function inspect(page: Composed, where: string) {
    const drawn = marks(page), ink = plain(drawn.map(m => m.text).join(' '));
    const first = Math.min(...owners(page).map(b => Math.min(b.drawn.y, ...b.over.map(i => i.rect.y))));
    for (const key of lesson) {
      const matches = drawn.filter(m => plain(m.text) === plain(words(key)));
      if (matches.length !== 1 || matches.some(m => m.fit !== 1 ||
          first - m.rect.y - m.rect.height < room100 * c.layout().pxPerUnit)) defects.push(where + ': ' + key);
    }
    for (const f of start.faces) {
      const fields = [f.title, f.effect, ...f.mount ? [f.mount.gains] : []];
      if (c.ui().handDetail && f.mount) {
        const what = c.ui().handDetail!;
        if ('card' in what && start.faces[what.card] === f) fields.push(f.mount.benefit);
      }
      for (const e of fields) if (!ink.includes(plain(saidBy(e)))) defects.push(where + ': ' + saidBy(e));
    }
  }
  inspect(base.page, 'rest');
  for (const owner of list) {
    const press = down(c, owner);
    const landing = carried(c);
    inspect(landing.page, 'down ' + owner.id);
    c.handRested(settingNumber('level_up_long_press_s'));
    const held = carried(c), probe = measure(c);
    inspect(held.page, owner.id);
    console.info('Read', JSON.stringify({ owner: owner.id, detail: c.ui().handDetail, targets: targets(held.page),
      text: marks(held.page), prepared: held.prepared, generated: probe.detail, wings: probe.wings }));
    expect(press.release(true, held.page)).toBeNull();
    expect(c.ui().handDetail == null).toBe(true);
    expect(carried(c).key).toBe(base.key);
    expect(save()).toBe(saved);
  }
  expect(defects, 'Missing or obstructed first-hand words').toEqual([]);
});

it('Registry trial preserves cold cancellation and the original fresh pick without a receipt', () => {
  const c = earn(), first = carried(c);
  const before = JSON.stringify([c.state(), c.replay(), c.ui().lessonsSeen]);
  expect(loadedLaid(...keys)).toBeNull();
  expect(c.prepareHand(specimen, structuredClone(specimen))).toBeNull();
  const card = owners(first.page).find(b => b.id === 'card:0')!;
  const other = owners(first.page).find(b => b.id === 'card:1')!;
  const { taps, pointer, end, release } = down(c, card);
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const destination = { x: other.hit.x + other.hit.width / 2, y: other.hit.y + other.hit.height / 2 };
  const inside = ({ x, y }: typeof end, { hit }: Control) =>
    x >= hit.x && x < hit.x + hit.width && y >= hit.y && y < hit.y + hit.height;
  expect(inside(end, card)).toBe(true);
  expect(inside(end, other)).toBe(false);
  expect(inside(destination, other)).toBe(true);
  expect(inside(destination, card)).toBe(false);
  expect(taps.stays(pointer, destination.x, destination.y, (x, y) => stick.rests(x, y))).toBe(false);
  c.handRested(settingNumber('level_up_long_press_s'));
  expect(c.ui().handDetail).toEqual({ card: 0 });
  expect(release(false, first.page)).toBeNull();
  expect(c.handLift()).toBe('none');
  expect(carried(c).key).toBe(first.key);
  expect(JSON.stringify([c.state(), c.replay(), c.ui().lessonsSeen])).toBe(before);
  const fresh = down(c, card);
  expect(fresh.release(true, first.page)?.id).toBe(card.id);
  expect(c.act(card.id)).toBe('input');
  expect(JSON.stringify(specimen)).toBe(source);
});

// The real lazy reader is used here only, AFTER the two cold cases. The
// synchronous gate checks registry membership, not GPU or kit residency.
it('A held first hand admits code drawn health without moving a landed finger or any of seven owners', async () => {
  expect(loadedLaid(...keys)).toBeNull();
  const late = earn(), carriedStart = carried(late);
  const on = owners(carriedStart.page).find(b => b.id === 'card:0')!;
  const landing = down(late, on);
  const file = (await loadLaid(...keys))!;
  expect(file).not.toBeNull();
  expect(loadedLaid(...keys)).toBe(file);
  expect(file).toEqual(specimen);
  expect(file).not.toBe(specimen);
  const start = (c: Core, held = file) => measureHandArclet(c, held, lineMeasure('small'))!;
  type Press = ReturnType<typeof down>;
  type Receipt = ReturnType<NonNullable<ReturnType<Core['prepareHand']>>>;
  type Picture = { key: string; picture: Composed; frame: Receipt };
  function offer(c: Core, project: ReturnType<typeof start>, previous: Composed | null,
      press?: Press, mixed = false, ready = true) {
    const received: Picture[] = [];
    const taps = press?.taps ?? new TapWatch();
    const tap = press && taps.waiting(press.pointer);
    const control = tap && previous?.controls.find(b => b.id === tap.id);
    const rest = tap && control ? { pointer: tap.pointer, id: control.id, enabled: control.enabled } : null;
    let gate = 'before registry';
    const ownership = { previous, rest, taps, mixed,
      accepts: (p: Composed) => {
        const rejected = p.items.flatMap(i => i.kind !== 'text' && i.piece &&
          COMMITTED.parts[i.piece.part] === undefined ? [i.piece] : []);
        const unknown = rejected.filter(piece => codeOf(COMMITTED, piece) === null);
        const accepted = ready && p.items.every(i =>
          i.kind === 'text' || !i.piece || COMMITTED.parts[i.piece.part] !== undefined ||
          codeOf(COMMITTED, i.piece) !== null);
        gate = !ready ? 'not ready' : accepted ? 'registry accepted' : 'unknown piece';
        console.info('Registry', JSON.stringify({ gate, rejected: rejected.map(p => p.part),
          unknown: unknown.map(p => p.part), owner: rest?.id, detail: c.ui().handDetail }));
        return accepted;
      },
      receive: (picture: Composed, key: string, frame: Receipt) => received.push({ picture, key, frame }) };
    const input = { lastDevice: 'pointer' as const, fingerLast: true, ownership };
    const page = project?.(input, carried(c).opt) ?? null;
    if (!received.length || !page) console.info('Decline', JSON.stringify({ gate, mixed, ready,
      contact: previous !== null && !!press, owner: rest?.id, detail: c.ui().handDetail,
      returned: !!page, receipts: received.length }));
    return { page, received };
  }
  const switched = offer(late, start(late), carriedStart.page, landing);
  const stayed = switched.page ?? carriedStart.page;
  const after = owners(stayed).find(b => b.id === on.id)!;
  console.info('Landing', JSON.stringify({ held: file === loadedLaid(...keys), id: on.id,
    before: on.hit, after: after.hit, center: landing.end }));
  expect(after.hit, 'An already landed card moved when the generated hand became available').toEqual(on.hit);
  expect(switched).toEqual({ page: null, received: [] });
  expect(landing.release(false, stayed)).toBeNull();
  const c = earn(), draw = start(c);
  const saved = () => JSON.stringify([c.state(), c.replay(), c.ui().lessonsSeen, file]);
  const before = saved();
  const declined = { page: null, received: [] };
  expect(offer(c, start(c, structuredClone(file)), null)).toEqual(declined);
  expect(offer(c, start(c), null, undefined, false, false)).toEqual(declined);
  expect(offer(c, start(c), null, undefined, true)).toEqual(declined);
  const shown = (previous: Composed | null, press?: Press) => {
    const { page, received } = offer(c, draw, previous, press);
    expect(received).toHaveLength(1);
    const receipt = received[0]!;
    expect(receipt.picture).toBe(page);
    expect(receipt.frame.current(file, page)).toBe(true);
    expect(receipt.frame.current(specimen, page)).toBe(false);
    expect(receipt.frame.current(file, { ...receipt.picture })).toBe(false);
    expect(receipt.key).not.toContain('generated hand lesson/');
    const snapshot = marks(receipt.picture);
    for (const key of lesson) {
      const range = receipt.picture.depths!.filter(r => r.name.endsWith('/' + key));
      expect(range).toHaveLength(1);
      const { from, to } = range[0]!;
      const ink = receipt.picture.items.slice(from, to).filter(i => i.kind === 'text').map(i => i.text);
      expect(ink).toEqual([words(key)]);
      expect(snapshot.filter(m => m.text === words(key) && m.fit === 1 && !m.clip)).toHaveLength(1);
    }
    return receipt;
  };
  const first = shown(null), baseline = targets(first.picture), fixed = marks(first.picture);
  expect(baseline).toHaveLength(7);
  // Preserve the exact original parts-only decision as a counterfactual.
  // A painted register entry and a by-code ramp are different kinds of proof.
  const items = first.picture.items;
  const original = items.every(i =>
    i.kind === 'text' || !i.piece || COMMITTED.parts[i.piece.part] !== undefined);
  const unknown = items.flatMap(i => i.kind !== 'text' && i.piece &&
    COMMITTED.parts[i.piece.part] === undefined && codeOf(COMMITTED, i.piece) === null ? [i.piece.part] : []);
  const health = items.flatMap(i => {
    if (i.kind === 'text' || i.piece?.part !== 'bar.fill.red' || i.alpha <= 0 ||
        COMMITTED.parts[i.piece.part] !== undefined || i.well?.piece.part !== 'bar.health.track') return [];
    const code = codeOf(COMMITTED, i.piece);
    const r = i.rect, clip = i.clip ?? r;
    const width = Math.min(r.x + r.width, clip.x + clip.width, c.layout().widthPx) - Math.max(r.x, clip.x, 0);
    const height = Math.min(r.y + r.height, clip.y + clip.height, c.layout().heightPx) - Math.max(r.y, clip.y, 0);
    return code?.row.kind === 'ramp' && width > 0 && height > 0
      ? [{ part: code.name, kind: code.row.kind, rect: r, alpha: i.alpha, area: width * height }] : [];
  });
  console.info('ByCode', JSON.stringify({ original, unknown, health }));
  expect(original).toBe(false);
  expect(unknown).toEqual([]);
  expect(health.length).toBeGreaterThan(0);
  const facts = measure(c);
  const every = plain(fixed.map(m => m.text).join(' '));
  for (const face of facts.faces) {
    for (const e of [face.title, face.effect, ...face.mount ? [face.mount.gains] : []])
      expect(every).toContain(plain(saidBy(e)));
  }
  console.info('HeldOpening', JSON.stringify({ targets: baseline, text: fixed, keyBytes: Buffer.byteLength(first.key) }));
  let last = first;
  for (const item of owners(first.picture)) {
    const owner = owners(last.picture).find(b => b.id === item.id)!;
    const finger = down(c, owner);
    const pressed = shown(last.picture, finger);
    expect(targets(pressed.picture)).toEqual(baseline);
    expect(pressed.key).toBe(first.key);
    c.handRested(settingNumber('level_up_long_press_s'));
    const read = shown(pressed.picture, finger);
    expect(pressed.frame.current(file, pressed.picture)).toBe(false);
    expect(read.key).not.toBe(first.key);
    expect(targets(read.picture)).toEqual(baseline);
    const all = marks(read.picture), extra = all.slice(fixed.length);
    expect(all.slice(0, fixed.length)).toEqual(fixed);
    expect(extra.length).toBeGreaterThan(0);
    const detail = c.ui().handDetail!;
    const notes = plain(extra.map(m => m.text).join(' '));
    if ('card' in detail) {
      expect(owner.id).toBe('card:' + detail.card);
      const face = facts.faces[detail.card]!;
      expect(notes).toContain(plain(saidBy(face.title)));
      if (face.mount) expect(notes).toContain(plain(saidBy(face.mount.benefit)));
    } else {
      expect(detail.tool).toBe(owner.name);
      expect(notes).toContain(plain(words('run.card.help_' + detail.tool.slice('tool '.length))));
    }
    console.info('HeldRead', JSON.stringify({ owner: item.id, detail, targets: targets(read.picture), extra }));
    expect(finger.release(true, read.picture)).toBeNull();
    expect(c.ui().handDetail == null).toBe(true);
    last = shown(read.picture);
    expect(last.key).toBe(first.key);
    expect(targets(last.picture)).toEqual(baseline);
    expect(saved()).toBe(before);
  }
  const pick = (page: Composed) => owners(page).find(b => b.id === 'card:0')!;
  const slide = down(c, pick(last.picture)), off = shown(last.picture, slide);
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const away = owners(off.picture).find(b => b.id === 'card:1')!.hit;
  expect(slide.taps.stays(slide.pointer, away.x + away.width / 2, away.y + away.height / 2,
    (x, y) => stick.rests(x, y))).toBe(false);
  expect(slide.release(true, off.picture)).toBeNull();
  last = shown(off.picture);
  expect(saved()).toBe(before);
  const fresh = down(c, pick(last.picture)), tapped = shown(last.picture, fresh);
  expect(fresh.release(true, tapped.picture)?.id).toBe('card:0');
  expect(c.act('card:0')).toBe('input');
  // Core.act queues the pick. It cannot invalidate the current rendered page by itself.
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(tapped.frame.current(file, tapped.picture)).toBe(true);
  const pressTick = c.state()!.clock.tick, pressGate = c.state()!.run.gateTick;
  expect(c.step()).toBe(true);
  expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: 0, by: 'pick', chosen: 0 });
  expect(c.state()!.clock.tick).toBe(pressTick);
  expect(c.state()!.run.gateTick).toBe(pressGate);
  expect(tapped.frame.current(file, tapped.picture)).toBe(false);
  expect(offer(c, draw, tapped.picture)).toEqual(declined);
  for (const problem of ['mixed', 'twin', 'resize']) {
    const other = earn(), session = start(other);
    const initial = offer(other, session, null);
    const old = initial.page!, finger = down(other, pick(old));
    if (problem === 'resize') {
      other.setWindow(windowOf('ipad'));
      other.setWindow(windowOf('phoneSideways'));
      expect(initial.received[0]!.frame.current(file, old)).toBe(false);
    }
    expect(offer(other, session, problem === 'twin' ? { ...old } : old, finger, problem === 'mixed')).toEqual(declined);
    expect(finger.release(false, old)).toBeNull();
    expect(offer(other, session, old)).toEqual(declined);
  }
  expect(file).toEqual(specimen);
  expect(JSON.stringify(specimen)).toBe(source);
});
