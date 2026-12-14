// The way out of an elite's Sand Ridge (game-plan/ENEMIES-elites.md l.26: the elite uses its land's rule "with
// the exact mark, sizes, times, placement offsets, caps" of ENEMIES-behaviours.md; l.564 of that file, the
// ridge's strike: "At tell end recheck no rider or ground body overlaps and at least one complete reachable
// route stays open through the full 2.00 s solid window. If either fails, go straight to harmless crumble; do
// not delay or displace anything"). The lead's order of Dec 5, 2026, 5:45 AM MT: the elite's ridge "owes the
// same recheck": its own `packRidges` asks the rider's `wayOut` at the tell's end, after the overlap's recheck,
// with the ridge's hazard read as in its tell; null is the harmless crumble, told 'cancelled' once; else the
// crest is raised and 'begun' is told once.
//
// THE SCENE is the one the rider's own file holds for the regulars' ridge (tests/sim/rider/
// way-out-barrier.test.ts, (7)): a ridge that would cork the mouth of a dead end on a knight nothing threatens,
// and its twin with the dead end's back open. The reader is the rider's real one (src/sim/rider/way-out.ts,
// wayOut, tellWayOut), written on the bed's rider for the test and taken off after it.
//
// THE LAY (the lead's order of the same mail: "A site that closes the knight's last way is no legal safe site,
// so at the lay it is not seeded: nothing laid, no place of the shared cap claimed, nothing told"; l.562 of the
// behaviours: "Omit it cleanly if the cap, safe-site, route or rest test fails"). The dead end is made deep: the
// knight stands farther down the lane than he rides in the ridge's tell, so that at the lay he cannot be out
// of it before the cork stands. Its twin with the back open is seeded, and told at its tell's end alone.
//
// THE SAME ANSWER: the regulars' ridge (src/sim/enemies/ridges.ts) on the enemies' bed and the elite's on the
// elite's bed, each before the same walls and the same knight, give one answer.
//
// No number of the game is typed: every size is a setting read by its name, the card's own number read by its
// key, or the ridge's own shape.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../../src/data/index';
import { placeFree, solidsOf, stepSeconds } from '../../../../src/sim/contract/index';
import type { Barrier, Enemy, Hazard, Solid, State, Vec } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { bodyId, hostOf } from '../../../../src/sim/enemies/index';
import { ruleInPlay } from '../../../../src/sim/enemies/landrule';
import { RIDGE, RIDGE_CARRIERS, RIDGE_RULE, ridgeMeasures, ridges } from '../../../../src/sim/enemies/ridges';
import { barriersStep, lowerBarrier, raiseBarrier } from '../../../../src/sim/field/barriers';
import { tellWayOut, wayOut, wayOutCounts } from '../../../../src/sim/rider/way-out';
import { makeBed } from '../ridges-bed';
import { atWindowItself, beatsOf, half, makeEliteBed, NEVER, start } from './bed';
import type { EliteBed } from './bed';

/** The clock's limit of each test (two beds, not the real loop). No rule reads it. */
const LIMIT_MS = 60_000;

const ELITE = 'Obsidian Scarab-Guard';
const LANCE = 'Obsidian Lance-Charge, Obsidian Scarab-Guard';
const TOSS = 'Horn-Toss Fissure, Obsidian Scarab-Guard';
const num = (heading: string) => (key: string): number => eliteNumber(heading, key);

const TWO = 1 + 1;
const PAD = settingNumber('ClearancePad');
const BODY = settingNumber('rider_body_radius_L');
const CLEAR = settingNumber('way_out_clear_L');
const HAIR = Math.sqrt(Number.EPSILON);

const barriersOf = (state: State): Barrier[] => state.field.barriers ?? [];
/** The elite's ridge marks that lie on the ground, by the hand's own keys. */
const marksOf = (bed: EliteBed): Hazard[] => bed.state.hazards.filter((h) => h.phase !== 'spent' && h.own['elite'] === true && h.own['form'] === 'ridge');
/** The ridge's beats of the hand: its tell and, when it packs, its strike. */
const ridgeBeats = (bed: EliteBed): string[] => beatsOf(bed).filter((b) => b.attack === RIDGE_RULE).map((b) => b.beat);

