// The normal Core keeps its moment on at rest. The detached geometry
// witness below earns a separate hand; it cannot authorize a substitution.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { reserveHandArcade } from '../../src/ui/binders/g2/hand-arcade';
import { measureHandArchway } from '../../src/ui/binders/g2/hand-archway';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { reserveHandJamb } from '../../src/ui/binders/g2/hand-jamb';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { planHandMantle } from '../../src/ui/binders/g2/hand-mantle';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLaid, loadLaid } from '../../src/ui/laid';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, makeCore, SEED, toHand, windowOf } from '../app/helpers';

const family = 'sideways_phone';
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const key = ['level_up', 'hand_standard', family, 150] as const;
beforeAll(async () => {
  await widths();
  await loadLayout(...key);
  await loadLaid(...key);
  await loadLayout('teach_captions', HAND_MOMENTS.first, family, 100);
});

function earn(c: Core) {
  c.setTextSize(150);
  c.setRideDevice('touch');
  toHand(c);
  return c;
}
function fresh(c: Core, file: LayoutFile) {
  const elements = structuredClone(file.elements);
  const refs = bindGeneratedLesson(elements, file, c.state()!, c.ui());
  const faces = bindGeneratedFace(elements, file, c.state()!, c.ui());
  return { elements, refs, faces };
}
function outer(c: Core, file: LayoutFile) {
  const state = c.state()!, h = state.run.overlay, ui = c.ui(), f = ui.handMoment;
  if (h?.kind !== 'hand') return null;
  return reserveHandJamb(file, state, ui, finger, c.layout(), {
    ride: state, window: c.layout(), screen: c.screen().id, moment: c.screen().moment, source: file,
    scale: c.store.textSizePct() / 100, handNo: h.handNo, op: h.op, cards: h.cards.slice(),
    before: f?.before ?? null, by: f?.by ?? null, chosen: f?.chosen ?? null,
    frame: f?.name ?? null, step: f?.step ?? null, steps: f?.steps ?? null, swap: f?.parts.swap ?? null,
  });
}
function carried(c: Core) {
  const screen = c.screen(), lay = c.layout(), pct = c.store.textSizePct();
  const sibling = (moment: string) => loadedLayout(screen.id, moment, lay.family, pct);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const laid = bound(screen.id, room.file, c.state(), c.ui(), !c.fixed(), room.sibling, c.view(), c.flashing());
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, cut: part => COMMITTED.parts[part] !== undefined, well: (p, box) => wellOf(COMMITTED, p, box),
    iconWidth: (p, height) => iconWidth(COMMITTED, p, height), shut: c.shut };
  const content = JSON.stringify([screen, false, lay, pct, options.scroll, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, lay, options);
  // Measure this composition, not a display. No kit submission or credit.
  return { page, content, prepared: !!seal, options };
}
const plain = (s: string) => s.replace(/[\s\u2060]+/g, '');
const visible = (page: Composed) => page.items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0
    ? [{ text: i.told?.join(' ') ?? i.text, rect: i.rect, fit: i.fit ?? 1, clip: i.clip }] : []);

type Command = ReturnType<Parameters<typeof reserveHandArcade>[2]>;
const primary = { pointerType: 'touch', pointerId: 1, isPrimary: true };
const targets = (page: Composed) => page.controls.map(b => [b.id, b.name, b.hit, b.drawn, b.enabled, b.unseen]);
function live() {
  const c = earn(createCore({ seed: SEED, window: windowOf('phoneSideways'), handMoment: true }));
  for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) c.step();
  expect(c.ui().handMoment?.name).toBe('rest');
  return c;
}

