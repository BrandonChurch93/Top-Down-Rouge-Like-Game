// The Flier column of the plan's clip table (game-plan/ENEMIES-behaviours.md l.622 to l.630, the column `Flier`)
// and the body of land 1 that plays it, the Rookery Gargoyle (EN2-3; the card Dive, Flier, l.438 to l.447): the
// counts, rates and times against the table's own words; the idle that reuses the wingbeats (l.624); the
// strike whose first key is held until the landing (l.627, `with Dive S1 held until landing`; l.445, `Hold S1
// for 0.18 s, then divide remaining 0.10 s across S2 onward`), the hold read by its name from the data.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, settingNumber } from '../../../src/data/index';
import behaviours from '../../../src/data/plan-tables/ENEMIES-behaviours.json';
import { ticksOf } from '../../../src/sim/contract/ticks';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { clipsOf, frameOf, keyAt, poseAt } from '../../../src/world/bodies/clip';
import { FLIER_CLASS, GAITS, bodyOfPlan, cardTicks, drawnLengthL, edgeAndShadow, flierClipTable, regularClipTable, stepHz } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { ClipTable } from '../../../src/world/bodies/plan';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOKERY = { id: 'enemy_la1_rookery_gargoyle', role: 'Flier', card: 'Dive, Flier' } as const;
const COLUMN = 'Flier';

/** The cell of the clip table's Flier column whose row begins with `row`, as the data carries the plan's words. */
function words(row: string): string {
  const t = behaviours.tables.find((x) => x.header.includes(COLUMN) && x.header.includes('Clip'))!;
  return t.rows.find((r) => r[0]!.startsWith(row))![t.header.indexOf(COLUMN)]!;
}

describe('the Flier column of the clip table', () => {
  const t = flierClipTable();

  it('is the column of the behaviour\'s own name', () => {
    expect(FLIER_CLASS).toBe(COLUMN);
    expect(bodyOfPlan(ROOKERY.id).role).toBe(FLIER_CLASS);
  });

  it('reads its counts, rates and times from the column\'s own words', () => {
    expect(words('Move')).toContain(`${t.moveKeys} frames, ${t.movePoseRate.Run} frames/s.`);
    expect(words('Idle')).toContain(`Reuse the ${t.idleKeys} wingbeats at ${t.idlePoseRate} frames/s`);
    expect(words('Arrival')).toContain(`${t.arrivalKeys} over \`arrival_grace_s\``);
    expect(t.arrivalS).toBe(settingNumber('arrival_grace_s'));
    expect(words('Wind-up')).toContain(`${t.tellKeys} / ${t.strikeKeys} / ${t.recoveryKeys}, with Dive S1 held until landing`);
    expect(words('Hit')).toContain(`${t.hitKeys} over ${t.hitS.toFixed(2)} s`);
    expect(words('Death')).toContain(`${t.deathKeys} over ${t.deathS.toFixed(2)} s`);
  });

  it('beats its wings at one rate whatever the gait: the column writes one rate and names no gait (red control: the regular\'s rates differ by the gait)', () => {
    expect(GAITS.map((g) => t.movePoseRate[g])).toEqual(GAITS.map(() => t.movePoseRate.Run));
    expect(t.movePoseRate.Run).toBeGreaterThan(0);
    expect(new Set(GAITS.map((g) => regularClipTable().movePoseRate[g])).size).toBeGreaterThan(1);
  });

  it('says that the idle reuses the wingbeats and that the strike\'s first key is held (red control: the regular\'s says neither)', () => {
    expect(t.idleReusesMove).toBe(true);
    expect(t.idleKeys).toBe(t.moveKeys);
    expect(t.firstStrikeKeyHeld).toBe(true);
    const regular: ClipTable = regularClipTable();
    expect(regular.idleReusesMove ?? false).toBe(false);
    expect(regular.firstStrikeKeyHeld ?? false).toBe(false);
  });

  it('is another table than the regular\'s: more keys of the move, a longer death', () => {
    const r = regularClipTable();
    expect(t.moveKeys).toBeGreaterThan(r.moveKeys);
    expect(t.deathS).toBeGreaterThan(r.deathS);
    expect(t.deathKeys).toBe(r.deathKeys);
  });
});

