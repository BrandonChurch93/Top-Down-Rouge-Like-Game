// The veteran trims (game-plan/ENEMIES-elites.md l.24: "Starting on Level 6 of each land, named elites appear in
// veteran trim ... each elite's veteran trim adds EXACTLY ONE new thing the rider must answer, stated on ONE
// move card"). One block a trim: it reads (the data's name of the trim and its numbers, by key), it lays its
// own tell after the card's own strike, it hurts where the plan says and nowhere beside, it ends in the trim's
// recovery; it is not played below the level the data names, nor where the card's line says it is not.
// Every place and time below is made of the card's and the trim's own numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { eliteTrimClass, eliteTrimNumber, eliteTrimOfCard } from '../../../../src/data/index';
import type { Vec } from '../../../../src/sim/contract/index';
import { cardsOfElite, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, polar, runOut, start } from './bed';
import type { EliteBed, Seen } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type N = (key: string) => number;

interface TrimCase {
  heading: string;
  /** The plan's line of the card's Changes. */
  line: number;
  /** Where the rider stands as the card begins: the card begins and, if he stays, the trim follows. */
  rider(n: N, t: N): Vec;
  /** Where the rider is once the card's own strike is live, when the trim is to follow; absent: where he stood. */
  stay?(n: N, t: N): Vec;
  /** Where the rider is once the card's own strike is live, when the trim is not to follow. Absent: the line names no place of his that turns the trim away. */
  away?(n: N, t: N): Vec;
  /** The trim's times, in seconds, by the keys the data names them with. */
  tell(n: N, t: N): number;
  strike(n: N, t: N): number;
  recovery(n: N, t: N): number;
  /** The pause between the card's last strike and the trim's tell. */
  rest(n: N, t: N): number;
  /** The form of the trim's marks and how many it lays. */
  form: string;
  marks: number;
  /** Places a live mark of the trim covers at some tick, and places none of them covers; from where the body stood at its tell. */
  hits(n: N, t: N, at: Vec): Vec[];
  misses(n: N, t: N, at: Vec): Vec[];
}

