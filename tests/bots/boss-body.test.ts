// The boss's body in the rider's sums of where a heading takes him (the lead's ruling of Dec 7, 2026, 4:11 AM
// MT: "(2) THE BOSS BODY: where a heading takes him is where a boss body leaves him, as bots/solids.ts does for
// the field solids ... behind a switch of its own, OFF as the default ... red first, on the policy alone"). The
// switch is MindOptions.bossBody (bots/policy.ts), off when absent, and on in every rider a file of bots/ makes
// (RIDES_WITH; his ruling of 5:20 AM MT). What it answers (work/reports/
// riders_builder.md, RIDERS-AZ): he took the gap in the middle of the Powder Badger's four rings for clear
// ground and the body that fills it for nothing, rode a ring he had read at the Badger and was held at its body
// inside the ring (game-plan/ENEMIES-bosses.md, card Bo3: "There is no room beside it that a rider can count
// on"). Places and sizes laid here are the test's own scene, in multiples of lengths the data holds; they are
// not numbers of the game.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../src/core/math';
import { STEER_GRID, ZOOM_NONE, addEnemy, addHazard, makeFixture } from '../../src/sim/contract/index';
import type { Enemy, State, Vec } from '../../src/sim/contract/index';
import { OWN, RIDES_WITH, goalOf, makeMind, ridesTo, steerOf, wayOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { kitCardNumber } from '../../src/data/kit-cards';
import { kitNumber } from '../../src/data/views';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const bodyR = data.number('rider_body_radius_L');
/** The rider's own width about a mark (bots/policy.ts, placeCost). */
const margin = data.number('rider_hurt_radius_L') + bodyR;
/** How near two places are the same place: the rounding of a push out of a round solid and of a step summed in parts. */
const NEAR = bodyR / 1e6;

/** A rider who reacts to all he sees, the switch as asked; absent: not named at all. */
const mindOf = (bossBody?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(bossBody === undefined ? {} : { bossBody }) });

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The headings he chooses among (OWN.headings), on the grid as steerOf lays them, and standing. */
function headings(): Vec[] {
  const all: Vec[] = [{ x: 0, y: 0 }];
  for (let i = 0; i < OWN.headings; i++) {
    const a = (2 * Math.PI * i) / OWN.headings;
    all.push({ x: Math.round(cos(a) * STEER_GRID) + 0, y: Math.round(sin(a) * STEER_GRID) + 0 });
  }
  return all;
}

/**
 * The scene: the fight's boss stands to his east, its body half his own body's radius off his; no ring is laid
 * and the body cannot hurt him, so it weighs on no place. `fight` false: the same body, and no fight names it.
 */
function scene(fight = true): { state: State; boss: Enemy; reach: number; rim: number } {
  const state = makeFixture({ start: { fieldZoomStart: ZOOM_NONE } }).state;
  const p = state.rider.pos;
  const radius = 2 * bodyR;
  const at = { x: p.x + radius + bodyR + bodyR / 2, y: p.y };
  const boss = addEnemy(state, {
    body: 'test_boss', role: 'test', hpClass: 'test', form: 'regular', owner: 'boss', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius, hurtRadius: radius, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
  if (fight) state.boss = { fight: 0, last: false, card: 'test', enemyId: boss.id, stage: 'fight', warningUntil: 0, ring: null, open: false, openUntil: 0, own: {} };
  const reach = state.build.derived.mountSpeed * makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false }).senses.lookS;
  return { state, boss, reach, rim: radius + bodyR };
}

/** The place a heading takes him to with nothing in his way: one look ahead on, as he reckoned every place before the solids. */
const straight = (state: State, reach: number, s: Vec): Vec => ({ x: state.rider.pos.x + (s.x / STEER_GRID) * reach, y: state.rider.pos.y + (s.y / STEER_GRID) * reach });

