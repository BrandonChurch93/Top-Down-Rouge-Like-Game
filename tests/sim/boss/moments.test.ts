// The moments of a middle boss that the frame itself names (src/sim/boss/index.ts through beats.ts,
// `sayMoment`; the contract's V3, `bossBeat`): the wall crack as a Wall Stun begins, the ground's rumble as a
// Quake Stomp's band starts outward, the groan as a rest of the loop begins. Each is said for the bodies
// whose cue the data's sound triggers key to the moment, and for no other.
// What a moment is, is read from the plan's own words of its cue (src/data/sound.json, `plays_when`), and
// who has it from the data's sound triggers: no cue's id and no number of the game is typed here.
// The moments of a signature are held in the signature's own test (breaker.test.ts for land 1,
// breaker-la<land>.test.ts).
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, levels, soundCues, soundTriggers } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { kitOf } from '../../../src/sim/boss/kit';
import type { DataId, LevelId } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, enter, moments, own, rideTo, tick, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** The plan's words of the three moments (game-plan/sound/cues.tsv, the column of when a cue plays). */
const WALL = /(reaches|ends in) the (ring|hedge) wall/;
const QUAKE = /the Quake Stomp band travels/;
const REST = /once in a rest/;
/**
 * The plan's words of three giants' own strikes that the data keys as moments: the Treant's backhand, the
 * Skitterer's mandibles, the Leech's jaw (game-plan/sound/cues.tsv, B120, B203, B158).
 */
const SHOVE = /landing or hit of Shield Shove/;
const HOOK = /landing or hit of Hook/;
const LUNGE = /each lunge leaves/;
/**
 * The plan's words of the family chain_body, the loose chain worn on a body (game-plan/sound/cues.tsv, B429;
 * SOUND.md l.1947 names its four bodies: the Ogre's chain rattle, the Gargoyle Hound's chain clatter, the
 * Ember Wyrm's collar chains, the Iron Juggernaut's waist chain).
 */
const CHAIN = /the body coils, steps or flies/;

/** Two loops of every Breaker and giant of the data in one test: its time limit, in ms; no number of the game. */
const EVERY_FIGHT_MS = 120_000;

/** The moments the data keys to a body under `bossBeat` whose cue's own words hold a phrase. */
function momentsOf(body: DataId, words: RegExp): string[] {
  const out: string[] = [];
  for (const [cue, lines] of Object.entries(soundTriggers.cues)) {
    const when = String((soundCues as Record<string, Record<string, string | number | null>>)[cue]?.['plays_when'] ?? '');
    if (!words.test(when)) continue;
    for (const l of lines) {
      const [who, moment] = l.key.split(SOUND_KEY_JOIN);
      if (l.trigger === 'bossBeat' && who === body) out.push(moment!);
    }
  }
  return out;
}

/** The moments of a list a fight has said, each with its tick, in the order said; none of an empty list. */
function saidOf(f: BossFixture, names: string[]): { moment: string; tick: number }[] {
  return names.length === 0 ? [] : moments(f, ...names);
}

/** Every moment the data keys to any body under a cue whose own words hold a phrase. */
function allOf(words: RegExp): string[] {
  return bodiesWith(words).flatMap((b) => momentsOf(b, words));
}

/** Every body the data keys a moment of that phrase to. */
function bodiesWith(words: RegExp): string[] {
  const out = new Set<string>();
  for (const [cue, lines] of Object.entries(soundTriggers.cues)) {
    const when = String((soundCues as Record<string, Record<string, string | number | null>>)[cue]?.['plays_when'] ?? '');
    if (!words.test(when)) continue;
    for (const l of lines) if (l.trigger === 'bossBeat') out.add(l.key.split(SOUND_KEY_JOIN)[0]!);
  }
  return [...out];
}

