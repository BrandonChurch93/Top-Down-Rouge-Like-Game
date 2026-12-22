// Real Core and tablet route. Supply primary pointer facts and a synchronous
// identity surface, not DOM events or a browser. Never seed a lesson or a hit.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { tablet, tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { blockRect } from '../../src/ui/window-rule';
import { handCards } from '../../src/ui/binders/hand-parts';
import { aisle } from '../../src/ui/binders/g2/hand-aisle';
import { bindHandCaption } from '../../src/ui/binders/g2/hand-caption';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { clean, saidBy, widths } from '../../src/ui/own-words';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { factsOf } from '../../src/sim/weapons/recipes';
import { cardTold } from '../../src/sim/cards/told';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

const due = [FIRST_CARD, CARD_TOOLS];
const middle = 'card:1', banish = 'run.card.tool_banish', confirm = 'run.card.banish_confirm';
const finger = (pointerId: number) => ({ pointerId, pointerType: 'touch', isPrimary: true });
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => due.includes(k));
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const geometry = (p: Composed) => p.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn, t.over.map(i => i.rect)]);
const visible = (p: Composed) => p.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0
  && t.sizePx > 0 && t.rect.width > 0 && t.rect.height > 0 ? [clean(t.text)] : []);
const where = (p: Composed, id: string) => {
  const r = p.controls.find(t => !t.unseen && t.enabled && t.id === id)!.hit;
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};
function hit(p: Composed, point: { x: number; y: number }) {
  const rows = [...p.controls].reverse().filter(t => !t.unseen && point.x >= t.hit.x && point.y >= t.hit.y
    && point.x < t.hit.x + t.hit.width && point.y < t.hit.y + t.hit.height);
  return rows.find(t => t.enabled) ?? rows[0] ?? null;
}

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit(); n++) c.step();
  expect(done()).toBe(true);
}