describe('the boss\'s body: where a heading takes him is where the body leaves him (the switch bossBody)', () => {
  it('is off in a mind made with no word of it, and no file of bots/ but the policy names it', () => {
    expect(mindOf().bossBody).toBe(false);
    const dir = resolve(__dirname, '../../bots');
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && readFileSync(resolve(dir, f), 'utf8').includes('bossBody'));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  // The lead's ruling of Dec 7, 2026, 5:20 AM MT: "(2) bossBody: GOES ON for every rider the tables are made by
  // ... ONE more sha over bd54a2cc that turns it on where the riders are made, red first".
  it('is on in every rider a file of bots/ makes: each makes him with RIDES_WITH, which turns this switch on and no other', () => {
    expect(RIDES_WITH).toEqual({ bossBody: true });
    expect(makeMind({ ...RIDES_WITH, data, seed: 1, score, recipes, modelWay: false, lord: false }).bossBody).toBe(true);
    expect(makeMind({ ...RIDES_WITH, data, seed: 1, score, recipes, modelWay: false, lord: false }).keptArc).toBe(false);
    const dir = resolve(__dirname, '../../bots');
    const count = (text: string, word: string): number => text.split(word).length - 1;
    const makers = readdirSync(dir)
      .filter((f) => /\.(ts|mjs)$/.test(f) && f !== 'policy.ts')
      .map((f) => ({ file: f, text: readFileSync(resolve(dir, f), 'utf8') }))
      .filter((f) => count(f.text, 'makeMind(') > 0);
    expect(makers.length).toBeGreaterThan(0);
    for (const f of makers) expect(count(f.text, 'makeMind({ ...RIDES_WITH, '), f.file).toBe(count(f.text, 'makeMind('));
  }, LOOP_MS);

  it('the scene is what it says: the body lies inside one look ahead, and the straight place east lies past its middle', () => {
    const { state, boss, reach, rim } = scene();
    expect(dist(state.rider.pos, boss.pos)).toBeGreaterThan(rim);
    expect(reach).toBeGreaterThan(dist(state.rider.pos, boss.pos));
    expect(state.field.solids ?? []).toEqual([]);
  }, LOOP_MS);

  it('off: every heading takes him to the straight place, through the body as before', () => {
    for (const named of [undefined, false]) {
      const { state, reach } = scene();
      const mind = mindOf(named);
      for (const s of headings()) expect(ridesTo(state, mind, s.x, s.y), `named ${named}, heading ${s.x},${s.y}`).toEqual(straight(state, reach, s));
    }
  }, LOOP_MS);

  it('on: the heading at the body\'s middle takes him to its rim and no farther; no heading takes him into the body; one that passes it clear is straight', () => {
    const { state, boss, reach, rim } = scene();
    const mind = mindOf(true);
    const east = ridesTo(state, mind, STEER_GRID, 0);
    expect(Math.abs(dist(east, boss.pos) - rim)).toBeLessThan(NEAR);
    expect(Math.abs(east.y - state.rider.pos.y)).toBeLessThan(NEAR);
    expect(east.x).toBeLessThan(boss.pos.x);
    for (const s of headings()) expect(dist(ridesTo(state, mind, s.x, s.y), boss.pos), `heading ${s.x},${s.y}`).toBeGreaterThan(rim - NEAR);
    // A step past the body clear is taken in parts as beside any solid (bots/solids.ts, slideTo): the straight place, to the rounding of the sum.
    expect(dist(ridesTo(state, mind, -STEER_GRID, 0), straight(state, reach, { x: -STEER_GRID, y: 0 }))).toBeLessThan(NEAR);
    expect(ridesTo(state, mind, 0, 0)).toEqual(straight(state, reach, { x: 0, y: 0 }));
  }, LOOP_MS);

  it('on: a body no fight names is no solid to him, and a boss that is gone is none', () => {
    const loose = scene(false);
    const mind = mindOf(true);
    for (const s of headings()) expect(ridesTo(loose.state, mind, s.x, s.y)).toEqual(straight(loose.state, loose.reach, s));
    const gone = scene();
    gone.boss.gone = true;
    for (const s of headings()) expect(ridesTo(gone.state, mind, s.x, s.y)).toEqual(straight(gone.state, gone.reach, s));
  }, LOOP_MS);

  it('in a mark he has read, a thing to take lying east past the body: off he steers at the body\'s middle, for a place past it by his own sums; on he steers for a place that is out of the mark and off the body', () => {
    // The mark: a round one about his own place, half a look ahead wide, so that every straight heading leaves
    // it; the thing: a gem two looks ahead east of him, on the line through the body's middle, and so his goal.
    const laid = (): ReturnType<typeof scene> & { mark: Vec; wide: number; gem: Vec } => {
      const made = scene();
      const p = made.state.rider.pos;
      const mark = { x: p.x, y: p.y };
      const wide = made.reach / 2;
      addHazard(made.state, { ownerId: made.boss.id, owner: 'boss', attack: 'test_ring', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: mark.x, y: mark.y, r: wide }, liveAt: made.state.clock.tick + 2 * data.stepHz, endAt: made.state.clock.tick + 3 * data.stepHz, once: false, own: {} });
      const gem = { x: p.x + 2 * made.reach, y: p.y };
      made.state.field.gems.push({ ...({} as State['field']['gems'][number]), id: 1, pos: gem });
      return { ...made, mark, wide, gem };
    };
    for (const named of [undefined, false]) {
      const off = laid();
      const mind = mindOf(named);
      expect(goalOf(off.state, mind)).toEqual(off.gem);
      // The scene is what it says: the straight place east is out of the mark, and the rim he is held at is in it.
      expect(off.reach).toBeGreaterThan(off.wide + margin);
      expect(dist(off.state.rider.pos, off.boss.pos) - off.rim).toBeLessThan(off.wide);
      const steer = steerOf(off.state, mind);
      expect(steer, `named ${named}`).toEqual({ x: STEER_GRID, y: 0 });
      const to = ridesTo(off.state, mind, steer.x, steer.y);
      expect(to.x, `named ${named}`).toBeGreaterThan(off.boss.pos.x);
      expect(dist(to, off.mark), `named ${named}`).toBeGreaterThan(off.wide + margin);
    }
    const on = laid();
    const mind = mindOf(true);
    // The heading at the body's middle leaves him at its rim, inside the mark: it is charged, and not taken.
    expect(dist(ridesTo(on.state, mind, STEER_GRID, 0), on.mark)).toBeLessThan(on.wide);
    const steer = steerOf(on.state, mind);
    expect(steer).not.toEqual({ x: STEER_GRID, y: 0 });
    expect(Math.hypot(steer.x, steer.y)).toBeGreaterThan(0);
    const to = ridesTo(on.state, mind, steer.x, steer.y);
    expect(dist(to, on.mark)).toBeGreaterThan(on.wide + margin);
    expect(dist(to, on.boss.pos)).toBeGreaterThan(on.rim - NEAR);
  }, LOOP_MS);
});