type Field = { raise?: unknown; lower?: unknown };
type Side = { wayOut?: unknown; tellWayOut?: unknown };

/**
 * What a test wrote on the modules the beds share: put back after each test, the last written first. A test
 * that lays two beds writes the field's two calls twice, and the second writing keeps the first's as what
 * stood: taken off in the order they were laid, the second put the first's back and left them standing for
 * every test after (row O3282, MEASURED under tests/tools/modules-watch.setup.ts of 6cf4a0cb: 6 of this
 * file's 12 red for `stub field.raise` and `stub field.lower`).
 */
const undo: (() => void)[] = [];
afterEach(() => {
  for (const back of undo.splice(0).reverse()) back();
});

/** The rider's real reader in the rider's place, for this test. */
function reader(side: object): void {
  Object.assign(side, { wayOut, tellWayOut });
  undo.push(() => {
    delete (side as Side).wayOut;
    delete (side as Side).tellWayOut;
  });
}

/** The field's real barriers under the elite's bed, for this test (as ridge-crest.test.ts rides them). */
function realCrests(bed: EliteBed): void {
  const field = bed.ctx.modules.field as Field;
  const was: Field = { raise: field.raise, lower: field.lower };
  field.raise = raiseBarrier;
  field.lower = (_s: unknown, _c: unknown, id: number): boolean => lowerBarrier(bed.state, id);
  undo.push(() => {
    for (const key of ['raise', 'lower'] as const) {
      if (was[key]) Object.assign(field, { [key]: was[key] });
      else delete field[key];
    }
  });
}

/**
 * The dead end about a ridge that lies along y, as the rider's file builds it ((7), `scene`): a lane runs on
 * from the ridge's near tip, in the ridge's own line: two thin walls, as far apart as his body rides with its
 * pad and nearer than a clear disk asks, whose ends by the ridge keep the way-out width and a wall's half from
 * the far tip's round (so that tip is open). The near tip stands in the lane's mouth as a cork: beside it
 * nothing of his rides. The knight stands in the lane, a pad off the near tip. `shut`: the lane's back is
 * walled a pad behind him; else the walls end there and the ground is open. `deep`: how much farther down the
 * lane he stands, and the lane runs, than a pad off the near tip.
 */
function deadEnd(state: State, h: Pick<Hazard, 'shape'>, shut: boolean, deep = 0): Vec {
  if (h.shape.kind !== 'capsule') throw new Error('A ridge is a capsule');
  const c = h.shape;
  expect(c.x0).toBe(c.x1);
  const [near, tip] = c.y0 < c.y1 ? [{ x: c.x0, y: c.y0 }, { x: c.x1, y: c.y1 }] : [{ x: c.x1, y: c.y1 }, { x: c.x0, y: c.y0 }];
  const thin = PAD / TWO / TWO;
  const lane = (BODY + PAD) * TWO + PAD / TWO;
  expect(lane).toBeLessThan(CLEAR);
  const side = lane / TWO + thin;
  const keep = c.r + CLEAR + thin + thin;
  const mouth = tip.y - Math.sqrt(keep * keep - side * side);
  expect(Math.hypot(side, near.y - mouth) - c.r - thin).toBeLessThan(BODY * TWO);
  const knight: Vec = { x: near.x, y: near.y - c.r - PAD - BODY - deep };
  const back = knight.y - BODY - PAD - PAD - thin;
  expect(knight.y).toBeLessThan(mouth);
  // The walls' numbers: past every solid and every crest the field holds.
  const first = solidsOf(state).reduce((most, s) => Math.max(most, s.id), TWO) + TWO;
  const wall = (id: number, x: number, y: number, hx: number, hy: number): Solid => ({ id, class: 'wall', shape: { kind: 'capsule', x, y, hx, hy, r: thin } });
  const walls: Solid[] = [-1, 1].map((way, i) => wall(first + i, near.x + side * way, (mouth + back) / TWO, 0, (mouth - back) / TWO));
  if (shut) walls.push(wall(first + walls.length, near.x, back, side, 0));
  state.field.solids = walls;
  state.rider.pos = { ...knight };
  state.rider.prev = { ...knight };
  // The far tip is open at the way-out width, he lies on no part of the ridge and leans on no wall.
  expect(placeFree(solidsOf(state), tip.x, tip.y, c.r, CLEAR)).toBe(true);
  expect(placeFree(solidsOf(state), knight.x, knight.y, BODY, PAD - HAIR)).toBe(true);
  expect(Math.hypot(knight.x - near.x, knight.y - near.y) - c.r - BODY).toBeGreaterThanOrEqual(PAD - HAIR);
  return knight;
}

