// The fighter's ride of the tenth level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
//
// THE PLAN AGAINST THIS RIDE (the land team's reading; the ride is the one above, ridden once a process):
// - THE LORD'S FIGHT ORDER (game-plan/ENEMIES-lords.md l.133: "Fight order: I: W1, W3, W2. II: W4, W2, W5.
//   III: W1, W5, W6. Plain fallback: W1. Signature: W6"). Held on what the ride shows: the attacks of the
//   level's last fight, in the order their marks were first laid, are the data's loops walked in the order
//   of the phases, each from its first card (or its one-time entry card where the data names one) and round
//   again, a card of the loop or the plain fallback in its place; every phase is reached; and the fight is
//   the lord's (the events lordPhase, one a gate, and lordKilled, one).
//   AN EMPTY SLOT OF THE PLAIN FALLBACK, turned Dec 10, 2026 (floor reader 5, on the lead's fr5v; first red
//   at the enemies builder's 57d8a05c23dffa376551cddf5f89be083f179758, the merge of main's fourth round into
//   his line: green on main alone and on his line before it, so no one row of his is its cause). THE CAUSE,
//   MEASURED on the ride's own record: in the third phase the slot of W1, the plain fallback, laid no mark
//   five times, each after W6. The path is the plan's (game-plan/ENEMIES-lords.md l.30, Room to answer: "If
//   even the plain fallback cannot be read safely, take a harmless plain recovery"; src/sim/boss/lords/
//   frame.ts, startTell to plainRecovery: the fallback's own recovery, no mark and no tell; the row O824),
//   and the walk, which reads marks, could not see a slot that lays none: it read the card after as a
//   stray. THE NARROWING: where the walk waits for the plain fallback itself, in its own slot, and the next
//   attack is the card after it in the loop, the slot is counted as empty and stepped over. An empty slot
//   of any card but the plain fallback is a stray still (such a card's place is the fallback's, l.30).
//   WHAT HOLDS THE EMPTY SLOT ITSELF is not this ride, which sees marks alone, but the lords' own bed:
//   tests/sim/boss/lords/no-tick.test.ts (O824) holds that W1 with no placement takes the recovery of its
//   card to the tick, then the rest, then the loop's next slot. (MEASURED Dec 11, 2026, a change of its
//   own, put back: with that recovery cut to no tick this ride stays green and that file goes red; a first
//   clause of this file that asked the empty slot to show as a longer wait did not go red on it and was
//   taken out, for a clause never seen red holds nothing.)
//   THE FLOOR, the land's owner's (the elites' builder's) word: a Warden whose plain fallback never lays its
//   mark in a phase must not pass by a long line of empty slots. In every phase where a slot of the plain
//   fallback stood empty, its mark is laid in its own slot once at least.
//   NOT HELD HERE, and named: how many slots may stand empty (the count is said in the test's line), and
//   why five stand empty on that source and none on main: the lords' builder's row (his word of Dec 11,
//   2026, 12:05 AM MT: l.30 goes on "and flag the map or card", and the frame flags nothing today).
// - THE LORD'S WOLVES (l.135: "Helpers: Two base Dire Wolves at once. W4 adds up to two"; l.181, W4: "Phase
//   II only. Empty cap space is not backfilled until the next W4"; l.203, W6: "No wolf rises from the
//   dirt"). Held: every helper first seen in his fight is the data's helper body, not of the tougher tier
//   ("base"); the helpers first seen on one tick are no more than the data's cap; and each such tick lies
//   in the strike of a card of the second phase's loop (after its mark's tell, by the watcher's liveAt).
// Not held here, and why: the cards' sizes and times (tests/sim/boss/lords/warden-cards.test.ts holds each
// against the data; this ride showed them as the plan's, the team's notes say which); the wolves alive at
// once (the watcher writes a body down once, where it first stands).
import { describe, expect, it } from 'vitest';
import { lordHelpers, lordSection } from '../../../src/sim/boss/lords/numbers';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel, rideOf } from './level';
import { land } from './ride';
import { data } from '../../sim/integration/bed';

rideLimit();

/** The level's place in the second land's list, counted from nought: the tenth. No number of the game. */
const TENTH = 9;
const NONE = 0;
const ONE = 1;
const TWICE = 2;

landLevel(TENTH);

