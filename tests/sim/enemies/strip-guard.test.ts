// The crowd's guard under the top HUD strip (the manager's BUILD-44, 3, by the lead's mail of Dec 4, 2026,
// 3:35 AM MT: "the crowd's guard first"). game-plan/ENEMIES-behaviours.md l.37: "Attack attempts blocked by
// walls, obscured by UI, or denied room do not enter wind-up." And l.38 of the body that is refused:
// "Waiting bodies continue to reposition".
// The strip is the window's own (work/CAMERA.md: `state.view.base.hudTop`, its height at 1.00x, times the zoom
// on the ground, under the view's top line; up is the lesser y). Every number of the game is the data's by
// its name; the places are the test's own geometry, made of the card's range and the body's radius.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hudOverGround, setViewBase } from '../../../src/sim/contract/index';
import type { Enemy, HudRect } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import type { Laid } from '../../../src/sim/enemies/frame';
import { hostOf } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { bodiesOf, cardOf, first, hazardsOf, isLane, makeBed, nearOf } from './driver';
import type { Bed } from './driver';

const HOOK = cardOf('Hook');

/** The Hook's regular body straight above the rider (the lesser y), in range of its card, held where it stands (a root is a slow of nought). */
function above(bed: Bed): Enemy {
  const b = bodiesOf(bed).find((x) => x.form === 'regular' && !isLane(HOOK))!;
  const rider = bed.state.rider.pos;
  const e = bed.put(b.body, 'regular', { x: rider.x, y: rider.y - nearOf(HOOK) });
  e.slowMult = 0;
  return e;
}

/** The strip laid so that its lower line stands `over` L below the top of the body's box (less than nought: clear above it). */
function strip(bed: Bed, e: Enemy, over: number): number {
  const v = bed.state.view;
  const line = e.pos.y - e.radius + over;
  const hudTop = (line - (v.y - v.h / 2)) / v.zoom;
  expect(hudTop, 'the strip has a height').toBeGreaterThan(0);
  expect(hudTop, 'the strip ends above the rider').toBeLessThan(v.base.h / 2);
  setViewBase(bed.state, v.base.w, v.base.h, hudTop);
  return hudTop;
}

/** The grace and the card's tell: long enough for a body in range to begin and to show its tell. */
const watchOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(first(HOOK, 'Tell', 's'));

/** The first tick, counted from now, on which the body is in a tell; -1 for none inside the watch. */
function begins(bed: Bed, e: Enemy, watch: number): number {
  for (let i = 0; i < watch; i++) {
    bed.step();
    if (e.act?.state === 'tell') return i;
  }
  return -1;
}

describe('the crowd\'s guard: an attack under the top HUD strip does not enter wind-up (l.37)', () => {
  it('a body in range of its card, its grace over, with a part of its box under the strip: no tell and no mark for as long as it stands there; the strip gone, it begins on the next tick', () => {
    const bed = makeBed();
    const e = above(bed);
    // The strip's lower line through the body's middle: half of its box is under the strip.
    strip(bed, e, e.radius);
    const watch = watchOf(bed);
    expect(begins(bed, e, watch + watch)).toBe(-1);
    expect(hazardsOf(bed, e)).toEqual([]);
    expect(e.gone).toBe(false);
    expect(e.onScreenTick, 'it is on the screen: the grace has run').toBeGreaterThanOrEqual(0);
    // The window with no strip: nothing lies over the body.
    const v = bed.state.view;
    setViewBase(bed.state, v.base.w, v.base.h, 0);
    expect(begins(bed, e, watch)).toBe(0);
  });

  it('the controls: with no strip, and with a strip whose line stands a body\'s radius above its box, the same body begins on the tick its grace ends', () => {
    const plain = makeBed();
    const a = above(plain);
    expect(plain.state.view.base.hudTop).toBe(0);
    const at = begins(plain, a, watchOf(plain));
    expect(at).toBeGreaterThanOrEqual(0);

    const clear = makeBed();
    const b = above(clear);
    strip(clear, b, -b.radius);
    expect(begins(clear, b, watchOf(clear))).toBe(at);
  });
});

// The hands' cards (the manager's BUILD-44, 3: "then the hands' cards without the Rally"; BUILD-44, 1: "A
// support cast is no attack attempt", so a card that lays no shape that hurts is not bound). Every hand asks
// the module's `Host.place` on the tick a card would begin, with the shapes the card would lay that hurt.
const SNAP = 'Shell Snap, Splitter';

/** A Splitter of a fight (a hand's body) straight above the rider, in range of its Snap, held where it stands. */
function snapper(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA4', 'Sand Wraith'), 'helper', { x: rider.x, y: rider.y - num(SNAP, 'range_L') / 2 });
  e.slowMult = 0;
  return e;
}