describe('the Rookery Gargoyle of the plan', () => {
  it('is a Flier by its roster\'s behaviour, a Light body on the Run, with the Dive as its card (red control: a Boar Raider is none)', () => {
    expect(bodyOfPlan(ROOKERY.id)).toMatchObject({ role: ROOKERY.role, className: 'Light', gait: 'Run', flier: true, heavy: false, drawnClass: 'Light', cards: [ROOKERY.card] });
    expect(bodyOfPlan('enemy_la1_boar_raider').flier).toBe(false);
    expect(bodyOfPlan('enemy_la1_ogre_knight').flier).toBe(false);
  });
});

describe('the clips of a Flier', () => {
  const t = flierClipTable(), hz = stepHz();
  const c = clipsOf(bodyOfPlan(ROOKERY.id), t);

  it('beats the six wingbeats at the column\'s rate, evenly', () => {
    expect(c.move.name).toBe('move');
    expect(c.move.loop).toBe(true);
    expect(c.move.starts.length).toBe(t.moveKeys);
    expect(c.move.ticks).toBeCloseTo((t.moveKeys * hz) / t.movePoseRate.Run!, 9);
    for (let k = 0; k < t.moveKeys; k++) expect(c.move.starts[k]).toBeCloseTo((c.move.ticks * k) / t.moveKeys, 9);
  });

  it('idles on the SAME wingbeats at the idle\'s slower rate: the clip names the move\'s keys, and no idle key is asked of the painter', () => {
    expect(c.idle.name).toBe('move');
    expect(c.idle.loop).toBe(true);
    expect(c.idle.starts.length).toBe(t.moveKeys);
    expect(c.idle.ticks).toBeCloseTo((t.moveKeys * hz) / t.idlePoseRate, 9);
    expect(c.idle.ticks).toBeGreaterThan(c.move.ticks);
  });

  it('times the arrival, the hit and the death by the column', () => {
    expect(c.arrival.starts.length).toBe(t.arrivalKeys);
    expect(c.hit.starts.length).toBe(t.hitKeys);
    expect(c.hit.ticks).toBe(ticksOf(t.hitS));
    expect(c.death.starts.length).toBe(t.deathKeys);
    expect(c.death.ticks).toBe(ticksOf(t.deathS));
  });

  it('holds S1 of the Dive until the landing, then parts what is left of the strike evenly over S2 onward (l.445)', () => {
    const dive = c.attacks.get(ROOKERY.card)!;
    const times = cardTicks(ROOKERY.card);
    const hold = ticksOf(enemyCardNumber(ROOKERY.card, 'Frames to draw', 'for_s'));
    expect(hold).toBeGreaterThan(0);
    expect(hold).toBeLessThan(times.strike);
    expect(dive.strike.starts.length).toBe(t.strikeKeys);
    expect(dive.strike.ticks).toBe(times.strike);
    expect(dive.strike.starts[0]).toBe(0);
    expect(dive.strike.starts[1]).toBe(hold);
    const rest = (times.strike - hold) / (t.strikeKeys - 1);
    for (let k = 1; k < t.strikeKeys; k++) expect(dive.strike.starts[k]).toBeCloseTo(hold + rest * (k - 1), 9);
    // S1 on every tick of the descent, S2 on the tick the feet touch
    for (let tick = 0; tick < hold; tick++) expect(keyAt(dive.strike, tick)).toBe(0);
    expect(keyAt(dive.strike, hold)).toBe(1);
    expect(keyAt(dive.strike, times.strike - 1)).toBe(t.strikeKeys - 1);
    // red control: an even strike of the same count would leave S1 before the landing
    expect((times.strike * 1) / t.strikeKeys).toBeLessThan(hold);
  });

  it('keeps the wind-up and the recovery as every card\'s: three keys each, the recovery even', () => {
    const dive = c.attacks.get(ROOKERY.card)!;
    const times = cardTicks(ROOKERY.card);
    expect(dive.windup.starts.length).toBe(t.tellKeys);
    expect(dive.recovery.starts.length).toBe(t.recoveryKeys);
    for (let k = 0; k < t.recoveryKeys; k++) expect(dive.recovery.starts[k]).toBeCloseTo((times.recovery * k) / t.recoveryKeys, 9);
  });

  it('leaves a regular\'s clips as they were: its idle its own keys, its strike even (red control)', () => {
    const boar = clipsOf(bodyOfPlan('enemy_la1_boar_raider'));
    expect(boar.idle.name).toBe('idle');
    const [card] = [...boar.attacks.values()];
    for (let k = 0; k < card!.strike.starts.length; k++) expect(card!.strike.starts[k]).toBeCloseTo((card!.strike.ticks * k) / card!.strike.starts.length, 9);
  });
});

