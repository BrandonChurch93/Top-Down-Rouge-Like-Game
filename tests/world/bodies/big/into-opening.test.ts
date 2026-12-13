// A GIANT'S ADDED ATTACK'S RECOVERY INTO THE OPENING (src/world/bodies/big/big.ts, BigClips.openInto; ./giant.ts,
// ./flanker.ts, ./charger.ts, ./heavy.ts, INTO_OPENING).
// THE FAULT, seen on the sheets at play of land 6's giants and then on one sheet of the 18 giants whose packs stand
// (assets-src/body-la1-giant-boar-raider/proof/, INTO-ALL.json): the loop ends "G2 Pounce Chain, opening"
// (game-plan/boss-cards/LA6-ashen-citadel.md l.194), the code played every key of the recovery and then the
// opening's held key, and a card's recovery poses end by bringing the body up ("3. Scrambles back onto all four
// claws into prowling rest"): the giant went down, came up and was laid low again.
// THE CARDS' OWN ORDER is down, held, up: the same line writes the recovery as the opening itself ("1. Skids long
// across the basalt into the open Opening pose ... 2. Holds the panting open sprawl ... 3. Scrambles back onto all
// four claws into prowling rest"; l.208: "sinking straight into the open Opening pose" to "3. Squares back into
// wide hunched rest stance").
// THE WAY (way C of the sheets INTO-SHEET-pounce-chain.json and INTO-SHEET-wall-breaker.json): a body may name how
// many keys of its added attack's recovery are laid BEFORE the opening. Those show through the recovery, spread
// evenly over its ticks; the opening's key is held; the keys left out show AS THE OPENING CLOSES, each through the
// ticks it stands in the recovery as built, so that he comes up into the walk. The same painted keys in another
// order: no key is added and none goes unseen.
// RULED by the lead on Dec 10, 2026, 1:08 AM MT on the three sheets of Dec 10, 2026 (the same folder,
// INTO-WAYS-1-4.json, INTO-WAYS-5-6.json, INTO-WAYS-7-8.json): "RULED: ROAD C FOR EVERY GIANT, WITH YOUR OWN
// COUNTS: keeping two: Boar Raider, Battering Rammer, Sandstone Golem, Snow Stalker, Glacial Ram, Hellhound,
// Blackthorn Knight, Marble Acolyte, Dawn Lancer; keeping one: Frost Draugr, Ash Thrall, Iron Juggernaut, Gloam
// Hound; as built: Gargoyle Hound, Sand Skitterer, Jackal Raider, Redcap Cutthroat, Brazen Eye Wheel. The giants of
// lands 2 and 3 are not drawn now (held by pipeline/art/held.json): YES. A working look under the guard, not called
// finished. HOW: a failing test first, in src/world/bodies/big/ alone". NAMED below is that list. (This test stood
// red before the code, on my pick, before that word.) To undo a body: its line of INTO_OPENING.
// WHAT STANDS AS BEFORE and is held here: the inherited attack's recovery (it goes into the rest, where coming up
// is right); an opening that says no end (the scene's flag alone); the freeze of a body killed in its opening,
// which holds the opening's key (tests/world/bodies/big/death-in-opening.test.ts: a dead item says no state).
// Every number is read by name from the body's clips; a tick typed here is a tick of the test's own asking.
import { describe, expect, it } from 'vitest';
import { planTable } from '../../../../src/data/plan-tables';
import keysJson from '../../../../src/world/bodies/big/keys.json';
import { bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigAttack, BigMoment } from '../../../../src/world/bodies/big/big';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import { giantBody, GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART } from '../../../../src/world/bodies/big/giant';
import { flankerGiantBody, GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART } from '../../../../src/world/bodies/big/flanker';
import { heavyGiantBody, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART } from '../../../../src/world/bodies/big/heavy';
import { chargerGiantBody, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART } from '../../../../src/world/bodies/big/charger';

