// The Carrion Crow-Swarm (EN2-4; game-plan/ENEMIES-rosters.md l.106 to l.112), the body of the Crow Sweep
// (game-plan/ENEMIES-behaviours.md l.112 to l.121): what the plan gives its painter (the event's own card, the
// card's counts of keys `5 / 3 / 3`, the lane's warning as its tell, the strike's loop at the card's pose rate),
// the pose at each state the rules give a bird (src/sim/enemies/crow.ts: tell, strike, recover), its level
// flight, and how a picture painted facing right is laid for each of the four headings of a sweep
// (src/sim/director/sweep.ts). It has no picture yet: nothing here reads a pack.
import { describe, expect, it, vi } from 'vitest';
import { attackCard, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { frameOf, keyAt, poseAt, sweepClipsOf } from '../../../src/world/bodies/clip';
import { bodyOfPlan, drawnLengthL, flierClipTable, lineNumber, stepHz, sweepClipTable } from '../../../src/world/bodies/plan';
import { headingOf, regularBody } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const CROW = { id: 'enemy_la1_carrion_crow_swarm', part: 'body-la1-carrion-crow-swarm', role: 'Swarmer (event)', card: 'Crow Sweep, Carrion Crow-Swarm event only' } as const;
const QUARTER = Math.PI / 2;

describe('the Carrion Crow-Swarm as the plan gives it to its painter', () => {
  const body = bodyOfPlan(CROW.id);

  it('is a Fodder body of the role of an event, with no card of a role and the one card of its event', () => {
    expect(body.role).toBe(CROW.role);
    expect(body.className).toBe('Fodder');
    expect(body.cards).toEqual([]);
    expect(body.sweep).toBe(CROW.card);
    expect(body.flier).toBe(false);
    expect(drawnLengthL(body.drawnClass)).toBeGreaterThan(0);
  });

  it('is the only kind that has one: a body with a card of its role is no event\'s own body', () => {
    for (const id of ['enemy_la1_boar_raider', 'enemy_la1_rookery_gargoyle', 'enemy_la1_siege_sapper', 'enemy_la1_camp_looter']) expect(bodyOfPlan(id).sweep).toBeUndefined();
  });

  it('reads the card\'s keys and times by their names: 5 / 3 / 3, the lane\'s warning, the loop\'s rate, the card\'s recovery', () => {
    const t = sweepClipTable(CROW.card), flier = flierClipTable();
    expect(t.tellKeys).toBe(lineNumber('crow_sweep_tell_keys'));
    expect(t.strikeKeys).toBe(lineNumber('crow_sweep_strike_keys'));
    expect(t.recoveryKeys).toBe(lineNumber('crow_sweep_recovery_keys'));
    expect(t.tellS).toBe(settingNumber('ev_stampede_warn_s'));
    expect(t.strikePoseRate).toBe(settingNumber('crow_sweep_pose_rate_per_s'));
    expect(t.recoveryS).toBe(attackCard('behaviours', CROW.card).recovery_s);
    // the pick: a bird's hit, death and arrival are the Flier's
    expect([t.hitKeys, t.hitS, t.deathKeys, t.deathS, t.arrivalKeys]).toEqual([flier.hitKeys, flier.hitS, flier.deathKeys, flier.deathS, flier.arrivalKeys]);
    expect(() => sweepClipTable('no such card')).toThrow();
  });
});

describe('the clips of a sweep\'s bird', () => {
  const body = bodyOfPlan(CROW.id), clips = sweepClipsOf(body), t = sweepClipTable(CROW.card), hz = stepHz();
  const a = clips.attacks.get(CROW.card)!;

  it('winds up on the card\'s five keys over the lane\'s warning, the last held to the release', () => {
    expect(a.windup.starts).toHaveLength(t.tellKeys);
    expect(a.windup.ticks).toBe(ticksOf(t.tellS));
    expect(a.windup.loop).toBe(false);
    expect(a.windup.starts[t.tellKeys - 1]!).toBeLessThan(a.windup.ticks);
  });

  it('strikes on a loop of the card\'s three keys at the card\'s pose rate, and recovers on three over the card\'s time', () => {
    expect(a.strike.loop).toBe(true);
    expect(a.strike.starts).toHaveLength(t.strikeKeys);
    expect(a.strike.ticks).toBeCloseTo((t.strikeKeys * hz) / t.strikePoseRate, 9);
    expect(a.recovery.starts).toHaveLength(t.recoveryKeys);
    expect(a.recovery.ticks).toBe(ticksOf(t.recoveryS));
    expect(a.recovery.loop).toBe(false);
  });

  it('refuses a body that is no event\'s own', () => {
    expect(() => sweepClipsOf(bodyOfPlan('enemy_la1_boar_raider'))).toThrow();
  });

  it('shows every key of the wind-up in order through the tell, and never a key the card does not have', () => {
    const until = 1000, seen: number[] = [];
    for (let now = until - a.windup.ticks; now < until; now++) {
      const p = poseAt(clips, { id: 0, state: 'tell', until, card: CROW.card }, now);
      expect(p.clip).toBe('windup');
      expect(p.key).toBeLessThan(t.tellKeys);
      if (seen[seen.length - 1] !== p.key) seen.push(p.key);
    }
    expect(seen).toEqual(Array.from({ length: t.tellKeys }, (_, k) => k));
  });

  it('loops the strike\'s keys for as long as the crossing lasts, whatever its length, by the body\'s own clock', () => {
    // two crossings of unlike lengths (the locked distance's, not a card's): the key at a tick is the same
    for (const length of [Math.ceil(a.strike.ticks) * 3, Math.ceil(a.strike.ticks) * 11]) {
      const seen = new Set<number>();
      for (let now = 0; now < length; now++) {
        const p = poseAt(clips, { id: 0, state: 'strike', until: length, card: CROW.card }, now);
        expect(p.clip).toBe('strike');
        expect(p.key).toBe(keyAt(a.strike, now));
        expect(frameOf(p)).toBe(`strike-${p.key + 1}`);
        expect(p.squash).toBe(0);
        seen.add(p.key);
      }
      expect([...seen].sort()).toEqual(Array.from({ length: t.strikeKeys }, (_, k) => k));
    }
  });

  it('puts two birds of one flock out of step', () => {
    let differ = 0;
    for (let now = 0; now < Math.ceil(a.strike.ticks); now++) if (poseAt(clips, { id: 1, state: 'strike', until: 99 }, now).key !== poseAt(clips, { id: 2, state: 'strike', until: 99 }, now).key) differ++;
    expect(differ).toBeGreaterThan(0);
  });

  it('recovers on its three keys in order, and outside an act beats on the strike\'s loop, moving or still', () => {
    const until = 500, seen: number[] = [];
    for (let now = until - a.recovery.ticks; now < until; now++) {
      const p = poseAt(clips, { id: 0, state: 'recover', until, card: CROW.card }, now);
      expect(p.clip).toBe('recovery');
      if (seen[seen.length - 1] !== p.key) seen.push(p.key);
    }
    expect(seen).toEqual(Array.from({ length: t.recoveryKeys }, (_, k) => k));
    for (const speed of [undefined, 0, 1]) {
      const p = poseAt(clips, { id: 0, speed }, 7);
      expect(p.clip).toBe('strike');
      expect(p.key).toBe(keyAt(a.strike, 7));
    }
  });

  it('flies level at its own drawn length in every state and falls to the ground over its death', () => {
    for (const state of ['tell', 'strike', 'recover'] as const) expect(poseAt(clips, { id: 0, state, until: 50 }, 40).lift).toBe(1);
    expect(poseAt(clips, { id: 0 }, 3).lift).toBe(1);
    const last = clips.death.starts[clips.death.starts.length - 1]!;
    expect(poseAt(clips, { id: 0, deadAt: 100 }, 100).lift).toBe(1);
    expect(poseAt(clips, { id: 0, deadAt: 100 }, 100 + last).lift).toBe(0);
    expect(poseAt(clips, { id: 0, deadAt: 100 }, 100 + clips.death.ticks).lift).toBe(0);
    let before = 1;
    for (let now = 100; now <= 100 + clips.death.ticks; now++) { const l = poseAt(clips, { id: 0, deadAt: 100 }, now).lift!; expect(l).toBeLessThanOrEqual(before); before = l; }
  });
});

describe('a picture painted facing right, laid for a heading', () => {
  it('is laid as painted to the right, mirrored and unturned to the left', () => {
    expect(headingOf(0)).toEqual({ facing: 1, rot: 0 });
    const left = headingOf(Math.PI);
    expect(left.facing).toBe(-1);
    expect(left.rot).toBeCloseTo(0, 12);
  });

  it('is turned a quarter for a sweep down the screen and a quarter back for one up it', () => {
    const down = headingOf(QUARTER), up = headingOf(-QUARTER);
    expect(Math.abs(down.rot)).toBeCloseTo(QUARTER, 12);
    expect(Math.abs(up.rot)).toBeCloseTo(QUARTER, 12);
    expect(Math.sign(down.rot)).toBe(-Math.sign(up.rot));
  });

  it('is never turned more than a quarter, and where it is laid its beak leads along the heading', () => {
    for (let k = -32; k <= 32; k++) {
      const angle = (k * Math.PI) / 16, h = headingOf(angle);
      expect(Math.abs(h.rot)).toBeLessThanOrEqual(QUARTER + 1e-12);
      // the picture's own way is +x; mirrored it is -x; then turned by rot
      const x = h.facing * Math.cos(h.rot), y = h.facing * Math.sin(h.rot);
      expect(x).toBeCloseTo(Math.cos(angle), 9);
      expect(y).toBeCloseTo(Math.sin(angle), 9);
    }
  });

  it('is asked of the Crow-Swarm\'s body and of no other', () => {
    expect(regularBody(CROW.id, CROW.part).turned).toBe(true);
    expect(regularBody(CROW.id, CROW.part).clips.level).toBe(true);
    expect(regularBody('enemy_la1_boar_raider', 'body-la1-boar-raider').turned).toBeUndefined();
    expect(() => regularBody(CROW.id, CROW.part, true)).toThrow();
  });
});
