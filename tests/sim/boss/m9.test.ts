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
import { describe, expect, it } from 'vitest';
import { attackCard, attackCardHas, attackCardLaysMark, bossAttackCards, groundMarkCounts, levels } from '../../../src/data/index';
import type { BossAttack, BossAttackCard } from '../../../src/data/index';
import { standingStone } from '../../../src/sim/boss/breaker-la7';
import { kitOf } from '../../../src/sim/boss/kit';
import type { AnyShape, Hazard, LevelId } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, groundOf, own, rideTo, tick, untold } from './helpers';
import type { BossFixture } from './helpers';

/** What a mark was when the test first saw it, and whether it hurt later. */
interface Seen { card: string; kind: string; firstPhase: string; toldTicks: number; hurt: boolean }

/** The grain of the grid a piece's ground is sampled by: a limit of the test, no number of the game. */
const GRAIN_L = 1 / 16;

/**
 * The floor's proof of the marks that are a group (Hazard.group: the hazards of one cast): how many pieces
 * that hurt were held against their group's tell (a piece on a tick), how many places of the floor that
 * took, how many of those places no piece of the group's tell had shown, and how many pieces were too thin
 * for the grid to hold a place of.
 */
interface Floor { groups: number; pieces: number; places: number; untold: number; thin: number }

/** A control of the test: the shape it lays in the place of a piece that hurts, or null to leave this piece as the module laid it. */
type Spoil = (piece: Hazard) => AnyShape | null;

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
 * held as the control lays it, on that one tick.
 */
