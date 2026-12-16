// THE GIANTS OF LANDS 6 TO 8 THAT CARRY THEIR LAND'S RULE, KILLED ON EVERY TICK OF THEIR FIRST ATTACK: WHAT WAS
// TOLD UNDER THE GIANT'S NUMBER DOES NOT STRIKE AFTER HIS DEATH, BUT FOR WHAT HIS LAND'S CARD LAYS AT A DEATH.
// The keeper's row O2796 of his rev 258 (his mail of Dec 10, 2026, 1:33 PM MT, by the lead's pm198 (b): "A
// PROBE ... YOUR HALF is the giants of lands 6 to 8 ... killed inside the tell of his land's rule, does the
// told attack still strike after his death? Each by its own card's cancellation line ... a failing test alone
// where one strikes dead ... a giant that holds is said MET with the test that shows it"). A new file alone,
// in the form of the bosses' builder's tests/sim/boss/giant-death-land-rule.test.ts (the Giant Snow Stalker);
// no file of src and no other test is touched. The yes of the folder's owner (the bosses' builder, 1:37 PM MT)
// and of the enemies' builder (his mail of 1:37 PM MT by the mail's own stamp), whose names this file reads.
//
// THE FIVE (game-plan/ENEMIES-bosses.md l.612, LR74): the Giant Hellhound and the Giant Iron Juggernaut (Cinder
// Fall), the Giant Gloam Hound (Fae Glamour), the Giant Marble Acolyte and the Giant Dawn Lancer (Geometric
// Formation). ALL FIVE HOLD on main 567ee9a4 (57b00891 before it): no test of this file is an expected fail.
//
// THE JUDGE: game-plan/ENEMIES-behaviours.md l.37, "Cancel an unlaunched strike when the enemy dies ... once
// released, projectiles already seen by the rider persist through shooter death". None of the five casts a
// thing that flies free of its body: a Giant Cut-in, a Giant Ram and a Giant Hook are the body's own, so a
// dead giant's strike under way is cancelled with its tell. Each land's rule by its own card's line:
//  - CINDER FALL (l.583): "On an actual lethal hit ... once per corpse at its final feet". The rule's tell
//    BEGINS at the death; no giant can be killed inside it. game-plan/boss-cards/LA6-ashen-citadel.md l.192 and
//    l.206: the giant's death "triggers Cinder Fall under LR74". So the one thing that stands and strikes after
//    the death of these two is the death's own pulse, and this file holds that it is that pulse alone.
//  - FAE GLAMOUR (l.598): "At pop, use, source death or exit, drop the outline and release its cap place
//    immediately". The rule's tell is the copy and the step to it (l.595, l.596); the copy hurts nothing.
//  - GEOMETRIC FORMATION (l.605): the cap "counts ... each announced or travelling axis Bolt or Ram, each
//    through the end of its pattern". The Giant Dawn Lancer's part is the grid-axis Ram (LA8-dawnreach-
//    terrace.md l.246). The Giant Marble Acolyte's part is two (l.219, his called Acolytes' files; l.220, his
//    own entry file). THE FILES OF THE ACOLYTES HE CALLS ARE BUILT (the keeper's row O2391, the cure of D6,
//    Dec 10, 2026; src/sim/enemies/formation.ts, "THE FILES A GIANT CALLS"): each stands under its bracket,
//    the rule's tell (l.606), and that bracket is laid under the number of the file's first Acolyte, not the
//    giant's. THE REST OF ROW O2796 (the keeper's line of Dec 11, 2026, 7:18 AM MT; floor reader 8's reading
//    that his death inside the rule's tell was held by the count alone): until this head `standing` read a
//    bracket under the giant's own number alone and so saw none; it reads every file's bracket now, the case
//    is shown (brackets of his called files stand while he lives, counted by the rule) and held: killed on
//    each such tick, no bracket stands from the tick of his death.
//    HIS OWN ENTRY FILE (l.220) is not held here: tests/sim/enemies/formation.giant.test.ts holds on main
//    that "no bracket is laid for it and nothing is written in its bag". Whether that is ruled or a gap I
//    have not read (UNKNOWN; named to the lead in my mail of Dec 11, 2026, 7:51 AM MT); it is not this
//    file's to bend, and a ride of this form begins at the fight's first tick, after any entry.
//
// THE FORM: the enemies' module and the game's boss module, every other module a stub (the knight stands
// where the test's hand sets him and is never hurt); one tick in the loop's order, as the Snow Stalker's file
// rides it. The giant's fight is brought by its own warning. FOR EVERY TICK of a window (from the fight's
// first tick until his first attack is over, and for the Acolyte until the Acolytes of his first Warcry Rally
// stand and its band is over) the fight is ridden anew to that tick and the giant is killed on it by one hit
// of all his health; then the ride goes on for as many ticks as the window is long.
// Each case twice: at the data's `field_zoom_start` and at the window itself (ZOOM_NONE), both by name.
//
// NOT HELD HERE: the real loop (every module); a later loop of the fight; the added attacks of the four that
// are not the Acolyte. In this form those four tell one inherited attack and, by a probe of mine of 1,500
// ticks from the fight's start that is not kept, no second one: the stub's knight never moves. UNKNOWN why;
// no line here leans on it.
//
// Every number is read by its name from the data or from the ride; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE, makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, EnemyHit, Fixture, Hazard, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { lords } from '../../../src/sim/boss/lords/index';
import { BRACKET, FORMATION_GIANTS, GRID_AXES, formationInPlay, formationMeasures } from '../../../src/sim/enemies/formation';
import { COPY, GLAMOUR_GIANTS, glamourStage } from '../../../src/sim/enemies/glamour';
import { enemies } from '../../../src/sim/enemies/index';
import { CINDER_GIANTS, CINDER_RULE, PULSE } from '../../../src/sim/enemies/lands/la6';
import { TEST_WEAPON } from './helpers';

