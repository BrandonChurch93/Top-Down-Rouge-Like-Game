// The moments of the lands' bodies that a role's kit says (game-plan/sound/cues.tsv; the lead's order of
// Dec 4, 2026, 8:58 PM MT: a sender for every line of the data's sound triggers that stands at a tick of a
// role's kit): the lines of lands 3 to 8 whose tick a role's file holds. Each role plays its kit alone, no
// signature, on the land's own body; a moment is named by the plan's own words of its cue, and no cue's id
// is typed here. Every expected number is read from the data.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: no test stands on vitest's own 5,000). Its ground: such a test rides a
// fixture for a few loops, well under a second alone, and a whole run on two cores has made a file many
// times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCard, kitCardNumber, kitNumber, levels } from '../../../src/data/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { skylord, skylordBlink, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { at, cuesNamed, cueTicksNamed, HEALTH, loopOf, momentNamed, momentsNamed, momentsSince, rideTo, roleFixture, tickSaid, timesSaid } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/** A tick of a play: the phase and the attack it ended in, whether that phase began on it, and what was said. */
interface Row { tick: number; phase: string; attack: string; began: boolean; from: number; until: number; said: string[] }

/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && x.strongerForm === strong))).map((l) => l.number);

/** The loop is played until a thing holds, the rider put where `park` puts him before every tick. */
function play(f: RoleFixture, park: () => void, stop: (rows: Row[]) => boolean, each?: (row: Row) => void): Row[] {
  const rows: Row[] = [];
  // Long enough for many loops: a limit of the test, no number of the game.
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  const key = () => `${loopOf(f).phase}/${loopOf(f).attack}/${loopOf(f).step}/${loopOf(f).loop}/${loopOf(f).from}`;
  for (let i = 0; i < limit; i++) {
    if (stop(rows)) return rows;
    park();
    const before = key();
    const said = tickSaid(f);
    const o = loopOf(f);
    const row = { tick: f.state.clock.tick, phase: o.phase, attack: o.attack, began: key() !== before, from: o.from, until: o.until, said };
    each?.(row);
    rows.push(row);
  }
  throw new Error('never reached: the end of the play');
}

/** The ticks of a play on which a moment was said, once for each time it was said. */
const ticksOf = (rows: Row[], moment: string): number[] => rows.flatMap((r) => Array.from({ length: timesSaid(r.said, moment) }, () => r.tick));
/** The ticks of a play on which a phase of an attack began. */
const begins = (rows: Row[], phase: string, attack?: string): number[] =>
  rows.filter((r) => r.began && r.phase === phase && (attack === undefined || r.attack === attack)).map((r) => r.tick);
/** How many loops a play has ended. */
const loops = (f: RoleFixture) => loopOf(f).loop;
const middle = (f: RoleFixture) => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });

// ---------------------------------------------------------------------------------------------------
// The Bombardier