/** Nothing on the ground hurts: the question is the barrier's alone. */
const nothingHurts = (state: State): void => expect(state.hazards.filter((x) => x.phase !== 'spent' && x.effect === undefined).length).toBe(0);

/** What the tell's end gave: the crests that stand, the ridge's phase, and what the rider was told by it. */
interface Answer { crests: number; phase: Hazard['phase']; begun: number; cancelled: number }

/** One tick of the elite's bed, read as the loop leaves it: the hand's step, then the field's clean-up of its barriers. */
function tick(bed: EliteBed): void {
  bed.step();
  barriersStep(bed.state, bed.ctx);
}

/** A card of the elite begun on a bed with the real crests and the real reader, the knight ridden far to the side of where the ridge will lie. */
function begun(heading: string): EliteBed {
  const n = num(heading);
  const bed = makeEliteBed(ELITE);
  realCrests(bed);
  reader(bed.ctx.modules.rider);
  bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
  start(bed, heading);
  bed.rider(0, -(n('reach_L') + n('reach_L') + n('reach_L')));
  bed.bag().cds = bed.bag().cds.map(() => NEVER);
  return bed;
}

/** The elite's ridge of a card, ridden to the tick before its tell ends, the knight far to the side of it. */
function elitesRidge(heading: string): { bed: EliteBed; h: Hazard; lay: number } {
  const bed = begun(heading);
  // A bound of the test, not of the game: no card runs as long as the elite's cooldowns together.
  const most = bed.cards.reduce((sum, c) => sum + c.cooldown, 0);
  for (let i = 0; i < most && marksOf(bed).length === 0; i++) tick(bed);
  expect(marksOf(bed).length).toBe(1);
  const h = marksOf(bed)[0]!;
  // The tick it is laid on: the tick it was first seen, which is its tell's first.
  const lay = bed.state.clock.tick;
  expect([h.effect, h.phase, h.tellAt]).toEqual(['solid', 'tell', lay]);
  for (let i = lay; i < h.liveAt - 1; i++) tick(bed);
  expect([bed.state.clock.tick, h.phase, barriersOf(bed.state).length]).toEqual([h.liveAt - 1, 'tell', 0]);
  return { bed, h, lay };
}

/**
 * The elite's ridge at its lay before the deep dead end or its twin. The ridge's footprint and the tick it is
 * laid on are read from the same card ridden on open ground (`like`); the walls are put about the knight on
 * the tick before, and he stands deeper in the lane than he rides in the ridge's tell, twice over.
 */
function atLay(heading: string, shut: boolean): { bed: EliteBed; like: Hazard; lay: number; told: ReturnType<typeof wayOutCounts> } {
  const open = elitesRidge(heading);
  const like = open.h;
  const lay = open.lay;
  const bed = begun(heading);
  while (bed.state.clock.tick < lay - 1) tick(bed);
  expect(marksOf(bed)).toEqual([]);
  const tell = like.liveAt - lay;
  const deep = bed.state.build.derived.mountSpeed * stepSeconds() * tell * TWO;
  deadEnd(bed.state, like, shut, deep);
  const told = wayOutCounts(bed.state);
  tick(bed);
  expect(bed.state.clock.tick).toBe(lay);
  nothingHurts(bed.state);
  return { bed, like, lay, told };
}