function earn(pct: number) {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('touch');
  toHand(c);
  const state = c.state()!, overlay = state.run.overlay;
  if (overlay?.kind !== 'hand') throw new Error('Expected a level up');
  const h = overlay;
  const settled = () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom;
  until(c, settled);
  const initial = structuredClone(h), cost = { ...state.charges };
  expect([h.handNo, h.op, cost.banish]).toEqual([1, 1, 1]);
  expect(h.cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(c.act(banish)).toBe('screen');
  expect(c.act(middle)).toBe('input');
  until(c, () => c.screen().id === 'banish_confirm' && settled());
  expect(h.banishAsk).toBe(1);
  const prompt = composed(c), at = where(prompt, confirm), taps = new TapWatch();
  const touch = tabletTouch(c, finger(11), prompt, null, at);
  expect(touch).toBeNull();
  const answer = hit(prompt, at)!;
  expect(c.handRest(answer)).toBe(false);
  taps.begin({ pointer: 11, ...at, id: answer.id, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
  const up = taps.lift(11)!;
  expect([up.id, hit(prompt, up)?.id, c.pressed()]).toEqual([confirm, confirm, true]);
  expect(state.charges).toEqual(cost);
  expect(c.act(up.id)).toBe('input');
  c.step();
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 1 });
  until(c, settled);
  expect(state.run.overlay).toBe(h);
  expect([h.handNo, h.op, h.banishAsk]).toEqual([1, 2, null]);
  expect(state.build.banished).toEqual([initial.cards[1]!.item]);
  expect(state.charges).toEqual({ ...cost, banish: cost.banish - 1 });
  expect([h.cards[0], h.cards[2]]).toEqual([initial.cards[0], initial.cards[2]]);
  const item = h.cards[1]!.item!;
  expect(item).not.toBeNull();
  expect(item).not.toBe(initial.cards[1]!.item);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(due);
  expect(seen(c)).toEqual([]);

  type Input = ReturnType<Parameters<typeof tablet>[1]['command']>;
  const input: Input = { touch, taps, rest: null, lastDevice: 'pointer', fingerLast: true, mixed: false };
  // Mirror the already loaded, ordinary live tablet branch of game.ts. Kit,
  // stage and forms are ready. No transition, command bar or scroll thumb.
  const core = c, plated = false, scrollAt = {};
  const lay = c.layout(), screen = core.screen();
  const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
  const file = sibling(screen.moment!)!;
  const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: c.window().deviceScale,
    scroll: scrollAt, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, n) => iconWidth(COMMITTED, p, n) };
  expect(item).toBe('censer');
  let page: Composed | null = null, frame: HandFrame | null = null;
  const route = tabletRoute(core, () => ({ page, frame, stale: false, input }));
  const keyOf = (host: LayoutFile) => JSON.stringify([screen, plated, lay, pct, scrollAt, core.saveStands(), host.elements]);
  function draw(enabled = true) {
    const facts = core.ui(), view = core.view(), flashing = core.flashing();
    const room = roomUnderBanner(screen.id, file, screen.moment, core.banner(), sibling);
    const ordinary = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const before = () => JSON.stringify([ordinary, room.file, state, facts, view, lay, page, core.replay()]);
    const stamp = before();
    const given = { core, room, state, facts, view, flashing, page, frame, command: () => ({ ...input }) };
    const proposed = { ...given, caption: { bind: bindHandCaption, options } };
    // Independent stock element witness only. Do not compose another picture
    // or infer a landing from a proposal or a depth-tagged copy.
    const stock = aisle({ file, carried: ordinary, ui: facts, state, lay, textPct: pct, by: 'finger',
      clear: true, sibling: room.sibling, view, flashing }, loadedLayout)!.laid;
    const plan = tablet(ordinary, enabled ? proposed : given, keyOf)!;
    expect(before() === stamp).toBe(true);
    const pre = JSON.parse(plan.key)[6] as LayoutFile['elements'];
    const compare = structuredClone(stock);
    const rows = handCards(plan.laid.elements);
    expect(rows).toHaveLength(3);
    let removed = 0;
    for (const [i, row] of handCards(compare.elements).entries()) {
      const rank = row.children!.find(k => !k.hidden && k.text_key === 'run.card.rank_new')!;
      const badge = row.children!.find(k => !k.hidden && k.text_key === 'run.card.badge_new')!;
      expect(badge.name.startsWith('badge ')).toBe(true);
      const label = rows[i]!.children!.find(k => k.name === rank.name)!;
      if (label.hidden) { rank.hidden = true; removed++; }
    }
    if (!enabled) expect(removed).toBe(0);
    expect(pre).toEqual(JSON.parse(JSON.stringify(compare.elements)));
    expect(plan.key).toBe(keyOf(compare));
    const picture = compose(plan.laid, lay, options);
    const receipt = plan.seal(picture)!;
    expect(receipt.current(file, picture)).toBe(true);
    expect(receipt.current(file, { ...picture })).toBe(false);
    expect(platesOf(plan.laid.elements).map(p => p.lines[0]!.text_key)).toEqual(due);
    page = picture;
    frame = receipt;
    return { picture, receipt, rows, removed, laid: plan.laid, sheets: plan.laid.elements.filter(e => !e.hidden && e.role === 'read'
      && e.name.startsWith('detail card ')) };
  }
  const cells: number[][] = [];
  function paint(stage: string) {
    const shot = draw();
    let renders = 0;
    const verify: (() => void)[] = [];
    route.submit(shot.receipt, shot.picture, { visible: () => true, render(p) {
      renders++;
      expect(p).toBe(shot.picture);
      expect(p).toBe(page);
      const text = visible(p);
      for (const k of due) expect(text.filter(s => s === clean(words(k)))).toHaveLength(1);
      const detail = core.ui().handDetail;
      const active = detail && 'card' in detail ? detail.card : -1;
      const news = p.items.filter(i => i.kind === 'text' && i.text === words('run.card.rank_new')
        && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0 && !i.clip);
      const counts = shot.rows.map((row, i) => {
        const [left, top] = row.box!;
        const hosted = i === active;
        const owner = hosted ? shot.sheets[0]! : row;
        if (hosted) {
          expect(shot.sheets).toHaveLength(1);
          expect(owner.name).toBe('detail ' + row.name);
          expect(text).toContain(clean(nameOf(item)));
          for (const e of owner.children!) if (!e.hidden && e.text_key)
            expect(text).toContain(clean(words(e.text_key, e.vars)));
          const offer = h.cards[i]!;
          expect(offer.item).toBe(item);
          expect(owner.name).toBe('detail card ' + offer.item);
          const lines = owner.children!.filter(e => !e.hidden && saidBy(e).trim());
          const body = bodyLines(offer.kind, item, offer.rank, state.meta.level.land);
          const partner = partnerLine(offer.kind, item);
          expect(partner).not.toBeNull();
          const { mount } = cardTold(state, offer);
          const expected = [nameOf(item), words('run.card.rank_new'), words('card.element.' + factsOf(item)!.element.toLowerCase()),
            ...body.map(l => words(l.key, l.vars)),
            ...(mount ? [words('card.mutation.stage', { n: mount.stage }), words('card.mutation.' + mount.id + '.name'),
              words('card.mutation.' + mount.id + '.line')] : []), words(partner!.key, partner!.vars)];
          expect(lines.map(saidBy)).toEqual(expected);
          const [sx, sy, sw, sh] = owner.box!;
          const sheet = blockRect(lay, { x: sx!, y: sy!, width: sw!, height: sh! });
          // Only count ink AFTER the covering face, never a same-named line below it.
          const last = p.items.reduce((at, t, index) => t.kind === 'rect' && t.alpha > 0 && t.piece?.part === owner.part
            && t.rect.x === sheet.x && t.rect.y === sheet.y && t.rect.width === sheet.width && t.rect.height === sheet.height
            ? index : at, -1);
          expect(last).toBeGreaterThanOrEqual(0);
          expect(shot.laid.elements.at(-1)).toBe(owner);
          const trail = p.items.slice(last);
          // Only this submitted suffix supplies evidence. capsOnPlates moves
          // multiline ink after walk; compare its final boxes, not raw offsets.
          verify.push(() => {
            const before = JSON.stringify([shot.laid, p, lay, options]);
            const own = compose({ ...shot.laid, elements: [structuredClone(owner)] }, lay, options).items;
            expect(JSON.stringify([shot.laid, p, lay, options]) === before).toBe(true);
            expect(own[0]).toMatchObject({ kind: 'rect', piece: { part: owner.part }, rect: sheet });
            expect(trail.length).toBe(own.length);
            const signature = (t: Composed['items'][number]) => [t.kind, t.kind === 'text' ? t.text : t.piece?.part, t.rect];
            expect(trail.map(signature)).toEqual(own.map(signature));
            const printed = trail.flatMap(t => t.kind === 'text' ? [t] : []);
            expect(printed.map(t => t.text)).toEqual(expected);
            for (const [n, e] of lines.entries()) {
              const t = printed[n]!;
              expect(t.text).toBe(saidBy(e));
              expect(t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0 && !t.clip && !t.fade && !t.ends
                && t.rect.width > 0 && t.rect.height > 0).toBe(true);
              const matches = trail.filter(i => i.kind === 'text' && i.text === t.text && i.rect.x === t.rect.x
                && i.rect.y === t.rect.y && i.rect.width === t.rect.width && i.rect.height === t.rect.height);
              expect(matches).toHaveLength(1);
            }
            console.log('Detail595', pct, owner.name, printed.map(t => t.text));
          });
        }
        const cells = owner.children!.filter(k => !k.hidden && k.text_key === (hosted ? 'run.card.rank_new' : 'run.card.badge_new'));
        expect(cells).toHaveLength(1);
        const [x, y, width, height] = cells[0]!.box!;
        const origin = blockRect(lay, { x: owner.box![0]!, y: owner.box![1]!, width: owner.box![2]!, height: owner.box![3]! });
        const k = lay.pxPerUnit;
        const r = { x: origin.x + x! * k, y: origin.y + y! * k, width: width! * k, height: height! * k };
        const exact = news.filter(n => n.rect.x === r.x && n.rect.y === r.y && n.rect.width === r.width && n.rect.height === r.height);
        expect(exact).toHaveLength(1);
        // Aisle guarantees the sheet covers its own card and no neighbour.
        if (hosted) return cells.length;
        const card = blockRect(lay, { x: left!, y: top!, width: row.box![2]!, height: row.box![3]! });
        return news.filter(n => n.rect.x + n.rect.width / 2 >= card.x
          && n.rect.x + n.rect.width / 2 < card.x + card.width).length;
      });
      cells.push(counts);
      console.log('Join595', pct, stage, counts.join('/'), 'suppressed', shot.removed, 'raw', news.length);
      return p;
    } });
    expect(renders).toBe(1);
    for (const check of verify) check();
    expect(shot.receipt.current(file, shot.picture)).toBe(true);
    expect(seen(core)).toEqual([]);
    return shot;
  }
  return { core, input, draw, paint, route, cells, file, h, state };
}

