// M9 (the gate's seam, tools/GATE-2.md row M9): a card whose plan line names a ground mark lays it before the
// hit. The rows of the list card by card (pipeline/GROUND-MARKS.tsv, read here as the data's attack cards:
// bossAttackCards, attackCard) that this folder's loop plays: the 24 giants of the eight lands, the eight
// Breakers, the kit's cards B1 to B4 and G1 to G4, and the four inherited giant moves of the behaviours part.
// Each boss is entered in the real module in a level of the data that holds it and plays a loop with the
// rider kept where every attack of its table is played; what each attack lays is held against the list.
// A GROUND MARK is a hazard of the boss's that carries the attack's card and is first seen in its tell, with
// a shape on the ground, a tick or more before it hurts.
// STAND-IN: which rows of the list are this folder's is the mapper's to lay (the lead's mail of Dec 3, 2026,
// 6:11 AM MT); until its rows come the set above is the one read, and every other row is left to its owner.
import { describe, expect, it, vi } from 'vitest';
import { attackCard, attackCardHas, attackCardLaysMark, bossAttackCards, groundMarkCounts, levels } from '../../../src/data/index';
import type { BossAttack, BossAttackCard } from '../../../src/data/index';
import { standingStone } from '../../../src/sim/boss/breaker-la7';
import { kitOf } from '../../../src/sim/boss/kit';
import { isHoled, shapeHoled, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape, LevelId } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, groundOf, own, rideTo, tick, untold } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. Its long tests ride whole
 * fights tick by tick, so none stands on vitest's own limit (the lead's rule of Dec 4, 1:22 AM MT).
 */
const LONG_TEST_MS = 60_000;
vi.setConfig({ testTimeout: LONG_TEST_MS });

/** What a mark was when the test first saw it, and whether it hurt later. */
interface Seen { card: string; kind: string; firstPhase: string; toldTicks: number; hurt: boolean }

/** The grain of the grid a piece's ground is sampled by: a limit of the test, no number of the game. */
const GRAIN_L = 1 / 16;

/**
 * The floor's proof of the marks that are a group (Hazard.group: the hazards of one cast) or carry a hole
 * (one piece, a cast of its own): how many pieces
 * that hurt were held against their group's tell (a piece on a tick), how many places of the floor that
 * took, how many of those places no piece of the group's tell had shown, and how many pieces were too thin
 * for the grid to hold a place of.
 */
interface Floor { groups: number; pieces: number; places: number; untold: number; late: number; thin: number }

/** A control of the test: the shape it lays in the place of a piece that hurts, or null to leave this piece as the module laid it. */
type Spoil = (piece: Hazard) => HazardShape | null;

/**
 * A control of the test: whether a piece of a tell is left unseen on a tick, as if the module had laid it
 * late. `nth` counts the ticks of its cast's tell before this one: none on the tell's first tick.
 */
type Hide = (piece: Hazard, nth: number) => boolean;

/** The level and the fight of a land that hold a card of the land's boss list; the Breaker's stronger form where asked. */
function fightOf(land: number, card: number, strong: boolean): { level: LevelId; fight: number } {
  const l = levels.find((x) => x.number === land)!;
  for (const lv of l.levels) {
    const fight = lv.fights.findIndex((x) => x.card === card && (!strong || x.strongerForm === true));
    if (fight >= 0) return { level: `LA${land}.${lv.level}` as LevelId, fight };
  }
  throw new Error(`no level of land ${land} holds the card ${card}${strong ? ' in its stronger form' : ''}`);
}