const CASES: TrimCase[] = [
  {
    // "if the rider remains inside 1.90 L at the end of S4 ... skips straight to a fresh 0.80 s tell ..., then
    // sweeps a narrower 1.90 L, 70-degree Cone (Hit once, 0.14 s ...) before entering an extended 0.90 s
    // unguarded Recovery" (l.60).
    heading: 'Heavy Cleave, Ironclad Captain', line: 60,
    rider: (n, t) => ({ x: half(Math.min(n('range_L'), t('trimWithin_L'))), y: 0 }),
    away: (n, t) => ({ x: t('trimWithin_L') + n('reach_L'), y: 0 }),
    tell: (_n, t) => t('trimTell_s'), strike: (_n, t) => t('trimStrike_s'), recovery: (_n, t) => t('trimRecovery_s'), rest: () => 0,
    form: 'cone', marks: 1,
    hits: (_n, t) => [{ x: half(t('trimReach_L')), y: 0 }],
    // Behind him; past the cone's reach; and at the edge of the card's own wider cone, which the narrower one leaves free.
    misses: (n, t) => [{ x: -half(t('trimReach_L')), y: 0 }, { x: t('trimReach_L') + half(t('trimReach_L')), y: 0 }, polar(half(t('trimReach_L')), half(n('cone_deg')))],
  },
  {
    // "after S4, if the rider is within 3.20 L ..., he locks a second 3.20 L by 0.55 L lane angled 30 degrees
    // toward the rider's side on a fresh 0.78 s tell (..., Hit once), followed by a 0.65 s Recovery" (l.92).
    heading: 'Chain-Collar Lash, Houndmaster', line: 92,
    rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
    // He steps to one side of the first lane, still inside the trim's reach.
    stay: (_n, t) => polar(half(t('trimWithin_L')), t('trimAngle_deg')),
    away: (n, t) => ({ x: t('trimWithin_L') + n('reach_L'), y: 0 }),
    tell: (_n, t) => t('trimTell_s'), strike: (n) => n('strike_s'), recovery: (_n, t) => t('trimRecovery_s'), rest: () => 0,
    form: 'lash', marks: 1,
    hits: (_n, t) => [polar(half(t('trimReach_L')), t('trimAngle_deg')), polar(t('trimReach_L') - half(t('trimLaneWidth_L')), t('trimAngle_deg'))],
    // The same lane turned to the other side; the first lane's own line; past the lane's length.
    misses: (_n, t) => [polar(half(t('trimReach_L')), -t('trimAngle_deg')), { x: half(t('trimReach_L')), y: 0 }, polar(t('trimReach_L') + t('trimLaneWidth_L'), t('trimAngle_deg'))],
  },
  {
    // "after lunge 3's 0.30 s pivot settle, if the rider remains within 3.00 L with a clear lane ..., Alpha chains
    // a fourth 2.40 L by 0.65 L FX6-2 lunge on a fresh 0.82 s tell (..., Heavy once) ... before entering the
    // 0.75 s final Recovery" (l.115). The Alpha lunges over the rider and back: the fourth runs from where the
    // third stopped, back toward him.
    heading: 'Triple Briar Lunge, Alpha Dire Wolf', line: 115,
    rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
    away: (n, t) => ({ x: n('reach_L') + t('trimWithin_L') + n('reach_L'), y: 0 }),
    tell: (_n, t) => t('trimTell_s'), strike: (n) => n('strike_s'), recovery: (_n, t) => t('trimRecovery_s'), rest: (_n, t) => t('trimSettle_s'),
    form: 'rush', marks: 1,
    hits: (_n, t, at) => [{ x: at.x - half(t('trimReach_L')), y: at.y }],
    // Beside the lane; and on its line behind where the lunge began.
    misses: (_n, t, at) => [{ x: at.x - half(t('trimReach_L')), y: at.y + t('trimReach_L') }, { x: at.x + t('trimReach_L'), y: at.y }],
  },
  {
    // "after S4 ..., if the rider is inside 2.60 L with a clear return lane ..., Scarab-Guard defers the Sand
    // Ridge, pivots during a 0.30 s turn, locks a fresh 0.90 s FX6-3 lane (2.40 L by 0.90 L, ..., Heavy once)
    // ... before its 0.78 s Recovery" (l.247). The Scarab charges past the rider: the return lane runs back.
    heading: 'Obsidian Lance-Charge, Obsidian Scarab-Guard', line: 247,
    rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
    away: (n, t) => ({ x: n('reach_L') + t('trimWithin_L') + n('reach_L'), y: 0 }),
    tell: (_n, t) => t('trimTell_s'), strike: (n) => n('strike_s'), recovery: (_n, t) => t('trimRecovery_s'), rest: (_n, t) => t('trimTurn_s'),
    form: 'rush', marks: 1,
    hits: (_n, t, at) => [{ x: at.x - half(t('trimReach_L')), y: at.y }],
    misses: (_n, t, at) => [{ x: at.x - half(t('trimReach_L')), y: at.y + t('trimReach_L') }, { x: at.x + t('trimReach_L'), y: at.y }],
  },
  {
    // "after S4, if the rider remains inside the 2.10 L hollow centre ..., Huntsman reels both iron chains inward
    // on a fresh 0.85 s tell (..., 0.16 s Hit once) sealing a solid 1.60 L radius crimson Landing ring around
    // his boots while ground beyond 1.60 L goes completely safe, before entering his 0.70 s Recovery" (l.457).
    heading: 'Chain-Snare Orbit, Huntsman of the Glade', line: 457,
    rider: (n) => ({ x: half(n('inner_L')), y: 0 }),
    away: (n) => ({ x: n('reach_L') + n('reach_L'), y: 0 }),
    tell: (_n, t) => t('trimTell_s'), strike: (_n, t) => t('trimStrike_s'), recovery: (_n, t) => t('trimRecovery_s'), rest: () => 0,
    form: 'disk', marks: 1,
    hits: (_n, t) => [{ x: half(t('trimRadius_L')), y: 0 }, { x: 0, y: -half(t('trimRadius_L')) }],
    // Beyond the sealed ring, where the card's own chains struck.
    misses: (n, t) => [{ x: half(t('trimRadius_L') + n('reach_L')), y: 0 }, { x: 0, y: n('reach_L') }],
  },
  {
    // "after S4, if rider stays inside 2.60 L ..., Judicator twists the buried halberd 45 degrees clockwise to
    // project a fresh 0.95 s tell (...) on the four diagonal arms (NE/SE/SW/NW, 2.40 L by 0.60 L each, Hit
    // once, ...) before his 0.85 s unguarded Recovery, teaching one crisp step from diagonal back onto
    // cardinal" (l.525).
    heading: 'Judgement Halberd-Cross, Judicator of the Gate', line: 525,
    rider: (n, t) => ({ x: half(Math.min(n('range_L'), t('trimWithin_L'))), y: 0 }),
    away: (n, t) => ({ x: t('trimWithin_L') + n('reach_L'), y: 0 }),
    tell: (_n, t) => t('trimTell_s'), strike: (n) => n('strike_s'), recovery: (_n, t) => t('trimRecovery_s'), rest: () => 0,
    form: 'strip', marks: 4,
    // The four diagonals: the first by the trim's own angle, the other three a quarter turn on each time.
    hits: (_n, t) => [0, 1, 2, 3].map((q) => { const p = polar(half(t('trimReach_L')), t('trimTurn_deg')); return q === 0 ? p : q === 1 ? { x: -p.y, y: p.x } : q === 2 ? { x: -p.x, y: -p.y } : { x: p.y, y: -p.x }; }),
    // The four cardinal ways, where the card's own bars lay; and past an arm's length on a diagonal.
    misses: (_n, t) => [{ x: half(t('trimReach_L')), y: 0 }, { x: 0, y: half(t('trimReach_L')) }, { x: -half(t('trimReach_L')), y: 0 }, { x: 0, y: -half(t('trimReach_L')) }, polar(t('trimReach_L') + t('trimLaneWidth_L'), t('trimTurn_deg'))],
  },
  {
    // "if the planted Chime-Staff survives unbroken through S1, instead of recalling at once it remains planted
    // for a second separately warned 0.90 s tell covering the previously open 120-degree entrance wedge (2.60 L
    // radius Cone, 120 degrees, ... 1 Strike impact key pulsing Hit once over 0.16 s ...), then recalls to
    // Chime Caller" (l.547). The line names no place of the rider that turns it away: the staff that may be
    // broken is not built yet (the card's `waits`).
    heading: 'Resonant Chime-Staff, Chime Caller', line: 547,
    rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
    tell: (_n, t) => t('trimTell_s'), strike: (_n, t) => t('trimStrike_s'), recovery: (n) => n('recovery_s'), rest: () => 0,
    form: 'cone', marks: 1,
    // The wedge opens from the staff towards the rider as he was locked: the end of its middle line, at its whole
    // radius, and half way out along its edge, at its half angle.
    hits: (n, t) => [{ x: n('plant_L') + t('trimRadius_L'), y: 0 }, { x: n('plant_L') + polar(half(t('trimRadius_L')), half(t('trimCone_deg'))).x, y: polar(half(t('trimRadius_L')), half(t('trimCone_deg'))).y }],
    // Past its radius; behind the staff, where the card's own arc lay; and beside the wedge, past its half angle.
    misses: (n, t) => [
      { x: n('plant_L') + t('trimRadius_L') + half(t('trimRadius_L')), y: 0 }, { x: n('plant_L') - half(t('trimRadius_L')), y: 0 },
      { x: n('plant_L') + polar(half(t('trimRadius_L')), t('trimCone_deg')).x, y: polar(half(t('trimRadius_L')), t('trimCone_deg')).y },
    ],
  },
];