const GIANTS: readonly BigBody[] = [
  ...[GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART].map((p) => giantBody(p)),
  ...[GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART].map((p) => flankerGiantBody(p)),
  ...[GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART].map((p) => heavyGiantBody(p)),
  ...[GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART].map((p) => chargerGiantBody(p)),
];

/** THE BODIES NAMED AND THE KEYS OF THE ADDED ATTACK'S RECOVERY EACH LAYS BEFORE ITS OPENING: the lead's ruling of Dec 10, 2026, 1:08 AM MT ("keeping two", "keeping one"). */
const NAMED: ReadonlyMap<string, number> = new Map([
  [GIANT_BOAR_PART, 2],
  [GIANT_RAMMER_PART, 2],
  [GIANT_GOLEM_PART, 2],
  [GIANT_STALKER_PART, 2],
  [GIANT_RAM_PART, 2],
  [GIANT_HELLHOUND_PART, 2],
  [GIANT_KNIGHT_PART, 2],
  [GIANT_ACOLYTE_PART, 2],
  [GIANT_LANCER_PART, 2],
  [GIANT_DRAUGR_PART, 1],
  [GIANT_ASH_PART, 1],
  [GIANT_JUGGERNAUT_PART, 1],
  [GIANT_GLOAM_PART, 1],
]);
/** The five the same ruling leaves "as built": each goes down in its recovery as built and is not brought up before its opening. */
const LOOKED_AT_AND_NOT_NAMED: readonly string[] = [GIANT_HOUND_PART, GIANT_SKITTERER_PART, GIANT_JACKAL_PART, GIANT_REDCAP_PART, GIANT_WHEEL_PART];
/** The six of lands 2 and 3, on no sheet: the packer passes them by whole (pipeline/art/held.json: "la2 and la3 stay off the game's list"), so no pack holds a frame of them and none was looked at. */
const ON_NO_SHEET: readonly string[] = [GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_TREANT_PART, GIANT_TROLL_PART];

const named = GIANTS.filter((b) => NAMED.has(b.part)).map((b) => [b.part, b, NAMED.get(b.part)!] as const);
const notNamed = GIANTS.filter((b) => !NAMED.has(b.part)).map((b) => [b.part, b] as const);

/** A tick far from 0 at which the tests begin a state. The test's own, no number of the game. */
const T0 = 5000;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, ...over });
/** The added attack: the last of a giant's two (giant.ts, flanker.ts, charger.ts, heavy.ts lay the inherited move first). */
const added = (b: BigBody): BigAttack => b.clips.attacks[b.clips.attacks.length - 1]!;
const inherited = (b: BigBody): BigAttack => b.clips.attacks[0]!;
const recoveryKeys = (a: BigAttack): string[] => a.recovery.starts.map((_, k) => `${a.prefix}-recovery-${k + 1}`);
const openKeys = (b: BigBody): string[] => Array.from({ length: b.clips.openKeys ?? 1 }, (_, k) => `open-${k + 1}`);
/** The body as built before: the same clips with no count named. */
const asBuilt = (b: BigBody): BigBody => ({ ...b, clips: { ...b.clips, openInto: undefined } });
/** The frames through an attack's recovery, tick by tick. */
const throughRecovery = (b: BigBody, a: BigAttack): string[] =>
  Array.from({ length: a.recovery.ticks }, (_, k) => bigPoseAt(b.clips, at({ state: 'recovery', card: a.names[0]!, stateSince: T0, until: T0 + a.recovery.ticks }), T0 + k).frame);
/** The moment of the opening the rules play after the recovery, as the scene's item says it. */
const opening = (b: BigBody, over: Partial<BigMoment> = {}): BigMoment => at({ state: 'opening', stateSince: T0, until: T0 + b.clips.times.opening, open: true, ...over });
const throughOpening = (b: BigBody, over: Partial<BigMoment> = {}): string[] => Array.from({ length: b.clips.times.opening }, (_, k) => bigPoseAt(b.clips, opening(b, over), T0 + k).frame);
const runs = (frames: readonly string[]): string[] => frames.filter((f, k) => k === 0 || f !== frames[k - 1]);
/** The ticks the keys left out stand in the recovery as built. */
const tailOf = (b: BigBody, kept: number): number => added(b).recovery.ticks - added(b).recovery.starts[kept]!;