/** The way from the boss to the ring's middle; along x where it stands on it. */
function inward(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  return Math.hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

/**
 * Where the rider is kept between two attacks so that every attack of the boss's table is played: for a
 * giant inside the range of its inherited move and of its added attack both, for the Breaker inside the
 * Smash's range. Each is read from the kit the module reads (kit.ts), by the giant's kind.
 */
function awayOf(f: BossFixture): number {
  const o = own(f);
  const n = f.data.number;
  if (o.kind === 'breaker') return n('breaker.smash.range_L') - NEAR;
  const k = kitOf(f.data, f.state.meta.level.land).giant;
  switch (o.giant) {
    case 'Swarmer': return k.hook.rangeL - NEAR;
    case 'Pack Flanker': return (Math.max(k.cutin.fromL, k.pounce.fromL) + Math.min(k.cutin.toL, k.pounce.toL)) / 2;
    case 'Charger': return (Math.max(k.ram.fromL, k.wallbreaker.fromL) + k.ram.toL) / 2;
    case 'Heavy': return Math.min(k.shove.rangeL, k.bulwark.withinL) - NEAR;
    default: throw new Error('no giant');
  }
}

/**
 * Play the fight to the end of its first loop; every mark of the boss's that was seen, and the floor's proof
 * of those that are a group. With `spoil`, one piece of a group that hurts, the first the control takes, is
 * held as the control lays it, on that one tick. With `hide`, the pieces of a tell the control names are left
 * unseen on the ticks it names.
 *
 * THE FLOOR'S TWO READINGS of a group. `untold`: a place a piece hurts that no tick of its cast's tell
 * showed. `late`: a place a piece hurts that some tick of its cast's tell did not show, the tell's ticks
 * being those before the piece hurt on which a piece of its cast stood in its tell. The second holds the
 * first and more: a mark laid under the knight in the tell's last tick is told by the first reading and is
 * late by the second (GAME-PLAN-enemies.md, the tell is the time to read the mark and ride off it).
 */
/**
 * What a tell shows of a hazard, as the scene lists it (src/scenes/level/model.ts, `hazard`: the item's shape
 * is the printed footprint where the hazard carries one, else the whole of its shape; and the hole of
 * Hazard.shape is said beside either, `it.hole = holeOf(h.shape)`): the footprint WITH the hazard's hole. A
 * footprint holds no hole of its own (HazardMark.shape is a shape or a box), so a reading that took the
 * footprint alone would fill the strip a Quake leaves unfilled (the Quake's mark under the word `ticks`,
 * index.ts, quakePrint) and control 2 below would prove nothing: it went red on the first tree that wrote
 * that mark, and by that this reading is held.
 */
function toldOf(h: Hazard): HazardShape {
  if (h.mark === undefined) return h.shape;
  return isHoled(h.shape) ? shapeHoled(h.mark.shape, h.shape.hole) : h.mark.shape;
}

function play(f: BossFixture, spoil?: Spoil, hide?: Hide): { seen: Seen[]; floor: Floor } {
  const seen = new Map<number, Seen>();
  /** What the tell of a group showed: the shape of every piece of it on every tick of its tell. */
  const shown = new Map<number, Map<string, HazardShape>>();
  /** What each tick of a group's tell showed, a tick an entry; ticks that showed the same shapes are one entry. */
  const ticksShown = new Map<number, Map<string, HazardShape[]>>();
  /** The ticks of a group's tell seen so far. */
  const toldTicks = new Map<number, number>();
  const floor: Floor = { groups: 0, pieces: 0, places: 0, untold: 0, late: 0, thin: 0 };
  const sampled = new Map<string, { places: number; untold: number; late: number }>();
  const hurting = new Set<number>();
  let spoiled = false;
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && own(f).loop === 0; i++) {
    const o = own(f);
    if (o.phase === 'rest' || o.phase === 'approach' || o.phase === 'entry' || o.phase === 'opening') rideTo(f, at(bossBody(f).pos, inward(f), awayOf(f)));
    tick(f);
    // The next loop's first tell is the next loop's.
    if (own(f).loop !== 0) break;
    /** What this tick's tells show, by group: held against the pieces that hurt from the next tick on. */
    const now = new Map<number, HazardShape[]>();
    for (const h of f.state.hazards as Hazard[]) {
      if (h.owner !== 'boss') continue;
      // The hazards of one cast are one mark (the contract's H2, Hazard.group), laid in pieces, and the
      // pieces of the tell are not, one for one, the pieces of the strike. So a mark that is a group is held
      // to the line by the floor: every piece of it that hurts lies, by sampled ground, inside what the
      // pieces of its group's tell showed (helpers.ts, untold). A piece with no tell of its own passes only
      // where other pieces of its cast told all its ground.
      // A MARK WITH A HOLE is held by the floor the same way, as a cast of one piece: a Quake whose band is
      // left unfilled in a strip is one hazard, the band with the strip as its hole (index.ts, quakeMark;
      // the contract's 3C), and the hole is tested, not filled (helpers.ts, inside).
      const mark = h.group ?? h.id;
      if (h.group !== undefined || isHoled(h.shape)) {
        if (!shown.has(mark)) shown.set(mark, new Map());
        const tells = shown.get(mark)!;
        if (h.phase === 'tell') {
          if (!now.has(mark)) now.set(mark, []);
          if (hide === undefined || !hide(h, toldTicks.get(mark) ?? 0)) {
            // What a tell shows: the printed footprint where the hazard carries one (Hazard.mark), else its shape.
            const shape = toldOf(h);
            tells.set(JSON.stringify(shape), { ...shape });
            now.get(mark)!.push({ ...shape });
          }
        }
        if (h.phase === 'live') {
          const laidElse = spoil !== undefined && !spoiled ? spoil(h) : null;
          if (laidElse !== null) spoiled = true;
          const piece = laidElse ?? h.shape;
          const ticks = ticksShown.get(mark) ?? new Map<string, HazardShape[]>();
          // A piece that stands as it stood, with its group's tell as it was, is not sampled again.
          const key = `${mark} ${tells.size} ${ticks.size} ${JSON.stringify(piece)}`;
          let was = sampled.get(key);
          if (was === undefined) {
            // A place is late where any one tick of the tell did not show it; a cast with no tick of a tell told nothing.
            const late = new Set<string>();
            for (const tickShapes of ticks.size > 0 ? ticks.values() : [[]]) for (const p of untold(tickShapes, piece, GRAIN_L)) late.add(`${p.x} ${p.y}`);
            was = { places: groundOf(piece, GRAIN_L).length, untold: untold([...tells.values()], piece, GRAIN_L).length, late: late.size };
          }
          sampled.set(key, was);
          if (!hurting.has(mark)) floor.groups += 1;
          hurting.add(mark);
          floor.pieces += 1;
          floor.places += was.places;
          floor.untold += was.untold;
          floor.late += was.late;
          if (was.places === 0) floor.thin += 1;
        }
      }
      const s = seen.get(mark) ?? { card: h.card ?? '', kind: h.shape.kind, firstPhase: h.phase, toldTicks: 0, hurt: false };
      if (h.phase === 'tell') {
        // A mark that is seen in its tell has not hurt yet.
        expect(s.hurt, `${s.card} is told after it hurt`).toBe(false);
        s.toldTicks += 1;
      }
      if (h.phase === 'live') s.hurt = true;
      seen.set(mark, s);
    }
    for (const [mark, shapes] of now) {
      if (!ticksShown.has(mark)) ticksShown.set(mark, new Map());
      ticksShown.get(mark)!.set(JSON.stringify(shapes), shapes);
      toldTicks.set(mark, (toldTicks.get(mark) ?? 0) + 1);
    }
  }
  expect(own(f).loop, 'the loop comes round').toBe(1);
  return { seen: [...seen.values()], floor };
}