function cycle(pct: number) {
  const { core, input, paint, route, cells, h, state } = earn(pct);
  const stable = () => JSON.stringify([state.build, state.charges, h.cards, h.op, core.replay()!.inputs]);
  const stamp = stable();
  const first = paint('refill'), controls = geometry(first.picture);
  let pointer = 11;
  function press(id: string, landing: typeof first, long: boolean) {
    const on = landing.picture.controls.find(t => !t.unseen && t.id === id)!;
    const r = on.hit, at = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    const event = finger(++pointer);
    expect(core.pressed(at)).toBe(true);
    expect(route.down(event, at)).toBeUndefined();
    input.touch = tabletTouch(core, event, landing.picture, landing.receipt, at);
    expect(input.touch?.on?.id).toBe(id);
    expect(core.handRest(on)).toBe(true);
    input.taps.begin({ pointer, ...at, id, screen: core.screen().id + '/' + core.screen().moment, along: undefined });
    const rest = { pointer, id, enabled: on.enabled };
    input.rest = rest;
    let shot = paint('down ' + id);
    expect(geometry(shot.picture)).toEqual(controls);
    if (long) {
      until(core, () => core.ui().handDetail != null);
      shot = paint('read ' + id);
      expect(geometry(shot.picture)).toEqual(controls);
      if (id === banish) {
        expect(on.enabled).toBe(false);
        expect(visible(shot.picture)).toContain(clean(words('run.card.tool_dim_used')));
        input.taps.drop();
      } else expect(core.ui().handDetail).toEqual({ card: 1 });
    }
    input.rest = null;
    const result = releaseHand(core, input.taps, rest, pointer, true, long ? settingNumber('level_up_long_press_s') : 0,
      p => hit(shot.picture, p), at);
    expect(core.ui().handDetail).toBeNull();
    expect(stable() === stamp).toBe(true);
    return result;
  }
  expect(press(middle, first, true)).toBeNull();
  const restored = paint('release');
  expect(geometry(restored.picture)).toEqual(controls);
  expect(press(banish, restored, true)).toBeNull();
  const back = paint('tool release');
  expect(geometry(back.picture)).toEqual(controls);
  const tap = press(middle, back, false)!;
  expect(tap.id).toBe(middle);
  expect(core.act(tap.id, tap.along)).toBe('input');
  until(core, () => state.run.overlay?.kind !== 'hand');
  expect(picks(core)).toEqual([1]);
  expect(state.build.banished).toEqual(['blight_curse']);
  expect([...state.build.weapons, ...state.build.relics].filter(s => s.item === 'censer')).toHaveLength(1);
  expect(seen(core)).toEqual(due);
  console.log('Closed595', pct, picks(core), seen(core));
  return cells;
}