/** Each fight of a middle boss the levels hold that this frame plays itself (a Breaker, a giant), once a land, card and form. */
function fights(): { level: LevelId; fight: number; land: number; who: string; breaker: boolean; strong: boolean }[] {
  const out: { level: LevelId; fight: number; land: number; who: string; breaker: boolean; strong: boolean }[] = [];
  const seen = new Set<string>();
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        if (x.lord === true || (x.role !== 'Breaker' && x.giantOf === undefined)) return;
        const key = `${land.number} ${x.card} ${x.strongerForm}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push({ level: `LA${land.number}.${lv.level}`, fight, land: land.number, who: x.who, breaker: x.role === 'Breaker', strong: x.strongerForm === true });
      });
    }
  }
  return out;
}

/** What a watch reads of a tick: false where the thing is not on, else a word that is new where the thing begins anew. */
type Watch = Record<string, () => number | boolean>;

/** Run a fight to a tick, noting each tick a thing begins on: it is on that tick, and was not, or not the same, on the one before. */
function begins(f: BossFixture, stop: () => boolean, what: Watch, before: () => void = () => {}): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  const was: Record<string, number | boolean> = {};
  for (const k of Object.keys(what)) {
    out[k] = [];
    was[k] = what[k]!();
  }
  // Long enough for many loops: a limit of the test, no number of the game.
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !stop(); i++) {
    before();
    tick(f);
    for (const k of Object.keys(what)) {
      const is = what[k]!();
      if (is !== false && is !== was[k]) out[k]!.push(f.state.clock.tick);
      was[k] = is;
    }
  }
  expect(stop()).toBe(true);
  return out;
}

const WATCH = (f: BossFixture): Watch => ({
  wall: () => own(f).phase === 'wallStun',
  quake: () => own(f).phase === 'strike' && own(f).attack === 'quake',
  // A rest is known by the tick it ends on: one rest may follow another with no phase between.
  rest: () => own(f).phase === 'rest' && own(f).until,
});

/** The moments of a phrase the body has, each on each of the ticks given, in the order said. */
function due(names: string[], ticks: number[]): { moment: string; tick: number }[] {
  return ticks.flatMap((t) => names.map((moment) => ({ moment, tick: t })));
}

describe('the frame\'s moments, two loops of every Breaker and giant with a knight that stands still', () => {
  it('the rumble is said on the tick each Quake Stomp\'s band goes live, the groan on the first tick of each rest of the loop, for the bodies the data keys them to and no other', () => {
    const said = { quake: 0, rest: 0 };
    const bodies = new Set<string>();
    for (const where of fights()) {
      const f = bossFixture({ level: where.level });
      const body = enter(f, where.fight);
      bodies.add(body.body);
      const seen = begins(f, () => own(f).loop >= 2, WATCH(f));
      const quake = momentsOf(body.body, QUAKE);
      const rest = momentsOf(body.body, REST);
      const who = `${where.who} of land ${where.land}`;
      // A body with the rumble stomps in every loop; every body of the frame rests in every loop.
      if (quake.length > 0) expect(seen['quake']!.length, who).toBeGreaterThanOrEqual(2);
      expect(seen['rest']!.length, who).toBeGreaterThanOrEqual(2);
      expect(saidOf(f, quake), who).toEqual(due(quake, seen['quake']!));
      expect(saidOf(f, rest), who).toEqual(due(rest, seen['rest']!));
      // And no body says another body's rumble or groan.
      expect(saidOf(f, [...allOf(QUAKE), ...allOf(REST)].filter((m) => !quake.includes(m) && !rest.includes(m))), who).toEqual([]);
      // Where a Charge of the still knight's fight reached the wall, its crack was said; none without one.
      const wall = momentsOf(body.body, WALL);
      expect(saidOf(f, wall), who).toEqual(due(wall, seen['wall']!));
      said.quake += saidOf(f, quake).length;
      said.rest += saidOf(f, rest).length;
    }
    // The data keys each of the two to a body of this frame, and each was heard.
    for (const b of [...bodiesWith(QUAKE), ...bodiesWith(REST)]) expect(bodies.has(b), b).toBe(true);
    expect(bodiesWith(QUAKE).length).toBeGreaterThan(0);
    expect(bodiesWith(REST).length).toBeGreaterThan(0);
    expect(said.quake).toBeGreaterThanOrEqual(2 * bodiesWith(QUAKE).length);
    expect(said.rest).toBeGreaterThanOrEqual(2 * bodiesWith(REST).length);
  });

  it('a rest that stands in an attack\'s place is a rest of the loop: the groan is said on its first tick too', () => {
    let instead = 0;
    for (const where of fights()) {
      const probe = bossFixture({ level: where.level });
      const rest = momentsOf(enter(probe, where.fight).body, REST);
      if (rest.length === 0) continue;
      // On the last tick before a place of the loop the ring is drawn in under the way-out's own clearing, the
      // knight on its middle: no attack of the place leaves a way out, and the land's rest stands in the place
      // (index.ts, restInstead; giant-flanker.test.ts holds the rule itself).
      const f = bossFixture({ level: where.level });
      enter(f, where.fight);
      const ring = f.state.boss!.ring!;
      const whole = ring.r;
      const seen = begins(f, () => {
        const o = own(f);
        ring.r = whole;
        if (o.phase === 'rest' && o.until - f.state.clock.tick <= 1) {
          ring.r = f.data.number('way_out_clear_L') / 2 - NEAR;
          rideTo(f, { x: ring.x, y: ring.y });
        }
        return o.loop >= 2;
      }, { instead: () => own(f).phase === 'rest' && own(f).attack === '' && own(f).until, rest: WATCH(f)['rest']! });
      instead += seen['instead']!.length;
      for (const t of seen['instead']!) expect(seen['rest']).toContain(t);
      expect(saidOf(f, rest)).toEqual(due(rest, seen['rest']!));
    }
    expect(instead).toBeGreaterThan(0);
  });

  it('the rest after a Rise again says no groan (the PICK of index.ts, restBegins)', () => {
    let seen = 0;
    for (const where of fights()) {
      const f = bossFixture({ level: where.level });
      const body = enter(f, where.fight);
      const rest = momentsOf(body.body, REST);
      if (rest.length === 0) continue;
      untilPhase(f, 'tell');
      const before = saidOf(f, rest).length;
      boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
      expect(own(f).phase).toBe('rest');
      expect(saidOf(f, rest).length).toBe(before);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe('the wall crack: a Breaker\'s Charge baited into the ring wall', () => {
  /** The plain Breaker of a land in its ring, the rider beside it so that its Charge runs into the wall (breaker.test.ts, `baited`). */
  function baited(land: number): BossFixture {
    const where = fights().find((x) => x.land === land && x.breaker && !x.strong)!;
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    const b = bossBody(f);
    const ring = f.state.boss!.ring!;
    rideTo(f, { x: b.pos.x, y: ring.y - b.hurtRadius - f.data.number('rider_body_radius_L') });
    return f;
  }

  it('in every land the Charge that reaches the wall says the land\'s crack on the Wall Stun\'s first tick, once, where the data keys one to the body; a Breaker with no such cue says none', () => {
    let withCue = 0;
    for (const land of levels) {
      const f = baited(land.number);
      const body = bossBody(f);
      const wall = momentsOf(body.body, WALL);
      const seen = begins(f, () => own(f).step >= 1 && own(f).phase === 'tell', WATCH(f));
      expect(seen['wall'], `land ${land.number}`).toHaveLength(1);
      expect(saidOf(f, wall), `land ${land.number}`).toEqual(due(wall, seen['wall']!));
      // No other land's crack is said with it.
      expect(saidOf(f, allOf(WALL).filter((m) => !wall.includes(m))), `land ${land.number}`).toEqual([]);
      if (wall.length > 0) withCue += 1;
    }
    // The Breakers the data keys a wall's crack to: each was heard, and there are lands with none.
    expect(withCue).toBe(bodiesWith(WALL).length);
    expect(withCue).toBeGreaterThan(0);
    expect(withCue).toBeLessThan(levels.length);
  });
});

describe('the giants\' own strikes that the data keys as moments, two loops of every Breaker and giant with a knight that stands still', () => {
  /** The strikes of a phrase: the attacks whose strike its cue's words name. */
  const STRIKES: { words: RegExp; attacks: string[] }[] = [
    { words: SHOVE, attacks: ['shove'] },
    { words: HOOK, attacks: ['hook'] },
    // "each lunge leaves: the three impacts of G2 and the strike of the Cut-in".
    { words: LUNGE, attacks: ['pounce', 'cutin'] },
  ];

  /**
   * The knight put at a distance from the giant at which the Cut-in's When and the Pounce Chain's both hold,
   * on the side of the ring's middle, between two attacks: in a tell, a lunge and a crouch he stays.
   */
  function keepBoth(f: BossFixture): void {
    const o = own(f);
    if (o.phase === 'tell' || o.phase === 'strike' || o.phase === 'crouch') return;
    const giant = kitOf(f.data, f.state.meta.level.land).giant;
    const away = (giant.pounce.fromL + giant.cutin.toL) / 2;
    expect(away).toBeGreaterThan(giant.cutin.fromL);
    expect(away).toBeLessThan(giant.pounce.toL);
    const ring = f.state.boss!.ring!;
    const b = bossBody(f).pos;
    const far = Math.hypot(ring.x - b.x, ring.y - b.y);
    const way = far > NEAR ? { x: (ring.x - b.x) / far, y: (ring.y - b.y) / far } : { x: 1, y: 0 };
    rideTo(f, { x: b.x + way.x * away, y: b.y + way.y * away });
  }

  it('each is said on the tick the strike it names goes live, once a strike (each of a Pounce Chain\'s three lunges and the Cut-in\'s one), for the body the data keys it to and no other', () => {
    const bodies = new Set<string>();
    const heard = STRIKES.map(() => 0);
    for (const where of fights()) {
      const f = bossFixture({ level: where.level });
      const body = enter(f, where.fight);
      bodies.add(body.body);
      const who = `${where.who} of land ${where.land}`;
      // A strike is known by the tick it began on: a Pounce Chain's lunges are three strikes.
      const watch: Watch = {};
      for (const attack of STRIKES.flatMap((k) => k.attacks)) watch[attack] = () => own(f).phase === 'strike' && own(f).attack === attack && own(f).from;
      // The knight stands still, but before a body whose moment names the Pounce Chain: a giant that has walked
      // up to a still knight is nearer than the chain's When and tells its Cut-in in the chain's place
      // (addendum 010, rule 4), so that knight keeps a distance at which both hold (giant-flanker.test.ts).
      const lunges = momentsOf(body.body, LUNGE).length > 0;
      const seen = begins(f, () => own(f).loop >= 2, watch, lunges ? () => keepBoth(f) : undefined);
      const mine: string[] = [];
      STRIKES.forEach((k, i) => {
        const names = momentsOf(body.body, k.words);
        mine.push(...names);
        const ticks = k.attacks.flatMap((a) => seen[a]!).sort((a, b) => a - b);
        expect(saidOf(f, names), who).toEqual(due(names, ticks));
        if (names.length === 0) return;
        // The body with the moment strikes so in every loop, each attack its words name.
        for (const a of k.attacks) expect(seen[a]!.length, `${who}, ${a}`).toBeGreaterThanOrEqual(2);
        heard[i] = heard[i]! + saidOf(f, names).length;
      });
      // The lunges of a Pounce Chain are its lanes, each a strike of its own.
      if (seen['pounce']!.length > 0) expect(seen['pounce']!.length % kitOf(f.data, f.state.meta.level.land).giant.pounce.lanes, who).toBe(0);
      // And no body says another body's strike.
      expect(saidOf(f, STRIKES.flatMap((k) => allOf(k.words)).filter((m) => !mine.includes(m))), who).toEqual([]);
    }
    // The data keys each of the three to a body of this frame, and each was heard in both loops.
    STRIKES.forEach((k, i) => {
      expect(bodiesWith(k.words).length, String(k.words)).toBeGreaterThan(0);
      for (const b of bodiesWith(k.words)) expect(bodies.has(b), b).toBe(true);
      expect(heard[i], String(k.words)).toBeGreaterThanOrEqual(2 * k.attacks.length * bodiesWith(k.words).length);
    });
  }, EVERY_FIGHT_MS);
});

describe('the loose chain worn on a body (the family chain_body), two loops of every Breaker and giant with a knight that stands still', () => {
  /**
   * The strikes in which the frame's body runs: a Breaker's Charge and each run of its Twin Charge, a giant's
   * Cut-in, each lunge of its Pounce Chain, its Ram and its Wall Breaker (index.ts, the lunges and the
   * charges). "flies": the run begins on the tick such a strike goes live.
   */
  const RUNS = ['charge', 'twin', 'cutin', 'pounce', 'ram', 'wallbreaker'];

  it('the chain is said on the tick each run of the body begins, once a run, for the bodies of the frame the data keys it to and no other', () => {
    const bodies = new Set<string>();
    const heard = new Map<string, number>();
    const chain = allOf(CHAIN);
    expect(chain.length).toBeGreaterThan(0);
    for (const where of fights()) {
      const f = bossFixture({ level: where.level });
      const body = enter(f, where.fight);
      bodies.add(body.body);
      const who = `${where.who} of land ${where.land}`;
      // A run is known by the tick it began on: a Pounce Chain's lunges and a Twin Charge's runs are runs of their own.
      const watch: Watch = {};
      for (const attack of RUNS) watch[attack] = () => own(f).phase === 'strike' && own(f).attack === attack && own(f).from;
      const seen = begins(f, () => own(f).loop >= 2, watch);
      const names = momentsOf(body.body, CHAIN);
      const ticks = RUNS.flatMap((a) => seen[a]!).sort((a, b) => a - b);
      expect(saidOf(f, names), who).toEqual(due(names, ticks));
      // No body says a chain the data does not key to it.
      expect(saidOf(f, chain.filter((m) => !names.includes(m))), who).toEqual([]);
      if (names.length === 0) continue;
      // A body with a chain runs in every loop.
      expect(ticks.length, who).toBeGreaterThanOrEqual(2);
      heard.set(body.body, (heard.get(body.body) ?? 0) + saidOf(f, names).length);
    }
    // The bodies the data keys the chain to: those of this frame (a Breaker, a giant) were each heard in both
    // loops, in a Breaker's land and in a giant's; the rest are bodies of a role's fight, whose own file says it.
    const ofFrame = bodiesWith(CHAIN).filter((b) => bodies.has(b));
    expect(ofFrame.length).toBeGreaterThan(0);
    for (const b of ofFrame) expect(heard.get(b) ?? 0, b).toBeGreaterThanOrEqual(2);
    const kinds = new Set(fights().filter((x) => {
      const f = bossFixture({ level: x.level });
      return ofFrame.includes(enter(f, x.fight).body);
    }).map((x) => x.breaker));
    expect([...kinds].sort()).toEqual([false, true]);
  }, EVERY_FIGHT_MS);
});