describe('the Bombardier of the lands (game-plan/sound/cues.tsv; cards Bo1, Bo3, Bo4)', () => {
  type F = RoleFixture<BombardierKit>;
  const JAR = /one tick for each jar that is armed/;
  const CAGE = /added attack Bo4/;
  /** The kit alone in a land, the Bombardier standing where it is (no ride, no stun: the kit's lengths off). */
  const inLand = (land: number, strong = false): F => {
    const f = roleFixture((frame) => bombardier(frame, []), 'Bombardier', strong, land);
    Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null, stunS: null });
    return f;
  };
  const withWord = (words: RegExp, strong: boolean) => landsOf('Bombardier', strong).filter((land) => momentsNamed(inLand(land, strong).body.body, words).length > 0);
  const park = (f: F) => () => rideTo(f, middle(f));

  it('the data keys the jar\'s tick and the cage\'s rattle to the Bombardier of one land', () => {
    expect(withWord(JAR, false)).toHaveLength([JAR].length);
    expect(withWord(CAGE, true)).toEqual(withWord(JAR, true));
  });

  it.each(withWord(JAR, false))('land %i, "each of the three jars of Bo1": a jar of the plain attack ticks once, on the tick it is thrown', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, JAR);
    const thrown = new Map<number, number>();
    const rows = play(f, park(f), () => loops(f) > 0, (row) => {
      for (const b of bombardierOwn(f.fight).blasts) if (b.attack === 'lob' && !thrown.has(b.id)) thrown.set(b.id, row.tick);
    });
    const lob = rows.filter((r) => r.attack === 'lob');
    expect(thrown.size).toBe(kitNumber('Bo1', 'Tell', 'count'));
    expect(ticksOf(lob, word)).toEqual([...thrown.values()].sort((a, b) => a - b));
  });

  it.each(withWord(JAR, false))('land %i, "the four jars set down in Bo3": the card\'s count of ticks in the Powder Ring\'s tell, the first on its first tick, evenly through it', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, JAR);
    const rows = play(f, park(f), () => loops(f) > 0);
    const ring = rows.filter((r) => r.attack === 'ring');
    const said = ticksOf(ring, word);
    const tell = ring.filter((r) => r.phase === 'tell');
    expect(tell.length).toBeGreaterThan(0);
    const from = tell[0]!.tick;
    const until = tell[0]!.until;
    const count = kitNumber('Bo3', 'Tell', 'count');
    expect(said).toHaveLength(count);
    expect(said[0]).toBe(from);
    expect(said.every((t) => t >= from && t < until)).toBe(true);
    // Evenly: no two gaps differ by more than the one tick a share of whole ticks leaves over.
    const gaps = said.slice(1).map((t, i) => t - said[i]!);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1);
    expect(Math.abs(until - said[count - 1]! - gaps[0]!)).toBeLessThanOrEqual(1);
  });

  it.each(withWord(JAR, true))('land %i, "the three counted ticks of Bo4 (0.8 s apart)" (l.409): the card\'s count of ticks in the Great Barrel\'s tell, each the card\'s time after the last, the last burning down as the barrel bursts', (land) => {
    const f = inLand(land, true);
    const word = momentNamed(f.body.body, JAR);
    const rows = play(f, park(f), (r) => loops(f) > 0 && r.some((x) => x.attack === 'barrel'));
    const tell = rows.filter((r) => r.attack === 'barrel' && r.phase === 'tell');
    expect(tell.length).toBeGreaterThan(0);
    const first = tell.filter((r) => r.until === tell[0]!.until);
    const said = ticksOf(first, word);
    const each = f.ctx.ticks(kitCardNumber('Bo4', 'Tell', 'time_s'));
    const count = kitNumber('Bo4', 'Tell', 'count');
    expect(said).toHaveLength(count);
    for (let k = 0; k < count; k++) expect(said[k]).toBe(first[0]!.until - (count - k) * each);
    expect(said[0]).toBeGreaterThanOrEqual(first[0]!.tick);
    // No tick of a jar in its strike.
    expect(ticksOf(rows.filter((r) => r.attack === 'barrel' && r.phase !== 'tell'), word)).toEqual([]);
  });

  it.each(withWord(CAGE, true))('land %i, the cage\'s rattle ("Dread (stronger) form only: added attack Bo4"): said once a Great Barrel, on the first tick of its tell; the plain form says none', (land) => {
    const f = inLand(land, true);
    const word = momentNamed(f.body.body, CAGE);
    const rows = play(f, park(f), () => loops(f) > 1);
    expect(begins(rows, 'tell', 'barrel').length).toBeGreaterThan(0);
    expect(ticksOf(rows, word)).toEqual(begins(rows, 'tell', 'barrel'));
    const g = inLand(land, false);
    expect(ticksOf(play(g, park(g), () => loops(g) > 1), word)).toEqual([]);
  });

  /**
   * The Powder Ring's 'recovery' (game-plan/sound/cues.tsv: "recovery of Bo3 Powder Ring, first key"; card Bo3,
   * ENEMIES-bosses.md l.400 "Recovery: straight into the opening"): the role shows no recovery of that card
   * for the frame's look to say, so the role says the beat itself, on the tick the strike ends.
   */
  function ringRecovery(land: number, strong: boolean): void {
    const f = inLand(land, strong);
    const name = kitCard('Bo3').name;
    const barrel = kitCard('Bo4').name;
    const beats: { tick: number; attack: string; cls: string; hazard: number }[] = [];
    const classes = new Set<string>();
    let seen = f.ctx.events.length;
    const rows = play(f, park(f), () => loops(f) > 1, (row) => {
      for (const e of f.ctx.events.slice(seen)) {
        if (e.type === 'attackBeat' && e.beat === 'recovery' && e.id === f.body.id) beats.push({ tick: row.tick, attack: e.attack, cls: e.class, hazard: e.hazard });
      }
      seen = f.ctx.events.length;
      for (const h of f.state.hazards) if (h.attack === name) classes.add(h.class);
    });
    // The ticks a Powder Ring's strike ended on: the first row after its strike that is no strike of it.
    const ended = rows.filter((r, i) => i > 0 && rows[i - 1]!.attack === 'ring' && rows[i - 1]!.phase === 'strike' && !(r.attack === 'ring' && r.phase === 'strike')).map((r) => r.tick);
    expect(ended.length).toBeGreaterThan(1);
    expect([...classes]).toHaveLength([name].length);
    const ring = beats.filter((b) => b.attack === name);
    // Exactly once a Powder Ring, on that tick; the class is the card's own, and the beat lays no hazard.
    expect(ring.map((b) => b.tick)).toEqual(ended);
    expect(ring.every((b) => b.cls === [...classes][0] && b.hazard < 0)).toBe(true);
    // "Recovery: none for the barrel" (l.412): the Great Barrel says none.
    expect(beats.filter((b) => b.attack === barrel)).toEqual([]);
  }

  it.each(landsOf('Bombardier', false))('land %i, the plain form: one Powder Ring says its \'recovery\' exactly once, on the tick its strike ends, with the card\'s own class', (land) => {
    ringRecovery(land, false);
  });

  it.each(landsOf('Bombardier', true))('land %i, the stronger form: one Powder Ring says its \'recovery\' exactly once, on the tick its strike ends; the Great Barrel says none', (land) => {
    ringRecovery(land, true);
  });
});

