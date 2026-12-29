// A single journey. Synchronous presentation of composed pages, not a claim about GPU readiness.
import '../ui/fit/limit-loop';
import { it, expect } from 'vitest';
import { SEED, handLimit } from './helpers';
import { BACK, createCore, releaseHand, type Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { formsOf } from '../../src/app/forms';
import { Focus } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { handPointer } from '../../src/app/hand-pointer';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { marginalia } from '../../src/app/hand-marginalia';
import { tabletRoute, tabletThumbs, tabletTouch, type TabletLift } from '../../src/app/hand-terrace';
import { restData } from '../../src/app/hand-moment/data';
import type { HandFrame } from '../../src/app/hand-submit';
import { overRide, withPaintings } from '../../src/app/title-art';
import { underBanner } from '../../src/app/leave-banner';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { xpNeed } from '../../src/sim/cards/xp';
import { settingNumber } from '../../src/data/index';
import { HAND_STANDARD, formMoment } from '../../src/ui/flow';
import { nameOf, words } from '../../src/ui/words';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { lineBase, capsOf, deepTail, inkRow } from '../../src/ui/strip-words';
import { iconWidth } from '../../src/ui/beside';
import { itemAddress } from '../../src/ui/item-art';
import { codeOf, COMMITTED, COMMITTED_FAULTS, frameIn, wellOf, lay } from '../../src/ui/kit-register';
import { blockRect, pinnedRect, type Rect, type Pin } from '../../src/ui/window-rule';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { bound } from '../../src/ui/bound';
import { bindHud, xpShare, each } from '../../src/ui/bind';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { handRestStrip } from '../../src/ui/binders/hand-parts';

const family = 'sideways_phone', teaching = [FIRST_CARD, CARD_TOOLS];
const charges = ['reroll', 'hold', 'banish', 'skip'] as const;
const ids = ['card:0', 'card:1', 'card:2', ...charges.map(t => 'run.card.tool_' + t)];
const read = (id: string, moment: string) => loadedLayout(id, moment, family, 100);
const middle = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const bottom = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const gap = (a: Rect, b: Rect) => Math.max(a.x - right(b), b.x - right(a), a.y - bottom(b), b.y - bottom(a));
const contains = (a: Rect, b: Rect) => b.x >= a.x && b.y >= a.y && right(b) <= right(a) && bottom(b) <= bottom(a);
const inBox = (a: Rect, p: ReturnType<typeof middle>) => p.x >= a.x && p.x < right(a) && p.y >= a.y && p.y < bottom(a);
const normalize = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const line = (l: { key: string; vars: Record<string, string | number> }) => words(l.key, l.vars);
type Ink = Extract<Item, { kind: 'text' }>;
type Picture = { page: Composed; frame: HandFrame | null; file: LayoutFile; key: string };
type Contact = { pointer: number; id: string; enabled: boolean; allow?: TabletLift };

function glass(c: Core, forms: ReturnType<typeof formsOf>) {
  const focus = new Focus(), taps = new TapWatch(), surface = {};
  const stick = playerStick(k => c.store.setting(k)), thumbs = new Thumbs(1, k => c.store.setting(k));
  stick.fit(c.layout().pxPerUnit);
  thumbs.fit(c.layout().pxPerUnit);
  let picture: Picture | null = null, rest: Contact | null = null, fingerLast = false;
  let touch: ReturnType<typeof tabletTouch> = null;
  const input = () => ({ lastDevice: 'pointer' as const, fingerLast, rest, taps, touch, mixed: tabletThumbs(thumbs) });
  const live = () => ({ input: input(), page: picture?.page ?? null, frame: picture?.frame ?? null, stale: false });
  const tablet = tabletRoute(c, live);
  const margin = marginalia(c, () => ({ ...live(), surface, losses: 0, keysThere: false, mouseAt: null,
    blocked: tabletThumbs(thumbs), pick: null }));
  function busy(): boolean { return input().mixed || stick.pointer !== null || pointer.ordinaryRequested(); }
  const route = clerestoryRoute(c, () => ({ ...live(), ...input(), mixed: busy(), key: picture?.key ?? '',
    onHand: !!picture && c.screen().id === HAND_STANDARD.id }));
  const pointer = handPointer(c, false, HAND_STANDARD.id, route, refresh, () => picture?.page.controls ?? [],
    () => false, BACK, { taken: null, stale: false, get composed() { return picture?.page ?? null; },
      steer: () => thumbs.aims() === null ? stick.pointer : null,
      busy: n => !!rest || taps.waits(n) || taps.other(n) });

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
  function paint() {
    refresh();
    const p = picture!;
    let count = 0;
    pointer.present(p.page, { visible: () => !c.halted() && !c.holding() && !c.fading() && c.screen().id === HAND_STANDARD.id,
      render(page) { expect(page).toBe(p.page); count++; return page; } }, out => {
      if (p.frame) tablet.submit(p.frame, p.page, out);
      else { tablet.leave(); out.render(p.page); }
    });
    expect(count).toBe(1);
    return p;
  }
  function press(id: string, isPrimary = true) {
    const title = id === 'menu.title.ride';
    if (title) refresh();
    const hit = picture!.page.controls.find(t => t.id === id && t.enabled && !t.unseen)!;
    const pt = middle(hit.hit);
    const down = { type: 'pointerdown', isPrimary, button: 0, buttons: 1, pointerId: 1, pointerType: 'touch' };
    margin.down(down, pt);
    expect(c.pressed(pt)).toBe(true);
    expect(tablet.down(down, pt)).toBeUndefined();
    const gate = pointer.phoneDown(down, pt);
    if (!gate && !isPrimary) {
      margin.up({ ...down, type: 'pointerup', buttons: 0 }, true);
      return null;
    }
    if (!gate) throw Error('Press refused: ' + id);
    c.setRideDevice('touch');
    touch = tabletTouch(c, down, picture!.page, picture!.frame, pt);
    fingerLast = true;
    const target = pointer.controlAt(pt)!;
    expect(target.id).toBe(id);
    const along = (pt.x - target.drawn.x) / target.drawn.width;
    if (title) {
      focus.press(c.screen(), id);
      expect(c.act(id, along)).toBe('screen');
      margin.up({ ...down, type: 'pointerup', buttons: 0 }, true);
      picture = null;
      return;
    }
    const landing = pointer.landing(gate, target);
    if (!landing) throw Error('Not a resting touch: ' + id);
    taps.begin({ ...pt, id, pointer: 1, along, screen: c.screen().id + '/' + c.screen().moment });
    rest = { pointer: 1, id, allow: landing.phoneAllow, enabled: target.enabled };
    pointer.hold(rest, down);
    return (mode: 'tap' | 'read' | 'slide' | 'cancel') => {
      const end = mode === 'cancel' ? null : mode === 'slide' ? { x: 0, y: 0 } : pt;
      const up = { ...down, type: end ? 'pointerup' : 'pointercancel', buttons: 0 };
      if (end) expect(taps.stays(1, end.x, end.y, (x, y) => stick.rests(x, y))).toBe(mode !== 'slide');
      margin.up(up, !!end);
      const contact = rest!;
      rest = null;
      const tap = releaseHand(c, taps, contact, 1, !!end, mode === 'tap' ? 0 : restData().longPressS, q => {
        const at = pointer.controlAt(q) ?? pointer.controlAt(q, true);
        if (!pointer.release(contact, up, q, at) || (at && contact.allow && !contact.allow(up, at))) return null;
        return at;
      }, end);
      if (!tap) return null;
      focus.press(c.screen(), tap.id);
      expect(c.act(tap.id, tap.along)).toBe('input');
      return tap.id;
    };
  }
  return { paint, press, stick, leave() { tablet.leave(); picture = null; } };
}

function top(t: Ink) {
  const n = t.told?.length ?? 1, cap = capsOf(t.sizePx, t.weight)!;
  if (n === 1) return inkRow(t.rect, cap, 0, 1) - Math.round(cap) - (t.lift ?? 0);
  const height = t.sizePx * Math.max(1, t.lineHeight);
  const rect = { ...t.rect, height, y: t.rect.y + (t.rect.height - n * height) / 2 };
  return lineBase({ ...t, rect }, 1)! - cap - (t.lift ?? 0);
}

it('Earned sideways Lance to Longbow keeps every choice readable and banks only the displayed lesson at each close', async () => {
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect([saves.rides(), saves.hasRun(), saves.account().first_ride]).toEqual([0, false, []]);
  const look = saves.account().look, forms = formsOf();
  await widths();
  await loadLayout('title', 'first_ride', family, 100);
  await forms.hold(family, 100, true);
  expect(COMMITTED_FAULTS).toEqual([]);
  const c = createCore({ saves, seed: SEED, handMoment: true, window: { width: 2556, height: 1179, name: null,
    deviceScale: 3, touch: true, insets: { top: 0, bottom: 0, left: 0, right: 0 } } });
  const app = glass(c, forms);
  let requests = 0;
  c.onLandAsk = () => { requests++; };
  expect(c.screen()).toMatchObject({ id: 'title', moment: 'first_ride' });
  app.press('menu.title.ride');
  expect([requests, c.asking(), c.state()]).toEqual([1, true, null]);
  c.landAnswer(true);
  const state = c.state()!;
  const hand = () => state.run.overlay?.kind === 'hand' ? state.run.overlay : null;
  const relevant = (keys: readonly string[]) => keys.filter(k => teaching.includes(k));
  function credit(n: number) {
    expect(c.ui().look).toBe(look);
    for (const item of [look, saves.account().look]) expect(Reflect.ownKeys(item)).toEqual([]);
    expect([saves.status(), saves.rides(), saves.hasRun()]).toEqual(['saved', 1, true]);
    expect(relevant(c.ui().lessonsSeen ?? [])).toEqual(teaching.slice(0, n));
    expect(relevant(saves.account().first_ride)).toEqual(teaching.slice(0, n));
  }
  function until(done: () => boolean, chase = false) {
    let fuel = handLimit();
    while (!done() && fuel-- > 0 && !state.run.end) {
      if (chase) {
        const rider = state.rider.pos;
        const best = state.field.gems.map(g => ({ x: g.pos.x - rider.x, y: g.pos.y - rider.y }))
          .map(d => ({ ...d, length: Math.hypot(d.x, d.y) })).filter(d => d.length > 0).sort((a, b) => a.length - b.length)[0];
        const axis = (v: number) => best ? Math.round(v / best.length * STEER_GRID) : 0;
        c.steer(axis(best?.x ?? 0), axis(best?.y ?? 0));
      }
      c.step();
    }
    if (chase) c.steer(0, 0);
    expect(done()).toBe(true);
  }
  const faults = new Set<string>();
  for (const n of [1, 2]) {
    const start = state.xp.current, need = xpNeed(state.xp.level);
    until(() => !!hand(), n === 2);
    const deal = hand()!;
    expect(c.ui().handMoment?.name).toBe('entrance');
    app.paint();
    until(() => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= deal.inputFrom);
    expect([state.meta.capRow.name, c.layout().family, c.layout().pxPerUnit, c.store.textSizePct(), c.ui().handOpen,
      c.ui().lesson?.device, deal.handNo, deal.op, state.xp.handsShown, state.xp.level, state.xp.handQueue.length])
      .toEqual(['phone', family, 3, 100, null, 'touch', n, 1, n, n + 1, 0]);
    expect(need + state.xp.current - start).toBeGreaterThan(0);
    expect(firstHandLesson(state, c.ui())?.keys).toEqual(teaching.slice(n - 1));
    expect(deal.cards.map(o => o.item)).toEqual(n === 1 ? ['knight_lance', 'blight_curse', 'relic_trolls_heart']
      : ['censer', 'iron_bulwark', 'longbow']);
    const faces = captureHandFaces(state), layout = c.layout(), safe = layout.safe;
    const wave = structuredClone(read('hud', 'hud_wave')!);
    wave.elements = wave.elements.filter(e => !!e.pin);
    bindHud(wave.elements, state);
    wave.elements = handRestStrip(wave.elements);
    const frozen = () => JSON.stringify([deal, state.xp, state.charges, state.build, c.replay()!.inputs,
      c.ui().lessonsSeen, saves.account().first_ride]);
    const before = frozen();
    const pose = (p: Composed) => p.controls.map(t => [t.id, t.name, t.hit, t.drawn, t.enabled, t.unseen]);
    const base = app.paint();
    function audit({ page, file }: Picture, owner = -1) {
      const check = (ok: unknown, why: string) => { if (!ok) faults.add('H' + n + '/' + (ids[owner] ?? 'rest') + ': ' + why); };
      const rects = page.items.filter((i): i is Exclude<Item, Ink> => i.kind === 'rect' && i.alpha > 0);
      const ink = page.items.filter((i): i is Ink => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0);
      const parts = (name: string) => rects.filter(i => i.piece?.part === name && !i.clip).map(i => i.rect);
      const text = (i: Ink) => normalize((i.told ?? [i.text]).join(' '));
      const display = { x: 0, y: 0, width: layout.widthPx, height: layout.heightPx };
      function literal(i: Ink) {
        const measure = lineMeasure('small', i.weight, i.tracking)!;
        const icon = i.icon ? iconWidth(COMMITTED, i.icon.piece, i.icon.h) + i.icon.gap : 0;
        const rows = i.told ?? [i.text];
        check(!i.clip && !i.ends && !i.fade && (i.fit ?? 1) === 1 && contains(display, i.rect) &&
          text(i) === normalize(i.text) && rows.length <= i.lines && rows.every(r => measure(r, i.sizePx) + icon <= i.rect.width + .01),
        'cut or reduced: ' + text(i));
      }
      function label(s: string, box = safe) {
        const found = ink.filter(i => text(i) === normalize(s) && contains(box, i.rect));
        check(found.length === 1, 'expected once: ' + s);
        found.forEach(literal);
        return found[0];
      }
      expect(pose(page)).toEqual(pose(base.page));
      const targets = ids.map(id => page.controls.find(t => t.id === id && t.enabled && !t.unseen)!);
      expect(page.controls.filter(t => t.enabled && !t.unseen).map(t => t.id).sort()).toEqual([...ids].sort());
      const reads = file.elements.filter(e => !e.hidden && e.role === 'read' && /^(inspection$|detail (card|tool)\b)/.test(e.name));
      check(reads.length === Number(owner >= 0), 'inspection count ' + reads.length);
      const areas = reads.map(e => {
        const [x, y, width, height] = e.box!;
        return blockRect(layout, { x: x!, y: y!, width: width!, height: height! });
      });
      const caption = label(words(teaching[n - 1]!)), title = label(words('run.card.title'), display);
      const plates = parts('plate.lesson');
      check(plates.length === 1 && caption && contains(plates[0]!, caption.rect) &&
        page.items.slice(page.items.indexOf(caption) + 1).every(i => !i.alpha || gap(i.rect, caption.rect) >= 0), 'uncovered lesson');
      check(!ink.some(i => text(i) === normalize(words(teaching[2 - n]!))), 'wrong lesson');
      const track = file.elements.find(e => e.part === 'bar.xp.track');
      check(parts('bar.xp.track').length === 1 && track?.children?.[0]?.amount === xpShare(state), 'true XP');
      check(parts('slot.hud').length === 12, 'gear slots: ' + parts('slot.hud').length);
      for (const e of wave.elements) {
        if (!e.pin || !e.box || !(e.part === 'slot.hud' || ['experience bar', 'health bar', 'gold plate', 'kills plate', 'Pause'].includes(e.name))) continue;
        const [x, y, width, height] = e.box;
        const r = pinnedRect(layout, { x: x!, y: y!, width: width!, height: height! }, e.pin as Pin);
        const actual = parts(e.part!).find(b => b.x === r.x && b.width === r.width && b.height === r.height && (e.name === 'Pause' || b.y === r.y));
        check(actual && contains(safe, actual) && areas.every(a => gap(a, actual) >= 6), 'HUD ' + e.name);
        if (e.part !== 'slot.hud') continue;
        const held = (e.name.startsWith('weapon') ? state.build.weapons : state.build.relics)[Number(e.name.split(' ').pop()) - 1];
        const art = rects.flatMap(i => i.art && contains(r, i.rect) ? [i.art.address] : []);
        check(held ? art.length === 1 && art[0] === itemAddress(held.item) : !art.length, 'gear art ' + e.name);
        check(rects.filter(i => i.piece?.part === 'pips' && i.piece.state?.includes('filled') && contains(r, i.rect)).length === (held?.rank ?? 0), 'gear rank ' + e.name);
      }
      for (const e of each(wave.elements)) if (!e.hidden && e.text_key && /^run\.hud\.(gold|kills|health|level)$/.test(e.text_key)) {
        const value = words(e.text_key, e.vars);
        check(ink.some(i => text(i) === normalize(value) && !i.clip), 'HUD value ' + value);
      }
      const counts = [...parts('badge.count'), ...parts('badge.count.wide')];
      const rims = [...parts('button.round.gold'), ...parts('button.round.iron')];
      check(counts.length === 4 && rims.length === 4, 'tool faces');
      const pill = parts('pill.dark').find(r => Math.abs(middle(r).x - layout.widthPx / 2) < 3 && caption && bottom(r) < caption.rect.y);
      check(title && Math.abs(top(title) - (layout.heightPx - Math.max(...rims.map(bottom)))) <= 3, 'outer margin');
      for (const [j, t] of targets.entries()) {
        const b = t.drawn;
        check(contains(safe, b) && contains(safe, t.hit) && Math.min(t.hit.width, t.hit.height) >= 144 &&
          targets.every(u => u === t || gap(u.hit, t.hit) >= 27), 'target ' + t.id);
        const mark = counts.find(r => inBox(b, middle(r)));
        if (j !== owner) for (const a of areas) {
          check(gap(a, t.hit) >= 27 && gap(a, b) >= 6 && (!mark || gap(a, mark) >= 6) &&
            t.over.every(i => !i.alpha || gap(a, i.rect) >= 6), 'inspection covers ' + t.id);
        }
        if (j >= 3) {
          const tool = charges[j - 3]!;
          check(mark && contains(safe, mark), 'tool count ' + tool);
          if (mark && j !== owner) label(tool === 'skip' ? words('run.card.tool_skip_xp',
            { xp: Math.max(SKIP_FLOOR_XP, Math.floor(deal.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[tool]), mark);
          continue;
        }
        check(caption && pill && Math.abs(top(caption) - bottom(pill) - (Math.min(...counts.map(r => r.y)) - bottom(b))) <= 3, 'inner margin');
        if (owner === j && areas.some(a => gap(a, b) < 0)) continue;
        const o = faces[j]!;
        label(nameOf(o.card.item!), b);
        label(words(o.kindKey), b);
        const effect = label(line(o.effect), b);
        label(words('run.card.partner_evo'), b);
        check(o.badges.filter(k => k === 'run.card.badge_new').length === 1, 'New truth');
        for (const k of o.badges) {
          // A tag straddles its frame, but belongs entirely to that card's column.
          const column = { ...b, y: safe.y, height: bottom(b) - safe.y };
          const tag = label(words(k), column);
          check(tag && parts('pill.dark.plain').some(r => contains(column, r) && contains(r, tag.rect) &&
            areas.every(a => gap(a, r) >= 6)), 'tag plate ' + k);
        }
        for (const item of [o.card.item!, ...o.partners]) check(rects.some(i => i.art?.address === itemAddress(item) &&
          contains(b, i.rect) && !i.clip), 'missing art ' + item);
        check(rects.filter(i => i.piece?.part === 'pips' && contains(b, i.rect)).length === 5, 'rank row ' + j);
        if (n === 2) {
          let last = effect;
          if (o.mount && owner === j) {
            last = label(line(o.mount.gains), b);
            check(last && effect && last.rect.y > bottom(effect.rect) && last.sizePx === 33 &&
              (last.told ?? [last.text]).length === 1, 'held gain below attack');
          } else if (o.mount) {
            check(!ink.some(i => text(i) === normalize(line(o.mount!.gains)) && contains(b, i.rect)),
              'unsolicited gain: ' + line(o.mount.gains));
          }
          const frame = rects.find(i => i.piece?.part.startsWith('card.frame.') &&
            contains(i.rect, b) && contains(b, i.rect))?.piece;
          const band = frame && frameIn(COMMITTED, frame.part, frame.slice_pt)?.band;
          if (!last || band === undefined) { check(false, 'missing last row or frame'); continue; }
          const cap = capsOf(last.sizePx, last.weight)!, tail = deepTail(last.sizePx, last.weight)!;
          const count = (last.told ?? [last.text]).length;
          const baseline = top(last) + (count === 1 ? Math.round(cap) : cap) +
            Math.ceil((count - 1) * last.sizePx * Math.max(1, last.lineHeight));
          check(tail !== null && bottom(b) - Math.max(bottom(last.rect), baseline + Math.ceil(tail))
            >= (band + 1) * layout.pxPerUnit, 'last ink at foot ' + j);
        }
      }
      if (owner >= 0) {
        const o = faces[owner];
        const demand = o ? [nameOf(o.card.item!), ...(o.element ? [line(o.element)] : []), ...o.body.map(line),
          ...(o.mount ? [line(o.mount.stageWord), line(o.mount.name), line(o.mount.benefit)] : []), line(o.partner!)]
          : [words('run.card.help_' + charges[owner - 3])];
        for (const a of areas) {
          check(contains(safe, a) && plates.every(r => gap(a, r) >= 6), 'inspection bounds');
          const rows = ink.filter(i => inBox(a, middle(i.rect)));
          for (const s of demand) label(s, a);
          rows.forEach(i => { literal(i); check(contains(a, i.rect), 'detail spills'); });
          check(rows.every((i, j) => rows.slice(j + 1).every(k => gap(i.rect, k.rect) >= 0)), 'detail text collision');
        }
      }
      expect(frozen()).toBe(before);
      credit(n - 1);
    }
    audit(base);
    for (const [index, id] of ids.entries()) {
      for (const mode of ['read', 'slide', 'cancel'] as const) {
        const lift = app.press(id)!;
        const delay = restData().longPressS;
        c.handRested(delay / 2);
        expect(c.ui().handDetail == null).toBe(true);
        app.paint();
        c.handRested(delay);
        const target = base.page.controls.find(t => t.id === id)!;
        expect(c.ui().handDetail).toEqual(index < 3 ? { card: index } : { tool: target.name });
        audit(app.paint(), index);
        expect(lift(mode)).toBeNull();
        expect(c.ui().handDetail).toBeNull();
        audit(app.paint());
      }
    }
    const pick = n === 1 ? 'card:0' : 'card:2';
    expect(app.press(pick)!('tap')).toBe(pick);
    expect(hand()).toBe(deal);
    credit(n - 1);
    until(() => !hand());
    app.leave();
    expect(state.build.weapons.map(w => w.item)).toContain(n === 1 ? 'knight_lance' : 'longbow');
    expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0, 2].slice(0, n));
    expect((await saves.retry()).saved).toBe(true);
    credit(n);
    expect(saves.account().look).not.toBe(look);
    const reopened = createSaves({ door: memoryDoor(new Map(store)) });
    expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
    expect(relevant(reopened.account().first_ride)).toEqual(teaching.slice(0, n));
    console.info('Sideways close', n, deal.cards.map(o => o.item), pick, relevant(reopened.account().first_ride), faults.size);
  }
  expect([...faults]).toEqual([]);
});

// Private cadence discriminator: the same synchronous glass as above, not a GPU test.
for (const cadence of ['omit-one', 'every'] as const) {
  it('H2 normal presentation through gate: ' + cadence, async () => {
    const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
    expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
    expect([saves.rides(), saves.hasRun(), saves.account().first_ride]).toEqual([0, false, []]);
    const look = saves.account().look, forms = formsOf();
    await widths();
    await loadLayout('title', 'first_ride', family, 100);
    await forms.hold(family, 100, true);
    expect(COMMITTED_FAULTS).toEqual([]);
    const c = createCore({ saves, seed: SEED, handMoment: true, window: { width: 2556, height: 1179, name: null,
      deviceScale: 3, touch: true, insets: { top: 0, bottom: 0, left: 0, right: 0 } } });
    const app = glass(c, forms);
    let requests = 0;
    c.onLandAsk = () => { requests++; };
    expect(c.screen()).toMatchObject({ id: 'title', moment: 'first_ride' });
    app.press('menu.title.ride');
    expect([requests, c.asking(), c.state()]).toEqual([1, true, null]);
    c.landAnswer(true);
    const state = c.state()!;
    const hand = () => state.run.overlay?.kind === 'hand' ? state.run.overlay : null;
    const relevant = (keys: readonly string[]) => keys.filter(k => teaching.includes(k));
    function credit(n: number) {
      expect(c.ui().look).toBe(look);
      for (const item of [look, saves.account().look]) expect(Reflect.ownKeys(item)).toEqual([]);
      expect([saves.status(), saves.rides(), saves.hasRun()]).toEqual(['saved', 1, true]);
      expect(relevant(c.ui().lessonsSeen ?? [])).toEqual(teaching.slice(0, n));
      expect(relevant(saves.account().first_ride)).toEqual(teaching.slice(0, n));
    }
    function until(done: () => boolean, chase = false) {
      let fuel = handLimit();
      while (!done() && fuel-- > 0 && !state.run.end) {
        if (chase) {
          const rider = state.rider.pos;
          const best = state.field.gems.map(g => ({ x: g.pos.x - rider.x, y: g.pos.y - rider.y }))
            .map(d => ({ ...d, length: Math.hypot(d.x, d.y) })).filter(d => d.length > 0).sort((a, b) => a.length - b.length)[0];
          const axis = (v: number) => best ? Math.round(v / best.length * STEER_GRID) : 0;
          c.steer(axis(best?.x ?? 0), axis(best?.y ?? 0));
        }
        c.step();
      }
      if (chase) c.steer(0, 0);
      expect(done()).toBe(true);
    }
    until(() => !!hand());
    const first = hand()!;
    expect([first.handNo, first.cards[0]!.item]).toEqual([1, 'knight_lance']);
    app.paint();
    until(() => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= first.inputFrom);
    app.paint();
    credit(0);
    expect(app.press('card:0')!('tap')).toBe('card:0');
    credit(0);
    until(() => !hand());
    app.leave();
    expect((await saves.retry()).saved).toBe(true);
    credit(1);
    until(() => !!hand(), true);
    const h = hand()!;
    expect([h.handNo, h.op, h.level, h.cards.map(o => o.item), c.ui().lesson?.device,
      state.xp.handQueue.length, c.ui().handMoment?.name, state.run.gateTick < h.inputFrom])
      .toEqual([2, 1, 3, ['censer', 'iron_bulwark', 'longbow'], 'touch', 0, 'entrance', true]);
    expect(firstHandLesson(state, c.ui())?.keys).toEqual([CARD_TOOLS]);

    function snapshot(p: Composed) {
      const ink = p.items.filter((i): i is Ink => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0)
        .map(i => normalize((i.told ?? [i.text]).join(' ')));
      const parts = (part: string) => p.items.filter(i => i.kind === 'rect' && i.alpha > 0 &&
        i.piece?.part === part && !i.clip).length;
      const count = (s: string) => ink.filter(v => v === normalize(s)).length;
      const shape = [count(words('run.card.badge_new')), parts('slot.hud'), parts('bar.xp.track'),
        count(words(CARD_TOOLS)), count(words(FIRST_CARD)), ...h.cards.map(o => count(nameOf(o.item!)))];
      const hits = p.controls.filter(t => t.enabled && !t.unseen).map(t =>
        ({ id: t.id, name: t.name, hit: { ...t.hit }, drawn: { ...t.drawn } }));
      return { shape, hits };
    }
    const trace: unknown[] = [];
    let fuel = handLimit(), gateFrames = 0, skipped = 0;
    let last = app.paint().page;
    const opening = snapshot(last);
    const stamp = () => [state.run.gateTick - h.inputFrom, c.ui().handMoment?.name, c.ui().handMoment?.step];
    trace.push([...stamp(), 'opening', opening.shape]);
    let before = opening;
    while (fuel-- > 0) {
      c.step();
      expect(hand()).toBe(h);
      credit(1);
      const rest = c.ui().handMoment?.name === 'rest';
      if (state.run.gateTick === h.inputFrom && !rest) {
        gateFrames++;
        if (cadence === 'omit-one' && !skipped) {
          skipped++;
          trace.push([...stamp(), 'no bind or paint']);
          continue;
        }
      }
      const ready = rest && state.run.gateTick >= h.inputFrom;
      if (ready) before = snapshot(last);
      const next = app.paint().page;
      const seen = snapshot(next);
      trace.push([...stamp(), next === last ? 'reuse' : 'installed', seen.shape]);
      last = next;
      if (ready) break;
    }
    expect(fuel).toBeGreaterThanOrEqual(0);
    const atRest = snapshot(last);
    credit(1);
    c.step();
    expect(hand()).toBe(h);
    const settled = snapshot(app.paint().page);
    credit(1);
    console.info('H2 gate', JSON.stringify({ cadence, inputFrom: h.inputFrom, trace, before, atRest, settled }));
    expect(gateFrames, 'fixture must actually cross gate at non-rest').toBeGreaterThan(0);
    expect(skipped).toBe(cadence === 'every' ? 0 : 1);
    expect(settled.hits).toEqual(atRest.hits);
    expect(settled.hits.map(t => t.id).sort()).toEqual([...ids].sort());
    expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
    if (cadence === 'every') {
      expect(app.press('card:2', false)).toBeNull();
      const steer = (id: number) => app.stick.begin(id, 240, 825, { x: 240, y: 825 });
      steer(1);
      expect(app.press('card:2', false)).toBeNull();
      app.stick.end();
      steer(71);
      const abandoned = app.press('card:2', false)!;
      app.stick.end();
      expect(abandoned('tap')).toBeNull();
      expect(c.ui().handMoment?.name).toBe('rest');
      expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
      credit(1);
      steer(73);
      expect(app.press('card:2', false)!('tap')).toBe('card:2');
      expect(app.stick.pointer).toBe(73);
    } else {
      expect(app.press('card:2')!('tap')).toBe('card:2');
    }
    credit(1);
    until(() => !hand());
    app.leave();
    expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0, 2]);
    expect(state.build.weapons.filter(w => w.item === 'longbow')).toMatchObject([{ rank: 1 }]);
    expect((await saves.retry()).saved).toBe(true);
    credit(2);
    const reopened = createSaves({ door: memoryDoor(new Map(store)) });
    expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
    expect(relevant(reopened.account().first_ride)).toEqual(teaching);
    // Delay the visual RED until after checking that ordinary is not mistaken for failed credit.
    const expected = [3, 12, 1, 1, 0, 1, 1, 1];
    expect([atRest.shape, settled.shape], cadence).toEqual([expected, expected]);
  });
}

