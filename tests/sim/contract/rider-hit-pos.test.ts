// THE PLACE A HIT ON THE KNIGHT CAME FROM (OWED O199; work/CONTRACT-3-ASKS.md N3, the scene builder's ask;
// the lead's yes of Dec 6, 2026, 9:00 PM MT). The plan: his flinch is "away from the attacker"
// (game-plan/BALANCE-feel.md, Knock on hit), and the kit's request for the rider's item says of its angle
// "or from the hit's place" (kit/REQUESTS.md, R9). The event riderHit named a body (`from`) and no place, so
// a hit no standing body dealt (a mark with no owner, a shot whose owner is gone) was drawn as met head on.
// Two mays and two functions: `pos` on the event riderHit and on the hit handed to rider.hurt (RiderHit);
// hitPlace(shape, x, y), the one reading of where a mark's or a shot's hit comes from for a body at a place;
// riderHitPosStrays(event), the guard, a row of the bed. Additive: a hit sent with no place is what it was.
// Held here: the keys' form, the reading on every shape of a hazard, the guard, that an event is no part of
// the state's hash, the sentence over the event's key with the plan's lines, and that the bed asks the
// guard of every event. The sender (the rider's) and the reader (the scene's) are held by their own tests.
// No number of the game is typed: the sizes are settings of the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { addEnemy, hashState, makeFixture, shapeBox, shapeHoled } from '../../../src/sim/contract/index';
import type { AnyShape, Enemy, Fixture, HazardShape, RiderHit, SimEvent, SimEventBody, Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const ROOT = path.resolve(__dirname, '../../..');
/** Fills of this file's body, no numbers of the game: it stands still, and nothing slows it (a multiplier of one). */
const STILL = 0;
const NO_SLOW = 1;
/** A length of this file's shapes: the body's width. */
const LONG = BODY + BODY;

type RiderHitEvent = Extract<SimEvent, { type: 'riderHit' }>;
/** The reading and the guard this file is about, taken by name so that this file runs where they are not yet. */
const words = contract as unknown as {
  hitPlace: (shape: HazardShape, x: number, y: number) => Vec;
  riderHitPosStrays: (event: SimEventBody) => boolean;
};

/** A body of the enemies' beside the rider: a body of this file, its fills no number of the game. */
function body(f: Fixture): Enemy {
  const at = { x: f.state.rider.pos.x + LONG, y: f.state.rider.pos.y };
  return addEnemy(f.state, {
    body: 'enemy_of_this_file', role: '', hpClass: '', form: 'regular', owner: 'enemies', pos: { ...at }, prev: { ...at }, vel: { x: STILL, y: STILL },
    radius: BODY, hurtRadius: BODY, hp: BODY, maxHp: BODY, spawnTick: f.state.clock.tick, onScreenTick: f.state.clock.tick, targetable: true, contact: true, contactClass: 'Graze',
    slowMult: NO_SLOW, stunUntil: f.state.clock.tick, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** A hit of that body on the rider, as the event says it, with whatever `pos` is handed (none where it is left out). */
function hitEvent(f: Fixture, pos?: unknown): SimEventBody {
  const by = body(f);
  const said = { type: 'riderHit', class: by.contactClass, raw: BODY, taken: BODY, attack: 'contact', from: by.id };
  return (pos === undefined ? said : { ...said, pos }) as SimEventBody;
}

/** The comment over the event riderHit in the contract, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfHit(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/events.ts'), 'utf8');
  const at = text.indexOf("  | { type: 'riderHit';");
  expect(at, 'the line of riderHit in src/sim/contract/events.ts').toBeGreaterThan(-1);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('riderHit.pos: the place a hit on the knight came from', () => {
  it('the key is a may and a pair, on the event and on the hit handed to rider.hurt (held by tsc)', () => {
    const sent: [undefined extends RiderHitEvent['pos'] ? true : false, [NonNullable<RiderHitEvent['pos']>] extends [Vec] ? true : false] = [true, true];
    const handed: [undefined extends RiderHit['pos'] ? true : false, [NonNullable<RiderHit['pos']>] extends [Vec] ? true : false] = [true, true];
    expect([...sent, ...handed]).toEqual([true, true, true, true]);
  });

  it('hitPlace of a round shape is its middle, and of a sector its apex, wherever the body stands', () => {
    const at = makeFixture({}).state.rider.pos;
    const mid = { x: at.x + LONG, y: at.y - BODY };
    const shapes: AnyShape[] = [
      { kind: 'circle', x: mid.x, y: mid.y, r: LONG },
      { kind: 'ring', x: mid.x, y: mid.y, rInner: BODY, rOuter: LONG },
      { kind: 'sector', x: mid.x, y: mid.y, rInner: STILL, rOuter: LONG, dir: STILL, halfAngle: BODY },
    ];
    for (const shape of shapes) {
      expect([shape.kind, words.hitPlace(shape, at.x, at.y)]).toEqual([shape.kind, mid]);
      expect([shape.kind, words.hitPlace(shape, mid.x, mid.y)]).toEqual([shape.kind, mid]);
    }
  });

  it('hitPlace of a lane (a capsule or a box) is the point of its middle line nearest the body: its foot beside the line, an end past the end', () => {
    const at = makeFixture({}).state.rider.pos;
    const a = { x: at.x - LONG, y: at.y + BODY };
    const b = { x: at.x + LONG, y: at.y + BODY };
    const capsule: AnyShape = { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: BODY };
    const box = shapeBox(a.x, a.y, b.x, b.y, BODY);
    const ends: Record<string, [Vec, Vec]> = {
      capsule: [a, b],
      box: [{ x: box.x - box.hx, y: box.y - box.hy }, { x: box.x + box.hx, y: box.y + box.hy }],
    };
    for (const shape of [capsule, box]) {
      const [first, last] = ends[shape.kind]!;
      // Beside the line: the foot of the body on it, the line's own y and the body's x.
      const foot = words.hitPlace(shape, at.x, at.y);
      expect(foot.x, shape.kind).toBeCloseTo(at.x);
      expect(foot.y, shape.kind).toBe(a.y);
      // Past an end, on either side: that end as the shape says it.
      expect([shape.kind, words.hitPlace(shape, b.x + LONG, at.y)]).toEqual([shape.kind, last]);
      expect([shape.kind, words.hitPlace(shape, a.x - LONG, at.y)]).toEqual([shape.kind, first]);
    }
    // A lane of no length is its one point.
    expect(words.hitPlace({ kind: 'capsule', x0: a.x, y0: a.y, x1: a.x, y1: a.y, r: BODY }, at.x, at.y)).toEqual(a);
    expect(words.hitPlace(shapeBox(a.x, a.y, a.x, a.y, BODY), at.x, at.y)).toEqual(a);
  });

  it('hitPlace of a shape with a hole is that of its whole, and the pair it gives is its own: writing it moves no shape', () => {
    const at = makeFixture({}).state.rider.pos;
    const whole: AnyShape = { kind: 'circle', x: at.x + LONG, y: at.y, r: LONG };
    const holed = shapeHoled(whole, shapeBox(at.x, at.y, at.x + LONG, at.y, BODY));
    expect(words.hitPlace(holed, at.x, at.y)).toEqual(words.hitPlace(whole, at.x, at.y));
    const place = words.hitPlace(whole, at.x, at.y);
    place.x += LONG;
    expect(words.hitPlace(whole, at.x, at.y)).toEqual({ x: at.x + LONG, y: at.y });
  });

  it('the guard: a riderHit with no place and one with a pair of finite numbers hold; a place that is none is a fault; no other event is asked', () => {
    const f = makeFixture({});
    expect(words.riderHitPosStrays(hitEvent(f))).toBe(false);
    expect(words.riderHitPosStrays(hitEvent(f, { x: f.state.rider.pos.x, y: f.state.rider.pos.y }))).toBe(false);
    for (const wrong of [null, 'left', { x: BODY }, { x: Number.NaN, y: BODY }, { x: BODY, y: Number.NEGATIVE_INFINITY }] as const) {
      expect([JSON.stringify(wrong), words.riderHitPosStrays(hitEvent(f, wrong))]).toEqual([JSON.stringify(wrong), true]);
    }
    expect(words.riderHitPosStrays({ type: 'riderHealed', amount: BODY, source: 'this file', pos: null } as unknown as SimEventBody)).toBe(false);
  });

  it('an event is no part of the state: a riderHit sent with a place leaves the hash as it was, and comes out with its place and the tick', () => {
    const f = makeFixture({});
    const sent = hitEvent(f, { x: f.state.rider.pos.x + LONG, y: f.state.rider.pos.y });
    const rest = hashState(f.state);
    f.ctx.takeEvents();
    f.ctx.emit(sent);
    expect(hashState(f.state)).toBe(rest);
    expect(f.ctx.takeEvents()).toEqual([{ ...sent, tick: f.state.clock.tick }]);
  });

  it('the sentence over the event names the reading and the guard and says the plan\'s line and the kit\'s by their numbers and in their words', () => {
    const said = sentenceOfHit();
    expect(said).toContain('hitPlace');
    expect(said).toContain('riderHitPosStrays');
    for (const [file, wordsOf] of [
      ['game-plan/BALANCE-feel.md', 'away from the attacker'],
      ['kit/REQUESTS.md', 'or from the hit\'s place'],
    ] as const) {
      const lines = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
      const line = lines.findIndex((row) => row.includes(wordsOf)) + 1;
      expect(line, wordsOf).toBeGreaterThan(0);
      expect(said, wordsOf).toContain(wordsOf);
      expect(said, wordsOf).toContain(`${path.basename(file)} l.${line}`);
    }
  });

  it('the bed asks riderHitPosStrays of every event of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/riderHitPosStrays\(event\)/);
  });
});