it('Leaves the earned first Tracery key and all of its hosts alone', () => {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  core.setTextSize(100);
  core.setRideDevice('touch');
  const touch = tabletTouch(core, finger(9), null, null, core.layout().safe);
  toHand(core);
  until(core, () => core.ui().handMoment?.name === 'rest');
  const screen = core.screen(), state = core.state()!, facts = core.ui(), view = core.view(), flashing = core.flashing();
  const sibling = (m: string) => loadedLayout(screen.id, m, 'ipad', 100);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const ordinary = bound(screen.id, room.file, state, facts, true, room.sibling, view, flashing);
  const input: ReturnType<Parameters<typeof tablet>[1]['command']> = {
    touch, taps: new TapWatch(), rest: null, lastDevice: 'pointer', fingerLast: true, mixed: false };
  const given = { core, state, facts, view, flashing, room, page: null, frame: null, command: () => input };
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, n) => iconWidth(COMMITTED, p, n) };
  const proposed = { ...given, caption: { bind: bindHandCaption, options } };
  const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, core.layout(), 100, {}, core.saveStands(), f.elements]);
  const base = tablet(ordinary, given, keyOf)!, joined = tablet(ordinary, proposed, keyOf)!;
  expect(joined.key).toBe(base.key);
  expect(joined.laid).toEqual(base.laid);
  expect(platesOf(joined.laid.elements).map(p => p.lines[0]!.text_key)).toEqual(due);
  console.log('Tracery595', seen(core));
});