/**
 * This file's own limit for a test, in the machine's milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT: a test's limit is a named number of its own; the most the rule names, since each test rides a fight
 * some hundreds of times). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/**
 * How small a share of the plain aim's lean off the axis the told lane's own lean must stay under, to be read
 * as lying down the axis (the boss takes the bearing through an angle, so the lane is off it by a rounding:
 * tests/sim/enemies/formation.giant.test.ts). Of the test alone, no number of the game.
 */
const OFF_AXIS_SHARE = 1 / 1000;

const probe = makeFixture({});
/** The two views each case is ridden at: the data's start of the field's zoom (the start gives none) and the window itself, by name. */
const VIEWS: readonly { name: string; zoom: number | undefined }[] = [
  { name: `field_zoom_start ${probe.data.number('field_zoom_start')}`, zoom: undefined },
  { name: `ZOOM_NONE ${ZOOM_NONE}`, zoom: ZOOM_NONE },
];

/** A giant's level and its fight's place in the level's list, as the data's table holds them. */
function fightOf(name: string): { level: LevelId; fight: number } {
  for (const land of probe.data.tables.levels) for (const l of land.levels) {
    const fight = l.fights.findIndex((x) => x.giantOf !== undefined && x.cardName === name);
    if (fight >= 0) return { level: `LA${land.number}.${l.level}` as LevelId, fight };
  }
  throw new Error(`no level holds the ${name}`);
}

interface Real extends Fixture { events: SimEvent[]; tick(): void }

/** The enemies' module and the game's boss module; every other module a stub. One tick in the loop's order: the enemies' step, the boss's, the clean-up. */
function real(level: LevelId, zoom: number | undefined, side: number): Real {
  const f = makeFixture({ modules: { ...stubModules(), enemies, boss: lords }, start: zoom === undefined ? { level } : { level, fieldZoomStart: zoom } });
  const events: SimEvent[] = [];
  return {
    ...f, events,
    tick() {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      f.modules.boss.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      events.push(...f.ctx.takeEvents());
      // THE TEST'S HAND (`side`, toFight): the knight keeps his post beside the row of the fight's body.
      const body = f.state.boss === null ? undefined : f.state.enemies.find((e) => e.id === f.state.boss!.enemyId && !e.gone);
      if (side !== 0 && body) {
        f.state.rider.prev = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
        f.state.rider.pos = { x: f.state.rider.pos.x, y: body.pos.y + side };
      }
    },
  };
}

/**
 * The giant's fight on its first tick. `side`: THE TEST'S HAND, how far beside the row of the fight's body
 * the stub's knight is kept on every tick the body stands, in L, where he stands along it left as it is (0
 * leaves him where the fixture has him): the Lancer's case alone asks it, as the rider of
 * tests/sim/boss/land-rule-real.test.ts "holds a post beside one of the floor's axes".
 */