describe('the plan against the ride of the tenth level: the lord\'s fight order and his wolves', () => {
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
    /** By the phase: the slots of the plain fallback that stood empty, and the times its mark was laid in its own slot. */
    const empty: number[] = section.order.map(() => NONE);
    const own: number[] = section.order.map(() => NONE);
    for (let i = NONE; i < walked.length; i += ONE) {
      const code = walked[i]!;
      const loop = section.order[phase]!;
      const want = entered ? loop[at % loop.length]! : section.entry[phase]!;
      const next = phase + ONE < section.order.length ? (section.entry[phase + ONE] ?? section.order[phase + ONE]![NONE]!) : null;
      if (code === want) {
        if (entered && want === section.fallback) own[phase]! += ONE;
        if (entered) at += ONE; else entered = true;
        perPhase[phase]! += ONE;
      } else if (code === next) {
        phase += ONE;
        entered = true;
        at = section.entry[phase] === null ? ONE : NONE;
        // A phase with no entry card begins with its loop's first card: the plain fallback's own slot where it is that card.
        if (section.entry[phase] === null && code === section.fallback) own[phase]! += ONE;
        perPhase[phase]! += ONE;
      } else if (code === section.fallback && entered) {
        at += ONE;
        fallbacks += ONE;
        perPhase[phase]! += ONE;
      } else if (entered && want === section.fallback && code === loop[(at + ONE) % loop.length]!) {
        // The plain fallback's own slot stood empty (l.30, "a harmless plain recovery"): stepped over, and this card walked.
        at += TWICE;
        perPhase[phase]! += ONE;
        empty[phase]! += ONE;
      } else {
        strays.push(`attack ${i + ONE} is ${code}, the walk waits for ${want}${next === null ? '' : ` or ${next}`} in phase ${phase + ONE}`);
      }
    }
    console.log(`  ${level.id}, ${section.name}: ${walked.length} attacks from tick ${from} to ${to}; a phase ${perPhase.join(', ')}; the plain fallback in a card's place ${fallbacks} times, its own slot empty ${empty.join(', ')} times a phase and marked ${own.join(', ')}; the order ${section.order.map((l) => l.join(' ')).join(' | ')}`);
    // THE FLOOR: where a slot of the plain fallback stood empty in a phase, its mark was laid in its own slot there once at least.
    empty.forEach((slots, p) => {
      if (slots > NONE) expect(own[p]!, `phase ${p + ONE}: the slot of ${section.fallback} stood empty ${slots} times and its mark was never laid in its own slot`).toBeGreaterThan(NONE);
    });
    expect(strays).toEqual([]);
    expect(phase).toBe(section.order.length - ONE);
    expect(run.facts.events['lordPhase'] ?? NONE).toBe(section.order.length - ONE);
    expect(run.facts.events['lordKilled'] ?? NONE).toBe(ONE);
  }, BED_MS);

  it('his wolves: the data\'s helper body, of the base tier, no more than the cap on one tick, each on the strike of a card of the second phase\'s loop', () => {
    const { level, seen, from, to, section, attackOf, marks } = fightOf();
    const helpers = lordHelpers(data, land.number);
    expect(helpers).not.toBeNull();
    const SECOND = ONE;
    const callers = new Set(section.order[SECOND]!.map(attackOf));
    const wolves = seen.bodies.filter((b) => b.form === 'helper' && b.tick >= from && b.tick <= to);
    expect(wolves.length).toBeGreaterThan(NONE);
    const byTick = new Map<number, number>();
    for (const w of wolves) {
      expect(w.body).toBe(helpers!.body);
      expect(w.tougher).toBe(false);
      byTick.set(w.tick, (byTick.get(w.tick) ?? NONE) + ONE);
    }
    const loose: number[] = [];
    for (const [tick, count] of byTick) {
      expect(count, `the wolves first seen on tick ${tick}`).toBeLessThanOrEqual(helpers!.cap);
      if (!marks.some((h) => callers.has(h.attack) && h.liveAt <= tick && tick <= h.endAt)) loose.push(tick);
    }
    console.log(`  ${level.id}: ${wolves.length} helpers of ${helpers!.name} in ${byTick.size} calls, the cap ${helpers!.cap}; calls outside a strike of the second phase's cards: ${loose.length}`);
    expect(loose).toEqual([]);
  }, BED_MS);
});