/**
 * What one run shows. `stop`: where the body stood on the first tick the last of the card's own marks was over
 * (null if that tick did not come). `ridge`: the middle of the first ridge the run laid, as it was laid (null if
 * it laid none).
 */
interface Ride { bed: EliteBed; seen: Seen; hit: boolean[]; missed: boolean[]; base: number; early: boolean; stop: Vec | null; ridge: Vec | null }

/**
 * One run of the card: the rider stands at `rider`, and from the tick the card's own last strike is live at
 * `then`: 'stay' where the trim's line holds him, 'away' out of it. 'leaves': he stays through the strike and
 * goes out of the line only in the pause before the trim.
 */
function ride(c: TrimCase, veteran: boolean, then: 'stay' | 'away' | 'leaves'): Ride {
  const n: N = (key) => eliteNumber(c.heading, key);
  const elite = c.heading.slice(c.heading.indexOf(',') + 1).trim();
  const t: N = (key) => eliteTrimNumber(elite, key);
  const bed = makeEliteBed(elite, false, veteran);
  const plain = cardsOfElite((s) => bed.ctx.ticks(s), bed.data.stepHz, elite).find((k) => k.heading === c.heading)!;
  // The marks of the card's own acts: what a plain elite's card lays, a mark each (none of these six lays one later).
  const base = plain.acts.reduce((sum, a) => sum + a.marks.length, 0);
  const r = c.rider(n, t);
  bed.rider(r.x, r.y);
  const at = start(bed, c.heading);
  const held = c.stay ? c.stay(n, t) : r;
  const to = then === 'away' ? c.away!(n, t) : held;
  let left = false;
  let stood: Vec | null = null;
  let hits: Vec[] = [];
  let misses: Vec[] = [];
  const hit: boolean[] = [];
  const missed: boolean[] = [];
  let early = false;
  let moved = false;
  let stop: Vec | null = null;
  let ridge: Vec | null = null;
  const seen = runOut(bed, at, () => {
    const laid = bed.hazards();
    if (stop === null && done0(bed, base)) stop = { ...bed.e.pos };
    const crest = laid.find((h) => h.own['form'] === 'ridge');
    if (ridge === null && crest !== undefined && crest.shape.kind === 'capsule') ridge = { x: half(crest.shape.x0 + crest.shape.x1), y: half(crest.shape.y0 + crest.shape.y1) };
    // The rider moves once the last of the card's own marks is live: the checks before it are behind.
    if (!moved && seen0(bed, base)) {
      moved = true;
      bed.rider(to.x, to.y);
    }
    if (then === 'leaves' && moved && !left && bed.bag().st === 'pivot' && done0(bed, base)) {
      left = true;
      const out = c.away!(n, t);
      bed.rider(out.x, out.y);
    }
    const trim = laid.filter((h) => h.id > lastBase(bed, base));
    if (trim.length > 0 && stood === null) {
      stood = { ...bed.e.pos };
      hits = c.hits(n, t, stood);
      misses = c.misses(n, t, stood);
    }
    if (stood === null) return;
    if (trim.some((h) => h.phase === 'live') && laid.some((h) => h.phase === 'live' && !trim.includes(h))) early = true;
    if (!trim.some((h) => h.phase === 'live')) return;
    hits.forEach((p, i) => { if (bed.touched(p)) hit[i] = true; });
    misses.forEach((p, i) => { if (bed.touched(p)) missed[i] = true; });
  });
  return { bed, seen, hit: hits.map((_, i) => hit[i] === true), missed: misses.map((_, i) => missed[i] === true), base, early, stop, ridge };
}