function toFight(name: string, zoom: number | undefined, side: number): { f: Real; id: number } {
  const at = fightOf(name);
  const f = real(at.level, zoom, side);
  f.tick();
  f.state.due.bossWarning = at.fight;
  f.modules.boss.warning(f.state, f.ctx);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && f.state.boss?.stage !== 'fight'; i++) f.tick();
  if (f.state.boss?.stage !== 'fight') throw new Error(`never: the fight of the ${name} starts`);
  return { f, id: f.state.boss.enemyId };
}

/** True for a hazard that can hurt (src/sim/enemies/ruleland.ts, giantCard: "one that hurts"). */
const hurts = (h: Hazard): boolean => h.effect === undefined;
/**
 * What stands of a giant's on the field: every hazard of the boss's; every one under the giant's number that
 * hurts or is his copy; and every file's bracket, under whatever number (a called file's is laid under its
 * first Acolyte's: src/sim/enemies/formation.ts, `tick`; in this form no file stands that a giant did not
 * call, which the Acolyte's test holds of its own window). None of them spent.
 */
const standing = (state: State, id: number): Hazard[] =>
  state.hazards.filter((h) => h.phase !== 'spent' && (h.owner === 'boss' || h.own['hand'] === BRACKET || (h.ownerId === id && (hurts(h) || h.own['hand'] === COPY))));
/** The helpers of a fight that stand. */
const helpers = (state: State): Enemy[] => state.enemies.filter((e) => e.form === 'helper' && !e.gone);
const word = (h: Hazard): string => `#${h.id} ${h.owner} "${h.attack}" ${String(h.own['hand'] ?? '')} ${h.phase}`;

/** What one unkilled ride shows on a tick of the window: the tick's place in it, what stood, the copy's stage, the rule's count, the helpers, the knight's place, the copies of his and the files' brackets that `standing` reads. */
interface Seen { k: number; boss: Hazard[]; stage: ReturnType<typeof glamourStage>; inPlay: number; helpers: number; knight: { x: number; y: number }; copies: number; brackets: Hazard[] }

/**
 * The window: one ride, not killed, from the fight's first tick until `over` says so (asked after each tick
 * with what the ride has shown). No longer than the level is long.
 */
function windowOf(name: string, zoom: number | undefined, side: number, over: (seen: readonly Seen[]) => boolean): Seen[] {
  const { f, id } = toFight(name, zoom, side);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  const seen: Seen[] = [];
  for (let k = 0; k < limit; k++) {
    const giant = f.state.enemies.find((e) => e.id === id)!;
    seen.push({
      k, boss: f.state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === id && h.phase !== 'spent').map((h) => ({ ...h })),
      stage: glamourStage(giant), inPlay: formationInPlay(f.state), helpers: helpers(f.state).length, knight: { x: f.state.rider.pos.x, y: f.state.rider.pos.y },
      copies: standing(f.state, id).filter((h) => h.own['hand'] === COPY).length,
      brackets: standing(f.state, id).filter((h) => h.own['hand'] === BRACKET).map((h) => ({ ...h })),
    });
    if (over(seen)) return seen;
    f.tick();
  }
  throw new Error(`never: the window of the ${name} is over`);
}

/** The window of a first attack: over on the first tick after a hazard of the giant's stood on which none stands. */
const firstAttack = (seen: readonly Seen[]): boolean => seen.some((s) => s.boss.length > 0) && seen[seen.length - 1]!.boss.length === 0;

interface Death {
  /** The tick of the window the giant was killed on. */
  k: number;
  /** His feet on that tick. */
  feet: { x: number; y: number };
  /** What stood of his on the tick of his death, after the tick's clean-up. */
  atDeath: Hazard[];
  /** For each tick after it, what stood of his: copies of the hazards. */
  after: Hazard[][];
  /** The rule's count of patterns in play on the tick of his death. */
  inPlay: number;
  /** The helpers that stood on the tick of his death. */
  helpers: number;
  /**
   * For each tick after it, the rule's count of patterns in play and the helpers that stood (the keeper's row
   * O3638: both were read on the tick of his death alone, so a file told or a helper called by a thing of his
   * that outlived him was seen by no line of this file).
   */
  afterInPlay: number[];
  afterHelpers: number[];
  faults: string[];
}

