// The ordinary first hand, from the stock held file through compose to the effect
// lists. This checks geometry and spark origins, not pixels or a GPU submission.
import '../ui/fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { handShowFrame } from '../../src/app/hand-show';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { settingNumber, settingNumbers } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { iconWidth } from '../../src/ui/beside';
import { bound } from '../../src/ui/bound';
import { compose } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { levelUpSparks } from '../../src/world/effects/levelup';
import { handLimit, SEED, stepTo } from './helpers';

if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
const { Container } = await import('pixi.js');
const { levelUpShow, levelUpShown } = await import('../../src/app/level-up-show');
const layers = () => ({ ring: new Container(), behindPip: new Container(), behindWords: new Container(), overWords: new Container() });

const family = 'sideways_phone', pct = 150, reference = 393;
const right = (b: Rect) => b.x + b.width, foot = (b: Rect) => b.y + b.height;
const cx = (b: Rect) => b.x + b.width / 2, cy = (b: Rect) => b.y + b.height / 2;
const rect = ([x, y, width, height]: number[]): Rect => ({ x: x!, y: y!, width: width!, height: height! });

function picture(c: Core) {
  const state = c.state()!, ui = c.ui(), moment = ui.handMoment!, window = c.layout();
  const sibling = (key: string) => loadedLayout(HAND_STANDARD.id, key, family, pct);
  const file = sibling(HAND_STANDARD.moment)!;
  const laid = bound(HAND_STANDARD.id, file, state, ui, !c.fixed(), sibling, c.view(), c.flashing());
  const page = compose(laid, window, { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  const frame = handShowFrame({ composed: page, state, moment, window, flashing: c.flashing(), reduceMotion: c.options().reduceMotion })!;
  const heading = page.depths!.find(d => d.name === HAND_DEPTHS.words && d.to > d.at)?.rect;
  expect(frame.words?.box).toEqual(heading);
  const rows = laid.elements.filter(e => e.role === 'row' && e.name.startsWith('card ')).map(e => {
    const box = blockRect(window, rect(e.box!));
    const badges = (e.children ?? []).filter(b => !b.hidden && b.name.startsWith('badge '));
    const rim = box.y + Math.min(0, ...badges.map(b => b.box![1]! * window.pxPerUnit));
    return { box, rim, visible: !e.hidden && (e.opacity ?? 1) > 0 };
  });
  expect(rows).toHaveLength(3);
  return { frame, heading, rows, moment };
}

async function entrance(height: number, motion: 'off' | 'on') {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const c = createCore({ seed: SEED, handMoment: true, saves, window: { name: null, width: 852, height,
    deviceScale: 1, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } } });
  c.setTextSize(pct);
  c.setReduceMotion(motion);
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  const hand = c.state()!.run.overlay!;
  expect(hand).toMatchObject({ kind: 'hand', handNo: 1, op: 1 });
  expect([c.layout().family, c.ui().lesson?.device, c.ui().handOpen]).toEqual([family, 'touch', 0]);
  const frames: ReturnType<typeof picture>[] = [];
  const limit = handLimit();
  while (c.ui().handMoment?.name === 'entrance' && frames.length < limit) {
    frames.push(picture(c));
    c.step();
  }
  const opening = motion === 'on' ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s';
  expect(frames).toHaveLength(ticksOf(settingNumber(opening)));
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(c.state()!.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  const { safe, block, pxPerUnit } = c.layout();
  const rest = picture(c);
  const top = Math.max(safe.y, block.y), bottom = Math.min(foot(safe), foot(block));
  const end = Math.min(right(safe), right(block));
  return { frames, rest, top, bottom, end, eps: 0.000005 * pxPerUnit };
}

type Ride = Awaited<ReturnType<typeof entrance>>;
let ordinary: Ride;
beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await formsOf().hold(family, pct, true);
  ordinary = await entrance(reference, 'off');
});