// The ids of the bed's hazards rise as they are laid; the card's own marks are the first `base` of the run.
const order = new WeakMap<EliteBed, number[]>();
function idsOf(bed: EliteBed): number[] {
  let ids = order.get(bed);
  if (!ids) { ids = []; order.set(bed, ids); }
  for (const h of bed.hazards()) if (!ids.includes(h.id)) ids.push(h.id);
  return ids;
}
/** True once the last of the card's own marks is live. */
function seen0(bed: EliteBed, base: number): boolean {
  const ids = idsOf(bed);
  if (ids.length < base) return false;
  const last = bed.hazards().find((h) => h.id === ids[base - 1]);
  return last !== undefined && last.phase === 'live';
}
/** True once the last of the card's own marks is over. */
function done0(bed: EliteBed, base: number): boolean {
  const ids = idsOf(bed);
  if (ids.length < base) return false;
  const last = bed.hazards().find((h) => h.id === ids[base - 1]);
  return last === undefined || last.phase === 'spent';
}
/** The id of the last of the card's own marks, or the greatest whole number while they are not all laid. */
function lastBase(bed: EliteBed, base: number): number {
  const ids = idsOf(bed);
  return ids.length < base ? Number.MAX_SAFE_INTEGER : ids[base - 1]!;
}

