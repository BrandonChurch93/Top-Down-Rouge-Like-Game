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
// WHOSE MARK A HAZARD IS, with the land's signatures in the table (roles.ts hands every land its own):
// - A hazard is a kit card's when it is stamped with the card (Hazard.card: the role stamps the hazards it
//   lays under the kit card's name, role.ts stampHazards). A hazard of the body that is laid while a card is
//   under way and carries no card is a land's signature's own mark, under a name of its own (the Ember Rifts
//   of land 6 that fill at the entry marks "After Rift Muster (W1) finishes its 1.0 s neutral entry marks",
//   boss-cards/LA6-ashen-citadel.md l.132; the landing ring of land 3, "separately cued", the list's own
//   words of R3 there): it is no mark of the card and is not counted to it. It is not let through unread:
//   it carries neither the kit card's name nor the land's name of the attack, and where it lies in a tell
//   its hit is still to come.
// - A card a land's signature plays by a beat of its own in the card's place (a Beat with `instead`, beat.ts,
//   at the card's word in the role's loop) is told by that beat: land 5's Glacial Breath and Call is S3 with
//   the "Cone (90 deg, 3.0 L radius) replacing S3 Shockwave ring" (boss-cards/LA5-frostpeak-pass.md l.102;
//   l.106 "no 360 deg Shockwave ring"), so the bag says no kit card while it runs (role.ts sayCard). Such a
//   card is read from its beat only where it is never told as itself, and its mark is then the one the land's
//   line names in the kit card's place (the list's own marks of the row that are not the kit card's), in that
//   shape and no other.
//
// THE TEST'S HAND: while no card is under way the rider is put on one after another of a wheel of places
// round the boss, each held a tick in the first pass round the wheel and longer in the next, so that every
// card's When holds at some time; he stands while a card is played. No number of the game is typed: the wheel's lengths are shares of the ring's radius.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { attackCard, attackCardsOf, bossAttackCards, levels } from '../../../src/data/index';
import type { BossAttackCard } from '../../../src/data/index';
import type { BeatsOwn } from '../../../src/sim/boss/beat';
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

/**
 * What a card's tells laid: the marks, whether each lay before its hit, and the neutral cues. `others`: the
 * names of the hazards with no card that the body laid while the card was under way (a signature's own
 * marks), and `othersBefore`: whether each of those that lay in a tell had its hit still to come.
 */
interface Laid { marks: number; before: boolean; neutral: number; told: number; kinds: string[]; others: string[]; othersBefore: boolean }

/** What a play read: each card as it was told itself, and each card a beat was played in the place of. */
interface Played { self: Map<string, Laid>; stead: Map<string, Laid> }

/**
 * The word of each card in its role's loop (the maps the role files hand `stamped`: skylord.ts, warlord.ts,
 * runner.ts), of the three roles that carry signatures: a beat played in a card's place names that word
 * (Interlude.next). Held against the roles by every play: a card told as itself is under way under its word.
 */
const WORD_OF: Record<string, string> = {
  S1: 'swoop', S2: 'drop', S3: 'call', S4: 'cross',
  W1: 'call', W2: 'roar', W3: 'reave', W4: 'muster',
  R1: 'caltrop', R2: 'flick', R3: 'gore', R4: 'cart',
};

const fresh = (): Laid => ({ marks: 0, before: true, neutral: 0, told: 0, kinds: [], others: [], othersBefore: true });

const hasFight = (role: RoleName, land: number, strong: boolean): boolean =>
  levels.find((l) => l.number === land)!.levels.some((lv) => lv.fights.some((f) => f.role === role && f.strongerForm === strong));

/** The card a beat under way is played in the place of ('' where none is): a beat with `instead` at a card's word, in its tell, strike or recovery. */
function steadOf(f: ReturnType<typeof roleFixture>, codes: string[]): string {
  const own = loopOf(f) as ReturnType<typeof loopOf> & Partial<BeatsOwn>;
  const it = own.inter;
  if (own.phase !== 'beat' || !it || !it.instead || it.part === 'come' || it.part === 'stand') return '';
  return codes.find((c) => WORD_OF[c] === it.next) ?? '';
}