// THE HEIGHT (PICK, the lead's yes of Dec 5, 2026, 8:27 AM MT: "its own drawn length read by name, down over
// S1's first 0.18 s, up at R3, down over the death; no new number"): a Flier is drawn its own drawn length over
// its ground point, where its shadow lies (l.436, "Its shadow clings to the floor, always present"). `lift` of
// a pose is that height as a share of the body's drawn length: 1 in flight, 0 on the ground.
describe('the height of a Flier over its shadow', () => {
  const t = flierClipTable();
  const c = clipsOf(bodyOfPlan(ROOKERY.id), t);
  const dive = c.attacks.get(ROOKERY.card)!;
  const times = cardTicks(ROOKERY.card);
  const hold = ticksOf(enemyCardNumber(ROOKERY.card, 'Frames to draw', 'for_s'));
  const sq = c.motion.squashShare;
  const lift = (at: Parameters<typeof poseAt>[1], now: number): number => poseAt(c, at, now).lift ?? 0;

  it('says so of its clips, and a body of the ground does not (red control)', () => {
    expect(c.aloft).toBe(true);
    const boar = clipsOf(bodyOfPlan('enemy_la1_boar_raider'));
    expect(boar.aloft).toBe(false);
    for (const now of [0, 7, 31]) expect(poseAt(boar, { id: 3 }, now).lift).toBeUndefined();
  });

  it('flies at its own drawn length, bobbing slightly within the squash limit while the wings beat, and is not squashed about its feet in flight (l.623)', () => {
    const seen: number[] = [];
    for (let now = 0; now < c.move.ticks * 2; now++) {
      const p = poseAt(c, { id: 5 }, now);
      expect(p.clip).toBe('move');
      expect(p.squash).toBe(0);
      expect(Math.abs((p.lift ?? 0) - 1)).toBeLessThanOrEqual(sq + 1e-12);
      seen.push(p.lift ?? 0);
    }
    expect(Math.max(...seen)).toBeGreaterThan(1);
    expect(Math.min(...seen)).toBeLessThan(1);
  });

  it('idles on its wingbeats at the same height: the frame is a wingbeat\'s, never an idle key\'s; held in ice it hangs in the first wingbeat', () => {
    for (let now = 0; now < c.idle.ticks; now++) {
      const p = poseAt(c, { id: 5, speed: 0 }, now);
      expect(frameOf(p)).toMatch(/^move-[1-6]$/);
      expect(Math.abs((p.lift ?? 0) - 1)).toBeLessThanOrEqual(sq + 1e-12);
    }
    const all = new Set(Array.from({ length: Math.ceil(c.idle.ticks) }, (_, now) => frameOf(poseAt(c, { id: 5, speed: 0 }, now))));
    expect(all.size).toBe(t.moveKeys);
    const held = poseAt(c, { id: 5, held: true }, 12);
    expect(frameOf(held)).toBe('move-1');
    expect(held.lift).toBe(1);
  });

  it('stays at its height through the whole tell (l.442, W3 "stays above striking height"), through a hit (l.628, "flight does not suddenly touch ground") and through its arrival', () => {
    for (let left = times.tell; left > 0; left--) expect(lift({ id: 1, state: 'tell', until: 1000, card: ROOKERY.card }, 1000 - left)).toBe(1);
    for (let k = 0; k < c.hit.ticks; k++) expect(lift({ id: 1, hitAt: 50 }, 50 + k)).toBe(1);
    for (let k = 0; k < c.arrival.ticks; k++) expect(lift({ id: 1, since: 50 }, 50 + k)).toBe(1);
  });

  it('comes down over S1, the strike\'s harmless first part, and stands on the ground from the tick its feet touch (l.443)', () => {
    const at = { id: 1, state: 'strike' as const, until: 1000, card: ROOKERY.card };
    const from = 1000 - times.strike;
    expect(lift(at, from)).toBe(1);
    let last = 1;
    for (let k = 1; k < hold; k++) {
      const now = lift(at, from + k);
      expect(now).toBeLessThan(last);
      expect(now).toBeGreaterThan(0);
      last = now;
    }
    expect(lift(at, from + hold / 2)).toBeCloseTo(1 / 2, 9);
    for (let k = hold; k < times.strike; k++) expect(lift(at, from + k)).toBe(0);
    expect(dive.strike.starts[1]).toBe(hold);
  });

  it('stays down through R1 and R2 and climbs over R3 to its height at the recovery\'s end (l.444, "R3 kicks away into the original orbit")', () => {
    const at = { id: 1, state: 'recover' as const, until: 1000, card: ROOKERY.card };
    const from = 1000 - times.recovery, r3 = dive.recovery.starts[t.recoveryKeys - 1]!;
    for (let k = 0; k <= r3; k++) expect(lift(at, from + k)).toBe(0);
    let last = 0;
    for (let k = Math.floor(r3) + 1; k < times.recovery; k++) {
      const now = lift(at, from + k);
      expect(now).toBeGreaterThan(last);
      expect(now).toBeLessThan(1);
      last = now;
    }
    expect(lift(at, 1000)).toBe(1);
  });

  it('falls over its death and lies on the ground from the last key on (l.629, "wings close on the drop, body settles at its own ground point")', () => {
    const last = c.death.starts[t.deathKeys - 1]!;
    expect(lift({ id: 1, deadAt: 200 }, 200)).toBe(1);
    let before = 1;
    for (let k = 1; k < last; k++) {
      const now = lift({ id: 1, deadAt: 200 }, 200 + k);
      expect(now).toBeLessThan(before);
      before = now;
    }
    for (let k = Math.ceil(last); k <= c.death.ticks; k++) expect(lift({ id: 1, deadAt: 200 }, 200 + k)).toBe(0);
  });
});