for (const c of CASES) {
  const elite = c.heading.slice(c.heading.indexOf(',') + 1).trim();
  const n: N = (key) => eliteNumber(c.heading, key);
  const t: N = (key) => eliteTrimNumber(elite, key);
  const named = eliteTrimOfCard(c.heading);

  describe(`${named?.trim ?? 'no trim'}: the veteran trim of ${c.heading} (ENEMIES-elites.md l.${c.line})`, () => {
    it('it reads: the data names the trim on this card, and a veteran\'s card holds it as one more act with the trim\'s own times', () => {
      expect(named, 'the data names a trim on this card').not.toBeNull();
      const bed = makeEliteBed(elite, false, true);
      const plain = cardsOfElite((s) => bed.ctx.ticks(s), bed.data.stepHz, elite);
      const at = plain.findIndex((k) => k.heading === c.heading);
      const card = bed.cards[at]!;
      // The same headings at the same places: the module reads a card's heading by its place.
      expect(bed.cards.map((k) => k.heading)).toEqual(plain.map((k) => k.heading));
      expect(plain[at]!.trim).toBeNull();
      expect(card.trim).toBe(named!.trim);
      expect(card.acts.length).toBe(plain[at]!.acts.length + 1);
      // The card's own acts are the plain elite's.
      expect(card.acts.slice(0, -1).map((a) => [a.tell, a.strike, a.rush, a.marks.length])).toEqual(plain[at]!.acts.map((a) => [a.tell, a.strike, a.rush, a.marks.length]));
      const act = card.acts[card.acts.length - 1]!;
      expect(act.tell).toBe(bed.ctx.ticks(c.tell(n, t)));
      expect(act.strike).toBe(bed.ctx.ticks(c.strike(n, t)));
      expect(act.recovery).toBe(bed.ctx.ticks(c.recovery(n, t)));
      expect(act.rest).toBe(bed.ctx.ticks(c.rest(n, t)));
      expect(act.marks.length).toBe(c.marks);
      for (const m of act.marks) {
        expect(m.form).toBe(c.form);
        expect(m.cls).toBe(eliteTrimClass(elite));
      }
      // The other card of the elite bears no trim (l.24: "never a second behaviour on the elite's other move card").
      for (const other of bed.cards) if (other !== card) expect(other.trim).toBeNull();
    });

    it('a veteran plays it: its own tell after the card\'s strike, it hurts where the line says, it ends in the trim\'s recovery', () => {
      const { bed, seen, hit, missed, base, early } = ride(c, true, 'stay');
      const ticks = (s: number): number => bed.ctx.ticks(s);
      // What the card leaves to the land once it is done (a Sand Ridge, a Briar Snag) is no mark of its strikes: its own test is below.
      const marks = seen.laid.filter((l) => l.form !== 'ridge' && l.form !== 'patch');
      expect(marks.length, 'the card\'s own marks and the trim\'s').toBe(base + c.marks);
      const own = marks.slice(0, base);
      const trim = marks.slice(base);
      const lastOwn = Math.max(...own.map((l) => l.endAt));
      for (const l of trim) {
        expect(l.form).toBe(c.form);
        expect(l.cls).toBe(eliteTrimClass(elite));
        expect(l.harm).toBe(true);
        expect(l.attack).toBe(own[0]!.attack);
        // Its tell begins the trim's pause after the card's own last strike ends, and lasts the trim's tell.
        expect(l.at - lastOwn, 'the pause before the trim').toBe(ticks(c.rest(n, t)));
        expect(l.liveAt - l.at, 'the trim\'s tell').toBe(ticks(c.tell(n, t)));
        expect(l.endAt - l.liveAt, 'the trim\'s strike').toBe(ticks(c.strike(n, t)));
      }
      expect(early, 'nothing of the card\'s own is live with the trim').toBe(false);
      expect(hit, 'the places the trim hurts').toEqual(hit.map(() => true));
      expect(hit.length).toBeGreaterThan(0);
      expect(missed, 'the places beside it').toEqual(missed.map(() => false));
      expect(missed.length).toBeGreaterThan(0);
      expect(seen.end - Math.max(...trim.map((l) => l.endAt)), 'the trim\'s recovery').toBe(ticks(c.recovery(n, t)));
      // One place of the land's count for the card and its trim, given back once; a card that leaves the land's
      // rule passes it to the rule instead (the frame's follow), on a tick as late.
      const rule = seen.laid.some((l) => l.form === 'patch' && bed.asked.some((a) => a.how === 'follow' && a.tick === l.at));
      const left = rule ? bed.places.passed : bed.places.gave;
      expect(bed.places.took.length).toBe(1);
      expect(left.length).toBe(1);
      expect((rule ? bed.places.gave : bed.places.passed).length).toBe(0);
      expect(left[0]!).toBeGreaterThan(Math.max(...trim.map((l) => l.liveAt)));
      expect(bed.hazards().filter((h) => h.own['form'] !== 'ridge').length).toBe(0);
      expect(bed.keys().st).toBe('move');
    });

    if (c.away) it('a veteran does not play it where the rider is gone from the line\'s reach: the card\'s own recovery', () => {
      const { bed, seen, base } = ride(c, true, 'away');
      expect(seen.laid.filter((l) => l.form !== 'ridge' && l.form !== 'patch').length).toBe(base);
      const lastOwn = Math.max(...seen.laid.slice(0, base).map((l) => l.endAt));
      const recovery = bed.cards.find((k) => k.heading === c.heading)!.recovery;
      expect(recovery).toBe(bed.ctx.ticks(n('recovery_s')));
      // Asked at the strike's end and refused there: no pause for a trim that does not come. The ride is a
      // plain elite's, stage for stage.
      expect(seen.end - lastOwn).toBe(recovery);
      const plain = ride(c, false, 'away').seen;
      expect(seen.stages).toEqual(plain.stages);
      expect(seen.end).toBe(plain.end);
    });

    // Only where the line names a pause before its trim: with none, the trim's tell begins on the tick it is asked.
    if (c.away && c.rest(n, t) > 0) it('the rider goes out of the line in the pause before the trim: no trim, the pause is spent, then the card\'s own recovery', () => {
      const { bed, seen, base } = ride(c, true, 'leaves');
      const plain = ride(c, false, 'stay').seen;
      const pause = bed.ctx.ticks(c.rest(n, t));
      expect(seen.laid.filter((l) => l.form !== 'ridge' && l.form !== 'patch').length).toBe(base);
      const lastOwn = Math.max(...seen.laid.slice(0, base).map((l) => l.endAt));
      expect(seen.end - lastOwn).toBe(pause + bed.ctx.ticks(n('recovery_s')));
      // The frame's word for the pause between a card's acts is its 'recover' (the hand's own is 'pivot').
      expect((seen.stages['recover'] ?? 0) - (plain.stages['recover'] ?? 0)).toBe(pause);
      const rule = seen.laid.some((l) => l.form === 'patch' && bed.asked.some((a) => a.how === 'follow' && a.tick === l.at));
      expect(bed.places.took.length).toBe(1);
      expect((rule ? bed.places.passed : bed.places.gave).length).toBe(1);
      expect((rule ? bed.places.gave : bed.places.passed).length).toBe(0);
    });

    it('below the level the data names, the same ride lays the card\'s own marks and no trim', () => {
      const { bed, seen, base } = ride(c, false, 'stay');
      expect(bed.state.meta.level.level).toBeLessThan(bed.data.number('elite_veteran_from_level'));
      expect(seen.laid.filter((l) => l.form !== 'ridge' && l.form !== 'patch').length).toBe(base);
      const lastOwn = Math.max(...seen.laid.slice(0, base).map((l) => l.endAt));
      expect(seen.end - lastOwn).toBe(bed.ctx.ticks(n('recovery_s')));
    });
  });
}