// ---------------------------------------------------------------------------------------------------
// The Runner

describe('the Runner of the lands (game-plan/sound/cues.tsv; l.542, l.544, card R4)', () => {
  type F = RoleFixture<RunnerKit>;
  const THROAT = /throat pulse/;
  const BOX_CHAIN = /added attack R4/;
  const POUCHES = /two pouches drop behind it|one pouch and five coins drop behind it/;
  const THROUGH = /as it passes the gate/;
  const inLand = (land: number, strong = false): F => roleFixture((frame) => runner(frame, []), 'Runner', strong, land);
  const withWord = (words: RegExp, strong: boolean) => landsOf('Runner', strong).filter((land) => momentsNamed(inLand(land, strong).body.body, words).length > 0);
  const own = (f: F) => runnerOwn(f.fight);
  /** The rider stands as far from the Runner as the ring lets him. */
  const park = (f: F) => () => {
    const ring = f.fight.ring!;
    rideTo(f, at(ring, Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x) + Math.PI, ring.r / 2));
  };
  /** The rider rides close behind the Runner: nearer than every card's range. */
  const chase = (f: F) => () => rideTo(f, at(f.body.pos, runnerOwn(f.fight).head + Math.PI, kitCardNumber('R1', 'When', 'within_L') / 2));

  it('the data keys the throat\'s pulse and the box\'s chain to the Runner of one land, the pouches\' drop to those of two, and the ride through the gate to one', () => {
    expect(withWord(THROAT, false)).toHaveLength([THROAT].length);
    expect(withWord(BOX_CHAIN, true)).toEqual(withWord(THROAT, true));
    expect(withWord(POUCHES, false)).toHaveLength([POUCHES, POUCHES].length);
    expect(withWord(THROUGH, false)).toHaveLength([THROUGH].length);
  });

  it.each(withWord(THROAT, false))('land %i, the throat\'s pulse ("the rest ... and the opening"): said once as each rest begins and once as each opening begins, and on no other tick', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, THROAT);
    const rows = play(f, chase(f), () => loops(f) > 1);
    expect(begins(rows, 'rest').length).toBeGreaterThan(0);
    expect(begins(rows, 'opening').length).toBeGreaterThan(0);
    expect(ticksOf(rows, word)).toEqual([...begins(rows, 'rest'), ...begins(rows, 'opening')].sort((a, b) => a - b));
  });

  it.each(withWord(BOX_CHAIN, true))('land %i, the box\'s chain ("Dread (stronger) form only: added attack R4"): said once a Cart Fishtail, on the first tick of its tell; the plain form says none', (land) => {
    const f = inLand(land, true);
    const word = momentNamed(f.body.body, BOX_CHAIN);
    const rows = play(f, chase(f), () => loops(f) > 1);
    expect(begins(rows, 'tell', 'cart').length).toBeGreaterThan(0);
    expect(ticksOf(rows, word)).toEqual(begins(rows, 'tell', 'cart'));
    const g = inLand(land, false);
    expect(ticksOf(play(g, chase(g), () => loops(g) > 1), word)).toEqual([]);
  });

  it.each(withWord(POUCHES, false))('land %i, the pouches\' drop ("each fifth of health lost"): said once with the hit that takes a fifth and pays, beside the family\'s coins; none for a hit short of a fifth', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, POUCHES);
    const coins = momentNamed(f.body.body, /loses a fifth of its health/);
    const hit = (hp: number): string[] => {
      const from = f.ctx.events.length;
      f.body.hp = hp;
      f.role.hit!(f.state, f.ctx, f.fight, f.body, 0);
      return momentsSince(f, from);
    };
    const fifth = HEALTH * f.data.number('runner.spill_every_share');
    expect(timesSaid(hit(HEALTH - fifth / 2), word)).toBe(0);
    const said = hit(HEALTH - fifth);
    expect(own(f).spilt).toBeGreaterThan(0);
    expect(timesSaid(said, word)).toBe(1);
    expect(timesSaid(said, coins)).toBe(1);
    expect(timesSaid(hit(HEALTH - fifth), word)).toBe(0);
  });

  it.each(withWord(THROUGH, false))('land %i, the ride through the gate ("the escape: third key pose, as it passes the gate"; l.542): said once, on the tick the Runner is through, and on none before', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, THROUGH);
    const rows = play(f, park(f), () => own(f).escaped);
    expect(own(f).leaving).toBe(true);
    expect(ticksOf(rows, word)).toEqual([rows[rows.length - 1]!.tick]);
  });
});

