// A HOLD LAID ON THE LAST LIVE TICK OF A STRIKE'S MARK: THE MARK ENDS AS LAID, THE HELD ACT WAITS FOR THE THAW,
// AND NOTHING OF THE BODY CAN HURT IN THE GAP WITHOUT A MARK OF ITS OWN (the lead's ruling en75 (2) of Dec 11,
// 2026, 8:02 PM MT: "the mark ends as laid and the held act waits for the thaw, PROVIDED nothing hurts in that
// gap without a mark of its own; say in your record that you measured that"). This file is that measure. Nothing
// of src/ is touched.
//
// The plan: game-plan/BALANCE-build.md l.94, LR80, "When a regular or an elite freezes, its body and all its
// clocks stop. Its danger marks stay as they are and stop filling ... At the thaw the body, clocks and marks
// resume from the same point"; ENEMIES-elites.md l.20, "Freeze ... pauses the elite, all its clocks, and its
// marks in place until thaw while shots already loosed fly on".
//
// THE CASE, MET on the lands' ride of the veteran Huntsman (tests/lands/la7/huntsman-snap.test.ts on the
// enemies' 60c9dc4c at field_zoom_start 0.75, Dec 11, 2026): his Orbit's mark is to end at tick 240; on tick
// 239, its last live tick, the knight's longbow lays a Freeze on him. A Freeze is laid in the weapons' step,
// after the enemies' move (src/sim/enemies/index.ts, the note NOT CURED HERE over holdStrikes), so on tick 240
// the mark's end has come before any hold can slide it: the mark is gone at 240 as it was laid, his act of the
// strike is held and its `until` slides to the thaw, tick 262, and what follows the strike (his Snap) is told
// at 262. Between 240 and 262 he stands in his strike with no mark of it.
//
// HELD HERE, on the enemies' bed, a view of 1 by name (the test is not about the view), for every body of the
// elite slots of the levels below, played by its own hand into its strike and on to the strike's last tick by
// its own act (Enemy.act.until), then held there as the weapons would hold it, after the move, for the length
// of a Freeze:
//  1. THE MARK ENDS AS LAID: a hazard of the body that is live on that tick and ends with the strike is gone
//     from the list on the next tick (it is not slid, not written back to a tell, not live again);
//  2. THE HELD ACT WAITS FOR THE THAW: on every held tick the body's act is the same strike of the same card,
//     as far from its end as when it was caught; its end is the thaw;
//  3. NOTHING CAN HURT IN THE GAP WITHOUT A MARK OF ITS OWN: from the mark's end to the thaw no hazard of the
//     body is new, and none is live but a shot already loosed before the hold (l.20: it flies on, a mark of
//     its own that was told and loosed before the Freeze); the strike's ended mark does not come back, at the
//     thaw or in the Freeze's length after it.
// CLAUSE 3 ASKED OF A HAZARD THAT IS THERE (the keeper's row O3815, Dec 13, 2026). Caught on the FIRST such
// tick, no body of the levels below has a hazard of its own standing in the gap, so the two asks of clause 3
// are made of nothing (seen on the sweep of row O3676, Dec 13, 2026, on f0fbd0b9: both stood green with their
// sense turned). So one level more, LOOSED_LEVEL, whose elite slots are played the same way but caught on the
// first last tick of a strike ON WHICH A THING OF THE BODY'S OWN, loosed before, IS LIVE PAST THE STRIKE'S END
// (the reading `loosed` of heldBeforeEnd). Of that thing clause 3 is asked on every tick of the gap, and one
// ask more is made, the other half of l.20's "shots already loosed fly on": it IS live on every tick of the
// gap up to its own end, its ticks as they were at the catch.
// PICK (ENEMIES-elites.md l.20 says "shots already loosed"; the bed, with a knight who stands, catches no body
// of the data on such a tick with a SHOT in flight: a probe of mine over every level's elite slots, each for
// its level's length, Dec 13, 2026, not held by a test): the thing loosed is whatever hazard of the body's is
// live past its strike. On f0fbd0b9 one body is caught so, the veteran Obsidian Scarab-Guard of LA4.6 in his
// Horn-Toss Fissure, under a hazard his Obsidian Lance-Charge left (my reading, not held here: the Sand Ridge
// of ENEMIES-elites.md l.243, "solid 2.00 s", put off to his second rush by l.247). To undo: LOOSED_LEVEL,
// LOOSED, the word `loosed` and the last test but one.
// THE CONTROL, so that the file is about the last tick and nothing else: the same body held ONE TICK EARLIER,
// on the tick before its strike's last. There the mark is held with its body (./freeze-elite-strike.test.ts
// holds how): it stands in the list on every held tick, in the phase that cannot hurt, and is live at the thaw.
// WHAT THIS FILE DOES NOT HOLD, said so: the touch of a frozen body ("stays as it is", the lead's ruling of
// Dec 10, 2026, 1:16 PM MT; no mark is the touch's); the hit of the rider's step itself (this bed has no
// rider's step: what can hurt is read as the contract says it, a hazard in the phase `live`). On the real loop
// the lands' file above asks that no hit of the card lands outside its mark's live ticks (`stray`).
// No number of the game is typed: the hold's length is the data's, the bodies are the levels' own.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, EnemyForm, Hazard, LevelId } from '../../../src/sim/contract/index';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, bodiesOf, hazardsOf, makeBed } from './driver';