function play(f: BossFixture, spoil?: Spoil): { seen: Seen[]; floor: Floor } {
  const seen = new Map<number, Seen>();
  /** What the tell of a group showed: the shape of every piece of it on every tick of its tell. */
  const shown = new Map<number, Map<string, AnyShape>>();
  const floor: Floor = { groups: 0, pieces: 0, places: 0, untold: 0, thin: 0 };
  const sampled = new Map<string, { places: number; untold: number }>();
  const hurting = new Set<number>();
  let spoiled = false;
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && own(f).loop === 0; i++) {
    const o = own(f);
    if (o.phase === 'rest' || o.phase === 'approach' || o.phase === 'entry' || o.phase === 'opening') rideTo(f, at(bossBody(f).pos, inward(f), awayOf(f)));
    tick(f);
    // The next loop's first tell is the next loop's.
    if (own(f).loop !== 0) break;
    for (const h of f.state.hazards as Hazard[]) {
      if (h.owner !== 'boss') continue;
      // The hazards of one cast are one mark (the contract's H2, Hazard.group): a Quake whose band is left
      // unfilled in a strip lays its tell and its strike in pieces (index.ts, layPieces), and the pieces of
      // the tell are not, one for one, the pieces of the strike. So a mark that is a group is held to the
      // line by the floor: every piece of it that hurts lies, by sampled ground, inside what the pieces of
      // its group's tell showed (helpers.ts, untold). A piece with no tell of its own passes only where
      // other pieces of its cast told all its ground.
      const mark = h.group ?? h.id;
      if (h.group !== undefined) {
        if (!shown.has(mark)) shown.set(mark, new Map());
        const tells = shown.get(mark)!;
        if (h.phase === 'tell') {
          // What a tell shows: the printed footprint where the hazard carries one (Hazard.mark), else its shape.
          const shape = h.mark?.shape ?? h.shape;
          tells.set(JSON.stringify(shape), { ...shape });
        }
        if (h.phase === 'live') {
          const laidElse = spoil !== undefined && !spoiled ? spoil(h) : null;
          if (laidElse !== null) spoiled = true;
          const piece = laidElse ?? h.shape;
          // A piece that stands as it stood, with its group's tell as it was, is not sampled again.
          const key = `${mark} ${tells.size} ${JSON.stringify(piece)}`;
          const was = sampled.get(key) ?? { places: groundOf(piece, GRAIN_L).length, untold: untold([...tells.values()], piece, GRAIN_L).length };
          sampled.set(key, was);
          if (!hurting.has(mark)) floor.groups += 1;
          hurting.add(mark);
          floor.pieces += 1;
          floor.places += was.places;
          floor.untold += was.untold;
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
/** The floor's proof over every boss played, and the bosses that laid a mark in pieces. */
const proved: Floor = { groups: 0, pieces: 0, places: 0, untold: 0, thin: 0 };
const inPieces: string[] = [];

describe('M9: a boss of this folder lays the ground mark of every attack of its table before the hit', () => {
  for (const b of [...GIANTS, ...BREAKERS]) {
    it(`M9: ${b.land} ${b.name} (${b.giantOf !== undefined ? `giant ${b.giantOf}` : b.role}): ${b.attacks.map(codeOf).map((c) => c.split(',')[0]).join(', ')}`, () => {
      const f = fixtureOf(b);
      const { seen, floor } = play(f);
      // A mark that is a group: no piece of it hurts a place its group's tell did not show.
      expect(floor.untold, `${b.name}: places a piece hurts that its cast's tell did not show`).toBe(0);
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

  it('M9: a mark laid in pieces is held by the floor, and the proof goes red when one piece that hurts is laid outside its cast\'s tell', () => {
    // The Breaker of land 7 lays its Quake in pieces where its stone shelters a strip (breaker-la7.ts).
    const b = BREAKERS.find((x) => Number(x.land.slice(2)) === standingStone().land)!;
    const whole = play(fixtureOf(b)).floor;
    expect(whole.groups).toBeGreaterThan(0);
    expect(whole.places).toBeGreaterThan(0);
    expect(whole.untold).toBe(0);
    // Control 1: the first piece that hurts is laid turned half round, across the kit's gap. One piece, one tick.
    const turned = play(fixtureOf(b), (h) => (h.shape.kind === 'sector' ? { ...h.shape, dir: h.shape.dir + Math.PI } : null)).floor;
    expect(turned.pieces).toBe(whole.pieces);
    expect(turned.untold).toBeGreaterThan(0);
    // Control 2: a piece of the band beyond the stone's far side is laid in the strip itself, as wide as the
    // strip at that band's outer edge. One piece, one tick.
    const f = fixtureOf(b);
    const inStrip = play(f, (h) => {
      const lee = own(f).lee;
      if (lee === null || h.shape.kind !== 'sector' || h.shape.rInner < lee.fromL) return null;
      return { ...h.shape, dir: lee.dir, halfAngle: Math.asin(lee.halfL / h.shape.rOuter) };
    }).floor;
    expect(inStrip.pieces).toBe(whole.pieces);
    expect(inStrip.untold).toBeGreaterThan(0);
    // Control 3: a piece whose cast told nothing: every place of it is untold.
    const some: AnyShape = { kind: 'circle', x: 0, y: 0, r: GRAIN_L * 4 };
    expect(untold([], some, GRAIN_L).length).toBe(groundOf(some, GRAIN_L).length);
    expect(untold([some], some, GRAIN_L)).toHaveLength(0);
    console.log(`M9 control (${b.land} ${b.name}): as laid ${whole.groups} casts in pieces, ${whole.pieces} pieces that hurt, ${whole.places} places, ${whole.untold} untold; one piece turned across the gap: ${turned.untold} untold; one piece laid in the strip: ${inStrip.untold} untold`);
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
    // The floor's proof was no empty one: a boss laid a mark in pieces, places of the floor were held, none untold.
    expect(proved.groups).toBeGreaterThan(0);
    expect(proved.places).toBeGreaterThan(0);
    expect(proved.untold).toBe(0);
    console.log(`M9: marks laid in pieces (${inPieces.join('; ')}): ${proved.groups} casts, ${proved.pieces} pieces that hurt (a piece on a tick), ${proved.places} places of the floor held against their cast's tell, ${proved.untold} untold; ${proved.thin} pieces too thin for the grid of ${GRAIN_L} L`);
    const withMark = bossesWithMark + cards.filter((c) => laid.has(c)).length;
    const without = 0;
    console.log(`M9: the bosses' loop (${GIANTS.length} giants, ${BREAKERS.length} Breakers, the kit's ${KIT.join(' ')}, the ${INHERITED.length} inherited giant moves): with a ground mark ${withMark}, without ${without}; ${withMark + without} rows played`);
  });
});
