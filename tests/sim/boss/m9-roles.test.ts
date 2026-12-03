// The ground marks of the roles' cards (gate M9, tools/GATE-2.md row M9): a card whose plan line names a
// danger mark on the ground lays it in its tell, before the hit; a card whose mark is `none` lays none.
//
// THE PLAN'S SIDE is the data's list (pipeline/GROUND-MARKS.tsv, read as src/data/attack-cards.ts): the kit
// cards of ENEMIES-bosses.md by their codes (`attackCardsOf('kit')`), and a land's boss cards with their
// attacks (`bossAttackCards`). THE BUILD'S SIDE is the roles as the frame plays them (`rolesOn`, roles.ts),
// each on the body of its land: in every land that holds the role, its plain form and its stronger form
// are played until every attack of the form has been told once, and what each tell laid is read.
//
// A GROUND MARK is a hazard of the boss's that is first seen in its tell, with its hit still to come
// (`liveAt` later than the tick it was laid), and that is no neutral cue (`own.effect: 'none'`), as the
// enemies' M9 reads it (tests/sim/enemies/m9.test.ts).
//
// THE TEST'S HAND: while no card is under way the rider is put on one after another of a wheel of places
// round the boss, each held a tick in the first pass round the wheel and longer in the next, so that every
// card's When holds at some time; he stands while a card is played. No number of the game is typed: the wheel's lengths are shares of the ring's radius.
import { describe, expect, it } from 'vitest';
import { attackCard, attackCardsOf, bossAttackCards, levels } from '../../../src/data/index';
import type { BossAttackCard } from '../../../src/data/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { loopOf, rideTo, roleFixture, tick } from './role-helpers';

const MINE: RoleName[] = ['Marksman', 'Bombardier', 'Skylord', 'Warlord', 'Runner'];
const LANDS = levels.map((l) => l.number);

/** The wheel of places: shares of the ring's radius, and the turns of the circle. */
const SHARES = [1 / 20, 1 / 8, 1 / 5, 1 / 3, 1 / 2, 3 / 4];
const TURNS = 8;
/** How many ticks a place of the wheel is held, a pass round the wheel after another. */
const HOLDS = [1, 13, 61, 181];

/** What a card's tells laid: the marks, whether each lay before its hit, and the neutral cues. */
interface Laid { marks: number; before: boolean; neutral: number; told: number; kinds: string[] }

const hasFight = (role: RoleName, land: number, strong: boolean): boolean =>
  levels.find((l) => l.number === land)!.levels.some((lv) => lv.fights.some((f) => f.role === role && f.strongerForm === strong));

/** One form of a role's body in a land, played until every card of the form was told: what each card laid, by its code. */
function play(role: RoleName, land: number, strong: boolean, codes: string[]): Map<string, Laid> {
  const f = roleFixture((frame) => rolesOn(frame)[role]!, role, strong, land);
  const laid = new Map<string, Laid>();
  const known = new Set<number>();
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  let wheel = 0;
  let held = 0;
  let pass = 0;
  let was = '';
  for (let i = 0; i < limit && codes.some((c) => !laid.has(c) || was === c); i += 1) {
    const own = loopOf(f);
    if ((own.card ?? '') === '') {
      const ring = f.fight.ring!;
      const share = SHARES[wheel % SHARES.length]!;
      const turn = (Math.floor(wheel / SHARES.length) % TURNS) / TURNS;
      // The next place of the wheel after this pass's hold; a pass round the wheel done, the next hold.
      held += 1;
      if (held >= HOLDS[pass % HOLDS.length]!) {
        held = 0;
        wheel += 1;
        if (wheel % (SHARES.length * TURNS) === 0) pass += 1;
      }
      const a = turn * Math.PI * 2;
      const at = { x: f.body.pos.x + Math.cos(a) * share * ring.r, y: f.body.pos.y + Math.sin(a) * share * ring.r };
      // Inside the ring: a place beyond the wall is drawn in to it.
      const d = Math.hypot(at.x - ring.x, at.y - ring.y);
      const most = ring.r - f.data.number('rider_body_radius_L');
      rideTo(f, d > most ? { x: ring.x + ((at.x - ring.x) / d) * most, y: ring.y + ((at.y - ring.y) / d) * most } : at);
    }
    tick(f);
    const code = loopOf(f).card ?? '';
    if (code !== '' && code !== was) {
      const got = laid.get(code) ?? { marks: 0, before: true, neutral: 0, told: 0, kinds: [] };
      got.told += 1;
      laid.set(code, got);
    }
    was = code;
    for (const h of f.state.hazards) {
      if (known.has(h.id)) continue;
      known.add(h.id);
      if (h.ownerId !== f.body.id || code === '') continue;
      const got = laid.get(code)!;
      if (h.own['effect'] === 'none') got.neutral += 1;
      else if (h.phase === 'tell') {
        got.marks += 1;
        if (!got.kinds.includes(h.shape.kind)) got.kinds.push(h.shape.kind);
        if (!(h.liveAt > f.state.clock.tick)) got.before = false;
      }
    }
  }
  return laid;
}