/**
 * The Powder Badger's first ring of LA1.5, seed 2, as the trace of Dec 7, 2026 found it on the join's rules
 * (work/reports/riders_builder.md, RIDERS-BD: tick 13,470 of the first fight), laid from the data: a boss body
 * of the data's radius east of him, the four kegs of card Bo3 about it (ahead, behind, left and right: east,
 * west, north and south), told for the card's tell; he stands on the west arm, midway between the body's rim
 * and that keg's middle. The scene's own: which way the arms lie, and his place on the arm.
 */
function ring(): { state: State; boss: Enemy; reach: number; rim: number; kegs: Vec[]; wide: number } {
  const state = makeFixture({ start: { fieldZoomStart: ZOOM_NONE } }).state;
  const p = state.rider.pos;
  const radius = data.number('enemy_boss_body_radius_L');
  const rim = radius + bodyR;
  const away = kitNumber('Bo3', 'Tell', 'away_L');
  const wide = kitCardNumber('Bo3', 'Tell', 'radius_L');
  const at = { x: p.x + (rim + away) / 2, y: p.y };
  const boss = addEnemy(state, {
    body: 'test_boss', role: 'test', hpClass: 'test', form: 'regular', owner: 'boss', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius, hurtRadius: radius, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
  state.boss = { fight: 0, last: false, card: 'test', enemyId: boss.id, stage: 'fight', warningUntil: 0, ring: null, open: false, openUntil: 0, own: {} };
  const count = kitNumber('Bo3', 'Tell', 'count');
  const kegs: Vec[] = [];
  const liveAt = state.clock.tick + Math.round(data.number('bombardier.ring.tell_s') * data.stepHz);
  for (let i = 0; i < count; i++) {
    // The arm he stands on first: west of the body.
    const a = Math.PI + (2 * Math.PI * i) / count;
    const keg = { x: at.x + cos(a) * away, y: at.y + sin(a) * away };
    kegs.push(keg);
    addHazard(state, { ownerId: boss.id, owner: 'boss', attack: 'test_ring', class: 'Heavy', phase: 'tell', shape: { kind: 'circle', x: keg.x, y: keg.y, r: wide }, liveAt, endAt: liveAt + data.stepHz, once: false, own: {} });
  }
  const reach = state.build.derived.mountSpeed * makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false }).senses.lookS;
  return { state, boss, reach, rim, kegs, wide };
}