/** The attacks the plan gives a giant: the columns of its table of the giants beside the giant's name (game-plan/ENEMIES-bosses.md, "| Giant | Inherited move at giant size ... | Added attack |"), read and not typed. */
// PICK (the giants painter's, RULE 24): the columns beside the giant's name in that table ARE a giant's attacks; the plan gives their count in no sentence of its own.
// To undo: the digit typed by hand again (`.toBe(2)`) at the expect that reads ATTACKS_OF_A_GIANT, and these lines and the import of planTable out.
const PLAN_GIANTS = planTable('ENEMIES-bosses').tables.find((t) => t.header[0] === 'Giant' && t.header.includes('Added attack'));
if (!PLAN_GIANTS) throw new Error('the plan holds no table of the giants and their attacks');
const ATTACKS_OF_A_GIANT = PLAN_GIANTS.header.filter((h) => h !== 'Giant');

describe('the giants of two attacks', () => {
  it('are every giant of keys.json, each asked here once: named, looked at and not named, or on no sheet', () => {
    const parts = Object.entries(keysJson.parts).filter(([, p]) => p.look.includes('_giant_')).map(([name]) => name);
    expect(GIANTS.map((b) => b.part).sort()).toEqual([...parts].sort());
    expect([...NAMED.keys(), ...LOOKED_AT_AND_NOT_NAMED, ...ON_NO_SHEET].sort()).toEqual([...parts].sort());
    for (const b of GIANTS) { expect(b.clips.attacks.length, b.part).toBe(ATTACKS_OF_A_GIANT.length); expect(b.clips.times.opening, b.part).toBeGreaterThan(0); }
  });
});

