// The fighter's ride of the tenth level of the third land, Blighted Mire (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
//
// THE PLAN AGAINST THIS RIDE (the land team's reading; the ride is the one above, ridden once a process),
// in the form the team of Land 2 wrote theirs (tests/lands/la2/level-10-ride.test.ts):
// - THE LORD'S FIGHT ORDER (game-plan/ENEMIES-lords.md l.211: "Fight order: I: B1, B3, B1. II: B4, B3, B2.
//   III: B6, B3, B5. Plain fallback: B3. Signature: B5"). Held on what the ride shows: the attacks of the
//   level's last fight, in the order their marks were first laid, are the data's loops walked in the order
//   of the phases, each from its first card (or its one-time entry card where the data names one) and round
//   again, a card of the loop or the plain fallback in its place; every phase is reached; and the fight is
//   the lord's (the events lordPhase, one a gate, and lordKilled, one).
// - THE LORD HAS NO HELPERS (l.213: "Helpers: None. B4 is the Baron's submerged anchor, not an add"). Held:
//   the data names no helper of his, and no helper is first seen from his fight's first tick to its last.
// - THE LORD'S FIRST FALL GIVES HIS MOUNT AND OPENS THE NEXT LAND (ENEMIES-lords.md l.43: "First win unlocks
//   the lord's mount"; GAME-PLAN-exact-rules.md l.89, F6, and l.127, H5: "Any new mount is in a separate
//   `mount_awarded_id` field"). Held on the state the ride left and on the settlement the app makes of it
//   (src/app/settle.ts, read, not written): the rules name a mount at the lord's fall, the data opens that
//   mount by the lord of this land's last level, the land opened is the next, and the ride's settlement
//   carries the same mount as awarded on the route of a level won. The land's armour opens in the Store
//   when the land's last level stands cleared (the Store's own tests hold that reading of the save); what
//   is held here is that the settlement is one of a level won.
// Not held here, and why: the cards' sizes and times (the lord's own tests under tests/sim/boss/lords hold
// each against the data).
import { describe, expect, it } from 'vitest';
import { CLEAR, lordWon, settlementOf } from '../../../src/app/settle';
import { unlockOf } from '../../../src/data/index';
import { lordHelpers, lordSection } from '../../../src/sim/boss/lords/numbers';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel, rideOf } from './level';
import { LAND_CODE, land } from './ride';
import { data } from '../../sim/integration/bed';

rideLimit();

/** The level's place in the third land's list, counted from nought: the tenth. No number of the game. */
const TENTH = 9;
const NONE = 0;
const ONE = 1;
/** The kind of a lock a lord's fall opens, as the data's table of unlocks names it. */
const LORD = 'lord';

landLevel(TENTH);

