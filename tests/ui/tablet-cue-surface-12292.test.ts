// Real earned tablet hand and submission owners; only the drawing surface
// and touch events are modeled. No render or visibility call on hit refresh.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { filigree } from '../../src/app/hand-filigree';
import type { HandFrame } from '../../src/app/hand-submit';
import { tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const finger = (pointerId: number) => ({ pointerId, pointerType: 'touch', isPrimary: true });
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const family = 'ipad', pct = 150;
beforeAll(async () => {
  await widths();
  for (const size of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, family, size);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
});

function opening(fitted: boolean, eligible: boolean) {
  const window = eligible ? { name: null, width: 1024, height: 768, deviceScale: 1, touch: true,
    insets: { top: 0, right: 0, bottom: 0, left: 0 } } : windowOf(family);
  const core = createCore({ seed: SEED + 2, window, handMoment: true });
  core.setTextSize(pct);
  const title = composed(core), ride = title.controls.find(c => c.id === 'menu.title.ride')!;
  const at = centre(ride.hit);
  expect(core.pressed(at)).toBe(true);
  core.setRideDevice('touch');
  const touch = tabletTouch(core, finger(1), title, null, at);
  expect(touch).not.toBeNull();
  core.act(ride.id);
  stepTo(core, HAND_STANDARD.id);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw Error('Missing earned deal');
  for (let i = 0; i < handLimit() && (state.run.frozen || state.run.gateTick < hand.inputFrom ||
    core.ui().handMoment?.name !== 'rest'); i++) core.step();
  const facts = core.ui(), screen = core.screen(), lay = core.layout(), view = core.view(), flashing = core.flashing();
  expect([lay.family, lay.widthPx, lay.heightPx, lay.pxPerUnit, core.window().deviceScale])
    .toEqual(eligible ? [family, 1024, 768, 1, 1] : [family, 2048, 1536, 2, 2]);
  expect([facts.handOpen, facts.handMoment?.name, facts.lesson?.device]).toEqual([0, 'rest', 'touch']);
  const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
  const room = roomUnderBanner(screen.id, get(screen.id, HAND_STANDARD.moment)!, screen.moment,
    core.banner(), m => get(screen.id, m));
  const ordinary = overRide(underBanner(screen.id, core.saveStands(),
    bound(screen.id, room.file, state, facts, true, room.sibling, view, flashing), get)!);
  const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: id => !!COMMITTED.parts[id], well: (id, r) => wellOf(COMMITTED, id, r),
    iconWidth: (id, h) => iconWidth(COMMITTED, id, h) };
  const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(), f.elements]);
  // Without the title touch witness the owner must leave the ordinary page alone.
  const input: ReturnType<Parameters<typeof filigree>[1]['command']> = { lastDevice: 'pointer', fingerLast: true,
    mixed: false, rest: null, taps: new TapWatch(), touch: fitted ? touch : null };
  const live: { frame: HandFrame | null; page: Composed | null; stale: boolean; input: typeof input } =
    { frame: null, page: null, stale: false, input };
  const route = tabletRoute(core, () => live);
  const choice = filigree(ordinary, { core, state, facts, room, view, flashing, command: () => input,
    page: null, frame: null }, keyOf, options);
  expect(!!choice.fitted).toBe(fitted);
  const file = choice.fitted?.laid ?? choice.ordinary;
  const seal = choice.fitted?.seal ?? core.prepareHand(room.file, file);
  const page = compose(file, lay, options), frame = seal?.(page);
  if (!frame || !frame.current(room.file, page)) throw Error('Missing current opening');
  live.page = page;
  live.frame = frame;
  const row = page.controls.find(c => c.id === 'card:0' && c.name !== PANE && c.enabled && !c.unseen)!;
  return { core, route, live, frame, page, point: centre(row.hit) };
}

// The reference tablet at double density cannot supply a native selector cue.
for (const density of ['eligible DPR1', 'ineligible DPR2']) for (const owner of ['ordinary', 'fitted']) {
  it.each(['visible', 'lost', 'late hidden', 'stale'])(density + ' tablet ' + owner + ': %s', fault => {
    const fitted = owner === 'fitted', eligible = density === 'eligible DPR1';
    const { core, route, live, frame, page, point } = opening(fitted, eligible);
    let visible = true;
    const events: (boolean | string)[] = [];
    route.submit(frame, page, {
      visible() { events.push(visible); return visible; },
      render(p) {
        expect(p).toBe(page);
        events.push('render');
        visible = fault !== 'lost';
        return p;
      },
    });
    expect(events).toEqual([true, 'render', fault !== 'lost']);
    events.length = 0;
    visible = fault !== 'late hidden';
    live.stale = fault === 'stale';
    expect(core.pressed(point)).toBe(true);
    const gate = route.down(finger(7), point);
    // A lost render leaves no witness, even once visible again. A stale
    // mount short-circuits the cue; the fitted input gate checks separately.
    const cue = !eligible || fault === 'lost' || live.stale ? [] : [visible];
    const landing = fitted && fault !== 'lost' ? [visible] : [];
    expect(events).toEqual([...cue, ...landing]);
    if (!fitted) expect(gate).toBeUndefined();
    else if (fault === 'visible') expect(typeof gate).toBe('function');
    else expect(gate).toBeNull();
    expect(core.replay()!.inputs.some(i => i.type === 'pick')).toBe(false);
  });
}