// Same synchronous glass, with separate install and render-loss paths for this suite only.
function boundaryGlass(c: Core, forms: ReturnType<typeof formsOf>) {
  const focus = new Focus(), taps = new TapWatch(), surface = {};
  const stick = playerStick(k => c.store.setting(k)), thumbs = new Thumbs(1, k => c.store.setting(k));
  stick.fit(c.layout().pxPerUnit);
  thumbs.fit(c.layout().pxPerUnit);
  let picture: Picture | null = null, rest: Contact | null = null, fingerLast = false;
  let touch: ReturnType<typeof tabletTouch> = null;
  const input = () => ({ lastDevice: 'pointer' as const, fingerLast, rest, taps, touch, mixed: tabletThumbs(thumbs) });
  const live = () => ({ input: input(), page: picture?.page ?? null, frame: picture?.frame ?? null, stale: false });
  const tablet = tabletRoute(c, live);
  const margin = marginalia(c, () => ({ ...live(), surface, losses: 0, keysThere: false, mouseAt: null,
    blocked: tabletThumbs(thumbs), pick: null }));
  function busy(): boolean { return input().mixed || stick.pointer !== null || pointer.ordinaryRequested(); }
  const route = clerestoryRoute(c, () => ({ ...live(), ...input(), mixed: busy(), key: picture?.key ?? '',
    onHand: !!picture && c.screen().id === HAND_STANDARD.id }));
  const pointer = handPointer(c, false, HAND_STANDARD.id, route, refresh, () => picture?.page.controls ?? [],
    () => false, BACK, { taken: null, stale: false, get composed() { return picture?.page ?? null; },
      busy: n => !!rest || taps.waits(n) || taps.other(n) });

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
  function paint(lose = false) {
    refresh();
    const p = picture!;
    let count = 0;
    pointer.present(p.page, { visible: () => !(lose && count > 0) && !c.halted() && !c.holding() && !c.fading() && c.screen().id === HAND_STANDARD.id,
      render(page) { expect(page).toBe(p.page); count++; return page; } }, out => {
      if (p.frame) tablet.submit(p.frame, p.page, out);
      else { tablet.leave(); out.render(p.page); }
    });
    expect(count).toBe(1);
    return p;
  }
  function press(id: string) {
    const title = id === 'menu.title.ride';
    if (title) refresh();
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
    if (title) {
      focus.press(c.screen(), id);
      expect(c.act(id, along)).toBe('screen');
      margin.up({ ...down, type: 'pointerup', buttons: 0 }, true);
      picture = null;
      return;
    }
    const landing = pointer.landing(gate, target);
    if (!landing) throw Error('Not a resting touch: ' + id);
    taps.begin({ ...pt, id, pointer: 1, along, screen: c.screen().id + '/' + c.screen().moment });
    rest = { pointer: 1, id, allow: landing.phoneAllow, enabled: target.enabled };
    pointer.hold(rest, down);
    return (mode: 'tap' | 'read' | 'slide' | 'cancel') => {
      const end = mode === 'cancel' ? null : mode === 'slide' ? { x: 0, y: 0 } : pt;
      const up = { ...down, type: end ? 'pointerup' : 'pointercancel', buttons: 0 };
      if (end) expect(taps.stays(1, end.x, end.y, (x, y) => stick.rests(x, y))).toBe(mode !== 'slide');
      margin.up(up, !!end);
      const contact = rest!;
      rest = null;
      const tap = releaseHand(c, taps, contact, 1, !!end, mode === 'tap' ? 0 : restData().longPressS, q => {
        const at = pointer.controlAt(q) ?? pointer.controlAt(q, true);
        if (!pointer.release(contact, up, q, at) || (at && contact.allow && !contact.allow(up, at))) return null;
        return at;
      }, end);
      if (!tap) return null;
      focus.press(c.screen(), tap.id);
      expect(c.act(tap.id, tap.along)).toBe('input');
      return tap.id;
    };
  }

  // The live path calls pressed and tablet.down before the phone gate.
  // If no visit exists, an ordinary hit falls through to Core.act on down.
  function early(guarded: boolean) {
    const page = picture!.page;
    const card = page.controls.find(t => t.id === 'card:2' && !t.unseen);
    const ink = page.items.find(i => i.kind === 'text' && i.alpha > 0 &&
      normalize((i.told ?? [i.text]).join(' ')) === normalize(nameOf('longbow')));
    expect(ink).toBeDefined();
    const pt = middle(card?.hit ?? ink!.rect);
    const e = { type: 'pointerdown', isPrimary: true, button: 0, buttons: 1, pointerId: 2, pointerType: 'touch' };
    margin.down(e, pt);
    expect(c.pressed(pt)).toBe(true);
    expect(tablet.down(e, pt)).toBeUndefined();
    expect(pointer.active()).toBe(guarded);
    const gate = pointer.phoneDown(e, pt);
    expect(gate === null).toBe(guarded);
    if (gate) {
      c.setRideDevice('touch');
      touch = tabletTouch(c, e, page, picture!.frame, pt);
      fingerLast = true;
      const hit = pointer.controlAt(pt);
      expect(pointer.landing(gate, hit ?? pointer.controlAt(pt, true))).toBeUndefined();
      if (hit) {
        expect(hit.id).toBe('card:2');
        focus.press(c.screen(), hit.id);
        expect(c.act(hit.id, (pt.x - hit.drawn.x) / hit.drawn.width)).toBe('none');
      }
    }
    margin.up({ ...e, type: 'pointerup', buttons: 0 }, true);
    expect([rest, taps.waits(2), c.ui().handDetail ?? null]).toEqual([null, false, null]);
  }
  return { paint, press, early, install() {
    refresh();
    expect(pointer.active()).toBe(true);
    pointer.interrupt(); // game.ts non-submitting branch
    return picture!;
  }, leave() { tablet.leave(); picture = null; } };
}

