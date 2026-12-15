// Fae Glamour on the Hob Horse-Thief's hounds (game-plan/boss-cards/LA7-gloaming-glade.md l.199: "at 15 s it
// lets loose 2 Gloam Hounds (the land's Pack Flankers). They use the land rule, Fae Glamour, exactly as the
// behaviours file's card sets it after lead ruling LR55, with its formula, cues, timing, caps (one in
// lessons, three on levels 4 to 10, shared with every other carrier) and cancelling rules"; l.271, GG7: "Fae
// Glamour used, as the behaviours file sets it, only by the Horse-Thief's hounds and the Giant Gloam Hound";
// game-plan/ENEMIES-behaviours.md l.601: "The Huntsman, Giant Gloam Hound and Horse-Thief's named hounds use
// the same formula, cues, timing, caps and cancellation rules"; l.517: "arena helpers keep the plain attack
// unless the fight explicitly calls for the land variant"; game-plan/ENEMIES-lords.md l.558, the Queen's
// pair: "G4 calls the base Cut-in only, with no regular land rule").
// Ruled the rule's own line by the lead on Dec 5, 2026, 12:32 AM MT (by the enemies' builder's mail).
// A hound of a fight is a body of the enemies' of the form 'helper', born by the module's own spawn as the
// boss bears it (src/sim/boss/index.ts, the helpers' birth); the fight is the contract's (State.boss), its
// card the level's row's name. Played in the real module; every number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { makeFixture } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { COPY, GLAMOUR_CARRIERS, copyOf, copyOffset, formed, glamourMeasures, glamourStage, lessonCap } from '../../../src/sim/enemies/glamour';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK (no line of the plan): the least
 * the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA7';
const OTHER_LAND = 'LA6';
const CAP = 'LandRule.FaeGlamourCap';
const RUNNER = 'Runner';
const [HOUND, WISP] = GLAMOUR_CARRIERS as [string, string, string];
const landNumber = (code: string): number => Number(code.replace(/\D/g, ''));
const landOf = (code: string) => levels.find((l) => l.number === landNumber(code))!;
/** The name of a fight's card as the contract's level gives it (src/sim/contract/data.ts: the row's cardName, else its who). */
const cardOf = (f: { cardName?: string; who: string }): string => f.cardName ?? f.who;
/** The cards of the land's fights: the Runner's (the Hob Horse-Thief's, plain and Dread), and every other's. */
const RUNNER_CARDS = [...new Set(landOf(LAND).levels.flatMap((lv) => lv.fights).filter((f) => f.role === RUNNER).map(cardOf))];
const OTHER_CARDS = [...new Set(landOf(LAND).levels.flatMap((lv) => lv.fights).map(cardOf))].filter((c) => !RUNNER_CARDS.includes(c));
const LORD_CARDS = [...new Set(landOf(LAND).levels.flatMap((lv) => lv.fights).filter((f) => f.lord === true).map(cardOf))];
const THIEF = RUNNER_CARDS[0]!;

const idOf = (bed: Bed, name: string, land = LAND) => bodyId(bed.data, land, name);
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const appearTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().appear);
const stepTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().step);
const at = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });
const gap = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const standing = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === COPY && h.phase !== 'spent');
const copies = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === COPY);

/** A bed on a land at the first level where the rule's own cap holds (l.523: levels 4 to 10), or at the first level. */
function bedAt(later = true, land = LAND): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: landNumber(land), level: 1 };
  if (!later) return bed;
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** A fight of the contract's under way with a card's name: no ring, no body of its own (the rule reads the card alone). */
function fight(bed: Bed, card: string | null): void {
  if (card === null) {
    bed.state.boss = null;
    return;
  }
  const f: BossFight = { fight: 0, last: false, card, enemyId: -1, stage: 'fight', warningUntil: 0, ring: null, open: false, openUntil: 0, own: {} };
  bed.state.boss = f;
}

/**
 * A body of the land far enough from the rider that its copy is whole before its card is in range (a body
 * whose card the hand's table does not hold stands a share of the view away), `row` apart from the others.
 */