/** The card a row's attack is laid under: the kit card's code, or the plan's heading of an inherited move. */
const codeOf = (a: BossAttack): string => a.kitCard ?? a.card!;

/** A boss of the list in its ring, in a level of the data that holds it. */
function fixtureOf(b: BossAttackCard): BossFixture {
  const land = Number(b.land.slice(2));
  const card = bossAttackCards(b.land).indexOf(b);
  const strong = b.attacks.some((a) => a.kitCard === 'B4');
  const where = fightOf(land, card, strong);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  return f;
}

const GIANTS = bossAttackCards().filter((b) => b.giantOf !== undefined);
const BREAKERS = bossAttackCards().filter((b) => b.role === 'Breaker');
const KIT = ['B1', 'B2', 'B3', 'B4', 'G1', 'G2', 'G3', 'G4'];
const INHERITED = [...new Set(GIANTS.flatMap((b) => b.attacks.filter((a) => a.kind === 'inherited').map((a) => a.card!)))];

/** The cards that laid a mark before their hit, over every boss played. */
const laid = new Set<string>();
let bossesWithMark = 0;
/** The floor's proof over every boss played, and the bosses that laid a mark in pieces or with a hole. */
const proved: Floor = { groups: 0, pieces: 0, places: 0, untold: 0, late: 0, thin: 0 };
const inPieces: string[] = [];