/** The fight ridden anew to the tick `k` of the window, the giant killed on it by one hit of all his health, and `more` ticks ridden after. */
function death(name: string, zoom: number | undefined, side: number, k: number, more: number): Death {
  const { f, id } = toFight(name, zoom, side);
  for (let i = 0; i < k; i++) f.tick();
  const giant = f.state.enemies.find((e) => e.id === id)!;
  const feet = { x: giant.pos.x, y: giant.pos.y };
  const hit: EnemyHit = { enemyId: giant.id, amount: giant.hp, weapon: TEST_WEAPON, crit: false };
  const { killed } = f.modules.boss.damage(f.state, f.ctx, giant, hit);
  enemies.cleanUp(f.state, f.ctx);
  f.events.push(...f.ctx.takeEvents());
  const faults: string[] = [];
  if (!killed) faults.push('the hit of all his health did not kill him');
  if (!f.events.some((e) => e.type === 'bossKilled')) faults.push('no bossKilled was told');
  if (f.state.boss !== null) faults.push(`the fight stands at ${f.state.boss.stage}`);
  if (f.state.enemies.some((e) => e.id === id && !e.gone)) faults.push('his body stands');
  const out: Death = { k, feet, atDeath: standing(f.state, id).map((h) => ({ ...h })), after: [], inPlay: formationInPlay(f.state), helpers: helpers(f.state).length, afterInPlay: [], afterHelpers: [], faults };
  for (let i = 0; i < more; i++) {
    f.tick();
    out.after.push(standing(f.state, id).map((h) => ({ ...h })));
    out.afterInPlay.push(formationInPlay(f.state));
    out.afterHelpers.push(helpers(f.state).length);
    if (f.state.enemies.some((e) => e.id === id && !e.gone)) faults.push(`his body stands ${i + 1} ticks after`);
  }
  return out;
}

/** Every tick of a window killed on, each a ride of its own; the ride after is as long as the window. */
function deaths(name: string, zoom: number | undefined, side: number, seen: readonly Seen[]): Death[] {
  return seen.map((s) => death(name, zoom, side, s.k, seen.length));
}

/** The faults of a death by its helpers: none stands on the tick of his death, and none comes on any tick after it, to the ride's end (row O3638). */
function helpersLeft(d: Death): string[] {
  const out: string[] = [];
  if (d.helpers > 0) out.push(`killed on tick ${d.k} of the window: ${d.helpers} of his helpers stand on the tick of his death`);
  d.afterHelpers.forEach((n, i) => {
    if (n > 0) out.push(`killed on tick ${d.k} of the window: ${n} of his helpers stand ${i + 1} ticks after his death`);
  });
  return out;
}

/** The faults of a death after which nothing of the giant's may stand: on its own tick and on every tick after. */
function nothingLeft(d: Death): string[] {
  const out = d.faults.map((x) => `killed on tick ${d.k} of the window: ${x}`);
  if (d.atDeath.length > 0) out.push(`killed on tick ${d.k} of the window: on the tick of his death stands ${d.atDeath.map(word).join(', ')}`);
  d.after.forEach((left, i) => {
    if (left.length > 0) out.push(`killed on tick ${d.k} of the window: ${i + 1} ticks after his death stands ${left.map(word).join(', ')}`);
  });
  out.push(...helpersLeft(d));
  if (d.inPlay > 0) out.push(`killed on tick ${d.k} of the window: the rule counts ${d.inPlay} patterns in play on the tick of his death`);
  // And on every tick after (row O3638): the rule counts no pattern, to the ride's end.
  d.afterInPlay.forEach((n, i) => {
    if (n > 0) out.push(`killed on tick ${d.k} of the window: the rule counts ${n} patterns in play ${i + 1} ticks after his death`);
  });
  return out;
}