it('Rejects a switched surface and stale tablet without borrowing a displayed lesson', () => {
  const { core, draw, route, state, input } = earn(125);
  const off = draw(false);
  expect(tabletTouch(core, finger(12), off.picture, off.receipt, where(off.picture, middle))).toBeNull();
  const hidden = draw();
  route.submit(hidden.receipt, hidden.picture, { visible: () => false, render: p => p });
  expect(tabletTouch(core, finger(12), hidden.picture, hidden.receipt, where(hidden.picture, middle))).toBeNull();
  const interrupted = draw();
  route.submit(interrupted.receipt, interrupted.picture, { visible: () => true, render(p) { input.mixed = true; return p; } });
  input.mixed = false;
  expect(tabletTouch(core, finger(12), interrupted.picture, interrupted.receipt, where(interrupted.picture, middle))).toBeNull();
  const shot = draw();
  route.submit(shot.receipt, shot.picture, { visible: () => true, render(p) {
    expect(p).toBe(shot.picture);
    return off.picture;
  } });
  expect(tabletTouch(core, finger(13), shot.picture, shot.receipt, where(shot.picture, middle))).toBeNull();
  expect(core.act(middle)).toBe('input');
  until(core, () => state.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual([]);
  expect(picks(core)).toEqual([1]);
  console.log('Switched595', picks(core), seen(core));
});

it('Invalidates the earned replacement receipt on resize without spending or choosing', () => {
  const { core, draw, file, state, route } = earn(125);
  const fresh = draw(), win = core.window();
  const before = structuredClone([state.charges, state.build, state.run.overlay, core.replay()!.inputs]);
  route.submit(fresh.receipt, fresh.picture, { visible: () => true, render: p => p });
  expect(fresh.receipt.current(file, fresh.picture)).toBe(true);
  core.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(fresh.receipt.current(file, fresh.picture)).toBe(false);
  expect(tabletTouch(core, finger(14), fresh.picture, fresh.receipt, where(fresh.picture, middle))).toBeNull();
  expect([state.charges, state.build, state.run.overlay, core.replay()!.inputs]).toEqual(before);
  expect(seen(core)).toEqual([]);
  console.log('Resize595', picks(core), seen(core));
});

it('Shows New once per actual submitted replacement and uncovered neighbour through both tablet reads', () => {
  const displayed = [...cycle(100), ...cycle(125)];
  expect(displayed).toHaveLength(16);
  expect(displayed).toEqual(displayed.map(() => [1, 1, 1]));
});