/**
 * Two levels of the first land whose elite slots hold its elites and its named elites (as
 * ./freeze-elite-strike.test.ts), and the level of the lands' ride that met the case: names, no number of the game.
 */
const LEVELS: readonly LevelId[] = ['LA1.2', 'LA1.5', 'LA7.6'];
/** The level whose elite slots are caught under a thing loosed before (the head of this file, CLAUSE 3 ASKED): a name. */
const LOOSED_LEVEL: LevelId = 'LA4.6';

/** What the list shows of one hazard of the body on one tick. */
interface Shown { id: number; phase: Hazard['phase']; liveAt: number; endAt: number }
/** The body's act on one tick, null where it has none. */
interface Act { state: string; card: string; since: number; until: number }

interface Caught {
  /** The tick the hold was laid on (the strike's last by the body's own act), and the first tick the body is not held. */
  caughtAt: number;
  thawAt: number;
  act: Act;
  /** The body's hazards as the list showed them when the hold was laid. */
  atCatch: Shown[];
  /** After each move from the catch to the thaw and the Freeze's length after it: the tick, the act, the hazards. */
  rows: { tick: number; act: Act | null; shown: Shown[] }[];
}

/**
 * The body walks in by its own hand and plays to the last tick of its strike (`before` 1), or to the tick
 * before it (`before` 2, the control); held there for a Freeze's length. With `loosed` the tick is the first
 * such one on which a hazard of the body's own is live past the strike's end.
 */
function heldBeforeEnd(level: LevelId, body: DataId, form: EnemyForm, before: number, loosed: boolean): Caught | null {
  const bed = makeBed(undefined, VIEW_OF_ONE, level);
  const knight = bed.state.rider.pos;
  // Inside the view, a quarter of its width off the knight: the body comes on by its own walk.
  const e = bed.put(body, form, { x: knight.x + bed.state.view.w / 4, y: knight.y });
  const shown = (): Shown[] => hazardsOf(bed, e).filter((h) => h.phase !== 'spent').map((h) => ({ id: h.id, phase: h.phase, liveAt: h.liveAt, endAt: h.endAt }));
  const act = (): Act | null => (e.act === undefined ? null : { state: e.act.state, card: e.act.card, since: e.act.since, until: e.act.until });
  /** The tick `before` the end of a strike of his by his own act, with a mark of his live that ends with it. */
  const last = (): boolean => {
    const tick = bed.state.clock.tick;
    return e.act?.state === 'strike' && e.act.until === tick + before && hazardsOf(bed, e).some((h) => h.phase === 'live' && h.endAt === tick + before);
  };
  // A bound of the wait: the level's own length, long over a walk across a quarter of the view and a card's tell.
  const most = bed.ctx.ticks(bed.data.level(level).lengthS);
  /** With `loosed`: a hazard of his own is live on that tick and past the strike's end. */
  const flies = (): boolean => !loosed || hazardsOf(bed, e).some((h) => h.phase === 'live' && h.endAt > bed.state.clock.tick + before);
  for (let i = 0; i < most && !(last() && flies()); i++) bed.step();
  if (!(last() && flies())) return null;
  const caughtAt = bed.state.clock.tick;
  const held = bed.ctx.ticks(settingNumber('status_freeze_s'));
  // As the weapons lay it: after the enemies' move of this tick.
  e.stunUntil = caughtAt + held + 1;
  const thawAt = e.stunUntil;
  const out: Caught = { caughtAt, thawAt, act: act()!, atCatch: shown(), rows: [] };
  // To the thaw, and the Freeze's length after it: a bound, and the span in which a mark come back would show.
  for (let i = 0; i < held + 1 + held; i++) {
    bed.step();
    out.rows.push({ tick: bed.state.clock.tick, act: act(), shown: shown() });
  }
  return out;
}