// ---------------------------------------------------------------------------------------------------
// The Warlord

describe('the Warlord of the lands (game-plan/sound/cues.tsv; cards W1, W2, W4)', () => {
  type F = RoleFixture<WarlordKit>;
  const CALLED = /helpers are called \(W1\)/;
  const GUST = /as the gust starts/;
  const MARCH = /added attack W4/;
  const inLand = (land: number, strong = false): F => roleFixture((frame) => warlord(frame, []), 'Warlord', strong, land);
  const withWord = (words: RegExp, strong: boolean) => landsOf('Warlord', strong).filter((land) => momentsNamed(inLand(land, strong).body.body, words).length > 0);
  /** The rider stands half the ring away from the Warlord, across the middle. */
  const park = (f: F) => () => {
    const ring = f.fight.ring!;
    rideTo(f, at(ring, Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x) + Math.PI, ring.r / 2));
  };

  it('the data keys a cue of the call to the Warlord of two lands, of the gust to one of them, and of the march to another', () => {
    expect(withWord(CALLED, false)).toHaveLength([CALLED, CALLED].length);
    expect(withWord(CALLED, false)).toEqual(expect.arrayContaining(withWord(GUST, false)));
    expect(withWord(GUST, false)).toHaveLength([GUST].length);
    expect(withWord(MARCH, true)).toHaveLength([MARCH].length);
    expect(withWord(CALLED, true)).not.toEqual(expect.arrayContaining(withWord(MARCH, true)));
  });

  it.each(withWord(CALLED, false))('land %i, "helpers are called (W1)" (l.492 "guards step in through the ring wall at the marks"): each cue of the call is said once, on the tick the Call to Arms\' tell ends and its guards step in, and on no other', (land) => {
    const f = inLand(land);
    const words = momentsNamed(f.body.body, CALLED);
    const helpers: number[] = [];
    let had = f.calls.helpers.length;
    const rows = play(f, park(f), () => loops(f) > 0, (row) => {
      if (f.calls.helpers.length > had) helpers.push(row.tick);
      had = f.calls.helpers.length;
    });
    // Each time the call is played in the loop: in its own place, and where it stands in for an attack that cannot be played (l.145).
    const stepIn = begins(rows, 'recovery', 'call');
    expect(stepIn.length).toBeGreaterThan(0);
    expect(helpers[0]).toBe(stepIn[0]);
    for (const w of words) expect(ticksOf(rows, w)).toEqual(stepIn);
  });

  it.each(withWord(GUST, false))('land %i, "release (strike) of W2 Rallying Roar, as the gust starts": said once a Rallying Roar, on the first tick of its strike', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, GUST);
    const rows = play(f, park(f), () => loops(f) > 1);
    expect(begins(rows, 'strike', 'roar').length).toBeGreaterThan(0);
    expect(ticksOf(rows, word)).toEqual(begins(rows, 'strike', 'roar'));
  });

  it.each(withWord(MARCH, true))('land %i, the marching splashes ("Dread (stronger) form only: added attack W4"): said once a Muster Line, on the tick its row begins to march; the plain form says none', (land) => {
    const f = inLand(land, true);
    const word = momentNamed(f.body.body, MARCH);
    const rows = play(f, park(f), () => loops(f) > 1);
    expect(begins(rows, 'strike', 'muster').length).toBeGreaterThan(0);
    expect(ticksOf(rows, word)).toEqual(begins(rows, 'strike', 'muster'));
    const g = inLand(land, false);
    expect(ticksOf(play(g, park(g), () => loops(g) > 1), word)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------------
// The Skylord

describe('the Skylord of the lands (game-plan/sound/cues.tsv; l.227, cards S1 to S4)', () => {
  type F = RoleFixture<SkylordKit>;
  const SCREAM = /third entry pose/;
  const DRUM = /the drum rolls along its/;
  const EYES = /wherever the plain form flashes its eye-spots/;
  const CHAIN = /the body coils, steps or flies/;
  /** The words the plan counts a key pose by, as this test reads them: no number of the game. */
  const ORDER = ['first', 'second', 'third', 'fourth'];
  const inLand = (land: number, strong = false): F => roleFixture((frame) => skylord(frame, []), 'Skylord', strong, land);
  const withWord = (words: RegExp, strong: boolean) => landsOf('Skylord', strong).filter((land) => momentsNamed(inLand(land, strong).body.body, words).length > 0);
  const own = (f: F) => skylordOwn(f.fight);
  /** The rider stands a third of the ring from its middle. */
  const park = (f: F) => () => rideTo(f, { x: f.fight.ring!.x - f.fight.ring!.r / 3, y: f.fight.ring!.y + f.fight.ring!.r / 4 });
  /** The entry is played as the frame is asked to play it: the role's `entry` on every tick, from the one `begin` was called on. */
  function entry(f: F): { tick: number; said: string[] }[] {
    const out: { tick: number; said: string[] }[] = [];
    const n = f.ctx.ticks(f.kit.entryS);
    for (let i = 0; i < n; i++) {
      const from = f.ctx.events.length;
      f.role.entry!(f.state, f.ctx, f.fight, f.body);
      out.push({ tick: f.state.clock.tick, said: momentsSince(f, from) });
      f.state.clock.tick += 1;
    }
    return out;
  }
  const key = (f: F) => f.ctx.ticks(f.data.number('boss_entry_key_s'));

  it('the data keys the entry\'s scream and the drum\'s roll to the Skylord of one land, the eye-spots to that of another and the loose chain to that of a third', () => {
    expect(withWord(SCREAM, false)).toHaveLength([SCREAM].length);
    expect(withWord(DRUM, false)).toEqual(withWord(SCREAM, false));
    expect(withWord(EYES, true)).toHaveLength([EYES].length);
    expect(withWord(CHAIN, false)).toHaveLength([CHAIN].length);
    expect(new Set([...withWord(SCREAM, false), ...withWord(EYES, true), ...withWord(CHAIN, false)]).size).toBe([SCREAM, EYES, CHAIN].length);
  });

  it.each(withWord(SCREAM, false))('land %i, the entry\'s scream ("third entry pose"; l.227 "each entry key is held `boss_entry_key_s`"): said once in the entry, on the first tick of the key its cue names', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, SCREAM);
    const nth = ORDER.indexOf(String(cuesNamed(f.body.body, SCREAM)[0]!.row['plays_when']).match(/(\w+) entry pose/)![1]!);
    expect(nth).toBeGreaterThan(0);
    const began = f.state.clock.tick;
    const said = entry(f).filter((t) => t.said.includes(word)).map((t) => t.tick);
    expect(said).toEqual([began + nth * key(f)]);
    // And none in its loop.
    expect(ticksOf(play(f, park(f), () => loops(f) > 0), word)).toEqual([]);
  });
  // In a fight the frame calls a role's `entry` on every tick of the entry (index.ts, the boss builder's
  // 2cd8a1a0, on main since T47): tests/sim/boss/entry-call.test.ts holds it on the real loop, with a moment
  // of an entry key said through the frame. The todo that stood here for it is met and gone.

  it.each(withWord(DRUM, false))('land %i, "the drum rolls along its 3.0 L lane after it lands": said once a Block Drop whose drum rolls, on the tick the roll begins, the first of the rest that follows', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, DRUM);
    const rolls: number[] = [];
    const rows = play(f, park(f), () => loops(f) > 1, (row) => {
      if (row.began && row.phase === 'flight' && own(f).roll !== null) rolls.push(row.tick);
    });
    expect(rolls.length).toBeGreaterThan(0);
    expect(ticksOf(rows, word)).toEqual(rolls);
  });

  it.each(withWord(EYES, true))('land %i, the eye-spots ("Dread form look ...: Entry key 3, the held pose of the S2 tell, the S3 tell"): the stronger form says them once an entry on its key, once a Block Drop a cue\'s length before its tell ends, once a Rookery Call as its tell begins; the plain form never', (land) => {
    const f = inLand(land, true);
    const word = momentNamed(f.body.body, EYES);
    const cue = cueTicksNamed(f, f.body.body, EYES);
    const nth = Number(String(cuesNamed(f.body.body, EYES)[0]!.row['plays_when']).match(/Entry key (\d+)/)![1]);
    const began = f.state.clock.tick;
    expect(entry(f).filter((t) => t.said.includes(word)).map((t) => t.tick)).toEqual([began + (nth - 1) * key(f)]);
    const rows = play(f, park(f), () => loops(f) > 1);
    const last = rows[rows.length - 1]!.tick;
    // A tell the play ended in is left out where its blink lies after the play's last tick.
    const drops = rows.filter((r) => r.began && r.phase === 'tell' && r.attack === 'drop').map((r) => Math.max(r.tick, r.until - cue)).filter((t) => t <= last);
    const calls = begins(rows, 'tell', 'call');
    expect(drops.length).toBeGreaterThan(0);
    expect(calls.length).toBeGreaterThan(0);
    expect(ticksOf(rows, word)).toEqual([...drops, ...calls].sort((a, b) => a - b));
    const g = inLand(land, false);
    expect(entry(g).filter((t) => t.said.includes(word))).toEqual([]);
    expect(ticksOf(play(g, park(g), () => loops(g) > 1), word)).toEqual([]);
  });
  it.each(withWord(EYES, true))('land %i, the eye-spots are ONE call of the role\'s file (`skylordBlink`) for the signature\'s key: it says them once on the stronger form\'s body, nothing on the plain form\'s', (land) => {
    const f = inLand(land, true);
    const word = momentNamed(f.body.body, EYES);
    const from = f.ctx.events.length;
    skylordBlink(f.ctx, f.fight, f.body);
    expect(momentsSince(f, from)).toEqual([word]);
    const g = inLand(land, false);
    const at = g.ctx.events.length;
    skylordBlink(g.ctx, g.fight, g.body);
    expect(momentsSince(g, at)).toEqual([]);
  });
  // The eye-spots on "Lost in the Dust key 3" (LA7-gloaming-glade.md l.141) stood here as a todo while the
  // key's tick was unbuilt. It is built under the PICK of src/sim/boss/skylord-la7.ts (the four keys share
  // the open stand evenly) and held by tests/sim/boss/skylord-la7.test.ts ("the stronger form's eyes blink
  // at key 3") and tests/sim/boss/skylord-la7-edge-places.test.ts ("the whole tick, rounded down").

  it.each(withWord(CHAIN, false))('land %i, the loose chain ("the body coils, steps or flies"): said once as each dive begins and once as each flight to the ring wall begins, by the frame\'s one call', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, CHAIN);
    const rows = play(f, park(f), () => loops(f) > 1);
    const dives = [...begins(rows, 'strike', 'swoop'), ...begins(rows, 'strike', 'cross')];
    const flights = begins(rows, 'flight');
    expect(dives.length).toBeGreaterThan(0);
    expect(flights.length).toBeGreaterThan(0);
    expect(ticksOf(rows, word)).toEqual([...dives, ...flights].sort((a, b) => a - b));
  });
});