/** The whole of the grace and of the Snap: long enough for the hand to begin it. */
const snapWatch = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s') + num(SNAP, 'tell_s') + num(SNAP, 'strike_s') + num(SNAP, 'recovery_s')) + 1;

const told = (bed: Bed, e: Enemy): boolean => e.act?.state === 'tell' || hazardsOf(bed, e).length > 0;

describe('the hands\' guard: a hand\'s card that would hurt does not begin under the top HUD strip (l.37)', () => {
  it('Host.place: a part of the body\'s box under the strip and a shape that hurts to lay: refused, no place taken and no claim noted; a card that lays none (a support cast) and a body clear of the strip are not bound', () => {
    const bed = makeBed();
    const e = snapper(bed);
    strip(bed, e, e.radius);
    const host = hostOf(bed.state, bed.ctx);
    // A shape that hurts, where the body stands and off the rider: for one tick, a tell's length from now.
    const from = bed.state.clock.tick + bed.ctx.ticks(num(SNAP, 'tell_s'));
    const hurts: Laid[] = [{ shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, from, to: from + 1 }];
    expect(host.place!(e, () => hurts)).toBe(false);
    expect(e.ai['place']).toBeUndefined();
    expect(e.ai['ask']).toBeUndefined();
    // Clear of the strip: the place is the body's.
    const clear = makeBed();
    const c = snapper(clear);
    strip(clear, c, -c.radius);
    expect(hostOf(clear.state, clear.ctx).place!(c, () => hurts)).toBe(true);
    // Under the strip with nothing that hurts to lay (the Shield-Wall Rally's way, ENEMIES-elites.md l.45
    // "zero direct damage"), and with no shapes said at all (the Banner's call): not bound.
    expect(host.place!(e, () => [])).toBe(true);
    const bare = makeBed();
    const b = snapper(bare);
    strip(bare, b, b.radius);
    expect(hostOf(bare.state, bare.ctx).place!(b)).toBe(true);
  });

  it('Host.clear, for a start by a body that still holds its place (the elites\' hand asks it there): under the strip with a shape that hurts, no; with none, or clear of the strip, yes; and the place stays the body\'s', () => {
    const bed = makeBed();
    const e = snapper(bed);
    strip(bed, e, -e.radius);
    const host = hostOf(bed.state, bed.ctx);
    const from = bed.state.clock.tick + bed.ctx.ticks(num(SNAP, 'tell_s'));
    const hurts: Laid[] = [{ shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, from, to: from + 1 }];
    expect(host.place!(e, () => hurts)).toBe(true);
    const held = e.ai['place'];
    expect(held).not.toBeUndefined();
    expect(host.clear!(e, hurts), 'clear of the strip').toBe(true);
    // The strip now over the half of its box: `place`, asked again by a body that holds one, is true and
    // changes nothing (frame.ts, `place`); the HUD's guard alone says no.
    strip(bed, e, e.radius);
    expect(host.place!(e, () => hurts)).toBe(true);
    expect(host.clear!(e, hurts), 'under the strip, a shape that hurts').toBe(false);
    expect(host.clear!(e, []), 'under the strip, nothing that hurts').toBe(true);
    expect(e.ai['place']).toBe(held);
    expect(e.ai['ask']).toBeUndefined();
  });

  it('a hand\'s body in the real module (the Splitter\'s Shell Snap): under the strip it tells nothing for the whole of its grace and its card; the strip gone, it tells', () => {
    const bed = makeBed();
    const e = snapper(bed);
    strip(bed, e, e.radius);
    let hit = false;
    bed.step(snapWatch(bed), () => { hit = hit || told(bed, e); });
    expect(hit).toBe(false);
    expect(e.gone).toBe(false);
    const v = bed.state.view;
    setViewBase(bed.state, v.base.w, v.base.h, 0);
    bed.step(snapWatch(bed), () => { hit = hit || told(bed, e); });
    expect(hit).toBe(true);
  });
});

// The HUD's parts over the field (R82: the contract's `hudOverGround(state)`, the rectangles on the ground
// now; the manager's BUILD-44, 2 and the lead's mail of Dec 4, 2026, 3:35 AM MT: "your guard reads"). The
// guard takes every member and reads no name; the strip stays `base.hudTop`'s.