interface Row { role: RoleName; land: number; card: BossAttackCard; laid: Map<string, Laid> }
const ROWS: Row[] = [];

/** The shape a hazard has for each of the plan's terms of a mark (the contract's shapes, types.ts). */
const SHAPE_OF: Record<string, string> = {
  'Bolt line': 'capsule', 'Charge lane': 'capsule', 'Stampede lane': 'capsule', 'Landing ring': 'circle', 'Shockwave ring': 'ring', Cone: 'sector',
};

/**
 * The rows of pipeline/GROUND-MARKS.tsv that are this file's to play, as the mapper laid them (its word of
 * Dec 3, 2026, 7:03 AM MT): of set kit the cards of the five roles, of set boss the bodies of the five roles
 * in every land. The count of a split of the work, no number of the game.
 */
const ROWS_LAID = 60;

describe('M9: every card of the Marksman, the Bombardier, the Skylord, the Warlord and the Runner lays the ground mark its plan line names before the hit, and none where it says none', () => {
  for (const role of MINE) {
    for (const land of LANDS) {
      const card = bossAttackCards(`LA${land}`).find((b) => b.role === role);
      it(`M9: the ${role} of land ${land}${card ? `, ${card.name}` : ''}: each attack of its card`, () => {
        expect(card, 'the land\'s card of the role').toBeDefined();
        const attacks = card!.attacks;
        const laid = new Map<string, Laid>();
        // The stronger form plays every card of the kit that it keeps; the plain form the ones it left out.
        for (const strong of [true, false]) {
          const missing = attacks.map((a) => a.kitCard!).filter((c) => !laid.has(c));
          if (missing.length === 0 || !hasFight(role, land, strong)) continue;
          for (const [code, l] of play(role, land, strong, missing)) if (!laid.has(code)) laid.set(code, l);
        }
        ROWS.push({ role, land, card: card!, laid });
        expect(attacks.length).toBeGreaterThan(0);
        for (const a of attacks) {
          const code = a.kitCard!;
          const got = laid.get(code);
          expect(got, `${code} ${a.name} was told`).toBeDefined();
          // The land's card and the kit card say the same of the mark.
          expect(attackCard('kit', code).groundMark.lays, `${code}: the kit card's mark`).toBe(a.lays);
          expect(a.lays, `${code}: the marks named`).toBe(a.marks.length > 0);
          if (a.lays) {
            expect(got!.marks, `${code} ${a.name}: a mark`).toBeGreaterThan(0);
            expect(got!.before, `${code} ${a.name}: before the hit`).toBe(true);
            // Each mark the line names lies there in its shape, and no other.
            expect([...got!.kinds].sort(), `${code} ${a.name}: ${a.marks.join(', ')}`).toEqual([...new Set(a.marks.map((m) => SHAPE_OF[m]))].sort());
          } else {
            expect(got!.marks, `${code} ${a.name}: no mark`).toBe(0);
          }
        }
      });
    }
  }

  it('M9: the count of the cards with a ground mark and without, each beside the plan\'s', () => {
    expect(ROWS).toHaveLength(MINE.length * LANDS.length);
    // The kit cards the bodies play: each a row of set kit, played by the body of every land.
    const codes = [...new Set(ROWS.flatMap((r) => r.card.attacks.map((a) => a.kitCard!)))];
    const kit = attackCardsOf('kit').filter((c) => codes.includes(c.card));
    expect(kit).toHaveLength(codes.length);
    const marksOf = (code: string): number[] => ROWS.filter((r) => r.card.attacks.some((a) => a.kitCard === code)).map((r) => r.laid.get(code)?.marks ?? -1);
    for (const c of kit) expect(marksOf(c.card)).toHaveLength(LANDS.length);
    const kitWith = kit.filter((c) => marksOf(c.card).every((n) => n > 0));
    const kitWithout = kit.filter((c) => marksOf(c.card).every((n) => n === 0));
    // A body's row has a mark when an attack of its card lays one (the list's cell `mark` is not `none`).
    const bodyWith = ROWS.filter((r) => r.card.attacks.some((a) => (r.laid.get(a.kitCard!)?.marks ?? 0) > 0));
    const bodyWithout = ROWS.filter((r) => r.card.attacks.every((a) => r.laid.get(a.kitCard!)?.marks === 0));
    const planWith = kit.filter((c) => c.groundMark.lays).length + ROWS.filter((r) => r.card.attacks.some((a) => a.lays)).length;
    const planWithout = kit.length + ROWS.length - planWith;
    const withMark = kitWith.length + bodyWith.length;
    const without = kitWithout.length + bodyWithout.length;
    console.log(`M9: the roles' cards (${MINE.join(', ')}): with a ground mark ${withMark} (the plan's ${planWith}), without ${without} (the plan's ${planWithout}); ${kit.length + ROWS.length} cards played: of set kit ${kit.map((c) => c.card).join(' ')} (no mark: ${kitWithout.map((c) => c.card).join(' ')}); of set boss ${ROWS.map((r) => `LA${r.land} ${r.card.name}`).join(', ')}`);
    expect([withMark, without]).toEqual([planWith, planWithout]);
    expect(planWith + planWithout).toBe(ROWS_LAID);
  });
});