function put(bed: Bed, name: string, form: 'regular' | 'helper', row = 0): Enemy {
  const rider = bed.state.rider.pos;
  const probe = bed.put(idOf(bed, name), form, { x: rider.x, y: rider.y });
  const far = (bodyDef(bed.data, probe.body, probe.form).cards[0]?.rangeL ?? 0) + bed.state.view.w / 6;
  const apart = copyOffset(probe) * 4;
  enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
  return bed.put(idOf(bed, name), form, { x: rider.x + far, y: rider.y + row * apart });
}

/** A hound of the fight: the land's Gloam Hound, born a helper as the boss bears it. */
const hound = (bed: Bed, row = 0): Enemy => put(bed, HOUND, 'helper', row);

/**
 * Before a tick of a body that stands: its zero speed until its copy stands whole (through its grace, and
 * after it while it has none or the outline threads in), held from then on. A body held sooner is shown no
 * copy, and an outline does not thread in while its body is held (BALANCE-build.md l.94, LR80;
 * glamour.hold.test.ts): so a body with no copy to come stands at its zero speed, and is never held.
 */
function brace(bed: Bed, e: Enemy): void {
  const next = bed.state.clock.tick + 1;
  if (e.onScreenTick < 0 || next < e.onScreenTick + graceTicks(bed)) e.slowMult = 0;
  else if (e.slowMult === 0) {
    const h = copyOf(bed.state, e);
    if (!h || !formed(bed.state, h)) return;
    e.slowMult = 1;
    e.stunUntil = Number.MAX_SAFE_INTEGER;
  }
}

/** The ticks in which a copy that may begin has begun and stands whole: the grace, the appearance, and one. */
const longEnough = (bed: Bed): number => graceTicks(bed) + appearTicks(bed) + 1;

/** `ticks` steps of bodies that stand where they are (through the grace by a zero speed, held after it). */
function stand(bed: Bed, bodies: readonly Enemy[], ticks: number): void {
  for (let i = 0; i < ticks; i++) {
    for (const e of bodies) brace(bed, e);
    bed.step(1);
  }
}

/** Step until the body's copy stands whole; its hazard. */
function shown(bed: Bed, e: Enemy): Hazard {
  for (let i = 0; i <= longEnough(bed); i++) {
    const h = copyOf(bed.state, e);
    if (h && formed(bed.state, h)) return h;
    bed.step(1);
  }
  throw new Error('no whole copy');
}

/** Set the rider down (no ride between) where the copy's point is in the card's range, on the far side of the copy from the body. */
function lure(bed: Bed, e: Enemy): void {
  const c = at(copyOf(bed.state, e)!);
  const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
  const near = Math.max(card.minL, e.radius + bed.data.number('rider_body_radius_L'));
  const d = (near + card.rangeL) / 2;
  const len = gap(c, e.pos);
  const to = { x: c.x + ((c.x - e.pos.x) / len) * d, y: c.y + ((c.y - e.pos.y) / len) * d };
  bed.state.rider.pos = { ...to };
  bed.state.rider.prev = { ...to };
}

