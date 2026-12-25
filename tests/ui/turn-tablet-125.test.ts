// 037:6–7. A portrait tablet gets the upright file but not the unscaled
// phone's fitted surface. Exercise the ordinary presenter that remains.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit } from '../app/helpers';

const family = 'upright_phone', pct = 125;
const portrait = { name: null, width: 768, height: 1024, deviceScale: 1, touch: true,
  insets: { top: 0, right: 0, bottom: 0, left: 0 } };
const landscape = { ...portrait, width: portrait.height, height: portrait.width };
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const inside = (r: Rect, outer: Rect) => r.x >= outer.x && r.y >= outer.y
  && right(r) <= right(outer) && foot(r) <= foot(outer);
const overlaps = (r: Rect, b: Rect) => r.x < right(b) && b.x < right(r) && r.y < foot(b) && b.y < foot(r);
const held = (id: string, moment: string) => loadedLayout(id, moment, family, pct);

beforeAll(async () => {
  await widths();
  for (const shape of [family, 'ipad'] as const) {
    await loadLayout('hud', 'hud_wave', shape, pct);
    await loadLayout('level_up', 'hand_standard', shape, pct);
    for (const moment of Object.values(HAND_MOMENTS)) await loadLayout(screens[0], moment, shape, pct);
  }
});