/** The elite's answer at its tell's end before the dead end or its twin. */
function elites(heading: string, shut: boolean): { bed: EliteBed; h: Hazard; answer: Answer } {
  const { bed, h } = elitesRidge(heading);
  deadEnd(bed.state, h, shut);
  nothingHurts(bed.state);
  const before = wayOutCounts(bed.state);
  tick(bed);
  const after = wayOutCounts(bed.state);
  return { bed, h, answer: { crests: barriersOf(bed.state).length, phase: h.phase, begun: after.begun - before.begun, cancelled: after.cancelled - before.cancelled } };
}

/** The regulars' ridge by the land's own rule on the enemies' bed, before the same dead end or its twin. */
function regulars(shut: boolean): Answer {
  const LAND = 'LA4';
  const CUT = 'Cut-in, Pack Flanker';
  const m = ridgeMeasures();
  const b = atWindowItself(makeBed());
  b.step();
  reader(b.ctx.modules.rider);
  const source: Enemy = b.put(bodyId(b.data, LAND, RIDGE_CARRIERS[0]!), 'regular', { x: b.state.rider.pos.x - b.state.view.w * TWO * TWO, y: b.state.rider.pos.y });
  const known = new Set(b.state.hazards.map((x) => x.id));
  const spot: Vec = { x: b.state.rider.pos.x + m.across * TWO, y: b.state.rider.pos.y };
  ridges.ended!(b.state, b.ctx, hostOf(b.state, b.ctx), source, { at: spot, dir: { x: 1, y: 0 }, card: CUT, blocked: false });
  const h = b.state.hazards.find((x) => x.own['hand'] === RIDGE && !known.has(x.id))!;
  expect([h.effect, h.phase]).toEqual(['solid', 'tell']);
  b.step(h.liveAt - b.state.clock.tick - 1);
  expect([h.phase, barriersOf(b.state).length]).toEqual(['tell', 0]);
  deadEnd(b.state, h, shut);
  nothingHurts(b.state);
  const before = wayOutCounts(b.state);
  b.step();
  const after = wayOutCounts(b.state);
  return { crests: barriersOf(b.state).length, phase: h.phase, begun: after.begun - before.begun, cancelled: after.cancelled - before.cancelled };
}

