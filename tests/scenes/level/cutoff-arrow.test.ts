// kit/REQUESTS.md R45: "The Hart's pale arrow at the inside end (game-plan/boss-cards/LA2-blackwood-weald.md,
// l.167) is drawn by nobody: the signature keeps the inside end's middle and the clear disk's middle (null
// when none fits) in fight.own['runner.la2']; the scene lists it".
// The card, l.167: "husks unwrap on the last beat. The inside end shows a pale arrow and a dry snap."
// The ride is staged as tests/sim/boss/runner-la2-snap.test.ts stages a legal link (the boss roles'
// builder's): the Hart led to the place of its Caltrop Spill, the rider set on its side of the wall.
import { afterEach, describe, expect, it } from 'vitest';
import { TAU } from '../../../src/core/math';
import { kitCardNumber } from '../../../src/data/index';
import type { BossFight, SimEvent, Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { BRAMBLE_CUTOFF_KEY, brambleCutoff, cutoffOwn } from '../../../src/sim/boss/runner-la2';
import { CUTOFF_ARROW_KIND, CUTOFF_ARROW_LOOK, CUTOFF_KEY, CUTOFF_NAMES, CUTOFF_SNAP, CutoffArrows, cutoffArrowSize, cutoffTold } from '../../../src/scenes/level/cutoff-arrow';
import type { CutoffTold } from '../../../src/scenes/level/cutoff-arrow';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { STRAY_KIND } from '../../../src/world/effects/strays';
import { ANY, register, unregister } from '../../../src/world/index';
import { NEAR, at, rideTo, roleFixture, tick, until } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { copy } from './run';

const TEST_MS = 120_000;
const AFTER = 3;
type F = RoleFixture<RunnerKit>;
type Beat = Extract<SimEvent, { type: 'bossBeat' }>;
const QUARTER = TAU / 4;
const LAND = brambleCutoff().land;
const own = (f: F) => runnerOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

let named = false;
afterEach(() => {
  if (named) unregister(CUTOFF_ARROW_KIND, CUTOFF_ARROW_LOOK, ANY);
  named = false;
});

function hart(): F {
  const f: F = roleFixture((frame) => runner(frame, [brambleCutoff()]), 'Runner', false, LAND);
  f.answer = () => true;
  return f;
}

function toCaltropPlace(f: F): void {
  const ring = f.fight.ring!;
  const within = kitCardNumber('R1', 'When', 'within_L');
  const trail: Vec[] = [];
  const lag = Math.max(1, Math.round((within / 2 / (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s'))) * f.data.stepHz));
  until(f, () => {
    const o = own(f);
    if (o.step === 0 && o.phase === 'run') return true;
    if (o.phase === 'rest' || o.phase === 'start') {
      const d = far(f.body.pos, ring);
      const out = d > 0 ? { x: (f.body.pos.x - ring.x) / d, y: (f.body.pos.y - ring.y) / d } : { x: 1, y: 0 };
      rideTo(f, { x: ring.x - (out.x * ring.r) / 2, y: ring.y - (out.y * ring.r) / 2 });
    } else {
      trail.push({ ...f.body.pos });
      if (trail.length > lag) rideTo(f, trail[trail.length - 1 - lag]!);
    }
    return false;
  }, 'the place of the Caltrop Spill');
}

function stage(f: F): void {
  const ring = f.fight.ring!;
  const p = at(ring, 0, ring.r / 2);
  f.body.pos = { ...p };
  f.body.prev = { ...p };
  own(f).head = QUARTER;
  const aside = f.kit.caltrop.radiusL + n(f, 'rider_body_radius_L') + n(f, 'hart.bramble.clear_L') + NEAR;
  rideTo(f, at(at(p, QUARTER + TAU / 2, NEAR), TAU / 2, aside));
}

interface Step { tick: number; snap: boolean; from: number; until: number; end: Vec | null; gap: Vec | null; told: CutoffTold | null; item: DrawItem | undefined }

const isArrow = (it0: DrawItem): boolean => it0.kind === CUTOFF_ARROW_KIND && it0.look === CUTOFF_ARROW_LOOK;

function ride(painted = true): { steps: Step[]; fight: number; disc: number; moments: string[]; before: CutoffTold | null } {
  if (painted) { register(CUTOFF_ARROW_KIND, CUTOFF_ARROW_LOOK, ANY, () => {}); named = true; }
  const f = hart();
  const before = cutoffTold(f.fight);
  toCaltropPlace(f);
  stage(f);
  const model = new SceneModel();
  const steps: Step[] = [];
  const moments: string[] = [];
  let seen = f.ctx.events.length;
  let after = -1;
  const limit = f.ctx.ticks(n(f, 'level_length_s'));
  for (let i = 0; i < limit && after !== 0; i++) {
    tick(f);
    const fresh = f.ctx.events.slice(seen);
    seen = f.ctx.events.length;
    const beats = fresh.filter((e): e is Beat => e.type === 'bossBeat');
    const o = own(f);
    const inTell = o.phase === 'tell' && o.attack === 'caltrop';
    if (inTell) for (const b of beats) moments.push(b.moment);
    const c = cutoffOwn(f.fight);
    const now = f.state.clock.tick;
    if (c.until > 0 && now >= c.until) after = after < 0 ? AFTER : after - 1;
    model.tick(f.state, fresh);
    const list = copy(model.list(f.state, 0));
    steps.push({
      tick: now, snap: inTell && beats.length > 0, from: c.from, until: c.until, end: c.end ? { ...c.end } : null, gap: c.gap ? { ...c.gap } : null,
      told: cutoffTold(f.fight), item: list.find(isArrow),
    });
  }
  return { steps, fight: f.fight.fight, disc: f.kit.caltrop.radiusL, moments, before };
}

function fightOf(num: number, bag: { [name: string]: unknown } | null): BossFight {
  return { fight: num, own: bag === null ? {} : { [BRAMBLE_CUTOFF_KEY]: bag } } as unknown as BossFight;
}

describe('the Hart\'s pale arrow at the inside end of Bramble Cutoff', () => {
  it('THE NAMES: the scene reads the wall\'s end, the inside end and the gap the rules hold (cutoffOwn) while a link holds both, and nothing with no gap, no bag or no fight; its moment is the one the Hart says in the tell; the kind is the painter\'s', () => {
    const { steps, moments, before } = ride();
    const linked = steps.filter((s) => s.end !== null && s.gap !== null);
    expect(linked.length).toBeGreaterThan(1);
    for (const s of linked) expect(s.told, `tick ${s.tick}`).toEqual({ until: s.until, x: s.end!.x, y: s.end!.y, x2: s.gap!.x, y2: s.gap!.y });
    expect(before).toBeNull();
    expect(cutoffTold(null)).toBeNull();
    expect(cutoffTold(fightOf(1, null))).toBeNull();
    const one = linked[0]!;
    expect(cutoffTold(fightOf(1, { [CUTOFF_NAMES.until]: one.until, [CUTOFF_NAMES.end]: one.end, [CUTOFF_NAMES.gap]: null }))).toBeNull();
    expect(cutoffTold(fightOf(1, { [CUTOFF_NAMES.until]: one.until, [CUTOFF_NAMES.end]: one.end, [CUTOFF_NAMES.gap]: one.gap }))).not.toBeNull();
    expect(moments).toEqual([CUTOFF_SNAP]);
    expect(CUTOFF_KEY).toBe(BRAMBLE_CUTOFF_KEY);
    expect(CUTOFF_ARROW_KIND).toBe(STRAY_KIND);
  }, TEST_MS);

  it('the arrow is listed from the tick of the snap to the last tick of the wall, and on no other tick', () => {
    const { steps } = ride();
    const snap = steps.find((s) => s.snap)!;
    expect(snap).toBeDefined();
    expect(snap.tick).toBeLessThan(snap.from);
    expect(snap.until).toBeGreaterThan(snap.from);
    const want: number[] = [];
    for (let t = snap.tick; t < snap.until; t++) want.push(t);
    expect(steps.filter((s) => s.item !== undefined).map((s) => s.tick)).toEqual(want);
    expect(steps[steps.length - 1]!.tick).toBeGreaterThanOrEqual(snap.until);
  }, TEST_MS);

  it('the arrow says the fight, the inside end, the gap, the disc\'s radius, and a share that rises from nought and stays below one', () => {
    const { steps, fight, disc } = ride();
    const shown = steps.filter((s) => s.item !== undefined);
    expect(shown.length).toBeGreaterThan(1);
    const first = shown[0]!;
    const life = first.until - first.tick;
    expect(cutoffArrowSize()).toBe(disc);
    shown.forEach((s, k) => {
      const it0 = s.item!;
      expect([it0.id, it0.x, it0.y, it0.x2, it0.y2, it0.size], `tick ${s.tick}`).toEqual([fight, first.end!.x, first.end!.y, first.gap!.x, first.gap!.y, disc]);
      expect(it0.t, `tick ${s.tick}`).toBeCloseTo(k / life, 9);
    });
    expect(shown[shown.length - 1]!.item!.t).toBeLessThan(1);
  }, TEST_MS);

  it('NO STAND-IN: where no painter answers for the look, nothing is listed', () => {
    const { steps } = ride(false);
    expect(steps.some((s) => s.snap)).toBe(true);
    expect(steps.filter((s) => s.item !== undefined)).toHaveLength(0);
  }, TEST_MS);

  it('a snap heard with no gap keeps no arrow; an arrow ends with its fight and with a wall of another end', () => {
    const { steps } = ride();
    const one = steps.find((s) => s.end !== null && s.gap !== null)!;
    const bag = { [CUTOFF_NAMES.until]: one.until, [CUTOFF_NAMES.end]: one.end, [CUTOFF_NAMES.gap]: one.gap };
    const now = one.until - 2;
    const arrows = new CutoffArrows();
    arrows.heard(fightOf(1, { ...bag, [CUTOFF_NAMES.gap]: null }), now);
    expect(arrows.shown(now)).toBeNull();
    arrows.heard(fightOf(1, bag), now);
    expect(arrows.shown(now)).not.toBeNull();
    expect(arrows.shown(one.until)).toBeNull();
    arrows.tick(fightOf(1, { ...bag, [CUTOFF_NAMES.until]: one.until + 1 }), now);
    expect(arrows.shown(now)).toBeNull();
    arrows.heard(fightOf(1, bag), now);
    arrows.tick(null, now);
    expect(arrows.shown(now)).toBeNull();
    arrows.heard(fightOf(1, bag), now);
    arrows.reset();
    expect(arrows.shown(now)).toBeNull();
  }, TEST_MS);
});