describe.each(VIEWS)('a giant of Land 6 killed on every tick of his first attack, at $name (ENEMIES-behaviours.md l.37, l.583; LA6-ashen-citadel.md l.192, l.206)', (view) => {
  it.each(CINDER_GIANTS.map((name) => ({ name })))('the $name: nothing he told stands from the tick of his death; his death\'s own Cinder Fall alone stands, told at his final feet, comes live once and is over', ({ name }) => {
    const seen = windowOf(name, view.zoom, 0, firstAttack);
    // The case is shown: he is killed before his attack, inside its tell and inside its strike.
    expect(seen.some((s) => s.boss.length === 0)).toBe(true);
    expect(seen.some((s) => s.boss.some((h) => h.phase === 'tell'))).toBe(true);
    expect(seen.some((s) => s.boss.some((h) => h.phase === 'live'))).toBe(true);
    const faults: string[] = [];
    for (const d of deaths(name, view.zoom, 0, seen)) {
      const at = `killed on tick ${d.k} of the window`;
      faults.push(...d.faults.map((x) => `${at}: ${x}`));
      // No helper of his stands at his death or comes after it (row O3638; until then this test read hazards alone).
      faults.push(...helpersLeft(d));
      // "once per corpse at its final feet": the one pulse, in its tell, on the tick of his death.
      const pulse = d.atDeath.find((h) => h.own['hand'] === PULSE);
      const other = d.atDeath.filter((h) => h.own['hand'] !== PULSE);
      if (other.length > 0) faults.push(`${at}: on the tick of his death stands ${other.map(word).join(', ')}`);
      if (d.atDeath.length - other.length !== 1 || !pulse) { faults.push(`${at}: ${d.atDeath.length - other.length} pulses of ${CINDER_RULE} stand on the tick of his death`); continue; }
      if (pulse.owner !== 'enemies' || pulse.attack !== CINDER_RULE || pulse.phase !== 'tell') faults.push(`${at}: the pulse is ${word(pulse)}`);
      if (pulse.shape.kind !== 'circle' || pulse.shape.x !== d.feet.x || pulse.shape.y !== d.feet.y) faults.push(`${at}: the pulse does not lie at his final feet`);
      // After: that pulse alone, live for its own time, then nothing.
      let live = 0;
      d.after.forEach((left, i) => {
        const rest = left.filter((h) => h.id !== pulse.id);
        if (rest.length > 0) faults.push(`${at}: ${i + 1} ticks after his death stands ${rest.map(word).join(', ')}`);
        if (left.some((h) => h.id === pulse.id && h.phase === 'live')) live += 1;
      });
      if (live !== pulse.endAt - pulse.liveAt) faults.push(`${at}: the pulse is live on ${live} ticks, its own time is ${pulse.endAt - pulse.liveAt}`);
      if (d.after[d.after.length - 1]!.length > 0) faults.push(`${at}: the pulse stands at the ride's end`);
    }
    expect(faults).toEqual([]);
  });
});

describe.each(VIEWS)('the giant of Land 7 killed on every tick of his copy, his step and his first attack, at $name (ENEMIES-behaviours.md l.37, l.598)', (view) => {
  it.each(GLAMOUR_GIANTS.map((name) => ({ name })))('the $name: on the tick of his death no copy and no lane of his stands, and none comes after it', ({ name }) => {
    const seen = windowOf(name, view.zoom, 0, firstAttack);
    // The case is shown: he is killed while his copy stands, inside his step to it, and inside the tell and the strike of the Giant Cut-in that follows.
    expect(seen.some((s) => s.stage === 'copy')).toBe(true);
    expect(seen.some((s) => s.stage === 'step')).toBe(true);
    // And the reading that finds nothing after his death finds his copy while he lives: one, on every tick of the copy and of the step.
    for (const s of seen) if (s.stage === 'copy' || s.stage === 'step') expect(s.copies, `tick ${s.k} of the window, ${s.stage}`).toBe(1);
    const used = seen.findIndex((s) => s.stage === 'over');
    expect(used).toBeGreaterThan(seen.findIndex((s) => s.stage === 'step'));
    expect(seen.slice(used).some((s) => s.boss.some((h) => h.phase === 'tell'))).toBe(true);
    expect(seen.slice(used).some((s) => s.boss.some((h) => h.phase === 'live'))).toBe(true);
    expect(deaths(name, view.zoom, 0, seen).flatMap(nothingLeft)).toEqual([]);
  });
});

