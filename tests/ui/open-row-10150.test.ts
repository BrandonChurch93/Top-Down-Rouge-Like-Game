// The ordinary second-deal checks only tap through this page. Audit the
// first deal itself, with the same live presenter and no synthetic lesson.
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { clockText } from '../../src/ui/bind';
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { BACK, createCore, releaseHand, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { restData } from '../../src/app/hand-moment/data';
import { handPointer } from '../../src/app/hand-pointer';
import type { HandFrame } from '../../src/app/hand-submit';
import type { TabletLift } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import type { Line } from '../../src/ui/card-lines';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, lay, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { pinnedRect, referenceSize, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo } from '../app/helpers';

const family = 'sideways_phone', pct = 100, { id, moment } = HAND_STANDARD, forms = formsOf();
const held = (screen: string, m: string) => loadedLayout(screen, m, family, pct);
const norm = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const say = (l: Line) => norm(words(l.key, l.vars));
const inside = (r: Rect, b: Rect) => r.x >= b.x && r.x + r.width <= b.x + b.width &&
  r.y >= b.y && r.y + r.height <= b.y + b.height;
const tools = ['reroll', 'hold', 'banish', 'skip'];
const targets = ['card:0', 'card:1', 'card:2', ...tools.map(name => 'run.card.tool_' + name)];
const shape = (page: Composed) => page.controls.filter(t => !t.unseen).map(t => [t.id, t.drawn, t.hit]);
const find = (p: Composed, which: string) => {
  const shown = p.controls.filter(t => t.id === which && t.enabled && !t.unseen && t.name !== 'card pane');
  expect(shown, which).toHaveLength(1);
  return shown[0]!;
};
type Ink = Extract<Item, { kind: 'text' }>;
const ink = (p: Composed, s: string) => p.items.filter((i): i is Ink =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && norm(i.text) === norm(s));
const paint = (p: Composed) => p.items.filter((i): i is Exclude<Item, Ink> => i.kind === 'rect' && i.alpha > 0);
const boxes = (page: Composed, part: string) => paint(page).filter(i => i.piece?.part === part).map(i => i.rect);

beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await forms.hold(family, pct, true);
  expect(forms.state(family, pct)).toBe('held');
});