/** The bodies of the levels' elite slots: every body the level's list holds that is no regular. */
const slotsOf = (level: LevelId, loosed: boolean) => bodiesOf(makeBed(undefined, VIEW_OF_ONE, level)).filter((b) => b.form !== 'regular').map((b) => ({ level, ...b, loosed }));
const BODIES = LEVELS.flatMap((level) => slotsOf(level, false));
/** The bodies of LOOSED_LEVEL's elite slots, each caught under a thing it loosed before, where it has one. */
const LOOSED = slotsOf(LOOSED_LEVEL, true);

/** Every body's ride, made once. */
const RIDES = new Map<string, Caught | null>();
const LAST = 1; // the strike's last tick: its end is the next
const EARLY = 2; // the control: the tick before it
const ridden = (level: LevelId, body: DataId, form: EnemyForm, before: number = LAST, loosed = false): Caught | null => {
  const k = `${level} ${body} ${form} ${before} ${loosed}`;
  if (!RIDES.has(k)) RIDES.set(k, heldBeforeEnd(level, body, form, before, loosed));
  return RIDES.get(k)!;
};
/** The hazards of a catch that are live and end with the strike. */
const endingOf = (c: Caught, before: number): Shown[] => c.atCatch.filter((h) => h.phase === 'live' && h.endAt === c.caughtAt + before);