describe('Fae Glamour on the Hob Horse-Thief\'s hounds: who carries it', () => {
  it('the data names one card for the land\'s Runner, plain and Dread, and it is no lord\'s (LA7-gloaming-glade.md l.199; ENEMIES-bosses.md l.202)', () => {
    expect(RUNNER_CARDS).toHaveLength(1);
    expect(OTHER_CARDS.length).toBeGreaterThan(0);
    expect(LORD_CARDS.length).toBeGreaterThan(0);
    expect(LORD_CARDS).not.toContain(THIEF);
  });

  it('a Gloam Hound born a helper in the Horse-Thief\'s fight shows a copy after its grace (l.199, "They use the land rule, Fae Glamour")', () => {
    const bed = bedAt();
    fight(bed, THIEF);
    const e = hound(bed);
    stand(bed, [e], longEnough(bed));
    expect(glamourStage(e)).toBe('copy');
    expect(copyOf(bed.state, e)).toBeDefined();
  });

  it('the copy is the regular\'s own: a mark that hurts nothing, the body\'s size, at the card\'s offset from its feet (l.199, "exactly as the behaviours file\'s card sets it"; ENEMIES-behaviours.md l.594)', () => {
    const bed = bedAt();
    fight(bed, THIEF);
    const e = hound(bed);
    stand(bed, [e], longEnough(bed));
    const h = copyOf(bed.state, e)!;
    expect(formed(bed.state, h)).toBe(true);
    expect(h.owner).toBe('enemies');
    expect(h.ownerId).toBe(e.id);
    expect(h.effect).toBe('none');
    expect(h.raw).toBe(0);
    expect(h.shape).toMatchObject({ kind: 'circle', r: e.radius });
    expect(gap(at(h), e.pos)).toBeCloseTo(copyOffset(e), 9);
  });

  it('the same hound with no fight under way shows none (ENEMIES-behaviours.md l.517, "arena helpers keep the plain attack unless the fight explicitly calls for the land variant")', () => {
    const bed = bedAt();
    fight(bed, null);
    const e = hound(bed);
    stand(bed, [e], longEnough(bed));
    expect(glamourStage(e)).toBe('none');
    expect(standing(bed)).toHaveLength(0);
  });

  it('a Gloam Hound born a helper in a lord\'s fight shows none (ENEMIES-lords.md l.558, "G4 calls the base Cut-in only, with no regular land rule")', () => {
    for (const card of LORD_CARDS) {
      const bed = bedAt();
      fight(bed, card);
      const e = hound(bed);
      stand(bed, [e], longEnough(bed));
      expect(glamourStage(e), card).toBe('none');
      expect(standing(bed), card).toHaveLength(0);
    }
  });

  it('nor in any other fight of the land (LA7-gloaming-glade.md l.271, GG7: "only by the Horse-Thief\'s hounds and the Giant Gloam Hound")', () => {
    for (const card of OTHER_CARDS) {
      const bed = bedAt();
      fight(bed, card);
      const e = hound(bed);
      stand(bed, [e], longEnough(bed));
      expect(glamourStage(e), card).toBe('none');
      expect(standing(bed), card).toHaveLength(0);
    }
  });

  it('another carrier\'s body born a helper in the Horse-Thief\'s fight shows none (l.199 names the hounds alone)', () => {
    const bed = bedAt();
    fight(bed, THIEF);
    const e = put(bed, WISP, 'helper');
    stand(bed, [e], longEnough(bed));
    expect(glamourStage(e)).toBe('none');
    expect(standing(bed)).toHaveLength(0);
  });

  it('on a level of another land a helper of that card\'s name shows none (the rule is its land\'s: ruleland.ts)', () => {
    const bed = bedAt(true, OTHER_LAND);
    fight(bed, THIEF);
    const rider = bed.state.rider.pos;
    const e = bed.put(idOf(bed, HOUND), 'helper', { x: rider.x + bed.state.view.w / 4, y: rider.y });
    stand(bed, [e], longEnough(bed));
    expect(glamourStage(e)).toBe('none');
    expect(standing(bed)).toHaveLength(0);
  });

  it('a regular Gloam Hound of the level shows its copy in the fight as outside it (the fight takes nothing from the land\'s carriers)', () => {
    const bed = bedAt();
    fight(bed, THIEF);
    const e = put(bed, HOUND, 'regular');
    stand(bed, [e], longEnough(bed));
    expect(glamourStage(e)).toBe('copy');
  });
});