// Submit the installed page on each beat, including the last locked beat.
// A lookup can rebind. It must not itself count as a submission.
function presenter(c: Core) {
  const taps = new TapWatch();
  let page: Composed | null = null, frame: HandFrame | null = null, key = '';
  let rest: { pointer: number; id: string; enabled: boolean; allow?: TabletLift } | null = null;
  const route = clerestoryRoute(c, () => ({ page, frame, key, rest, taps, stale: false,
    onHand: !!page, mixed: false, fingerLast: true, lastDevice: 'pointer' }));
  const pointer = handPointer(c, false, id, route, refresh, () => page?.controls ?? [], () => false, BACK,
    { taken: null, stale: false, get composed() { return page; }, busy: n => !!rest || taps.waits(n) || taps.other(n) });
  function refresh(): void {
    const state = c.state()!, facts = c.ui(), view = c.view(), flashing = c.flashing();
    const room = roomUnderBanner(id, held(id, moment)!, moment, c.banner(), m => held(id, m));
    let stock: LayoutFile | undefined;
    const original = bound(id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing,
      'presenter', false, value => { stock = value; });
    const dress = (f: LayoutFile) => overRide(underBanner(id, c.saveStands(), f, held)!);
    const ordinary = dress(original);
    const keyOf = (f: LayoutFile) => JSON.stringify([c.screen(), c.layout(), c.saveStands(), f.elements]);
    const composePage = (f: LayoutFile) => compose(f, c.layout(), { words, nameOf, scroll: {}, shut: c.shut,
      overScene: true, deviceScale: c.window().deviceScale, cut: p => !!COMMITTED.parts[p],
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
    const plan = route.transeptDeal() ? route.plan({ room, state, facts, view, flashing, original: stock ?? original, ordinary,
      dress, keyOf, composePage, lackingKey: null, ready: forms.state(family, pct) === 'held',
      kitHolds: p => p.items.every(i => i.kind === 'text' || !i.piece?.part.startsWith('plate.lesson')
        || lay(COMMITTED, i.piece, i.rect).kind !== 'stand_in') }) : null;
    if (plan?.kind === 'wait') throw Error('Unexpected wait with held forms');
    if (plan?.kind === 'reuse') return;
    if (plan?.kind === 'install') ({ next: page, receipt: frame, key } = plan);
    else {
      const next = keyOf(ordinary), seal = c.prepareHand(room.file, ordinary);
      if (page && key === next && pointer.reusableOrdinary() &&
          (seal ? frame?.current(room.file, page) : !frame)) return;
      key = next;
      page = composePage(ordinary);
      frame = seal?.(page) ?? null;
    }
    route.installed(page);
    pointer.installed(page, plan?.kind === 'install');
  }
  function draw(): Composed {
    refresh();
    const shown = page!;
    let renders = 0;
    pointer.present(shown, { visible: () => !c.halted() && !c.holding() && !c.fading() && c.screen().id === id,
      render(p) { expect(p).toBe(shown); renders++; return p; } }, surface => {
      if (frame) frame.submit(shown, surface);
      else surface.render(shown);
    });
    expect(renders).toBe(1);
    return shown;
  }
  function down(which: string) {
    const t = find(page!, which), { x, y, width, height } = t.hit;
    const pt = { x: x + width / 2, y: y + height / 2 };
    const event = { pointerId: 1, isPrimary: true, pointerType: 'touch' };
    expect(c.pressed(pt)).toBe(true);
    const gate = pointer.phoneDown(event, pt);
    if (!gate) throw Error('Refused painted press: ' + which);
    c.setRideDevice('touch');
    const hit = pointer.controlAt(pt)!;
    expect(hit.id).toBe(which);
    const landing = pointer.landing(gate, hit);
    if (!landing) throw Error('Refused landing: ' + which);
    taps.begin({ pointer: 1, screen: id + '/' + moment, id: which, ...pt, along: .5 });
    rest = { pointer: 1, id: which, enabled: hit.enabled, allow: landing.phoneAllow };
    pointer.hold(rest, event);
    return (seconds: number) => {
      const contact = rest!;
      rest = null;
      return releaseHand(c, taps, contact, 1, true, seconds, q => {
        const at = pointer.controlAt(q);
        if (!pointer.release(contact, event, q, at) || (at && contact.allow && !contact.allow(event, at))) return null;
        return at;
      }, pt);
    };
  }
  function locked(rect: Rect) {
    return pointer.phoneDown({ pointerId: 1, isPrimary: true, pointerType: 'touch' },
      { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }) === null;
  }
  return { draw, down, locked, install() { refresh(); return page!; } };
}

async function through(calm: boolean, flash: 'on' | 'reduced' | 'off') {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const ref = referenceSize(family), k = 1;
  const c = createCore({ saves, seed: SEED, handMoment: true, window: { touch: true, name: null,
    width: ref.width * k, height: ref.height * k, deviceScale: k,
    insets: { top: 0, bottom: 0, left: 0, right: 0 } } });
  c.store.setSetting('flashing', flash);
  c.setReduceMotion(calm ? 'on' : 'off');
  c.onLandAsk = () => {};
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  c.landAnswer(true);
  stepTo(c, id);
  expect(c.flashing()).toBe(calm && flash === 'on' ? 'reduced' : flash);
  const s = c.state()!, h = s.run.overlay;
  if (h?.kind !== 'hand') throw Error('Missing first deal');
  expect(h).toMatchObject({ handNo: 1, op: 1, level: 2 });
  expect([c.layout().family, c.store.textSizePct(), c.layout().pxPerUnit]).toEqual([family, pct, 1]);
  const faces = captureHandFaces(s);
  expect(faces.map(o => o.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const details = faces.map(o => [...(o.element ? [o.element] : []), o.partner!, ...o.body.slice(1),
    ...(o.mount ? [o.mount.stageWord, o.mount.name, o.mount.benefit] : [])].map(say));
  const all = [...new Set(details.flat())], help = tools.map(name => words('run.card.help_' + name));
  const facts = (p: Composed) => all.flatMap(v => ink(p, v).map(t => [v, t.rect]));
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
  const frozen = () => JSON.stringify([s.build, s.xp, s.charges, h.cards, picks(), c.ui().lessonsSeen, saves.account().first_ride]);
  const before = frozen(), app = presenter(c), steps = c.ui().handMoment!.steps!;
  const choices = (p: Composed) => p.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
  const lesson = (p: Composed) => ink(p, words(FIRST_CARD)).map(i => i.rect);
  const outline = (p: Composed) => ({ choices: choices(p).map(t => t.drawn), extra: facts(p),
    slots: boxes(p, 'slot.hud').length, bar: boxes(p, 'bar.xp.track'), lesson: lesson(p) });
  const frames = [], refused: boolean[] = [];
  for (let i = 0; i < steps; i++) {
    const m = structuredClone(c.ui().handMoment!);
    expect(m).toMatchObject({ name: 'entrance', step: i, steps });
    const page = app.draw();
    frames.push({ m, page, tick: s.run.gateTick, clock: words('run.hud.clock', { clock: clockText(s.clock.wave) }) });
    for (const t of page.controls) if (!t.unseen && targets.includes(t.id)) {
      expect(c.handRest(t)).toBe(false);
      refused.push(app.locked(t.drawn));
    }
    expect(frozen()).toBe(before);
    expect(c.step()).toBe(true);
  }
  const gate = frames.at(-1)!;
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(s.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);
  const installed = app.install(), cold = choices(installed).map(t => app.locked(t.drawn));
  const ready = app.draw(), row = choices(ready);
  console.info('First hand', JSON.stringify({ calm, flash, steps, input: h.inputFrom, last: gate.tick,
    opening: outline(frames[0]!.page), boundary: outline(gate.page), ready: outline(ready),
    cold, due: firstHandLesson(s, c.ui()), window: c.layout() }));
  expect(new Set(row.map(t => t.drawn.y)).size, 'first hand must open in one row, not a stack').toBe(1);
  expect(cold).toEqual([true, true, true]);
  expect(lesson(ready)).toHaveLength(1);
  expect(firstHandLesson(s, c.ui())?.keys).toEqual([FIRST_CARD, CARD_TOOLS]);
  expect(c.handSubmittedPair()).toBe(false);
  expect(picks()).toEqual([]);
  expect(frozen()).toBe(before);
  c.step();
  const settled = app.draw();
  expect(shape(settled)).toEqual(shape(ready));
  expect(refused.length).toBeGreaterThan(0);
  expect(refused.every(Boolean)).toBe(true);
  expect(c.layout().pxPerUnit).toBe(1);
  const left = row[0]!.drawn, right = row[2]!.drawn;
  expect(left.x).toBe(ref.width - right.x - right.width);
  expect(row[1]!.drawn.x + row[1]!.drawn.width / 2).toBe(ref.width / 2);
  expect(ready.controls.filter(t => !t.unseen && t.enabled).map(t => t.id).sort()).toEqual([...targets].sort());
  expect(row.map(t => t.id)).toEqual(['card:0', 'card:1', 'card:2']);
  for (const [i, t] of row.entries()) {
    expect(t.enabled && inside(t.drawn, c.layout().safe)).toBe(true);
    expect(t.drawn.y).toBe(row[0]!.drawn.y);
    if (i) expect(row[i - 1]!.drawn.x + row[i - 1]!.drawn.width).toBeLessThan(t.drawn.x);
  }
  const slots = boxes(ready, 'slot.hud'), track = boxes(ready, 'bar.xp.track');
  expect(slots).toHaveLength(12);
  expect(track).toHaveLength(1);
  // The two HUD counters use the same art as the moving card tags.
  const hud = held('hud', 'hud_wave')!.elements;
  const plates = (['gold', 'kills'] as const).map((name, i) => {
    const x = i ? 655.5 : 566, y = 26, width = 81.5, height = 21;
    const source = hud.filter(e => e.name === name + ' plate');
    expect(source).toEqual([{ name: name + ' plate', part: 'pill.dark.plain', role: 'read',
      pin: 'top_right', box: [x, y, width, height] }]);
    const at = hud.indexOf(source[0]!);
    expect(hud[at + 1]).toMatchObject({ name: name + ' icon', part: i ? 'icon.boss_skull' : 'icon.coin' });
    expect(hud[at + 2]).toMatchObject({ name, text_key: 'run.hud.' + name });
    return pinnedRect(c.layout(), { x, y, width, height }, 'top_right');
  });
  const tags = (p: Composed) => {
    const pills = boxes(p, 'pill.dark.plain');
    for (const plate of plates) {
      const match = pills.filter(t => t.x === plate.x && t.y === plate.y &&
        t.width === plate.width && t.height === plate.height);
      expect(match).toHaveLength(1);
      pills.splice(pills.indexOf(match[0]!), 1);
    }
    const remaining = new Set(pills);
    for (const { id, drawn: b } of choices(p)) {
      const face = faces[row.findIndex(t => t.id === id)]!;
      const own = pills.filter(t => t.x >= b.x && t.x + t.width <= b.x + b.width &&
        t.y < b.y && t.y + t.height > b.y);
      expect(own).toHaveLength(face.badges.length);
      for (const tag of own) expect(remaining.delete(tag)).toBe(true);
    }
    expect(remaining.size).toBe(0);
    return pills;
  };
  const badges = (p: Composed) => paint(p).filter(a => a.piece?.part === 'badge.count' || a.piece?.part === 'badge.count.wide');
  expect(tags(ready)).toHaveLength(faces.flatMap(o => o.badges).length);
  expect(ink(ready, words('run.card.badge_new'))).toHaveLength(3);
  const gearBottom = Math.max(...slots.map(t => t.y + t.height));
  const toolsTop = Math.min(...badges(ready).map(t => t.rect.y));
  for (const t of ready.controls.filter(v => targets.includes(v.id))) {
    expect(t.drawn).toEqual(t.hit);
    expect(Math.min(t.drawn.width, t.drawn.height)).toBeGreaterThanOrEqual(48);
  }
  expect(facts(ready)).toEqual([]);
  for (const [owner, target] of targets.entries()) {
    const release = app.down(target);
    c.handRested(restData().longPressS / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(facts(app.draw())).toEqual([]);
    c.handRested(restData().longPressS);
    expect(c.ui().handDetail).toEqual(owner < 3 ? { card: owner } : { tool: find(ready, target).name });
    const read = app.draw();
    expect(lesson(read)).toEqual(lesson(ready));
    expect(shape(read)).toEqual(shape(ready));
    for (const extra of all) expect(ink(read, extra)).toHaveLength(details[owner]?.includes(extra) ? 1 : 0);
    for (const [idx, caption] of help.entries()) expect(ink(read, caption)).toHaveLength(owner === 3 + idx ? 1 : 0);
    for (const value of details[owner] ?? []) {
      const t = ink(read, value)[0]!, lines = t.told ?? [t.text];
      expect(norm(lines.join(' '))).toBe(value);
      expect(!t.clip && !t.ends && !t.fade && (t.fit ?? 1) === 1 && inside(t.rect, c.layout().safe)).toBe(true);
      for (const line of lines) expect(lineMeasure('small', t.weight, t.tracking)!(line, t.sizePx)).toBeLessThanOrEqual(t.rect.width + .01);
    }
    expect(boxes(read, 'slot.hud')).toEqual(slots);
    expect(boxes(read, 'bar.xp.track')).toEqual(track);
    expect(frozen()).toBe(before);
    expect(release(restData().longPressS)).toBeNull();
    const cleared = app.draw();
    expect(c.ui().handDetail).toBeNull();
    expect(facts(cleared)).toEqual([]);
    expect(shape(cleared)).toEqual(shape(ready));
    expect(cleared.items).toEqual(settled.items);
    expect(frozen()).toBe(before);
  }

  // Collect every affected step rather than exiting at the first missing track.
  const failures = new Map<string, number[]>(), lifted = new Set<number>(), pulseSteps: number[] = [];
  function compare(i: number, issue: string, got: unknown, want: unknown) {
    if (JSON.stringify(got) !== JSON.stringify(want)) failures.set(issue, [...(failures.get(issue) ?? []), i]);
  }
  const strengths = (p: Composed, text: string) => ink(p, text).map(t => t.alpha);
  for (const [i, { m, page, clock }] of frames.entries()) {
    compare(i, 'lesson', lesson(page), lesson(ready));
    compare(i, 'tools not taught', ink(page, words(CARD_TOOLS)), []);
    compare(i, 'no competing hint', ink(page, words('run.card.hint_read_all')), []);
    compare(i, 'private', facts(page), []);
    compare(i, 'build', boxes(page, 'slot.hud'), slots);
    compare(i, 'track', boxes(page, 'bar.xp.track'), track);
    compare(i, 'tag clearance', tags(page).every(t => t.y >= gearBottom + 2), true);
    compare(i, 'counts clearance', choices(page).every(t => t.drawn.y + t.drawn.height <= toolsTop - 2), true);
    compare(i, 'clock', strengths(page, clock), m.stage.centre ? [m.stage.centre] : []);
    const heading = m.stage.words?.light ?? 0;
    compare(i, 'title', strengths(page, words('run.card.title')), heading ? [heading] : []);
    const gold = paint(page).filter(a => a.piece?.part === 'bar.fill.gold' &&
      a.well?.piece.part === 'bar.xp.track').map(a => a.alpha);
    const pulse = m.parts.xpPulse === null ? 0 : c.flashing() === 'on' ? Math.sin(Math.PI * m.parts.xpPulse) : 1;
    compare(i, 'gold', gold, pulse ? [pulse] : []);
    if (gold.length) pulseSteps.push(i);
    const badges = paint(page).filter(a => a.piece?.part === 'badge.count' || a.piece?.part === 'badge.count.wide');
    compare(i, 'counts', badges.map(a => a.alpha), m.parts.tools ? Array(4).fill(m.parts.tools) : []);
    const visible = m.parts.cards.flatMap((v, j) => v.light && v.rise ? [row[j]!.id] : []);
    compare(i, 'order', choices(page).map(t => t.id), visible);
    compare(i, 'EVO', ink(page, words('run.card.partner_evo')).length, visible.length);
    compare(i, 'New', ink(page, words('run.card.badge_new')).length, visible.length);
    compare(i, 'live while locked', page.controls.filter(t => t.enabled && !t.unseen &&
      (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_'))).length, 0);
    for (const [j, face] of faces.entries()) {
      const target = row[j]!, box = target.drawn, share = m.parts.cards[j]!;
      const light = share.light * (1 - (1 - share.rise) ** 3);
      const shown = choices(page).find(t => t.id === target.id);
      for (const label of [nameOf(face.card.item!), say(face.effect)]) {
        compare(i, label, strengths(page, label), light ? [light] : []);
        compare(i, 'fitted ' + label, ink(page, label).every(a => shown && inside(a.rect, shown.drawn)
          && !a.clip && !a.fade && !a.ends && (a.fit ?? 1) === 1), true);
      }
      if (!shown) continue;
      const b = shown.drawn;
      compare(i, 'column ' + j, [b.x, b.width, b.height], [box.x, box.width, box.height]);
      compare(i, 'rise ' + j, b.y >= box.y && inside(b, c.layout().safe) && (share.rise !== 1 || b.y === box.y), true);
      if (b.y > box.y) lifted.add(j);
      compare(i, 'pips ' + j, boxes(page, 'pips').filter(r => inside(r, b)).length, 5);
      for (const item of [face.card.item!, ...face.partners]) compare(i, 'icon ' + item,
        paint(page).some(a => a.art?.address === itemAddress(item) && !a.clip && inside(a.rect, b)), true);
    }
  }
  compare(steps - 1, 'unlock footprints', shape(gate.page), shape(ready));
  const issues = [...failures].map(([kind, at]) => [kind, at[0], at.at(-1), at.length]);
  console.info('Row audit', JSON.stringify({ calm, flash, pulseSteps, lifted: [...lifted], issues }));
  expect(issues).toEqual([]);
  expect([...lifted]).toEqual(calm ? [] : [0, 1, 2]);
  expect(pulseSteps.length).toBeGreaterThan(0);
  expect(pulseSteps.at(-1)! - pulseSteps[0]! + 1).toBe(pulseSteps.length);
  const selected = app.down('card:0')(0)!;
  expect(selected.id).toBe('card:0');
  expect(c.act(selected.id, selected.along)).toBe('input');
  for (let n = handLimit(); s.run.overlay?.kind === 'hand' && n > 0; n--) c.step();
  expect(s.run.overlay?.kind).not.toBe('hand');
  expect(picks()).toEqual([0]);
  expect(s.build.weapons.map(w => w.item)).toContain('knight_lance');
  expect(c.ui().lessonsSeen).toContain(FIRST_CARD);
  expect(c.ui().lessonsSeen).not.toContain(CARD_TOOLS);
}

it('raises the first uncut unit row before taking one new tap', () => through(false, 'on'));
it('keeps first-deal details private as the steady row rises', () => through(false, 'reduced'));
it('shows all first-hand beats without a flash', () => through(false, 'off'));
it('holds the calm first row still while fading in', () => through(true, 'on'));
it('keeps the calm first row private with flashing off', () => through(true, 'off'));