function advance(c: Core, ready: () => boolean, pursue = false) {
  const limit = handLimit();
  for (let i = 0; i < limit && !ready(); i++) {
    if (pursue) {
      const { field, rider } = c.state()!;
      let best = Infinity, x = 0, y = 0;
      for (const gem of field.gems) {
        const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < best) { best = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (pursue) c.steer(0, 0);
  expect(ready(), c.screen().id).toBe(true);
}

function settle(c: Core, n: number) {
  if (n === 2) advance(c, () => {
    const h = c.state()!.run.overlay;
    return h?.kind === 'hand' && h.handNo === 2;
  }, true);
  advance(c, () => {
    const state = c.state()!, h = state.run.overlay;
    return c.screen().id === 'level_up' && h?.kind === 'hand' && h.handNo === n
      && c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom;
  });
}

function ride(win: typeof portrait) {
  const c = createCore({ seed: 20261202, window: win, handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  settle(c, 1);
  return c;
}

function picture(c: Core) {
  const state = c.state()!, { id, moment } = c.screen(), ui = c.ui();
  const sibling = (m: string) => held(id, m);
  const file = sibling(formMoment(id, moment!, family, pct))!;
  const room = roomUnderBanner(id, file, moment, c.banner(), sibling);
  const stock: LayoutFile[] = [];
  const projected = bound(id, room.file, state, ui, true, room.sibling, c.view(), c.flashing(),
    'presenter', false, page => stock.push(page));
  const laid = overRide(underBanner(id, c.saveStands(), projected, held)!);
  const prepare = c.prepareHand(room.file, laid);
  const page = compose(laid, c.layout(), { overScene: true, words, nameOf, deviceScale: 1, shut: c.shut,
    cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, s) => iconWidth(COMMITTED, p, s) });
  prepare?.(page)?.submit(page, { visible: () => true, render: p => p });
  expect(stock.length).toBe(1);
  return { page, projected, stock: stock[0]! };
}

function inspect(c: Core) {
  const { page, projected, stock } = picture(c), lay = c.layout(), state = c.state()!;
  expect(lay.family).toBe(family);
  expect(lay.scale).toBeGreaterThan(1);
  const targets = page.controls.filter(t => !t.unseen && (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_')));
  const tools = ['reroll', 'hold', 'banish', 'skip'].map(t => 'run.card.tool_' + t);
  expect(targets.map(t => t.id).sort()).toEqual(['card:0', 'card:1', 'card:2', ...tools].sort());
  for (const t of targets) {
    expect(inside(t.hit, lay.safe) && !targets.some(other => other !== t && overlaps(t.hit, other.hit)), t.id).toBe(true);
  }
  const elements = projected.elements;
  const badges = (f: LayoutFile) => f.elements.filter(e => e.kind === 'tool');
  expect(badges(projected)).toEqual(badges(stock));
  const captions = (f: LayoutFile) => f.elements.filter(e => e.part === 'plate.lesson').map(e => e.children);
  expect(captions(projected)).toEqual(captions(stock));
  const slots = page.items.flatMap(i => i.kind === 'rect' && i.piece?.part === 'slot.hud' && i.alpha > 0 && !i.clip ? [i.rect] : []);
  const shade = elements.findIndex(e => e.dim === 'play');
  const back = elements.slice(0, shade).filter(e => !e.hidden && e.pin);
  const kills = back.filter(e => e.name === 'kills').map(e => e.vars?.kills);
  const result = { slots: slots.length, kills };
  // Keep both hands observable in a failed run. On a restored strip, check
  // actual paint at HUD homes, not merely the count of source elements.
  if (slots.length === 12) {
    expect(back.find(e => e.name === 'level')?.vars?.run_level).toBe(state.xp.level);
    expect(back.find(e => e.name === 'health')?.vars?.hp).toBe(String(Math.max(1, Math.floor(state.rider.hp))));
    expect(back.find(e => e.name === 'gold')?.vars?.gold).toBe(String(Math.floor(state.gold.collected)));
    expect(back.some(e => e.name === 'Pause')).toBe(true);
    expect(back.some(e => e.text_key === 'run.hud.clock')).toBe(false);
    const front = elements.slice(shade + 1).filter(e => e.part === 'slot.hud' && !e.hidden);
    expect(front).toHaveLength(12);
    const panel = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'panel.frame')!;
    const protectedBoxes = page.items.flatMap(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson' ? [i.rect] : []);
    for (const kind of ['weapon', 'relic']) for (let i = 0; i < 6; i++) {
      const name = kind + ' slot ' + (i + 1);
      const box = held('hud', 'hud_wave')!.elements.find(e => e.name === name)!.box!;
      const home = pinnedRect(lay, { x: box[0]!, y: box[1]!, width: box[2]!, height: box[3]! }, 'top_left');
      expect(slots, name).toContainEqual(home);
      expect(inside(home, lay.safe) && foot(home) < panel.rect.y).toBe(true);
      expect(targets.some(t => overlaps(t.hit, home)) || protectedBoxes.some(r => overlaps(r, home))).toBe(false);
      const item = (kind === 'weapon' ? state.build.weapons : state.build.relics)[i];
      const art = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.art && inside(v.rect, home) ? [v.art.address] : []);
      expect(art, name).toEqual(item ? [itemAddress(item.item)] : []);
    }
  }
  return { result, targets };
}

it.each(['cold', 'turned'])('portrait tablet at 125 percent: %s H1 and earned H2 keep lit gear and dim kills', how => {
  const c = ride(how === 'turned' ? landscape : portrait);
  if (how === 'turned') {
    expect(c.layout().family).toBe('ipad');
    c.setWindow(portrait);
    advance(c, () => c.screen().id === 'pause' && c.turnsLaid() > 0);
    expect(c.act('run.pause.resume')).not.toBe('none');
    settle(c, 1);
  }
  const wanted = () => ({ slots: 12, kills: [String(c.state()!.stats.kills)] });
  const h1 = inspect(c), first = wanted();
  const reroll = h1.targets.find(t => t.id === 'run.card.tool_reroll')!;
  expect(reroll.enabled).toBe(true);
  expect(c.handRest(reroll)).toBe(true);
  c.handRested(2);
  expect(c.ui().handDetail).toBeTruthy();
  const reading = picture(c);
  expect(reading.projected === reading.stock).toBe(true);
  expect(c.handLift()).toBe('read');
  const card = picture(c).page.controls.find(t => t.id === 'card:0' && t.enabled && !t.unseen)!;
  expect(c.handRest(card)).toBe(true);
  expect(c.handLift()).toBe('tap');
  expect(c.act(card.id)).toBe('input');
  settle(c, 2);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
  const h2 = inspect(c);
  expect([h1.result, h2.result], 'HUD after the deal settles').toEqual([first, wanted()]);
});

it('a smaller non-reference phone keeps its ordinary presenter', () => {
  const c = ride({ ...portrait, width: 390, height: 844 });
  expect(c.state()!.meta.capRow.name).toBe('phone');
  const { projected, stock } = picture(c);
  expect(projected === stock).toBe(true);
});