describe('the Rookery Gargoyle\'s body', () => {
  const body = regularBody(ROOKERY.id, 'body-la1-rookery-gargoyle');

  it('plays the Flier column at the Light row\'s length', () => {
    const t = flierClipTable();
    expect(body.clips.aloft).toBe(true);
    expect(body.clips.move.starts.length).toBe(t.moveKeys);
    expect(body.clips.idle.name).toBe('move');
    expect(body.drawnL).toBe(drawnLengthL('Light'));
    expect(body.elite).toBe(false);
  });

  it('is drawn its lift times its drawn length over its ground point, every picture of the body, and its shadow on the ground under it', () => {
    const frames: FrameBook = (name) => ({ wL: name === SHADOW_FRAME ? 1 : 2, hL: name === SHADOW_FRAME ? 1 / 2 : 1, ax: 1 / 2, ay: name === SHADOW_FRAME ? 1 / 2 : 1 });
    const laid: { name: string; x: number; y: number }[] = [];
    const sink = { now: 0, picture: (name: string, x: number, y: number) => { laid.push({ name, x, y }); } } as unknown as WorldSink;
    const item = { kind: 'enemy', id: 5, x: 10, y: 20, size: 0, facing: 1, flags: 0, look: ROOKERY.id, form: 'regular' } as unknown as WorldItem;
    regularPainter(body, frames)(item, sink);
    const lift = poseAt(body.clips, { id: 5 }, 0).lift!;
    expect(lift).toBeGreaterThan(0);
    const shadow = laid.filter((p) => p.name === SHADOW_FRAME), own = laid.filter((p) => p.name !== SHADOW_FRAME);
    expect(shadow.map((p) => [p.x, p.y])).toEqual([[10, 20]]);
    expect(own.length).toBeGreaterThan(0);
    for (const p of own) {
      expect(p.x).toBe(10);
      expect(p.y).toBeCloseTo(20 - lift * body.drawnL, 12);
    }
    // red control: a body of the ground is laid at its ground point
    const ground: typeof laid = [];
    const boar = regularBody('enemy_la1_boar_raider', 'body-la1-boar-raider');
    regularPainter(boar, frames)({ ...item, look: 'enemy_la1_boar_raider' } as WorldItem, { now: 0, picture: (name: string, x: number, y: number) => { ground.push({ name, x, y }); } } as unknown as WorldSink);
    for (const p of ground) expect(p.y).toBe(20);
  });

  // The lead's ruling of Dec 5, 2026, 1:52 PM MT, D: "The shadow of a body aloft at the strength of
  // shot_shadow_alpha by name in place of the contact shadow: YES, red first, no new number; it holds for every
  // Flier and for the crows." PICK (the plan gives a landing no strength of its own): between the ground and its
  // own drawn length the strength goes evenly from the contact shadow's to the shot shadow's by the pose's lift,
  // so the shadow does not jump the tick a Flier lands or leaves.
  it('wears its shadow at the strength of shot_shadow_alpha while aloft, the contact shadow\'s on the ground, and between them by its lift', () => {
    const frames: FrameBook = (name) => ({ wL: name === SHADOW_FRAME ? 1 : 2, hL: name === SHADOW_FRAME ? 1 / 2 : 1, ax: 1 / 2, ay: name === SHADOW_FRAME ? 1 / 2 : 1 });
    const strengthOf = (painter: ReturnType<typeof regularPainter>, item: WorldItem, now: number): number => {
      const laid: number[] = [];
      painter(item, { now, picture: (name: string, _x: number, _y: number, _w: number, _h: number, _rot: number, _rgb: number, alpha: number) => { if (name === SHADOW_FRAME) laid.push(alpha); } } as unknown as WorldSink);
      expect(laid.length).toBe(1);
      return laid[0]!;
    };
    const aloft = settingNumber('shot_shadow_alpha'), contact = edgeAndShadow().shadowAlpha;
    expect(aloft).not.toBe(contact);
    const item = { kind: 'enemy', id: 5, x: 10, y: 20, size: 0, facing: 1, flags: 0, look: ROOKERY.id, form: 'regular' } as unknown as WorldItem;
    // a Flier in flight: by its lift, whole at its own drawn length and over it (its breath lifts and sinks it by a
    // small share of its length: the strength follows the lift under one length and never passes the shot shadow's)
    const mix = (lift: number): number => contact + (aloft - contact) * Math.min(1, lift);
    let whole = 0;
    for (let now = 0; now < 240; now++) {
      const lift = poseAt(body.clips, { id: 5 }, now).lift!;
      const got = strengthOf(regularPainter(body, frames), item, now);
      expect(got).toBeCloseTo(mix(lift), 12);
      expect(got).toBeLessThanOrEqual(aloft);
      if (lift >= 1) { whole++; expect(got).toBeCloseTo(aloft, 12); }
    }
    expect(whole).toBeGreaterThan(0);
    // a Flier's death falls: at its last key it lies on the ground and wears the contact shadow times its fade
    const dead = { ...item, deadAt: 100 } as unknown as WorldItem;
    const last = body.clips.death.starts[body.clips.death.starts.length - 1]!;
    const half = 100 + Math.round(last / 2);
    const liftAt = poseAt(body.clips, { id: 5, deadAt: 100 }, half), down = poseAt(body.clips, { id: 5, deadAt: 100 }, 100 + last);
    expect(liftAt.lift!).toBeGreaterThan(0);
    expect(liftAt.lift!).toBeLessThan(1);
    expect(down.lift).toBe(0);
    const deadPainter = regularPainter(body, frames);
    expect(strengthOf(deadPainter, dead, half)).toBeCloseTo((contact + (aloft - contact) * liftAt.lift!) * liftAt.alpha, 12);
    expect(strengthOf(deadPainter, dead, 100 + last)).toBeCloseTo(contact * down.alpha, 12);
    // a crow of a sweep flies level: the same strength
    const crow = regularBody('enemy_la1_carrion_crow_swarm', 'body-la1-carrion-crow-swarm');
    expect(strengthOf(regularPainter(crow, frames), { ...item, look: 'enemy_la1_carrion_crow_swarm' } as WorldItem, 7)).toBeCloseTo(aloft, 12);
    // red control: a body of the ground wears the contact shadow
    const boar = regularBody('enemy_la1_boar_raider', 'body-la1-boar-raider');
    expect(strengthOf(regularPainter(boar, frames), { ...item, look: 'enemy_la1_boar_raider' } as WorldItem, 0)).toBeCloseTo(contact, 12);
  });
});
