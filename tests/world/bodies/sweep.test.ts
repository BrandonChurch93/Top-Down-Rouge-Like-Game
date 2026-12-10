// The Carrion Crow-Swarm (EN2-4; game-plan/ENEMIES-rosters.md l.106 to l.112), the body of the Crow Sweep
// (game-plan/ENEMIES-behaviours.md l.112 to l.121): what the plan gives its painter (the event's own card, the
// card's counts of keys `5 / 3 / 3`, the lane's warning as its tell, the strike's loop at the card's pose rate),
// the pose at each state the rules give a bird (src/sim/enemies/crow.ts: tell, strike, recover), its level
// flight, and how a picture painted facing right is laid for each of the four headings of a sweep
// (src/sim/director/sweep.ts).
// THE LEAD'S RULINGS OF Dec 5, 2026, 4:05 PM MT, held below: (1) one crow a body; (2) the hang, ruled half the drawn
// length and since a PICK of three quarters after the outline's judge (clip.ts, LEVEL_HANG: to be ruled); (3) each body drawn loose off its place by its id, a body radius at the most, the shadow with the body,
// "a bodys drawn place is a function of its id alone and never of the frame"; (4) keys 5 / 3 / 3, hit 2, death 3
// of the one crow. Its part (assets-src/body-la1-carrion-crow-swarm/) is read as files; nothing here reads a pack.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { attackCard, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { LEVEL_HANG, clipsOf, frameOf, keyAt, poseAt, sweepClipsOf } from '../../../src/world/bodies/clip';
import { bodyOfPlan, bodyRadiusL, drawnLengthL, flierClipTable, lineNumber, regularClipTable, stepHz, sweepClipTable } from '../../../src/world/bodies/plan';
import { PAINTED } from '../../../src/world/bodies/index';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, headingOf, looseOf, regularBody, regularPainter } from '../../../src/world/bodies/regular';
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

  // THE HANG (the lead's ruling of Dec 5, 2026, 4:05 PM MT, 2: "THE HANG: half the drawn length, YES"; before it
  // the bird flew its whole drawn length up, as a Flier). `high` is its share of that flight, by which its shadow
  // wears the shot shadow's strength (regular.ts; flier.test.ts holds the strength).
  // THE HANG IN FORCE IS ONE THE OUTLINE'S JUDGE MEASURED CLEAR OF ITS GATE (the lead's ruling of Dec 4, 2026,
  // 2:47 PM MT, THE OUTLINE: a body under its gate is mended at the body). The painter's PICK of Dec 5, 2026,
  // 10:00 PM MT, to be ruled: three quarters. The half the lead ruled lays the bird's lower wing over its own
  // shadow and falls under the gate; the two runs of the judge are said in the part's proof/hang-measures.json
  // (hang-proof.py), which this holds the constant to: a hang the judge has not measured, or one it stopped on, is red.
  it('hangs by a share of its drawn length that the outline\'s judge measured clear of the gate (red control: the half the judge stopped on)', () => {
    const said = JSON.parse(readFileSync(join(process.cwd(), 'assets-src', CROW.part, 'proof', 'hang-measures.json'), 'utf8')) as {
      hangs: string[]; judge: Record<string, { gate: number; underGate: string[]; windows: Record<string, { lowestCut: number }> }>;
    };
    const share = (words: string): number => { const [a, b] = words.split(' / ').map(Number); return a! / b!; };
    const clear = (words: string): boolean => said.judge[words]!.underGate.length === 0 && Object.values(said.judge[words]!.windows).every((w) => w.lowestCut >= said.judge[words]!.gate);
    const inForce = said.hangs.filter((h) => share(h) === LEVEL_HANG);
    expect(inForce, 'the judge has not measured the hang in force: run it and hang-proof.py again').toHaveLength(1);
    expect(clear(inForce[0]!)).toBe(true);
    expect(Object.keys(said.judge[inForce[0]!]!.windows).sort()).toEqual(['ipad', 'phoneSideways', 'phoneUpright', 'wide']);
    // the control: the half was measured too, and the judge stopped on it
    const half = said.hangs.filter((h) => share(h) === 1 / 2);
    expect(half).toHaveLength(1);
    expect(clear(half[0]!)).toBe(false);
  });

  it('hangs that share of its own drawn length over its ground point in every state and falls to the ground over its death', () => {
    for (const state of ['tell', 'strike', 'recover'] as const) {
      const p = poseAt(clips, { id: 0, state, until: 50 }, 40);
      expect(p.lift).toBe(LEVEL_HANG);
      expect(p.high).toBe(1);
    }
    expect(poseAt(clips, { id: 0 }, 3).lift).toBe(LEVEL_HANG);
    const last = clips.death.starts[clips.death.starts.length - 1]!;
    expect(poseAt(clips, { id: 0, deadAt: 100 }, 100).lift).toBe(LEVEL_HANG);
    expect(poseAt(clips, { id: 0, deadAt: 100 }, 100).high).toBe(1);
    expect(poseAt(clips, { id: 0, deadAt: 100 }, 100 + last).lift).toBe(0);
    expect(poseAt(clips, { id: 0, deadAt: 100 }, 100 + last).high).toBe(0);
    expect(poseAt(clips, { id: 0, deadAt: 100 }, 100 + clips.death.ticks).lift).toBe(0);
    let before = LEVEL_HANG;
    for (let now = 100; now <= 100 + clips.death.ticks; now++) { const l = poseAt(clips, { id: 0, deadAt: 100 }, now).lift!; expect(l).toBeLessThanOrEqual(before); before = l; }
  });

  // A bird's whole life is an act (src/sim/enemies/crow.ts: tell, strike, recover from the tick its flock forms),
  // and the rules let it be struck in any of them (it is a plain body of Fodder health; nothing there makes it
  // untargetable). PICK (the lead's ruling 4 gives it two keys of a hit; a body of the ground plays no hit over
  // an act): a bird plays its hit's keys over whatever act it is in, for the hit's own time, and flies on.
  it('recoils on its two hit keys over whatever act it is in, then flies on (red control: a body of the ground plays its act through a hit)', () => {
    for (const state of ['tell', 'strike', 'recover'] as const) {
      const seen: number[] = [];
      for (let now = 100; now < 100 + clips.hit.ticks; now++) {
        const p = poseAt(clips, { id: 0, state, until: 400, card: CROW.card, hitAt: 100 }, now);
        expect(p.clip, state).toBe('hit');
        expect(p.squash).toBe(0);
        expect(p.lift).toBe(LEVEL_HANG);
        if (seen[seen.length - 1] !== p.key) seen.push(p.key);
      }
      expect(seen).toEqual(Array.from({ length: t.hitKeys }, (_, k) => k));
      expect(poseAt(clips, { id: 0, state, until: 400, card: CROW.card, hitAt: 100 }, 100 + clips.hit.ticks).clip).not.toBe('hit');
    }
    // a dead bird plays its death, not its hit
    expect(poseAt(clips, { id: 0, state: 'strike', until: 400, hitAt: 100, deadAt: 100 }, 101).clip).toBe('death');
    const boar = bodyOfPlan('enemy_la1_boar_raider'), ground = clipsOf(boar, regularClipTable());
    expect(poseAt(ground, { id: 0, state: 'tell', until: 400, card: boar.cards[0], hitAt: 100 }, 101).clip).toBe('windup');
  });

  // The card paints a flock no arrival (5 / 3 / 3; the Flier's count stands in the table and no key of it is
  // painted): a bird that has just come on screen is in its flight, never in a key its part does not hold.
  it('plays no arrival: a bird just on screen, in an act or in none, is in a clip its part holds', () => {
    const held = new Set(['windup', 'strike', 'recovery', 'hit', 'death']);
    for (let now = 200; now < 200 + clips.arrival.ticks + 2; now++) {
      for (const at of [{ id: 3, since: 200 }, { id: 3, since: 200, speed: 0 }, { id: 3, since: 200, state: 'strike' as const, until: 900 }, { id: 3, since: 200, hitAt: 200 }, { id: 3, since: 200, deadAt: 200 }]) {
        expect(held.has(poseAt(clips, at, now).clip), JSON.stringify(at)).toBe(true);
      }
    }
    // red control: a body of the ground does play its arrival
    const boar = bodyOfPlan('enemy_la1_boar_raider');
    expect(poseAt(clipsOf(boar, regularClipTable()), { id: 3, since: 200 }, 201).clip).toBe('arrival');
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

// THE LEAD'S RULING OF Dec 5, 2026, 4:05 PM MT, 3: "DRAWN LOOSE BY THE ID: YES, a body radius at the most, the
// shadow with the body; no rule changes; red first that a bodys drawn place is a function of its id alone and
// never of the frame." The rules form a sweep in ranks abreast (src/sim/director/sweep.ts); drawn on their
// places the birds stand as a grid.
describe('a bird drawn loose off its place in its sweep', () => {
  const RADIUS = bodyRadiusL(bodyOfPlan(CROW.id).className);
  const frames: FrameBook = (name) => ({ wL: name === SHADOW_FRAME ? 1 : 2, hL: name === SHADOW_FRAME ? 1 / 2 : 1, ax: 1 / 2, ay: 1 / 2 });
  /** Where the painter lays the shadow and every picture of the body for `item` at `now`. */
  const laidOf = (painter: ReturnType<typeof regularPainter>, item: WorldItem, now: number): { shadow: [number, number][]; own: [number, number][] } => {
    const shadow: [number, number][] = [], own: [number, number][] = [];
    const put = (name: string, x: number, y: number): void => { (name === SHADOW_FRAME ? shadow : own).push([x, y]); };
    painter(item, { now, picture: put, shapeOf: put } as unknown as WorldSink);
    return { shadow, own };
  };
  const item = (id: number, more: object = {}): WorldItem => ({ kind: 'enemy', id, x: 10, y: 20, size: RADIUS, facing: 1, flags: 0, angle: 0, look: CROW.id, form: 'event', ...more }) as unknown as WorldItem;

  it('has a body radius to be loose by', () => {
    expect(RADIUS).toBeGreaterThan(0);
  });

  it('is moved by its id alone, never farther than the radius given, and not at all with no radius', () => {
    const ways = new Set<string>();
    for (let id = 0; id <= 400; id++) {
      const [x, y] = looseOf(id, RADIUS);
      expect(looseOf(id, RADIUS)).toEqual([x, y]);
      expect(Math.hypot(x, y)).toBeLessThanOrEqual(RADIUS + 1e-12);
      expect(looseOf(id, 0).map(Math.abs)).toEqual([0, 0]);
      // a larger radius moves it the same way, farther by the same share
      const [x2, y2] = looseOf(id, RADIUS * 2);
      expect(x2).toBeCloseTo(x * 2, 12);
      expect(y2).toBeCloseTo(y * 2, 12);
      ways.add(`${x.toFixed(6)},${y.toFixed(6)}`);
    }
    // no two of them stand the same way off
    expect(ways.size).toBe(401);
  });

  it('fills the round of its radius: the bodies of one sweep stand to every side and near and far (the largest sweep the rules form)', () => {
    const size = (JSON.parse(readFileSync('src/data/settings.json', 'utf8')) as Record<string, { value: { from: number; to: number } }>)['ev_stampede_size']!.value.to;
    expect(size).toBeGreaterThan(1);
    for (const first of [1, 57, 1300]) {
      const quarters = new Set<number>();
      let near = 0, far = 0;
      for (let id = first; id < first + size; id++) {
        const [x, y] = looseOf(id, RADIUS);
        quarters.add((x >= 0 ? 0 : 1) + (y >= 0 ? 0 : 2));
        if (Math.hypot(x, y) < RADIUS / 2) near++; else far++;
      }
      expect(quarters.size).toBe(4);
      expect(near).toBeGreaterThan(0);
      expect(far).toBeGreaterThan(0);
    }
  });

  it('is laid by the painter that far off its item, the shadow with the body, the same at every tick and in every state', () => {
    const body = regularBody(CROW.id, CROW.part), painter = regularPainter(body, frames);
    for (const id of [1, 2, 7, 19, 333]) {
      const [lx, ly] = looseOf(id, RADIUS);
      expect(Math.hypot(lx, ly)).toBeGreaterThan(0);
      const moments = [
        [item(id, { state: 'tell', until: 300, card: CROW.card }), 250], [item(id, { state: 'strike', until: 900, card: CROW.card }), 300],
        [item(id, { state: 'strike', until: 900, card: CROW.card }), 301], [item(id, { state: 'strike', until: 900, card: CROW.card }), 640.5],
        [item(id, { state: 'strike', until: 900, card: CROW.card, hitAt: 400 }), 401], [item(id, { state: 'recover', until: 950, card: CROW.card }), 930],
        [item(id), 12], [item(id, { state: 'strike', until: 900, card: CROW.card, angle: QUARTER }), 300], [item(id, { state: 'strike', until: 900, card: CROW.card, angle: Math.PI }), 300],
      ] as const;
      for (const [it0, now] of moments) {
        const { shadow, own } = laidOf(painter, it0, now);
        const lift = poseAt(body.clips, { id, state: it0.state as 'tell', until: it0.until, card: it0.card, hitAt: it0.hitAt }, now).lift!;
        expect(shadow).toHaveLength(1);
        expect(shadow[0]![0]).toBeCloseTo(10 + lx, 12);
        expect(shadow[0]![1]).toBeCloseTo(20 + ly, 12);
        expect(own.length).toBeGreaterThan(0);
        for (const [x, y] of own) {
          expect(x).toBeCloseTo(10 + lx, 12);
          expect(y).toBeCloseTo(20 + ly - lift * body.drawnL, 12);
        }
      }
      // where the item moves, the drawn place moves with it and by no more
      const moved = laidOf(painter, item(id, { x: 13, y: 24, state: 'strike', until: 900, card: CROW.card }), 300);
      expect(moved.shadow[0]![0]).toBeCloseTo(13 + lx, 12);
      expect(moved.shadow[0]![1]).toBeCloseTo(24 + ly, 12);
    }
  });

  it('falls dead to its own loose place on the ground', () => {
    const body = regularBody(CROW.id, CROW.part), painter = regularPainter(body, frames);
    const [lx, ly] = looseOf(7, RADIUS), last = body.clips.death.starts[body.clips.death.starts.length - 1]!;
    const { shadow, own } = laidOf(painter, item(7, { deadAt: 100 }), 100 + last);
    expect(shadow[0]![0]).toBeCloseTo(10 + lx, 12);
    for (const [x, y] of own) { expect(x).toBeCloseTo(10 + lx, 12); expect(y).toBeCloseTo(20 + ly, 12); }
  });

  // THE DEAD HEADING (the lead's ct48 of Dec 10, 2026, 2:57 AM MT, by the contract builder's mail of 3:10 AM:
  // "every dead body's `angle` is its living item's last", src/contracts/world.ts, WorldItem.angle; found by the
  // contract builder at 2:55 AM: a dead item's `angle` was 0, so a bird killed flying any way but right turned to
  // face right as it fell). The painter reads `item.angle` of a turned body dead or alive (regular.ts, `heading`):
  // held here on the painter itself, through the whole of its death.
  it('falls facing the way it flew: a dead bird is mirrored and turned by its item\'s angle as the living one was, on every key of its death', () => {
    const body = regularBody(CROW.id, CROW.part), painter = regularPainter(body, frames);
    /** How every picture of the body is laid: the sign of its width (the mirror) and its turn. */
    const wayOf = (it: WorldItem, now: number): { mirror: number; rot: number }[] => {
      const own: { mirror: number; rot: number }[] = [];
      const put = (name: string, _x: number, _y: number, w: number, _h: number, rot: number): void => { if (name !== SHADOW_FRAME) own.push({ mirror: Math.sign(w), rot }); };
      painter(it, { now, picture: put, shapeOf: put } as unknown as WorldSink);
      return own;
    };
    const death = body.clips.death, DIED = 100;
    const ticks = [...death.starts, death.ticks - 1].map((t) => DIED + t);
    let seen = 0;
    for (const angle of [0, Math.PI, QUARTER, -QUARTER, (3 * Math.PI) / 4, -Math.PI / 4]) {
      const h = headingOf(angle);
      // the living bird a tick before its death, in its strike: the way it flew
      const alive = wayOf(item(7, { angle, state: 'strike', stateSince: 0, until: DIED }), DIED - 1);
      expect(alive.length).toBeGreaterThan(0);
      for (const a of alive) expect(a.mirror).toBe(h.facing);
      for (const now of ticks) {
        const pose = poseAt(body.clips, { id: 7, deadAt: DIED }, now);
        const dead = wayOf(item(7, { angle, deadAt: DIED }), now);
        expect(dead.length).toBeGreaterThan(0);
        for (const d of dead) {
          expect(d.mirror).toBe(h.facing);
          // its turn is the heading's and the pose's own lean, mirrored with it; no other
          expect(d.rot).toBeCloseTo(h.rot + pose.tilt * h.facing, 12);
          seen++;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
    // RED CONTROL, the fault as the scene handed it before the ruling: the dead item of a bird that flew left said
    // the angle 0, and the painter, reading it, laid the bird facing right
    for (const d of wayOf(item(7, { angle: 0, deadAt: DIED }), DIED)) expect(d.mirror).toBe(1);
    for (const d of wayOf(item(7, { angle: Math.PI, deadAt: DIED }), DIED)) expect(d.mirror).toBe(-1);
  });

  it('is asked of a sweep\'s bird alone: a body of the ground and a Flier are laid on their items (red control)', () => {
    for (const [id, part] of [['enemy_la1_boar_raider', 'body-la1-boar-raider'], ['enemy_la1_rookery_gargoyle', 'body-la1-rookery-gargoyle']] as const) {
      const { shadow } = laidOf(regularPainter(regularBody(id, part), frames), item(7, { look: id, form: 'regular' }), 12);
      expect(shadow).toEqual([[10, 20]]);
    }
  });
});

// THE PART (assets-src/body-la1-carrion-crow-swarm/): the one crow's keys by the card's counts and the lead's
// ruling 4, at the Fodder's drawn length along the crow's own length, about the canvas' middle.
describe('the one crow\'s part', () => {
  const PART = `assets-src/${CROW.part}`;
  const read = <T>(file: string): T => JSON.parse(readFileSync(join(PART, file), 'utf8')) as T;
  const part = read<{ part: string; pack: string; size: { px: number; L: number }; anchor: [number, number]; frames: { name: string; file: string; from: string }[]; looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[] }>('part.json');
  const index = read<{ canvas: { width: number; height: number }; sheets: Record<string, { sha256: string; lengthPx: number }>; keys: Record<string, { sheet: string; sheetSha256: string; box: [number, number, number, number]; scaledAs?: string }> }>('keys/index.json');
  const t = sweepClipTable(CROW.card);

  it('is the line of the painted bodies for the Crow-Swarm, in land 1\'s pack', () => {
    const line = PAINTED.find((b) => b.id === CROW.id);
    expect(line).toMatchObject({ pack: 'la1', part: CROW.part });
    expect(line!.forms).toContain('event');
    expect(line!.elite ?? false).toBe(false);
    expect(part.part).toBe(CROW.part);
    expect(part.pack).toBe('la1');
  });

  it('holds the card\'s 5 / 3 / 3, two keys of a hit and three of a death, and no key of a walk, an idle or an arrival', () => {
    expect(part.looks).toHaveLength(1);
    const sets = part.looks[0]!.sets, named = (clip: string, n: number): string[] => Array.from({ length: n }, (_, k) => `${clip}-${k + 1}`);
    expect(part.looks[0]).toMatchObject({ kind: 'enemy', look: CROW.id });
    expect(sets).toEqual({ windup: named('windup', t.tellKeys), strike: named('strike', t.strikeKeys), recovery: named('recovery', t.recoveryKeys), hit: named('hit', t.hitKeys), death: named('death', t.deathKeys) });
    const keys = Object.values(sets).flat();
    expect(Object.keys(index.keys).sort()).toEqual(keys.slice().sort());
    // ONE frame a key and no other frame: the key with its outline baked into it (THE BAKED EDGE (the lead's ruling of Dec 6, 2026, 12:49 AM MT; assets-src/body-common/bake.py; baked.test.ts));
    // the key, its outline and its flash are files, the flash a frame of no pack (flash.ts)
    expect((part as { edge?: string }).edge).toBe('baked');
    expect(part.frames.map((f) => f.name).sort()).toEqual(keys.slice().sort());
    for (const f of part.frames) expect(existsSync(join(PART, f.file)), f.file).toBe(true);
    for (const f of part.frames) expect(f.file, f.name).toBe(`baked/${f.name}.png`);
    for (const k of keys) for (const sub of ['keys', 'edge', 'flash']) expect(existsSync(join(PART, sub, `${k}.png`)), `${sub}/${k}.png`).toBe(true);
  });

  it('is a clip of the painter\'s for every set, and every frame the painter can ask is a key of the part', () => {
    const clips = sweepClipsOf(bodyOfPlan(CROW.id)), a = clips.attacks.get(CROW.card)!, sets = part.looks[0]!.sets;
    expect(a.windup.starts).toHaveLength(sets['windup']!.length);
    expect(a.strike.starts).toHaveLength(sets['strike']!.length);
    expect(a.recovery.starts).toHaveLength(sets['recovery']!.length);
    expect(clips.hit.starts).toHaveLength(sets['hit']!.length);
    expect(clips.death.starts).toHaveLength(sets['death']!.length);
    const keys = new Set(Object.values(sets).flat());
    for (let now = 0; now < 400; now++) {
      for (const at of [{ id: 5 }, { id: 5, since: 0 }, { id: 5, speed: 0 }, { id: 5, state: 'tell' as const, until: 399, card: CROW.card }, { id: 5, state: 'strike' as const, until: 399, card: CROW.card }, { id: 5, state: 'recover' as const, until: 399, card: CROW.card }, { id: 5, hitAt: 3, state: 'strike' as const, until: 399 }, { id: 5, deadAt: 10 }, { id: 5, held: true }]) {
        expect(keys.has(frameOf(poseAt(clips, at, now))), `${JSON.stringify(at)} at ${now}`).toBe(true);
      }
    }
  });

  it('is drawn at the Fodder\'s length along the one crow\'s own length, every key at that one length, about the canvas\' middle', () => {
    expect(part.size.L).toBe(drawnLengthL(bodyOfPlan(CROW.id).drawnClass));
    expect(bodyOfPlan(CROW.id).drawnClass).toBe('Fodder');
    for (const [name, sheet] of Object.entries(index.sheets)) expect(sheet.lengthPx, name).toBe(part.size.px);
    expect(part.anchor).toEqual([index.canvas.width / 2, index.canvas.height / 2]);
    // a key that flies straight is the one length long, beak to tail; no key is longer
    for (const [k, key] of Object.entries(index.keys)) {
      expect(key.box[2], k).toBeLessThanOrEqual(part.size.px + 2 * Math.ceil(part.size.px / 20));
      if (key.scaledAs === undefined && !k.startsWith('hit') && !k.startsWith('death') && !k.startsWith('recovery')) expect(key.box[2], k).toBe(part.size.px);
    }
  });

  it('names for every frame the tool\'s untouched file it was cut from, the file the index hashed', () => {
    for (const f of part.frames) {
      const key = index.keys[f.name.replace(/^edge-/, '')]!;
      expect(f.from, f.name).toBe(key.sheet);
      expect(createHash('sha256').update(readFileSync(join(PART, key.sheet))).digest('hex'), key.sheet).toBe(key.sheetSha256);
    }
  });
});