describe('the plan against the ride of the tenth level: the lord\'s fight order, and no helper of his', () => {
  /** The lord's fight of the ride: its first and last tick, and its cards as the data names them. */
  const fightOf = () => {
    const { level, run, seen } = rideOf(TENTH);
    const boss = run.facts.boss;
    const last = level.fights.length - ONE;
    const from = boss.startTicks[last]!;
    const to = boss.killTicks[last]!;
    const section = lordSection(data, land.number);
    /** A card's attack as a hazard names it: the card's heading without its code and the lord's name. */
    const attackOf = (code: string): string => section.cardHeading[code]!.replace(`${code}. `, '').replace(`, ${section.name}`, '');
    const codeOf = new Map(Object.keys(section.cardHeading).map((code) => [attackOf(code), code]));
    const marks = seen.hazards.filter((h) => h.owner === 'boss' && h.tick >= from && h.tick <= to).sort((a, b) => a.tick - b.tick);
    return { level, run, seen, from, to, section, attackOf, codeOf, marks };
  };

  it('his attacks are the data\'s loops walked in the order of the phases, each from its first card and round again', () => {
    const { level, run, from, to, section, codeOf, marks } = fightOf();
    expect(to).toBeGreaterThan(from);
    // One entry an attack: the marks of one card laid on one tick are one attack.
    const walked: string[] = [];
    let lastKey = '';
    for (const h of marks) {
      const code = codeOf.get(h.attack);
      expect(code, `${h.attack} on tick ${h.tick} is a card of ${section.name}`).toBeDefined();
      const key = `${h.tick}:${code!}`;
      if (key !== lastKey) walked.push(code!);
      lastKey = key;
    }
    expect(walked.length).toBeGreaterThan(NONE);
    // The walk: a phase begins with its entry card where the data names one, then its loop from the first.
    let phase = NONE;
    let at = NONE;
    let entered = section.entry[NONE] === null;
    let fallbacks = NONE;
    const strays: string[] = [];
    const perPhase: number[] = section.order.map(() => NONE);
    for (let i = NONE; i < walked.length; i += ONE) {
      const code = walked[i]!;
      const loop = section.order[phase]!;
      const want = entered ? loop[at % loop.length]! : section.entry[phase]!;
      const next = phase + ONE < section.order.length ? (section.entry[phase + ONE] ?? section.order[phase + ONE]![NONE]!) : null;
      if (code === want) {
        if (entered) at += ONE; else entered = true;
        perPhase[phase]! += ONE;
      } else if (code === next) {
        phase += ONE;
        entered = true;
        at = section.entry[phase] === null ? ONE : NONE;
        perPhase[phase]! += ONE;
      } else if (code === section.fallback && entered) {
        at += ONE;
        fallbacks += ONE;
        perPhase[phase]! += ONE;
      } else {
        strays.push(`attack ${i + ONE} is ${code}, the walk waits for ${want}${next === null ? '' : ` or ${next}`} in phase ${phase + ONE}`);
      }
    }
    console.log(`  ${level.id}, ${section.name}: ${walked.length} attacks from tick ${from} to ${to} (${walked.join(' ')}); a phase ${perPhase.join(', ')}; the plain fallback in a card's place ${fallbacks} times; the order ${section.order.map((l) => l.join(' ')).join(' | ')}`);
    expect(strays).toEqual([]);
    expect(phase).toBe(section.order.length - ONE);
    expect(run.facts.events['lordPhase'] ?? NONE).toBe(section.order.length - ONE);
    expect(run.facts.events['lordKilled'] ?? NONE).toBe(ONE);
  }, BED_MS);

  it('he has no helpers: the data names none of his, and no helper is first seen in his fight', () => {
    const { level, seen, from, to } = fightOf();
    expect(lordHelpers(data, land.number)).toBeNull();
    const helpers = seen.bodies.filter((b) => b.form === 'helper' && b.tick >= from && b.tick <= to);
    console.log(`  ${level.id}: ${helpers.length} helpers first seen from tick ${from} to ${to}`);
    expect(helpers.map((b) => `${b.body} on tick ${b.tick}`)).toEqual([]);
  }, BED_MS);

  it('his first fall gives his mount and opens the next land: the rules name the mount the data opens by this land\'s lord, and the ride\'s settlement carries it on the route of a level won', () => {
    const { level, run, ended } = rideOf(TENTH);
    const end = run.file.end;
    expect(ended).not.toBeNull();
    expect(end).toBeDefined();
    const fell = ended!.stats.lordKilled;
    expect(fell).toBeDefined();
    expect(fell!.mount).not.toBeNull();
    const opens = unlockOf(String(fell!.mount));
    console.log(`  ${level.id}: the lord's fall gives ${String(fell!.mount)} (the data opens it by: ${opens.words}) and opens land ${String(fell!.opensLand)}`);
    expect(opens.kind).toBe(LORD);
    expect(opens.land).toBe(LAND_CODE);
    expect(opens.level).toBe(land.levels[TENTH]!.level);
    expect(fell!.opensLand).toBe(land.number + ONE);
    const won = lordWon(ended!, end!);
    expect(won).not.toBeNull();
    expect(won!.mount).toBe(fell!.mount);
    const settlement = settlementOf(ended!, end!);
    expect(settlement.route).toBe(CLEAR);
    expect(settlement.level).toBe(level.id);
    expect(settlement.mountAwardedId).toBe(fell!.mount);
  }, BED_MS);
});
