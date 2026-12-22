// Screen 15:899,907. Portico is detached on this trial. Kit availability
// and the visible surface are boundary inputs, not claims of a browser draw.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { handPortico } from '../../src/app/hand-portico';
import { underBanner } from '../../src/app/leave-banner';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { overRide } from '../../src/app/title-art';
import { STEER_GRID } from '../../src/sim/contract/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { layoutsOf, loadedLayout, loadLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const lessons = [FIRST_CARD, CARD_TOOLS];
const family = 'computer', pct = 125;
const reroll = 'run.card.tool_reroll';
const visible = { visible: () => true, render: (page: Composed) => page };
const fresh = () => createSaves({ door: memoryDoor() });
const partial = fresh(), cold = fresh(), complete = fresh();
type Profile = ReturnType<typeof fresh>;

beforeAll(async () => {
  await Promise.all([widths(), partial.open(), cold.open(), complete.open()]);
  for (const [id, moment] of layoutsOf(['level_up'], family, pct)) await loadLayout(id, moment, family, pct);
  for (const m of Object.values(HAND_MOMENTS)) for (const size of [handRoomPct(), pct]) {
    await loadLayout('teach_captions', m, family, size);
  }
  expect(COMMITTED_FAULTS).toEqual([]);
});

function hand(c: Core) {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
}

function until(c: Core, done: () => boolean) {
  let left = handLimit();
  while (!done() && left > 0) { c.step(); left--; }
  expect(done()).toBe(true);
}

function settled(c: Core) {
  until(c, () => !!hand(c) && !c.state()!.run.frozen && !c.state()!.run.pause
    && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom);
}

function stored(c: Core, profile: Profile, want: string[]) {
  const ours = (key: string) => lessons.includes(key);
  expect(profile.account().first_ride.filter(ours)).toEqual(want);
  expect(c.ui().lessonsSeen?.filter(ours)).toEqual(want);
}

function lit(page: Composed, key: string) {
  return page.items.filter(item => item.kind === 'text' && item.alpha > 0 && item.color.alpha > 0
    && item.text.replace(/\s+/g, ' ').trim() === words(key));
}

// Rebind each time. Never promote an unready picture or reuse a tagged host.
function picture(core: Core, want: string[], route: 'carried' | 'cold' | 'portico' = 'portico') {
  const state = core.state()!, ui = core.ui(), screen = core.screen(), layout = core.layout();
  const get = (id: string, m: string) => loadedLayout(id, m, layout.family, core.store.textSizePct());
  const sibling = (m: string) => get(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const view = core.view(), flashing = core.flashing();
  const sources = () => JSON.stringify([room.file, state, ui, layout, Object.values(HAND_MOMENTS).map(m =>
    [get('teach_captions', m), loadedLayout('teach_captions', m, family, handRoomPct())])]);
  const before = sources();
  const bare = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
  const carried = overRide(underBanner(screen.id, core.saveStands(), bare, get)!);
  const original = JSON.stringify(carried);
  const options: ComposeOptions = {
    overScene: true, words, nameOf, deviceScale: core.window().deviceScale, scroll: {}, shut: core.shut,
    cut: part => COMMITTED.parts[part] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h),
  };
  const laid = route === 'carried' ? carried : handPortico({
    core, screen, room, carried, state, ui, layout, view, flashing, contact: null, options,
  });
  expect(JSON.stringify(carried) === original).toBe(true);
  const prior = compose(carried, layout, options);
  const key = JSON.stringify([screen, false, layout, pct, options.scroll, core.saveStands(), laid.elements]);
  expect(key.includes('carried hand lesson/')).toBe(false);
  const seal = core.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  expect(page.controls).toEqual(prior.controls);
  expect(page.controls.filter(t => t.id.startsWith('card:'))).toHaveLength(3);
  expect(lessons.flatMap(k => lit(page, k).map(() => k))).toEqual(want);
  for (const item of page.items) if (item.kind !== 'text' && item.piece?.part === 'plate.lesson') {
    expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
  }
  const frame = route === 'cold' ? undefined : seal?.(page);
  expect(sources() === before).toBe(true);
  if (route !== 'cold' && want.length) expect(frame?.current(room.file, page)).toBe(true);
  return { frame, page, file: room.file, key };
}

function close(c: Core, saves: Profile, before: string[], after: string[]) {
  const number = hand(c)!.handNo;
  stored(c, saves, before);
  expect(c.act('card:0')).toBe('input');
  until(c, () => {
    if (hand(c)?.handNo !== number) return true;
    stored(c, saves, before);
    return false;
  });
  expect(c.state()!.run.end).toBeNull();
  stored(c, saves, after);
}