describe('M9: a boss of this folder lays the ground mark of every attack of its table before the hit', () => {
  for (const b of [...GIANTS, ...BREAKERS]) {
    it(`M9: ${b.land} ${b.name} (${b.giantOf !== undefined ? `giant ${b.giantOf}` : b.role}): ${b.attacks.map(codeOf).map((c) => c.split(',')[0]).join(', ')}`, () => {
      const f = fixtureOf(b);
      const { seen, floor } = play(f);
      // A mark that is a group: no piece of it hurts a place its group's tell did not show.
      expect(floor.untold, `${b.name}: places a piece hurts that its cast's tell did not show`).toBe(0);
      // And none hurts a place that some tick of its cast's tell did not show: no piece of a tell is laid late.
      expect(floor.late, `${b.name}: places a piece hurts that a tick of its cast's tell did not show`).toBe(0);
      if (floor.groups > 0) inPieces.push(`${b.land} ${b.name}`);
      for (const k of Object.keys(proved) as (keyof Floor)[]) proved[k] += floor[k];
      for (const a of b.attacks) {
        const code = codeOf(a);
        const marks = seen.filter((s) => s.card === code);
        // The list says every attack of these rows lays a mark; the test holds each against it.
        expect(a.lays, `${code} in the list`).toBe(true);
        expect(marks.length, `${b.name}: ${code} lays a mark`).toBeGreaterThan(0);
        for (const m of marks) {
          expect(m.firstPhase, `${code}: first seen in its tell`).toBe('tell');
          expect(m.toldTicks, `${code}: told before it hurts`).toBeGreaterThan(0);
          expect(m.hurt, `${code}: the mark's ground hurts after it`).toBe(true);
        }
        // A card of two marks lays both (card G3: "Charge lane, Landing ring").
        expect(new Set(marks.map((m) => m.kind)).size, `${code}: the marks ${a.marks.join(', ')}`).toBeGreaterThanOrEqual(a.marks.length);
        laid.add(code);
      }
      // No hazard of the boss's is laid under a card that is not of its table. The ground of a land's
      // signature carries no card (the Behemoth's burning crack, boss-cards/LA6-ashen-citadel.md l.28, is
      // the lane its Magma Rush marked and ran): it is no attack of the list and is not counted here.
      expect([...new Set(seen.map((s) => s.card).filter((c) => c !== ''))].sort()).toEqual(b.attacks.map(codeOf).sort());
      bossesWithMark += 1;
    });
  }

  it('M9: a mark with a hole is held by the floor, and the proof goes red when it hurts outside its tell: turned, its hole filled, or told late', () => {
    // The Breaker of land 7 lays its Quake with a hole where its stone shelters a strip (breaker-la7.ts).
    const b = BREAKERS.find((x) => Number(x.land.slice(2)) === standingStone().land)!;
    const whole = play(fixtureOf(b)).floor;
    expect(whole.groups).toBeGreaterThan(0);
    expect(whole.places).toBeGreaterThan(0);
    expect(whole.untold).toBe(0);
    // Control 1: the first piece that hurts is laid turned half round, across the kit's gap. One piece, one tick.
    const turned = play(fixtureOf(b), (h) => {
      const band = wholeOf(h.shape);
      return isHoled(h.shape) && band.kind === 'sector' ? shapeHoled({ ...band, dir: band.dir + Math.PI }, h.shape.hole) : null;
    }).floor;
    expect(turned.pieces).toBe(whole.pieces);
    expect(turned.untold).toBeGreaterThan(0);
    // Control 2: the band beyond the stone's far side is laid with its hole filled, over the strip itself.
    // One piece, one tick.
    const f = fixtureOf(b);
    const inStrip = play(f, (h) => {
      const lee = own(f).lee;
      const band = wholeOf(h.shape);
      if (lee === null || !isHoled(h.shape) || band.kind !== 'sector' || band.rInner < lee.fromL) return null;
      return band;
    }).floor;
    expect(inStrip.pieces).toBe(whole.pieces);
    expect(inStrip.untold).toBeGreaterThan(0);
    // Control 4, the late-laid tell: the mark's tell is left unseen on the first tick of its cast's tell and
    // seen on every tick after. Read over the whole tell at once every place was shown on some tick, so the
    // first reading holds nothing against it; read tick by tick every place it hurts is late.
    expect(whole.late).toBe(0);
    let lateLaid = -1;
    const laidLate = play(fixtureOf(b), undefined, (h, nth) => {
      if (nth !== 0) return false;
      if (lateLaid < 0) lateLaid = h.id;
      return h.id === lateLaid;
    }).floor;
    expect(lateLaid).toBeGreaterThanOrEqual(0);
    expect(laidLate.pieces).toBe(whole.pieces);
    expect(laidLate.untold).toBe(0);
    expect(laidLate.late).toBeGreaterThan(0);
    expect(laidLate.late).toBeLessThanOrEqual(laidLate.places);
    // Control 3: a piece whose cast told nothing: every place of it is untold.
    const some: AnyShape = { kind: 'circle', x: 0, y: 0, r: GRAIN_L * 4 };
    expect(untold([], some, GRAIN_L).length).toBe(groundOf(some, GRAIN_L).length);
    expect(untold([some], some, GRAIN_L)).toHaveLength(0);
    console.log(`M9 control (${b.land} ${b.name}): as laid ${whole.groups} casts with a hole, ${whole.pieces} pieces that hurt (the mark on a tick), ${whole.places} places, ${whole.untold} untold; the band turned across the gap on one tick: ${turned.untold} untold; its hole filled on one tick: ${inStrip.untold} untold; its tell laid a tick late: ${laidLate.untold} untold, ${laidLate.late} late`);
  });

  it('M9: the count of the cards of this folder with a ground mark and without, each beside the list\'s', () => {
    // The kit's cards and the inherited moves, each played by a boss above and each as the list says.
    for (const code of KIT) expect(attackCardLaysMark('kit', code), code).toBe(true);
    for (const heading of INHERITED) expect(attackCard('behaviours', heading).groundMark.lays, heading).toBe(true);
    const cards = [...KIT, ...INHERITED];
    expect(cards.filter((c) => laid.has(c))).toEqual(cards);
    // Every giant of the list, and a Breaker a land.
    expect(GIANTS.length).toBe(groundMarkCounts().bosses['giants']);
    expect(BREAKERS.length).toBe(levels.length);
    for (const heading of INHERITED) expect(attackCardHas('behaviours', heading), heading).toBe(true);
    expect(bossesWithMark).toBe(GIANTS.length + BREAKERS.length);
    // The floor's proof was no empty one: a boss laid a mark in pieces or with a hole, places of the floor were held, none untold.
    expect(proved.groups).toBeGreaterThan(0);
    expect(proved.places).toBeGreaterThan(0);
    expect(proved.untold).toBe(0);
    expect(proved.late).toBe(0);
    console.log(`M9: marks laid in pieces or with a hole (${inPieces.join('; ')}): ${proved.groups} casts, ${proved.pieces} pieces that hurt (a piece on a tick), ${proved.places} places of the floor held against their cast's tell, ${proved.untold} untold (shown on no tick of the tell), ${proved.late} late (not shown on some tick of it); ${proved.thin} pieces too thin for the grid of ${GRAIN_L} L`);
    const withMark = bossesWithMark + cards.filter((c) => laid.has(c)).length;
    const without = 0;
    console.log(`M9: the bosses' loop (${GIANTS.length} giants, ${BREAKERS.length} Breakers, the kit's ${KIT.join(' ')}, the ${INHERITED.length} inherited giant moves): with a ground mark ${withMark}, without ${without}; ${withMark + without} rows played`);
  });
});