/** One form of a role's body in a land, played until every card of the form was told: what each card laid, by its code. */
function play(role: RoleName, land: number, strong: boolean, codes: string[]): Played {
  const f = roleFixture((frame) => rolesOn(frame)[role]!, role, strong, land);
  const laid = new Map<string, Laid>();
  const stead = new Map<string, Laid>();
  const known = new Set<number>();
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  let wheel = 0;
  let held = 0;
  let pass = 0;
  let was = '';
  let wasStead = '';
  for (let i = 0; i < limit && codes.some((c) => !laid.has(c) || was === c); i += 1) {
    const own = loopOf(f);
    if ((own.card ?? '') === '' && steadOf(f, codes) === '') {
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
      const got = laid.get(code) ?? fresh();
      got.told += 1;
      laid.set(code, got);
      // The word the card is under way under is the one this file reads a beat's place by.
      if (WORD_OF[code] !== undefined) expect(loopOf(f).attack, `${code}: its word in the ${role}'s loop`).toBe(WORD_OF[code]);
    }
    was = code;
    // A beat in a card's place: the card is told by it.
    const inStead = code === '' ? steadOf(f, codes) : '';
    if (inStead !== '' && inStead !== wasStead) {
      const got = stead.get(inStead) ?? fresh();
      got.told += 1;
      stead.set(inStead, got);
    }
    wasStead = inStead;
    for (const h of f.state.hazards) {
      if (known.has(h.id)) continue;
      known.add(h.id);
      if (h.ownerId !== f.body.id || (code === '' && inStead === '')) continue;
      const before = h.liveAt > f.state.clock.tick;
      if (code !== '' && h.card === undefined) {
        // A signature's own mark, laid while the card is under way: not the card's.
        const got = laid.get(code)!;
        got.others.push(h.attack);
        if (h.own['effect'] !== 'none' && h.phase === 'tell' && !before) got.othersBefore = false;
        continue;
      }
      const got = code !== '' ? laid.get(code)! : stead.get(inStead)!;
      if (h.own['effect'] === 'none') got.neutral += 1;
      else if (h.phase === 'tell') {
        got.marks += 1;
        if (!got.kinds.includes(h.shape.kind)) got.kinds.push(h.shape.kind);
        if (!before) got.before = false;
      }
    }
  }
  return { self: laid, stead };
}

interface Row { role: RoleName; land: number; card: BossAttackCard; laid: Map<string, Laid> }
const ROWS: Row[] = [];

/**
 * The shape a hazard has for each of the plan's terms of a mark (the contract's shapes, types.ts). A lane is
 * its card's rectangle, the contract's box (role.ts, bandOn; the keeper's row O783); a Bolt line is the path
 * its shot's disc sweeps, round at its ends, a capsule (role.ts, boltOn).
 */
const SHAPE_OF: Record<string, string> = {
  'Bolt line': 'capsule', 'Charge lane': 'box', 'Stampede lane': 'box', 'Landing ring': 'circle', 'Shockwave ring': 'ring', Cone: 'sector',
};
/**
 * The one card whose lane is no box yet: the Warlord's Muster Line (W4). Its sides and its rows are a strip
 * cut by the round wall, "a shape the contract's keeper has not given", told and laid as a capsule by the
 * lead's ruling of Dec 8, 2026, 6:12 AM MT (warlord.ts, sidesOf and the row's band: a STAND-IN of its own,
 * not `bandOn`). It is named here so that no other card's lane may be a capsule unseen.
 */
const SHAPE_OF_CARD: Record<string, Record<string, string>> = { W4: { 'Stampede lane': 'capsule' } };
const shapeOf = (code: string, mark: string): string | undefined => SHAPE_OF_CARD[code]?.[mark] ?? SHAPE_OF[mark];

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
        const stead = new Map<string, Laid>();
        // The stronger form plays every card of the kit that it keeps; the plain form the ones it left out.
        for (const strong of [true, false]) {
          const missing = attacks.map((a) => a.kitCard!).filter((c) => !laid.has(c));
          if (missing.length === 0 || !hasFight(role, land, strong)) continue;
          const played = play(role, land, strong, missing);
          for (const [code, l] of played.self) if (!laid.has(code)) laid.set(code, l);
          for (const [code, l] of played.stead) if (!stead.has(code)) stead.set(code, l);
        }
        // A card never told as itself is read from the beat its land plays in its place.
        const inStead = new Set<string>();
        for (const [code, l] of stead) {
          if (laid.has(code)) continue;
          laid.set(code, l);
          inStead.add(code);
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
          // The marks the line names: the kit card's; of a card played by a beat in its place, the marks the
          // land's line names in their place (its own marks that are not the kit card's), the kit card's
          // where it names none of its own.
          const own = inStead.has(code) && a.ownMarksAreTheKitCards === false ? (a.ownMarks ?? []).filter((m) => !a.marks.includes(m)) : [];
          const named = own.length > 0 ? own : a.marks;
          if (a.lays) {
            expect(got!.marks, `${code} ${a.name}: a mark`).toBeGreaterThan(0);
            expect(got!.before, `${code} ${a.name}: before the hit`).toBe(true);
            // Each mark the line names lies there in its shape, and no other.
            expect([...got!.kinds].sort(), `${code} ${a.name}: ${named.join(', ')}`).toEqual([...new Set(named.map((m) => shapeOf(code, m)))].sort());
          } else {
            expect(got!.marks, `${code} ${a.name}: no mark`).toBe(0);
          }
          // A signature's own mark laid while the card was under way: under a name of its own, told before it hurts.
          expect(got!.others.filter((name) => name === attackCard('kit', code).name || name === a.name), `${code} ${a.name}: a mark with no card under the card's own name`).toEqual([]);
          expect(got!.othersBefore, `${code} ${a.name}: a signature's mark in the card's time, before its hit`).toBe(true);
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