describe('a giant named lays the first keys of its added attack\'s recovery before the opening and the keys left out as the opening closes', () => {
  it.each(named)('%s names its count, fewer than the keys its recovery holds', (_part, b, kept) => {
    expect(b.clips.openInto).toBe(kept);
    expect(kept).toBeGreaterThanOrEqual(1);
    expect(kept).toBeLessThan(added(b).recovery.starts.length);
    // the opening is longer than the keys left out stand: its key is held first
    expect(b.clips.times.opening).toBeGreaterThan(tailOf(b, kept));
  });

  it.each(named)('%s shows through the recovery the first keys alone, in order, spread evenly over its ticks', (_part, b, kept) => {
    const a = added(b), frames = throughRecovery(b, a), want = recoveryKeys(a).slice(0, kept);
    expect(runs(frames)).toEqual(want);
    const counts = want.map((f) => frames.filter((x) => x === f).length);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
    // red control: as built before, every key of the recovery in order
    expect(runs(throughRecovery(asBuilt(b), a))).toEqual(recoveryKeys(a));
  });

  it.each(named)('%s holds the opening\'s key, then shows the keys left out through the ticks each stands in the recovery as built', (_part, b, kept) => {
    const a = added(b), open = b.clips.times.opening, tail = tailOf(b, kept), frames = throughOpening(b);
    // the held part: the opening's own keys and no other
    for (const f of frames.slice(0, open - tail)) expect(openKeys(b)).toContain(f);
    expect(frames[0]).toBe('open-1');
    // as the opening closes: tick for tick what the recovery as built showed over its last ticks, pose and all
    const before = asBuilt(b);
    for (let left = tail; left >= 1; left--) {
      const now = T0 + open - left;
      const shown = bigPoseAt(b.clips, opening(b), now);
      const was = bigPoseAt(before.clips, at({ state: 'recovery', card: a.names[0]!, until: T0 + a.recovery.ticks }), T0 + a.recovery.ticks - left);
      expect(shown.frame, `left ${left}`).toBe(was.frame);
      expect(shown.squash, `left ${left}`).toBeCloseTo(was.squash, 12);
      expect(shown.tilt, `left ${left}`).toBeCloseTo(was.tilt, 12);
      expect(shown.alpha).toBe(1);
    }
    expect(runs(frames.slice(open - tail))).toEqual(recoveryKeys(a).slice(kept));
    // red control: as built before, the opening's keys to its last tick
    for (const f of throughOpening(before)) expect(openKeys(b)).toContain(f);
  });

  it.each(named)('%s shows every painted key of the recovery once in its order over the recovery and the opening, and none goes unseen', (_part, b) => {
    const a = added(b), all = [...throughRecovery(b, a), ...throughOpening(b)];
    expect(runs(all.filter((f) => f.includes('-recovery-')))).toEqual(recoveryKeys(a));
    // down, held, up: the recovery's first keys, the opening's, the keys left out
    const order = runs(all.map((f) => (f.startsWith('open-') ? 'open' : f)));
    expect(order).toEqual([...recoveryKeys(a).slice(0, b.clips.openInto), 'open', ...recoveryKeys(a).slice(b.clips.openInto)]);
  });

  it.each(named)('%s plays its inherited attack\'s recovery as before, every key, into the rest', (_part, b) => {
    const a = inherited(b);
    expect(throughRecovery(b, a)).toEqual(throughRecovery(asBuilt(b), a));
    expect(runs(throughRecovery(b, a))).toEqual(recoveryKeys(a));
  });

  it.each(named)('%s holds the opening\'s key where the opening says no end, and through the freeze of a death in it', (_part, b, kept) => {
    const tail = tailOf(b, kept), open = b.clips.times.opening;
    // the scene's flag alone, and a state that says no end: no clock of the rules to lay the keys left out by
    for (let now = T0; now < T0 + open; now++) {
      expect(openKeys(b)).toContain(bigPoseAt(b.clips, at({ open: true }), now).frame);
      expect(openKeys(b)).toContain(bigPoseAt(b.clips, at({ state: 'opening', open: true }), now).frame);
    }
    // killed as the opening closes: the dead item says no state and keeps the bit, and the freeze holds the opening's key (ruled before)
    const died = T0 + open - Math.ceil(tail / 2);
    const dead = at({ open: true, speed: 0, hitAt: died, deadAt: died });
    for (let now = died; now < died + b.clips.times.deathHitstop; now++) expect(openKeys(b)).toContain(bigPoseAt(b.clips, dead, now).frame);
  });

  it.each(named)('%s held as the opening closes stands in the key it stood in, the rules moving the end on a tick each tick', (_part, b, kept) => {
    const a = added(b), tail = tailOf(b, kept), open = b.clips.times.opening;
    const left = Math.ceil(tail / 2), first = T0 + open - left;
    const stood = bigPoseAt(b.clips, opening(b), first).frame;
    expect(recoveryKeys(a).slice(kept)).toContain(stood);
    for (let k = 0; k < 2 * open; k++) {
      const p = bigPoseAt(b.clips, opening(b, { held: true, speed: 0, until: T0 + open + k }), first + k);
      expect(p.frame, `held tick ${k}`).toBe(stood);
    }
  });
});

describe('a giant not named plays as before', () => {
  it.each(notNamed)('%s names no count, plays every key of its added attack\'s recovery and holds the opening\'s key to its last tick', (_part, b) => {
    expect(b.clips.openInto).toBeUndefined();
    const a = added(b);
    expect(runs(throughRecovery(b, a))).toEqual(recoveryKeys(a));
    for (const f of throughOpening(b)) expect(openKeys(b)).toContain(f);
  });

  it('red control: a count that is no whole number from 1 to the keys less one is no count', () => {
    for (const [, b] of named) {
      const a = added(b), keys = a.recovery.starts.length;
      for (const bad of [0, keys, keys + 1, -1, 1.5, Number.NaN]) {
        const odd: BigBody = { ...b, clips: { ...b.clips, openInto: bad } };
        expect(throughRecovery(odd, a), `${b.part} ${bad}`).toEqual(throughRecovery(asBuilt(b), a));
        expect(throughOpening(odd), `${b.part} ${bad}`).toEqual(throughOpening(asBuilt(b)));
      }
    }
  });
});