// ---------------------------------------------------------------------------------------------------
// The Marksman

describe('the Marksman of the lands (game-plan/sound/cues.tsv; card M3, l.338)', () => {
  type F = RoleFixture<MarksmanKit>;
  const SPARKS = /spark_patch_fizz/;
  const inLand = (land: number): F => roleFixture((frame) => marksman(frame, []), 'Marksman', false, land);
  const withWord = (words: RegExp) => landsOf('Marksman', false).filter((land) => momentsNamed(inLand(land).body.body, words).length > 0);
  /** The rider stands nearer the Marksman than its Fall Back's range: the trigger of card M3. */
  const crowd = (f: F) => () => rideTo(f, at(f.body.pos, 2 / 3, kitCardNumber('M3', 'When', 'within_L') / 2));

  it('the data keys the patch of sparks to the Marksman of one land', () => {
    expect(withWord(SPARKS)).toHaveLength([SPARKS].length);
  });

  it.each(withWord(SPARKS))('land %i, the patch of sparks ("ground effect that stays (M3)"): said once a Fall Back, on the tick its patches lie, and on no tick of its tell', (land) => {
    const f = inLand(land);
    const word = momentNamed(f.body.body, SPARKS);
    const lie: number[] = [];
    const rows = play(f, crowd(f), (r) => r.filter((x) => x.began && x.phase === 'strike' && x.attack === 'fallback').length > 1, (row) => {
      if (marksmanOwn(f.fight).patches.some((p) => p.liveAt === row.tick) && row.attack === 'fallback') lie.push(row.tick);
    });
    expect(lie.length).toBeGreaterThan(1);
    expect(ticksOf(rows, word)).toEqual(lie);
    expect(ticksOf(rows.filter((r) => r.phase === 'tell'), word)).toEqual([]);
  });
});