describe('a hold laid on the last live tick of a strike\'s mark (the lead\'s en75 (2); BALANCE-build.md l.94, LR80; ENEMIES-elites.md l.20)', () => {
  it('the levels hold elites and named elites, and more than one body is caught on the last tick of a strike whose mark ends with it', () => {
    expect(BODIES.some((b) => b.form === 'elite')).toBe(true);
    expect(BODIES.some((b) => b.form === 'namedElite')).toBe(true);
    const caught = BODIES.filter((b) => ridden(b.level, b.body, b.form) !== null);
    console.log(`  a hold on a strike's last tick: ${caught.length} of ${BODIES.length} bodies caught (${BODIES.filter((b) => ridden(b.level, b.body, b.form) === null).map((b) => `${b.level} ${b.name}`).join('; ') || 'none'} not: no strike of theirs ends on a tick a mark of it ends)`);
    for (const b of caught) {
      const c = ridden(b.level, b.body, b.form)!;
      const gap = c.rows.filter((r) => r.tick < c.thawAt);
      const flying = new Set(gap.flatMap((r) => r.shown.filter((s) => s.phase === 'live').map((s) => s.id)));
      console.log(`    ${b.level} ${b.name}: "${c.act.card}", caught at tick ${c.caughtAt}, thaw ${c.thawAt}; marks that ended as laid ${endingOf(c, LAST).length}; other hazards standing at the catch ${c.atCatch.length - endingOf(c, LAST).length}; shots that flew on in the gap ${flying.size}`);
    }
    expect(caught.length).toBeGreaterThan(1);
    expect(caught.some((b) => b.form === 'elite')).toBe(true);
    expect(caught.some((b) => b.form === 'namedElite')).toBe(true);
  }, RIDE_LIMIT_MS);

  it.each([...BODIES, ...LOOSED])('$level, $name (caught under a thing loosed before: $loosed): the mark ends as laid, the held act waits for the thaw, and no hazard of the body is new or live in the gap but a shot loosed before the hold', ({ level, body, form, loosed }) => {
    const c = ridden(level, body, form, LAST, loosed);
    // A body whose strike ends on no tick a mark of it ends is counted by the test above and asks nothing here;
    // one of LOOSED that is not caught so, by the test below.
    if (c === null) return;
    const { caughtAt, thawAt, atCatch, rows } = c;
    const ending = endingOf(c, LAST);
    expect(ending.length).toBeGreaterThan(0);
    const known = new Set(atCatch.map((h) => h.id));
    for (const r of rows) {
      const at = `tick ${r.tick} (caught ${caughtAt}, thaw ${thawAt})`;
      // 1. The mark ends as laid, and does not come back.
      for (const h of ending) expect(r.shown.some((s) => s.id === h.id), `${at}: hazard ${h.id}, which ended at ${h.endAt}`).toBe(false);
      if (r.tick >= thawAt) continue;
      // 2. The held act waits for the thaw: the same strike, as far from its end as when it was caught.
      expect(r.act, at).toEqual({ ...c.act, until: r.tick + (c.act.until - caughtAt) });
      // 3. Nothing can hurt in the gap without a mark of its own.
      for (const s of r.shown) {
        expect(known.has(s.id), `${at}: hazard ${s.id} is new in the gap`).toBe(true);
        const was = atCatch.find((h) => h.id === s.id);
        // A shot loosed before the hold flies on: live at the catch, its ticks not slid (l.20).
        if (s.phase === 'live') expect({ phase: was?.phase, liveAt: was?.liveAt, endAt: was?.endAt }, `${at}: hazard ${s.id} is live in the gap`).toEqual({ phase: 'live', liveAt: s.liveAt, endAt: s.endAt });
      }
    }
    // 2. Its end is the thaw: on the last held tick the act's end is the next tick, the first he is free.
    const lastHeld = rows.find((r) => r.tick === thawAt - 1);
    expect(lastHeld?.act?.until).toBe(thawAt);
  }, RIDE_LIMIT_MS);

  it('clause 3 is asked of a hazard that is there: a body caught while a thing it loosed before is live past its strike, and that thing is live on every tick of the gap up to its own end, its ticks not slid', () => {
    let asked = 0;
    for (const b of LOOSED) {
      const c = ridden(b.level, b.body, b.form, LAST, true);
      if (c === null) continue;
      const flying = c.atCatch.filter((h) => h.phase === 'live' && h.endAt > c.caughtAt + LAST);
      expect(flying.length, `${b.level} ${b.name}`).toBeGreaterThan(0);
      for (const h of flying) {
        for (const r of c.rows.filter((row) => row.tick < c.thawAt && row.tick < h.endAt)) {
          expect(r.shown.find((s) => s.id === h.id), `${b.level} ${b.name}, hazard ${h.id}, tick ${r.tick} (caught ${c.caughtAt}, thaw ${c.thawAt})`).toEqual(h);
        }
      }
      asked += 1;
      console.log(`  under a thing loosed before: ${b.level} ${b.name}: "${c.act.card}", caught at tick ${c.caughtAt}, thaw ${c.thawAt}; live past the strike at the catch ${flying.length} (${flying.map((h) => `hazard ${h.id}, live ${h.liveAt} to ${h.endAt}`).join('; ')})`);
    }
    expect(asked).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);

  it('THE CONTROL: held one tick earlier, the mark is held with its body: it stands on every held tick in the phase that cannot hurt and is live at the thaw, on more than one body', () => {
    let held = 0;
    for (const b of BODIES) {
      const c = ridden(b.level, b.body, b.form, EARLY);
      if (c === null) continue;
      held += 1;
      for (const h of endingOf(c, EARLY)) {
        for (const r of c.rows.filter((row) => row.tick <= c.thawAt)) {
          const s = r.shown.find((x) => x.id === h.id);
          expect(s?.phase, `${b.level} ${b.name}, hazard ${h.id}, tick ${r.tick} (caught ${c.caughtAt}, thaw ${c.thawAt})`).toBe(r.tick < c.thawAt ? 'tell' : 'live');
        }
      }
    }
    console.log(`  the control: ${held} of ${BODIES.length} bodies held on the tick before their strike's last, each mark held with its body`);
    expect(held).toBeGreaterThan(1);
  }, RIDE_LIMIT_MS);
});