function checkFlight({ frames, rest, top, end, eps }: Ride, rounded: boolean) {
  const [start, peak, finish] = settingNumbers('level_up_heading_scales');
  expect([start, peak, finish]).toEqual([0.6, 1.08, 1]);
  const own = rest.heading!;
  const flight = frames.filter(f => f.heading);
  const first = flight[0]!, hit = flight.find(f => f.moment.stage.words!.fall === 0.5)!;
  expect(first.moment.stage.words!.fall).toBe(0);
  expect(flight.at(-1)!.moment.stage.words!.fall).toBe(1);
  const drop = cy(own) - cy(first.heading!);
  expect(drop).toBeGreaterThan(eps);
  const headroom = cy(own) - own.height * peak! / 2 - top;
  expect(headroom < 0).toBe(rounded);
  // The horizontal overhang must go inwards. The rounded block additionally
  // needs a small downward correction: infer its amplitude from the actual hit.
  const left = cx(own) + own.width * peak! / 2 - end;
  const down = cy(hit.heading!) - cy(own) + drop / 8;
  expect(left).toBeGreaterThan(0);
  if (rounded) {
    expect(down).toBeGreaterThanOrEqual(-headroom - eps);
    expect(down).toBeLessThan(-headroom + 0.02);
  } else {
    expect(Math.abs(down)).toBeLessThan(eps);
    // Maximal fixed start height: sample the continuous first leg, including
    // between schedule steps. A per-frame clamp or zero travel cannot pass.
    let room = Infinity;
    const subdivisions = 8192;
    for (let i = 0; i <= subdivisions; i++) {
      const t = i / (2 * subdivisions);
      const scale = peak! - (peak! - start!) * (1 - 2 * t) ** 3;
      room = Math.min(room, (cy(own) - top - own.height * scale / 2) / (1 - t) ** 3);
    }
    expect(Math.abs(drop - room)).toBeLessThan(eps);
  }
  const shifts: { growth: number; inward: number; t: number }[] = [];
  for (const { heading, moment } of flight) {
    const t = moment.stage.words!.fall, u = 2 * t - 1;
    const s = u <= 0 ? peak! + (peak! - start!) * u ** 3 : peak! - (peak! - finish!) * u ** 2 * (3 - 2 * u);
    const r = Math.max(0, (s - finish!) / (peak! - finish!));
    const pivot = r ** 2 * (2 - r);
    const b = heading!;
    expect(Math.abs(b.width - own.width * s)).toBeLessThan(eps);
    expect(Math.abs(b.height - own.height * s)).toBeLessThan(eps);
    const inward = cx(own) - cx(b), growth = (b.width - own.width) / 2;
    if (s <= finish!) expect(Math.abs(inward)).toBeLessThan(eps);
    else {
      shifts.push({ growth, inward, t });
      if (t === 0.5) expect(Math.abs(inward - left)).toBeLessThan(eps);
      else {
        // Start more gently than a straight slide, but move before the edge forces it.
        expect(inward).toBeGreaterThan(eps);
        expect(inward).toBeLessThan(left * r - eps);
        expect(right(b)).toBeLessThan(end - eps);
      }
    }
    expect(Math.abs(cy(b) - cy(own) + drop * (1 - t) ** 3 - down * pivot)).toBeLessThan(eps);
    expect(b.y).toBeGreaterThanOrEqual(top - eps);
    expect(right(b)).toBeLessThanOrEqual(end + eps);
  }
  // Interleave both legs by actual half-width gained. The centre must move
  // inward with growth, never jumping so far that the right edge retreats.
  expect(shifts.some(p => p.t < 0.5)).toBe(true);
  expect(shifts.some(p => p.t > 0.5)).toBe(true);
  let last = { growth: 0, inward: 0 };
  for (const p of shifts.sort((a, b) => a.growth - b.growth)) {
    const gain = p.growth - last.growth, move = p.inward - last.inward;
    if (gain < eps) expect(Math.abs(move)).toBeLessThan(eps);
    else {
      expect(move).toBeGreaterThan(eps);
      expect(move).toBeLessThan(gain + eps);
    }
    last = p;
  }
}

it('keeps the full eased title flight within its room without stopping against an edge', () => checkFlight(ordinary, false));
it('keeps a smooth flight when rounding puts the top of the block above safe', async () => {
  checkFlight(await entrance(376, 'off'), true);
});

it('lifts each visible row from one fixed distance clear of the next badges or the foot', () => {
  const { frames, rest, bottom, eps } = ordinary;
  rest.rows.forEach(({ box }, index) => {
    const next = rest.rows[index + 1];
    if (next) expect(next.rim).toBeLessThan(next.box.y);
    const edge = next?.rim ?? bottom;
    const travel = Math.min(box.height / 4, edge - foot(box));
    expect(travel).toBeGreaterThan(eps);
    const moving = frames.filter(f => f.rows[index]!.visible && f.moment.parts.cards[index]!.rise < 1);
    expect(moving.length).toBeGreaterThan(1);
    for (const f of moving) {
      const b = f.rows[index]!.box;
      const rise = f.moment.parts.cards[index]!.rise;
      expect(Math.abs(b.y - box.y - travel * (1 - rise) ** 3)).toBeLessThan(eps);
      expect(foot(b)).toBeLessThanOrEqual(edge + eps);
    }
  });
});

it('strikes sparks at the actual eased peak, even if the first paint skips to mid-flight', () => {
  const active = ordinary.frames.filter(f => f.moment.parts.sparks !== null);
  const hit = active[0]!, late = active[Math.floor(active.length / 2)]!;
  expect(hit.moment.parts.sparks!.share).toBe(0);
  expect(hit.moment.stage.words!.fall).toBe(0.5);
  expect(late.moment.parts.sparks!.share).toBeGreaterThan(0);
  expect(late.heading).not.toEqual(hit.heading);
  const { x, y, width: w, height: h } = hit.heading!;
  const warm = layers();
  for (const sample of [hit, late]) {
    expect(sample.frame.flashing).toBe('on');
    const wanted = levelUpSparks(sample.moment.parts.sparks, { x, y, w, h }, 'on')!;
    expect(wanted.positions.length).toBeGreaterThan(0);
    for (const target of sample === hit ? [warm] : [warm, layers()]) {
      levelUpShow(target, sample.frame);
      const got = levelUpShown(target).sparks!;
      expect(got.positions).toHaveLength(wanted.positions.length);
      const error = got.positions.map((n, i) => Math.abs(n - wanted.positions[i]!));
      expect(Math.max(...error)).toBeLessThan(ordinary.eps);
    }
  }
});

it('leaves reduced motion at its resting geometry without a strike', async () => {
  const { frames, rest } = await entrance(reference, 'on');
  const visible = frames.filter(f => f.heading);
  expect(visible.length).toBeGreaterThan(1);
  for (const f of visible) {
    expect(f.heading).toEqual(rest.heading);
    expect(f.rows.map(r => r.box)).toEqual(rest.rows.map(r => r.box));
    expect(f.moment.parts.sparks).toBeNull();
  }
});