describe('the way as ridden: with the boss\'s body about him, a mark is read at the places the slide leaves him (under the switch bossBody)', () => {
  /** The shares of the straight line from his place to a place: where a mark was read before, and is with the switch off. */
  const shares = (state: State, to: Vec): Vec[] => {
    const p = state.rider.pos;
    const way: Vec[] = [];
    for (let i = 1; i <= OWN.pathSamples; i++) {
      const t = i / OWN.pathSamples;
      way.push({ x: p.x + (to.x - p.x) * t, y: p.y + (to.y - p.y) * t });
    }
    return way;
  };

  it('off: the way of every heading is the straight line to its place, in the shares a mark is read at', () => {
    for (const named of [undefined, false]) {
      const { state, reach } = scene();
      const mind = mindOf(named);
      for (const s of headings()) expect(wayOf(state, mind, s.x, s.y), `named ${named}, heading ${s.x},${s.y}`).toEqual(shares(state, straight(state, reach, s)));
    }
  }, LOOP_MS);

  it('on: no place of a way lies in the body, the last is where the heading takes him, and a heading that is slid round the body has a straight line that crosses it', () => {
    const { state, boss, rim } = scene();
    const mind = mindOf(true);
    let crossed = 0;
    for (const s of headings()) {
      const way = wayOf(state, mind, s.x, s.y);
      expect(way.length).toBe(OWN.pathSamples);
      for (const place of way) expect(dist(place, boss.pos), `heading ${s.x},${s.y}`).toBeGreaterThan(rim - NEAR);
      const to = ridesTo(state, mind, s.x, s.y);
      expect(way[way.length - 1]).toEqual(to);
      if (shares(state, to).some((place) => dist(place, boss.pos) < rim - NEAR)) crossed++;
    }
    // The scene is what it says: the straight line of some heading he is slid on lies through the body.
    expect(crossed).toBeGreaterThan(0);
  }, LOOP_MS);

  it('on, with no body about him (no fight names it, or it is gone): the straight line, as with the switch off', () => {
    const loose = scene(false);
    const gone = scene();
    gone.boss.gone = true;
    const mind = mindOf(true);
    for (const made of [loose, gone]) for (const s of headings()) expect(wayOf(made.state, mind, s.x, s.y)).toEqual(shares(made.state, straight(made.state, made.reach, s)));
  }, LOOP_MS);

  it('the Badger\'s first ring of LA1.5, seed 2: on, he leaves the arm sideways and does not ride at the body', () => {
    const { state, boss, reach, rim, kegs, wide } = ring();
    const p = state.rider.pos;
    // The scene is what it says: he stands in the west arm's keg and in no other, by his own width; the body
    // lies inside one look ahead; a tell of the card's length leaves him the time to ride out of the keg.
    expect(dist(p, kegs[0]!)).toBeLessThan(wide);
    for (const keg of kegs.slice(1)) expect(dist(p, keg)).toBeGreaterThan(wide + margin);
    expect(dist(p, boss.pos) - rim).toBeLessThan(reach);
    expect(state.build.derived.mountSpeed * data.number('bombardier.ring.tell_s')).toBeGreaterThan(2 * (wide + margin));
    const mind = mindOf(true);
    const steer = steerOf(state, mind);
    expect(Math.hypot(steer.x, steer.y)).toBeGreaterThan(0);
    // He does not ride at the body: the heading he takes is slid on nothing, and no place of its way lies at the rim.
    const to = ridesTo(state, mind, steer.x, steer.y);
    expect(dist(to, straight(state, reach, steer)), `heading ${steer.x},${steer.y}`).toBeLessThan(NEAR);
    for (const place of wayOf(state, mind, steer.x, steer.y)) expect(dist(place, boss.pos), `heading ${steer.x},${steer.y}`).toBeGreaterThan(rim + NEAR);
    // He leaves the arm sideways: the place the heading takes him to is out of the keg he stood in, by his own width.
    expect(dist(to, kegs[0]!), `heading ${steer.x},${steer.y}`).toBeGreaterThan(wide + margin);
  }, LOOP_MS);
});