/** One part of the HUD laid in the window so that it lies `into` L into the body's box from the box's corner `side` (-1 its left, 1 its right), and as tall and as wide as the box. */
function part(bed: Bed, e: Enemy, name: string, side: -1 | 1, into: number): HudRect {
  const v = bed.state.view;
  const size = e.radius + e.radius;
  const x = side < 0 ? e.pos.x - e.radius - size + into : e.pos.x + e.radius - into;
  const y = e.pos.y - e.radius;
  return { part: name, x: (x - (v.x - v.w / 2)) / v.zoom, y: (y - (v.y - v.h / 2)) / v.zoom, w: size / v.zoom, h: size / v.zoom };
}

/** The window with no strip and these parts over the field. */
function over(bed: Bed, parts: HudRect[]): void {
  const v = bed.state.view;
  setViewBase(bed.state, v.base.w, v.base.h, 0, parts);
  expect(hudOverGround(bed.state).length).toBe(parts.length);
}

describe('the guard under the HUD\'s parts over the field (R82, hudOverGround; l.37)', () => {
  it('the crowd\'s: a body with a part of its box under any rectangle the contract hands begins no card, whatever the part\'s name; the rectangle gone, it begins on the next tick', () => {
    for (const name of ['relics', 'weapons', 'a part named later']) {
      for (const side of [-1, 1] as const) {
        const bed = makeBed();
        const e = above(bed);
        over(bed, [part(bed, e, name, side, e.radius)]);
        const watch = watchOf(bed);
        expect(begins(bed, e, watch + watch), `${name}, side ${side}`).toBe(-1);
        expect(hazardsOf(bed, e)).toEqual([]);
        expect(e.gone).toBe(false);
        over(bed, []);
        expect(begins(bed, e, watch), `${name}, side ${side}, the part gone`).toBe(0);
      }
    }
  });

  it('the control: rectangles that lie beside the body\'s box and not over it (one a body\'s radius off each side) bind nothing: it begins on the tick a body with no HUD begins', () => {
    const plain = makeBed();
    const a = above(plain);
    const at = begins(plain, a, watchOf(plain));
    expect(at).toBeGreaterThanOrEqual(0);
    const bed = makeBed();
    const e = above(bed);
    over(bed, [part(bed, e, 'relics', -1, -e.radius), part(bed, e, 'weapons', 1, -e.radius)]);
    expect(begins(bed, e, watchOf(bed))).toBe(at);
  });

  it('the hands\': Host.place refuses a card that would hurt under a rectangle, and Host.clear says no to a body that holds its place there; a card that lays nothing that hurts is not bound', () => {
    const bed = makeBed();
    const e = snapper(bed);
    const host = hostOf(bed.state, bed.ctx);
    const from = bed.state.clock.tick + bed.ctx.ticks(num(SNAP, 'tell_s'));
    const hurts: Laid[] = [{ shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, from, to: from + 1 }];
    over(bed, [part(bed, e, 'relics', 1, e.radius)]);
    expect(host.place!(e, () => hurts)).toBe(false);
    expect(e.ai['place']).toBeUndefined();
    expect(host.place!(e, () => [])).toBe(true);
    expect(host.clear!(e, hurts)).toBe(false);
    expect(host.clear!(e, [])).toBe(true);
    over(bed, []);
    expect(host.clear!(e, hurts)).toBe(true);
  });

  it('the control of height (O4160): a rectangle over the whole width of the body\'s box that lies above it, and one that lies below it (each a body\'s radius off), binds nothing: it begins on the tick a body with no HUD begins', () => {
    const plain = makeBed();
    const a = above(plain);
    const at = begins(plain, a, watchOf(plain));
    expect(at).toBeGreaterThanOrEqual(0);
    /** One part as wide and as tall as the box, over its whole width, its near line `off` L from the box: above it (side -1, the lesser y) or below it (side 1). */
    const beyond = (bed: Bed, e: Enemy, name: string, side: -1 | 1, off: number): HudRect => {
      const v = bed.state.view;
      const size = e.radius + e.radius;
      const x = e.pos.x - e.radius;
      const y = side < 0 ? e.pos.y - e.radius - off - size : e.pos.y + e.radius + off;
      return { part: name, x: (x - (v.x - v.w / 2)) / v.zoom, y: (y - (v.y - v.h / 2)) / v.zoom, w: size / v.zoom, h: size / v.zoom };
    };
    const up = makeBed();
    const e = above(up);
    over(up, [beyond(up, e, 'relics', -1, e.radius)]);
    expect(begins(up, e, watchOf(up)), 'a part above the box').toBe(at);
    const down = makeBed();
    const f = above(down);
    over(down, [beyond(down, f, 'weapons', 1, f.radius)]);
    expect(begins(down, f, watchOf(down)), 'a part below the box').toBe(at);
  });
});