// Steer to actual drops, not a queued hand, checkpoint or edited XP.
function earn(c: Core) {
  let steps = 0;
  until(c, () => {
    if (hand(c) || c.state()!.run.end) return true;
    const { rider, field } = c.state()!;
    let nearest = Infinity, x = 0, y = 0;
    for (const { pos } of field.gems) {
      const dx = pos.x - rider.pos.x, dy = pos.y - rider.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < nearest) { nearest = d; x = dx / d; y = dy / d; }
    }
    c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    steps++;
    return false;
  });
  c.steer(0, 0);
  expect(steps).toBeGreaterThan(0);
  expect(hand(c)?.handNo).toBe(FIRST + 1);
  settled(c);
  return steps;
}

function cross(saves: Profile, first: 'carried' | 'cold') {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, saves });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: true });
  c.setRideDevice('keys');
  toHand(c);
  settled(c);
  stored(c, saves, []);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(lessons);
  const opening = picture(c, first === 'carried' ? [FIRST_CARD] : lessons, first);
  if (first === 'carried') opening.frame!.submit(opening.page, visible);
  else expect(opening.frame).toBeUndefined();
  const old = picture(c, lessons);
  const original = structuredClone(hand(c)!), charges = structuredClone(c.state()!.charges);
  expect(original.handNo).toBe(FIRST);
  expect(old.page.controls.find(t => t.id === reroll)?.enabled).toBe(true);
  old.frame!.submit(old.page, {
    ...visible,
    render(page) {
      expect(page).toBe(old.page);
      expect(c.act(reroll)).toBe('input');
      c.step();
      expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'reroll', before: original.cards });
      expect(old.frame!.current(old.file, page)).toBe(false);
      return page;
    },
  });
  expect(hand(c)).toMatchObject({ handNo: FIRST, op: original.op + 1 });
  expect(hand(c)!.cards).not.toEqual(original.cards);
  const spent = { ...charges, reroll: charges.reroll - 1 };
  expect(c.state()!.charges).toEqual(spent);
  settled(c);
  expect(old.frame!.current(old.file, old.page)).toBe(false);
  old.frame!.submit(old.page, visible);
  const deal = picture(c, lessons);
  expect(deal.key).not.toBe(old.key);
  const target = deal.page.controls.find(t => t.id === reroll)!;
  c.handFocus(target);
  const focus = picture(c, lessons);
  expect(lit(focus.page, 'run.card.help_reroll')).toHaveLength(1);
  expect(focus.page.controls).toEqual(deal.page.controls);
  expect(c.state()!.charges).toEqual(spent);
  stored(c, saves, []);
  return { c, focus, spent };
}

function finish(c: Core, saves: Profile, kept: string[]) {
  const faces = captureHandFaces(c.state()!).map(f => [f.card.item, f.card.rank, f.badges, f.partners, f.mount?.id]);
  close(c, saves, [], kept);
  const steps = earn(c);
  stored(c, saves, kept);
  const due = kept.includes(CARD_TOOLS) ? [] : [CARD_TOOLS];
  expect(firstHandLesson(c.state()!, c.ui())?.keys ?? []).toEqual(due);
  const next = picture(c, due);
  if (due.length) next.frame!.submit(next.page, visible);
  else expect(next.frame).toBeUndefined();
  close(c, saves, kept, [...kept, ...due]);
  const actions = c.replay()!.inputs.filter(i => i.type === 'reroll' || i.type === 'pick').map(i => i.type);
  expect(actions).toEqual(['reroll', 'pick', 'pick']);
  console.log('Writ', JSON.stringify({ faces, kept, steps, due, actions }));
}

it('A visible first line survives Reroll but inspecting the fresh charge help leaves it due on the next earned hand', () => {
  const { c } = cross(partial, 'carried');
  finish(c, partial, [FIRST_CARD]);
});

it('An unready opening and a Reroll interrupted by relayout store neither sentence before the next earned hand', () => {
  const { c, focus, spent } = cross(cold, 'cold');
  const layout = c.layout();
  focus.frame!.submit(focus.page, { ...visible, render(page) { c.setWindow(windowOf('wide')); return page; } });
  until(c, () => c.layout() !== layout && !c.state()!.run.frozen);
  settled(c);
  expect(focus.frame!.current(focus.file, focus.page)).toBe(false);
  focus.frame!.submit(focus.page, visible);
  expect(c.state()!.charges).toEqual(spent);
  finish(c, cold, []);
});

it('Only the fresh visible return after Reroll and controller recovery completes both lessons on the closing step', () => {
  const { c, focus, spent } = cross(complete, 'carried');
  focus.frame!.submit(focus.page, { ...visible, render(page) { c.setControllerLost(true); return page; } });
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  c.steer(0, 0);
  settled(c);
  expect(focus.frame!.current(focus.file, focus.page)).toBe(false);
  focus.frame!.submit(focus.page, visible);
  const current = picture(c, lessons);
  current.frame!.submit(current.page, visible);
  expect(c.state()!.charges).toEqual(spent);
  finish(c, complete, lessons);
});