// "Scarab-Guard defers the Sand Ridge ... and attempts the single exact LA4 Sand Ridge strictly at that final
// completed rush's stop ... If Turnback Lance does not trigger, the single Sand Ridge attempts at the first
// rush's stop as usual" (l.247).
describe('Turnback Lance and the Sand Ridge (ENEMIES-elites.md l.247)', () => {
  const c = CASES.find((k) => k.heading === 'Obsidian Lance-Charge, Obsidian Scarab-Guard')!;
  const ridges = (seen: Seen): Seen['laid'] => seen.laid.filter((l) => l.form === 'ridge');
  const rushes = (seen: Seen): Seen['laid'] => seen.laid.filter((l) => l.form === 'rush');

  it('with the Turnback: one ridge, laid on the tick the return rush is done and not before', () => {
    const { seen } = ride(c, true, 'stay');
    expect(rushes(seen).length).toBe(c.marks + 1);
    expect(ridges(seen).length).toBe(1);
    expect(ridges(seen)[0]!.at).toBe(rushes(seen)[1]!.endAt);
    expect(ridges(seen)[0]!.at).toBeGreaterThan(rushes(seen)[0]!.endAt);
  });

  it('a veteran whose Turnback does not trigger: one ridge, on the tick the first rush is done', () => {
    const { seen } = ride(c, true, 'away');
    expect(rushes(seen).length).toBe(1);
    expect(ridges(seen).length).toBe(1);
    expect(ridges(seen)[0]!.at).toBe(rushes(seen)[0]!.endAt);
  });

  it('the rider leaves the lane in the turn\'s pause: one ridge, laid as the pause ends, at the first rush\'s stop', () => {
    const { bed, seen, stop, ridge } = ride(c, true, 'leaves');
    const n: N = (key) => eliteNumber(c.heading, key);
    const t: N = (key) => eliteTrimNumber('Obsidian Scarab-Guard', key);
    expect(rushes(seen).length).toBe(1);
    expect(ridges(seen).length).toBe(1);
    expect(ridges(seen)[0]!.at - rushes(seen)[0]!.endAt).toBe(bed.ctx.ticks(t('trimTurn_s')));
    // Where it lies: the ridge's middle is the card's own way ahead of the first rush's stop (the keeper's row O4305).
    expect(Math.hypot(ridge!.x - stop!.x, ridge!.y - stop!.y)).toBeCloseTo(n('ridgeAhead_L') + half(n('ridgeDeep_L')));
  });

  it('a plain Scarab-Guard: one ridge, on the tick the rush is done', () => {
    const { seen } = ride(c, false, 'stay');
    expect(rushes(seen).length).toBe(1);
    expect(ridges(seen).length).toBe(1);
    expect(ridges(seen)[0]!.at).toBe(rushes(seen)[0]!.endAt);
  });
});
