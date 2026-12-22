// 037/038/057. Synchronous app pictures, not DOM events, textures or a GPU.
// Same held forms and submission path as hand-transept-second; no substitute deal or layout.
import '../ui/fit/limit-loop';
import { it, expect } from 'vitest';
import { SEED, handLimit } from './helpers';
import { BACK, createCore, type Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { formsOf } from '../../src/app/forms';
import { Focus } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { handPointer } from '../../src/app/hand-pointer';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { marginalia } from '../../src/app/hand-marginalia';
import { tabletRoute, tabletThumbs, tabletTouch } from '../../src/app/hand-terrace';
import type { HandFrame } from '../../src/app/hand-submit';
import { overRide, withPaintings } from '../../src/app/title-art';
import { underBanner } from '../../src/app/leave-banner';
import { keyIntent, KeySteer, ownKeys, QUICKS } from '../../src/app/inputs/keyboard';
import { LiftChoice } from '../../src/app/lift-choice';
import { handPressKey } from '../../src/app/hand-baton';
import { HAND_STANDARD, formMoment } from '../../src/ui/flow';
import { nameOf, words } from '../../src/ui/words';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { lineBase, capsOf, inkRow, stemRows, deepTail } from '../../src/ui/strip-words';
import { iconWidth } from '../../src/ui/beside';
import { itemAddress } from '../../src/ui/item-art';
import { codeOf, COMMITTED, COMMITTED_FAULTS, wellOf, lay } from '../../src/ui/kit-register';
import { pinnedRect, type Rect, type Pin } from '../../src/ui/window-rule';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { bound } from '../../src/ui/bound';
import { bindHud, each, xpShare } from '../../src/ui/bind';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { settingNumber } from '../../src/data/index';
import { xpNeed } from '../../src/sim/cards/xp';
import { cardTold } from '../../src/sim/cards/told';
import { factsOf } from '../../src/sim/weapons/recipes';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';

const family = 'sideways_phone', teaching = [FIRST_CARD, CARD_TOOLS];
const read = (id: string, moment: string) => loadedLayout(id, moment, family, 100);
const middle = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const bottom = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const gap = (a: Rect, b: Rect) => Math.max(a.x - right(b), b.x - right(a), a.y - bottom(b), b.y - bottom(a));
const same = (a: Rect, b: Rect) => contains(a, b) && contains(b, a);
const contains = (a: Rect, b: Rect) => b.x >= a.x && b.y >= a.y && right(b) <= right(a) && bottom(b) <= bottom(a);
const normalize = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const line = (l: { key: string; vars: Record<string, string | number> }) => words(l.key, l.vars);
type Ink = Extract<Item, { kind: 'text' }>;
type Picture = { page: Composed; frame: HandFrame | null; file: LayoutFile; key: string };
function top(t: Ink) {
  const n = t.told?.length ?? 1, cap = capsOf(t.sizePx, t.weight)!;
  if (n === 1) return inkRow(t.rect, cap, 0, 1) - Math.round(cap) - (t.lift ?? 0);
  const height = t.sizePx * Math.max(1, t.lineHeight);
  const rect = { ...t.rect, height, y: t.rect.y + (t.rect.height - n * height) / 2 };
  return lineBase({ ...t, rect }, 1)! - cap - (t.lift ?? 0);
}

function glass(c: Core, forms: ReturnType<typeof formsOf>) {
  const focus = new Focus(), taps = new TapWatch(), surface = {};
  const stick = playerStick(k => c.store.setting(k)), thumbs = new Thumbs(1, k => c.store.setting(k));
  stick.fit(c.layout().pxPerUnit);
  thumbs.fit(c.layout().pxPerUnit);
  let picture: Picture | null = null, fingerLast = false, keysThere = false;
  let touch: ReturnType<typeof tabletTouch> = null;
  const input = () => ({ lastDevice: keysThere ? 'keys' as const : 'pointer' as const, fingerLast,
    rest: null, taps, touch, mixed: keysThere || tabletThumbs(thumbs) });
  const live = () => ({ input: input(), page: picture?.page ?? null, frame: picture?.frame ?? null, stale: false });
  const tablet = tabletRoute(c, live);
  const margin = marginalia(c, () => ({ ...live(), surface, losses: 0, keysThere, mouseAt: null,
    blocked: tabletThumbs(thumbs), pick: null }));
  function busy(): boolean { return input().mixed || stick.pointer !== null || pointer.ordinaryRequested(); }
  const lifts = new LiftChoice(), keys = new KeySteer(), code = 'Digit1';
  const route = clerestoryRoute(c, () => ({ ...live(), ...input(), mixed: busy(), key: picture?.key ?? '',
    keyboard: { surface, losses: 0, retire: () => lifts.clear(),
      blocked: (): boolean => !keysThere || tabletThumbs(thumbs) || stick.pointer !== null
        || !margin.noOtherPointer() || pointer.ordinaryRequested() },
    onHand: !!picture && c.screen().id === HAND_STANDARD.id }));
  const pointer = handPointer(c, false, HAND_STANDARD.id, route, refresh, () => picture?.page.controls ?? [],
    () => false, BACK, { taken: null, stale: false, get composed() { return picture?.page ?? null; },
      busy: n => taps.waits(n) || taps.other(n) });

  function refresh(): void {
    const screen = c.screen(), id = screen.id, layout = c.layout(), state = c.state(), facts = c.ui();
    const sibling = (m: string) => read(id, m);
    const source = sibling(formMoment(id, screen.moment!, family, 100))!;
    const room = roomUnderBanner(id, source, screen.moment, c.banner(), sibling);
    const view = c.view(), flashing = c.flashing();
    const original = bound(id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
    const cut = (p: string) => !!COMMITTED.parts[p];
    const dress = (f: LayoutFile) => {
      const banner = underBanner(id, c.saveStands(), f, read)!;
      return state ? overRide(banner) : withPaintings(banner, cut);
    };
    const ordinary = dress(original);
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, 100, {}, c.saveStands(), f === source ? 0 : f.elements]);
    let file = ordinary;
    const composePage = (f: LayoutFile) => {
      file = f;
      return compose(f, layout, { cut, nameOf, words, deviceScale: c.window().deviceScale, shut: c.shut,
        overScene: !!state, scroll: {}, well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
    };
    function kitHolds(page: Composed) {
      for (const i of page.items) if (i.kind !== 'text' && i.piece) {
        if (!cut(i.piece.part)) expect(codeOf(COMMITTED, i.piece)).not.toBeNull();
        if (i.piece.part.startsWith('plate.lesson')) expect(lay(COMMITTED, i.piece, i.rect).kind).not.toBe('stand_in');
      }
      return true;
    }
    if (!state) {
      picture = { page: composePage(ordinary), key: keyOf(ordinary), frame: null, file };
      return;
    }
    expect(id).toBe(HAND_STANDARD.id);
    expect(c.fading()).toBeNull();
    const plan = route.transeptDeal() ? route.plan({ original, ordinary, state, room, view, flashing, facts,
      dress, keyOf, composePage, kitHolds, lackingKey: null, ready: forms.state(family, 100) === 'held' && !c.fixed() }) : null;
    if (plan?.kind === 'wait') throw Error('Unexpected wait on held forms');
    if (plan?.kind === 'reuse') return;
    if (plan?.kind === 'install') picture = { page: plan.next, frame: plan.receipt, key: plan.key, file };
    else {
      const key = keyOf(ordinary), seal = c.prepareHand(room.file, ordinary);
      if (picture?.key === key && pointer.reusableOrdinary() &&
        (seal ? picture.frame?.current(room.file, picture.page) : !picture.frame)) return;
      const page = composePage(ordinary);
      kitHolds(page);
      picture = { key, page, file, frame: seal?.(page) ?? null };
    }
    route.installed(picture.page);
    pointer.installed(picture.page, plan?.kind === 'install');
  }
  let paints = 0;
  function paint(inspect?: (p: Picture) => void) {
    paints++;
    refresh();
    const p = picture!;
    focus.sees(c.screen());
    if (keysThere) focus.on(c.screen(), p.page.controls);
    const visible = () => !c.halted() && !c.holding() && !c.fading() && c.screen().id === HAND_STANDARD.id;
    let count = 0;
    function render(page: Composed) {
      expect(page).toBe(p.page);
      expect(picture).toBe(p);
      expect(visible()).toBe(true);
      count++;
      inspect?.(p);
      return page;
    }
    if (p.frame || pointer.active()) pointer.present(p.page, { visible, render }, out => {
      if (p.frame) tablet.submit(p.frame, p.page, out);
      else { out.render(p.page); tablet.leave(); }
    });
    else { pointer.interrupt(); render(p.page); tablet.leave(); }
    expect(count).toBe(1);
    expect(visible()).toBe(true);
    return p;
  }
  function ride() {
    const id = 'menu.title.ride';
    refresh();
    const hit = picture!.page.controls.find(t => t.id === id && t.enabled && !t.unseen)!;
    const pt = middle(hit.hit);
    const down = { type: 'pointerdown', isPrimary: true, button: 0, buttons: 1, pointerId: 1, pointerType: 'touch' };
    margin.down(down, pt);
    expect(c.pressed(pt)).toBe(true);
    expect(tablet.down(down, pt)).toBeUndefined();
    const gate = pointer.phoneDown(down, pt);
    if (!gate) throw Error('Press refused: ' + id);
    c.setRideDevice('touch');
    touch = tabletTouch(c, down, picture!.page, picture!.frame, pt);
    fingerLast = true;
    const target = pointer.controlAt(pt)!;
    expect(target.id).toBe(id);
    const along = (pt.x - target.drawn.x) / target.drawn.width;
    focus.press(c.screen(), id);
    expect(c.act(id, along)).toBe('screen');
    margin.up({ ...down, type: 'pointerup', buttons: 0 }, true);
    picture = null;
  }
  function pen(n: number) {
    const down = { type: 'pointerdown', pointerType: 'pen', isPrimary: true, pointerId: n, button: 0, buttons: 1 };
    const p = middle(picture!.page.controls.find(t => t.id === 'card:0' && t.enabled && !t.unseen)!.hit);
    expect(margin.noOtherPointer()).toBe(true);
    margin.down(down, p);
    expect(c.pressed(p)).toBe(true);
    expect(tablet.down(down, p)).toBeUndefined();
    expect(pointer.phoneDown(down, p)).toBeNull();
    expect(margin.noOtherPointer(n)).toBe(true);
    margin.up({ ...down, type: 'pointerup', buttons: 0 }, true);
    expect(taps.waits(n)).toBe(false);
    return picture!;
  }
  // game.ts liftCard / liftOf: the number chooses the control, not the focus ring.
  const deal = () => handPressKey(c.screen(), c.state()?.run.overlay ?? null);
  const target = (id: string | null) => picture!.page.controls.find(t => t.id === id && !t.unseen && t.enabled)!;
  function down(inspect: (p: Picture) => void) {
    pointer.forgetPen();
    margin.keyDown(code);
    expect(c.pressed()).toBe(true);
    c.setRideDevice('keys');
    keysThere = true;
    c.setAttached({ keyboard: true });
    keys.press(code, c.bindings());
    const intent = keyIntent(code, 'hand', false, c.bindings());
    if (intent?.kind !== 'quick') throw Error('Missing quick pick');
    refresh();
    expect(intent.position).toBe(0);
    const card = target('card:' + intent.position);
    expect(card.id).toBe('card:0');
    // onHandCard itself tells core.handFocus; this picture predates that call.
    inspect(picture!);
    expect(pointer.onHandCard(card)).toBe(true);
    lifts.press(code, card.id, deal());
  }
  function step() {
    const list = picture!.page.controls, ring = focus.peek(c.screen(), list);
    c.handFocus(list.find(t => t.id === ring) ?? null);
    c.step();
    return ring;
  }
  function up(inspect?: (p: Picture) => void) {
    keys.release(code);
    margin.keyUp(code);
    if (!lifts.holds(code)) return null;
    refresh();
    inspect?.(picture!);
    const id = lifts.lift(code, deal());
    if (id === null || !c.pressed()) return null;
    expect(id).toBe('card:0');
    const card = target(id);
    if (!pointer.onHandCard(card)) return null;
    lifts.clear();
    focus.press(c.screen(), card.id);
    return c.act(card.id);
  }
  return { ride, pen, down, step, up, paint, get paints() { return paints; } };
}

it('Earned sideways hand: touch to Digit1 keeps the fitted offer through choice', () => exercise(0));
it('Earned sideways hand: two inert pen taps then Digit1 keep the fitted offer through choice', () => exercise(2));

it('Earned sideways hand: pen 7 and 8 then Digit1 before another paint keep the fitted offer through choice', () => exercise(2, true));

async function exercise(pens: 0 | 2, beforePaint = false) {
  const saves = createSaves({ door: memoryDoor(new Map()) }), forms = formsOf();
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  await widths();
  await loadLayout('title', 'first_ride', family, 100);
  await forms.hold(family, 100, true);
  expect(COMMITTED_FAULTS).toEqual([]);
  const c = createCore({ saves, seed: SEED, handMoment: true, window: { width: 2556, height: 1179, name: null,
    deviceScale: 3, touch: true, insets: { top: 0, bottom: 0, left: 0, right: 0 } } });
  const app = glass(c, forms);
  let requests = 0;
  c.onLandAsk = () => { requests++; };
  app.ride();
  expect([requests, c.asking(), c.state()]).toEqual([1, true, null]);
  c.landAnswer(true);
  const state = c.state()!, layout = c.layout();
  function until(done: () => boolean) {
    let fuel = handLimit();
    while (!done() && fuel-- > 0 && !state.run.end) c.step();
    expect(done()).toBe(true);
  }
  until(() => state.run.overlay?.kind === 'hand');
  const h = state.run.overlay;
  if (h?.kind !== 'hand') throw Error('No earned hand');
  expect(c.ui().handMoment?.name).toBe('entrance');
  app.paint();
  until(() => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom);
  expect([layout.family, layout.pxPerUnit, c.store.textSizePct(), h.handNo, h.op, state.xp.level, c.ui().lesson?.device])
    .toEqual([family, 3, 100, 1, 1, 2, 'touch']);
  expect(h.cards.map(o => o.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(teaching);
  const charges = structuredClone(state.charges), deal = structuredClone(h);
  // Derive the offer from the earned deal, not a layout, binder or fitted-page snapshot.
  const faces = h.cards.map(card => {
    const { kind, item, rank } = card;
    if (!item || !card.isNew || card.held || rank !== 1 || item === state.meta.start.loan) throw Error('Expected new item');
    const { mount, ready } = cardTold(state, card);
    expect(ready).toBeFalsy();
    const element = kind === 'weapon' && factsOf(item)?.element;
    const body = bodyLines(kind, item, rank, state.meta.level.land).map(line);
    const partners = partnerItems(kind, item);
    expect(partners.length).toBeGreaterThan(0);
    return { item, kind, body, partners,
      tags: [words('run.card.badge_new'), ...(mount ? [words('run.card.badge_mutation')] : [])],
      detail: [words('run.card.rank_new'), ...(element ? [words('card.element.' + element.toLowerCase())] : []),
        ...body, ...(mount ? [words('card.mutation.stage', { n: mount.stage }), words('card.mutation.' + mount.id + '.name'),
          words('card.mutation.' + mount.id + '.line')] : []), line(partnerLine(kind, item)!)] };
  });
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
  function credit(expected: string[]) {
    expect(state.charges).toEqual(charges);
    for (const seen of [c.ui().lessonsSeen ?? [], saves.account().first_ride])
      expect(seen.filter(k => teaching.includes(k))).toEqual(expected);
  }
  const unchanged = () => JSON.stringify([state.run.overlay, state.build, state.xp, state.clock, c.replay()!.inputs]);
  const before = unchanged();
  const tools = ['reroll', 'hold', 'banish', 'skip'] as const;
  const ids = ['card:0', 'card:1', 'card:2', ...tools.map(id => 'run.card.tool_' + id)];
  const key = (action: string) => (c.bindings()?.keyboard?.[action] ?? ownKeys()[action])!.find(Boolean)!;
  const wave = structuredClone(read('hud', 'hud_wave')!.elements.filter(e => !!e.pin));
  bindHud(wave, state);
  const pin = (e: typeof wave[number]) => {
    const [x, y, width, height] = e.box!;
    return pinnedRect(layout, { x, y, width, height }, e.pin as Pin);
  };
  const safe = layout.safe, display = { x: 0, y: 0, width: layout.widthPx, height: layout.heightPx };
  const faults: string[] = [];
  let heldPose = '';
  function audit(when: string, { page, file }: Picture, keys = false, choice = false) {
    const check = (ok: unknown, why: string) => { if (!ok) faults.push(when + ': ' + why); };
    const rects = page.items.filter((i): i is Exclude<Item, Ink> => i.kind === 'rect' && i.alpha > 0);
    const parts = (part: string) => rects.filter(i => i.piece?.part === part && !i.clip).map(i => i.rect);
    const ink = page.items.filter((i): i is Ink => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0);
    const text = (i: Ink) => normalize((i.told ?? [i.text]).join(' '));
    const labels = (s: string) => ink.filter(i => text(i) === normalize(s));
    function literal(i: Ink) {
      const measure = lineMeasure('small', i.weight, i.tracking);
      const extra = i.icon ? iconWidth(COMMITTED, i.icon.piece, i.icon.h) + i.icon.gap : 0;
      const rows = i.told ?? [i.text];
      check(!i.clip && !i.ends && !i.fade && (i.fit ?? 1) === 1 && contains(display, i.rect)
        && text(i) === normalize(i.text) && rows.length <= i.lines && measure &&
        rows.every(r => measure(r, i.sizePx) + extra <= i.rect.width + .01), 'cut or reduced ' + i.text);
    }
    function label(s: string, box = display) {
      const rows = labels(s).filter(i => contains(box, i.rect));
      check(rows.length === 1, s + ' x' + rows.length);
      rows.forEach(literal);
      return rows[0];
    }
    const shade = page.items.findIndex(i => i.kind === 'rect' && same(i.rect, display)
      && i.fill?.alpha === 1 - settingNumber('level_up_field_light'));
    check(shade >= 0, 'field dim');
    const slots = parts('slot.hud');
    check(slots.length === 12, 'HUD slots x' + slots.length);
    for (const e of wave) {
      if (!e.box || e.hidden || !(e.part === 'slot.hud' || ['experience bar', 'health bar', 'gold plate', 'kills plate', 'Pause'].includes(e.name))) continue;
      const r = pin(e);
      // Pause shares the HUD plates' midline (strip-words.onTheRow), not its raw file Y.
      if (e.name === 'Pause') r.y = middle(pin(wave.find(u => u.name === 'gold plate')!)).y - r.height / 2;
      const hits = rects.filter(i => i.piece?.part === e.part && same(i.rect, r) && !i.clip);
      const slot = e.part === 'slot.hud';
      check(hits.length === 1 && contains(safe, r) && (slot ? page.items.indexOf(hits[0]) > shade
        : page.items.indexOf(hits[0]) < shade), 'pinned ' + e.name);
      if (!slot) continue;
      const gear = (e.name.startsWith('weapon') ? state.build.weapons : state.build.relics)[Number(e.name.split(' ').pop()) - 1];
      const art = rects.flatMap(i => i.art && contains(r, i.rect) && !i.clip ? [i.art.address] : []);
      const rank = rects.filter(i => i.piece?.part === 'pips' && i.piece.state?.includes('filled') && contains(r, i.rect)).length;
      check(rank === (gear?.rank ?? 0) && (gear ? art.length === 1 && art[0] === itemAddress(gear.item) : !art.length), e.name);
    }
    for (const e of each(wave)) if (!e.hidden && e.text_key && /^run\.hud\.(gold|kills|health|level|clock)$/.test(e.text_key)) {
      const seen = labels(words(e.text_key, e.vars)).filter(i => page.items.indexOf(i) < shade && !i.clip
        && (!e.box || !e.pin || gap(i.rect, pin(e)) < 0));
      check(seen.length === Number(e.text_key !== 'run.hud.clock'), e.text_key);
    }
    const track = rects.filter(i => i.piece?.part === 'bar.xp.track' && !i.clip);
    const share = state.xp.current / xpNeed(state.xp.level);
    const fills = rects.filter(i => i.well?.piece.part === 'bar.xp.track');
    check(track.length === 1 && xpShare(state) === share && fills.length === Number(share > 0) &&
      file.elements.find(e => e.part === 'bar.xp.track')?.children?.[0]?.amount === share, 'XP track/share');
    if (track.length && share > 0) {
      const r = wellOf(COMMITTED, track[0].piece, track[0].rect);
      check(fills[0] && !fills[0].clip && page.items.indexOf(fills[0]) < shade &&
        same(fills[0].rect, { ...r, width: r.width * share }), 'XP painted extent');
    }
    const byX = (a: Rect, b: Rect) => a.x - b.x;
    const cards = [...parts('card.frame.default'), ...parts('card.frame.gold')].sort(byX);
    const rims = [...parts('button.round.gold'), ...parts('button.round.iron')].sort(byX);
    const counts = [...parts('badge.count'), ...parts('badge.count.wide')].sort(byX);
    const caps = [...parts('key.square'), ...parts('key.wide')].sort(byX);
    const toolCaps = caps.filter(r => rims.some(b => Math.abs(middle(r).x - middle(b).x) <= 3 && bottom(r) > bottom(b)));
    const cardCaps = caps.filter(r => !toolCaps.includes(r));
    check(cards.length === 3 && cards.every((b, j) => contains(safe, b) && b.y === cards[0].y &&
      (!j || right(cards[j - 1]) < b.x)), 'three nonoverlapping choices in one row');
    check(counts.length === 4 && rims.length === 4 && toolCaps.length === (keys ? 4 : 0)
      && (!cardCaps.length || (keys && cardCaps.length === 3)), 'tool faces / caps');
    const targets = page.controls.filter(t => t.enabled && !t.unseen);
    if (!choice) {
      check(JSON.stringify(targets.map(t => t.id).sort()) === JSON.stringify([...ids].sort()), 'live IDs');
      for (const [j, id] of ids.entries()) {
        const t = targets.find(a => a.id === id), b = j < 3 ? cards[j] : rims[j - 3];
        check(t && b && contains(t.drawn, b) && contains(safe, t.drawn) && contains(safe, t.hit)
          && Math.min(t.hit.width, t.hit.height) >= 144 && targets.every(u => t === u || gap(t.hit, u.hit) >= 27), 'target ' + id);
      }
    }
    const title = label(words('run.card.title'));
    const pill = parts('pill.dark').find(r => Math.abs(middle(r).x - display.width / 2) < 3
      && labels(words('run.hud.level', { run_level: 2 })).some(i => contains(r, i.rect)));
    check(title && pill && Math.abs(middle(title.rect).x - display.width / 2) <= 3 &&
      Math.abs(top(title) - (display.height - Math.max(...(keys ? toolCaps : rims).map(bottom)))) <= 3, 'title / outer margin');
    for (const [j, id] of tools.entries()) {
      const rim = rims[j], badge = counts[j], cap = toolCaps[j];
      check(rim && badge && contains(safe, rim) && contains(safe, badge) && gap(rim, badge) < 0, 'count position ' + id);
      if (badge) label(id === 'skip' ? words('run.card.tool_skip_xp', {
        xp: Math.max(SKIP_FLOOR_XP, Math.floor(deal.cost * settingNumber('skip_xp_share'))) }) : String(charges[id]), badge);
      if (keys) {
        check(cap && rim && contains(safe, cap) && Math.abs(middle(cap).x - middle(rim).x) <= 3 &&
          bottom(cap) > bottom(rim), 'cap ' + id);
        if (cap) label(key(id), cap);
      }
    }
    // The pinned gold and kills plates use this same kit part above the level number.
    // Only the post-shade, card-owned plates bound the reading lane.
    const badges = rects.filter(i => i.piece?.part === 'pill.dark.plain' && page.items.indexOf(i) > shade);
    const owned = new Set<typeof badges[number]>();
    for (const [j, face] of faces.entries()) {
      const b = cards[j];
      if (!b) continue;
      if (cardCaps[j]) {
        check(contains(safe, cardCaps[j]) && gap(b, cardCaps[j]) <= 0, 'quick cap ' + j);
        label(key(QUICKS[j]), cardCaps[j]);
      }
      label(nameOf(face.item), b);
      label(words('run.card.badge_' + face.kind), b);
      label(words('run.card.partner_evo'), b);
      const effect = label(face.body[0], b);
      check(effect && (effect.told?.length ?? 1) <= 2, 'effect rows ' + j);
      const art = rects.filter(i => i.art && contains(b, i.rect) && !i.clip);
      check(art.length === 1 + face.partners.length && [face.item, ...face.partners].every(item =>
        art.filter(i => i.art?.address === itemAddress(item)).length === 1), 'main + EVO art ' + j);
      const pips = rects.filter(i => i.piece?.part === 'pips' && contains(b, i.rect) && !i.clip).sort((a, b) => byX(a.rect, b.rect));
      check(pips.length === 5 && pips.every((i, n) => i.piece?.state === (n ? 'diamond empty' : 'star filled')), 'rank ' + j);
      const tags = badges.filter(({ rect: r, clip }) => !clip && r.x >= b.x && right(r) <= right(b)
        && r.y <= b.y && bottom(r) > b.y).map(i => { owned.add(i); return i.rect; });
      check(tags.length === face.tags.length && tags.every(r => contains(safe, r) &&
        slots.every(s => gap(r, s) >= 6)), 'tag plates / gear guard ' + j);
      for (const s of face.tags) {
        const found = labels(s).filter(i => badges.some(a => tags.includes(a.rect) && contains(a.rect, i.rect)
          && page.items.indexOf(a) < page.items.indexOf(i)));
        check(found.length === 1, 'badge ' + s + ' on ' + j);
        found.forEach(literal);
      }
    }
    // Only a real focus may add a rank word. H12 keeps the outgoing geometry, not a second lesson.
    const focus = c.ui().handFocus, captions = labels(words(FIRST_CARD));
    const detail = focus && 'card' in focus ? faces[focus.card] : null;
    const lesson = !choice && !focus;
    const plates = parts('plate.lesson');
    check(captions.length === Number(lesson) && plates.length === Number(lesson) &&
      !labels(words(CARD_TOOLS)).length && !labels(words('run.card.hint_read_all')).length, 'exclusive lesson');
    const fresh = words('run.card.badge_new');
    check(labels(fresh).length === 3 + Number(!!detail && words('run.card.rank_new') === fresh),
      beforePaint ? 'New outside tags/detail: ' + labels(fresh).length : 'New outside tags/detail');
    check(owned.size === badges.length && owned.size === faces.reduce((n, f) => n + f.tags.length, 0),
      'owned badges ' + owned.size + '/' + badges.length);
    const tagTop = Math.min(...Array.from(owned, i => i.rect.y));
    const lane = pill ? ink.filter(i => i.rect.y >= bottom(pill) && bottom(i.rect) <= tagTop
      && slots.every(b => gap(i.rect, b) >= 0) && page.items.indexOf(i) > shade) : [];
    if (lesson) {
      const caption = captions[0];
      const studs = parts('plate.lesson.stud');
      check(caption && plates[0] && contains(safe, plates[0]) && contains(plates[0], caption.rect)
        && studs.length === 2 && studs.every(r => contains(plates[0], r) && gap(r, caption.rect) >= 0)
        && caption.sizePx >= 48 && lane.length === 1 && lane[0] === caption &&
        page.items.slice(page.items.indexOf(caption) + 1).every(i => !i.alpha || gap(i.rect, caption.rect) >= 0), 'uncovered lesson');
    }
    const expected = lesson ? [words(FIRST_CARD)] : detail ? detail.detail : [];
    const bounds = (pill && bottom(pill)) + '..' + tagTop;
    check(JSON.stringify(lane.map(text).sort()) === JSON.stringify(expected.map(normalize).sort()),
      'occupied lane ' + bounds + ': ' + JSON.stringify(lane.map(text)));
    const fields = lane.map(i => {
      literal(i);
      // The line box and the visible rows are separate checks. A plain line uses the
      // painter's point-rounded baseline, not the centre of an imagined backing.
      const caps = capsOf(i.sizePx, i.weight), stem = stemRows(i.sizePx, i.weight), tail = deepTail(i.sizePx, i.weight);
      const row = caps !== null && (i.caps || i.ink) ? inkRow(i.rect, caps, 0, 1) : lineBase(i, 1);
      const base = (row ?? NaN) - (i.lift ?? 0);
      const head = base - (stem ?? NaN), foot = base + Math.ceil(tail ?? NaN);
      const painted = { ...i.rect, y: head, height: foot - head };
      check((i.told ?? [i.text]).length === 1 && i.valign === 'middle' && i.unit === 3 && caps && pill
        && contains(safe, i.rect) && head >= bottom(pill) && foot <= tagTop
        && slots.every(b => gap(painted, b) >= 0)
        && page.items.slice(page.items.indexOf(i) + 1).every(a => !a.alpha || gap(a.rect, painted) >= 0),
        'lane rows ' + head + '..' + foot + ' in ' + bounds + ' ' + text(i));
      return painted;
    });
    check(fields.every((r, j) => fields.slice(j + 1).every(u => gap(r, u) >= 0)), 'lane ink overlap');
    check(lane.every((i, j) => lane.slice(j + 1).every(u => gap(i.rect, u.rect) >= 0)), 'lane overlap');
    const pose = JSON.stringify([pill, cards, rims, counts, toolCaps, cardCaps]);
    if (!choice) {
      const upper = pill && Math.min(...lane.map(top)) - bottom(pill);
      const lower = cards.map(b => Math.min(...counts.map(r => r.y)) - bottom(b));
      check(upper !== undefined && lane.length && lower.every(d => Math.abs(upper - d) <= 3),
        'inner gaps to ink ' + upper + ' vs ' + lower.join('/'));
      if (keys) heldPose = pose;
    } else check(heldPose === pose, 'outgoing geometry');
    expect(state.run.overlay).toBe(h);
    expect(unchanged()).toBe(before);
    expect(picks()).toEqual([]);
    credit([]);
  }
  const first = app.paint(p => audit('touch', p));
  expect(faults).toEqual([]);
  const submitted = app.paints;
  for (let n = 0; n < pens; n++) {
    // Do not present a fresh frame between taps: present() retires the repeat witness.
    const retained = app.pen(n + (beforePaint ? 7 : 2));
    expect(retained.page).toBe(first.page);
    audit('retained pen ' + (n + 1), retained);
  }
  if (pens && !beforePaint) app.paint(p => audit('after pens', p));
  // Both complete pen taps and the quick-key lookup share one synchronous turn.
  app.down(lookup => {
    if (beforePaint) expect(app.paints).toBe(submitted);
    expect(c.ui().handFocus ?? null).toBeNull();
    audit('Digit1 lookup (not submitted)', lookup, true);
  });
  expect(unchanged()).toBe(before);
  const ring = app.step();
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(ring).toMatch(/^card:[012]$/);
  expect(c.ui().handFocus).toEqual({ card: Number(ring!.slice(5)) });
  app.paint(p => audit('Digit1 held', p, true));
  const held = heldPose;
  let releases = 0;
  expect(app.up(beforePaint ? p => {
    releases++;
    audit('Digit1 release lookup (not submitted)', p, true);
    if (heldPose !== held) faults.push('geometry changed on release');
  } : undefined)).toBe('input');
  if (beforePaint) expect(releases).toBe(1);
  expect(app.up()).toBeNull();
  app.step();
  expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step: 0, before: deal.cards });
  expect(c.ui().handFocus ?? null).toBeNull();
  expect(c.ui().handDetail ?? null).toBeNull();
  app.paint(p => audit('choice 0', p, true, true));
  until(() => state.run.overlay?.kind !== 'hand');
  expect(picks()).toEqual([0]);
  expect(state.build.weapons.map(w => w.item)).toEqual(['greatsword', 'knight_lance']);
  expect((await saves.retry()).saved).toBe(true);
  credit([FIRST_CARD]);
  expect(faults).toEqual([]);
}