describe.each(VIEWS)('the giants of Land 8 killed on every tick of their first attack, at $name (ENEMIES-behaviours.md l.37, l.605; LA8-dawnreach-terrace.md l.219, l.220, l.246)', (view) => {
  it(`the ${FORMATION_GIANTS.ram}: killed inside the tell or the strike of a Ram the rule turned down a grid axis, no lane of his stands from the tick of his death and the rule counts no pattern of his`, () => {
    // THE TEST'S HAND: the knight beside the giant's row, by half the rule's own bound, so the plain aim is not the axis's.
    const side = formationMeasures().ramSide / 2;
    const seen = windowOf(FORMATION_GIANTS.ram, view.zoom, side, firstAttack);
    // The case is shown: the Ram is the rule's (it counts a pattern in play through the tell and the strike) and lies down a grid axis, not at the knight.
    const told = seen.filter((s) => s.boss.some((h) => h.phase === 'tell'));
    const struck = seen.filter((s) => s.boss.some((h) => h.phase === 'live'));
    expect(told.length).toBeGreaterThan(0);
    expect(struck.length).toBeGreaterThan(0);
    for (const s of [...told, ...struck]) expect(s.inPlay, `tick ${s.k} of the window`).toBeGreaterThan(0);
    // The Ram's lane is the contract's box since the boss's lanes are laid square (the keeper's rows O779 and
    // O842; src/sim/boss/lane.ts): its middle and its half vector along the lane. Before that head it was a
    // capsule inside the box, and this line read a capsule: the two heads met red (the landing builder's cut
    // of Dec 10, 2026, 6:13 PM MT) and are joined here.
    const lane = told[0]!.boss[0]!.shape;
    expect(lane.kind).toBe('box');
    if (lane.kind === 'box') {
      const from = { x: lane.x - lane.hx, y: lane.y - lane.hy };
      // How far a bearing leans off the nearest axis of the floor: the sine of the angle between them.
      const lean = (x: number, y: number): number => Math.min(...GRID_AXES.map((a) => Math.abs(x * a.y - y * a.x))) / Math.hypot(x, y);
      const plain = lean(told[0]!.knight.x - from.x, told[0]!.knight.y - from.y);
      expect(plain, 'the knight stands off the axis through the lane\'s start').toBeGreaterThan(0);
      expect(lean(lane.hx, lane.hy), 'the lane lies down the axis, not at the knight').toBeLessThan(plain * OFF_AXIS_SHARE);
    }
    expect(deaths(FORMATION_GIANTS.ram, view.zoom, side, seen).flatMap(nothingLeft)).toEqual([]);
  });

  it(`the ${FORMATION_GIANTS.file}: killed on every tick of his first loop through his first Warcry Rally, the tell of his called files in it, no card of his stands from the tick of his death, no Acolyte he called and no bracket of their files`, () => {
    // The window: until Acolytes he called stand, a bracket of their files has stood, and no card of his and
    // no bracket does (the band of his first Warcry Rally and the files' tell are both over).
    const seen = windowOf(FORMATION_GIANTS.file, view.zoom, 0, (s) => {
      const now = s[s.length - 1]!;
      return now.helpers > 0 && now.boss.length === 0 && now.brackets.length === 0 && s.some((x) => x.brackets.length > 0);
    });
    // The case is shown: he is killed inside a tell and a strike of his own, and with his called Acolytes on the field.
    expect(seen.some((s) => s.boss.some((h) => h.phase === 'tell'))).toBe(true);
    expect(seen.some((s) => s.boss.some((h) => h.phase === 'live'))).toBe(true);
    expect(seen.some((s) => s.helpers > 0 && s.boss.length > 0)).toBe(true);
    expect(new Set(seen.flatMap((s) => s.boss.map((h) => h.attack))).size).toBeGreaterThan(1);
    // THE RULE'S TELL (the rest of row O2796): he is killed while brackets of the files he called stand. They
    // are the rule's (its own name, in their tell, hurting nothing), more files than one, each under the
    // number of an Acolyte and none under his; the rule counts a place for each; and no bracket stands on a
    // tick with no Acolyte of his on the field (no file here is one he did not call).
    const told = seen.filter((s) => s.brackets.length > 0);
    expect(told.length).toBeGreaterThan(0);
    const { id } = toFight(FORMATION_GIANTS.file, view.zoom, 0);
    for (const s of told) {
      const at = `tick ${s.k} of the window`;
      expect(s.helpers, at).toBeGreaterThan(0);
      expect(s.inPlay, at).toBeGreaterThanOrEqual(s.brackets.length);
      for (const h of s.brackets) {
        expect({ owner: h.owner, phase: h.phase, hurts: hurts(h), his: h.ownerId === id }, `${at}, ${word(h)}`).toEqual({ owner: 'enemies', phase: 'tell', hurts: false, his: false });
      }
    }
    expect(new Set(told.flatMap((s) => s.brackets.map((h) => h.own['file']))).size).toBeGreaterThan(1);
    expect(deaths(FORMATION_GIANTS.file, view.zoom, 0, seen).flatMap(nothingLeft)).toEqual([]);
  });
});
