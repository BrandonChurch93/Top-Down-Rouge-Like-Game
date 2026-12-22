// Earned 100% tablet. Drive primary Touch and a synchronous visible surface;
// neither a browser, a kit readiness claim, nor a render of the GPU.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { handPressKey } from '../../src/app/hand-baton';
import { tablet, tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { alongOf, sliderOf } from '../../src/app/inputs/lists';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { bindHud } from '../../src/ui/bind';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { cloisterField } from '../../src/ui/binders/g2/hand-cloister';
import { bindHandCaption } from '../../src/ui/binders/g2/hand-caption';
import { handCards } from '../../src/ui/binders/hand-parts';
import { blockRect } from '../../src/ui/window-rule';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, onBar, type Composed } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { topFileOf } from '../../src/ui/hud-top';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { clean, saidBy, widths } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

type Draw = Parameters<typeof tablet>[1];
type Shot = { page: Composed; frame: Draw['frame']; laid: LayoutFile | null; key: string; serial: number };
const due = [FIRST_CARD, CARD_TOOLS], pct = 100, first = 'card:0';
const finger = (pointerId: number) => ({ pointerId, pointerType: 'touch', isPrimary: true });
const geometry = (p: Composed) => p.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn, t.over.map(i => i.rect)]);
const visible = (p: Composed) => p.items.flatMap(t => t.kind === 'text' && t.alpha * t.color.alpha > 0
  && t.sizePx > 0 && t.rect.width > 0 && t.rect.height > 0 ? [clean(t.text)] : []);
