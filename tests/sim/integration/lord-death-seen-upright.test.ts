// THE LORD'S DEATH IS SEEN ON THE UPRIGHT PHONE (row O3245; the lead's ruling fr10zd of Dec 11, 2026, 8:02 PM MT).
//
// game-plan/ENEMIES-lords.md l.847: "Hold through the visible six-pose death and ring release (`lord_death_s`,
// 3.0 s)". game-plan/BALANCE-feel.md l.176 keeps the camera on the knight on the upright phone. The ruling:
// "(a) UPRIGHT PHONE: A FAULT. ... a death outside the window is not visible; BALANCE-feel.md l.176 keeps the
// camera on the knight on the upright phone, which serves the fight and not his death. THE CURE I SET, a
// working pick, logged: on the upright phone, from the final hit the camera eases to the lord so that his
// picture stands whole inside the HUD-clear rectangle from his second key (0.50 s; the keys stand at 0.00 to
// 2.50 s by l.43) to his last, and goes back to the knight for the settle; where he stands whole in it
// already nothing moves."
//
// WHAT IS RIDDEN. The lord's fight of the first land that has a lord, in the real loop (tests/sim/boss/lords/
// union-ride.ts, lordRide: the level's fights before his told done, the loop stepped to his lock), with the
// view the app tells in his fight on the upright phone of config/showcase.json (src/ui/hud-top.ts windowView,
// the bar kind of a lord's row). He is struck to his last phase by the boss's own damage. Then:
//   THE FAR DEATH: the knight rides to one end of the ring and back to the other until no part of the lord's
//     picture box lies in the window; there the stick is let go (a steer of nothing), the killing hit
//     falls, and nothing more is steered (l.847: "The rider does not move during the finish");
//   THE NEAR DEATH (the control, and the ruling's last clause): the stick is let go, the killing hit falls
//     while he stands whole in the HUD-clear rectangle, and nothing more is steered.
// WHAT IS HELD, on every tick of his death from his second key to his last (the keys' pace by name,
// lord_death_key_every_s): his picture box (src/ui/edge-marker.ts pictureBox, the scene's box) lies whole
// inside the HUD-clear rectangle of the view of that tick (the window on the ground under its top block, as
// tests/sim/boss/lords/lord-ride-by-play.test.ts reads it). On the near death, besides: the view's middle
// stands where it stood at the final hit.
// NOT HELD HERE: the ease's own time and shape, the way back to the knight for the settle, the other windows
// (the ruling names the upright phone), Reduce motion, the Text sizes after the first.
//
// No number of the game is typed: the window is config/showcase.json's, the times are read by name.
import { describe, expect, it, vi } from 'vitest';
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

/** The file's own time limit, the machine's clock alone: a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The key of the upright phone among the judged windows of config/showcase.json. A name, no number. */
const UPRIGHT = 'phoneUpright';
/** The kind of bar a lord's fight shows (src/ui/hud-top.ts, barKindOf: a lord's row). */
const LORD_BAR = 'captioned';
const PER_CENT = 100;
const HALF = 2;
/** What the view's middle may stand off itself by the arithmetic alone, in L: no number of the game. */
const SMALL = 1 / (PER_CENT * PER_CENT * PER_CENT);

const size = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[UPRIGHT]!;
const win = referenceWindow(UPRIGHT, size);
const view = windowView(win, layoutWindow(win), data, textScales()[0]! * PER_CENT, LORD_BAR);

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

/** The lord at his last phase, the fight's ring locked about him and the knight. */
function atLastPhase(): LordRide {
  const r = lordRide(LANDS[0]!, 1, {}, 'lock', { view });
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
function nearDeath(): Death {
  const r = atLastPhase();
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

/**
 * The far death: the knight rides to one end of the ring across the window's narrow side for a crossing's
 * time, so that the lord comes after him, then to the other end until no part of the lord lies in the window;
 * there the stick is let go and the hit falls.
 */
function farDeath(): Death {
  const r = atLastPhase();
  const lord = r.body();
  const ring = r.state.boss!.ring!;
  const crossing = ticksOf((ring.r + ring.r) / r.state.build.derived.mountSpeed);
  const west = { x: ring.x - ring.r, y: ring.y }, east = { x: ring.x + ring.r, y: ring.y };
  for (let i = 0; i < crossing; i++) r.step(west);
  // The most ticks of the ride back: two crossings of the ring at the knight's own speed.
  for (let rode = 0; bandOf(r.state, lord) !== 'beyond'; rode++) {
    if (rode > crossing + crossing) throw new Error('the far death: the lord was never wholly out of the window');
    r.step(east);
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

describe('the upright phone: the lord\'s death is seen (ENEMIES-lords.md l.847; the lead\'s ruling of Dec 11, 2026, 8:02 PM MT)', () => {
  it('the far death: killed where no part of him lies in the window, from his second key to his last his picture box lies whole in the HUD-clear rectangle', () => {
    const d = farDeath();
    const n = count(d, SECOND_KEY);
    console.log(`LORD-DEATH-SEEN far: at the final hit ${d.atHit}; ticks of his death ${d.ticks.length} (lord_death_s ${DEATH}); from his second key (tick ${SECOND_KEY} of it): clear ${n.clear}, astride ${n.astride}, under ${n.under}, beyond ${n.beyond}; the knight moved ${d.knightMoved} L over it`);
    // The test's own teeth: the hit fell where he was out of the window, and his death ran its whole time.
    expect(d.atHit).toBe('beyond');
    expect(d.ticks.length).toBe(DEATH);
    expect({ astride: n.astride, under: n.under, beyond: n.beyond }, 'ticks from his second key on which a part of his picture box lay out of the HUD-clear rectangle').toEqual({ astride: 0, under: 0, beyond: 0 });
  });

  it('the near death (the control): killed where he stands whole in the HUD-clear rectangle with the knight still, he stands whole in it to his last key and the view does not move', () => {
    const d = nearDeath();
    const n = count(d, 0);
    const moved = Math.max(...d.ticks.map((t) => Math.hypot(t.x - d.hitView.x, t.y - d.hitView.y)));
    console.log(`LORD-DEATH-SEEN near: at the final hit ${d.atHit}; ticks of his death ${d.ticks.length}; clear ${n.clear}, astride ${n.astride}, under ${n.under}, beyond ${n.beyond}; the view's middle moved at most ${moved} L from the final hit; the knight moved ${d.knightMoved} L`);
    expect(d.atHit).toBe('clear');
    expect(d.ticks.length).toBe(DEATH);
    expect({ astride: n.astride, under: n.under, beyond: n.beyond }).toEqual({ astride: 0, under: 0, beyond: 0 });
    expect(moved, 'the view\'s middle through a death that is seen already').toBeLessThanOrEqual(SMALL);
  });
});
