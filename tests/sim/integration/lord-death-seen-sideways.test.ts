// HELD FOR THE LEAD'S WORD (row O3274, numbered by the keeper Dec 11, 2026, 8:55 PM MT; not ruled): a failing test first.
// THE LORD'S DEATH IS SEEN ON THE SIDEWAYS WINDOWS. It is no rule until the lead rules O3274 a fault; it lands only
// with its cure in the same head (the folder's term 3). Beside row O3245 (lord-death-seen-upright.test.ts): if one
// cure of the camera turns both, each row names the other.
//
// game-plan/ENEMIES-lords.md l.847: "Hold through the visible six-pose death and ring release (`lord_death_s`,
// 3.0 s)". game-plan/BALANCE-feel.md l.172 rests the knight "inside the HUD-clear play band" and l.176 fits a
// ring "inside the HUD-clear rectangle" (as kit/addenda/016-the-hold-under-the-strip.md reads them: "The plan
// keeps the play in the HUD-clear rectangle"). The lead's ruling of O3245 (Dec 11, 2026, 8:02 PM MT) for the
// upright phone: "a death outside the window is not visible"; his cure there: "his picture stands whole inside
// the HUD-clear rectangle from his second key ... to his last". Whether the same holds for a death that falls
// in the band of the top block on a sideways window is the word this test waits for.
//
// WHAT IS RIDDEN, on each of the three sideways windows of config/showcase.json (the wide window, the sideways
// phone, the iPad). The lord's fight of the first land that has a lord, in the real loop (tests/sim/boss/lords/
// union-ride.ts, lordRide: the level's fights before his told done, the loop stepped to his lock), with the
// view the app tells in his fight in that window (src/ui/hud-top.ts windowView, the bar kind of a lord's row).
// He is struck to his last phase by the boss's own damage. Then:
//   THE DEATH AT THE RING'S TOP: the knight rides to the ring's top end for a crossing's time, so that the lord
//     comes after him, then to its bottom end until no part of the lord's picture box lies in the HUD-clear
//     rectangle (two crossings at most); there the stick is let go (a steer of nothing), the killing hit falls,
//     and nothing more is steered (l.847: "The rider does not move during the finish");
//   THE NEAR DEATH (the control): the stick is let go, the killing hit falls while he stands whole in the
//     HUD-clear rectangle, and nothing more is steered.
// WHAT IS HELD, on every tick of his death from his second key to his last (the keys' pace by name,
// lord_death_key_every_s): his picture box (src/ui/edge-marker.ts pictureBox, the scene's box) lies whole
// inside the HUD-clear rectangle of the view of that tick (the window on the ground under its top block). On
// the near death, besides: the view's middle stands where it stood at the final hit.
// NOT HELD HERE: how the camera brings him there (an ease, a step), the way back, Reduce motion, the Text sizes
// after the first, the lords of the other lands, how much of him the block's own pixels cover (no page).
// THE HIT IS THE TEST'S (the boss's own damage, lordRide's strike): whether a player's weapons reach a lord
// that far is not read here.
//
// No number of the game is typed: the windows are config/showcase.json's, the times are read by name.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { pictureBox } from '../../../src/ui/edge-marker';
import type { SafeRect } from '../../../src/ui/edge-marker';
import { windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { LANDS, data, lordRide } from '../boss/lords/union-ride';
import type { LordRide } from '../boss/lords/union-ride';
import { rideLimit } from './limits';

// The file's one limit (the folder's term, limits.ts): it rides the real loop.
rideLimit();

/** The keys of the three sideways windows among the judged windows of config/showcase.json. Names, no numbers. */
const SIDEWAYS = ['wide', 'phoneSideways', 'ipad'] as const;
/** The kind of bar a lord's fight shows (src/ui/hud-top.ts, barKindOf: a lord's row). */
const LORD_BAR = 'captioned';
const PER_CENT = 100;
const HALF = 2;
/** What the view's middle may stand off itself by the arithmetic alone, in L: no number of the game. */
const SMALL = 1 / (PER_CENT * PER_CENT * PER_CENT);

/** The view the app tells in a lord's fight in one window of config/showcase.json. */
function viewOf(key: string): ReturnType<typeof windowView> {
  const size = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[key]!;
  const win = referenceWindow(key, size);
  return windowView(win, layoutWindow(win), data, textScales()[0]! * PER_CENT, LORD_BAR);
}

/** The window on the ground, and the HUD-clear rectangle of a view: the window under its top block. */
const rect = (v: State['view']): SafeRect => ({ left: v.x - v.w / HALF, right: v.x + v.w / HALF, top: v.y - v.h / HALF, bottom: v.y + v.h / HALF });
const clearOf = (v: State['view']): SafeRect => ({ ...rect(v), top: v.y - v.h / HALF + v.base.hudTop * v.zoom });
const shares = (a: SafeRect, b: SafeRect): boolean => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const within = (a: SafeRect, b: SafeRect): boolean => a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;

type Band = 'beyond' | 'under' | 'clear' | 'astride';
function bandOf(state: State, lord: { pos: { x: number; y: number }; radius: number }): Band {
  const box = pictureBox(lord);
  const v = state.view;
  return !shares(box, rect(v)) ? 'beyond' : !shares(box, clearOf(v)) ? 'under' : within(box, clearOf(v)) ? 'clear' : 'astride';
}

interface Death {
  /** The band he stood in at the final hit, and the view's middle there. */
  atHit: Band; hitView: { x: number; y: number };
  /** Each tick of his death: the ticks since its first, the band he stood in, the view's middle. */
  ticks: { since: number; band: Band; x: number; y: number }[];
  /** How far the knight's place moved over his death, in L. */
  knightMoved: number;
}

/** The lord at his last phase in one window, the fight's ring locked about him and the knight. */
function atLastPhase(key: string): LordRide {
  const r = lordRide(LANDS[0]!, 1, {}, 'lock', { view: viewOf(key) });
  for (let p = 1; p < r.phases; p++) {
    r.strike();
    r.until(() => r.own().step === 'break', `the break after phase ${p}`, 'in');
    r.until(() => r.own().step !== 'break', `the end of the break after phase ${p}`, 'in');
  }
  return r;
}

/** The stick let go: a steer of nothing, told once (a steer stands until the next one; lordRide's 'still' tells none). */
function letGo(r: LordRide): void {
  r.state.rider.hp = r.held();
  r.events.push(...r.sim.step([{ type: 'steer', x: 0, y: 0 }]).events);
}

/** The killing hit now, and his death to its end with the knight standing still. */
function finish(r: LordRide): Death {
  const lord = r.body();
  const atHit = bandOf(r.state, lord);
  const hitView = { x: r.state.view.x, y: r.state.view.y };
  const from = { x: r.state.rider.pos.x, y: r.state.rider.pos.y };
  r.strike();
  const out: Death = { atHit, hitView, ticks: [], knightMoved: 0 };
  let first = -1;
  r.until(() => {
    const fight = r.state.boss;
    if (fight === null || fight.stage === 'dead') return true;
    if (fight.stage === 'dying' && (out.ticks.length === 0 || out.ticks[out.ticks.length - 1]!.since !== r.state.clock.tick - first)) {
      if (first < 0) first = r.state.clock.tick;
      out.ticks.push({ since: r.state.clock.tick - first, band: bandOf(r.state, lord), x: r.state.view.x, y: r.state.view.y });
    }
    return false;
  }, 'the end of his death', 'still');
  out.knightMoved = Math.hypot(r.state.rider.pos.x - from.x, r.state.rider.pos.y - from.y);
  return out;
}

/**
 * The near death: the stick is let go and the knight stands until he and the view are at rest (no more than a
 * hundredth of SMALL a tick) and the lord stands whole in the HUD-clear rectangle; the hit falls there.
 */
function nearDeath(key: string): Death {
  const r = atLastPhase(key);
  const lord = r.body();
  letGo(r);
  let last: number[] | null = null;
  r.until(() => {
    const now = [r.state.rider.pos.x, r.state.rider.pos.y, r.state.view.x, r.state.view.y];
    const rests = last !== null && now.every((n, i) => Math.abs(n - last![i]!) <= SMALL / PER_CENT);
    last = now;
    return rests && bandOf(r.state, lord) === 'clear';
  }, 'the knight and the view at rest, the lord whole in the HUD-clear rectangle', 'still');
  return finish(r);
}

/** No part of his picture box lies in the HUD-clear rectangle: under the top block, or out of the window. */
const hidden = (band: Band): boolean => band === 'under' || band === 'beyond';

/**
 * The death at the ring's top: the knight rides to the ring's top end for a crossing's time, so that the lord
 * comes after him, then to its bottom end until no part of the lord lies in the HUD-clear rectangle; there the
 * stick is let go and the hit falls.
 */
function topDeath(key: string): Death {
  const r = atLastPhase(key);
  const lord = r.body();
  const ring = r.state.boss!.ring!;
  const crossing = ticksOf((ring.r + ring.r) / r.state.build.derived.mountSpeed);
  const north = { x: ring.x, y: ring.y - ring.r }, south = { x: ring.x, y: ring.y + ring.r };
  for (let i = 0; i < crossing; i++) r.step(north);
  // The most ticks of the ride down: two crossings of the ring at the knight's own speed.
  for (let rode = 0; !hidden(bandOf(r.state, lord)); rode++) {
    if (rode > crossing + crossing) throw new Error(`the death at the ring's top (${key}): the lord was never wholly out of the HUD-clear rectangle`);
    r.step(south);
  }
  letGo(r);
  return finish(r);
}

/** His second key's first tick, counted from the first tick of his death: the keys' pace, by name. */
const SECOND_KEY = ticksOf(settingNumber('lord_death_key_every_s'));
const DEATH = ticksOf(settingNumber('lord_death_s'));

const count = (d: Death, from: number): Record<Band, number> => {
  const n: Record<Band, number> = { beyond: 0, under: 0, clear: 0, astride: 0 };
  for (const t of d.ticks) if (t.since >= from) n[t.band] += 1;
  return n;
};

describe('the sideways windows: the lord\'s death is seen (ENEMIES-lords.md l.847; row O3274, HELD FOR THE LEAD\'S WORD)', () => {
  for (const key of SIDEWAYS) {
    it(`${key}: the death at the ring's top, killed where no part of him lies in the HUD-clear rectangle: from his second key to his last his picture box lies whole in it`, () => {
      const d = topDeath(key);
      const n = count(d, SECOND_KEY);
      console.log(`LORD-DEATH-SIDEWAYS ${key} top: at the final hit ${d.atHit}; ticks of his death ${d.ticks.length} (lord_death_s ${DEATH}); from his second key (tick ${SECOND_KEY} of it): clear ${n.clear}, astride ${n.astride}, under ${n.under}, beyond ${n.beyond}; the knight moved ${d.knightMoved} L over it`);
      // The test's own teeth: the hit fell where no part of him lay in the clear rectangle, and his death ran its whole time.
      expect(hidden(d.atHit), `at the final hit he stood ${d.atHit}`).toBe(true);
      expect(d.ticks.length).toBe(DEATH);
      expect({ astride: n.astride, under: n.under, beyond: n.beyond }, 'ticks from his second key on which a part of his picture box lay out of the HUD-clear rectangle').toEqual({ astride: 0, under: 0, beyond: 0 });
    });

    it(`${key}: the near death (the control), killed where he stands whole in the HUD-clear rectangle with the knight still: he stands whole in it to his last key and the view does not move`, () => {
      const d = nearDeath(key);
      const n = count(d, 0);
      const moved = Math.max(...d.ticks.map((t) => Math.hypot(t.x - d.hitView.x, t.y - d.hitView.y)));
      console.log(`LORD-DEATH-SIDEWAYS ${key} near: at the final hit ${d.atHit}; ticks of his death ${d.ticks.length}; clear ${n.clear}, astride ${n.astride}, under ${n.under}, beyond ${n.beyond}; the view's middle moved at most ${moved} L from the final hit`);
      expect(d.atHit).toBe('clear');
      expect(d.ticks.length).toBe(DEATH);
      expect({ astride: n.astride, under: n.under, beyond: n.beyond }).toEqual({ astride: 0, under: 0, beyond: 0 });
      expect(moved, 'the view\'s middle through a death that is seen already').toBeLessThanOrEqual(SMALL);
    });
  }
});