for (const heading of [LANCE, TOSS]) {
  const name = heading.slice(0, heading.indexOf(','));

  describe(`${name}: the elite's Sand Ridge keeps a way out at its tell's end (ENEMIES-behaviours.md l.564; ENEMIES-elites.md l.26)`, () => {
    it('the dead end\'s mouth: the harmless crumble, nothing raised, the ridge over on that tick with its site\'s rest, no strike of it, and the rider told once it was cancelled', () => {
      const { bed, answer } = elites(heading, true);
      expect(answer).toEqual({ crests: 0, phase: 'spent', begun: 0, cancelled: 1 });
      expect(marksOf(bed)).toEqual([]);
      expect(ruleInPlay(bed.state, RIDGE_RULE)).toBe(0);
      expect(bed.state.hazards.filter((x) => x.phase !== 'spent' && x.own['rest'] === true)).toEqual([]);
      expect((bed.bag().sites ?? []).length).toBe(0);
      expect(ridgeBeats(bed)).toEqual(['tell']);
      // Nothing is asked or told again of a ridge that is over.
      const told = wayOutCounts(bed.state);
      tick(bed);
      expect(wayOutCounts(bed.state)).toEqual(told);
      expect(barriersOf(bed.state).length).toBe(0);
    }, LIMIT_MS);

    it('the twin with the lane\'s back open: the crest is raised under its live mark and the rider told once it began', () => {
      const { bed, h, answer } = elites(heading, false);
      expect(answer).toEqual({ crests: 1, phase: 'live', begun: 1, cancelled: 0 });
      expect(marksOf(bed).map((x) => x.id)).toEqual([h.id]);
      expect(ridgeBeats(bed)).toEqual(['tell', 'strike']);
      // It is told once: the crest stands on and nothing more is said of it.
      const told = wayOutCounts(bed.state);
      tick(bed);
      expect(wayOutCounts(bed.state)).toEqual(told);
      expect(barriersOf(bed.state).length).toBe(1);
    }, LIMIT_MS);

    it('the overlap is rechecked first: a knight who stands on the ridge crumbles it with nothing asked and nothing told', () => {
      const { bed, h } = elitesRidge(heading);
      if (h.shape.kind !== 'capsule') throw new Error('A ridge is a capsule');
      bed.rider(half(h.shape.x0 + h.shape.x1), half(h.shape.y0 + h.shape.y1));
      const before = wayOutCounts(bed.state);
      tick(bed);
      expect([barriersOf(bed.state).length, h.phase]).toEqual([0, 'spent']);
      expect(wayOutCounts(bed.state)).toEqual(before);
    }, LIMIT_MS);

    it('the regulars\' ridge and the elite\'s give one answer before the same dead end and before its twin', () => {
      for (const shut of [true, false]) expect(elites(heading, shut).answer, shut ? 'the dead end' : 'the twin').toEqual(regulars(shut));
    }, LIMIT_MS);
  });

  describe(`${name}: a site that closes the knight's last way is no safe site: the ridge is not seeded (ENEMIES-behaviours.md l.562, l.564)`, () => {
    it('the deep dead end: nothing laid, no place of the shared cap claimed, no site at rest, no beat, nothing told; and nothing on any later tick of what its tell and its solid would have been', () => {
      const { bed, like, lay, told } = atLay(heading, true);
      const all = (): Hazard[] => bed.state.hazards.filter((x) => x.own['form'] === 'ridge' || x.own['rest'] === true);
      expect(all()).toEqual([]);
      expect(ruleInPlay(bed.state, RIDGE_RULE)).toBe(0);
      expect((bed.bag().sites ?? []).length).toBe(0);
      expect(ridgeBeats(bed)).toEqual([]);
      expect(wayOutCounts(bed.state)).toEqual(told);
      for (let i = lay; i < like.endAt; i++) {
        tick(bed);
        expect([all().length, barriersOf(bed.state).length]).toEqual([0, 0]);
      }
      expect(ridgeBeats(bed)).toEqual([]);
      expect(wayOutCounts(bed.state)).toEqual(told);
    }, LIMIT_MS);

    it('the twin with the lane\'s back open: seeded where it lies on open ground, one of the cap, its tell begun, and nothing told before its tell\'s end', () => {
      const { bed, like, lay, told } = atLay(heading, false);
      const marks = marksOf(bed);
      expect(marks.map((x) => [x.phase, x.tellAt, x.liveAt, x.endAt, x.shape])).toEqual([['tell', lay, like.liveAt, like.endAt, like.shape]]);
      expect(ruleInPlay(bed.state, RIDGE_RULE)).toBe(1);
      expect(ridgeBeats(bed)).toEqual(['tell']);
      expect(wayOutCounts(bed.state)).toEqual(told);
      // He rides out of the lane's back in the tell: at its end the crest is raised and the start told once.
      bed.rider(bed.state.rider.pos.x, bed.state.rider.pos.y - bed.state.view.h);
      while (bed.state.clock.tick < like.liveAt) tick(bed);
      const after = wayOutCounts(bed.state);
      expect([barriersOf(bed.state).length, marks[0]!.phase, after.begun - told.begun, after.cancelled - told.cancelled]).toEqual([1, 'live', 1, 0]);
    }, LIMIT_MS);
  });
}