async function boundary(mode: 'cold' | 'install' | 'loss' | 'shown') {
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect([saves.rides(), saves.hasRun(), saves.account().first_ride]).toEqual([0, false, []]);
  const look = saves.account().look, forms = formsOf();
  await widths();
  await loadLayout('title', 'first_ride', family, 100);
  await forms.hold(family, 100, true);
  expect(COMMITTED_FAULTS).toEqual([]);
  const c = createCore({ saves, seed: SEED, handMoment: true, window: { width: 2556, height: 1179, name: null,
    deviceScale: 3, touch: true, insets: { top: 0, bottom: 0, left: 0, right: 0 } } });
  const app = boundaryGlass(c, forms);
  let requests = 0;
  c.onLandAsk = () => { requests++; };
  expect(c.screen()).toMatchObject({ id: 'title', moment: 'first_ride' });
  app.press('menu.title.ride');
  expect([requests, c.asking(), c.state()]).toEqual([1, true, null]);
  c.landAnswer(true);
  const state = c.state()!;
  const hand = () => state.run.overlay?.kind === 'hand' ? state.run.overlay : null;
  const relevant = (keys: readonly string[]) => keys.filter(k => teaching.includes(k));
  function credit(n: number) {
    expect(c.ui().look).toBe(look);
    for (const item of [look, saves.account().look]) expect(Reflect.ownKeys(item)).toEqual([]);
    expect([saves.status(), saves.rides(), saves.hasRun()]).toEqual(['saved', 1, true]);
    expect(relevant(c.ui().lessonsSeen ?? [])).toEqual(teaching.slice(0, n));
    expect(relevant(saves.account().first_ride)).toEqual(teaching.slice(0, n));
  }
  function until(done: () => boolean, chase = false) {
    let fuel = handLimit();
    while (!done() && fuel-- > 0 && !state.run.end) {
      if (chase) {
        const rider = state.rider.pos;
        const best = state.field.gems.map(g => ({ x: g.pos.x - rider.x, y: g.pos.y - rider.y }))
          .map(d => ({ ...d, length: Math.hypot(d.x, d.y) })).filter(d => d.length > 0).sort((a, b) => a.length - b.length)[0];
        const axis = (v: number) => best ? Math.round(v / best.length * STEER_GRID) : 0;
        c.steer(axis(best?.x ?? 0), axis(best?.y ?? 0));
      }
      c.step();
    }
    if (chase) c.steer(0, 0);
    expect(done()).toBe(true);
  }
  until(() => !!hand());
  const first = hand()!;
  expect([first.handNo, first.cards[0]!.item]).toEqual([1, 'knight_lance']);
  app.paint();
  until(() => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= first.inputFrom);
  app.paint();
  credit(0);
  expect(app.press('card:0')!('tap')).toBe('card:0');
  credit(0);
  until(() => !hand());
  app.leave();
  expect((await saves.retry()).saved).toBe(true);
  credit(1);
  until(() => !!hand(), true);
  const h = hand()!;
  expect([h.handNo, h.op, h.level, h.cards.map(o => o.item), c.ui().lesson?.device,
    state.xp.handQueue.length, c.ui().handMoment?.name, state.run.gateTick < h.inputFrom])
    .toEqual([2, 1, 3, ['censer', 'iron_bulwark', 'longbow'], 'touch', 0, 'entrance', true]);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual([CARD_TOOLS]);

  function snapshot(p: Composed) {
    const visible = p.items.filter((i): i is Ink => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0);
    const text = (i: Ink) => normalize((i.told ?? [i.text]).join(' '));
    const ink = visible.map(text);
    const parts = (part: string) => p.items.filter(i => i.kind === 'rect' && i.alpha > 0 &&
      i.piece?.part === part && !i.clip).length;
    const count = (s: string) => ink.filter(v => v === normalize(s)).length;
    const shape = [count(words('run.card.badge_new')), parts('slot.hud'), parts('bar.xp.track'),
      count(words(CARD_TOOLS)), count(words(FIRST_CARD)), ...h.cards.map(o => count(nameOf(o.item!)))];
    const hits = p.controls.filter(t => t.enabled && !t.unseen).map(t =>
      ({ id: t.id, name: t.name, hit: { ...t.hit }, drawn: { ...t.drawn } }));
    // The fallback stacks rows. The fitted page uses columns. In both, the tag straddles its own top rim.
    const pills = p.items.filter(i => i.kind === 'rect' && i.alpha > 0 && !i.clip &&
      i.piece?.part === 'pill.dark.plain').map(i => i.rect);
    const tags = visible.filter(i => !i.clip && text(i) === normalize(words('run.card.badge_new')));
    const perCard = h.cards.map((_, j) => {
      const b = hits.find(t => t.id === 'card:' + j)?.drawn;
      if (!b) return 0;
      return tags.filter(i => pills.some(r => r.x >= b.x && right(r) <= right(b) &&
        r.y < b.y && bottom(r) > b.y && contains(r, i.rect))).length;
    });
    return { shape, hits, perCard };
  }

  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
  const fitted = mode === 'shown';
  if (mode === 'install') app.install();
  if (fitted || mode === 'loss') app.paint();
  until(() => state.run.gateTick >= h.inputFrom);
  expect([hand() === h, state.run.gateTick, c.ui().handMoment?.name]).toEqual([true, h.inputFrom, 'entrance']);
  const gate = app.paint(mode === 'loss');
  if (mode !== 'loss') app.early(mode !== 'cold');
  expect([hand() === h, c.ui().handMoment?.name, picks()]).toEqual([true, 'entrance', [0]]);
  credit(1);
  until(() => c.ui().handMoment?.name === 'rest');
  expect(hand()).toBe(h);
  const rest = app.paint();
  expect(rest.page).not.toBe(gate.page);
  const read = snapshot(rest.page);
  expect(read.hits.map(t => t.id).sort()).toEqual([...ids].sort());
  expect(read.shape).toEqual(fitted ? [3, 12, 1, 1, 0, 1, 1, 1] : [3, 0, 0, 1, 0, 1, 1, 1]);
  expect(read.perCard).toEqual([1, 1, 1]);
  c.step();
  expect(snapshot(app.paint().page)).toEqual(read);
  expect(picks()).toEqual([0]);
  credit(1);
  expect(app.press('card:2')!('tap')).toBe('card:2');
  credit(1);
  until(() => !hand());
  app.leave();
  expect(picks()).toEqual([0, 2]);
  expect(state.build.weapons.map(w => w.item)).toContain('longbow');
  expect((await saves.retry()).saved).toBe(true);
  credit(2);
}

it('H2 cold gate cannot start a sideways visit', async () => { await boundary('cold'); });
it('H2 installed but never submitted entrance cannot renew at gate', async () => { await boundary('install'); });
it('H2 loss during gate render cannot carry a previous witness to rest', async () => { await boundary('loss'); });
it('H2 painted gate refuses touch until the fitted rest', async () => { await boundary('shown'); });