describe('Fae Glamour on the Hob Horse-Thief\'s hounds: the caps, the step and the ends', () => {
  it('both hounds of the fight show a copy on a level of the rule\'s own cap (l.199, "three on levels 4 to 10")', () => {
    const bed = bedAt();
    fight(bed, THIEF);
    const pair = [hound(bed, 0), hound(bed, 1)];
    expect(bed.data.number(CAP)).toBeGreaterThanOrEqual(pair.length);
    stand(bed, pair, longEnough(bed));
    expect(pair.map(glamourStage)).toEqual(['copy', 'copy']);
    expect(standing(bed)).toHaveLength(pair.length);
  });

  it('in a lesson one copy stands for the two hounds (l.199, "one in lessons")', () => {
    const bed = bedAt(false);
    bed.state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER;
    fight(bed, THIEF);
    const pair = [hound(bed, 0), hound(bed, 1)];
    stand(bed, pair, longEnough(bed));
    expect(standing(bed)).toHaveLength(lessonCap());
    expect(pair.filter((e) => glamourStage(e) === 'copy')).toHaveLength(lessonCap());
  });

  it('the cap is shared with every other carrier: with the land\'s regulars holding every place a hound shows none (l.199, "shared with every other carrier")', () => {
    const bed = bedAt();
    fight(bed, THIEF);
    const cap = bed.data.number(CAP);
    const regulars: Enemy[] = [];
    for (let i = 0; i < cap; i++) regulars.push(put(bed, HOUND, 'regular', i + 1));
    stand(bed, regulars, longEnough(bed));
    expect(standing(bed)).toHaveLength(cap);
    const e = hound(bed, 0);
    stand(bed, [...regulars, e], longEnough(bed));
    expect(glamourStage(e)).toBe('none');
    expect(standing(bed)).toHaveLength(cap);
  });

  it('when its attack comes due while the copy stands the hound steps to the copy\'s place (l.199, "the hound takes a 0.22 s step to the copy\'s place")', () => {
    const bed = bedAt();
    fight(bed, THIEF);
    const e = hound(bed);
    const h = shown(bed, e);
    lure(bed, e);
    bed.step(1);
    expect(glamourStage(e)).toBe('step');
    // The copy stands locked from the step's first tick (ENEMIES-behaviours.md l.595): its point is read then.
    const point = at(h);
    bed.step(stepTicks(bed));
    expect(e.pos.x).toBeCloseTo(point.x);
    expect(e.pos.y).toBeCloseTo(point.y);
    expect(h.phase).toBe('spent');
    expect(glamourStage(e)).toBe('over');
  });

  it('the knight riding through the copy pops it and the hound shows no second (l.199, "the knight riding through the copy pops it"; "once per hound")', () => {
    const bed = bedAt();
    fight(bed, THIEF);
    const e = hound(bed);
    const h = shown(bed, e);
    bed.state.rider.pos = { ...at(h) };
    bed.state.rider.prev = { ...at(h) };
    brace(bed, e);
    bed.step(1);
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
    const v = bed.state.view;
    const corner = { x: v.x - v.w / 2 + bed.data.number('rider_body_radius_L'), y: v.y - v.h / 2 + bed.data.number('rider_body_radius_L') };
    bed.state.rider.pos = { ...corner };
    bed.state.rider.prev = { ...corner };
    // No second copy on any tick of a time long enough for one to begin and stand whole.
    for (let i = 0; i < longEnough(bed); i++) {
      stand(bed, [e], 1);
      expect(copies(bed, e).filter((c) => c.id !== h.id)).toHaveLength(0);
    }
    expect(glamourStage(e)).toBe('over');
    expect(standing(bed)).toHaveLength(0);
  });

  it('a hound that fades with its fight takes its copy with it on that tick (LA7-gloaming-glade.md l.200, "Its helpers fade with no reward"; ENEMIES-behaviours.md l.598, "source death or exit")', () => {
    const bed = bedAt();
    fight(bed, THIEF);
    const e = hound(bed);
    const h = shown(bed, e);
    enemies.remove(bed.state, bed.ctx, e.id, 'withdrawn');
    expect(h.phase).toBe('spent');
    expect(standing(bed)).toHaveLength(0);
  });
});

/**
 * The real fight: the boss module and the enemies' module together on a level of the land that holds the
 * Horse-Thief, the other modules the contract's stubs (the knight stands and nothing hurts him). A tick is
 * the two modules' steps in the loop's order (src/sim/loop/sim.ts: the enemies' move, the boss's, then the
 * enemies' clean-up). It proves what the rule reads of a real fight: the card's name in State.boss and the
 * form and the body of a hound as the boss bears it.
 * EVERY level of the land that holds the Horse-Thief is ridden (Dec 10, 2026, on the enemies' builder's
 * b63dd250; his mail of 5:00 PM MT names the clause red over his cure of the Pack Flanker's way round a
 * knight who stands). The first such level is a level of the lessons, where the rule's cap is one
 * (LA7-gloaming-glade.md l.199, "caps (one in lessons, three on levels 4 to 10, shared with every other
 * carrier)"; ENEMIES-behaviours.md l.594, "First clean view wins, ties by arrival"; "If the first parent tell
 * begins without a completed step, this body cannot attempt another copy"): the two hounds share one place
 * there, and whether the second shows a copy hangs on whether the first has used its own before the second
 * begins its card. MEASURED on that head, LA7.3: the first hound's copy is used at tick 1318 and the second
 * begins its Cut-in at tick 1323 with none; with the cure taken out the second was still too near him for
 * its card at tick 1320 and took the place. Neither is the plan's promise.
 * PICK (mine, the weapons' helper's; the plan names the cap and promises no copy to a hound the cap has no
 * place for): "each shows a copy" is asked on the levels where the cap has a place for every hound the fight
 * bears; where it has not, that a hound shows one and that a hound with none has begun its card. On every
 * level no more copies stand at once than the cap. To undo: `realFights()[0]` alone and the one expect of
 * `withCopy` against `born`.
 */