// Model the page's register gate and its synchronous visible surface. No
// textures, GPU, loader, synthetic hand, UI patch or lesson grant.
function trial(c: Core) {
  const file = loadedLaid(...key)!, taps = new TapWatch();
  const command: Command = { ...finger, taps, page: null, rest: null, mixed: false, stale: false };
  const plan = reserveHandArcade(c, file, () => ({ ...command }));
  expect(plan).not.toBeNull();
  const options = carried(c).options;
  const draw = (ready = true) => plan!.draw(options, page => ready && page.items.every(i =>
    i.kind === 'text' || !i.piece || !/^(card\.frame\.|button\.round\.)/.test(i.piece.part) ||
    rowOf(COMMITTED, i.piece) !== null));
  const recorded: Composed[] = [];
  function show() {
    const frame = draw();
    expect(frame).not.toBeNull();
    const { page, key: content, frame: receipt } = frame!;
    expect(receipt.current(file, page)).toBe(true);
    receipt.submit(page, { visible: () => true, render(p) { recorded.push(p); return p; } });
    expect(recorded.at(-1)).toBe(page);
    expect(receipt.current(file, page)).toBe(true);
    command.page = page;
    return { page, content, prepared: !!receipt, receipt };
  }
  function begin(owner: Composed['controls'][number]) {
    const { id, hit, enabled } = owner, pointer = primary.pointerId;
    const at = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
    taps.begin({ pointer, id, ...at, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
    command.rest = { pointer, id, enabled };
    expect(plan!.landed(primary)).toBe(true);
    return at;
  }
  function lift() {
    taps.lift(primary.pointerId);
    command.rest = null;
  }
  return { command, plan: plan!, file, show, draw, begin, lift, taps };
}

it('Holding the earned Lance shows the Halo benefit alongside both other main effects', () => {
  const c = live();
  const first = carried(c), file = loadedLaid(...key)!;
  const { refs, faces } = fresh(c, file);
  expect(refs.map(e => e.text_key)).toEqual([FIRST_CARD]);
  expect(faces.map(f => f.facts.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const saved = JSON.stringify([c.state(), c.replay(), file, loadedLayout(...key), c.ui().lessonsSeen]);
  const reserve = trial(c), standing = reserve.show();
  const owner = standing.page.controls.find(b => b.id === 'card:0' && b.name.startsWith('card '))!;
  expect(c.handRest(owner)).toBe(true);
  reserve.begin(owner);
  c.handRested(settingNumber('level_up_long_press_s'));
  expect(c.ui().handDetail).toEqual({ card: 0 });
  const held = reserve.show(), drawn = visible(held.page);
  expect(targets(held.page)).toEqual(targets(standing.page));
  const keyContent = JSON.parse(held.content) as unknown[];
  const hosts = keyContent.at(-1) as LayoutFile['elements'];
  const shade = hosts.find(e => e.name === 'hint shade')!.box!;
  const tagTop = Math.min(...hosts.filter(e => e.role === 'row').flatMap(e => e.children!
    .filter(k => k.name.startsWith('badge ')).map(k => e.box![1] + k.box![1])));
  const gap = tagTop - shade[1] - shade[3];
  expect(gap).toBeGreaterThanOrEqual(inputs.lesson.tight_clear_pt);
  expect(gap).toBeCloseTo(12.25, 2);
  expect(hosts.find(e => e.text_key === FIRST_CARD)!.depth).toBeUndefined();
  expect(standing.receipt.current(file, standing.page)).toBe(false);
  const needed = [faces[0]!.mount!.benefit, ...faces.map(f => f.effect)].map(e => saidBy(e));
  const labels = plain(drawn.map(i => i.text).join(' '));
  const observed = needed.filter(line => labels.includes(plain(line)));
  console.info('Live frame', JSON.stringify({ layout: c.layout(), moment: c.ui().handMoment,
    due: firstHandLesson(c.state()!, c.ui()), open: c.ui().handOpen, before: !!reserve, prepared: held.prepared,
    charges: c.state()!.charges, targets: held.page.controls.map(b => [b.id, b.name, b.hit, b.drawn, b.enabled]),
    needed, observed, drawn, gap, original: visible(first.page), standing: visible(standing.page) }));
  reserve.lift();
  expect(c.handLift()).toBe('read');
  const back = reserve.show();
  expect(back.content).toBe(standing.content);
  expect(back.page).toEqual(standing.page);
  expect(JSON.stringify([c.state(), c.replay(), file, loadedLayout(...key), c.ui().lessonsSeen])).toBe(saved);
  expect(carried(c).content).toBe(first.content);

  // Independently measure the three detached components in their declared
  // domain. Never pass this hand, hosts, stamp or reservation to the live one.
  const probe = earn(makeCore('phoneSideways')), state = probe.state()!, ui = probe.ui(), lay = probe.layout();
  const jamb = outer(probe, file);
  const measure = (area: NonNullable<typeof jamb>['offer']) => {
    const arch = measureHandArchway(fresh(probe, file).elements, file, state, ui, lay, area, finger);
    return arch?.(fresh(probe, file).elements, file, state, ui, lay, area, finger);
  };
  if (jamb) {
    const area = jamb.offer;
    const standing = measureHandArchway(fresh(probe, file).elements, file, state, ui, lay, area, finger);
    const fit = standing?.(fresh(probe, file).elements, file, state, ui, lay, area, finger);
    const shade = jamb.head.find(e => e.name === 'hint shade')!.box!;
    const clearance = jamb.offer.y - shade[1]! - shade[3]!;
    const room = handRoom(loadedLayout('teach_captions', HAND_MOMENTS.first, family, 100)!)!;
    const dy = Math.max(0, room - clearance);
    const strict = measure({ ...jamb.offer, y: jamb.offer.y + dy, height: jamb.offer.height - dy });
    const mantle = fit && planHandMantle(file, state, ui, lay, fit.rows, finger);
    const landing = carried(probe).page.controls.find(b => b.id === 'card:0' && b.name.startsWith('card '))!;
    expect(probe.handRest(landing)).toBe(true);
    probe.handRested(settingNumber('level_up_long_press_s'));
    const heldRows = standing?.(fresh(probe, file).elements, file, state, ui, lay, area, finger)?.rows;
    const read = heldRows && mantle?.(file, state, ui, lay, heldRows, finger);
    console.info('Detached measurements', JSON.stringify({ area, clearance, room, strict: !!strict,
      min: fit?.minimum, heights: fit?.heights, rows: fit?.rows.map(r => r.box), read: read?.row,
      renewedOuter: !!outer(probe, file), header: jamb.head.map(e => [e.name, e.box]),
      tools: jamb.tools.map(e => [e.name, e.box, e.children?.map(k => [k.box, saidBy(k)])]),
      fields: jamb.faces.map(f => [f.facts, wordWidth(f.effect, file), f.demand]) }));
    expect(probe.handLift()).toBe('read');
  }
  expect(observed, 'Simultaneous first-hand effects and mount benefit').toEqual(needed);
});

function close(c: Core) {
  const seen = () => c.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS);
  expect(seen()).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  const hand = c.state()!.run.overlay;
  for (let i = 0; i < handLimit() && c.state()!.run.overlay === hand; i++) c.step();
  expect(c.state()!.run.overlay).not.toBe(hand);
  return seen();
}

it('Every offered card and ready tool keeps one set of targets and the first instruction through lift', () => {
  const c = live(), t = trial(c), base = t.show(), { faces } = fresh(c, t.file);
  const saved = JSON.stringify([c.state(), c.replay(), t.file, c.ui().lessonsSeen]);
  const reads = base.page.controls.filter(b => b.id.startsWith('card:') || b.name.startsWith('tool '));
  expect(reads).toHaveLength(faces.length + inputs.tools.order.length);
  for (const b of reads) {
    const on = t.command.page!.controls.find(a => a.id === b.id)!;
    expect(c.handRest(on)).toBe(true);
    t.begin(on);
    expect(t.show().content).toBe(base.content);
    c.handRested(settingNumber('level_up_long_press_s'));
    const held = t.show(), page = held.page, lines = visible(page);
    const ink = plain(lines.map(i => i.text).join(' '));
    expect(targets(page)).toEqual(targets(base.page));
    expect(page.depths!.filter(d => d.name === HAND_DEPTHS.pip)).toHaveLength(faces.length);
    expect(lines.filter(l => l.text === words(FIRST_CARD))).toHaveLength(1);
    expect(lines.some(l => l.text === words(CARD_TOOLS))).toBe(false);
    const pictures = page.items.flatMap(i => i.kind !== 'text' && i.art ? [i.art.address] : []);
    for (const f of faces) {
      for (const field of [f.effect, f.title, f.kind, f.evo!, ...f.tags]) expect(ink).toContain(plain(saidBy(field)));
      for (const partner of f.facts.partners) expect(pictures).toContain(itemAddress(partner));
      if (f.mount) expect(ink).toContain(plain(saidBy(f.mount.gains)));
    }
    const detail = c.ui().handDetail!;
    if ('card' in detail) {
      const f = faces[detail.card];
      for (const line of f.facts.body) expect(ink.split(plain(words(line.key, line.vars)))).toHaveLength(2);
      expect(ink).toContain(plain(saidBy(f.partner!)));
      if (f.mount) for (const e of [f.mount.stageWord, f.mount.benefit]) expect(ink).toContain(plain(saidBy(e)));
      if (f.facts.element) expect(ink).toContain(plain(words(f.facts.element.key)));
    } else {
      const tool = detail.tool.slice('tool '.length);
      expect(ink).toContain(plain(words('menu.remap.' + tool) + words('run.card.help_' + tool)));
    }
    const k = c.layout().pxPerUnit;
    for (const i of page.items) {
      if (i.kind !== 'text' || i.alpha <= 0 || i.color.alpha <= 0 ||
          !reads.slice(0, faces.length).some(a => i.rect.y >= a.drawn.y && i.rect.y < a.drawn.y + a.drawn.height)) continue;
      expect(i.fit ?? 1).toBe(1);
      expect(i.clip).toBeUndefined();
      expect(i.sizePx / k).toBeGreaterThanOrEqual(inputs.floors.text_pt * t.file.text_scale);
    }
    console.info('Submitted owner', b.id, JSON.stringify(lines.map(l => l.text)));
    t.lift();
    expect(c.handLift()).toBe('read');
    expect(t.show().page).toEqual(base.page);
  }
  expect(JSON.stringify([c.state(), c.replay(), t.file, c.ui().lessonsSeen])).toBe(saved);
  expect(close(c)).toEqual([FIRST_CARD]);
});

it('A slide cannot transfer the read and a cancelled finger leaves a fresh tap available', () => {
  const c = live(), t = trial(c), first = t.show(), pointer = primary.pointerId;
  const on = first.page.controls.find(b => b.id === 'card:0')!;
  expect(c.handRest(on)).toBe(true);
  const at = t.begin(on), stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const other = first.page.controls.find(b => b.id === 'card:1')!;
  expect(t.taps.stays(pointer, other.hit.x + other.hit.width / 2, at.y, (x, y) => stick.rests(x, y))).toBe(false);
  c.handRested(settingNumber('level_up_long_press_s'));
  expect(c.ui().handDetail).toEqual({ card: 0 });
  expect(targets(t.show().page)).toEqual(targets(first.page));
  expect(releaseHand(c, t.taps, t.command.rest, pointer, false, undefined, () => null, null)).toBeNull();
  t.command.rest = null;
  expect(c.handLift()).toBe('none');
  const back = t.show();
  expect(back.content).toBe(first.content);
  const owner = back.page.controls.find(b => b.id === on.id)!;
  expect(c.handRest(owner)).toBe(true);
  const end = t.begin(owner);
  const tap = releaseHand(c, t.taps, t.command.rest, pointer, true, 0, p =>
    back.page.controls.find(b => p.x >= b.hit.x && p.x < b.hit.x + b.hit.width &&
      p.y >= b.hit.y && p.y < b.hit.y + b.hit.height) ?? null, end);
  expect(tap?.id).toBe(on.id);
  console.info('Fresh tap after slide', tap?.id, tap?.screen);
  t.command.rest = null;
  expect(close(c)).toEqual([FIRST_CARD]);
});

it('Unheld sources mixed contacts changed pictures and relayouts cannot acquire the reservation', () => {
  const c = live(), t = trial(c), read = () => t.command;
  expect(reserveHandArcade(c, null, read)).toBeNull();
  expect(reserveHandArcade(c, structuredClone(t.file), read)).toBeNull();
  expect(t.draw(false)).toBeNull();
  t.command.mixed = true;
  expect(t.draw()).toBeNull();
  t.command.mixed = false;
  const first = t.show();
  expect(reserveHandArcade(c, t.file, read)).toBeNull();
  t.command.taps = new TapWatch();
  expect(t.draw()).toBeNull();
  t.command.taps = t.taps;
  t.command.page = structuredClone(first.page);
  expect(t.draw()).toBeNull();
  t.command.page = first.page;
  const on = first.page.controls.find(b => b.id === 'card:0')!;
  expect(c.handRest(on)).toBe(true);
  t.begin(on);
  const owner = t.command.rest!;
  const original = t.taps.waiting(owner.pointer)!;
  t.taps.begin({ ...original });
  expect(t.draw()).toBeNull();
  t.taps.begin(original);
  t.command.rest = { ...owner };
  expect(t.draw()).toBeNull();
  t.command.rest = owner;
  c.handRested(settingNumber('level_up_long_press_s'));
  expect(reserveHandArcade(c, t.file, read)).toBeNull();
  const held = t.show();
  c.setWindow(windowOf('phoneSideways'));
  console.info('Same size window invalidated', held.receipt.current(t.file, held.page));
  expect(held.receipt.current(t.file, held.page)).toBe(false);
  expect(t.draw()).toBeNull();
});

it('Hidden replaced stale and interrupted pictures release neither lesson', () => {
  const c = live(), t = trial(c);
  const stale = t.draw()!, next = t.draw()!;
  expect(stale.frame.current(t.file, stale.page)).toBe(false);
  next.frame.submit(next.page, { visible: () => false, render: p => p });
  const copy = t.draw()!;
  copy.frame.submit(copy.page, { visible: () => true, render: p => structuredClone(p) });
  const changed = t.draw()!;
  changed.page.items.reverse();
  expect(changed.frame.current(t.file, changed.page)).toBe(false);
  const interrupted = t.draw()!;
  interrupted.frame.submit(interrupted.page, { visible: () => true, render(p) {
    t.command.stale = true;
    return p;
  } });
  expect(t.draw()).toBeNull();
  const seen = close(c);
  console.info('Unsubmitted words released', seen);
  expect(seen).toEqual([]);
});

it('Focus Banish controller loss and pause stay with their own owners', () => {
  const c = live(), t = trial(c), first = t.show();
  const charges = structuredClone(c.state()!.charges);
  c.handFocus(first.page.controls.find(b => b.id === 'card:0')!);
  expect(c.ui().handFocus).toEqual({ card: 0 });
  expect(t.draw()).toBeNull();
  expect(c.ui().handFocus).toEqual({ card: 0 });
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  expect(t.draw()).toBeNull();
  expect(c.state()!.charges).toEqual(charges);
  const ride = live(), other = trial(ride), prepared = other.draw()!;
  prepared.frame.submit(prepared.page, { visible: () => true, render(p) {
    ride.setControllerLost(true);
    return p;
  } });
  expect(other.draw()).toBeNull();
  expect(ride.act('run.ctrl.lost_resume')).toBe('screen');
  expect(ride.act('pause')).not.toBe('none');
  ride.step();
  expect(ride.state()!.run.pause).not.toBeNull();
  console.info('Separate owners', c.ui().handMode, ride.screen().id);
  expect(other.draw()).toBeNull();
});
