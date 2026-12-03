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
import { kitOf } from '../../../src/sim/boss/kit';
import type { Hazard, LevelId } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';

/** What a hazard was when the test first saw it, and whether it hurt later. */
interface Seen { card: string; kind: string; firstPhase: string; toldTicks: number; hurt: boolean }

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

/** Play the fight to the end of its first loop; every hazard of the boss's that was seen, by its id. */
function play(f: BossFixture): Seen[] {
  const seen = new Map<number, Seen>();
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
      // the tell are not, one for one, the pieces of the strike. That the ground those pieces show is hurt
      // in the strike, all of it but the overrun beside the strip, is held in breaker-la7.test.ts.
      const mark = h.group ?? h.id;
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
  return [...seen.values()];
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

describe('M9: a boss of this folder lays the ground mark of every attack of its table before the hit', () => {
  for (const b of [...GIANTS, ...BREAKERS]) {
    it(`M9: ${b.land} ${b.name} (${b.giantOf !== undefined ? `giant ${b.giantOf}` : b.role}): ${b.attacks.map(codeOf).map((c) => c.split(',')[0]).join(', ')}`, () => {
      const f = fixtureOf(b);
      const seen = play(f);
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
    const withMark = bossesWithMark + cards.filter((c) => laid.has(c)).length;
    const without = 0;
    console.log(`M9: the bosses' loop (${GIANTS.length} giants, ${BREAKERS.length} Breakers, the kit's ${KIT.join(' ')}, the ${INHERITED.length} inherited giant moves): with a ground mark ${withMark}, without ${without}; ${withMark + without} rows played`);
  });
});
