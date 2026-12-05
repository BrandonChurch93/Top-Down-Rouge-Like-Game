// A SHOT IN FLIGHT IS DRAWN AT ITS HEIGHT, OVER A SMALL SHADOW ON THE GROUND (the lead's list for T47, Dec 5,
// 2026, 2:20 AM MT: "the Crossbowman's shot at the bow's height with a small shadow"; the plan:
// game-plan/BALANCE-feel.md l.198, "Shots in flight are drawn lifted above their ground shadow by
// `shot_flight_height_L` ... The shadow marks the ground point", and l.200, "on the centre of the collision
// disk, as wide as the disk and half as tall ... Colour the plan's contact-shadow colour ... strength
// `shot_shadow_alpha`"; game-plan/ENEMIES-behaviours.md l.246, "Shoot at height visually but use a small
// ground shadow"). The item says the ground point as before (the rules' place, where it can hit); the lift is
// the drawing's. The round the listed weapons give way in is about the DRAWN missile (BALANCE-feel.md l.206).
// Every number is read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber, settingWord } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { inMark, shotClearL } from '../../../src/scenes/level/in-mark';
import { shotLiftL } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
const LIFT = settingNumber('shot_flight_height_L');
const CLEAR = settingNumber('shot_clear_radius_L');
/** The plan's contact-shadow colour as a number (the data holds it as `#rrggbb`). */
const SHADOW = parseInt(settingWord('contact_shadow_rgb').slice(1), 16);

/** A demo state with no hazard but one shot: a live capsule spent by its first hit, from where it was to where it is. */
function bed(): { state: State; shot: Hazard; item: DrawItem } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  state.hazards.length = 0;
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  const reach = 4 * CLEAR;
  const shot = addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test shot', class: 'Hit', phase: 'live',
    shape: { kind: 'capsule', x0: x + reach, y0: y, x1: x + 2 * reach, y1: y, r: CLEAR / 4 },
    liveAt: tick, endAt: tick + 2, once: true, raw: 1, own: { vx: reach, vy: 0 },
  });
  const item = copy(new SceneModel().list(state, 1)).find((it) => it.kind === 'shot' && it.id === shot.id)!;
  return { state, shot, item };
}

describe('a shot in flight is drawn at its height, over a small shadow on the ground', () => {
  it('the scene reads the height from the plan, and it is a height', () => {
    expect(shotLiftL()).toBe(LIFT);
    expect(LIFT).toBeGreaterThan(0);
  }, TEST_MS);

  it('the item says the ground point still: the rules\' place, not lifted', () => {
    const b = bed();
    const s = b.shot.shape as { x1: number; y1: number; r: number };
    expect(b.item.x).toBe(s.x1);
    expect(b.item.y).toBe(s.y1);
    expect(b.item.size).toBe(s.r);
  }, TEST_MS);

  it('the stand-in lays the shadow first, on the ground point, as wide as the disk and its share as tall, in the plan\'s colour and strength', () => {
    const b = bed();
    const got = recorder();
    expect(layItem(b.item, got.sink)).toBe(false);
    const shadow = got.parts[0]!;
    expect(shadow.shape).toBe('disc');
    expect(shadow.x).toBe(b.item.x);
    expect(shadow.y).toBe(b.item.y);
    expect(shadow.sx).toBe(b.item.size * settingNumber('shot_shadow_w_share'));
    expect(shadow.sy).toBe(b.item.size * settingNumber('shot_shadow_h_share'));
    expect(shadow.colour).toBe(SHADOW);
    expect(shadow.alpha).toBe(settingNumber('shot_shadow_alpha'));
  }, TEST_MS);

  it('the missile and its tail are laid the height up the screen from the ground point, and nothing but the shadow lies on the ground point', () => {
    const b = bed();
    const got = recorder();
    layItem(b.item, got.sink);
    const rest = got.parts.slice(1);
    expect(rest.length).toBeGreaterThan(0);
    // The head: a round of the disk's radius, whole, the height up the screen (y runs down it).
    const head = rest.filter((p) => p.shape === 'disc' && p.sx === b.item.size && p.sy === b.item.size && p.alpha === 1);
    expect(head.length).toBe(1);
    expect(head[0]!.x).toBe(b.item.x);
    expect(head[0]!.y).toBe(b.item.y - LIFT);
    // The shot flies level here, so every part of the missile and its tail lies on the lifted line.
    for (const p of rest) expect(p.y, p.shape).toBeCloseTo(b.item.y - LIFT, 9);
  }, TEST_MS);

  it('the round the listed weapons give way in is about the drawn missile, not about its shadow', () => {
    const b = bed();
    const list = [b.item];
    expect(shotClearL()).toBe(CLEAR);
    const up = b.item.y - LIFT;
    // At the drawn missile, and at the round's four ends about it, just inside: yes.
    const inside = CLEAR - CLEAR / 64;
    expect(inMark(list, b.item.x, up)).toBe(true);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) expect(inMark(list, b.item.x + dx * inside, up + dy * inside), `${dx} ${dy}`).toBe(true);
    // Just outside each end: no.
    const outside = CLEAR + CLEAR / 64;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) expect(inMark(list, b.item.x + dx * outside, up + dy * outside), `${dx} ${dy}`).toBe(false);
    // RED CONTROL of the old reading: the same distance under the ground point as the round reaches under
    // the missile lies outside it by the height.
    expect(inMark(list, b.item.x, b.item.y + inside)).toBe(false);
  }, TEST_MS);
});