function realFights(): { f: Fixture; level: LevelId; index: number }[] {
  const out: { f: Fixture; level: LevelId; index: number }[] = [];
  for (const lv of landOf(LAND).levels) {
    const level = `${LAND}.${lv.level}` as LevelId;
    const f = makeFixture({ modules: { boss, enemies }, start: { level } });
    const index = f.data.level(level).fights.findIndex((x) => x.card === THIEF);
    if (index >= 0) out.push({ f, level, index });
  }
  if (out.length === 0) throw new Error(`no level of ${LAND} holds ${THIEF}`);
  return out;
}

function realTick(f: Fixture): void {
  f.state.clock.tick += 1;
  enemies.move(f.state, f.ctx);
  boss.move(f.state, f.ctx);
  enemies.cleanUp(f.state, f.ctx);
  f.ctx.takeEvents();
}

describe('Fae Glamour on the Hob Horse-Thief\'s hounds: in the real fight', () => {
  it('the hounds the Horse-Thief lets loose are helpers of the Gloam Hound\'s body, and each shows a copy in the fight where the rule\'s cap has a place for each (l.199)', () => {
    // The levels where the cap has a place for every hound, and those where it has not: each is asked of something.
    let roomy = 0;
    let short = 0;
    for (const { f, level, index } of realFights()) {
      expect(f.state.meta.level.land).toBe(landNumber(LAND));
      f.state.due.bossWarning = index;
      boss.warning(f.state, f.ctx);
      expect(f.state.boss?.card).toBe(THIEF);
      const cap = ruleCap(f.state, f.ctx, CAP);
      const limit = f.ctx.ticks(f.data.number('level_length_s'));
      const withCopy = new Set<number>();
      const born = new Set<number>();
      // The hounds that can show no copy any more (the rule's own word of a body whose card began).
      const over = new Set<number>();
      let most = 0;
      for (let i = 0; i < limit && (born.size === 0 || withCopy.size + over.size < born.size) && f.state.boss !== null; i++) {
        realTick(f);
        for (const e of f.state.enemies) {
          if (e.form !== 'helper' || e.gone) continue;
          born.add(e.id);
          expect(e.owner).toBe('enemies');
          expect(e.body).toBe(bodyId(f.data, LAND, HOUND));
          if (copyOf(f.state, e) !== undefined) withCopy.add(e.id);
          else if (!withCopy.has(e.id) && glamourStage(e) === 'over') over.add(e.id);
        }
        most = Math.max(most, f.state.hazards.filter((h) => h.own['hand'] === COPY && h.phase !== 'spent').length);
      }
      expect(born.size, level).toBeGreaterThan(0);
      expect(most, `${level}: the copies that stood at once, against the cap`).toBeLessThanOrEqual(cap);
      if (cap >= born.size) {
        roomy += 1;
        expect([...withCopy].sort(), level).toEqual([...born].sort());
      } else {
        short += 1;
        expect(withCopy.size, level).toBeGreaterThan(0);
        expect([...withCopy, ...over].sort(), level).toEqual([...born].sort());
      }
      console.log(`Fae Glamour in the real fight, ${level}: cap ${cap}; hounds ${born.size}; showed a copy ${withCopy.size}; began a card with none ${over.size}; most copies at once ${most}`);
    }
    expect(roomy).toBeGreaterThan(0);
    expect(roomy + short).toBe(realFights().length);
  });
});