const site = (p: Composed, id: string) => {
  const b = p.controls.find(t => t.enabled && !t.unseen && t.id === id)!.hit;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
const hit = (p: Composed, q: { x: number; y: number }) => [...p.controls].reverse().find(t =>
  !t.unseen && t.enabled && q.x >= t.hit.x && q.x < t.hit.x + t.hit.width
    && q.y >= t.hit.y && q.y < t.hit.y + t.hit.height) ?? null;

beforeAll(async () => {
  await widths();
  for (const moment of [HAND_STANDARD.moment, 'hand_pick_banish']) await loadLayout(HAND_STANDARD.id, moment, 'ipad', pct);
  await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
});

function run(recontact: boolean) {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  toHand(core);
  const state = core.state()!, h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No earned hand');
  const until = (done: () => boolean) => {
    for (let n = 0; !done() && n < handLimit(); n++) core.step();
    expect(done()).toBe(true);
  };
  const ready = () => core.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom;
  until(ready);
  const original = structuredClone(h), cost = { ...state.charges };
  expect([h.handNo, h.op, h.cards[0]!.item, cost.banish]).toEqual([1, 1, 'knight_lance', 1]);
  const seen = () => core.ui().lessonsSeen?.filter(k => due.includes(k));
  const actions = () => core.replay()!.inputs.filter(e => ['banish', 'confirm', 'pick', 'skip', 'cancel', 'hold', 'reroll'].includes(e.type))
    .map(e => 'position' in e ? [e.type, e.position] : [e.type]);
  const frozen = () => JSON.stringify([state.run.overlay, state.build, state.xp, state.charges, core.replay()!.inputs]);
  const taps = new TapWatch(), stick = playerStick(k => core.store.setting(k)), layout = core.layout();
  stick.fit(layout.scale * core.window().deviceScale);
  // No incoming contact on the opening hand. Each down observes what
  // actually reached the surface, before it may refresh either hit.
  const input: ReturnType<Draw['command']> = { touch: null, taps, rest: null, mixed: false, lastDevice: 'pointer', fingerLast: true };
  const command = () => ({ ...input });
  let installed: Shot | null = null, displayed: Shot | null = null;
  let serial = 0, paints = 0, binds = 0;
  const route = tabletRoute(core, () => ({ input: command(), frame: installed?.frame ?? null,
    page: installed?.page ?? null, stale: false }));
  const screenKey = () => core.screen().id + '/' + core.screen().moment;
  const counts: [string, number[]][] = [];
  const faults: [string, number, number][] = [];
  const picture = (f: LayoutFile) => compose(f, layout, { overScene: true, nameOf, words, scroll: {},
    shut: core.shut, deviceScale: core.window().deviceScale, cut: id => !!COMMITTED.parts[id],
    well: (id, r) => wellOf(COMMITTED, id, r), iconWidth: (id, n) => iconWidth(COMMITTED, id, n) });
  const trace: unknown[] = [], missing: string[] = [];
  function refresh(): Shot {
    binds++;
    const screen = core.screen();
    expect(core.layout() === layout && !core.fading() && !core.banner() && !core.asking()).toBe(true);
    if (screen.id === 'banish_confirm') {
      // The actual prompt is a non-hand rendering. Recheck its hit on
      // the current prompt, never a choice underneath it.
      return installed = { page: composed(core), frame: null, laid: null, key: screenKey(), serial: ++serial };
    }
    expect(screen.id).toBe(HAND_STANDARD.id);
    const sibling = (m: string) => loadedLayout(screen.id, m, layout.family, pct);
    const file = sibling(screen.moment!)!;
    const room = roomUnderBanner(screen.id, file, screen.moment, core.banner(), sibling);
    const facts = core.ui(), view = core.view(), flashing = core.flashing();
    const ordinary = overRide(bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing));
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, pct, {}, core.saveStands(), f === file ? 0 : f.elements]);
    const old = installed;
    const offer = tablet(ordinary, { core, state, room, facts, view, flashing, command, field: cloisterField,
      caption: { bind: bindHandCaption, options: { overScene: true, nameOf, words, scroll: {},
        shut: core.shut, deviceScale: core.window().deviceScale, cut: id => !!COMMITTED.parts[id],
        well: (id, r) => wellOf(COMMITTED, id, r), iconWidth: (id, n) => iconWidth(COMMITTED, id, n) } },
      page: old?.page ?? null, frame: old?.frame ?? null }, keyOf);
    let laid = offer?.laid ?? ordinary;
    let key = offer?.key ?? keyOf(laid);
    const seal = offer?.seal ?? core.prepareHand(room.file, laid);
    if (old && key === old.key && (seal ? old.frame?.current(room.file, old.page) : !old.frame)) return old;
    let page = picture(laid), frame = seal?.(page) ?? null;
    if (offer && !frame) {
      laid = ordinary;
      key = keyOf(laid);
      const fallback = core.prepareHand(room.file, laid);
      page = picture(laid);
      frame = fallback?.(page) ?? null;
    }
    if (h?.kind === 'hand' && h.op === 2) {
      expect(geometry(page)).toEqual(geometry(picture(ordinary)));
      expect(!!offer && laid !== ordinary && !!frame).toBe(true);
    }
    return installed = { page, frame, laid, key, serial: ++serial };
  }
  const native = () => {
    const hud = topFileOf(layout, pct)!;
    const elements = structuredClone(hud.elements);
    bindHud(elements, state);
    return picture({ ...hud, elements: elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)) });
  };
  function paint(label: string) {
    const shot = refresh(), { page, frame, key, laid } = shot, owner = screenKey(), n = paints;
    // Visibility is a surface condition (game.ts:1892), not a right for
    // an unsubmitted hit to impersonate the last displayed receipt.
    const render = (p: Composed) => {
      expect(p === page && installed === shot && screenKey() === owner).toBe(true);
      displayed = shot;
      paints++;
      return p;
    };
    if (frame) route.submit(frame, page, { visible: () => core.layout() === layout && screenKey() === owner
      && !core.fading() && !core.ui().controllerLost && !!installed && !!core.state(), render });
    else { render(page); route.leave(); }
    expect(paints === n + 1 && displayed === shot && installed === shot).toBe(true);
    expect(seen()).toEqual([]);
    if (h?.kind !== 'hand' || h.op !== 2) {
      trace.push([label, owner, shot.serial, due.filter(k => visible(page).includes(clean(words(k))))]);
      return shot;
    }
    const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, layout.family, pct)!;
    expect(frame?.current(file, page)).toBe(true);
    expect(platesOf(laid!.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual(due);
    const ink = visible(page);
    for (const k of due) expect(ink.filter(t => t === clean(words(k)))).toHaveLength(1);
    const slot = (i: Composed['items'][number]) => i.kind !== 'text' && i.piece?.part === SLOT_PART && i.alpha === 1;
    const sample = native(), start = page.items.findIndex(slot), count = page.items.filter(slot).length;
    expect(sample.items.filter(slot)).toHaveLength(12);
    const whole = count === 12 && start >= 0 && key.includes('"weapon slot 1"') && key.includes('"relic slot 6"')
      && !key.includes('"build strip panel"') && JSON.stringify(page.items.slice(start, start + sample.items.length)) === JSON.stringify(sample.items);
    if (!whole) missing.push(label);
    trace.push([label, shot.serial, h.op, state.run.gateTick, input.touch?.on?.id ?? null, count, whole, due.length]);
    const detail = core.ui().handDetail;
    const active = detail && 'card' in detail ? detail.card : -1;
    const rows = handCards(laid!.elements);
    expect(rows).toHaveLength(3);
    const word = words('run.card.rank_new');
    expect(word).toBe(words('run.card.badge_new'));
    expect(word.trim().length).toBeGreaterThan(0);
    const shown = rows.map((row, i) => {
      if (i === active) return -1; // The covering detail has its own ink check below.
      expect(h.cards[i]!.isNew).toBe(true);
      const [x, y, w, ht] = row.box!;
      const box = blockRect(layout, { x: x!, y: y!, width: w!, height: ht! });
      const n = page.items.filter(k => k.kind === 'text' && k.text === word
        && k.alpha > 0 && k.color.alpha > 0 && k.sizePx > 0 && !k.clip && !k.fade && !k.ends
        && k.rect.width > 0 && k.rect.height > 0
        && k.rect.x + k.rect.width / 2 >= box.x && k.rect.x + k.rect.width / 2 < box.x + box.width
        && k.rect.y + k.rect.height / 2 >= box.y && k.rect.y + k.rect.height / 2 < box.y + box.height).length;
      if (n !== 1) faults.push([label, i, n]);
      return n;
    });
    counts.push([label, shown]);
    return shot;
  }
  function down(shot: Shot, id: string, pointer: number, prompt = false) {
    expect(shot === displayed && shot === installed && input.rest === null).toBe(true);
    const at = site(shot.page, id), event = finger(pointer), before = binds;
    expect(core.pressed(at)).toBe(true);
    const gate = route.down(event, at);
    expect(gate).toBeUndefined();
    core.setRideDevice('touch');
    input.touch = tabletTouch(core, event, shot.page, shot.frame, at);
    expect(binds === before && installed === shot && displayed === shot).toBe(true);
    const proof = input.touch?.on?.id ?? null;
    trace.push(['down', pointer, id, shot.serial, proof]);
    const wait = refresh();
    expect(wait.page.scrolls.some(sc => onBar(sc, at))).toBe(false);
    const current = refresh(), target = hit(current.page, at)!;
    expect(target.id).toBe(id);
    const groove = sliderOf(current.page.items, target);
    const along = groove ? alongOf(groove, at.x) : (at.x - target.drawn.x) / target.drawn.width;
    expect(core.handRest(target)).toBe(!prompt);
    taps.begin({ pointer, id, ...at, screen: screenKey(), along });
    const rest = { pointer, id, enabled: target.enabled };
    if (!prompt) input.rest = rest;
    return { at, rest, proof };
  }
  function up(d: ReturnType<typeof down>, read: boolean) {
    const { rest, at } = d;
    expect(input.rest === rest).toBe(true);
    input.rest = null;
    expect(taps.stays(rest.pointer, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(true);
    const ids: string[] = [], before = paints;
    const tap = releaseHand(core, taps, rest, rest.pointer, true, read ? settingNumber('level_up_long_press_s') : 0, q => {
      const now = refresh();
      expect(now.page.scrolls.some(sc => onBar(sc, q))).toBe(false);
      const t = hit(now.page, q);
      if (t) ids.push(t.id);
      return t;
    }, at);
    expect(paints).toBe(before);
    expect(ids).toEqual(read ? [] : [rest.id, rest.id]);
    expect(tap?.id ?? null).toBe(read ? null : rest.id);
    expect(core.ui().handDetail ?? null).toBeNull();
    trace.push(['up', rest.pointer, ids, tap?.id ?? null]);
    return tap;
  }
  const tool = up(down(paint('open'), 'run.card.tool_banish', 1), false)!;
  expect(core.act(tool.id, tool.along)).toBe('screen');
  const card = up(down(paint('banish'), first, 2), false)!;
  expect(core.act(card.id, card.along)).toBe('input');
  until(() => core.screen().id === 'banish_confirm' && ready());
  expect([h.op, h.banishAsk, state.charges]).toEqual([1, 0, cost]);
  const prompt = paint('prompt'), confirm = 'run.card.banish_confirm';
  const pushed = down(prompt, confirm, 3, true);
  expect(pushed.proof).toBeNull();
  const deal = handPressKey(core.screen(), h);
  expect(taps.stays(3, pushed.at.x, pushed.at.y, (x, y) => stick.rests(x, y))).toBe(true);
  const answer = taps.lift(3)!;
  taps.drop();
  expect(core.pressed() && answer.screen === screenKey()).toBe(true);
  const live = hit(refresh().page, pushed.at)!;
  expect(state.run.overlay === h && h.banishAsk === 0 && core.layout() === layout && handPressKey(core.screen(), h) === deal).toBe(true);
  expect([answer.id, live.id, state.charges]).toEqual([confirm, confirm, cost]);
  expect(core.act(live.id, answer.along)).toBe('input');
  core.step();
  expect(core.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 0 });
  until(ready);
  expect(state.run.overlay === h).toBe(true);
  expect([h.handNo, h.op, h.banishAsk]).toEqual([1, 2, null]);
  expect(h.cards.slice(1)).toEqual(original.cards.slice(1));
  const item = h.cards[0]!.item!;
  expect(item && item !== original.cards[0]!.item).toBe(true);
  const paid = { ...cost, banish: cost.banish - 1 };
  expect(state.charges).toEqual(paid);
  expect(state.build.banished).toEqual([original.cards[0]!.item]);
  expect(firstHandLesson(state, core.ui())?.keys).toEqual(due);
  expect(actions()).toEqual([['banish', 0], ['confirm']]);
  const before = frozen(), landing = paint('refill'), targets = geometry(landing.page);
  const read = (start: Shot, pointer: number, contact: boolean) => {
    const held = down(start, first, pointer);
    expect(held.proof).toBe(contact ? first : null);
    const press = paint('held-' + pointer);
    expect(geometry(press.page)).toEqual(targets);
    if (!contact) expect(tabletTouch(core, finger(91), press.page, press.frame, held.at)).toBeNull();
    const began = state.run.gateTick;
    until(() => core.ui().handDetail != null);
    expect(state.run.gateTick).toBeGreaterThan(began);
    expect(core.ui().handDetail).toEqual({ card: 0 });
    const sheet = paint('read-' + pointer);
    expect(geometry(sheet.page)).toEqual(targets);
    // XP and health also use role read. Only the active card owns this
    // sheet; a matching label elsewhere on the page is not its ink.
    const owners = sheet.page.controls.filter(t => t.id === first && !t.unseen && t.enabled);
    expect(owners).toHaveLength(1);
    expect(owners[0]!.name).toBe('card ' + item);
    const roots = sheet.laid!.elements;
    const details = roots.filter(e => !e.hidden && e.role === 'read' && e.name.startsWith('detail '));
    expect(details).toHaveLength(1);
    const host = details[0]!;
    expect(host.name).toBe('detail ' + owners[0]!.name);
    expect(host === roots[roots.length - 1] && (host.opacity ?? 1) === 1 && !!host.part).toBe(true);
    const labels = host.children!.filter(e => !!saidBy(e));
    expect(labels.every(e => !e.hidden && (e.opacity ?? 1) > 0 && !e.children?.length)).toBe(true);
    expect(labels.filter(e => e.name === host.name + ' name').map(saidBy)).toEqual([nameOf(item)]);
    const lines = host.children!.filter(e => !e.hidden).map(saidBy).map(clean).filter(Boolean);
    expect(lines).toContain(clean(nameOf(item)));
    for (const line of lines) expect(visible(sheet.page)).toContain(line);
    // Read-only measurement AFTER submission. The final root must account
    // for the submitted suffix, from its own frame to its last word.
    const own = picture({ ...sheet.laid!, elements: [structuredClone(host)] }).items;
    const frame = own[0]!;
    expect(frame.kind !== 'text' && frame.piece?.part === host.part && frame.alpha > 0).toBe(true);
    const tail = sheet.page.items.slice(-own.length);
    const shape = (i: Composed['items'][number]) => [i.kind, i.kind === 'text' ? i.text : i.piece?.part, i.rect];
    expect(tail.map(shape)).toEqual(own.map(shape));
    const ink = tail.flatMap(i => {
      if (i.kind !== 'text') return [];
      expect(i.sizePx > 0 && i.alpha * i.color.alpha > 0 && i.rect.width > 0 && i.rect.height > 0 && !i.clip).toBe(true);
      return [i.text];
    });
    expect(ink).toEqual(labels.map(saidBy));
    expect(ink.map(clean)).toEqual(lines);
    console.log('DETAIL595B', JSON.stringify({ pointer, owner: host.name, ink }));
    if (!contact) expect(tabletTouch(core, finger(92), sheet.page, sheet.frame, held.at)).toBeNull();
    expect(up(held, true)).toBeNull();
    expect(frozen() === before).toBe(true);
    expect(seen()).toEqual([]);
    return sheet;
  };
  const lifted = read(landing, 4, true);
  if (recontact) {
    // Same visible sheet before any new key, selection or submission. A
    // displayRead renewal carries geometry only, never a proved Touch.
    expect(lifted.frame!.current(loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, layout.family, pct)!, lifted.page)).toBe(false);
    read(lifted, 5, false);
  }
  const restored = paint('released');
  expect(geometry(restored.page)).toEqual(targets);
  const fresh = down(restored, first, 6);
  expect(fresh.proof).toBe(first);
  expect(geometry(paint('tap').page)).toEqual(targets);
  const pick = up(fresh, false)!;
  expect(frozen() === before).toBe(true);
  expect(core.act(pick.id, pick.along)).toBe('input');
  expect(seen()).toEqual([]);
  until(() => state.run.overlay?.kind !== 'hand');
  expect(actions()).toEqual([['banish', 0], ['confirm'], ['pick', 0]]);
  expect(state.build.banished).toEqual([original.cards[0]!.item]);
  expect(state.charges).toEqual(paid);
  expect([...state.build.weapons, ...state.build.relics].filter(s => s.item === item)).toHaveLength(1);
  expect(seen()).toEqual(due);
  console.log('ROUTE595', JSON.stringify({ recontact, trace, paints, binds, cost, paid, item, banished: state.build.banished,
    actions: actions(), closed: seen(), missing }));
  expect(missing, 'Native field equipment must survive every submitted refill reading').toEqual([]);
  console.log('JOINT599', JSON.stringify({ counts, faults }));
  expect(counts.map(row => row[0])).toEqual(['refill', 'held-4', 'read-4', 'held-5', 'read-5', 'released', 'tap']);
  expect(faults, 'One New per uncovered card after both live contact refreshes').toEqual([]);
}

it('keeps the equipment, both lessons and one New per uncovered card across immediate tablet rereading', () => {
  run(true);
});
